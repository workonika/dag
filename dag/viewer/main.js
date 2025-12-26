window.ReactDagViewer = window.ReactDagViewer || {};

document.addEventListener("DOMContentLoaded", function () {
  var graph = window.__GRAPH_DATA__ || { nodes: {} };
  var cyContainer = document.getElementById("cy");
  if (!cyContainer) {
    console.error("No #cy container");
    return;
  }

  var cy = window.ReactDagViewer.createCy(graph, cyContainer);
  window.ReactDagViewer.attachInteractions(cy, graph);
  window.ReactDagViewer.initSearch(cy);
  window.ReactDagViewer.initExporter(cy);
});
