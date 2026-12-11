const test = require("node:test");
const assert = require("node:assert/strict");
const { mergeIncidentCsv, recordKey, organisationKey } = require("./import-incident-csv.cjs");

const row = { Date: "17 Oct 2026", Organisation: "Example Company", Type: "Data Breach",
    Sector: "Technology", Severity: "High", State: "NSW", Notes: "Customer data was reportedly accessed." };
const dataset = { asOf: "2026-10-22", coverageStart: 2010, coverageEnd: 2026, records: [] };
const existing = {
    id: "public-example", date: "2026-10", dateLabel: "October 2026", location: "Sydney, NSW",
    organisation: "Example Company", industry: "IT services", summary: "The company disclosed a cyber incident.",
    recordType: "public", sourceLabel: "Company disclosure", sourceUrl: "https://example.org/incident"
};

test("maps every CSV field into the incident schema without inventing verification or citations", () => {
    const result = mergeIncidentCsv([row], dataset);
    const record = result.records[0];
    assert.deepEqual(Object.keys(record), Object.keys(existing));
    assert.ok(Object.values(record).every(value => typeof value === "string"));
    assert.equal(record.date, "2026-10-17");
    assert.equal(record.dateLabel, "17 October 2026 (register date)");
    assert.equal(record.location, "NSW, Australia");
    assert.equal(record.industry, "Technology");
    assert.ok(record.summary.includes(row.Notes));
    assert.match(record.summary, /Data Breach.*High/);
    assert.equal(record.recordType, "reported");
    assert.equal(record.sourceUrl, "");
});

test("deduplicates the same organisation and month regardless of date, case, punctuation or legal suffix", () => {
    const rows = [row, { ...row, Date: "29 Oct 2026", Organisation: "EXAMPLE COMPANY PTY LTD", Notes: "A later report described disruption." }];
    const result = mergeIncidentCsv(rows, { ...dataset, records: [existing] });
    assert.equal(result.records.length, 1);
    assert.equal(result.records[0].id, existing.id);
    assert.equal(result.records[0].recordType, "public");
    assert.equal(result.records[0].sourceUrl, existing.sourceUrl);
    assert.equal(result.records[0].location, existing.location);
    assert.ok(result.records[0].summary.includes(existing.summary));
    assert.ok(result.records[0].summary.includes(row.Notes));
    assert.ok(result.records[0].summary.includes(rows[1].Notes));
    assert.equal(result.csvImport.sourceRows, 2);
    assert.equal(result.csvImport.uniqueOrganisationMonths, 1);
});

test("keeps the same organisation in other months and years", () => {
    const result = mergeIncidentCsv([row, { ...row, Date: "1 Sep 2026" }, { ...row, Date: "17 Oct 2025" }], dataset);
    assert.equal(result.records.length, 3);
    assert.equal(new Set(result.records.map(recordKey)).size, 3);
});

test("preserves year-only records without merging them into a specific month", () => {
    const undated = { ...existing, id: "unknown-month", date: "2017", dateLabel: "2016–2017 (reporting period; exact date unknown)" };
    const result = mergeIncidentCsv([{ ...row, Date: "1 Oct 2017" }], { ...dataset, records: [undated] });
    assert.equal(result.records.length, 2);
    assert.deepEqual(result.records[0], undated);
    assert.notEqual(recordKey(result.records[0]), recordKey(result.records[1]));
});

test("keeps anonymous references in different locations separate and preserves older records", () => {
    const references = ["Darebin, VIC", "Knox City, VIC"].map((location, index) => ({ ...existing,
        id: `ref-${index}`, organisation: "City government", date: "2024-04", recordType: "reference", location }));
    const older = { ...existing, id: "public-2010", date: "2010-01", dateLabel: "January 2010" };
    const result = mergeIncidentCsv([row], { ...dataset, records: [...references, older] });
    assert.equal(result.records.length, 4);
    assert.deepEqual(result.records.slice(0, 3), [...references, older]);
});

test("preserves redacted organisations without assuming they are the same entity", () => {
    const redacted = ["hidden-1", "hidden-2"].map(id => ({ ...existing, id, organisation: "*******", recordType: "actor-claimed" }));
    const result = mergeIncidentCsv([row], { ...dataset, records: redacted });
    assert.equal(result.records.length, 3);
    assert.deepEqual(result.records.slice(0, 2), redacted);
    const imported = mergeIncidentCsv([{ ...row, Organisation: "*******" }, { ...row, Organisation: "*******" }], dataset);
    assert.equal(imported.records.length, 2);
});

test("fills source-country locations and generic claims without upgrading a claim to a public disclosure", () => {
    const claim = { ...existing, id: "claim-1", recordType: "actor-claimed", location: "Australia (source country tag)",
        sourceLabel: "Actor claim: example", sourceUrl: "", summary: "The listing does not provide incident-specific details; impact remains unverified." };
    const result = mergeIncidentCsv([row], { ...dataset, records: [claim] }).records[0];
    assert.equal(result.location, "NSW, Australia");
    assert.equal(result.recordType, "actor-claimed");
    assert.ok(result.summary.includes(row.Notes));
    assert.doesNotMatch(result.summary, /does not provide incident-specific details/);
    assert.match(result.sourceLabel, /Actor claim: example/);
});

test("keeps international entries as international and normalises website names conservatively", () => {
    const record = mergeIncidentCsv([{ ...row, State: "International" }], dataset).records[0];
    assert.equal(record.location, "International (source register)");
    assert.equal(organisationKey("https://www.examplecompany.com.au/"), organisationKey("Example Company"));
    assert.equal(organisationKey("thepropertybusiness.com/Australia/164GB"), organisationKey("The Property Business"));
    assert.notEqual(organisationKey("Example Company"), organisationKey("Example Company Services"));
});

test("uses explicit aliases without merging subsidiaries or unrelated name substrings", () => {
    for (const [left, right] of [["QUT", "Queensland University of Technology"], ["Ticketek", "Ticketek Australia"],
        ["Medibank Private Limited", "Medibank"], ["qantasairways.com", "Qantas"],
        ["Followmont TransportPty Ltd", "Followmont Transport"]]) {
        assert.equal(organisationKey(left), organisationKey(right));
    }
    assert.notEqual(organisationKey("ANU Enterprise"), organisationKey("ANU"));
    assert.notEqual(organisationKey("ASIC / Waive"), organisationKey("Waive"));
    const result = mergeIncidentCsv([{ ...row, Organisation: "QUT" },
        { ...row, Organisation: "Queensland University of Technology", Date: "1 Oct 2026" },
        { ...row, Organisation: "Queensland University of Technology", Date: "1 Sep 2026" }], dataset);
    assert.equal(result.records.length, 2);
});

test("repeated imports are idempotent, including already merged notes and metadata", () => {
    const rows = [row, { ...row, Date: "29 Oct 2026", Notes: "Additional details." }];
    const first = mergeIncidentCsv(rows, { ...dataset, records: [existing] });
    assert.deepEqual(mergeIncidentCsv(rows, first), first);
    assert.deepEqual(dataset.records, []);
});

test("rejects invalid dates, missing organisations and incomplete column mappings", () => {
    for (const Date of ["31 Feb 2026", "1 Bad 2026", "bad-date"]) {
        assert.throws(() => mergeIncidentCsv([{ ...row, Date }], dataset), /Invalid organisation or date/);
    }
    assert.throws(() => mergeIncidentCsv([{ ...row, Organisation: "" }], dataset), /Invalid organisation or date/);
    assert.throws(() => mergeIncidentCsv([{ Date: row.Date }], dataset), /Missing CSV columns/);
});