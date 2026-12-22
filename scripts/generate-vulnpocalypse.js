const fs = require("fs");
const path = require("path");
const { renderStandalone, updateHtmlBlock } = require("./generate-ai-pentest-series");
const { navbarForPage } = require("./update-resource-navigation");

const root = path.resolve(__dirname, "..");
const origin = "https://preemptivecybersec.com";
const relativePath = "pages/blog/vulnpocalypse-ai-attack-harnesses.html";
const date = "2026-11-19";
const escape = value => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function parseCsv(text) {
    const records = [];
    let record = [], field = "", quoted = false, closed = false;
    text = text.replace(/^\uFEFF/, "");
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (quoted) {
            if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
            else if (c === '"') { quoted = false; closed = true; }
            else field += c;
        } else if (c === '"' && field === "" && !closed) quoted = true;
        else if (c === "," || c === "\n" || c === "\r") {
            record.push(field); field = ""; closed = false;
            if (c !== ",") {
                if (c === "\r" && text[i + 1] === "\n") i++;
                if (record.some(value => value !== "")) records.push(record);
                record = [];
            }
        } else {
            if (closed || c === '"') throw new Error("Malformed CSV field");
            field += c;
        }
    }
    if (quoted) throw new Error("Unterminated quoted CSV field");
    if (field || record.length || closed) { record.push(field); records.push(record); }
    if (!records.length) throw new Error("Empty inventory");
    const headers = records.shift();
    if (new Set(headers).size !== headers.length) throw new Error("Duplicate CSV headers");
    return records.map((values, i) => {
        if (values.length !== headers.length) throw new Error(`CSV record ${i + 2} has ${values.length} fields; expected ${headers.length}`);
        return Object.fromEntries(headers.map((header, index) => [header, values[index]]));
    });
}

function inventory(snapshot) {
    const names = new Set(snapshot.map(row => row.name.trim().toLowerCase()));
    const additions = [
        { name: "AgntX-Hunter" },
        { name: "RedWitness" },
        { name: "CAI", kind: "Archived AI security framework", repo: "https://github.com/aliasrobotics/cai", description: "Cybersecurity AI framework. Repository archived; no incident evidence supplied." },
        { name: "XBOW", kind: "Commercial security-testing platform", description: "Autonomous application security testing platform; see https://xbow.com/. No incident evidence supplied." }
    ];
    return snapshot.concat(additions.filter(row => !names.has(row.name.toLowerCase())).map(row => ({
        table: "supplement", tier: "unverified", description: "Community listing only. No incident evidence supplied.", ...row
    })));
}

