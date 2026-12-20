const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const slug = "multi-agent-swarm-attacks-defences.html";
const read = relativePath => fs.readFileSync(path.join(root, relativePath), "utf8");
const html = read(path.join("pages", "blog", slug));

test("the article contains accessible diagrams and linked, topic-specific sections", () => {
    const sections = ["scope", "swarm", "architecture", "recon", "injection", "execution", "identity", "detection", "blue", "purple", "references"];
    for (const id of sections) {
        assert.ok(html.includes(`href="#${id}"`), `Missing contents link: ${id}`);
        assert.ok(html.includes(`id="${id}"`), `Missing section: ${id}`);
    }
    assert.equal((html.match(/<svg viewBox="0 0 360 \d+" role="img" aria-label=/g) || []).length, 3);
    assert.equal((html.match(/<figcaption class="diagram-caption">/g) || []).length, 3);
    assert.match(html, /does not automatically grant domain or cloud administrative rights/);
    assert.match(html, /Global Administrator role is not the same as an on-premises Domain Admins membership/);
    assert.match(html, /simulator-generated event/);
    assert.match(html, /phishing-resistant MFA/);
});

test("research organisation attribution and site discovery are consistent", () => {
    const match = html.match(/<script type="application\/ld\+json" data-psc-structured-data>([\s\S]*?)<\/script>/);
    assert.ok(match);
    const post = JSON.parse(match[1])["@graph"].find(node => node["@type"] === "BlogPosting");
    const url = `https://preemptivecybersec.com/pages/blog/${slug}`;
    assert.equal(post.mainEntityOfPage, url);
    assert.equal(post.datePublished, "2026-12-20");
    assert.equal(post.author["@id"], "https://preemptivecybersec.com/#organization");
    assert.match(html, /By <strong>Preemptive Cyber Security Research<\/strong>/);
    assert.ok(read(path.join("pages", "resources.html")).includes(`blog/${slug}`));
    for (const file of ["sitemap.xml", "llms.txt", "feed.xml"]) assert.ok(read(file).includes(url), `Missing ${file} entry`);
});
