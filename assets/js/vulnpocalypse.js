"use strict";

const search = document.getElementById("harness-search");
const tier = document.getElementById("harness-tier");
const count = document.getElementById("harness-count");
const outcome = document.getElementById("harness-outcome");
const rows = Array.from(document.querySelectorAll("#harness-rows > *"));
const sourceIds = new Set(rows.flatMap(row => row.dataset.sources?.toLowerCase().split(" ") || []));

function filterInventory() {
    const query = search.value.trim().toLocaleLowerCase();
    let visible = 0;
    for (const row of rows) {
        const matches = (!tier.value || row.dataset.tier === tier.value) &&
            (!outcome?.value || row.dataset.outcome === outcome.value) &&
            (query && sourceIds.has(query)
                ? row.dataset.sources.toLowerCase().split(" ").includes(query)
                : row.textContent.toLocaleLowerCase().includes(query));
        row.hidden = !matches;
        if (matches) visible++;
    }
    count.textContent = `Showing ${visible} of ${rows.length} records.`;
}

search.addEventListener("input", filterInventory);
tier.addEventListener("change", filterInventory);
outcome?.addEventListener("change", filterInventory);
document.getElementById("harness-reset")?.addEventListener("click", () => {
    search.value = tier.value = outcome.value = "";
    filterInventory();
    search.focus();
});
