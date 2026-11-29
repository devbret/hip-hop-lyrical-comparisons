import { renderDashboard } from "./dashboard.js";

function showLoadError(message) {
  d3.select("#loadError").attr("hidden", null).html(message);
}

function hideLoadError() {
  d3.select("#loadError").attr("hidden", true).html("");
}

export async function loadDefaultJson() {
  try {
    const response = await fetch("comparison_dashboard.json", {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    if (!data.statements || !data.statements.length) {
      showLoadError(
        "<strong>No comparison data found.</strong> Run <code>python3 app.py</code> to generate <code>comparison_dashboard.json</code>, then reload.",
      );
      return;
    }

    hideLoadError();
    renderDashboard(data);
  } catch (error) {
    console.error("Could not load comparison_dashboard.json:", error);
    showLoadError(
      "<strong>Could not load <code>comparison_dashboard.json</code>.</strong> Generate it with <code>python3 app.py</code> and serve this folder over HTTP (e.g. <code>python3 -m http.server 8000</code>).",
    );
  }
}
