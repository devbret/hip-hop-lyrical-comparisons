const tooltip = d3.select("#tooltip");

export function showTooltip(event, html) {
  tooltip
    .style("opacity", 1)
    .style("left", `${event.clientX}px`)
    .style("top", `${event.clientY}px`)
    .html(html);
}

export function hideTooltip() {
  tooltip.style("opacity", 0);
}
