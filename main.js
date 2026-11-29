import { state } from "./js/state.js";
import { updateFilteredViews, clearAllFilters } from "./js/filters.js";
import { showTab } from "./js/tabs.js";
import { renderDashboard } from "./js/dashboard.js";
import { loadDefaultJson } from "./js/loader.js";
import { closeDrawer } from "./js/components/drawer.js";
import { renderWordCloud, renderWordBarChart } from "./js/views/words.js";

d3.select("#searchInput").on("input", updateFilteredViews);

d3.select("#typeFilter").on("change", function () {
  const value = this.value;
  state.filters.type = value === "all" ? null : value;
  updateFilteredViews();
});

d3.select("#topN").on("change", updateFilteredViews);
d3.select("#clearFiltersButton").on("click", clearAllFilters);
d3.select("#drawerClose").on("click", closeDrawer);
d3.select("#minWordCount").on("input", () => {
  renderWordCloud();
  renderWordBarChart();
});
d3.select("#maxWords").on("change", () => {
  renderWordCloud();
  renderWordBarChart();
});
d3.select("#wordColorMode").on("change", renderWordCloud);

d3.selectAll(".tab-button").on("click", function () {
  showTab(this.dataset.tab);
});

let resizeTimer;
window.addEventListener("resize", () => {
  if (!state.data) return;
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => renderDashboard(state.data), 150);
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeDrawer();
  }

  if (event.key === "/" && document.activeElement.tagName !== "INPUT") {
    event.preventDefault();
    showTab("statements");
    d3.select("#searchInput").node().focus();
  }
});

loadDefaultJson();
