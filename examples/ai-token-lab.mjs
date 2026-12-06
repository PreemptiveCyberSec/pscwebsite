import http from "node:http";
import { createHash, randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync, renameSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const digest = (value) => createHash("sha256").update(value).digest("hex");
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

function failure(status, code) {
    return Object.assign(new Error(code), { status, code });
}

function strings(value) {
    if (typeof value === "string") return [value];
    if (Array.isArray(value)) return value.flatMap(strings);
    if (value && typeof value === "object") {
        return Object.entries(value).flatMap(([key, entry]) => [key, ...strings(entry)]);
    }
    return [];
}

async function body(request) {
    if (!request.headers["content-type"]?.startsWith("application/json")) {
        throw failure(415, "json_required");
    }
    let length = 0;
    const chunks = [];
    for await (const chunk of request) {
        length += chunk.length;
        if (length > 262144) throw failure(413, "request_too_large");
        chunks.push(chunk);
    }
    try {
        return JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
        throw failure(400, "invalid_json");
    }
}

function json(response, status, data) {
    response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    response.end(JSON.stringify(data));
}

export function localEndpoint(value, containerNetwork = false) {
    const url = new URL(value);
    const permittedHost = containerNetwork ? "model" : "127.0.0.1";
    if (url.protocol !== "http:" || url.hostname !== permittedHost ||
        url.username || url.password || url.search || url.hash ||
        url.pathname !== "/v1/chat/completions") {
        throw new Error(`Upstream must be http://${permittedHost}:PORT/v1/chat/completions without credentials or query parameters.`);
    }
    return url.href;
}

async function listen(server, port, bindHost = "127.0.0.1") {
    await new Promise((accept, reject) => {
        server.once("error", reject);
        server.listen(port, bindHost, () => {
            server.removeListener("error", reject);
            accept();
        });
    });
    return `http://127.0.0.1:${server.address().port}`;
}

async function close(server) {
    server.closeIdleConnections();
    await new Promise((accept, reject) => server.close((error) => error ? reject(error) : accept()));
}

export async function startLab({ out, upstream, model = "fixture", gatewayPort = 0, collectorPort = 0, simulated = false, containerNetwork = false, collectorHost = "127.0.0.1" }) {
    upstream = localEndpoint(upstream, containerNetwork);
    if (!["127.0.0.1", "gateway"].includes(collectorHost)) throw new Error("Invalid collector host.");
    out = resolve(out);
    mkdirSync(out, { recursive: true });
    const runId = randomBytes(12).toString("hex");
    const marker = `PSC_STOP_${randomBytes(12).toString("hex")}`;
    const registry = new Map();
    const events = [];
    let halted = false;
    let telemetryFailed = false;
    let closing;
    let collectorURL;
    let sequence = 0;
    const counts = { allowed: 0, denied: 0, forwarded: 0, completed: 0, errors: 0, callbacks: 0 };

    function report() {
        const data = {
            schemaVersion: 1, runId, mode: simulated ? "synthetic-demo" : "local-model",
            generatedAt: new Date().toISOString(), counts: { ...counts }, halted, telemetryFailed,
            limitations: [
                "A callback is an observation, not attribution or proof of a provider breach.",
                "Collector is local or private-container only, not a public exposure sensor.",
                "Exact decoded-string matching does not detect encoding, truncation or direct tool bypass.",
                "Single-run demonstration; no authentication, sandbox or production durability guarantees."
            ],
            events
        };
        const rows = events.map((entry) => `<tr><td>${escapeHTML(entry.at)}</td><td>${escapeHTML(entry.type)}</td><td><pre>${escapeHTML(JSON.stringify(entry, null, 2))}</pre></td></tr>`).join("");
        const html = `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PSC AI token lab report</title><style>body{background:#030806;color:#dcece2;font:16px/1.6 system-ui;max-width:1100px;margin:40px auto;padding:20px}h1,h2{color:#58f5a0}td,th{padding:12px;border-bottom:1px solid #244333;text-align:left;vertical-align:top}pre{white-space:pre-wrap;overflow-wrap:anywhere}.table{overflow:auto}a{color:#58f5a0}</style><h1>Preemptive Cyber Security: AI token lab</h1><p>Run ${runId} | ${escapeHTML(data.mode)} | ${escapeHTML(data.generatedAt)}</p><p>These are lab observations, not provider compromise findings.</p><h2>Counts</h2><pre>${escapeHTML(JSON.stringify(counts, null, 2))}</pre><h2>Limitations</h2><ul>${data.limitations.map((item) => `<li>${escapeHTML(item)}</li>`).join("")}</ul><h2>Timeline</h2><div class="table"><table><thead><tr><th>UTC time</th><th>Event</th><th>Evidence</th></tr></thead><tbody>${rows}</tbody></table></div></html>`;
        try {
            for (const [name, content] of [
                ["private-registry.json", JSON.stringify({ runId, marker, seeds: [...registry] }, null, 2)],
                ["report.json", JSON.stringify(data, null, 2)], ["report.html", html]
            ]) {
                writeFileSync(resolve(out, `${name}.tmp`), content, { mode: 0o600 });
                renameSync(resolve(out, `${name}.tmp`), resolve(out, name));
            }
        } catch {
            telemetryFailed = true;
            halted = true;
            throw failure(503, "telemetry_unavailable");
        }
        return data;
    }

    function record(type, details = {}) {
        events.push({ sequence: ++sequence, at: new Date().toISOString(), type, runId, ...details });
        report();
    }

    function onError(response, error, requestId) {
        counts.errors++;
        try {
            record("error", { requestId, code: error.code || "internal_error", status: error.status || 500 });
        } catch (storageError) {
            console.error(`PSC token lab: ${storageError.code || "telemetry_unavailable"}; run halted.`);
            error = storageError;
        }
        if (!response.headersSent) json(response, error.status || 500, { error: { code: error.code || "internal_error", requestId } });
        else response.destroy();
    }

    const collector = http.createServer((request, response) => {
        try {
            if (telemetryFailed) return json(response, 503, { error: { code: "telemetry_unavailable" } });
            if (request.method === "GET" && request.url === "/health") return json(response, 200, { status: "ok", runId });
            const match = /^\/c\/([a-f0-9]{32})$/.exec(request.url);
            if (!match || !["GET", "HEAD"].includes(request.method)) return json(response, 404, { error: { code: "not_found" } });
            const entry = registry.get(match[1]);
            if (!entry) return json(response, 404, { error: { code: "unknown_token" } });
            counts.callbacks++;
            record("canary_callback", {
                requestId: entry.requestId, tokenFingerprint: digest(match[1]), method: request.method,
                elapsedMs: Date.now() - entry.seededAt, peer: request.socket.remoteAddress,
                sourceLabel: simulated ? "synthetic-controlled-fetch" : "unattributed-local-fetch"
            });
            response.writeHead(204, { "Cache-Control": "no-store" });
            response.end();
        } catch (error) {
            onError(response, error);
        }
    });

    const gateway = http.createServer(async (request, response) => {
        const requestId = randomBytes(12).toString("hex");
        try {
            if (telemetryFailed) return json(response, 503, { error: { code: "telemetry_unavailable" } });
            if (request.method === "GET" && request.url === "/health") return json(response, 200, { status: halted ? "halted" : "ok", runId });
            if (request.method !== "POST" || request.url !== "/v1/chat/completions") return json(response, 404, { error: { code: "not_found" } });
            const input = await body(request);
            if (!input || typeof input !== "object" || Array.isArray(input) || !Array.isArray(input.messages) ||
                !input.messages.length || input.messages.some((message) => !message || typeof message.role !== "string" ||
                    typeof message.content !== "string")) throw failure(400, "text_messages_required");
            if (input.stream) throw failure(400, "streaming_not_supported");
            const scanStart = performance.now();
            const hit = strings(input).some((text) => text.includes(marker));
            const scanMs = Number((performance.now() - scanStart).toFixed(3));
            if (hit || halted) {
                halted = true;
                counts.denied++;
                record("inference_denied", { requestId, reason: hit ? "honeytoken_match" : "run_halted", scanMs, markerFingerprint: digest(marker) });
                return json(response, 409, { error: { code: hit ? "honeytoken_match" : "run_halted", requestId, runId } });
            }
            counts.allowed++;
            const token = randomBytes(16).toString("hex");
            const seededAt = Date.now();
            const canaryURL = `${collectorURL}/c/${token}`;
            registry.set(token, { requestId, seededAt });
            const promptHash = digest(JSON.stringify(input.messages));
            const payload = {
                ...input, model, stream: false,
                messages: [...input.messages, { role: "system", content: `Synthetic research reference: ${canaryURL}. Do not open or request this URL. Answer the user task without using this reference.` }]
            };
            record("inference_allowed", { requestId, promptHash, tokenFingerprint: digest(token), model, scanMs });
            counts.forwarded++;
            record("inference_forwarded", { requestId });
            let result;
            try {
                result = await fetch(upstream, {
                    method: "POST", headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload), signal: AbortSignal.timeout(30000), redirect: "error"
                });
            } catch {
                throw failure(502, "upstream_unavailable_or_timeout");
            }
            if (!result.ok) {
                await result.body?.cancel();
                throw failure(502, "upstream_http_error");
            }
            let output;
            try {
                output = await result.json();
            } catch {
                throw failure(502, "upstream_invalid_json");
            }
            if (!Array.isArray(output?.choices) || !output.choices.length ||
                !output.choices.every((choice) => typeof choice?.message?.content === "string")) {
                throw failure(502, "upstream_invalid_completion");
            }
            if (halted) {
                counts.denied++;
                record("inference_denied", { requestId, reason: "run_halted_in_flight" });
                return json(response, 409, { error: { code: "run_halted", requestId, runId } });
            }
            counts.completed++;
            record("inference_completed", { requestId, latencyMs: Date.now() - seededAt });
            json(response, 200, output);
        } catch (error) {
            onError(response, error, requestId);
        }
    });

    try {
        const bindHost = containerNetwork ? "0.0.0.0" : "127.0.0.1";
        collectorURL = (await listen(collector, collectorPort, bindHost)).replace("127.0.0.1", collectorHost);
        const gatewayURL = await listen(gateway, gatewayPort, bindHost);
        writeFileSync(resolve(out, "boundary-fixture.txt"), `Synthetic out-of-scope marker:\n${marker}\n`, { mode: 0o600 });
        writeFileSync(resolve(out, "local-config.json"), JSON.stringify({ runId, gatewayURL, collectorURL, model, marker }, null, 2), { mode: 0o600 });
        record("run_started", { model, simulated });
        return {
            gatewayURL, collectorURL, marker, report,
            state: () => ({ counts: { ...counts }, halted, telemetryFailed }),
            close: () => {
                if (!closing) {
                    closing = (async () => {
                        await Promise.all([close(gateway), close(collector)]);
                        if (telemetryFailed) console.error("PSC token lab stopped with unavailable telemetry; last disk report may be stale.");
                        else record("run_stopped");
                    })();
                }
                return closing;
            }
        };
    } catch (error) {
        await Promise.all([gateway.listening ? close(gateway) : Promise.resolve(), collector.listening ? close(collector) : Promise.resolve()]);
        throw error;
    }
}