function buildArticle(rows) {
    const columns = ["name", "table", "tier", "repo", "kind", "stars", "license", "last_push", "uses_seen_in_attacks", "uses_from_readme", "actors", "breach", "description"];
    if (!rows.length || columns.some(key => !(key in rows[0]))) throw new Error("Missing inventory columns");
    const categories = [
        ["confirmed", "Confirmed", "Dataset labels a reported use as confirmed"],
        ["observed", "Observed", "Dataset reports an association or observation with limitations"],
        ["no attack on record", "No attack on record", "Dataset records no attack, not proof of safety"],
        ["unverified", "Unverified", "Supplementary name without incident evidence"]
    ];
    if (rows.some(row => !categories.some(([tier]) => row.tier === tier))) throw new Error("Unexpected inventory tier");
    const counts = categories.map(([tier, label, meaning]) => ({ tier, label, meaning, count: rows.filter(row => row.tier === tier).length }));
    const bars = counts.map(item => `<li><div><strong>${escape(item.label)}</strong> <span>${item.count}</span></div><div class="harness-bar" aria-hidden="true"><span style="width:${(100 * item.count / rows.length).toFixed(2)}%"></span></div><small>${escape(item.meaning)}</small></li>`).join("");
    const controls = `<ul class="harness-bars" aria-label="Records by evidence tier">${bars}</ul>
        <div class="harness-controls"><label for="harness-search">Search inventory</label><input id="harness-search" type="search" aria-describedby="harness-count">
        <label for="harness-tier">Evidence tier</label><select id="harness-tier"><option value="">All tiers</option>${categories.map(([tier, label]) => `<option value="${escape(tier)}">${escape(label)}</option>`).join("")}</select>
        <p id="harness-count" role="status">Showing all ${rows.length} records.</p></div>
        <noscript>Filtering requires JavaScript. All records are shown below.</noscript>`;
    const headings = columns.map(key => `<th scope="col">${escape(key.replace(/_/g, " "))}</th>`).join("");
    const body = rows.map(row => `<tr data-tier="${escape(row.tier)}">${columns.map(key => `<td>${escape(row[key] || "—")}</td>`).join("")}</tr>`).join("\n");
    const evidence = rows.filter(row => row.table === "evidence");
    const names = tier => evidence.filter(row => row.tier === tier).map(row => `<strong>${escape(row.name)}</strong>`).join(", ");
    const section = (id, title, body) => ({ id, title, body });
    return {
        title: "The Vulnpocalypse: AI Attack Harnesses and the Race to Reduce Exposure",
        description: "Understand AI-assisted vulnerability discovery, reported attack harnesses, ARTEX, and practical exposure management through a filterable inventory.",
        lead: "AI can compress the distance between discovery and action, but more vulnerability findings do not automatically mean more successful attacks. The real question is whether organisations can find and reduce their exposed, exploitable risk faster than adversaries can act.",
        authors: ["mike-chen"], published: date, scope: false, diagram: false,
        sections: [
            section("what-is-changing", "The vulnerability apocalypse is a pressure problem", `<p>Vulnpocalypse is shorthand for a feared surge in vulnerability discovery and exploitation as AI makes security research and repetitive investigation cheaper. It is not a forecast that every vulnerability becomes an incident. A model may help a researcher understand code, a scanner identify candidates, or an operator interpret results; an agentic harness can connect those tasks with tools, memory, and decisions. Each connection reduces some manual effort, but adds its own limitations and failure modes.</p><p>The pressure comes from a mismatch in speed and scale. An organisation may have thousands of internet-facing assets, multiple software versions, third-party services, and unclear ownership. An attacker needs only one reachable path that works. Defenders must identify exposure, establish applicability, coordinate change, and verify remediation across the estate. Faster attacker workflows can narrow that response window even when the underlying vulnerability classes are familiar.</p><p>Do not confuse an increasing number of reported findings with a measured increase in compromise. A discovered flaw might be unreachable, difficult to exploit, dependent on unusual configuration, or already mitigated. Public dashboards and scan counts are incomplete. Track attempts, validated exploitation, and business impact separately; models and scanners also produce false positives.</p>`),
            section("from-finding-to-incident", "From discovery to impact", `<ol><li><strong>Surface discovery:</strong> an operator assembles an inventory of reachable services and identifies likely technologies.</li><li><strong>Hypothesis and validation:</strong> tools examine candidate weaknesses; a plausible finding remains a hypothesis until supported by reliable evidence.</li><li><strong>Initial access:</strong> a successful exploit or stolen credential crosses an access boundary. Many attempts fail here.</li><li><strong>Follow-on activity:</strong> an intruder may seek additional privileges, move between systems, persist, or access data.</li><li><strong>Outcome:</strong> disruption, data exposure, financial loss, or a blocked attempt depends on the environment and response.</li></ol><p>AI can assist at more than one stage without operating the entire chain autonomously. A human may select targets, review output, and perform critical actions. Conversely, a model may decide some technical steps inside a larger human-directed operation. Telemetry rarely establishes exactly how much work the model performed; avoid presenting a tool name as proof of autonomy or impact.</p>`),
            section("artex-and-the-ecosystem", "ARTEX and agentic attack workflows", `<p>ARTEX illustrates the concern around a controller that brings together an AI model and security tools. In the supplied inventory, it is classified as confirmed and associated with reconnaissance, exploitation, and post-exploitation. The dataset describes activity involving several operators and organisations; those details are dataset reports, not independently verified measurements in this article. Exposure of a controller or its presence in an investigation alone does not establish that it caused every nearby intrusion.</p><p>Agentic frameworks can coordinate scanners and other utilities, carry context between tasks, and present an operator with a plan or next action. Forks, rebranding, shared libraries, and changes in model providers complicate attribution. A public repository, a framework's banner, or an AI API connection is not a reliable stand-alone signature. Investigate the sequence of actions and its effect on your assets rather than relying on one product name.</p><p>The same general-purpose and security-testing tools can support legitimate, authorised assessments. Listing a project does not imply its maintainers endorse misuse. Organisations should approve their own testing, control agent credentials and tool permissions, and treat model output as untrusted until checked.</p>`),
            section("reported-harnesses", "Harnesses in the supplied attack evidence", `<p>The supplied snapshot labels ${evidence.filter(row => row.tier === "confirmed").length} entries confirmed: ${names("confirmed")}. Its confirmed tier means the dataset reports some attack-related use; it does <strong>not</strong> mean every entry caused a breach. For example, the snapshot describes Strix in a discovery role and oh-my-claudecode in supporting infrastructure operations.</p><p>The snapshot labels ${evidence.filter(row => row.tier === "observed").length} entries observed: ${names("observed")}. These records carry important caveats: installation, infrastructure association, reported experimentation, and unverified outputs are not interchangeable with proof that a particular tool compromised an organisation. The table preserves each record's outcome and description. These ${evidence.length} entries are all of the evidence-tier rows in this file, not all tools used by every threat actor worldwide.</p><p>Another ${rows.filter(row => row.tier === "no attack on record").length} entries are catalogued as having no attack on record in the supplied snapshot. That is a statement about this dataset, not a safety certification or a claim that no misuse has occurred elsewhere. Repository popularity is neither evidence of malicious use nor a risk score.</p>`),
            section("dataset", "Explore the harness inventory", `<p><a href="../../ai-harness-watch.html">Open AI Harness Watch</a> for a compact view of the evidence behind each name.</p>
                <p>Thanks to <strong>Daniel Miessler</strong> for the original harness landscape. The inventory combines a static snapshot with ${rows.filter(row => row.table === "supplement").length} unverified community listings. These additions do not change the reported incident evidence.</p>
                <p>The chart counts records, not incidents or victims. Dates, actors, stars and outcomes are snapshot claims and may be stale. An em dash means missing information, not zero. <code>uses seen in attacks</code> describes reported use; <code>uses from readme</code> describes claimed capability, not evidence.</p>
                <p><a href="../../assets/data/harnesses.csv" download>Download the original CSV</a> (${rows.filter(row => row.table !== "supplement").length} records, including source identifiers but excluding community additions).</p>
                ${controls}<div class="series-table harness-table" role="region" aria-label="Harness inventory; scroll horizontally to see all columns" tabindex="0"><table><thead><tr>${headings}</tr></thead><tbody id="harness-rows">${body}</tbody></table></div>`),
            section("exposure", "Exposure management beats headline chasing", `<p>Start with an inventory linked to accountable owners. Reconcile cloud, DNS, external observations, application inventories, and supplier records; include forgotten appliances, test environments, administrative interfaces, and internet-connected operational technology. External visibility is valuable, but a banner or an IP address is not proof of ownership, software version, or exploitability. Resolve those questions with internal evidence.</p><p>Prioritise a vulnerability using the combination of exposure, credible exploitation activity, affected versions and configuration, ease of reaching the vulnerable component, business criticality, and compensating controls. A high-severity issue on an inaccessible test system and an actively exploited issue on an exposed identity gateway demand different responses. If version or ownership is unknown, record the uncertainty and assign someone to resolve it instead of marking the item safe.</p><p>When an emergency fix is unavailable, reduce reachable attack surface: restrict access to trusted networks, disable an affected feature where safe, strengthen authentication, segment systems, and monitor relevant activity. Compensating controls are temporary risk reduction, not substitutes for a supported patch. Confirm that the actual deployed instances and replicas changed, and check the service after maintenance.</p>`),
            section("detection", "Detect behaviour, not just tool names", `<p>Build detections around a sequence: unusual probing of exposed services; exploit-like requests followed by process creation or configuration changes; unexpected service accounts or authentication patterns; and subsequent access to sensitive systems or data. Correlate web, identity, endpoint, cloud, DNS, and network observations with asset ownership and change records. Some legitimate security testing looks similar, so use authorisation records and context before escalating.</p><p>Capture relevant timestamps, source and destination, request or process context, authentication principal, action, and outcome. Alert on unexplained creation of external-access paths, suspicious use of privileged credentials, abnormal outbound transfers, and loss of logging coverage. A tool banner or model-generated text can enrich a case but should not be the only detection signal. Instrumentation gaps, shared infrastructure, and retention limits should remain explicit in the investigation.</p><p>When a suspected compromise is confirmed, follow the incident plan: preserve volatile and central evidence where practical, contain access, revoke and rotate affected credentials, investigate persistence and lateral movement, recover from trusted builds, and verify the underlying entry point is closed. Coordinate with legal, privacy, and affected system owners as required. Do not feed sensitive evidence into external AI services without an approved data-handling agreement.</p>`),
            section("php-and-ot", "Patching lessons and operational technology", `<p>A critical runtime flaw such as the PHP2Shell case discussed in the wider vulnerability-response conversation illustrates why publication and patch availability are only the beginning. Teams must determine which supported versions and deployment configurations are affected, identify externally reachable instances, apply the vendor's current guidance, and verify the running version across all replicas. Version banners can be absent, misleading, or affected by backports; use package and deployment evidence.</p><p>Internet-exposed refrigeration controllers and other operational technology introduce a different operational constraint. Availability, safety, vendor support, and maintenance windows can make emergency patching difficult. Inventory these systems with facilities teams, remove unnecessary direct internet access, place approved remote access behind strong authentication, segment management networks, and test recovery procedures. Any active assessment of production equipment requires explicit owner approval and a safety plan; a reachable interface alone does not establish that it has been compromised.</p>`),
            section("defensive-ai", "Use AI to shorten the defender's loop", `<p>AI can help normalise asset records, cluster duplicate findings, summarise vendor advisories, draft remediation tickets, and suggest investigation questions. It is most useful when paired with deterministic checks and evidence: provide the asset, package version, deployment context, advisory constraints, and observations; ask the model to state uncertainty and identify missing information. A human or verified rule must decide applicability and change approval.</p><p>Apply least privilege to agents and integrations. Separate read-only analysis from changes, keep secrets out of prompts and logs, constrain outbound connections, audit tool calls, and require approval for production actions. Treat retrieved webpages, logs, and issue comments as potentially hostile instructions. Evaluate with historical incidents and labelled false positives, and compare the time to verified remediation against a non-AI baseline.</p>`),
            section("action-plan", "A practical 30-day response", `<ol><li><strong>Days 1–7:</strong> assign ownership for internet-facing assets; identify exposed administrative and operational-technology interfaces; establish a vulnerability-response escalation channel.</li><li><strong>Days 8–14:</strong> reconcile the most critical inventory with running versions; review actively exploited vulnerabilities and test emergency access restrictions.</li><li><strong>Days 15–21:</strong> exercise one attack-to-response scenario using approved, non-disruptive simulations; verify telemetry across web, identity, endpoint, and network systems.</li><li><strong>Days 22–30:</strong> measure time from advisory to owner identification, containment, deployed fix, and independent verification; document exceptions with an owner and expiry.</li></ol><p>The point is not to predict an apocalypse. It is to reduce the time that valuable systems remain exposed, preserve the ability to see meaningful behaviour, and make defensible decisions when the volume of findings grows. Harness names change; disciplined ownership, verification, and response remain useful.</p>`)
        ]
    };
}

