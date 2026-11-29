import { state } from "./state.js";
import { renderTypeDonut, renderDistributionChart } from "./views/overview.js";
import {
  renderStatementChart,
  renderScatterChart,
} from "./views/statements.js";
import { renderPatternsTab } from "./views/patterns.js";
import { renderWordCloud, renderWordBarChart } from "./views/words.js";
import { renderClusters } from "./views/clusters.js";
import { renderTable } from "./views/explorer.js";

export function showTab(tabName) {
  d3.selectAll(".tab-button").classed("active", false);
  d3.selectAll(".tab-panel").classed("active", false);

  d3.select(`.tab-button[data-tab="${tabName}"]`).classed("active", true);
  d3.select(`#tab-${tabName}`).classed("active", true);

  if (!state.data) return;

  if (tabName === "overview") {
    renderTypeDonut();
    renderDistributionChart();
  }

  if (tabName === "statements") {
    renderStatementChart();
    renderScatterChart();
  }

  if (tabName === "patterns") {
    renderPatternsTab();
  }

  if (tabName === "words") {
    renderWordCloud();
    renderWordBarChart();
  }

  if (tabName === "clusters") {
    renderClusters();
  }

  if (tabName === "explorer") {
    renderTable();
  }
}
