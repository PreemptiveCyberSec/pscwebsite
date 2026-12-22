const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { parseCsv, inventory, buildArticle, renderWatch } = require("./generate-vulnpocalypse");

const root = path.resolve(__dirname, "..");
const csv = fs.readFileSync(path.join(root, "assets", "data", "harnesses.csv"), "utf8");

test("CSV parser preserves quoted fields and rejects malformed records", () => {
    assert.deepEqual(parseCsv('name,description\r\n"A, B","line 1\nline ""2"""\r\n'), [
        { name: "A, B", description: 'line 1\nline "2"' }
    ]);
    assert.throws(() => parseCsv('name,description\nA,"unfinished'));
    assert.throws(() => parseCsv("name,description\nA"));
});

test("inventory includes every row, evidence tier and non-reference field", () => {
    const records = inventory(parseCsv(csv));
    const article = buildArticle(records);
    const data = article.sections.find(section => section.id === "dataset").body;
    assert.equal((data.match(/<tr data-tier=/g) || []).length, records.length);
    for (const [tier, expected] of [["confirmed", 9], ["observed", 5], ["no attack on record", 140], ["unverified", 4]]) {
        assert.equal(records.filter(row => row.tier === tier).length, expected);
        assert.equal((data.match(new RegExp(`<tr data-tier="${tier}">`, "g")) || []).length, expected);
    }
    const escape = value => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    for (const record of records) {
        for (const [key, value] of Object.entries(record)) {
            if (key !== "source_ids" && value) assert.ok(data.includes(escape(value)), `${record.name}: ${key}`);
        }
    }
    assert.ok(!data.includes("crowdstrike-2026-10-29"));
});

test("community names never replace or duplicate snapshot evidence", () => {
    const records = inventory(parseCsv(csv));
    assert.equal(new Set(records.map(row => row.name.toLowerCase())).size, records.length);
    assert.deepEqual(inventory(records), records);
    const updated = inventory([{ name: "redwitness", tier: "observed" }]);
    assert.equal(updated.length, 4);
    assert.equal(updated[0].tier, "observed");
});

test("new projects have distinct types and no implied incident evidence", () => {
    const records = inventory(parseCsv(csv));
    for (const [name, kind] of [["CAI", "Archived AI security framework"], ["XBOW", "Commercial security-testing platform"]]) {
        const row = records.find(record => record.name === name);
        assert.equal(row.kind, kind);
        assert.equal(row.tier, "unverified");
        assert.match(row.description, /no incident evidence supplied/i);
        assert.ok(!row.source_ids);
    }
});

test("watch profiles expose snapshot context and preserve evidence caveats", () => {
    const records = inventory(parseCsv(csv));
    const html = renderWatch(records);
    for (const row of records) {
        assert.ok(html.includes(`<strong>${row.name.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")}</strong>`), row.name);
    }
    assert.match(html, /Snapshot notes/);
    assert.match(html, /Claimed capabilities/);
    assert.match(html, /Actors named in snapshot/);
    assert.match(html, /Microsoft: supply-chain campaign/);
    assert.match(html, /https:\/\/github\.com\/aliasrobotics\/cai/);
    assert.match(html, /not independent findings and may be outdated/);
    assert.doesNotMatch(renderWatch([{ name: "test", tier: "unverified", table: "supplement", repo: "javascript:alert(1)" }]), /href="javascript:/);
});

test("watch distinguishes month and day source IDs and filters outcomes independently", () => {
    const controls = {};
    for (const id of ["search", "tier", "outcome", "count", "reset"]) {
        controls[`harness-${id}`] = { value: "", addEventListener(event, fn) { this[event] = fn; }, focus() {} };
    }
    const rows = ["report-2026-10", "report-2026-10-29"].map((sources, i) => ({
        dataset: { sources, tier: "confirmed", outcome: i ? "Discovery only" : "Breach reported" }, textContent: sources
    }));
    const document = { getElementById: id => controls[id], querySelectorAll: () => rows };
    vm.runInNewContext(fs.readFileSync(path.join(root, "assets", "js", "vulnpocalypse.js"), "utf8"), { document });
    controls["harness-search"].value = "REPORT-2026-10";
    controls["harness-search"].input();
    assert.deepEqual(rows.map(row => row.hidden), [false, true]);
    controls["harness-outcome"].value = "Discovery only";
    controls["harness-outcome"].change();
    assert.ok(rows.every(row => row.hidden));
    controls["harness-reset"].click();
    assert.ok(rows.every(row => !row.hidden));
});

test("search and tier filters combine, reset, and report no matches", () => {
    function control() { return { value: "", handlers: {}, addEventListener(event, fn) { this.handlers[event] = fn; } }; }
    const search = control(), tier = control(), count = { textContent: "" };
    const rows = [
        { dataset: { tier: "confirmed" }, textContent: "ARTEX actor", hidden: false },
        { dataset: { tier: "observed" }, textContent: "Other actor", hidden: false },
        { dataset: { tier: "no attack on record" }, textContent: "Example", hidden: false }
    ];
    const elements = { "harness-search": search, "harness-tier": tier, "harness-count": count };
    const document = { getElementById: id => elements[id], querySelectorAll: () => rows };
    vm.runInNewContext(fs.readFileSync(path.join(root, "assets", "js", "vulnpocalypse.js"), "utf8"), { document });
    search.value = "ACTOR"; tier.value = "observed"; search.handlers.input();
    assert.deepEqual(rows.map(row => row.hidden), [true, false, true]);
    assert.equal(count.textContent, "Showing 1 of 3 records.");
    search.value = "missing"; search.handlers.input();
    assert.equal(count.textContent, "Showing 0 of 3 records.");
    search.value = ""; tier.value = ""; tier.handlers.change();
    assert.deepEqual(rows.map(row => row.hidden), [false, false, false]);
});
