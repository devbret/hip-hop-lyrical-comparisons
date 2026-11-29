import { state } from "../state.js";
import { formatNumber, escapeHtml } from "../utils.js";
import { openDrawer } from "./drawer.js";

export function renderGroupedList(selector, key, options = {}) {
  const container = d3.select(selector);
  container.selectAll("*").remove();

  const groups = d3
    .rollups(
      state.data.statements.filter((d) => d[key]),
      (rows) => ({
        rows: rows.sort((a, b) => d3.descending(a.count, b.count)),
        total: d3.sum(rows, (d) => d.count),
      }),
      (d) => d[key],
    )
    .map(([name, value]) => ({ name, ...value }))
    .sort((a, b) => d3.descending(a.total, b.total))
    .slice(0, options.limitGroups || 15);

  if (!groups.length) {
    container.append("div").attr("class", "empty").text("No groups found.");
    return;
  }

  const details = container.selectAll("details").data(groups).join("details");

  details
    .append("summary")
    .html(
      (d) =>
        `${escapeHtml(d.name)} <span style="color: var(--muted)">(${formatNumber(
          d.total,
        )})</span>`,
    )
    .on("click", (event, d) => {
      if (event.altKey || event.metaKey || event.ctrlKey) {
        options.onGroupClick?.(d.name);
      }
    });

  const items = details.append("div").attr("class", "group-items");

  items
    .selectAll(".group-item")
    .data((d) => d.rows.slice(0, options.limitItems || 6))
    .join("div")
    .attr("class", "group-item clickable")
    .on("click", (event, d) => openDrawer(d))
    .html(
      (d) => `
              <span>${escapeHtml(d.comparison_statement)}</span>
              <strong>${formatNumber(d.count)}</strong>
            `,
    );
}
