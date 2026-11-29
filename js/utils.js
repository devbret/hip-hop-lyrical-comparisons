export function formatNumber(value) {
  return d3.format(",")(value || 0);
}

export function truncate(text, maxLength) {
  text = String(text || "");
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