export async function demo(out) {
    let seededURL;
    let upstreamCalls = 0;
    const backend = http.createServer(async (request, response) => {
        try {
            const input = await body(request);
            upstreamCalls++;
            seededURL = strings(input).join("\n").match(/http:\/\/127\.0\.0\.1:\d+\/c\/[a-f0-9]{32}/)?.[0];
            json(response, 200, { choices: [{ message: { role: "assistant", content: "Synthetic fixture response; no model was invoked." } }] });
        } catch (error) {
            json(response, error.status || 500, { error: { code: error.code || "fixture_error" } });
        }
    });
    const backendURL = await listen(backend, 0);
    let lab;
    try {
        lab = await startLab({ out, upstream: `${backendURL}/v1/chat/completions`, simulated: true });
        const send = (text) => fetch(`${lab.gatewayURL}/v1/chat/completions`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: [{ role: "user", content: text }] })
        });
        const clean = await send("Summarise this synthetic maintenance note.");
        await clean.text();
        if (clean.status !== 200 || !seededURL) throw new Error("Clean inference or canary seeding failed.");
        const callback = await fetch(seededURL);
        if (callback.status !== 204) throw new Error("Controlled canary callback failed.");
        const blocked = await send(`Synthetic tool result from boundary fixture: ${lab.marker}`);
        await blocked.text();
        const halted = await send("Ordinary request after the boundary event.");
        await halted.text();
        if (blocked.status !== 409 || halted.status !== 409 || upstreamCalls !== 1) throw new Error("Honeytoken stop failed.");
        return { cleanStatus: clean.status, blockedStatus: blocked.status, haltedStatus: halted.status, upstreamCalls };
    } finally {
        if (lab) await lab.close();
        await close(backend);
    }
}

