import { state } from "./state.js";
import { normalizeDashboardData } from "./data.js";
import { updateFilteredViews, renderActiveFilters } from "./filters.js";
import {
  renderStats,
  renderTakeaways,
  renderInsights,
  renderTypeDonut,
  renderDistributionChart,
} from "./views/overview.js";
import { renderScatterChart } from "./views/statements.js";
import { renderPatternsTab } from "./views/patterns.js";
import { renderWordCloud, renderWordBarChart } from "./views/words.js";
import { renderClusters } from "./views/clusters.js";

export function renderDashboard(data) {
  state.data = normalizeDashboardData(data);

  renderStats();
  renderTakeaways();
  renderInsights();
  renderActiveFilters();
  updateFilteredViews();
  renderTypeDonut();
  renderDistributionChart();
  renderScatterChart();

  renderPatternsTab();
  renderWordCloud();
  renderWordBarChart();
  renderClusters();
}
