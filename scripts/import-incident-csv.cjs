const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dateFormatter = new Intl.DateTimeFormat("en-AU", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
});
const fields = ["Date", "Organisation", "Type", "Sector", "Severity", "State", "Notes"];
const organisationAliases = new Map([
    ["woolworthsmydeal", "mydeal"],
    ["latitude", "latitudefinancial"],
    ["pizzahut", "pizzahutaustralia"],
    ["ticketek", "ticketekaustralia"],
    ["macquarrie", "macquarriecorporation"],
    ["downies", "downiescollectables"],
    ["acsmallmaxwellandco", "acsmallmaxwell"],
    ["genealogysasa", "genealogysa"],
    ["smileteam", "smileteamorthodontics"],
    ["becksgroup", "becks"],
    ["qantasairways", "qantas"],
    ["thepropertybusiness", "propertybusiness"],
    ["mkaaccountantsbusinessadvisersmooneepondsvic", "mkaaccountants"],
    ["geneafertility", "genea"],
    ["albrightinstituteoflanguageandbusiness", "albrightinstitute"],
    ["adtfreightservicesaustraliaptylt", "adtfreightservices"],
    ["plasticbag", "plasticbagcompany"],
    ["myelecelectrical", "myelecelectricalwholesalers"],
    ["halleonard", "halleonardaustralia"],
    ["perpetualgroup", "perpetual"],
    ["crownresort", "crownresorts"],
    ["medibankprivate", "medibank"],
    ["qut", "queenslanduniversityoftechnology"],
    ["anu", "australiannationaluniversity"],
    ["operationtitstorm", "australiangovernmentwebsites"],
    ["australiancensus", "australianbureauofstatisticsecensus"],
    ["commonwealthbankofaustralia", "commonwealthbank"],
    ["ticketmaster", "ticketmasteraustralia"],
    ["australianparliamenthousenetwork", "australianparliamenthouse"],
    ["bunnings", "bunningswarehouse"],
    ["doordash", "doordashaustralia"],
    ["firstnational", "firstnationalrealestate"],
    ["melbourneheartgroupcabrinihospital", "melbourneheartgroup"],
    ["mykipublictransportvictoria", "myki"],
    ["payidnppaustralia", "payid"],
    ["tgifridays", "tgifridaysaustralia"],
    ["vistaprint", "vistaprintaustralia"],
    ["australiandepartmentofdefencerecruitmentdatabase", "australiandepartmentofdefence"],
    ["federalcourt", "federalcourtofaustralia"],
    ["spotless", "spotlessgroup"],
    ["toll", "tollgroup"],
    ["tollgroupnefilimransomware", "tollgroup"],
    ["australiascopyrightagency", "copyrightagency"],
    ["oxfam", "oxfamaustralia"],
    ["audathirdpartybreach", "auda"],
    ["royalwomenshospitalparkville", "royalwomenshospital"],
    ["stvincentshealth", "stvincentshealthaustralia"],
    ["toyota", "toyotaaustralia"],
    ["adreno", "adrenooceanoutfitters"],
    ["dellemployeedata", "dell"],
    ["imed", "imedradiology"],
    ["imedradiologynetwork", "imedradiology"],
    ["pandemoniumrocks", "pandemoniumrocksmusicfestival"],
    ["qantasgroundhandlertheft", "qantas"],
    ["robloxdeveloperconference", "roblox"],
    ["shell", "shellaustralia"],
    ["vilis", "vilisfamilybakery"],
    ["departmentofcommunitiesandjustice", "nswdepartmentofcommunitiesandjustice"]
]);

function text(value) {
    return typeof value === "string" ? value.trim() : "";
}

function organisationKey(value) {
    let name = text(value);
    if (/^(?:https?:\/\/)?(?:www\.)?[\w.-]+\.(?:com|net|org|edu|gov|io|au)(?:\.au)?(?:\/|$)/i.test(name)) {
        name = new URL(/^https?:\/\//i.test(name) ? name : `https://${name}`).hostname;
    }
    const key = name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
        .toLowerCase().replace(/^https?:\/\/(?:www\.)?|^www\./, "")
        .replace(/\([^)]*\)/g, " ").replace(/\/(?:\s*)$/, "")
        .replace(/\.(?:com|net|org|edu|gov)(?:\.au)?$|\.(?:io|au)$/, "")
        .replace(/pty\.?\s*ltd\.?$/, "")
        .replace(/\b(?:pty\.?\s*)?(?:ltd\.?|limited|inc\.?)$/g, "")
        .replace(/^the\s+/, "").replace(/&/g, "and").replace(/[^a-z0-9]/g, "");
    return organisationAliases.get(key) || key;
}

function recordKey(record) {
    const organisation = organisationKey(record.organisation) || `redacted:${record.id}`;
    if (!text(record.organisation) || !/^\d{4}(?:-(?:0[1-9]|1[0-2])(?:-\d{2})?)?$/.test(record.date)) {
        throw new Error(`Invalid organisation or date for record ${record.id}`);
    }
    const reference = record.recordType === "reference" ? `|reference|${text(record.location).toLowerCase()}` : "";
    return `${organisation}|${record.date.slice(0, 7)}${reference}`;
}

