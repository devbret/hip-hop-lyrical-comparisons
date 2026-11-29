export function getWeightedTypeCounts(statements) {
  return d3
    .rollups(
      statements,
      (rows) => d3.sum(rows, (d) => d.count),
      (d) => d.comparison_type || "unknown",
    )
    .map(([type, count]) => ({ type, count }));
}

export function normalizeDashboardData(data) {
  data.summary = data.summary || {};
  data.statements = data.statements || [];
  data.patterns = data.patterns || [];
  data.comparison_objects = data.comparison_objects || [];
  data.than_modifiers = data.than_modifiers || [];
  data.words = data.words || [];

  data.statements.forEach((d) => {
    d.count = +d.count || 0;
    d.word_count = +d.word_count || 0;
    d.char_count = +d.char_count || 0;
    d.comparison_type = d.comparison_type || "unknown";
    d.comparison_statement = d.comparison_statement || "";
    d.pattern = d.pattern || "";
    d.comparison_object = d.comparison_object || "";
    d.than_modifier = d.than_modifier || "";
  });

  data.patterns.forEach((d) => (d.count = +d.count || 0));
  data.comparison_objects.forEach((d) => (d.count = +d.count || 0));
  data.than_modifiers.forEach((d) => (d.count = +d.count || 0));
  data.words.forEach((d) => (d.count = +d.count || 0));

  return data;
}
