const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const dataset = JSON.parse(fs.readFileSync(path.join(root, "ci", "incidents.json"), "utf8"));
const page = fs.readFileSync(path.join(root, "CI.html"), "utf8");

test("recent public reports have source links, reporting dates and unique IDs", () => {
    const ids = [
        "public-2026-12-home-affairs", "public-2026-12-sunshine-coast-council",
        "public-2026-12-kmart-yotpo", "public-2026-12-aldi",
        "public-2026-12-officeworks-bazaarvoice", "public-2026-12-amp-simpology",
        "public-2026-12-virgin-employee-provider", "public-2026-12-yotpo-retailers",
        "public-2026-12-alliance-airlines", "public-2026-12-ikea-yotpo",
        "public-2026-12-act-transcripts", "public-2026-12-mast",
        "public-2026-12-redcat", "public-2026-12-rolex-australia"
    ];
    assert.equal(dataset.asOf, "2026-12-22");
    assert.equal(new Set(dataset.records.map(record => record.id)).size, dataset.records.length);
    for (const id of ids) {
        const record = dataset.records.find(item => item.id === id);
        assert.ok(record, `Missing ${id}`);
        assert.equal(record.recordType, "public");
        assert.match(record.date, /^2026-12-(17|18|19|20|21|22)$/);
        assert.match(record.dateLabel, /\(reported\)/);
        assert.equal(new URL(record.sourceUrl).protocol, "https:");
        assert.ok(record.summary && record.location && record.industry);
    }
    assert.match(page, /year-to-date through 22 December 2026/);
    assert.match(page, /not an exhaustive list/);
});

test("recent entries distinguish incidents, related supplier reports and data impact", () => {
    const find = id => dataset.records.find(record => record.id === id).summary;
    assert.match(find("public-2026-12-aldi"), /customer data was unaffected/i);
    assert.match(find("public-2026-12-home-affairs"), /did not establish a personal-data breach/i);
    assert.match(find("public-2026-12-yotpo-retailers"), /not separate confirmed intrusions/i);
    assert.match(find("public-2026-12-virgin-employee-provider"), /may overlap/i);
});
