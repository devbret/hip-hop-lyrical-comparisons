import { formatNumber, escapeHtml } from "../utils.js";
import { getFilteredStatements } from "../filters.js";
import { openDrawer } from "../components/drawer.js";

export function renderTable() {
  const rows = getFilteredStatements();

  const tbody = d3.select("#statementTable");

  tbody
    .selectAll("tr")
    .data(rows, (d) => d.comparison_statement)
    .join("tr")
    .on("click", (event, d) => openDrawer(d))
    .html(
      (d) => `
              <td class="statement">${escapeHtml(d.comparison_statement)}</td>
              <td>${formatNumber(d.count)}</td>
              <td><span class="pill ${escapeHtml(d.comparison_type)}">${escapeHtml(
                d.comparison_type,
              )}</span></td>
              <td>${escapeHtml(d.pattern || "-")}</td>
              <td>${escapeHtml(d.comparison_object || "-")}</td>
              <td>${escapeHtml(d.than_modifier || "-")}</td>
              <td>${formatNumber(d.word_count)}</td>
              <td>${formatNumber(d.char_count)}</td>
            `,
    );
}
