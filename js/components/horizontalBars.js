import { formatNumber, truncate, escapeHtml } from "../utils.js";
import { setFilter } from "../filters.js";
import { showTooltip, hideTooltip } from "./tooltip.js";

export function renderHorizontalBars(selector, data, options) {
  const container = d3.select(selector);
  container.selectAll("*").remove();

  const labelKey = options.labelKey;
  const valueKey = options.valueKey;
  const color = options.color;

  data = data.filter((d) => d[labelKey] && d[valueKey] > 0);

  if (!data.length) {
    container
      .append("div")
      .attr("class", "empty")
      .text(options.emptyMessage || "No data found.");
    return;
  }

  const width = container.node().clientWidth;
  const rowHeight = 28;

  const margin = {
    top: 12,
    right: options.marginRight ?? 42,
    bottom: 28,
    left: options.marginLeft ?? Math.min(66, Math.max(88, width * 0.22)),
  };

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
    .domain([0, d3.max(data, (d) => d[valueKey]) || 1])
    .nice()
    .range([margin.left, width - margin.right]);

  const y = d3
    .scaleBand()
    .domain(data.map((d) => d[labelKey]))
    .range([margin.top, height - margin.bottom])
    .padding(0.25);

  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(4).tickSizeOuter(0));

  svg
    .append("g")
    .selectAll("text")
    .data(data)
    .join("text")
    .attr("x", margin.left - 12)
    .attr("y", (d) => y(d[labelKey]) + y.bandwidth() / 2)
    .attr("dy", "0.35em")
    .attr("text-anchor", "end")
    .attr("fill", "var(--muted)")
    .attr("font-size", 12)
    .text((d) => truncate(d[labelKey], 25));

  svg
    .append("g")
    .selectAll("rect")
    .data(data)
    .join("rect")
    .attr("class", options.clickable ? "clickable" : null)
    .attr("x", margin.left)
    .attr("y", (d) => y(d[labelKey]))
    .attr("width", (d) => Math.max(2, x(d[valueKey]) - margin.left))
    .attr("height", y.bandwidth())
    .attr("rx", 8)
    .attr("fill", color)
    .on("click", (event, d) => {
      if (options.clickable && options.filterType) {
        setFilter(options.filterType, d[labelKey]);
      }
    })
    .on("mousemove", (event, d) => {
      showTooltip(
        event,
        `
        <strong>${escapeHtml(d[labelKey])}</strong><br>
        Count: ${formatNumber(d[valueKey])}<br>
        ${options.clickable && options.filterType ? "Click to filter" : ""}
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
    .attr("x", (d) => x(d[valueKey]) + 7)
    .attr("y", (d) => y(d[labelKey]) + y.bandwidth() / 2)
    .attr("dy", "0.35em")
    .text((d) => d[valueKey]);
}
