import { state } from "../state.js";
import { commonWordsForView } from "../constants.js";
import { formatNumber, escapeHtml } from "../utils.js";
import { setFilter } from "../filters.js";
import { showTooltip, hideTooltip } from "../components/tooltip.js";
import { renderHorizontalBars } from "../components/horizontalBars.js";

function getWordRole(word) {
  if (word === "like" || word === "than") return "marker";
  if (state.data.than_modifiers.some((d) => d.than_modifier === word)) {
    return "modifier";
  }
  if (
    state.data.comparison_objects.some((d) =>
      String(d.comparison_object || "")
        .split(/\s+/)
        .includes(word),
    )
  ) {
    return "object";
  }
  if (commonWordsForView.has(word)) return "common";
  return "other";
}

function getWordColor(word, index) {
  const mode = d3.select("#wordColorMode").property("value");

  if (mode === "frequency") {
    const palette = ["#38bdf8", "#a78bfa", "#fbbf24", "#34d399", "#fb7185"];

    return palette[index % palette.length];
  }

  const role = getWordRole(word);

  return {
    marker: "#38bdf8",
    modifier: "#a78bfa",
    object: "#fbbf24",
    common: "#94a3b8",
    other: "#34d399",
  }[role];
}

function getVisibleWordData() {
  const minCount = +d3.select("#minWordCount").property("value") || 1;
  const maxWords = +d3.select("#maxWords").property("value") || 80;

  return state.data.words
    .filter((d) => d.word && d.count >= minCount)
    .slice(0, maxWords);
}

export function renderWordCloud() {
  const container = d3.select("#wordCloud");
  container.selectAll("*").remove();

  const data = getVisibleWordData();

  if (!data.length) {
    container.append("div").attr("class", "empty").text("No word data found.");
    return;
  }

  const node = container.node();
  const width = node.clientWidth;
  const height = Math.max(520, node.clientHeight || 520);

  const svg = container
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("preserveAspectRatio", "xMidYMid meet");

  const size = d3
    .scaleSqrt()
    .domain(d3.extent(data, (d) => d.count))
    .range([12, 58]);

  const columns = Math.ceil(Math.sqrt(data.length * (width / height)));
  const rows = Math.ceil(data.length / columns);

  const cellWidth = width / columns;
  const cellHeight = height / rows;

  const nodes = data.map((d, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);

    return {
      ...d,
      radius: size(d.count) * 0.72,
      targetX: column * cellWidth + cellWidth / 2,
      targetY: row * cellHeight + cellHeight / 2,
      x:
        column * cellWidth +
        cellWidth / 2 +
        (Math.random() - 0.5) * cellWidth * 0.5,
      y:
        row * cellHeight +
        cellHeight / 2 +
        (Math.random() - 0.5) * cellHeight * 0.5,
    };
  });

  const simulation = d3
    .forceSimulation(nodes)
    .force("x", d3.forceX((d) => d.targetX).strength(0.16))
    .force("y", d3.forceY((d) => d.targetY).strength(0.16))
    .force("charge", d3.forceManyBody().strength(2))
    .force(
      "collision",
      d3.forceCollide().radius((d) => d.radius + 8),
    )
    .stop();

  for (let i = 0; i < 360; i++) simulation.tick();

  svg
    .selectAll("text")
    .data(nodes)
    .join("text")
    .attr("class", "word")
    .attr("x", (d) => Math.max(8, Math.min(width - 8, d.x)))
    .attr("y", (d) => Math.max(16, Math.min(height - 16, d.y)))
    .attr("text-anchor", "middle")
    .attr("dominant-baseline", "middle")
    .attr("font-size", (d) => size(d.count))
    .attr("font-weight", 800)
    .attr("fill", (d, index) => getWordColor(d.word, index))
    .attr("opacity", 0.92)
    .text((d) => d.word)
    .on("click", (event, d) => setFilter("word", d.word))
    .on("mousemove", (event, d) => {
      showTooltip(
        event,
        `
          <strong>${escapeHtml(d.word)}</strong><br>
          Count: ${formatNumber(d.count)}<br>
          Role: ${escapeHtml(getWordRole(d.word))}<br>
          Click to filter
        `,
      );
    })
    .on("mouseleave", hideTooltip);
}

export function renderWordBarChart() {
  renderHorizontalBars("#wordBarChart", getVisibleWordData().slice(0, 24), {
    labelKey: "word",
    valueKey: "count",
    color: "#34d399",
    emptyMessage: "No word data found.",
    filterType: "word",
    clickable: true,
  });
}
