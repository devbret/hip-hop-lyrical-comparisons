import { state } from "./state.js";
import { escapeHtml, escapeRegex } from "./utils.js";
import { showTab } from "./tabs.js";
import {
  renderStatementChart,
  renderScatterChart,
} from "./views/statements.js";
import { renderTable } from "./views/explorer.js";

export function getFilteredStatements({ ignoreTopN = false } = {}) {
  const search = d3
    .select("#searchInput")
    .property("value")
    .trim()
    .toLowerCase();

  const dropdownType = d3.select("#typeFilter").property("value");
  const topN = +d3.select("#topN").property("value");

  let rows = [...state.data.statements];

  const activeType = state.filters.type || dropdownType;

  if (activeType && activeType !== "all") {
    rows = rows.filter((d) => d.comparison_type === activeType);
  }

  if (state.filters.pattern) {
    rows = rows.filter((d) => d.pattern === state.filters.pattern);
  }

  if (state.filters.object) {
    rows = rows.filter((d) => d.comparison_object === state.filters.object);
  }

  if (state.filters.modifier) {
    rows = rows.filter((d) => d.than_modifier === state.filters.modifier);
  }

  if (state.filters.word) {
    const wordRegex = new RegExp(`\\b${escapeRegex(state.filters.word)}\\b`);
    rows = rows.filter((d) => wordRegex.test(d.comparison_statement));
  }

  if (search) {
    rows = rows.filter((d) => {
      return [
        d.comparison_statement,
        d.pattern,
        d.comparison_object,
        d.than_modifier,
        d.first_marker,
        d.word_before_marker,
        d.word_after_marker,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(search),
      );
    });
  }

  rows.sort(
    (a, b) =>
      d3.descending(a.count, b.count) ||
      d3.ascending(a.comparison_statement, b.comparison_statement),
  );

  return ignoreTopN ? rows : rows.slice(0, topN);
}

export function updateFilteredViews() {
  state.filteredStatements = getFilteredStatements();
  renderActiveFilters();
  renderStatementChart();
  renderTable();
  renderScatterChart();
}

export function setFilter(type, value) {
  state.filters[type] = state.filters[type] === value ? null : value;

  if (type === "type") {
    d3.select("#typeFilter").property("value", state.filters.type || "all");
  }

  updateFilteredViews();
  showTab("statements");
}

function clearFilter(type) {
  state.filters[type] = null;

  if (type === "type") {
    d3.select("#typeFilter").property("value", "all");
  }

  updateFilteredViews();
}

export function clearAllFilters() {
  state.filters = {
    type: null,
    pattern: null,
    object: null,
    modifier: null,
    word: null,
  };

  d3.select("#typeFilter").property("value", "all");
  d3.select("#searchInput").property("value", "");

  updateFilteredViews();
}

export function renderActiveFilters() {
  const filters = Object.entries(state.filters).filter(([, value]) => value);
  const container = d3.select("#activeFilters");

  container.classed("visible", filters.length > 0);

  if (!filters.length) {
    container.html("");
    return;
  }

  container.html("");

  container
    .append("span")
    .style("color", "var(--muted)")
    .text("Active filters:");

  container
    .selectAll(".filter-chip")
    .data(filters)
    .join("span")
    .attr("class", "filter-chip")
    .html(
      ([key, value]) => `
              ${escapeHtml(key)}: ${escapeHtml(value)}
              <button aria-label="Remove ${escapeHtml(key)} filter" data-filter="${escapeHtml(
                key,
              )}">×</button>
            `,
    );

  container.selectAll(".filter-chip button").on("click", function () {
    clearFilter(this.dataset.filter);
  });

  container.append("button").text("Clear all").on("click", clearAllFilters);
}
