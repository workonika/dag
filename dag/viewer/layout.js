window.ReactDagViewer = window.ReactDagViewer || {};

window.ReactDagViewer.createCy = function (graph, container) {
  var elements = window.ReactDagViewer.buildElementsFromGraph(graph);

  var cy = cytoscape({
    container: container,
    elements: elements,
    style: [
      {
        selector: "node",
        style: {
          "background-color": "#3a7ecf",
          "label": "data(label)",
          "font-size": 8,
          "color": "#eee",
          "text-outline-width": 1,
          "text-outline-color": "#222"
        }
      },
      {
        selector: "edge",
        style: {
          "width": 1,
          "line-color": "#888",
          "target-arrow-shape": "triangle",
          "target-arrow-color": "#888",
          "curve-style": "bezier"
        }
      },
      {
        selector: ":selected",
        style: {
          "background-color": "#ffcc00",
          "line-color": "#ffcc00",
          "target-arrow-color": "#ffcc00"
        }
      }
    ],
    layout: { name: "breadthfirst", directed: true, padding: 20 }
  });

  return cy;
};