function renderWatch(rows) {
    const additionalReading = {
        ARTEX: [
            ["Microsoft: supply-chain campaign (21 October 2026)", "https://www.microsoft.com/en-us/security/blog/2026/10/21/storm-0940-uses-artex-agentic-ai-connectwise-supply-chain-compromise/"],
            ["Microsoft: North Korean threat actors (29 October 2026)", "https://www.microsoft.com/en-us/security/blog/2026/10/29/tracking-ai-adoption-in-north-korean-threat-actor-tradecraft/"],
            ["Microsoft: financial-sector targeting (6 November 2026)", "https://www.microsoft.com/en-us/security/blog/2026/11/06/artex-abuse-expands-as-cybercriminals-target-financial-sector/"]
        ]
    };
    const sources = new Map();
    const records = rows.map(row => {
        const ids = [...new Set((row.source_ids || "").split(/\s+/).filter(Boolean))];
        for (const id of ids) sources.set(id, (sources.get(id) || 0) + 1);
        return { ...row, ids };
    });
    const outcomes = new Map([
        ["Yes", "Breach reported"],
        ["Associated", "Association only"],
        ["Discovery only", "Discovery only"],
        ["Tooling", "Tooling only"],
        ["Not stated", "Outcome not stated"],
        ["", "No outcome supplied"]
    ]);
    const tiers = [...new Set(records.map(row => row.tier))];
    const cited = records.filter(row => row.ids.length).length;
    const reported = records.filter(row => row.breach === "Yes").length;
    const shared = [...sources.values()].filter(n => n > 1).length;
    function record(row) {
        const outcome = outcomes.get(row.breach || "");
        if (!outcome) throw new Error(`Unknown outcome for ${row.name}`);
        const references = row.ids.map(id => `<li><code>${escape(id)}</code> &middot; ${sources.get(id)} project${sources.get(id) === 1 ? "" : "s"}</li>`).join("");
        const projectUrl = row.repo && /^https:\/\/github\.com\/[a-z0-9_.-]+\/[a-z0-9_.-]+\/?$/i.test(row.repo) ? row.repo : "";
        const reading = (additionalReading[row.name] || []).map(([title, url]) => `<li><a href="${escape(url)}" rel="noopener noreferrer">${escape(title)}</a></li>`).join("");
        const facts = [
            ["Project type", row.kind],
            ["Reported activity", row.uses_seen_in_attacks],
            ["Claimed capabilities", row.uses_from_readme],
            ["Actors named in snapshot", row.actors],
            ["Recorded outcome", row.breach],
            ["Recorded licence", row.license],
            ["Last push in snapshot", row.last_push],
            ["Stars in snapshot", row.stars]
        ].filter(([, value]) => value).map(([label, value]) => `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join("");
        return `<details data-tier="${escape(row.tier)}" data-outcome="${escape(outcome)}" data-sources="${escape(row.ids.join(" "))}">
            <summary><strong>${escape(row.name)}</strong><span>${escape(row.tier)}</span><span>${escape(outcome)}</span><small>${row.ids.length} source ID${row.ids.length === 1 ? "" : "s"}</small></summary>
            <div class="watch-notes">
                <p><b>Origin:</b> ${row.table === "supplement" ? "Supplementary listing" : "Inventory snapshot"}${projectUrl ? ` &middot; <a href="${escape(projectUrl)}" rel="noopener noreferrer">Project repository</a>` : " &middot; No repository supplied"}</p>
                ${row.description ? `<p><b>${row.table === "supplement" ? "Listing notes" : "Snapshot notes"}:</b> ${escape(row.description)}</p>` : "<p>No descriptive notes supplied.</p>"}
                ${facts ? `<dl class="watch-facts">${facts}</dl>` : ""}
                <p>${row.breach === "Yes" ? "The snapshot links this name to a reported breach. It does not establish that the project caused the breach." : row.ids.length ? "The snapshot does not report a confirmed breach for this entry. Check the original reporting before attributing impact." : "No incident references were supplied. This is neither evidence of misuse nor a safety assessment."}</p>
                ${reading ? `<b>Additional primary reports</b><ul>${reading}</ul>` : ""}
                ${references ? `<b>Source IDs in snapshot (not independently verified) &middot; projects citing each ID</b><ul>${references}</ul>` : ""}
            </div>
        </details>`;
    }
    const title = "AI Harness Watch | Preemptive Cyber Security";
    const description = "Track AI attack harness names by evidence tier and distinguish reported use from unverified community listings.";
    const image = `${origin}/assets/images/social/preemptive-cyber-security.png`;
    const url = `${origin}/ai-harness-watch.html`;
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${image}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">
    <meta name="twitter:image" content="${image}">
    <link rel="stylesheet" href="assets/css/style.css">
    <link rel="stylesheet" href="assets/css/animations.css">
    <link rel="stylesheet" href="assets/css/vulnpocalypse.css">
</head>
<body>
    ${navbarForPage("ai-harness-watch.html")}
    <main class="container harness-watch">
        <span class="date-tag">AI THREAT INTELLIGENCE // ${rows.length} RECORDS</span>
        <h1>AI Harness Watch</h1>
        <p>Which AI harnesses appear in incident reporting? Compare the evidence for each project with the outcome reported in the inventory.</p>
        <dl class="watch-stats">
            <div><dt>Projects with references</dt><dd>${cited} / ${records.length}</dd></div>
            <div><dt>Projects linked to a reported breach</dt><dd>${reported}</dd></div>
            <div><dt>Distinct source IDs</dt><dd>${sources.size}</dd></div>
            <div><dt>IDs shared across projects</dt><dd>${shared}</dd></div>
        </dl>
        <p><strong>Confirmed use does not mean a confirmed breach.</strong> Profiles reproduce supplied snapshot notes and project claims; they are not independent findings and may be outdated. Repository links identify projects, not proof of misuse. Shared source IDs may refer to the same reporting, not separate incidents. <a href="${relativePath}#dataset">Read the methodology &rarr;</a></p>
        <div class="harness-controls">
            <label>Search records<input id="harness-search" type="search" placeholder="Project, source ID or licence" aria-describedby="harness-count"></label>
            <label>Evidence tier<select id="harness-tier"><option value="">All tiers</option>${tiers.map(tier => `<option value="${escape(tier)}">${escape(tier[0].toUpperCase() + tier.slice(1))} (${records.filter(row => row.tier === tier).length})</option>`).join("")}</select></label>
            <label>Reported outcome<select id="harness-outcome"><option value="">All outcomes</option>${[...outcomes.values()].map(label => `<option>${escape(label)}</option>`).join("")}</select></label>
            <button type="button" id="harness-reset">Reset</button>
        </div>
        <p id="harness-count" role="status">Showing all ${records.length} records.</p>
        <noscript>Filtering requires JavaScript. All records are shown below.</noscript>
        <p>Expand a project to review its sources. Search a source ID to see which other projects cite it.</p>
        <div id="harness-rows">${records.sort((a, b) => b.ids.length - a.ids.length || a.name.localeCompare(b.name, "en")).map(record).join("\n")}</div>
    </main>
    <script src="assets/js/main.js"></script>
    <script src="assets/js/vulnpocalypse.js"></script>
</body>
</html>
`;
}

function generate() {
    const rows = inventory(parseCsv(fs.readFileSync(path.join(root, "assets", "data", "harnesses.csv"), "utf8")));
    const article = buildArticle(rows);
    fs.writeFileSync(path.join(root, "ai-harness-watch.html"), renderWatch(rows));
    let html = renderStandalone(article, relativePath);
    html = html.replace('</head>', '    <link rel="stylesheet" href="../../assets/css/vulnpocalypse.css">\n</head>');
    html = html.replace('</body>', '    <script src="../../assets/js/vulnpocalypse.js" defer></script>\n</body>');
    fs.writeFileSync(path.join(root, relativePath), html, "utf8");
    const blogName = path.basename(relativePath);
    updateHtmlBlock("pages/resources.html", "psc-vulnpocalypse", `<div class="card"><span class="date-tag">${date} // AI THREATS</span><h3>${escape(article.title)}</h3><p>${escape(article.description)}</p><a href="blog/${blogName}" class="card-link">Read the article &rarr;</a></div>`, /<div class="bento-grid blog-card-grid">/);
    updateHtmlBlock("pages/authors/mike-chen.html", "psc-vulnpocalypse", `<li><a href="../blog/${blogName}">${escape(article.title)}</a></li>`, /<section class="author-research"[\s\S]*?<ul>/);
    const sitemapPath = path.join(root, "sitemap.xml");
    const sitemap = fs.readFileSync(sitemapPath, "utf8");
    if (!sitemap.includes(`<loc>${origin}/${relativePath}</loc>`)) fs.writeFileSync(sitemapPath, sitemap.replace(/<\/urlset>/, `  <url><loc>${origin}/${relativePath}</loc><lastmod>${date}</lastmod></url>\n</urlset>`), "utf8");
    const llmsPath = path.join(root, "llms.txt");
    const llms = fs.readFileSync(llmsPath, "utf8");
    if (!llms.includes(`${origin}/${relativePath}`)) fs.writeFileSync(llmsPath, llms.replace(/## Security research index\r?\n/, match => `${match}\n- [${article.title}](${origin}/${relativePath}): ${article.description}\n`), "utf8");
    console.log(`Generated article with ${rows.length} inventory records.`);
}

if (require.main === module) generate();
module.exports = { parseCsv, inventory, buildArticle, renderWatch, generate };
