import { state } from "../state.js";
import { colors } from "../constants.js";
import { formatNumber, truncate, escapeHtml } from "../utils.js";
import { getFilteredStatements } from "../filters.js";
import { showTooltip, hideTooltip } from "../components/tooltip.js";
import { openDrawer } from "../components/drawer.js";

export function renderStatementChart() {
  const data = state.filteredStatements;
  const container = d3.select("#statementChart");
  container.selectAll("*").remove();

  if (!data.length) {
    container
      .append("div")
      .attr("class", "empty")
      .text("No statements match the current filters.");
    return;
  }

  const width = container.node().clientWidth;
  const rowHeight = 30;
  const margin = { top: 12, right: 42, bottom: 28, left: 230 };
  const height = Math.max(
    360,
    margin.top + margin.bottom + data.length * rowHeight,
  );

  const svg = container
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("width", "100%")
    .attr("height", height)
    .attr("preserveAspectRatio", "xMinYMin meet");

  const x = d3
    .scaleLinear()
    .domain([0, d3.max(data, (d) => d.count) || 1])
    .nice()
    .range([margin.left, width - margin.right]);

  const y = d3
    .scaleBand()
    .domain(data.map((d) => d.comparison_statement))
    .range([margin.top, height - margin.bottom])
    .padding(0.22);

  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(5).tickSizeOuter(0));

  svg
    .append("g")
    .selectAll("text")
    .data(data)
    .join("text")
    .attr("x", margin.left - 12)
    .attr("y", (d) => y(d.comparison_statement) + y.bandwidth() / 2)
    .attr("dy", "0.35em")
    .attr("text-anchor", "end")
    .attr("fill", "var(--muted)")
    .attr("font-size", 12)
    .text((d) => truncate(d.comparison_statement, 34));

  svg
    .append("g")
    .selectAll("rect")
    .data(data)
    .join("rect")
    .attr("class", "clickable")
    .attr("x", margin.left)
    .attr("y", (d) => y(d.comparison_statement))
    .attr("width", (d) => Math.max(2, x(d.count) - margin.left))
    .attr("height", y.bandwidth())
    .attr("rx", 8)
    .attr("fill", (d) => colors[d.comparison_type] || colors.unknown)
    .on("click", (event, d) => openDrawer(d))
    .on("mousemove", (event, d) => {
      showTooltip(
        event,
        `
                <strong>${escapeHtml(d.comparison_statement)}</strong><br>
                Count: ${formatNumber(d.count)}<br>
                Type: ${escapeHtml(d.comparison_type)}<br>
                Pattern: ${escapeHtml(d.pattern || "-")}<br>
                Object: ${escapeHtml(d.comparison_object || "-")}
              `,
      );
    })
    .on("mouseleave", hideTooltip);

  svg
    .append("g")
    .selectAll("text")
    .data(data)
    .join("text")
    .attr("class", "bar-label")
    .attr("x", (d) => x(d.count) + 7)
    .attr("y", (d) => y(d.comparison_statement) + y.bandwidth() / 2)
    .attr("dy", "0.35em")
    .text((d) => d.count);
}

export function renderScatterChart() {
  const container = d3.select("#scatterChart");
  container.selectAll("*").remove();

  if (!state.data) return;

  const data = getFilteredStatements({ ignoreTopN: true });

  if (!data.length) {
    container
      .append("div")
      .attr("class", "empty")
      .text("No scatterplot data found.");
    return;
  }

  const width = container.node().clientWidth;
  const height = Math.max(420, container.node().clientHeight || 420);
  const margin = { top: 24, right: 28, bottom: 50, left: 58 };

  const svg = container.append("svg").attr("viewBox", `0 0 ${width} ${height}`);

  const x = d3
    .scaleLinear()
    .domain(d3.extent(data, (d) => d.word_count))
    .nice()
    .range([margin.left, width - margin.right]);

  const y = d3
    .scaleLinear()
    .domain([0, d3.max(data, (d) => d.count) || 1])
    .nice()
    .range([height - margin.bottom, margin.top]);

  const r = d3
    .scaleSqrt()
    .domain([1, d3.max(data, (d) => d.count) || 1])
    .range([4, 18]);

  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(6));

  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).ticks(6));

  svg
    .append("text")
    .attr("x", width / 2)
    .attr("y", height - 10)
    .attr("text-anchor", "middle")
    .attr("fill", "var(--muted)")
    .attr("font-size", 12)
    .text("Word count");

  svg
    .append("text")
    .attr("x", -height / 2)
    .attr("y", 18)
    .attr("transform", "rotate(-90)")
    .attr("text-anchor", "middle")
    .attr("fill", "var(--muted)")
    .attr("font-size", 12)
    .text("Frequency");

  svg
    .append("g")
    .selectAll("circle")
    .data(data)
    .join("circle")
    .attr("class", "clickable")
    .attr("cx", (d) => x(d.word_count))
    .attr("cy", (d) => y(d.count))
    .attr("r", (d) => r(d.count))
    .attr("fill", (d) => colors[d.comparison_type] || colors.unknown)
    .attr("opacity", 0.75)
    .on("click", (event, d) => openDrawer(d))
    .on("mousemove", (event, d) => {
      showTooltip(
        event,
        `
                <strong>${escapeHtml(d.comparison_statement)}</strong><br>
                Count: ${formatNumber(d.count)}<br>
                Words: ${formatNumber(d.word_count)}<br>
                Type: ${escapeHtml(d.comparison_type)}
              `,
      );
    })
    .on("mouseleave", hideTooltip);
}
