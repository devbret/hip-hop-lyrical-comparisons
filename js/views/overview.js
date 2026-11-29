import { state } from "../state.js";
import { colors } from "../constants.js";
import { formatNumber, escapeHtml } from "../utils.js";
import { getWeightedTypeCounts } from "../data.js";
import { setFilter } from "../filters.js";
import { showTooltip, hideTooltip } from "../components/tooltip.js";
import { renderHorizontalBars } from "../components/horizontalBars.js";

export function renderStats() {
  const summary = state.data.summary;
  const statements = state.data.statements;

  const weightedTypeCounts = getWeightedTypeCounts(statements);
  const likeTotal =
    weightedTypeCounts.find((d) => d.type === "like")?.count || 0;
  const thanTotal =
    weightedTypeCounts.find((d) => d.type === "than")?.count || 0;
  const bothTotal =
    weightedTypeCounts.find((d) => d.type === "both")?.count || 0;

  const cards = [
    ["Total Lines", summary.total_comparison_lines],
    ["Unique Lines", summary.unique_comparison_lines || statements.length],
    ["Like Lines", likeTotal],
    ["Than Lines", thanTotal],
    ["Both Lines", bothTotal],
    ["Avg. Words", summary.average_word_count],
  ];

  d3.select("#stats")
    .selectAll(".stat-card")
    .data(cards)
    .join("article")
    .attr("class", "card stat-card")
    .html(
      (d) => `
              <div class="stat-label">${d[0]}</div>
              <div class="stat-value">${
                typeof d[1] === "number" ? formatNumber(d[1]) : d[1] || 0
              }</div>
            `,
    );
}

export function renderTakeaways() {
  const statements = [...state.data.statements].sort(
    (a, b) =>
      d3.descending(a.count, b.count) ||
      d3.ascending(a.comparison_statement, b.comparison_statement),
  );

  const topStatement = statements[0];
  const topPattern = state.data.patterns[0];
  const topObject = state.data.comparison_objects[0];
  const topModifier = state.data.than_modifiers[0];

  const typeCounts = getWeightedTypeCounts(state.data.statements);
  const total = d3.sum(typeCounts, (d) => d.count);
  const topType = [...typeCounts].sort((a, b) =>
    d3.descending(a.count, b.count),
  )[0];

  const rows = [
    [
      "Most repeated line",
      topStatement
        ? `"${topStatement.comparison_statement}" (${topStatement.count})`
        : "-",
    ],
    [
      "Most common pattern",
      topPattern ? `${topPattern.pattern} (${topPattern.count})` : "-",
    ],
    [
      "Top comparison object",
      topObject ? `${topObject.comparison_object} (${topObject.count})` : "-",
    ],
    [
      "Top than modifier",
      topModifier ? `${topModifier.than_modifier} (${topModifier.count})` : "-",
    ],
    [
      "Dominant comparison type",
      topType && total
        ? `${topType.type} (${Math.round((topType.count / total) * 100)}%)`
        : "-",
    ],
    [
      "Average comparison length",
      `${state.data.summary.average_word_count || 0} words`,
    ],
  ];

  d3.select("#takeaways")
    .selectAll(".takeaway")
    .data(rows)
    .join("div")
    .attr("class", "takeaway")
    .html(
      (d) => `
              <div class="takeaway-label">${escapeHtml(d[0])}</div>
              <div class="takeaway-value">${escapeHtml(d[1])}</div>
            `,
    );
}