function csvRecord(row, index) {
    if (fields.some(field => !Object.hasOwn(row, field))) throw new Error(`Missing CSV columns at row ${index + 1}`);
    const organisation = text(row.Organisation);
    const match = text(row.Date).match(/^(\d{1,2}) ([A-Za-z]{3}) (\d{4})$/);
    const month = match ? months.findIndex(name => name.toLowerCase() === match[2].toLowerCase()) + 1 : 0;
    const date = match && month ? `${match[3]}-${String(month).padStart(2, "0")}-${match[1].padStart(2, "0")}` : "";
    const parsed = new Date(`${date}T00:00:00Z`);
    if (!organisation || !date || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
        throw new Error(`Invalid organisation or date in CSV row ${index + 1}`);
    }
    const type = text(row.Type) || "Unspecified incident";
    const severity = text(row.Severity) || "Not stated";
    const notes = text(row.Notes);
    const state = text(row.State);
    const record = {
        id: `csv-source-row-${index + 1}`,
        date,
        dateLabel: `${dateFormatter.format(parsed)} (register date)`,
        location: !state ? "Not stated" : state === "National" ? "Australia (national)"
            : state === "International" ? "International (source register)" : `${state}, Australia`,
        organisation,
        industry: text(row.Sector) || "Not stated",
        summary: `${notes ? `The incident register reports: ${notes}` : `${organisation} was listed in the incident register.`} Incident type: ${type}; source-rated severity: ${severity}.`,
        recordType: "reported",
        sourceLabel: "Supplied incident register (unverified)",
        sourceUrl: ""
    };
    record.id = `csv-${date.slice(0, 7)}-${createHash("sha256").update(recordKey(record)).digest("hex").slice(0, 20)}`;
    return record;
}

function combineText(left, right) {
    if (!left || right.includes(left)) return right;
    if (!right || left.includes(right)) return left;
    return `${left} ${right}`;
}

function locationScore(value) {
    if (!value || /^(?:Not stated|Australia \(source country tag\))$/i.test(value)) return 0;
    if (/^Australia(?:$|[\s·])/i.test(value)) return 1;
    return 2;
}

function mergeRecords(left, right) {
    const rank = { public: 4, reported: 3, "actor-claimed": 2, reference: 1 };
    const preferred = rank[right.recordType] > rank[left.recordType] ? right : left;
    const other = preferred === left ? right : left;
    const genericClaim = summary => /does not provide incident-specific details|Incident details remain limited/.test(summary);
    const summary = genericClaim(left.summary) && !genericClaim(right.summary) ? right.summary
        : genericClaim(right.summary) && !genericClaim(left.summary) ? left.summary
            : combineText(left.summary, right.summary);
    const preciseDate = preferred.date.length === 7 && other.date.length === 10 ? other : preferred;
    const industry = /^(?:Not stated|Not Found|Other)$/i.test(preferred.industry) ? other.industry : preferred.industry;
    const sourceLabel = [...new Set([left.sourceLabel, right.sourceLabel].flatMap(label => label.split("; ")))].join("; ");
    return {
        ...other,
        ...preferred,
        id: left.id,
        date: preciseDate.date,
        dateLabel: preciseDate.dateLabel,
        location: locationScore(other.location) > locationScore(preferred.location) ? other.location : preferred.location,
        industry,
        summary,
        recordType: left.recordType === "public" || right.recordType === "public" ? "public"
            : left.recordType === "actor-claimed" || right.recordType === "actor-claimed" ? "actor-claimed" : preferred.recordType,
        sourceLabel,
        sourceUrl: preferred.sourceUrl || other.sourceUrl || ""
    };
}

function mergeIncidentCsv(rows, dataset) {
    if (!Array.isArray(rows) || rows.length === 0 || !Array.isArray(dataset.records)) {
        throw new Error("Expected CSV rows and an incident records array");
    }
    const imported = rows.map(csvRecord);
    const merged = new Map();
    for (const record of [...dataset.records, ...imported]) {
        const key = recordKey(record);
        merged.set(key, merged.has(key) ? mergeRecords(merged.get(key), record) : record);
    }
    const records = [...merged.values()];
    if (new Set(records.map(record => record.id)).size !== records.length) throw new Error("Duplicate IDs after CSV merge");
    const countsByYear = {};
    for (const record of imported) {
        const year = record.date.slice(0, 4);
        countsByYear[year] = (countsByYear[year] || 0) + 1;
    }
    return {
        ...dataset,
        ...(dataset.actorClaimSummary ? {
            actorClaimSummary: {
                ...dataset.actorClaimSummary,
                verification: "unverified source-row counts before organisation/month deduplication"
            }
        } : {}),
        csvImport: {
            sourceFile: "incidents.csv",
            sourceRows: rows.length,
            uniqueOrganisationMonths: new Set(imported.map(recordKey)).size,
            countsByYear,
            verification: "source register reports; no independent verification or citation URLs supplied",
            deduplication: "normalised organisation and calendar year-month; anonymous references also require matching location"
        },
        records
    };
}

if (require.main === module) {
    const rows = JSON.parse(fs.readFileSync(0, "utf8").replace(/^\uFEFF/, ""));
    const targetPath = path.join(__dirname, "..", "ci", "incidents.json");
    const dataset = JSON.parse(fs.readFileSync(targetPath, "utf8"));
    const updated = mergeIncidentCsv(rows, dataset);
    if (process.argv.includes("--check")) {
        console.log(JSON.stringify({ before: dataset.records.length, csvRows: rows.length,
            after: updated.records.length, mergedDuplicates: dataset.records.length + rows.length - updated.records.length,
            sourceCountsByYear: updated.csvImport.countsByYear }, null, 2));
    } else {
        fs.writeFileSync(targetPath, `${JSON.stringify(updated, null, 2)}\n`);
        console.log(`Merged ${rows.length} CSV rows into ${updated.records.length} incident records.`);
    }
}

module.exports = { mergeIncidentCsv, recordKey, organisationKey, mergeRecords };