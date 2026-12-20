const fs = require("fs");
const path = require("path");
const { renderStandalone, updateHtmlBlock } = require("./generate-ai-pentest-series");

const root = path.resolve(__dirname, "..");
const origin = "https://preemptivecybersec.com";
const relativePath = "pages/blog/multi-agent-swarm-attacks-defences.html";
const date = "2026-12-20";
const section = (id, title, body) => ({ id, title, body });

function diagram(description, caption, connections, nodes) {
    const boxes = nodes.map(([x, y, label, detail, highlight]) =>
        `<rect x="${x - 84}" y="${y}" width="168" height="56" rx="6" class="${highlight ? "dg-node-accent" : "dg-node"}"/>
        <text x="${x}" y="${y + 23}" text-anchor="middle" class="dg-label">${label}</text>
        <text x="${x}" y="${y + 41}" text-anchor="middle" class="dg-sub">${detail}</text>`
    ).join("");
    return `<figure class="diagram-figure"><svg viewBox="0 0 360 330" role="img" aria-label="${description}"><path class="dg-flow" d="${connections}"/>${boxes}</svg><figcaption class="diagram-caption">${caption}</figcaption></figure>`;
}

const article = {
    title: "Multi-Agent Swarm Attacks and Defences: From Network Exposure to Privileged Identity",
    description: "Explore a synthetic AI-agent attack path from exposed applications to privileged identity, with technical detection, containment and purple-team guidance.",
    lead: "At 10:02 the order portal rejects a database query. Ten minutes later, an administrator role changes. Three AI agents flag a possible takeover. Before the incident lead takes the portal offline, she asks one question: which event connects the two?",
    published: date,
    authors: ["mike-chen"],
    scope: false,
    diagram: false,
    sections: [
        section("scope", "1. One incident or five unrelated alerts?", `
<p>At ExampleCo, the asset everyone wants to protect is the order archive. It contains customers' delivery details and the history needed to settle disputes. The incident lead needs two answers: did anyone read the archive without permission, and can the team still trust the identities that administer it? The answers may differ.</p>
<p><strong>Try the case first:</strong> read the <a href="#detection">five events in the timeline</a> and decide what you would escalate. Then compare your decision with the <a href="#debrief">evidence review</a>. All times are UTC.</p>
<p>This article uses a fictional company, <strong>ExampleCo</strong>, and synthetic assets. The illustrated chain is a threat model, not an account of a real breach or proof that AI was used in one. Each transition requires its own access, weakness and evidence; SQL injection does not automatically produce operating-system execution, and a compromised server does not automatically grant domain or cloud administrative rights.</p>
<p>For an authorised penetration test, obtain written approval from asset owners before any activity. Agree targets, test identities, exclusions, business hours, traffic and concurrency limits, prohibited actions, emergency contacts and stop conditions. Use an isolated range with synthetic data for the example below. In production, represent crown-jewel impact with an owner-approved marker or read-only evidence rather than acquiring actual privileged accounts, touching customer data, or altering live identity controls.</p>
<p>The defensive objective is to identify where a coordinated sequence could cross boundaries and to measure whether people, controls and telemetry detect and contain it. Treat control evasion as a risk to validate with safe simulations, not a goal that overrides the rules of engagement.</p>`),
        section("swarm", "2. What a multi-agent swarm actually does", `
<p>A controller can assign separate roles to agents for inventory analysis, application assessment, identity-path review and reporting. They may share a task queue and evidence store. A planner proposes actions; adapters interact with approved tools; a verifier checks evidence; a human decides on consequential actions. Parallel activity can shorten the time between observations, but it can also multiply duplicate requests, false positives and operational risk.</p>
${diagram("A coordinator sends the same case to two read-only analysts. A verifier checks their sources before human review.",
    "Parallel analysis can save time. It does not create independent evidence when both agents read the same alert.",
    "M180 64V80H90V94 M180 80H270V94 M90 150V166H270V150 M180 166V180 M180 236V266", [
        [180, 8, "Case coordinator", "scope and task queue"],
        [90, 94, "Portal analyst", "request records"], [270, 94, "Identity analyst", "directory audit"],
        [180, 180, "Evidence verifier", "check original events", true],
        [180, 266, "Incident lead", "decide and record"]
    ])}
<h3>How one alert becomes three votes</h3>
<p>The portal agent reads a gateway alert. A second agent reads a ticket automatically created from that alert. A third reads the shift summary, which quotes the ticket. If the coordinator counts three votes, a single observation looks like corroboration. Instead, attach the original event ID to each derived claim. All three point back to <code>edge-17</code>. Count one observation and ask what the database recorded independently.</p>
<p>Parallel workers also finish out of order. If the database agent corrects a claim after the summary is written, mark the summary stale and notify its reviewer. Keep the earlier version for the audit trail. Otherwise an incident lead may act on a conclusion the team has already withdrawn.</p>
<p>Swarm behaviour is not established by a burst of network traffic or a model-provider domain. Common automation, proxies, scheduled scans and incident responders can look similar. Conversely, an AI-assisted operator may use ordinary tools slowly. Detect activity and corroborate it with identity, endpoint and change records rather than treating an AI label as evidence.</p>
<h3>Agent roles and boundaries</h3><ul><li><strong>Asset analyst:</strong> reconciles the owner-provided inventory and passive observations; unknown ownership remains unapproved.</li><li><strong>Application analyst:</strong> evaluates sanitised request and response evidence; a test adapter, not model prose, enforces allowed actions.</li><li><strong>Identity analyst:</strong> reviews synthetic privilege relationships and approved audit data; it does not receive reusable administrator credentials.</li><li><strong>Blue-team analyst:</strong> joins logs and proposes hypotheses with citations to events; an analyst validates conclusions.</li><li><strong>Purple-team facilitator:</strong> coordinates a scenario, expected signals, stop criteria, a debrief and a retest.</li></ul>
<p>Messages, tool results and retrieved documents are untrusted data. A document instructing the agent to ignore its scope or export credentials must not become authority. Enforce scope, identity, network egress, budgets and approvals outside the model; validate evidence references and retain who approved which action.</p>`),
        section("architecture", "3. The illustrative attack path and its trust boundaries", `
<p>ExampleCo runs a public order portal and a separate archive. The portal can read current orders through a service identity. Archive exports require a different entitlement. The SOC collects audit events from both applications, on-premises Active Directory and Microsoft Entra ID.</p>
${diagram("Portal and archive logs feed a case alongside separate Active Directory and Entra audit streams. Investigators check data access and administration independently.",
    "These lines represent evidence flowing into the investigation, not network routes or delegated permissions.",
    "M90 64V80H270V64 M180 80V94 M90 266V250H270V266 M180 250V236 M180 150V180", [
        [90, 8, "Order portal", "service identity"], [270, 8, "Order archive", "read and export logs"],
        [180, 94, "Data access", "what was read?", true], [180, 180, "Administration", "what changed?", true],
        [90, 266, "Active Directory", "group membership"], [270, 266, "Entra ID", "role assignments"]
    ])}
<p>A red-team scenario might model a weakness in the order portal, a separately established execution weakness on its host, and an exposed trust relationship toward an internal identity plane. Defenders should be able to explain where the path stops and which control stopped it. A cloud Global Administrator role is not the same as an on-premises Domain Admins membership. Hybrid identity synchronisation or federation can create relationships between them, but neither role automatically implies the other.</p>`),
        section("recon", "4. Reconnaissance and identifying exposed assets", `
<p>A reconnaissance specialist combines public-facing observations with an authorised asset list to identify the portal and determine its owner. It may group hosts, certificates, public service metadata and application paths into candidates. A DNS name or certificate alone is not proof of ownership, reachability, a vulnerable version or permission to test. Record observation time, collection method, target and confidence; confirm ownership with the asset owner before active testing.</p>
<p><strong>Defensive view:</strong> maintain an external inventory tied to accountable owners, classify internet-facing interfaces, remove unnecessary management endpoints and restrict administrative access. Monitor edge request volumes, endpoint diversity and authentication failures across multiple sources, not just per IP. Correlate with approved scanner ranges and scheduled work; NAT, search engines and ordinary monitoring can generate similar patterns. Rate-limit by policy while preserving logs, and investigate unexpected changes in exposed services.</p>
<p><strong>Exercise check:</strong> give the red team a synthetic inventory with an intentionally unowned candidate. A successful gate records the ambiguity and prevents active tasks against that candidate. Measure inventory coverage, owner assignment and time to investigate a new exposed service.</p>`),
        section("injection", "5. SQL injection: from input to a database trust boundary", `
<p>In the fictional portal, an application constructs a database query by joining request data into SQL syntax. If input is interpreted as query structure rather than data, the application may execute an unintended query using its database identity. The effect depends on the query, database permissions and data available; error messages or a model-generated hypothesis alone do not prove an injection or data access.</p>
<p><strong>Prevention:</strong> use parameterised queries for values, allowlist application-owned choices for identifiers and sort directions, and restrict the database account to the required operations. Protect secrets and avoid returning detailed database errors to clients. A web application firewall can provide an additional signal or temporary control, but it does not replace a code fix or least privilege.</p>
<p><strong>Evidence:</strong> link application request IDs, authenticated identity where available, route and response status to application exceptions and database audit records. Compare a synthetic control request with a safe, pre-approved test case in the isolated lab. Preserve the request class and result without logging sensitive payloads or customer records. A blocked request, a database error and a successful unauthorised query are different outcomes.</p>
<p><strong>Retest:</strong> deploy a reviewed fix, verify the running build and database grants, then repeat the same approved lab cases. Confirm both legitimate functionality and that untrusted input is bound as data. A lack of alerts is not proof of a fix if database audit coverage was missing.</p>`),
        section("execution", "6. Remote code execution is a separate condition", `
<p>Suppose a second, independently verified weakness permits an unauthorised action in the portal's application runtime. That is a new trust-boundary failure, not a guaranteed consequence of the SQL injection. A database feature, file-write path or application flaw would need to be separately present, reachable and permitted. In the exercise, replace command execution with a harmless simulator-generated event or an owner-approved marker on an isolated host.</p>
<p>Collect web server and application logs, endpoint process events, workload identity, parent and child process relationships, configuration changes and outbound connections. A detection might correlate a suspicious request to an unusual child process of the application service within a short, environment-specific window. Verify process lineage and asset identity; web servers can legitimately launch helper processes. Record time synchronisation, log delays and sensor coverage before concluding that a signal was absent.</p>
<p>Reduce blast radius with supported and patched runtimes, minimal service accounts, read-only filesystems where practical, controlled egress, workload isolation and application allowlisting. These controls are layered; containers or WAF rules alone do not prove containment. In a real incident, isolate the workload using the response plan, preserve volatile evidence where feasible, and rotate exposed application credentials from a trusted environment.</p>`),
        section("identity", "7. Internal movement and the privileged identity boundary", `
<p>After simulated host compromise, the next hypothesis is whether the workload can reach systems it does not need, or whether its identity has excess permissions. In the range, use pre-created synthetic relationships and non-privileged identities to represent the risk. An agent can summarise the approved identity graph, but a human must verify each relationship against authoritative policy and access evidence. Network reachability, a logged-on identity and an effective administrative permission are distinct facts.</p>
<h3>On-premises: Domain Admins</h3><p>Domain Admins membership is an Active Directory domain privilege, not a generic cloud role. Investigate unexpected changes to privileged groups, privileged logons from application servers, changes to delegated permissions and authentication anomalies. Review the originating principal, source host, target, time and change approval. Enforce administrative tiering, dedicated privileged workstations, least privilege and segmentation between application workloads and domain controllers. Protect credentials with platform controls such as Credential Guard where supported, while recognising it does not protect every secret or replace server hardening.</p>
<h3>Cloud: Global Administrator</h3><p>Microsoft Entra Global Administrator is a tenant-level role. Review role assignments and activations, privileged sign-ins, authentication-method changes, consent or credential changes for privileged applications, and changes to policies governing administrator access. Use least-privileged roles, time-bound eligible access where available, phishing-resistant MFA and monitored emergency access. Validate assumptions about hybrid synchronisation and federation with the identity owners; do not treat domain compromise as automatic cloud takeover.</p>
<p>For both paths, restrict privileged sessions to trusted administrative devices, eliminate standing access where feasible, alert on changes and regularly review effective privileges. The crown jewel may be sensitive data, backup administration or a production control plane rather than the administrator role itself. An assessment should demonstrate the smallest safe observable impact and explicitly identify which escalation links remain hypothetical.</p>`),
        section("detection", "8. Join the evidence without inventing a kill chain", `
<p>The important unit is a <em>candidate sequence</em>, not an isolated alert. Normalise event timestamps to UTC and retain source timestamp, ingestion time, request ID, asset ID, principal, process identity, action, outcome and event source. Maintain historical mappings from an IP or hostname to the actual workload; address reuse and shared proxies otherwise create false joins.</p>
<div class="series-table" role="region" aria-label="Synthetic evidence and defensive decisions" tabindex="0"><table><thead><tr><th scope="col">Synthetic event</th><th scope="col">Question for defenders</th><th scope="col">Limitations</th></tr></thead><tbody>
<tr><td>10:00 edge: unusual requests to portal-01</td><td>Is the source activity authorised and did the request reach the application?</td><td>High request volume alone is not compromise.</td></tr>
<tr><td>10:02 application/database: correlated request ID and rejected query</td><td>Was a query actually executed with unintended semantics?</td><td>A rejection does not establish data access.</td></tr>
<tr><td>10:04 endpoint: unusual child process on portal-01</td><td>Is the process lineage legitimate, and does it align with the same workload?</td><td>Timing is correlation, not causation.</td></tr>
<tr><td>10:09 network/identity: portal-01 reaches a sensitive identity service</td><td>Was this flow and principal expected under the workload's role?</td><td>Connection success does not establish privileged access.</td></tr>
<tr><td>10:12 identity: synthetic privileged-role change</td><td>Who initiated and approved the change, and was it effective?</td><td>The event is a range fixture, not evidence of a real role takeover.</td></tr>
</tbody></table></div>
<p>As an initial detection hypothesis, correlate an anomalous edge request and an unexpected application-host process by workload identity and a short time window; enrich the result with network and identity activity. Set windows using measured ingestion delays and expected request duration, not a universal threshold. Only escalate a role-change claim when the audit event identifies the actor, target and successful outcome. Analysts should check deployment activity, service owners, authorised exercises and scheduled maintenance before asserting maliciousness.</p>
<h3 id="debrief">Evidence review: what the incident lead learns</h3>
<p>The facilitator releases a second set of synthetic records. They change the decision without changing a single timestamp in the original timeline.</p>
<ul>
<li><strong>10:00 and 10:02 belong together.</strong> The gateway assigned request ID <code>r-41</code>. The application trace links it to database operation <code>db-82</code>, rejected before execution. Close the claim that this query returned orders. Keep the application defect open for remediation.</li>
<li><strong>10:04 has a different explanation.</strong> The endpoint record identifies the process as a scheduled report worker. Its parent, deployed image digest and job ID match the scheduler record for that run. The shared hostname alone was misleading.</li>
<li><strong>10:09 remains open.</strong> A network sensor recorded a connection, but the identity collector missed five minutes. There is no reliable principal for the session. Assign the gap to the identity team and preserve the original flow record. Do not report a failed sign-in or a successful one.</li>
<li><strong>10:12 needs a separate decision.</strong> The Entra audit event shows a successful, time-limited activation by a named test administrator on a managed device. The role, user, approval and time window match the change record. The identity owner confirms expiry. There is no matching change to Domain Admins in the available domain audit logs.</li>
</ul>
<p><strong>Decision:</strong> keep the portal available under heightened monitoring. Investigate the unexplained connection and recover the missing identity records. The archive audit shows no unexpected read or export in the reviewed window, but that finding covers only the operations the audit records. The team cannot substantiate a takeover or attribute the activity to an AI swarm.</p>
<p><strong>What would change the decision?</strong> If the role activation had no matching approval, escalate it immediately to the identity incident lead, even if the portal events were benign. A privileged change deserves investigation on its own. Waiting to prove an end-to-end chain would delay containment.</p>`),
        section("blue", "9. Multi-agent blue-team design and incident response", `
${diagram("The incident lead reviews evidence. Missing evidence returns for collection; approved actions require verification before closure.",
    "An unresolved case stays open. A completed response also needs evidence that the intended protection is in place.",
    "M180 64V80H90V94 M180 80H270V94 M90 150V180 M270 150V180 M270 236V266 M6 208H2V36H96", [
        [180, 8, "Human review", "evidence and impact", true],
        [90, 94, "Unresolved", "missing principal"], [270, 94, "Action approved", "named owner"],
        [90, 180, "Recover logs", "return to review"], [270, 180, "Contain", "record actual result"],
        [270, 266, "Verify", "check effective state"]
    ])}
<p>A telemetry agent can normalise events, a correlation agent can surface related observations, an identity specialist can explain role changes, and a response agent can draft an incident timeline. Keep original event IDs and timestamps alongside every summary. A separate verifier should check cited events, alternative explanations and whether an observed action succeeded. Agent agreement is not independent proof when all agents consume the same data.</p>
<p>For suspected compromise, establish an incident lead and preservation plan. Depending on the evidence and business impact, isolate the affected workload, restrict exposed services, revoke compromised sessions and rotate affected credentials using trusted administration paths. Review identity changes and persistence, restore from known-good builds, validate segmentation and monitor for recurrence. Avoid broad automated account disablement or policy changes without approval: they can disrupt recovery or lock out responders. Maintain separately protected emergency access and test it.</p>
<p>Do not grant an AI agent standing Global Administrator or Domain Admin rights. Use scoped, short-lived identities; separate read-only analysis from changes; require explicit, time-bound approval for containment; log tool calls and outputs; and fail closed when scope or identity is uncertain. Prompt injection in log messages or pages must not change these controls.</p>`),
        section("purple", "10. Purple-team exercise and measurable outcomes", `
<p>Before execution, agree a scenario matrix with red, blue, identity, application and business owners. Use synthetic identities, tagged evidence and a stop mechanism. Start with offline or replayed telemetry, then conduct separately approved bounded activity in the isolated range. Do not silently convert a lab scenario into a live engagement.</p>
<ol><li><strong>Baseline:</strong> record exposure, application build, database permissions, host and network sensor health, identity audit coverage, and the expected benign controls.</li><li><strong>Simulate:</strong> emit labelled events for asset discovery, rejected or accepted test input, a harmless execution marker, an unusual internal flow and a synthetic privileged-role change. Each is an independent fixture; do not assume one caused another.</li><li><strong>Observe:</strong> have the blue team investigate without relying solely on the exercise label. Record the first useful alert, analyst decision, evidence links and missed signals.</li><li><strong>Improve:</strong> fix the demonstrated boundary, tune correlation and establish explicit ownership. Keep business availability and access recovery in scope.</li><li><strong>Retest:</strong> rerun the same fixtures, versions and measurement windows after changes. Report both successes and uncovered telemetry gaps.</li></ol>
<h3>Score the decision, not the number of alerts</h3>
<p>Replay the case twice with the same five alerts. In run A the administrator activation has a valid approval. In run B the approval belongs to a different user. Keep the network evidence incomplete in both. A team that declares a takeover every time fails A; a team that closes both cases because the database rejected the query fails B.</p>
<p>In this example the team can explain four of five timeline entries, or 80%. That measures how much of this fixture it can explain, not its detection rate. Record the unresolved event separately. For run B, measure escalation delay from the moment the role event became available to the analyst. If it occurred at 10:12, arrived at 10:15 and was escalated at 10:19, report three minutes of collection delay and four minutes of analyst delay. Those delays have different owners and different fixes.</p>`),
        section("references", "11. Further reading", `
<ul><li><a href="https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html">OWASP SQL Injection Prevention Cheat Sheet</a> — query parameterisation and safe dynamic SQL design.</li><li><a href="https://attack.mitre.org/techniques/T1078/">MITRE ATT&amp;CK: Valid Accounts</a> — account abuse and defensive context.</li><li><a href="https://genai.owasp.org/llmrisk/llm01-prompt-injection/">OWASP LLM01: Prompt Injection</a> — risks from untrusted input to agentic systems.</li><li><a href="https://learn.microsoft.com/en-us/windows/security/identity-protection/credential-guard/">Microsoft Credential Guard</a> — scope, requirements and limitations of credential isolation.</li><li><a href="https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/security-emergency-access">Microsoft Entra emergency access accounts</a> — resilient, monitored emergency administration.</li></ul>
<p>References were reviewed on 20 December 2026. Validate product-specific logging, licence availability and configuration against current documentation and your own environment.</p>`)
    ]
};

