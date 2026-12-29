/* Boundarywave framework pages: filters, control matrix and evidence-based self-assessment. */
(function (scope) {
    "use strict";

    var IMPLEMENTATION = { none: ["Not in place", 0], planned: ["Planned", 0.25], partial: ["Partly in place", 0.5], full: ["Implemented", 1], na: ["Not applicable", null] };
    var EVIDENCE = { none: ["No evidence", 0.25], documented: ["Documented", 0.5], tested: ["Tested", 0.8], verified: ["Independently verified", 1] };
    var NOTE_LIMIT = 500;
    var FILE_LIMIT = 262144;

    function has(object, key) { return typeof key === "string" && Object.prototype.hasOwnProperty.call(object, key); }

    function score(controls, answers) {
        var totals = { claimed: 0, proven: 0, weight: 0, assessed: 0 }, layers = [], gaps = [];
        controls.forEach(function (control) {
            var answer = answers[control.id], layer = layers[control.layer] = layers[control.layer] || { proven: 0, weight: 0 };
            if (answer) totals.assessed += 1;
            if (answer && answer.implementation === "na") return;
            var claimed = answer ? IMPLEMENTATION[answer.implementation][1] : 0;
            var proven = answer ? Math.min(claimed, EVIDENCE[answer.evidence][1]) : 0;
            totals.claimed += claimed * control.weight;
            totals.proven += proven * control.weight;
            totals.weight += control.weight;
            layer.proven += proven * control.weight;
            layer.weight += control.weight;
            if (proven < 1) gaps.push({ id: control.id, proven: proven, gap: (1 - proven) * control.weight });
        });
        function percent(value, weight) { return weight ? Math.round(value / weight * 100) : null; }
        return {
            claimed: percent(totals.claimed, totals.weight),
            proven: percent(totals.proven, totals.weight),
            assessed: totals.assessed,
            layers: layers.map(function (l) { return percent(l.proven, l.weight); }),
            gaps: gaps.sort(function (a, b) { return b.gap - a.gap || a.id.localeCompare(b.id); })
        };
    }

    // Keeps only known controls and values, so stored or imported data cannot add anything else.
    function sanitize(input, ids) {
        var clean = {};
        if (!input || typeof input !== "object") return clean;
        ids.forEach(function (id) {
            var answer = Object.prototype.hasOwnProperty.call(input, id) && input[id];
            if (!answer || !has(IMPLEMENTATION, answer.implementation)) return;
            clean[id] = {
                implementation: answer.implementation,
                evidence: has(EVIDENCE, answer.evidence) ? answer.evidence : "none",
                notes: typeof answer.notes === "string" ? answer.notes.slice(0, NOTE_LIMIT) : ""
            };
        });
        return clean;
    }

    // A leading apostrophe stops spreadsheets from running a note as a formula.
    function csvCell(value) {
        var text = String(value === null || value === undefined ? "" : value);
        if (/^\s*[=+\-@]/.test(text) || /^[\t\r]/.test(text)) text = "'" + text;
        return '"' + text.replace(/"/g, '""') + '"';
    }

    scope.BWAssess = { score: score, sanitize: sanitize, csvCell: csvCell };
    if (typeof document === "undefined") return;

    var source = document.getElementById("bw-data");
    if (!source) return;
    var data = JSON.parse(source.textContent);
    var $ = function (id) { return document.getElementById(id); };
    var ids = data.controls.map(function (c) { return c.id; });
    var byId = new Map(data.controls.map(function (c) { return [c.id, c]; }));
    var cards = new Map(ids.map(function (id) { return [id, $(id)]; }));
    var haystack = new Map(data.controls.map(function (c) { return [c.id, (cards.get(c.id).textContent + " " + data.layers[c.layer]).toLocaleLowerCase()]; }));
    var PRIORITY = { 3: "Critical", 2: "High", 1: "Medium" };
    var FILTERS = ["fn", "phase", "priority"];
    var storageKey = "pcs-" + data.framework.toLowerCase() + "-assessment";
    var view = { axis: "phase", colour: "priority" };
    var answers = {};
    var toastTimer;

    function esc(value) {
        return String(value).replace(/[&<>"']/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]; });
    }
    function toast(message) {
        var box = $("bw-toast");
        box.textContent = message;
        box.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { box.classList.remove("show"); }, 3200);
    }

    /* ---------- Storage ---------- */
    try { answers = sanitize(JSON.parse(localStorage.getItem(storageKey) || "{}"), ids); } catch (error) { answers = {}; }
    function save() {
        try { localStorage.setItem(storageKey, JSON.stringify(answers)); }
        catch (error) { toast("This browser is not saving answers. Export JSON to keep them."); }
    }

    /* ---------- Filters ---------- */
    function matches(control) {
        var query = $("bw-search").value.trim().toLocaleLowerCase();
        return (!query || query.split(/\s+/).every(function (word) { return haystack.get(control.id).includes(word); })) &&
            (!$("bw-fn").value || control.fn === $("bw-fn").value) &&
            (!$("bw-phase").value || control.lifecycle.includes($("bw-phase").value)) &&
            (!$("bw-priority").value || String(control.weight) === $("bw-priority").value);
    }
    function applyFilters() {
        var visible = 0;
        data.controls.forEach(function (control) {
            var show = matches(control);
            cards.get(control.id).hidden = !show;
            if (show) visible += 1;
        });
        document.querySelectorAll(".bw-group").forEach(function (group) { group.hidden = !group.querySelector(".bw-control:not([hidden])"); });
        $("bw-count").textContent = visible + " of " + data.controls.length + " controls" + (visible ? "" : ". Reset the filters to see them all.");
        var params = new URLSearchParams(location.search);
        [["q", $("bw-search").value.trim()]].concat(FILTERS.map(function (key) { return [key, $("bw-" + key).value]; })).forEach(function (pair) {
            if (pair[1]) params.set(pair[0], pair[1]); else params.delete(pair[0]);
        });
        var query = params.toString();
        try { history.replaceState(null, "", location.pathname + (query ? "?" + query : "") + location.hash); } catch (error) { /* Some file: URLs do not allow this. */ }
        renderMatrix();
    }
    function resetFilters() {
        $("bw-search").value = "";
        FILTERS.forEach(function (key) { $("bw-" + key).value = ""; });
        applyFilters();
    }

    /* ---------- Matrix ---------- */
    function status(id) {
        var answer = answers[id];
        if (!answer) return ["unassessed", "Not assessed"];
        if (answer.implementation === "na") return ["na", "Not applicable"];
        var proven = Math.min(IMPLEMENTATION[answer.implementation][1], EVIDENCE[answer.evidence][1]);
        return proven >= 0.8 ? ["strong", "Proven 80–100%"] : proven >= 0.5 ? ["partial", "Proven 50–79%"] : ["gap", "Proven under 50%"];
    }
    function renderMatrix() {
        var columns = view.axis === "phase" ? data.phases : data.functions;
        var keys = Object.keys(columns), byPriority = view.colour === "priority";
        var html = '<table class="hx-table bw-matrix"><thead><tr><th scope="col">Assurance layer</th>' + keys.map(function (key) { return '<th scope="col">' + esc(columns[key]) + "</th>"; }).join("") + "</tr></thead><tbody>";
        data.layers.forEach(function (layer, index) {
            html += '<tr><th scope="row">' + esc(layer) + "</th>" + keys.map(function (key) {
                var chips = data.controls.filter(function (c) { return c.layer === index && (view.axis === "phase" ? c.lifecycle.includes(key) : c.fn === key); }).map(function (c) {
                    var state = byPriority ? ["p" + c.weight, PRIORITY[c.weight] + " priority"] : status(c.id);
                    return '<button type="button" class="bw-chip bw-' + state[0] + '" data-bw-open="' + c.id + '" title="' + esc(c.name + " — " + state[1]) + '"' + (matches(c) ? "" : " disabled") + ' aria-label="' + esc(c.id + " " + c.name + ", " + state[1]) + '">' + c.id.slice(4) + "</button>";
                }).join("");
                return "<td>" + (chips || '<span class="bw-empty" aria-label="No controls">·</span>') + "</td>";
            }).join("") + "</tr>";
        });
        $("bw-matrix").innerHTML = html + "</tbody></table>";
        $("bw-legend").innerHTML = (byPriority
            ? [["p3", "Critical"], ["p2", "High"], ["p1", "Medium"]]
            : [["strong", "Proven 80–100%"], ["partial", "50–79%"], ["gap", "Under 50%"], ["unassessed", "Not assessed"], ["na", "Not applicable"]]
        ).map(function (item) { return '<span><i class="bw-' + item[0] + '"></i>' + item[1] + "</span>"; }).join("");
        document.querySelectorAll("[data-bw-axis]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.bwAxis === view.axis)); });
        document.querySelectorAll("[data-bw-colour]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.bwColour === view.colour)); });
    }

    function reveal(id) {
        var card = cards.get(id);
        if (!card) return;
        if (card.hidden) { resetFilters(); toast("Filters cleared to show " + id + "."); }
        card.open = true;
        card.scrollIntoView({ block: "start" });
        card.querySelector("summary").focus({ preventScroll: true });
    }

    /* ---------- Assessment ---------- */
    function options(map, placeholder) {
        return (placeholder ? '<option value="">' + placeholder + "</option>" : "") + Object.keys(map).map(function (key) { return '<option value="' + key + '">' + map[key][0] + "</option>"; }).join("");
    }
    document.querySelectorAll(".bw-assess").forEach(function (box) {
        var id = box.dataset.assess;
        box.innerHTML = '<div><label for="' + id + '-impl">Implementation</label><select class="hx-select" id="' + id + '-impl" data-field="implementation">' + options(IMPLEMENTATION, "Not assessed") + "</select></div>" +
            '<div><label for="' + id + '-ev">Evidence</label><select class="hx-select" id="' + id + '-ev" data-field="evidence">' + options(EVIDENCE) + "</select></div>" +
            '<div class="bw-assess-notes"><label for="' + id + '-note">Notes</label><textarea class="hx-input" id="' + id + '-note" data-field="notes" rows="2" maxlength="' + NOTE_LIMIT + '" placeholder="Evidence location or next step"></textarea></div>';
        box.addEventListener("input", function (event) {
            var field = event.target.dataset.field;
            if (!field) return;
            var implementation = box.querySelector('[data-field="implementation"]').value;
            if (implementation) answers[id] = { implementation: implementation, evidence: box.querySelector('[data-field="evidence"]').value, notes: box.querySelector('[data-field="notes"]').value };
            else delete answers[id];
            save();
            syncBox(box, field === "notes");
            renderScore();
            if (view.colour === "assessment") renderMatrix();
        });
    });
    function syncBox(box, keepText) {
        var answer = answers[box.dataset.assess];
        box.querySelector('[data-field="implementation"]').value = answer ? answer.implementation : "";
        var evidence = box.querySelector('[data-field="evidence"]'), notes = box.querySelector('[data-field="notes"]');
        evidence.value = answer ? answer.evidence : "none";
        if (!keepText) notes.value = answer ? answer.notes : "";
        evidence.disabled = !answer || answer.implementation === "na";
        notes.disabled = !answer;
    }
    function renderScore() {
        var result = score(data.controls, answers);
        var show = function (value) { return value === null ? "n/a" : value + "%"; };
        $("bw-proven").textContent = show(result.proven);
        $("bw-claimed").textContent = show(result.claimed);
        $("bw-assessed").textContent = result.assessed + " of " + data.controls.length + " assessed";
        $("bw-layers").innerHTML = data.layers.map(function (name, i) {
            var value = result.layers[i];
            return "<div><span>" + esc(name) + "</span><b>" + show(value) + '</b><i aria-hidden="true"><i style="width:' + (value || 0) + '%"></i></i></div>';
        }).join("");
        $("bw-gaps").innerHTML = result.gaps.slice(0, 6).map(function (gap) {
            var control = byId.get(gap.id);
            return '<li><button type="button" data-bw-open="' + gap.id + '"><b>' + gap.id + "</b>" + esc(control.name) + " (" + PRIORITY[control.weight].toLowerCase() + " priority, " + (answers[gap.id] ? Math.round(gap.proven * 100) + "% proven" : "not assessed") + ")</button></li>";
        }).join("") || "<li>No gaps in the applicable controls.</li>";
    }
    function refreshAssessment() {
        document.querySelectorAll(".bw-assess").forEach(function (box) { syncBox(box); });
        renderScore();
        renderMatrix();
    }

    function download(name, type, content) {
        var link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([content], { type: type }));
        link.download = name;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
    }
    var fileStem = data.framework.toLowerCase() + "-v" + data.version + "-assessment";

    $("bw-export-json").addEventListener("click", function () {
        var result = score(data.controls, answers);
        download(fileStem + ".json", "application/json", JSON.stringify({ framework: data.framework, version: data.version, exported: new Date().toISOString(), score: { proven: result.proven, claimed: result.claimed, assessed: result.assessed }, answers: answers }, null, 2));
    });
    $("bw-export-csv").addEventListener("click", function () {
        var rows = [["id", "control", "layer", "csf_function", "lifecycle", "priority", "suggested_owner", "implementation", "evidence", "notes", "related_external_mitigations"]].concat(data.controls.map(function (c) {
            var a = answers[c.id];
            return [c.id, c.name, data.layers[c.layer], data.functions[c.fn], c.lifecycle.map(function (p) { return data.phases[p]; }).join("; "), PRIORITY[c.weight], c.owner,
                a ? IMPLEMENTATION[a.implementation][0] : "Not assessed", a && a.implementation !== "na" ? EVIDENCE[a.evidence][0] : "", a ? a.notes : "", c.related.join("; ")];
        }));
        download(fileStem + ".csv", "text/csv;charset=utf-8", "\ufeff" + rows.map(function (row) { return row.map(csvCell).join(","); }).join("\r\n"));
    });
    $("bw-import").addEventListener("click", function () { $("bw-file").click(); });
    $("bw-file").addEventListener("change", function (event) {
        var file = event.target.files[0];
        event.target.value = "";
        if (!file) return;
        if (file.size > FILE_LIMIT) { toast("That file is too large to be an assessment."); return; }
        file.text().then(function (text) {
            var input = JSON.parse(text);
            if (!input || input.framework !== data.framework) { toast("That file is not a " + data.framework + " assessment."); return; }
            var clean = sanitize(input.answers, ids), total = Object.keys(clean).length;
            if (!total) { toast("No answers found. Nothing was changed."); return; }
            if (Object.keys(answers).length && !confirm("Replace your current answers with the " + total + " in this file?")) return;
            answers = clean;
            save();
            refreshAssessment();
            toast(total + (total === 1 ? " answer" : " answers") + " imported.");
        }).catch(function () { toast("That file could not be read as JSON. Nothing was changed."); });
    });
    $("bw-clear").addEventListener("click", function () {
        if (!Object.keys(answers).length || !confirm("Clear all " + data.framework + " answers in this browser?")) return;
        answers = {};
        save();
        refreshAssessment();
        toast("Answers cleared.");
    });

    /* ---------- Events ---------- */
    $("bw-search").addEventListener("input", applyFilters);
    FILTERS.forEach(function (key) { $("bw-" + key).addEventListener("change", applyFilters); });
    $("bw-reset").addEventListener("click", resetFilters);
    $("bw-expand").addEventListener("click", function () {
        var visible = Array.from(cards.values()).filter(function (card) { return !card.hidden; });
        var open = visible.some(function (card) { return !card.open; });
        visible.forEach(function (card) { card.open = open; });
        this.textContent = open ? "Close visible controls" : "Open visible controls";
    });
    document.addEventListener("click", function (event) {
        var target = event.target.closest("[data-bw-open],[data-bw-axis],[data-bw-colour]");
        if (!target) {
            // Following the same hash twice does not fire hashchange.
            var link = event.target.closest('a[href^="#"]');
            if (link && link.hash === location.hash && byId.has(link.hash.slice(1))) { event.preventDefault(); reveal(link.hash.slice(1)); }
            return;
        }
        if (target.dataset.bwOpen) {
            var id = target.dataset.bwOpen;
            if (location.hash === "#" + id) reveal(id); else location.hash = id;
        } else {
            if (target.dataset.bwAxis) view.axis = target.dataset.bwAxis;
            else view.colour = target.dataset.bwColour;
            renderMatrix();
        }
    });
    function openLinkedControl() {
        try { reveal(decodeURIComponent(location.hash.slice(1))); } catch (error) { /* Ignore malformed hashes. */ }
    }
    window.addEventListener("hashchange", openLinkedControl);

    var initial = new URLSearchParams(location.search);
    $("bw-search").value = (initial.get("q") || "").slice(0, 120);
    FILTERS.forEach(function (key) {
        var select = $("bw-" + key), value = initial.get(key) || "";
        if (Array.from(select.options).some(function (o) { return o.value === value; })) select.value = value;
    });
    $("bw-toolbar").hidden = false;
    $("bw-matrix").hidden = false;
    applyFilters();
    refreshAssessment();
    openLinkedControl();
})(typeof window === "undefined" ? globalThis : window);
