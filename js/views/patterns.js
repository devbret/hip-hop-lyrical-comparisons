import { state } from "../state.js";
import { setFilter } from "../filters.js";
import { renderHorizontalBars } from "../components/horizontalBars.js";
import { renderGroupedList } from "../components/groupedList.js";

export function renderPatternsTab() {
  renderHorizontalBars("#patternChart", state.data.patterns.slice(0, 18), {
    labelKey: "pattern",
    valueKey: "count",
    color: "#38bdf8",
    emptyMessage: "No pattern data found.",
    filterType: "pattern",
  });

  renderHorizontalBars(
    "#modifierChart",
    state.data.than_modifiers.slice(0, 18),
    {
      labelKey: "than_modifier",
      valueKey: "count",
      color: "#a78bfa",
      emptyMessage: "No than-modifier data found.",
      filterType: "modifier",
    },
  );

  renderHorizontalBars(
    "#objectChart",
    state.data.comparison_objects.slice(0, 18),
    {
      labelKey: "comparison_object",
      valueKey: "count",
      color: "#fbbf24",
      emptyMessage: "No comparison-object data found.",
      filterType: "object",
    },
  );

  renderPatternGroups();
}

function renderPatternGroups() {
  renderGroupedList("#patternGroups", "pattern", {
    limitGroups: 12,
    limitItems: 6,
    onGroupClick: (pattern) => setFilter("pattern", pattern),
  });
}
