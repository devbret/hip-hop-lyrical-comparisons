import { formatNumber, escapeHtml } from "../utils.js";
import { setFilter } from "../filters.js";

export function openDrawer(row) {
  d3.select("#detailDrawer").classed("open", true);
  d3.select("#drawerTitle").text(row.comparison_statement || "Statement");

  const details = [
    ["Count", formatNumber(row.count)],
    ["Type", row.comparison_type],
    ["Pattern", row.pattern || "-"],
    ["Comparison object", row.comparison_object || "-"],
    ["Than modifier", row.than_modifier || "-"],
    ["First marker", row.first_marker || "-"],
    ["Word before marker", row.word_before_marker || "-"],
    ["Word after marker", row.word_after_marker || "-"],
    ["Word count", formatNumber(row.word_count)],
    ["Character count", formatNumber(row.char_count)],
  ];

  const container = d3.select("#drawerContent");
  container.html("");

  container
    .selectAll(".detail-row")
    .data(details)
    .join("div")
    .attr("class", "detail-row")
    .html(
      (d) => `
              <div class="detail-label">${escapeHtml(d[0])}</div>
              <div>${escapeHtml(d[1])}</div>
            `,
    );

  const actions = container.append("div").attr("class", "detail-grid");

  if (row.comparison_type) {
    actions
      .append("button")
      .text(`Filter type: ${row.comparison_type}`)
      .on("click", () => setFilter("type", row.comparison_type));
  }

  if (row.pattern) {
    actions
      .append("button")
      .text(`Filter pattern: ${row.pattern}`)
      .on("click", () => setFilter("pattern", row.pattern));
  }

  if (row.comparison_object) {
    actions
      .append("button")
      .text(`Filter object: ${row.comparison_object}`)
      .on("click", () => setFilter("object", row.comparison_object));
  }

  if (row.than_modifier) {
    actions
      .append("button")
      .text(`Filter modifier: ${row.than_modifier}`)
      .on("click", () => setFilter("modifier", row.than_modifier));
  }
}

export function closeDrawer() {
  d3.select("#detailDrawer").classed("open", false);
}