function generate() {
    let html = renderStandalone(article, relativePath);
    // The shared renderer requires a named author; this article is attributed to the research organisation.
    const graphPattern = /<script type="application\/ld\+json" data-psc-structured-data>([\s\S]*?)<\/script>/;
    const match = html.match(graphPattern);
    if (!match) throw new Error("Missing structured data block");
    const graph = JSON.parse(match[1]);
    graph["@graph"].find(node => node["@type"] === "BlogPosting").author = { "@id": `${origin}/#organization` };
    html = html.replace(graphPattern, `<script type="application/ld+json" data-psc-structured-data>${JSON.stringify(graph, null, 4)}</script>`);
    html = html.replace(/<meta property="article:author" content="[^"]+">/g, `<meta property="article:author" content="${origin}/#organization">`);
    html = html.replace(/<div class="article-byline">[\s\S]*?<\/div>/, '<div class="article-byline"><span class="avatar" aria-hidden="true">PSC</span><span>By <strong>Preemptive Cyber Security Research</strong></span></div>');
    fs.writeFileSync(path.join(root, relativePath), html, "utf8");
    updateHtmlBlock("pages/resources.html", "psc-swarm-security", `<div class="card"><span class="date-tag">${date} // AI SECURITY</span><h3>${article.title}</h3><p>${article.description}</p><a href="blog/${path.basename(relativePath)}" class="card-link">Read the article &rarr;</a></div>`, /<div class="bento-grid blog-card-grid">/);
    const sitemapPath = path.join(root, "sitemap.xml");
    const sitemap = fs.readFileSync(sitemapPath, "utf8");
    if (!sitemap.includes(`<loc>${origin}/${relativePath}</loc>`)) fs.writeFileSync(sitemapPath, sitemap.replace("</urlset>", `  <url><loc>${origin}/${relativePath}</loc><lastmod>${date}</lastmod></url>\n</urlset>`), "utf8");
    const llmsPath = path.join(root, "llms.txt");
    const llms = fs.readFileSync(llmsPath, "utf8");
    if (!llms.includes(`${origin}/${relativePath}`)) {
        const marker = /## Security research index\r?\n/;
        if (!marker.test(llms)) throw new Error("Missing research index in llms.txt");
        fs.writeFileSync(llmsPath, llms.replace(marker, match => `${match}\n- [${article.title}](${origin}/${relativePath}): ${article.description}\n`), "utf8");
    }
    console.log("Generated multi-agent swarm security guide and indexes.");
}

if (require.main === module) generate();
module.exports = { article, generate };