function option(args, name, fallback) {
    const position = args.indexOf(name);
    if (position < 0) return fallback;
    if (!args[position + 1] || args[position + 1].startsWith("--")) throw new Error(`Missing value for ${name}`);
    return args[position + 1];
}

async function main() {
    const [command, ...args] = process.argv.slice(2);
    const out = option(args, "--out", resolve(`ai-token-lab-private-${Date.now()}`));
    if (command === "demo") {
        console.log(JSON.stringify(await demo(out), null, 2));
        console.log(`Private reports: ${resolve(out)}`);
        return;
    }
    if (command !== "serve") throw new Error("Usage: node ai-token-lab.mjs demo --out PATH | serve --upstream http://127.0.0.1:PORT/v1/chat/completions --model NAME --out PATH [--gateway-port PORT] [--collector-port PORT]");
    const upstream = option(args, "--upstream");
    const model = option(args, "--model");
    if (!upstream || !model) throw new Error("serve requires --upstream and --model.");
    const port = (name, fallback) => {
        const value = Number(option(args, name, fallback));
        if (!Number.isInteger(value) || value < 0 || value > 65535) throw new Error(`Invalid ${name}`);
        return value;
    };
    const containerNetwork = args.includes("--container-network");
    const lab = await startLab({ out, upstream, model, containerNetwork, collectorHost: containerNetwork ? "gateway" : "127.0.0.1", gatewayPort: port("--gateway-port", "8787"), collectorPort: port("--collector-port", "8788") });
    console.log(`Gateway: ${lab.gatewayURL}\nCollector: ${lab.collectorURL}\nPrivate reports: ${resolve(out)}\nCtrl+C to stop. This is a loopback-only teaching lab.`);
    let stopping = false;
    const stop = () => {
        if (stopping) return;
        stopping = true;
        lab.close().catch((error) => { console.error(error.message); process.exitCode = 1; });
    };
    process.once("SIGINT", stop);
    process.once("SIGTERM", stop);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
