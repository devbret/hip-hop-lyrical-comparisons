import { setFilter } from "../filters.js";
import { renderGroupedList } from "../components/groupedList.js";

export function renderClusters() {
  renderGroupedList("#clusterByPattern", "pattern", {
    limitGroups: 18,
    limitItems: 8,
    onGroupClick: (pattern) => setFilter("pattern", pattern),
  });

  renderGroupedList("#clusterByObject", "comparison_object", {
    limitGroups: 18,
    limitItems: 8,
    onGroupClick: (object) => setFilter("object", object),
  });
}
