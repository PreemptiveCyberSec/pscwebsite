const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "assets", "js", "services.js"), "utf8");
const catalogue = vm.runInNewContext(`${source.split("// --- Render ---")[0]}\nCATEGORIES;`);
const training = catalogue.find(category => category.id === "training");
const ai = catalogue.find(category => category.id === "ai");

test("AI Security retains its ten existing capabilities and adds topic-specific methodologies", () => {
    const original = ["ai-llm", "ai-agent", "ai-harness", "ai-mcp", "ai-a2a", "ai-redteam", "ai-rag", "ai-supply", "ai-rack", "ai-gov"];
    const additions = {
        "ai-artex-simulation": "ARTEX",
        "ai-multi-agent-red": "Red Team",
        "ai-swarm-simulation": "Swarm",
        "ai-reconnaissance": "Reconnaissance",
        "ai-multi-agent-blue": "Blue Team",
        "ai-multi-agent-purple": "Purple Team"
    };
    assert.deepEqual(Array.from(ai.services.slice(0, 10), service => service.id), original);
    assert.equal(ai.services.length, original.length + Object.keys(additions).length);
    for (const [id, topic] of Object.entries(additions)) {
        const service = ai.services.find(item => item.id === id);
        assert.ok(service, `Missing ${id}`);
        assert.match(service.name, new RegExp(topic, "i"));
        assert.equal(service.enquiryService, id);
        assert.equal(service.phases.length, 6);
        assert.equal(service.deliverables.length, 4);
        assert.ok(service.frameworks.length);
    }
});

test("training includes the original five courses and one unique Purple Team AI course", () => {
    assert.equal(training.services.length, 6);
    const ids = training.services.map(service => service.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ["se-redteam", "tool-dev", "osint-asm", "mobile-sec", "blueteam-cti", "purple-team-ai"]) {
        assert.ok(ids.includes(id), `Missing training course: ${id}`);
    }
});

test("Purple Team AI has a complete original syllabus without third-party course references", () => {
    const course = training.services.find(service => service.id === "purple-team-ai");
    assert.equal(course.name, "Purple Team AI: Attacking and Defending AI");
    assert.equal(course.enquiryService, course.id);
    assert.ok(course.icon.includes("<svg"));
    assert.ok(course.audience);
    assert.ok(course.prerequisites);
    assert.equal(course.phases.length, 12);
    assert.equal(course.outcomes.length, 4);
    for (const [title, description] of course.phases) {
        assert.ok(title);
        assert.ok(description.includes("Lab:") || title.startsWith("Purple-team capstone"));
    }
    for (const topic of ["Prompt injection", "RAG", "MCP", "Adversarial examples", "Poisoning", "release integrity", "governance"]) {
        assert.ok(course.phases.some(phase => phase.join(" ").includes(topic)), `Missing topic: ${topic}`);
    }
    assert.equal(Object.hasOwn(course, "references"), false);
    assert.doesNotMatch(source, /Further reading|independent courses|arcanum-sec\.com|antisyphontraining\.com|coursera\.org/i);
});

test("every catalogue item retains complete methodology data and unique category IDs", () => {
    assert.equal(new Set(catalogue.map(category => category.id)).size, catalogue.length);
    for (const category of catalogue) {
        assert.equal(new Set(category.services.map(service => service.id)).size, category.services.length);
        for (const service of category.services) {
            for (const field of ["id", "icon", "name", "overview"]) assert.ok(service[field], `${category.id}: missing ${field}`);
            for (const field of ["phases", "frameworks", "deliverables"]) assert.ok(service[field].length > 0);
        }
    }
});
