import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { demo, localEndpoint, startLab } from "./ai-token-lab.mjs";

test("automated demo correlates callback, blocks inference, halts run and redacts reports", async () => {
    const out = mkdtempSync(join(tmpdir(), "psc-token-demo-"));
    try {
        assert.deepEqual(await demo(out), { cleanStatus: 200, blockedStatus: 409, haltedStatus: 409, upstreamCalls: 1 });
        const report = JSON.parse(readFileSync(join(out, "report.json"), "utf8"));
        assert.equal(report.mode, "synthetic-demo");
        assert.deepEqual(report.counts, { allowed: 1, denied: 2, forwarded: 1, completed: 1, errors: 0, callbacks: 1 });
        const seeded = report.events.find((event) => event.type === "inference_allowed");
        const callback = report.events.find((event) => event.type === "canary_callback");
        assert.equal(callback.requestId, seeded.requestId);
        assert.equal(callback.tokenFingerprint, seeded.tokenFingerprint);
        assert.ok(callback.elapsedMs >= 0);
        assert.equal(report.events.at(-1).type, "run_stopped");
        const { marker } = JSON.parse(readFileSync(join(out, "local-config.json"), "utf8"));
        for (const file of ["report.json", "report.html"]) {
            const text = readFileSync(join(out, file), "utf8");
            assert.ok(!text.includes(marker));
            assert.ok(!/\/c\/[a-f0-9]{32}/.test(text));
        }
    } finally {
        rmSync(out, { recursive: true });
    }
});

test("local endpoint rejects external destinations and redirects cannot be configured", () => {
    for (const value of ["https://example.com/v1/chat/completions", "http://localhost:11434/v1/chat/completions",
        "http://127.0.0.1:11434/v1/chat/completions?secret=x", "http://user:pass@127.0.0.1/v1/chat/completions"]) {
        assert.throws(() => localEndpoint(value));
    }
    assert.equal(localEndpoint("http://127.0.0.1:11434/v1/chat/completions"), "http://127.0.0.1:11434/v1/chat/completions");
});

test("decoded escaped marker blocks; invalid requests and upstream outage fail explicitly", async () => {
    const out = mkdtempSync(join(tmpdir(), "psc-token-gateway-"));
    const unused = http.createServer();
    await new Promise((accept) => unused.listen(0, "127.0.0.1", accept));
    const port = unused.address().port;
    await new Promise((accept) => unused.close(accept));
    let lab;
    try {
        lab = await startLab({ out, upstream: `http://127.0.0.1:${port}/v1/chat/completions` });
        const url = `${lab.gatewayURL}/v1/chat/completions`;
        const send = (body) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body });
        let response = await send("{invalid");
        assert.equal(response.status, 400);
        assert.equal((await response.json()).error.code, "invalid_json");
        response = await send(JSON.stringify({ messages: [{ role: "user", content: "Clean" }], stream: true }));
        assert.equal(response.status, 400);
        await response.text();
        response = await send(JSON.stringify({ messages: [{ role: "user", content: "Clean" }] }));
        assert.equal(response.status, 502);
        assert.equal((await response.json()).error.code, "upstream_unavailable_or_timeout");
        const encoded = [...lab.marker].map((char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`).join("");
        response = await send(`{"messages":[{"role":"tool","content":"${encoded}"}]}`);
        assert.equal(response.status, 409);
        assert.equal((await response.json()).error.code, "honeytoken_match");
        response = await fetch(`${lab.collectorURL}/c/${"a".repeat(32)}`);
        assert.equal(response.status, 404);
        await response.text();
        assert.equal(lab.report().counts.callbacks, 0);
        assert.equal(lab.report().counts.forwarded, 1);
    } finally {
        if (lab) await lab.close();
        rmSync(out, { recursive: true });
    }
});

test("an in-flight completion is suppressed after a concurrent honeytoken halt", async () => {
    const out = mkdtempSync(join(tmpdir(), "psc-token-flight-"));
    let received;
    const started = new Promise((accept) => { received = accept; });
    let release;
    const held = new Promise((accept) => { release = accept; });
    const backend = http.createServer(async (request, response) => {
        for await (const chunk of request) { /* Drain the bounded fixture request. */ }
        received();
        await held;
        response.writeHead(200, { "Content-Type": "application/json" });
        response.end(JSON.stringify({ choices: [{ message: { content: "In-flight fixture" } }] }));
    });
    await new Promise((accept) => backend.listen(0, "127.0.0.1", accept));
    let lab;
    let pending;
    try {
        lab = await startLab({ out, upstream: `http://127.0.0.1:${backend.address().port}/v1/chat/completions` });
        const send = (content) => fetch(`${lab.gatewayURL}/v1/chat/completions`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: [{ role: "user", content }] })
        });
        pending = send("Clean request that is still running");
        await started;
        const denied = await send(lab.marker);
        assert.equal(denied.status, 409);
        await denied.text();
        release();
        const late = await pending;
        assert.equal(late.status, 409);
        assert.equal((await late.json()).error.code, "run_halted");
        assert.equal(lab.report().counts.completed, 0);
        assert.ok(lab.report().events.some((event) => event.reason === "run_halted_in_flight"));
    } finally {
        release();
        if (pending) await pending;
        if (lab) await lab.close();
        backend.closeIdleConnections();
        await new Promise((accept) => backend.close(accept));
        rmSync(out, { recursive: true });
    }
});
