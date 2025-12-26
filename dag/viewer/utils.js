window.ReactDagViewer = window.ReactDagViewer || {};

window.ReactDagViewer.buildElementsFromGraph = function (graph) {
  var elements = [];
  var nodes = graph && graph.nodes ? graph.nodes : {};

  Object.keys(nodes).forEach(function (id) {
    elements.push({
      data: { id: id, label: id }
    });
  });

  Object.keys(nodes).forEach(function (id) {
    var node = nodes[id];
    if (!node || !Array.isArray(node.deps)) return;
    node.deps.forEach(function (depId) {
      if (!nodes[depId]) return;
      elements.push({
        data: { id: id + "->" + depId, source: id, target: depId }
      });
    });
  });

  return elements;
};
