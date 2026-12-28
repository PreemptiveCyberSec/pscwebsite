(() => {
    const pageSize = 10;
    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December",
    ];
    const recordStatuses = {
        public: { label: "Public disclosure", className: "" },
        reference: { label: "Reference only", className: "is-reference" },
        "actor-claimed": { label: "Actor claim (unverified)", className: "is-claim" },
        reported: { label: "Register report (unverified)", className: "is-claim" },
    };
    const elements = {
        year: document.getElementById("year-select"),
        scope: document.getElementById("scope-select"),
        month: document.getElementById("month-select"),
        industry: document.getElementById("industry-select"),
        search: document.getElementById("record-search"),
        status: document.getElementById("ci-status"),
        asOf: document.getElementById("data-as-of"),
        coverage: document.getElementById("coverage-range"),
        monthChart: document.getElementById("month-chart"),
        industryChart: document.getElementById("industry-chart"),
        monthCaption: document.getElementById("month-chart-caption"),
        rows: document.getElementById("incident-rows"),
        empty: document.getElementById("table-empty"),
        tableTotal: document.getElementById("table-total"),
        pageSummary: document.getElementById("page-summary"),
        pageNumber: document.getElementById("page-number"),
        previous: document.getElementById("page-prev"),
        next: document.getElementById("page-next"),
        stats: {
            total: document.getElementById("stat-total"),
            actorClaims: document.getElementById("stat-actor-claims"),
            reference: document.getElementById("stat-reference"),
            industries: document.getElementById("stat-industries"),
            peak: document.getElementById("stat-peak"),
            peakNote: document.getElementById("stat-peak-note"),
            totalNote: document.getElementById("stat-total-note"),
        },
    };
    let records = [];
    let recordIndex = new Map();
    let currentPage = 1;
    const timelinePageSize = 24;
    const timelineMonth = document.getElementById("timeline-month");
    const timelineMore = document.getElementById("timeline-more");
    let timelineLimit = timelinePageSize;
    const network = {
        year: document.getElementById("network-year"),
        type: document.getElementById("network-type"),
        industry: document.getElementById("network-industry"),
        search: document.getElementById("network-search"),
        svg: document.getElementById("incident-network"),
        viewport: document.getElementById("network-viewport"),
        count: document.getElementById("network-count"),
        status: document.getElementById("network-status"),
        details: document.getElementById("network-details"),
    };
    const providerGroups = [
        { name: "Yotpo", recordIds: ["public-2026-12-yotpo-retailers", "public-2026-12-kmart-yotpo", "public-2026-12-ikea-yotpo"] },
        { name: "Bazaarvoice", recordIds: ["public-2026-12-officeworks-bazaarvoice", "ref-2026-12-jb-hi-fi"] },
        { name: "Simpology", recordIds: ["public-2026-12-amp-simpology"] },
        { name: "MiClub", recordIds: ["public-2026-12-golf-australia-miclub"] },
        { name: "SkyGlue", recordIds: ["public-2026-12-supre"] },
    ];
    const networkState = { viewBox: null, baseViewBox: null, selection: null, drag: null };

    function recordMonth(record) {
        const month = Number(record.date.slice(5, 7));
        return Number.isInteger(month) && month >= 1 && month <= 12 ? month : null;
    }

    function sourceScopeMatches(record) {
        return elements.scope.value === "all" || record.recordType === elements.scope.value;
    }

    function monthLabel(month) {
        return month === null ? "Month not specified" : monthNames[month - 1];
    }

    function graphRecords() {
        const query = network.search.value.trim().toLocaleLowerCase();
        return records.filter(record =>
            (network.year.value === "all" || record.date.slice(0, 4) === network.year.value)
            && (network.type.value === "all" || record.recordType === network.type.value)
            && (!network.industry.value || record.industry === network.industry.value)
            && (!query || `${record.organisation} ${record.industry} ${record.location} ${record.summary}`
                .toLocaleLowerCase().includes(query))
        );
    }

    function networkSvgElement(name, attributes = {}, text) {
        const element = document.createElementNS("http://www.w3.org/2000/svg", name);
        for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
        if (text !== undefined) element.textContent = text;
        return element;
    }

    function addNetworkText(parent, x, y, className, value, anchor = "middle") {
        parent.append(networkSvgElement("text", { x, y, class: className, "text-anchor": anchor }, value));
    }

    function filteredProviderGroups(visibleRecords) {
        const visibleIds = new Set(visibleRecords.map(record => record.id));
        return providerGroups.map(group => ({
            ...group,
            records: group.recordIds.map(id => recordIndex.get(id))
                .filter(record => record && visibleIds.has(record.id)),
        })).filter(group => group.records.length);
    }

    function renderIncidentNetwork() {
        const selectedYear = network.year.value;
        const availableRecords = records.filter(record =>
            (selectedYear === "all" || record.date.slice(0, 4) === selectedYear)
            && (network.type.value === "all" || record.recordType === network.type.value)
        );
        const industries = [...new Set(availableRecords.map(record => record.industry))]
            .sort((left, right) => left.localeCompare(right));
        const previousIndustry = network.industry.value;
        network.industry.replaceChildren(new Option("All industries", ""));
        for (const industry of industries) network.industry.add(new Option(industry, industry));
        if (industries.includes(previousIndustry)) network.industry.value = previousIndustry;

        const visibleRecords = graphRecords();
        const providers = filteredProviderGroups(visibleRecords);
        network.viewport.scrollTo(0, 0);
        const sectors = new Map();
        for (const record of visibleRecords) {
            if (!sectors.has(record.industry)) sectors.set(record.industry, []);
            sectors.get(record.industry).push(record);
        }
        const sortedSectors = [...sectors].sort((left, right) =>
            right[1].length - left[1].length || left[0].localeCompare(right[0]));
        const columns = 5;
        const rowHeight = 190;
        const gridRows = Math.max(1, Math.ceil(sortedSectors.length / columns));
        const gridHeight = gridRows * rowHeight + 60;
        const providerRows = providers.length ? Math.ceil(providers.length / 4) : 0;
        const width = 1480;
        const height = gridHeight + providerRows * 155;
        networkState.baseViewBox = [0, 0, width, height];
        networkState.viewBox = [...networkState.baseViewBox];
        network.svg.setAttribute("viewBox", networkState.viewBox.join(" "));

        const drawing = networkSvgElement("g", { class: "ci-network-drawing" });
        network.svg.replaceChildren(
            networkSvgElement("title", { id: "network-svg-title" },
                "Incident records grouped by industry with source-documented provider relationships"),
            networkSvgElement("desc", { id: "network-svg-description" },
                "Select a circle to inspect an incident record or an industry or provider node to highlight related records."),
            drawing,
        );
        const positions = new Map();
        const linkedProviderByRecord = new Map();
        for (const group of providers) {
            for (const record of group.records) linkedProviderByRecord.set(record.id, group.name);
        }

        function addEdge(fromX, fromY, toX, toY, recordId, provider = false) {
            drawing.append(networkSvgElement("line", {
                x1: fromX, y1: fromY, x2: toX, y2: toY,
                class: `ci-network-edge${provider ? " is-provider-edge" : ""}`,
                "data-record-id": recordId,
                ...(provider ? { "data-provider": provider } : {}),
            }));
        }

        for (const [index, [industry, industryRecords]] of sortedSectors.entries()) {
            const column = index % columns;
            const row = Math.floor(index / columns);
            const hubX = 65 + column * 280;
            const hubY = 115 + row * rowHeight;
            const recordsCenterX = hubX + 110;
            const sectorNode = networkSvgElement("g", {
                class: "ci-network-node ci-network-sector",
                "data-graph-node": "industry",
                "data-industry": industry,
                tabindex: "0",
                role: "button",
                "aria-label": `${industry}: ${industryRecords.length} incident record${industryRecords.length === 1 ? "" : "s"}. Select to highlight this industry.`,
            });
            sectorNode.append(networkSvgElement("circle", {
                cx: hubX, cy: hubY, r: Math.min(29, 21 + Math.sqrt(industryRecords.length)),
                class: "ci-network-node-shape",
            }));
            addNetworkText(sectorNode, hubX, hubY + 43, "ci-network-node-label", industry);
            addNetworkText(sectorNode, hubX, hubY + 57, "ci-network-node-count",
                `${industryRecords.length} record${industryRecords.length === 1 ? "" : "s"}`);
            sectorNode.append(networkSvgElement("title", {}, `${industry}: ${industryRecords.length} records`));
            drawing.append(sectorNode);

            const angleStep = Math.PI * (3 - Math.sqrt(5));
            industryRecords.forEach((record, itemIndex) => {
                const angle = itemIndex * angleStep - Math.PI / 2;
                const radius = 20 + 10 * Math.sqrt(itemIndex);
                const x = recordsCenterX + Math.cos(angle) * radius;
                const y = hubY + Math.sin(angle) * radius;
                positions.set(record.id, { x, y });
                addEdge(hubX, hubY, x, y, record.id);
                const node = networkSvgElement("g", {
                    class: "ci-network-node ci-network-record",
                    "data-graph-node": "record",
                    "data-record-id": record.id,
                    "data-industry": industry,
                    "data-record-type": record.recordType,
                    tabindex: "0",
                    role: "button",
                    "aria-label": `${record.organisation}, ${record.dateLabel}, ${industry}. ${recordStatuses[record.recordType].label}. Select for details.`,
                });
                const circle = networkSvgElement("circle", {
                    cx: x, cy: y, r: linkedProviderByRecord.has(record.id) ? 7 : 5,
                    class: "ci-network-node-shape",
                });
                node.append(circle, networkSvgElement("title", {}, `${record.organisation} · ${record.dateLabel} · ${recordStatuses[record.recordType].label}`));
                drawing.append(node);
            });
        }

        const providerStartY = gridHeight + 65;
        providers.forEach((group, index) => {
            const x = 145 + (index % 4) * 315;
            const y = providerStartY + Math.floor(index / 4) * 155;
            for (const record of group.records) {
                const position = positions.get(record.id);
                if (position) addEdge(x, y, position.x, position.y, record.id, group.name);
            }
            const node = networkSvgElement("g", {
                class: "ci-network-node ci-network-provider",
                "data-graph-node": "provider",
                "data-provider": group.name,
                tabindex: "0",
                role: "button",
                "aria-label": `${group.name}: explicitly linked to ${group.records.length} record${group.records.length === 1 ? "" : "s"}. Select to highlight.`,
            });
            const size = 15;
            node.append(networkSvgElement("polygon", {
                points: `${x},${y - size} ${x + size},${y} ${x},${y + size} ${x - size},${y}`,
                class: "ci-network-node-shape",
            }));
            addNetworkText(node, x + 23, y + 4, "ci-network-node-label", group.name, "start");
            addNetworkText(node, x + 23, y + 19, "ci-network-node-count",
                `${group.records.length} explicitly linked`, "start");
            node.append(networkSvgElement("title", {}, `${group.name}: source-documented provider relationship`));
            drawing.append(node);
        });

        network.count.textContent = `${visibleRecords.length.toLocaleString("en-AU")} records · ${sortedSectors.length} industries · ${providers.length} named providers`;
        network.status.textContent = visibleRecords.length
            ? `Showing ${visibleRecords.length.toLocaleString("en-AU")} record${visibleRecords.length === 1 ? "" : "s"}${selectedYear === "all" ? " across all years" : ` for ${selectedYear}`}. Filter by source type, industry or search.`
            : "No records match these graph filters.";
        if (!visibleRecords.length) {
            drawing.append(networkSvgElement("text", {
                x: width / 2, y: 80, class: "ci-network-node-label", "text-anchor": "middle",
            }, "No records match these filters"));
        }
        networkState.selection = null;
        showNetworkPrompt();
    }

    function showNetworkPrompt() {
        network.details.replaceChildren();
        const prompt = document.createElement("p");
        prompt.textContent = "Select an incident circle, industry hub or provider diamond to explore its records and source links.";
        network.details.append(prompt);
    }

    function updateNetworkHighlights() {
        const selection = networkState.selection;
        const linkedIds = new Set();
        if (selection?.type === "provider") {
            const group = providerGroups.find(item => item.name === selection.name);
            group?.recordIds.forEach(id => linkedIds.add(id));
        }
        if (selection?.type === "record") {
            linkedIds.add(selection.record.id);
            for (const group of providerGroups) {
                if (group.recordIds.includes(selection.record.id)) {
                    group.recordIds.forEach(id => linkedIds.add(id));
                }
            }
        }
        for (const node of network.svg.querySelectorAll(".ci-network-node")) {
            const type = node.dataset.graphNode;
            const isHighlighted = !selection
                || (selection.type === "industry" && type === "record" && node.dataset.industry === selection.name)
                || (selection.type === "industry" && type === "industry" && node.dataset.industry === selection.name)
                || (selection.type === "provider" && type === "record" && linkedIds.has(node.dataset.recordId))
                || (selection.type === "provider" && type === "provider" && node.dataset.provider === selection.name)
                || (selection.type === "record" && type === "record" && node.dataset.recordId === selection.record.id)
                || (selection.type === "record" && type === "industry" && node.dataset.industry === selection.record.industry)
                || (selection.type === "record" && type === "provider" && node.dataset.provider === providerGroups.find(group => group.recordIds.includes(selection.record.id))?.name);
            node.dataset.muted = String(!isHighlighted);
            node.classList.toggle("is-highlighted", Boolean(selection && isHighlighted));
            node.classList.toggle("is-selected",
                (selection?.type === "record" && type === "record" && node.dataset.recordId === selection.record.id)
                || (selection?.type === "industry" && type === "industry" && node.dataset.industry === selection.name)
                || (selection?.type === "provider" && type === "provider" && node.dataset.provider === selection.name));
        }
        for (const edge of network.svg.querySelectorAll(".ci-network-edge")) {
            const isHighlighted = !selection
                || (selection.type === "industry" && recordByIndustry(edge.dataset.recordId, selection.name))
                || (selection.type === "provider" && linkedIds.has(edge.dataset.recordId))
                || (selection.type === "record" && (edge.dataset.recordId === selection.record.id
                    || (edge.dataset.provider && providerGroups.some(group =>
                        group.name === edge.dataset.provider && group.recordIds.includes(selection.record.id)))));
            edge.dataset.muted = String(!isHighlighted);
        }
    }

    function recordByIndustry(recordId, industry) {
        return recordIndex.get(recordId)?.industry === industry;
    }

    function showNetworkSelection(selection) {
        networkState.selection = selection;
        updateNetworkHighlights();
        network.details.replaceChildren();
        const content = document.createElement("div");
        const title = document.createElement("h4");
        const description = document.createElement("p");
        content.append(title, description);
        network.details.append(content);

        if (selection.type === "record") {
            const { record } = selection;
            title.textContent = `${record.organisation} · ${record.dateLabel}`;
            description.textContent = `${record.industry} · ${record.location} · ${recordStatuses[record.recordType].label}. ${record.summary}`;
            const sourceUrl = record.sourceUrl ? safeSourceUrl(record.sourceUrl) : null;
            if (sourceUrl) {
                const source = document.createElement("a");
                source.href = sourceUrl.href;
                source.target = "_blank";
                source.rel = "noopener noreferrer";
                source.textContent = `Source: ${record.sourceLabel || sourceUrl.hostname}`;
                content.append(source);
            } else {
                const source = document.createElement("p");
                source.textContent = record.sourceLabel || "No source citation supplied.";
                content.append(source);
            }
            const explore = document.createElement("button");
            explore.type = "button";
            explore.textContent = "Explore this month in timeline";
            explore.addEventListener("click", () => {
                elements.year.value = record.date.slice(0, 4);
                timelineMonth.value = String(recordMonth(record) ?? "unknown");
                refresh();
                document.getElementById("australia-timeline-heading").scrollIntoView({ block: "start" });
            });
            network.details.append(explore);
            return;
        }

        const visibleRecords = graphRecords();
        const related = selection.type === "industry"
            ? visibleRecords.filter(record => record.industry === selection.name)
            : visibleRecords.filter(record => providerGroups.some(group =>
                group.name === selection.name && group.recordIds.includes(record.id)));
        title.textContent = selection.type === "industry" ? selection.name : `${selection.name} · named provider`;
        description.textContent = selection.type === "industry"
            ? `${related.length} records use this supplied industry label. The grouping is a category, not evidence that the organisations are connected.`
            : `Sources explicitly name this provider in ${related.length} matching record${related.length === 1 ? "" : "s"}. These links do not establish a shared attacker or cause.`;
        const list = document.createElement("ul");
        for (const record of related) {
            const item = document.createElement("li");
            item.textContent = `${record.organisation} · ${record.dateLabel}`;
            list.append(item);
        }
        content.append(list);
    }

    function setNetworkZoom(factor) {
        if (!networkState.viewBox) return;
        const [x, y, width, height] = networkState.viewBox;
        const nextWidth = Math.max(networkState.baseViewBox[2] * 0.25,
            Math.min(networkState.baseViewBox[2] * 2, width / factor));
        const nextHeight = Math.max(networkState.baseViewBox[3] * 0.25,
            Math.min(networkState.baseViewBox[3] * 2, height / factor));
        networkState.viewBox = [x + (width - nextWidth) / 2, y + (height - nextHeight) / 2, nextWidth, nextHeight];
        network.svg.setAttribute("viewBox", networkState.viewBox.join(" "));
    }

    function resetNetworkView() {
        if (!networkState.baseViewBox) return;
        networkState.viewBox = [...networkState.baseViewBox];
        network.svg.setAttribute("viewBox", networkState.viewBox.join(" "));
    }

    function renderAustraliaHeatmap(firstYear, lastYear, asOf) {
        const counts = new Map();
        for (const record of records) {
            const key = `${record.date.slice(0, 4)}:${recordMonth(record) ?? "unknown"}`;
            counts.set(key, (counts.get(key) || 0) + 1);
        }
        const maximum = Math.max(1, ...counts.values());
        const head = document.getElementById("australia-heatmap-head");
        const body = document.getElementById("australia-heatmap-rows");
        const header = document.createElement("tr");
        for (const label of ["Year", ...monthNames.map(name => name.slice(0, 3)), "Unspecified", "Total"]) {
            const cell = document.createElement("th");
            cell.scope = "col";
            cell.textContent = label;
            header.append(cell);
        }
        head.replaceChildren(header);
        body.replaceChildren();
        for (let year = lastYear; year >= firstYear; year -= 1) {
            const row = document.createElement("tr");
            const label = document.createElement("th");
            label.scope = "row";
            label.textContent = `${year}${String(year) === asOf.slice(0, 4) ? " YTD" : ""}`;
            row.append(label);
            let total = 0;
            for (const month of [...monthNames.map((_, index) => index + 1), null]) {
                const value = String(month ?? "unknown");
                const count = counts.get(`${year}:${value}`) || 0;
                total += count;
                const cell = document.createElement("td");
                const button = document.createElement("button");
                button.type = "button";
                button.textContent = String(count);
                button.dataset.year = String(year);
                button.dataset.month = value;
                button.dataset.count = String(count);
                button.dataset.tone = count >= maximum / 3 ? "bright" : "dim";
                button.style.setProperty("--heat", count ? String(0.16 + 0.7 * Math.sqrt(count / maximum)) : "0");
                const description = `${year}, ${monthLabel(month)}: ${count} Australian-linked record${count === 1 ? "" : "s"}. Show timeline.`;
                button.setAttribute("aria-label", description);
                button.title = description;
                button.addEventListener("click", () => {
                    elements.year.value = String(year);
                    timelineMonth.value = value;
                    refresh();
                    document.getElementById("australia-timeline-heading").scrollIntoView({ block: "start" });
                });
                cell.append(button);
                row.append(cell);
            }
            row.append(createCell(total));
            body.append(row);
        }
        setText(document.getElementById("australia-heatmap-caption"),
            `${records.length.toLocaleString("en-AU")} collection records · all sources · through ${asOf} · brightest cell: ${maximum} records`);
    }

    function renderAustraliaTimeline() {
        const yearRecords = selectedYearRecords();
        const matching = yearRecords.filter(record => !timelineMonth.value
            || String(recordMonth(record) ?? "unknown") === timelineMonth.value)
            .sort((left, right) => (recordMonth(left) ?? 13) - (recordMonth(right) ?? 13)
                || left.date.localeCompare(right.date) || left.organisation.localeCompare(right.organisation));
        const visible = matching.slice(0, timelineLimit);
        const container = document.getElementById("australia-timeline");
        container.replaceChildren();
        setText(document.getElementById("australia-timeline-heading"), `${elements.year.value} · Collection timeline`);
        setText(document.getElementById("australia-timeline-summary"),
            matching.length ? `Showing ${visible.length} of ${matching.length} collection records · ${yearRecords.length} in this year and source selection.`
                : "No collection records match this year, source and timeline month. This does not establish that no incidents occurred.");
        const groups = new Map();
        for (const record of visible) {
            const month = recordMonth(record);
            if (!groups.has(month)) groups.set(month, []);
            groups.get(month).push(record);
        }
        for (const [month, monthRecords] of groups) {
            const section = document.createElement("section");
            section.className = "ci-timeline-month";
            const heading = document.createElement("h4");
            heading.textContent = monthLabel(month);
            const list = document.createElement("ol");
            list.className = "ci-timeline-cards";
            for (const record of monthRecords) {
                const item = document.createElement("li");
                item.className = "ci-timeline-card";
                item.dataset.recordType = record.recordType;
                item.dataset.recordId = record.id;
                const monogram = document.createElement("span");
                monogram.className = "ci-org-monogram";
                monogram.setAttribute("aria-hidden", "true");
                monogram.textContent = record.organisation.split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
                const date = document.createElement("p");
                date.className = "ci-timeline-date";
                date.textContent = record.dateLabel;
                const name = document.createElement("h5");
                name.textContent = record.organisation;
                const meta = document.createElement("p");
                meta.className = "ci-timeline-meta";
                meta.textContent = `${record.industry} · ${record.location}`;
                const status = recordStatuses[record.recordType];
                const badge = document.createElement("span");
                badge.className = `ci-status-badge ${status.className}`.trim();
                badge.textContent = status.label;
                const preview = document.createElement("p");
                preview.className = "ci-timeline-preview";
                preview.textContent = record.summary;
                const details = document.createElement("details");
                const summary = document.createElement("summary");
                summary.textContent = "Incident details & source";
                const description = document.createElement("div");
                description.className = "ci-timeline-description";
                const text = document.createElement("p");
                text.textContent = record.summary;
                description.append(text);
                const url = record.sourceUrl ? safeSourceUrl(record.sourceUrl) : null;
                const source = document.createElement(url ? "a" : "p");
                source.textContent = record.sourceLabel || "No source citation supplied";
                if (url) {
                    source.href = url.href;
                    source.target = "_blank";
                    source.rel = "noopener noreferrer";
                }
                description.append(source);
                details.append(summary, description);
                item.append(monogram, date, name, meta, badge, preview, details);
                list.append(item);
            }
            section.append(heading, list);
            container.append(section);
        }
        timelineMore.hidden = visible.length >= matching.length;
        for (const button of document.querySelectorAll("#australia-heatmap button")) {
            button.setAttribute("aria-pressed", String(button.dataset.year === elements.year.value
                && button.dataset.month === timelineMonth.value));
        }
    }

    function selectedYearRecords() {
        return records.filter((record) =>
            record.date.slice(0, 4) === elements.year.value && sourceScopeMatches(record)
        );
    }

    function setText(element, value) {
        element.textContent = String(value);
    }

    function drawBars(container, values, options = {}) {
        container.replaceChildren();
        const hasRecords = values.some((item) => item.count > 0);
        const rows = hasRecords
            ? options.showZeros ? values : values.filter((item) => item.count > 0)
            : [];
        if (rows.length === 0) {
            const empty = document.createElement("p");
            empty.className = "ci-chart-empty";
            empty.textContent = "No records in this year and source selection.";
            container.append(empty);
            return;
        }

        const max = Math.max(...rows.map((item) => item.count));
        for (const item of rows) {
            const row = document.createElement("div");
            row.className = "ci-bar-row";
            row.setAttribute("role", "img");
            row.setAttribute("aria-label", `${item.label}: ${item.count} record${item.count === 1 ? "" : "s"}`);

            const label = document.createElement("span");
            label.className = "ci-bar-label";
            label.textContent = item.label;
            label.title = item.label;

            const track = document.createElement("span");
            track.className = "ci-bar-track";
            track.setAttribute("aria-hidden", "true");
            const fill = document.createElement("span");
            fill.className = `ci-bar-fill${options.referenceOnly ? " is-reference" : ""}`;
            fill.style.setProperty("--bar-width", `${(item.count / max) * 100}%`);
            track.append(fill);

            const count = document.createElement("span");
            count.className = "ci-bar-count";
            count.textContent = String(item.count);
            row.append(label, track, count);
            container.append(row);
        }
    }

    function updateIndustryOptions(yearRecords) {
        const previous = elements.industry.value;
        const industries = [...new Set(yearRecords.map((record) => record.industry))]
            .sort((left, right) => left.localeCompare(right));
        elements.industry.replaceChildren(new Option("All industries", ""));
        for (const industry of industries) {
            elements.industry.add(new Option(industry, industry));
        }
        if (industries.includes(previous)) elements.industry.value = previous;
    }

    function renderOverview() {
        const firstYear = 2000;
        const lastYear = 2026;
        const overviewRecords = records.filter((record) => {
            const year = Number(record.date.slice(0, 4));
            return year >= firstYear && year <= lastYear;
        });
        const series = [
            { key: "all", label: "All records", color: "#58f5a0" },
            { key: "public", label: "Public disclosures", color: "#00e5c4" },
            { key: "actor-claimed", label: "Actor claims (unverified)", color: "#e9c46a" },
            { key: "reported", label: "Register reports (unverified)", color: "#9bff54" },
            { key: "reference", label: "Reference only", color: "#b3c4d6" },
        ];
        const years = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => ({
            year: firstYear + index, all: 0, public: 0, "actor-claimed": 0, reported: 0, reference: 0,
        }));
        const industryCounts = new Map();
        for (const record of overviewRecords) {
            const bucket = years[Number(record.date.slice(0, 4)) - firstYear];
            bucket.all += 1;
            bucket[record.recordType] += 1;
            industryCounts.set(record.industry, (industryCounts.get(record.industry) || 0) + 1);
        }
        const legend = document.getElementById("trend-legend");
        const table = document.getElementById("trend-data-rows");
        legend.replaceChildren();
        table.replaceChildren();
        for (const item of series) {
            const entry = document.createElement("li");
            const swatch = document.createElement("span");
            swatch.style.backgroundColor = item.color;
            swatch.setAttribute("aria-hidden", "true");
            entry.append(swatch, document.createTextNode(item.label));
            legend.append(entry);
        }
        for (const bucket of years) {
            const row = document.createElement("tr");
            const year = document.createElement("th");
            year.scope = "row";
            year.textContent = `${bucket.year}${bucket.year === lastYear ? " YTD" : ""}`;
            row.append(year, ...series.map((item) => createCell(bucket[item.key])));
            table.append(row);
        }

        const svgNamespace = "http://www.w3.org/2000/svg";
        function svgElement(tag, attributes, text) {
            const element = document.createElementNS(svgNamespace, tag);
            for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
            if (text !== undefined) element.textContent = text;
            return element;
        }
        const width = 1200;
        const height = 300;
        const left = 54;
        const top = 24;
        const plotWidth = width - left - 26;
        const plotHeight = height - top - 42;
        const maximum = Math.max(1, ...years.map((bucket) => bucket.all));
        const tickStep = Math.max(1, Math.ceil(maximum / 4 / 10) * 10);
        const ceiling = tickStep * 4;
        const xPosition = (index) => left + index / (years.length - 1) * plotWidth;
        const yPosition = (count) => top + plotHeight - count / ceiling * plotHeight;
        const svg = svgElement("svg", { viewBox: `0 0 ${width} ${height}`, role: "img", "aria-labelledby": "ci-trend-title ci-trend-description" });
        svg.append(
            svgElement("title", { id: "ci-trend-title" }, "Incident record trends, 2000 to 2026"),
            svgElement("desc", { id: "ci-trend-description" }, "Annual retained record counts by type on a shared zero-based scale. 2026 is year-to-date. Exact counts are in the Yearly counts table."),
        );
        for (let tick = 0; tick <= 4; tick += 1) {
            const count = tick * tickStep;
            const position = yPosition(count);
            svg.append(
                svgElement("line", { x1: left, x2: width - 26, y1: position, y2: position, class: "ci-trend-gridline" }),
                svgElement("text", { x: left - 10, y: position + 4, "text-anchor": "end" }, count.toLocaleString("en-AU")),
            );
        }
        years.forEach((bucket, index) => {
            if (index % 2 === 0) svg.append(svgElement("text", { x: xPosition(index), y: height - 14, "text-anchor": "middle" }, bucket.year));
        });
        for (const item of series) {
            const group = svgElement("g", { "data-series": item.key });
            group.append(svgElement("polyline", {
                points: years.map((bucket, index) => `${xPosition(index)},${yPosition(bucket[item.key])}`).join(" "),
                fill: "none", stroke: item.color, "stroke-width": 2, "stroke-linejoin": "round",
            }));
            years.forEach((bucket, index) => {
                const point = svgElement("circle", { cx: xPosition(index), cy: yPosition(bucket[item.key]), r: 3, fill: item.color });
                point.append(svgElement("title", {}, `${bucket.year}${bucket.year === lastYear ? " YTD" : ""} / ${item.label}: ${bucket[item.key]}`));
                group.append(point);
            });
            svg.append(group);
        }
        document.getElementById("year-trend").replaceChildren(svg);

        const totals = series.map((item) => ({ ...item, count: years.reduce((sum, bucket) => sum + bucket[item.key], 0) }));
        const pulse = document.getElementById("collection-pulse");
        pulse.replaceChildren();
        const metrics = [
            ...totals.map((item) => [item.label, item.count]),
            ["Industries", industryCounts.size],
            ["Years with records", years.filter((bucket) => bucket.all > 0).length],
            ["2026 YTD records", years.at(-1).all],
        ];
        for (const [label, count] of metrics) {
            const card = document.createElement("div");
            card.className = "ci-pulse-metric";
            const name = document.createElement("span");
            name.textContent = label;
            const value = document.createElement("strong");
            value.textContent = count.toLocaleString("en-AU");
            card.append(name, value);
            pulse.append(card);
        }
        drawBars(document.getElementById("year-ranking"), years.map((bucket) => ({ label: `${bucket.year}${bucket.year === lastYear ? " YTD" : ""}`, count: bucket.all })), { showZeros: true });
        drawBars(document.getElementById("industry-ranking"), [...industryCounts].map(([label, count]) => ({ label, count }))
            .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label)).slice(0, 10));
        drawBars(document.getElementById("source-ranking"), totals.slice(1), { showZeros: true });
        const peak = [...years].sort((left, right) => right.all - left.all || left.year - right.year)[0];
        setText(document.getElementById("collection-insights"), `${overviewRecords.length.toLocaleString("en-AU")} retained records across 27 calendar years. ${peak.all ? `${peak.year} has the most retained records (${peak.all.toLocaleString("en-AU")}).` : "No records available."} Bars use a zero baseline and scale to the largest count in each breakdown. Coverage and reporting vary by year; 2026 is partial.`);
    }

    function updateChartsAndStats() {
        const yearRecords = selectedYearRecords();
        const referenceOnly = elements.scope.value === "reference";
        const countsByMonth = new Map(monthNames.map((name, index) => [index + 1, { label: name, count: 0 }]));
        const unknownMonth = { label: "Month not specified", count: 0 };
        const countsByIndustry = new Map();

        for (const record of yearRecords) {
            const month = recordMonth(record);
            if (month !== null) countsByMonth.get(month).count += 1;
            else unknownMonth.count += 1;
            countsByIndustry.set(record.industry, (countsByIndustry.get(record.industry) || 0) + 1);
        }

        drawBars(elements.monthChart, [...countsByMonth.values(), ...(unknownMonth.count ? [unknownMonth] : [])], { referenceOnly, showZeros: true });
        drawBars(
            elements.industryChart,
            [...countsByIndustry.entries()]
                .map(([label, count]) => ({ label, count }))
                .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label)),
            { referenceOnly },
        );
        updateIndustryOptions(yearRecords);

        const byMonth = [...countsByMonth.values()].filter((item) => item.count > 0);
        const peak = byMonth.sort((left, right) => right.count - left.count || monthNames.indexOf(left.label) - monthNames.indexOf(right.label))[0];
        const industries = new Set(yearRecords.map((record) => record.industry));
        const references = yearRecords.filter((record) => record.recordType === "reference").length;
        const actorClaims = yearRecords.filter((record) => record.recordType === "actor-claimed").length;
        setText(elements.stats.total, yearRecords.length);
        setText(elements.stats.actorClaims, actorClaims);
        setText(elements.stats.reference, references);
        setText(elements.stats.industries, industries.size);
        setText(elements.stats.peak, peak?.label || "—");
        setText(elements.stats.peakNote, peak ? `${peak.count} record${peak.count === 1 ? "" : "s"} in this collection` : "No month-level records");
        setText(elements.stats.totalNote, `${elements.year.value}${elements.year.value === "2026" ? " year-to-date" : ""} · current source filter`);
        setText(elements.monthCaption, `Monthly records for ${elements.year.value}${elements.year.value === "2026" ? " year-to-date" : ""}; charts follow the source filter.${unknownMonth.count ? ` ${unknownMonth.count} record${unknownMonth.count === 1 ? " has" : "s have"} no specified month.` : ""}`);
    }

    function filteredRecords() {
        const query = elements.search.value.trim().toLocaleLowerCase();
        return selectedYearRecords()
            .filter((record) => {
                const month = recordMonth(record);
                return (!elements.month.value || month === Number(elements.month.value))
                    && (!elements.industry.value || record.industry === elements.industry.value)
                    && (!query || [
                        record.organisation,
                        record.location,
                        record.industry,
                        record.summary,
                        record.sourceLabel,
                    ].join(" ").toLocaleLowerCase().includes(query));
            })
            .sort((left, right) => left.date.localeCompare(right.date) || left.organisation.localeCompare(right.organisation));
    }

    function createCell(value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        return cell;
    }

    function safeSourceUrl(value) {
        try {
            const url = new URL(value);
            return url.protocol === "https:" && !url.hostname.endsWith(".onion") ? url : null;
        } catch {
            return null;
        }
    }

    function createSummaryCell(record) {
        const cell = createCell(record.summary);
        const url = record.sourceUrl ? safeSourceUrl(record.sourceUrl) : null;
        if (url) {
            const link = document.createElement("a");
            link.className = "ci-source-link";
            link.href = url.href;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = `${url.hostname.replace(/^www\./, "")} ↗`;
            link.setAttribute("aria-label", `Source for ${record.organisation}: ${url.hostname} (opens in a new tab)`);
            cell.append(link);
        }
        return cell;
    }

    function renderRows() {
        const matching = filteredRecords();
        const pageCount = Math.max(1, Math.ceil(matching.length / pageSize));
        currentPage = Math.min(currentPage, pageCount);
        const start = (currentPage - 1) * pageSize;
        const visible = matching.slice(start, start + pageSize);
        elements.rows.replaceChildren();

        for (const record of visible) {
            const row = document.createElement("tr");
            row.append(
                createCell(record.dateLabel),
                createCell(record.location),
                createCell(record.organisation),
                createCell(record.industry),
                createSummaryCell(record),
            );

            const statusCell = document.createElement("td");
            const badge = document.createElement("span");
            const status = recordStatuses[record.recordType];
            badge.className = `ci-status-badge ${status.className}`.trim();
            badge.textContent = status.label;
            statusCell.append(badge);
            row.append(statusCell);

            const labels = ["Date", "Location", "Organisation / reference", "Industry", "Incident summary", "Record status"];
            [...row.cells].forEach((cell, index) => {
                cell.dataset.label = labels[index];
            });
            elements.rows.append(row);
        }

        elements.empty.hidden = matching.length > 0;
        const first = matching.length ? start + 1 : 0;
        const last = Math.min(start + pageSize, matching.length);
        setText(elements.tableTotal, `${matching.length} record${matching.length === 1 ? "" : "s"}`);
        setText(elements.pageSummary, matching.length ? `Showing ${first}–${last} of ${matching.length}` : "Showing 0 records");
        setText(elements.pageNumber, `Page ${currentPage} of ${pageCount}`);
        elements.previous.disabled = currentPage <= 1;
        elements.next.disabled = currentPage >= pageCount;
    }

    function refresh() {
        currentPage = 1;
        timelineLimit = timelinePageSize;
        updateChartsAndStats();
        renderRows();
        renderAustraliaTimeline();
    }

    async function initialize() {
        const response = await fetch("ci/incidents.json", { cache: "no-cache" });
        if (!response.ok) throw new Error(`Incident data request failed (${response.status})`);
        const dataset = await response.json();
        if (!dataset || !Array.isArray(dataset.records) || typeof dataset.asOf !== "string") {
            throw new Error("Incident data file has an invalid structure");
        }
        for (const record of dataset.records) {
            if (!record.id || !/^\d{4}(?:-(?:0[1-9]|1[0-2])(?:-\d{2})?)?$/.test(record.date)
                || !record.organisation || !record.location || !record.industry
                || !record.summary || !Object.hasOwn(recordStatuses, record.recordType)) {
                throw new Error(`Incident data contains an invalid record (${record.id || "unknown id"})`);
            }
        }
        records = dataset.records;
        recordIndex = new Map(records.map(record => [record.id, record]));
        const recordYears = records.map((record) => Number(record.date.slice(0, 4)));
        const firstYear = Math.min(dataset.coverageStart, ...recordYears);
        const lastYear = Math.max(dataset.coverageEnd, ...recordYears);
        const datasetYear = dataset.asOf.slice(0, 4);
        elements.year.replaceChildren();
        for (let year = lastYear; year >= firstYear; year -= 1) {
            elements.year.add(new Option(`${year}${String(year) === datasetYear ? " · YTD" : ""}`, String(year)));
        }
        elements.year.value = String(lastYear);
        network.year.replaceChildren(new Option("All years", "all"));
        for (const year of [...new Set(recordYears)].sort((left, right) => right - left)) {
            network.year.add(new Option(`${year}${String(year) === datasetYear ? " · YTD" : ""}`, String(year)));
        }
        network.year.value = String(lastYear);
        setText(elements.coverage, `Historical view: ${firstYear}–${lastYear}`);
        elements.month.replaceChildren(new Option("All months", ""));
        monthNames.forEach((name, index) => elements.month.add(new Option(name, String(index + 1))));
        timelineMonth.replaceChildren(new Option("All months", ""));
        monthNames.forEach((name, index) => timelineMonth.add(new Option(name, String(index + 1))));
        timelineMonth.add(new Option("Month not specified", "unknown"));
        setText(elements.asOf, `Dataset date: ${dataset.asOf}`);
        elements.status.removeAttribute("data-state");
        elements.status.dataset.state = "ready";
        const actorClaims = records.filter((record) => record.recordType === "actor-claimed").length;
        const registerReports = records.filter((record) => record.recordType === "reported").length;
        setText(elements.status, `${records.length} records loaded · ${actorClaims} actor-claim records · ${registerReports} unverified register reports.`);
        renderOverview();
        renderIncidentNetwork();
        renderAustraliaHeatmap(firstYear, lastYear, dataset.asOf);
        refresh();
    }

    for (const control of [network.year, network.type, network.industry]) {
        control.addEventListener("change", renderIncidentNetwork);
    }
    network.search.addEventListener("input", renderIncidentNetwork);
    document.getElementById("network-zoom-in").addEventListener("click", () => setNetworkZoom(1.25));
    document.getElementById("network-zoom-out").addEventListener("click", () => setNetworkZoom(0.8));
    document.getElementById("network-reset").addEventListener("click", resetNetworkView);
    network.svg.addEventListener("click", event => {
        const node = event.target.closest("[data-graph-node]");
        if (!node) return;
        if (node.dataset.graphNode === "record") {
            const record = recordIndex.get(node.dataset.recordId);
            if (record) showNetworkSelection({ type: "record", record });
        } else if (node.dataset.graphNode === "industry") {
            showNetworkSelection({ type: "industry", name: node.dataset.industry });
        } else if (node.dataset.graphNode === "provider") {
            showNetworkSelection({ type: "provider", name: node.dataset.provider });
        }
    });
    network.svg.addEventListener("keydown", event => {
        if ((event.key === "Enter" || event.key === " ") && event.target.closest("[data-graph-node]")) {
            event.preventDefault();
            event.target.closest("[data-graph-node]").dispatchEvent(new MouseEvent("click", { bubbles: true }));
        }
    });
    network.svg.addEventListener("pointerdown", event => {
        if (event.button !== 0 || event.target.closest("[data-graph-node]") || !networkState.viewBox) return;
        const rect = network.svg.getBoundingClientRect();
        networkState.drag = {
            pointerId: event.pointerId,
            clientX: event.clientX,
            clientY: event.clientY,
            rectWidth: rect.width,
            rectHeight: rect.height,
            viewBox: [...networkState.viewBox],
        };
        network.viewport.classList.add("is-panning");
        network.svg.setPointerCapture(event.pointerId);
    });
    network.svg.addEventListener("pointermove", event => {
        const drag = networkState.drag;
        if (!drag || drag.pointerId !== event.pointerId) return;
        const [x, y, width, height] = drag.viewBox;
        const dx = (event.clientX - drag.clientX) / drag.rectWidth * width;
        const dy = (event.clientY - drag.clientY) / drag.rectHeight * height;
        networkState.viewBox = [x - dx, y - dy, width, height];
        network.svg.setAttribute("viewBox", networkState.viewBox.join(" "));
    });
    function finishNetworkPan(event) {
        if (!networkState.drag || networkState.drag.pointerId !== event.pointerId) return;
        networkState.drag = null;
        network.viewport.classList.remove("is-panning");
        if (network.svg.hasPointerCapture(event.pointerId)) network.svg.releasePointerCapture(event.pointerId);
    }
    network.svg.addEventListener("pointerup", finishNetworkPan);
    network.svg.addEventListener("pointercancel", finishNetworkPan);
    network.svg.addEventListener("wheel", event => {
        if (!event.ctrlKey) return;
        event.preventDefault();
        setNetworkZoom(event.deltaY < 0 ? 1.12 : 0.89);
    }, { passive: false });

    elements.year.addEventListener("change", refresh);
    elements.scope.addEventListener("change", refresh);
    elements.month.addEventListener("change", refresh);
    elements.industry.addEventListener("change", refresh);
    timelineMonth.addEventListener("change", () => {
        timelineLimit = timelinePageSize;
        renderAustraliaTimeline();
    });
    timelineMore.addEventListener("click", () => {
        timelineLimit += timelinePageSize;
        renderAustraliaTimeline();
    });
    elements.search.addEventListener("input", () => {
        currentPage = 1;
        renderRows();
    });
    elements.previous.addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage -= 1;
            renderRows();
        }
    });
    elements.next.addEventListener("click", () => {
        currentPage += 1;
        renderRows();
    });

    initialize().catch((error) => {
        elements.status.dataset.state = "error";
        setText(elements.status, `Incident records could not be loaded: ${error.message}`);
    });
})();