export function renderInsights() {
  const statements = state.data.statements;
  const totalWeighted = d3.sum(statements, (d) => d.count);
  const uniqueCount = statements.length;
  const typeCounts = getWeightedTypeCounts(statements).sort((a, b) =>
    d3.descending(a.count, b.count),
  );
  const topType = typeCounts[0];
  const singletons = statements.filter((d) => d.count === 1).length;
  const topPattern = state.data.patterns[0];
  const topObject = state.data.comparison_objects[0];
  const topModifier = state.data.than_modifiers[0];

  const insights = [];

  if (topType && totalWeighted) {
    insights.push(
      `<strong>${escapeHtml(topType.type)}</strong> comparisons account for <strong>${Math.round(
        (topType.count / totalWeighted) * 100,
      )}%</strong> of weighted comparison lines.`,
    );
  }

  if (topPattern) {
    insights.push(
      `The most common extracted phrase pattern is <strong>${escapeHtml(
        topPattern.pattern,
      )}</strong>, appearing <strong>${formatNumber(
        topPattern.count,
      )}</strong> times.`,
    );
  }

  if (topObject) {
    insights.push(
      `The most common comparison object is <strong>${escapeHtml(
        topObject.comparison_object,
      )}</strong>.`,
    );
  }

  if (topModifier) {
    insights.push(
      `For <code>than</code> statements, the top modifier is <strong>${escapeHtml(
        topModifier.than_modifier,
      )}</strong>.`,
    );
  }

  if (uniqueCount) {
    insights.push(
      `<strong>${formatNumber(singletons)}</strong> of <strong>${formatNumber(
        uniqueCount,
      )}</strong> unique statements appear only once.`,
    );
  }

  d3.select("#insights")
    .selectAll("li")
    .data(insights)
    .join("li")
    .html((d) => d);
}

export function renderTypeDonut() {
  const container = d3.select("#typeDonut");
  container.selectAll("*").remove();

  const data = getWeightedTypeCounts(state.data.statements)
    .filter((d) => d.count > 0)
    .sort((a, b) => d3.descending(a.count, b.count));

  if (!data.length) {
    container.append("div").attr("class", "empty").text("No type data found.");
    return;
  }

  const width = container.node().clientWidth;
  const height = 360;
  const radius = Math.min(width, height) / 2 - 36;

  const svg = container
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .append("g")
    .attr("transform", `translate(${width / 2},${height / 2})`);

  const pie = d3
    .pie()
    .value((d) => d.count)
    .sort(null);

  const arc = d3
    .arc()
    .innerRadius(radius * 0.58)
    .outerRadius(radius);

  svg
    .selectAll("path")
    .data(pie(data))
    .join("path")
    .attr("class", "clickable")
    .attr("d", arc)
    .attr("fill", (d) => colors[d.data.type] || colors.unknown)
    .attr("stroke", "#0f172a")
    .attr("stroke-width", 3)
    .on("click", (event, d) => setFilter("type", d.data.type))
    .on("mousemove", (event, d) => {
      showTooltip(
        event,
        `
                <strong>${escapeHtml(d.data.type)}</strong><br>
                Count: ${formatNumber(d.data.count)}<br>
                Click to filter
              `,
      );
    })
    .on("mouseleave", hideTooltip);

  const total = d3.sum(data, (d) => d.count);

  svg
    .append("text")
    .attr("text-anchor", "middle")
    .attr("dy", "-0.15em")
    .attr("fill", "var(--text)")
    .attr("font-size", 30)
    .attr("font-weight", 800)
    .text(formatNumber(total));

  svg
    .append("text")
    .attr("text-anchor", "middle")
    .attr("dy", "1.35em")
    .attr("fill", "var(--muted)")
    .attr("font-size", 13)
    .text("weighted lines");

  const legend = container
    .append("div")
    .style("display", "flex")
    .style("justify-content", "center")
    .style("gap", "12px")
    .style("flex-wrap", "wrap")
    .style("padding", "0 18px 18px");

  legend
    .selectAll("span")
    .data(data)
    .join("span")
    .attr("class", (d) => `pill ${d.type} clickable`)
    .text((d) => `${d.type}: ${formatNumber(d.count)}`)
    .on("click", (event, d) => setFilter("type", d.type));
}

export function renderDistributionChart() {
  const grouped = d3.rollups(
    state.data.statements,
    (rows) => rows.length,
    (d) => {
      if (d.count >= 10) return "10+";
      if (d.count >= 5) return "5-9";
      return String(d.count);
    },
  );

  const order = ["1", "2", "3", "4", "5-9", "10+"];

  const data = grouped
    .map(([bucket, uniqueStatements]) => ({ bucket, uniqueStatements }))
    .sort((a, b) => order.indexOf(a.bucket) - order.indexOf(b.bucket));

  renderHorizontalBars("#distributionChart", data, {
    labelKey: "bucket",
    valueKey: "uniqueStatements",
    color: "#34d399",
    emptyMessage: "No distribution data found.",
  });
}
