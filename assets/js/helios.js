(function () {
    "use strict";

    var D = window.HELIOS_DATA;
    if (!D) return;

    var STORAGE_KEY = "pcs-helios-coverage-v1";
    var STATUSES = ["unassessed", "gap", "partial", "covered"];
    var STATUS_LABEL = { unassessed: "Not assessed", gap: "Gap", partial: "Partial", covered: "Covered" };
    var SEV_WEIGHT = { Critical: 3, High: 2, Medium: 1 };
    var SEV_ORDER = ["Critical", "High", "Medium"];

    var byId = {};
    D.techniques.forEach(function (t) { byId[t.id] = t; });
    var tacticById = {};
    D.tactics.forEach(function (t, i) { tacticById[t.id] = { tactic: t, index: i }; });
    var lookup = function (list) { var map = {}; list.forEach(function (item) { map[item.id] = item; }); return map; };
    var phaseById = lookup(D.phases), compById = lookup(D.components), envById = lookup(D.environments), cmById = lookup(D.countermeasures);

    var state = { q: "", env: "", sev: "", phase: "", comp: "", cm: "", view: "lanes", colour: "severity" };
    var coverage = {};
    var storageAvailable = true;
    var lastFocus = null;

    var $ = function (id) { return document.getElementById(id); };
    var esc = function (value) {
        return String(value).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    };

    function loadCoverage() {
        try {
            var raw = window.localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            var parsed = JSON.parse(raw);
            Object.keys(parsed).forEach(function (id) {
                if (byId[id] && STATUSES.indexOf(parsed[id]) > 0) coverage[id] = parsed[id];
            });
        } catch (error) {
            storageAvailable = false;
        }
    }

    // Some HELIOS tactics span more than one ATT&CK tactic.
    function attackTactics(tactic) { return [tactic.attack].concat(tactic.attackAlso || []); }
    function attackText(tactic, separator) {
        return attackTactics(tactic).map(function (a) { return a.id + separator + a.name; }).join("; ");
    }

    function saveCoverage() {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(coverage));
            storageAvailable = true;
        } catch (error) {
            storageAvailable = false;
        }
        $("hxStorageNote").hidden = storageAvailable;
    }

    function statusOf(id) { return coverage[id] || "unassessed"; }

    function toast(message) {
        var el = $("hxToast");
        el.textContent = message;
        el.classList.add("show");
        clearTimeout(toast.timer);
        toast.timer = setTimeout(function () { el.classList.remove("show"); }, 2200);
    }

    function copyText(text, message) {
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(function () { toast(message); }, function () { toast("Copy failed — select and copy manually."); });
        } else {
            var area = document.createElement("textarea");
            area.value = text;
            area.setAttribute("readonly", "");
            area.style.position = "fixed";
            area.style.opacity = "0";
            document.body.appendChild(area);
            area.select();
            var ok = false;
            try { ok = document.execCommand("copy"); } catch (error) { ok = false; }
            document.body.removeChild(area);
            toast(ok ? message : "Copy failed — select and copy manually.");
        }
    }

    function download(filename, type, content) {
        var url = URL.createObjectURL(new Blob([content], { type: type }));
        var link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }

    function csvCell(value) {
        var text = Array.isArray(value) ? value.join("; ") : String(value == null ? "" : value);
        if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
        return '"' + text.replace(/"/g, '""') + '"';
    }

    /* ---------- URL state ---------- */
    function readUrl() {
        var params = new URLSearchParams(window.location.search);
        var pick = function (key, valid) { var v = params.get(key) || ""; return valid(v) ? v : ""; };
        state.q = (params.get("q") || "").slice(0, 120);
        state.env = pick("env", function (v) { return !!envById[v]; });
        state.sev = pick("sev", function (v) { return SEV_ORDER.indexOf(v) >= 0; });
        state.phase = pick("phase", function (v) { return !!phaseById[v]; });
        state.comp = pick("comp", function (v) { return !!compById[v]; });
        state.cm = pick("cm", function (v) { return !!cmById[v]; });
        var view = params.get("view");
        state.view = view === "heatmap" || view === "3d" ? view : "lanes";
        state.colour = params.get("colour") === "coverage" ? "coverage" : "severity";
    }

    function writeUrl() {
        var params = new URLSearchParams();
        ["q", "env", "sev", "phase", "comp", "cm"].forEach(function (key) { if (state[key]) params.set(key, state[key]); });
        if (state.view !== "lanes") params.set("view", state.view);
        if (state.colour !== "severity") params.set("colour", state.colour);
        var query = params.toString();
        var url = window.location.pathname + (query ? "?" + query : "") + window.location.hash;
        try { window.history.replaceState(null, "", url); } catch (error) { /* file:// or sandboxed contexts */ }
    }

    function shareUrl(hash) {
        var base = window.location.href.split("#")[0];
        return hash ? base + "#" + hash : base;
    }

    /* ---------- Filtering ---------- */
    function matches(t) {
        if (state.phase && t.phases.indexOf(state.phase) < 0) return false;
        if (state.comp && t.components.indexOf(state.comp) < 0) return false;
        if (state.env && t.environments.indexOf(state.env) < 0) return false;
        if (state.sev && t.severity !== state.sev) return false;
        if (state.cm && t.countermeasures.indexOf(state.cm) < 0) return false;
        var q = state.q.trim().toLowerCase();
        if (q) {
            var tac = tacticById[t.tactic].tactic;
            var hay = [t.id, t.legacyId, t.tactic, t.name, t.description, t.example, t.detection, t.mitigation, tac.name, attackText(tac, " "),
                t.components.map(function (c) { return c + " " + compById[c].name; }).join(" "),
                t.phases.map(function (p) { return phaseById[p].name; }).join(" "),
                t.countermeasures.map(function (m) { return m + " " + cmById[m].name; }).join(" ")].join(" ").toLowerCase();
            if (hay.indexOf(q) < 0) return false;
        }
        return true;
    }

    /* ---------- Static renders ---------- */
    function renderSelectors() {
        $("hxPhaseSelect").innerHTML = '<option value="">All lifecycle phases</option>' + D.phases.map(function (p) {
            return '<option value="' + p.id + '">' + p.id + " · " + esc(p.name) + "</option>";
        }).join("");
        $("hxCompSelect").innerHTML = '<option value="">All components</option>' + D.components.map(function (c) {
            return '<option value="' + c.id + '">' + c.id + " · " + esc(c.name) + "</option>";
        }).join("");
        $("hxEnvSelect").innerHTML = '<option value="">All environments</option>' + D.environments.map(function (e) {
            return '<option value="' + e.id + '">' + esc(e.name) + "</option>";
        }).join("");
        $("hxCmSelect").innerHTML = '<option value="">All countermeasures</option>' + D.countermeasures.map(function (m) {
            return '<option value="' + m.id + '">' + m.id + " · " + esc(m.name) + "</option>";
        }).join("");
    }

    function renderPhaseCards() {
        $("hxPhases").innerHTML = D.phases.map(function (p, i) {
            var count = D.techniques.filter(function (t) { return t.phases.indexOf(p.id) >= 0; }).length;
            return '<button type="button" class="hx-card-btn" data-phase="' + p.id + '" aria-pressed="' + (state.phase === p.id) + '"><span class="hx-code">PHASE ' + (i + 1) + " · " + p.id + "</span><h3>" + esc(p.name) + "</h3><p>" + esc(p.desc) + '</p><span class="hx-count">' + count + " techniques</span></button>";
        }).join("");
    }

    function renderCompCards() {
        $("hxComps").innerHTML = D.components.map(function (c) {
            var count = D.techniques.filter(function (t) { return t.components.indexOf(c.id) >= 0; }).length;
            return '<button type="button" class="hx-card-btn" data-comp="' + c.id + '" aria-pressed="' + (state.comp === c.id) + '"><span class="hx-code">' + c.id + "</span><h3>" + esc(c.name) + "</h3><p>" + esc(c.desc) + '</p><span class="hx-count">' + count + " techniques</span></button>";
        }).join("");
    }

    function renderCrosswalk() {
        $("hxCrosswalk").innerHTML = D.tactics.map(function (t) {
            var count = D.techniques.filter(function (x) { return x.tactic === t.id; }).length;
            return "<tr><td>" + t.id + "</td><td><strong>" + esc(t.name) + "</strong><br>" + esc(t.purpose) + "</td><td>" + esc(attackText(t, " · ")) + "</td><td>" + (t.sparta ? esc(t.sparta) : "<em>No direct equivalent</em>") + "</td><td>" + count + "</td></tr>";
        }).join("");
    }

    function renderCountermeasures() {
        var rows = D.countermeasures.map(function (m) {
            var mapped = D.techniques.filter(function (t) { return t.countermeasures.indexOf(m.id) >= 0; });
            return { m: m, total: mapped.length, critical: mapped.filter(function (t) { return t.severity === "Critical"; }).length };
        }).sort(function (a, b) { return b.critical - a.critical || b.total - a.total || a.m.id.localeCompare(b.m.id); });
        var max = Math.max.apply(null, rows.map(function (r) { return r.total; }));
        $("hxCmTable").innerHTML = rows.map(function (r) {
            return '<tr class="hx-cm-row" tabindex="0" role="button" data-cm="' + r.m.id + '" aria-pressed="' + (state.cm === r.m.id) + '"><td>' + r.m.id + "</td><td><strong>" + esc(r.m.name) + "</strong><br>" + esc(r.m.description) + '</td><td><span class="hx-meter" style="width:' + Math.round(60 * r.total / max) + 'px" aria-hidden="true"></span>' + r.total + "</td><td>" + r.critical + "</td></tr>";
        }).join("");
    }

    function renderChains() {
        $("hxChains").innerHTML = D.chains.map(function (c) {
            return '<article class="hx-panel hx-chain"><h3>' + esc(c.title) + "</h3><p>" + esc(c.summary) + "</p><ol>" + c.steps.map(function (s) {
                var t = byId[s.technique];
                return '<li><button type="button" class="hx-chain-step" data-open="' + s.technique + '"><span><h4>' + esc(s.label) + "<small>" + s.technique + (t ? " · " + esc(t.name) : "") + "</small></h4><p>" + esc(s.detail) + "</p></span></button></li>";
            }).join("") + '</ol><div class="hx-outcome"><b>Outcome if undefended:</b> ' + esc(c.outcome) + "</div></article>";
        }).join("");
    }

    /* ---------- Dynamic renders ---------- */
    function techCard(t) {
        var status = statusOf(t.id);
        return '<button type="button" class="hx-tech sev-' + t.severity + '" data-open="' + t.id + '"><span class="hx-tech-top"><span>' + t.id + "</span><span>" + t.countermeasures.length + " CM</span></span><h4>" + esc(t.name) + "</h4><p>" + esc(t.description) + '</p><span class="hx-tags"><span class="hx-tag sev-' + t.severity + '">' + t.severity + "</span>" +
            (status !== "unassessed" ? '<span class="hx-tag cov-' + status + '">' + STATUS_LABEL[status] + "</span>" : "") +
            t.components.slice(0, 3).map(function (c) { return '<span class="hx-tag">' + c + "</span>"; }).join("") + "</span></button>";
    }

    function renderLanes(visible) {
        var html = "";
        D.tactics.forEach(function (tac, i) {
            var items = visible.filter(function (t) { return t.tactic === tac.id; });
            if (!items.length) return;
            html += '<article class="hx-lane"><div class="hx-lane-head"><div><span class="hx-tid">' + tac.id + " · LANE " + (i + 1) + " OF " + D.tactics.length + "</span><h3>" + esc(tac.name) + '</h3><span class="hx-attack">ATT&amp;CK ' + attackTactics(tac).map(function (a) { return a.id; }).join(" + ") + (tac.sparta ? " · SPARTA " + esc(tac.sparta) : "") + "</span></div><p>" + esc(tac.purpose) + '</p><span class="hx-lane-count">' + items.length + "</span></div><div class=\"hx-lane-body\">" + items.map(techCard).join("") + "</div></article>";
        });
        $("hxLanes").innerHTML = html;
    }

    function renderHeatmap(visibleIds) {
        var html = "";
        D.tactics.forEach(function (tac) {
            var items = D.techniques.filter(function (t) { return t.tactic === tac.id; });
            html += '<div class="hx-col"><div class="hx-col-head"><b>' + esc(tac.name) + "</b><span>" + tac.id + " · " + items.length + "</span></div>" + items.map(function (t) {
                var fill = state.colour === "coverage" ? statusOf(t.id) : t.severity;
                var dim = visibleIds[t.id] ? "" : " dim";
                return '<button type="button" class="hx-cell fill-' + fill + dim + '" data-open="' + t.id + '" title="' + esc(t.id + " — " + t.name + " (" + t.severity + ", " + STATUS_LABEL[statusOf(t.id)] + ")") + '"' + (dim ? ' tabindex="-1" aria-hidden="true"' : "") + '><span class="hx-cell-id">' + t.id + '</span><span class="hx-cell-name">' + esc(t.name) + "</span></button>";
            }).join("") + "</div>";
        });
        $("hxHeatmap").innerHTML = html;
    }

    function renderLegend() {
        $("hxLegend").innerHTML = state.colour === "coverage"
            ? '<span><i style="background:var(--cov-covered)"></i>Covered</span><span><i style="background:var(--cov-partial)"></i>Partial</span><span><i style="background:var(--cov-gap)"></i>Gap</span><span><i style="border:1px dashed var(--text-muted)"></i>Not assessed</span><span>Dimmed = filtered out</span>'
            : '<span><i style="background:var(--sev-critical)"></i>Critical</span><span><i style="background:var(--sev-high)"></i>High</span><span><i style="background:var(--sev-medium)"></i>Medium</span><span>Dimmed = filtered out</span>';
    }

    function setupOrbit() {
        var sky = $("hxSky"), plane = $("hxPlane"), yaw = $("hxYaw"), tilt = $("hxTilt");
        var groups = D.tactics.map(function (tac) {
            return D.techniques.filter(function (t) { return t.tactic === tac.id; })
                .sort(function (a, b) { return a.id.localeCompare(b.id); });
        });
        var rings = Math.max.apply(null, groups.map(function (group) { return group.length; }));
        var nodes = [];
        for (var i = 0; i < rings; i++) {
            var ring = document.createElement("span");
            ring.className = "hx-orbit-ring";
            ring.style.inset = (38 - 25 * i / Math.max(1, rings - 1)) + "%";
            plane.appendChild(ring);
        }
        groups.forEach(function (items, index) {
            var spoke = document.createElement("div");
            spoke.className = "hx-orbit-spoke";
            spoke.style.setProperty("--hx-spoke", index * 360 / groups.length + "deg");
            var label = document.createElement("span");
            label.textContent = D.tactics[index].id.replace("HEL-TA", "");
            label.setAttribute("aria-hidden", "true");
            spoke.appendChild(label);
            items.forEach(function (t, rank) {
                var button = document.createElement("button");
                button.type = "button";
                button.dataset.open = t.id;
                button.style.bottom = (12 + 25 * rank / Math.max(1, rings - 1)) + "%";
                button.addEventListener("pointerenter", function () { if (!drag && !button.disabled) preview(t); });
                button.addEventListener("focus", function () { preview(t); });
                spoke.appendChild(button);
                nodes.push({ button: button, technique: t });
            });
            plane.appendChild(spoke);
        });
        function camera() {
            plane.style.setProperty("--yaw", yaw.value + "deg");
            plane.style.setProperty("--tilt", tilt.value + "deg");
        }
        yaw.oninput = tilt.oninput = camera;
        $("hxCameraReset").onclick = function () {
            yaw.value = yaw.defaultValue;
            tilt.value = tilt.defaultValue;
            camera();
        };
        camera();
        var drag;
        $("hxOrbitPick").onchange = function () { preview(byId[this.value]); };
        sky.onpointerdown = function (e) {
            if (!e.isPrimary || e.button !== 0) return;
            drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: +yaw.value, tilt: +tilt.value };
        };
        sky.onpointermove = function (e) {
            if (!drag || e.pointerId !== drag.id) return;
            var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
            if (!drag.moved && Math.hypot(dx, dy) < 5) return;
            drag.moved = true;
            sky.setPointerCapture(e.pointerId);
            yaw.value = ((drag.yaw + dx * 0.6 + 180) % 360 + 360) % 360 - 180;
            tilt.value = drag.tilt - dy * 0.3;
            camera();
        };
        sky.onpointerup = sky.onpointercancel = sky.onpointerleave = function (e) {
            if (drag && drag.id === e.pointerId) drag = null;
        };
        function preview(t) {
            $("hxOrbitPick").value = t.id;
            $("hxInspect").dataset.open = t.id;
            $("hxOrbitTitle").textContent = t.name;
            var tac = tacticById[t.tactic].tactic;
            $("hxOrbitMeta").textContent = tac.id + " · " + tac.name + " / " + t.id + " · " + t.severity + " · " + STATUS_LABEL[statusOf(t.id)];
            nodes.forEach(function (node) { node.button.classList.toggle("selected", node.technique === t); });
        }
        return function (visibleIds, first) {
            $("hxOrbitPick").replaceChildren();
            nodes.forEach(function (node) {
                var t = node.technique, status = statusOf(t.id);
                node.button.disabled = !visibleIds[t.id];
                if (visibleIds[t.id]) $("hxOrbitPick").add(new Option(t.id + " · " + t.name, t.id));
                node.button.setAttribute("aria-label", t.id + " " + t.name + ", " + tacticById[t.tactic].tactic.name + ", " + t.severity + ", " + STATUS_LABEL[status]);
                node.button.style.color = state.colour === "severity" ? "var(--sev-" + t.severity.toLowerCase() + ")" :
                    status === "unassessed" ? "var(--text-secondary)" : "var(--cov-" + status + ")";
            });
            var previous = $("hxInspect").dataset.open;
            preview(visibleIds[previous] ? byId[previous] : first);
        };
    }

    var updateOrbit;
    function renderMatrix() {
        var visible = D.techniques.filter(matches);
        var visibleIds = {};
        visible.forEach(function (t) { visibleIds[t.id] = true; });
        $("hxLanes").hidden = state.view !== "lanes";
        $("hxHeatmapWrap").hidden = state.view !== "heatmap";
        $("hxOrbit").hidden = state.view !== "3d" || !visible.length;
        $("hxLegend").hidden = $("hxColourToggle").hidden = state.view === "lanes";
        if (state.view !== "lanes") renderLegend();
        if (state.view === "lanes") renderLanes(visible);
        if (state.view === "heatmap") renderHeatmap(visibleIds);
        if (!$("hxOrbit").hidden) {
            if (!updateOrbit) updateOrbit = setupOrbit();
            updateOrbit(visibleIds, visible[0]);
        }
        $("hxEmpty").hidden = visible.length > 0;
        var parts = ["Showing <b>" + visible.length + "</b> of " + D.techniques.length + " techniques"];
        if (state.phase) parts.push("phase <b>" + esc(phaseById[state.phase].name) + "</b>");
        if (state.comp) parts.push("component <b>" + esc(compById[state.comp].name) + "</b>");
        if (state.cm) parts.push("countermeasure <b>" + esc(cmById[state.cm].name) + "</b>");
        $("hxResult").innerHTML = parts.join(" · ");
        document.querySelectorAll("[data-view]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.view === state.view)); });
        document.querySelectorAll("[data-colour]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.colour === state.colour)); });
    }

    function renderReadiness() {
        var counts = { unassessed: 0, gap: 0, partial: 0, covered: 0 };
        var earned = 0, possible = 0;
        D.techniques.forEach(function (t) {
            var s = statusOf(t.id);
            counts[s]++;
            possible += SEV_WEIGHT[t.severity];
            earned += SEV_WEIGHT[t.severity] * (s === "covered" ? 1 : s === "partial" ? 0.5 : 0);
        });
        var score = possible ? Math.round(100 * earned / possible) : 0;
        var total = D.techniques.length;
        $("hxScore").textContent = score + "%";
        $("hxAssessed").textContent = (total - counts.unassessed) + " of " + total + " assessed";
        $("hxBar").innerHTML = ["covered", "partial", "gap"].map(function (s) {
            return '<i style="width:' + (100 * counts[s] / total) + "%;background:var(--cov-" + s + ')"></i>';
        }).join("");
        $("hxCovCounts").innerHTML = STATUSES.slice().reverse().map(function (s) {
            return '<div><b style="color:' + (s === "unassessed" ? "var(--text-secondary)" : "var(--cov-" + s + ")") + '">' + counts[s] + "</b><span>" + STATUS_LABEL[s] + "</span></div>";
        }).join("");
        var gaps = D.techniques.filter(function (t) { return t.severity === "Critical" && statusOf(t.id) !== "covered"; });
        $("hxGapTitle").textContent = gaps.length ? "Critical techniques not yet covered (" + gaps.length + ")" : "Every Critical technique is marked covered.";
        $("hxGaps").innerHTML = gaps.slice(0, 8).map(function (t) {
            return '<li><button type="button" data-open="' + t.id + '"><b>' + t.id + "</b>" + esc(t.name) + " · " + STATUS_LABEL[statusOf(t.id)] + "</button></li>";
        }).join("") + (gaps.length > 8 ? '<li class="hx-note">+ ' + (gaps.length - 8) + " more — use the heatmap coloured by coverage.</li>" : "");
    }

    function refreshAll() {
        $("hxSearch").value = state.q;
        $("hxEnvSelect").value = state.env;
        $("hxSevSelect").value = state.sev;
        $("hxPhaseSelect").value = state.phase;
        $("hxCompSelect").value = state.comp;
        $("hxCmSelect").value = state.cm;
        renderPhaseCards();
        renderCompCards();
        renderCountermeasures();
        renderMatrix();
        renderReadiness();
        writeUrl();
    }

    /* ---------- Drawer ---------- */
    function openDrawer(id, fromHash) {
        var t = byId[id];
        if (!t) return;
        if (!$("hxDrawer").classList.contains("open")) lastFocus = document.activeElement;
        var tac = tacticById[t.tactic].tactic;
        var status = statusOf(id);
        var html = '<div class="hx-did">' + t.id + " · " + tac.id + " " + esc(tac.name).toUpperCase() + "</div><h2 id=\"hxDrawerTitle\">" + esc(t.name) + "</h2>";
        html += '<span class="hx-tags"><span class="hx-tag sev-' + t.severity + '">' + t.severity + " severity</span>" + t.environments.map(function (e) { return '<span class="hx-tag">' + esc(envById[e].name) + "</span>"; }).join("") + "</span>";
        html += "<h5>What it is</h5><p>" + esc(t.description) + "</p>";
        html += '<h5>Worked example</h5><div class="hx-example">' + esc(t.example) + "</div>";
        html += '<div class="hx-meta"><div><b>Components</b><span class="hx-tags">' + t.components.map(function (c) { return '<span class="hx-tag">' + c + " · " + esc(compById[c].name) + "</span>"; }).join("") + '</span></div><div><b>Lifecycle phases</b><span class="hx-tags">' + t.phases.map(function (p) { return '<span class="hx-tag">' + p + " · " + esc(phaseById[p].name) + "</span>"; }).join("") + "</span></div>";
        html += '<div><b>Crosswalk (PCS mapping)</b><span class="hx-tags">' + attackTactics(tac).map(function (a) { return '<span class="hx-tag">ATT&amp;CK ' + a.id + " " + esc(a.name) + "</span>"; }).join("") + '<span class="hx-tag">SPARTA ' + (tac.sparta ? esc(tac.sparta) : "no direct tactic") + '</span></span></div><div><b>Legacy ID</b><span class="hx-tags"><span class="hx-tag">' + t.legacyId + "</span></span></div></div>";
        html += "<h5>Detect it</h5><p>" + esc(t.detection) + "</p>";
        html += "<h5>Mitigate it</h5><p>" + esc(t.mitigation) + "</p>";
        html += '<h5>HELIOS countermeasures</h5><div class="hx-cm-links">' + t.countermeasures.map(function (m) {
            return '<button type="button" data-filter-cm="' + m + '"><b>' + m + "</b>" + esc(cmById[m].name) + "</button>";
        }).join("") + "</div>";
        html += '<h5>Your coverage</h5><fieldset class="hx-status"><legend>Coverage status for ' + t.id + "</legend>" + STATUSES.map(function (s) {
            return '<label class="hx-status-opt"><input type="radio" name="hxStatus" value="' + s + '"' + (s === status ? " checked" : "") + "><span>" + STATUS_LABEL[s] + "</span></label>";
        }).join("") + "</fieldset>";
        html += '<p class="hx-note" style="margin-top:10px">Stored only in this browser. Export from the readiness section to keep or share it.</p>';
        $("hxDrawerBody").innerHTML = html;
        $("hxDrawer").setAttribute("aria-labelledby", "hxDrawerTitle");
        $("hxDrawer").classList.add("open");
        $("hxDrawer").setAttribute("aria-hidden", "false");
        $("hxDrawer").removeAttribute("inert");
        $("hxScrim").classList.add("open");
        document.body.classList.add("hx-locked");
        $("hxDrawerBody").querySelectorAll('input[name="hxStatus"]').forEach(function (input) {
            input.addEventListener("change", function () {
                if (input.value === "unassessed") delete coverage[id]; else coverage[id] = input.value;
                saveCoverage();
                renderMatrix();
                renderReadiness();
            });
        });
        $("hxDrawerBody").querySelectorAll("[data-filter-cm]").forEach(function (b) {
            b.addEventListener("click", function () {
                state.cm = b.dataset.filterCm;
                closeDrawer();
                refreshAll();
                $("matrix").scrollIntoView({ behavior: "smooth", block: "start" });
            });
        });
        $("hxCopyLink").onclick = function () { copyText(shareUrl(id), "Link to " + id + " copied"); };
        if (!fromHash && window.location.hash !== "#" + id) {
            try { window.history.replaceState(null, "", window.location.pathname + window.location.search + "#" + id); } catch (error) { /* ignore */ }
        }
        $("hxDrawerClose").focus();
    }

    function closeDrawer() {
        if (!$("hxDrawer").classList.contains("open")) return;
        $("hxDrawer").classList.remove("open");
        $("hxDrawer").setAttribute("aria-hidden", "true");
        $("hxDrawer").setAttribute("inert", "");
        $("hxScrim").classList.remove("open");
        document.body.classList.remove("hx-locked");
        if (/^#HEL-T\d{3}$/.test(window.location.hash)) {
            try { window.history.replaceState(null, "", window.location.pathname + window.location.search); } catch (error) { /* ignore */ }
        }
        if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    }

    function trapFocus(event) {
        if (event.key !== "Tab" || !$("hxDrawer").classList.contains("open")) return;
        var focusable = $("hxDrawer").querySelectorAll("button, input, [href], [tabindex]:not([tabindex='-1'])");
        if (!focusable.length) return;
        var first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }

    /* ---------- Exports and import ---------- */
    function exportFramework() {
        download("helios-v" + D.version + ".json", "application/json", JSON.stringify(D, null, 2));
    }

    function exportFrameworkCsv() {
        var header = ["id", "legacy_id", "tactic_id", "tactic", "attack_tactic", "sparta_tactic", "name", "severity", "components", "phases", "environments", "countermeasures", "description", "example", "detection", "mitigation"];
        var rows = D.techniques.map(function (t) {
            var tac = tacticById[t.tactic].tactic;
            return [t.id, t.legacyId, tac.id, tac.name, attackText(tac, " "), tac.sparta || "", t.name, t.severity, t.components, t.phases, t.environments, t.countermeasures, t.description, t.example, t.detection, t.mitigation].map(csvCell).join(",");
        });
        download("helios-v" + D.version + "-techniques.csv", "text/csv", [header.join(",")].concat(rows).join("\r\n"));
    }

    function exportCoverage() {
        var payload = { framework: "HELIOS", version: D.version, exportedAt: new Date().toISOString(), coverage: coverage };
        download("helios-coverage-" + new Date().toISOString().slice(0, 10) + ".json", "application/json", JSON.stringify(payload, null, 2));
    }

    function exportCoverageCsv() {
        var rows = D.techniques.map(function (t) {
            return [t.id, t.name, t.severity, tacticById[t.tactic].tactic.name, STATUS_LABEL[statusOf(t.id)], t.countermeasures].map(csvCell).join(",");
        });
        download("helios-coverage-" + new Date().toISOString().slice(0, 10) + ".csv", "text/csv", ['"id","name","severity","tactic","status","countermeasures"'].concat(rows).join("\r\n"));
    }

    function importCoverage(file) {
        if (!file) return;
        if (file.size > 1048576) { toast("Import rejected: file larger than 1 MB."); return; }
        var reader = new FileReader();
        reader.onload = function () {
            try {
                var parsed = JSON.parse(String(reader.result));
                if (!parsed || parsed.framework !== "HELIOS" || typeof parsed.coverage !== "object" || Array.isArray(parsed.coverage)) throw new Error("format");
                var next = {}, accepted = 0, rejected = 0;
                Object.keys(parsed.coverage).forEach(function (id) {
                    var s = parsed.coverage[id];
                    if (byId[id] && STATUSES.indexOf(s) > 0) { next[id] = s; accepted++; } else rejected++;
                });
                coverage = next;
                saveCoverage();
                renderMatrix();
                renderReadiness();
                toast("Imported " + accepted + " statuses" + (rejected ? ", ignored " + rejected + " invalid" : ""));
            } catch (error) {
                toast("Import failed: not a HELIOS coverage export.");
            }
        };
        reader.onerror = function () { toast("Import failed: file could not be read."); };
        reader.readAsText(file);
    }

    /* ---------- Wiring ---------- */
    function bind() {
        var onInput = function (key, id) {
            $(id).addEventListener(id === "hxSearch" ? "input" : "change", function () { state[key] = $(id).value; refreshAll(); });
        };
        onInput("q", "hxSearch");
        onInput("env", "hxEnvSelect");
        onInput("sev", "hxSevSelect");
        onInput("phase", "hxPhaseSelect");
        onInput("comp", "hxCompSelect");
        onInput("cm", "hxCmSelect");

        document.addEventListener("click", function (event) {
            var target = event.target.closest("[data-comp-set],[data-open],[data-phase],[data-comp],[data-cm],[data-view],[data-colour]");
            if (!target) return;
            if (target.dataset.compSet) { event.preventDefault(); state.comp = target.dataset.compSet; refreshAll(); $("matrix").scrollIntoView({ block: "start" }); return; }
            if (target.dataset.open) { openDrawer(target.dataset.open); return; }
            if (target.dataset.phase) { state.phase = state.phase === target.dataset.phase ? "" : target.dataset.phase; refreshAll(); return; }
            if (target.dataset.comp) { state.comp = state.comp === target.dataset.comp ? "" : target.dataset.comp; refreshAll(); return; }
            if (target.dataset.cm) { state.cm = state.cm === target.dataset.cm ? "" : target.dataset.cm; refreshAll(); $("matrix").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
            if (target.dataset.view) { state.view = target.dataset.view; refreshAll(); return; }
            if (target.dataset.colour) { state.colour = target.dataset.colour; refreshAll(); }
        });
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") closeDrawer();
            trapFocus(event);
            var row = event.target.closest && event.target.closest(".hx-cm-row");
            if (row && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); row.click(); }
        });

        $("hxReset").addEventListener("click", function () {
            state.q = state.env = state.sev = state.phase = state.comp = state.cm = "";
            refreshAll();
        });
        $("hxShareView").addEventListener("click", function () { copyText(shareUrl(""), "Filtered view link copied"); });
        $("hxDrawerClose").addEventListener("click", closeDrawer);
        $("hxScrim").addEventListener("click", closeDrawer);
        $("hxExportJson").addEventListener("click", exportFramework);
        $("hxExportCsv").addEventListener("click", exportFrameworkCsv);
        $("hxHeroDownload").addEventListener("click", exportFramework);
        $("hxCovExport").addEventListener("click", exportCoverage);
        $("hxCovExportCsv").addEventListener("click", exportCoverageCsv);
        $("hxCovImport").addEventListener("click", function () { $("hxCovFile").click(); });
        $("hxCovFile").addEventListener("change", function () { importCoverage($("hxCovFile").files[0]); $("hxCovFile").value = ""; });
        $("hxCovClear").addEventListener("click", function () {
            if (!Object.keys(coverage).length) { toast("No coverage statuses to clear."); return; }
            if (!window.confirm("Clear all HELIOS coverage statuses stored in this browser?")) return;
            coverage = {};
            saveCoverage();
            renderMatrix();
            renderReadiness();
            toast("Coverage cleared");
        });
        $("hxCopyCite").addEventListener("click", function () { copyText($("hxCiteText").textContent, "Citation copied"); });
        window.addEventListener("hashchange", function () {
            if (/^#HEL-T\d{3}$/.test(window.location.hash)) openDrawer(window.location.hash.slice(1), true); else closeDrawer();
        });
    }

    function init() {
        loadCoverage();
        $("hxStorageNote").hidden = storageAvailable;
        $("hxStatTechniques").textContent = D.techniques.length;
        $("hxStatCritical").textContent = D.techniques.filter(function (t) { return t.severity === "Critical"; }).length;
        $("hxStatCm").textContent = D.countermeasures.length;
        $("hxStatChains").textContent = D.chains.length;
        $("hxDrawer").setAttribute("inert", "");
        readUrl();
        renderSelectors();
        renderCrosswalk();
        renderChains();
        bind();
        refreshAll();
        if (/^#HEL-T\d{3}$/.test(window.location.hash)) openDrawer(window.location.hash.slice(1), true);
    }

    init();
})();
