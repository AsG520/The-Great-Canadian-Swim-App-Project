(function () {
  function getChartTitle(chart) {
    const plugins = chart.options && chart.options.plugins;
    const title = plugins && plugins.title ? plugins.title.text : "";
    const normalizedTitle = Array.isArray(title) ? title.join(" ") : title;

    return typeof normalizedTitle === "string" && normalizedTitle.trim()
      ? normalizedTitle.trim()
      : chart.canvas.getAttribute("aria-label") || "Chart";
  }

  function getCellText(value) {
    if (value === null || value === undefined || value === "") {
      return "No data";
    }

    if (typeof value === "object") {
      if (Object.prototype.hasOwnProperty.call(value, "y")) {
        return String(value.y);
      }

      return JSON.stringify(value);
    }

    return String(value);
  }

  function updateTable(chart) {
    const canvas = chart.canvas;
    if (!canvas.id || !canvas.parentElement) {
      throw new Error("Accessible charts require a canvas id and parent element.");
    }

    const tableId = `${canvas.id}-data-table`;
    let details = document.getElementById(tableId);

    if (!details) {
      details = document.createElement("details");
      details.id = tableId;
      details.className = "chart-data-details";

      const summary = document.createElement("summary");
      details.appendChild(summary);
      details.appendChild(document.createElement("table"));
      canvas.parentElement.insertAdjacentElement("afterend", details);
    }

    const chartTitle = getChartTitle(chart);
    const summary = details.querySelector("summary");
    const table = details.querySelector("table");
    const caption = document.createElement("caption");
    const tableHead = document.createElement("thead");
    const headerRow = document.createElement("tr");
    const periodHeader = document.createElement("th");
    const tableBody = document.createElement("tbody");
    const labels = Array.from(chart.data.labels || []);
    const datasets = chart.data.datasets || [];
    const datasetValues = datasets.map(dataset => Array.from(dataset.data || []));
    const rowCount = Math.max(
      labels.length,
      ...datasetValues.map(values => values.length),
      0
    );

    summary.textContent = `View ${chartTitle} data table`;
    caption.textContent = `${chartTitle} data`;
    periodHeader.scope = "col";
    periodHeader.textContent = "Period";
    headerRow.appendChild(periodHeader);

    datasets.forEach((dataset, index) => {
      const header = document.createElement("th");
      header.scope = "col";
      header.textContent = dataset.label || `Series ${index + 1}`;
      headerRow.appendChild(header);
    });

    tableHead.appendChild(headerRow);

    for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
      const row = document.createElement("tr");
      const period = document.createElement("th");
      const label = labels[rowIndex];
      period.scope = "row";
      period.textContent =
        label === null || label === undefined || label === ""
          ? `Data point ${rowIndex + 1}`
          : String(label);
      row.appendChild(period);

      datasetValues.forEach(values => {
        const cell = document.createElement("td");
        cell.textContent = getCellText(values[rowIndex]);
        row.appendChild(cell);
      });

      tableBody.appendChild(row);
    }

    table.replaceChildren(caption, tableHead, tableBody);
    canvas.setAttribute("role", "img");
    canvas.setAttribute(
      "aria-label",
      `${chartTitle} chart. An accessible data table follows.`
    );
  }

  window.Chart.register({
    id: "accessibleChartData",
    afterUpdate: updateTable,
  });
})();
