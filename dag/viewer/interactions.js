window.ReactDagViewer = window.ReactDagViewer || {};

window.ReactDagViewer.attachInteractions = function (cy, graph) {
  var nodes = graph && graph.nodes ? graph.nodes : {};

  var nodeInfoEl = document.getElementById("node-info");
  var depsInfoEl = document.getElementById("deps-info");
  var breadcrumbEl = document.getElementById("breadcrumb");
  var snippetEl = document.getElementById("snippet");

  function showNodeInfo(id) {
    var node = nodes[id];
    if (!node) {
      nodeInfoEl.textContent = "";
      depsInfoEl.textContent = "";
      breadcrumbEl.textContent = "";
      snippetEl.textContent = "";
      return;
    }

    breadcrumbEl.textContent = id;
    nodeInfoEl.textContent = JSON.stringify(
      { id: id, filePath: node.filePath || null },
      null,
      2
    );
    depsInfoEl.textContent = (node.deps || []).join("\n");
    snippetEl.textContent = node.snippet || "";
  }

  cy.on("tap", "node", function (evt) {
    var id = evt.target.id();
    showNodeInfo(id);
  });

  // Buttons
  var btnFocus = document.getElementById("btn-focus");
  var btnReset = document.getElementById("btn-reset");
  var btnUnpin = document.getElementById("btn-unpin");
  var btnRelayout = document.getElementById("btn-relayout");

  if (btnFocus) {
    btnFocus.addEventListener("click", function () {
      var sel = cy.$("node:selected");
      if (sel.length === 0) return;
      cy.fit(sel, 50);
    });
  }

  if (btnReset) {
    btnReset.addEventListener("click", function () {
      cy.fit(cy.elements(), 50);
    });
  }

  if (btnUnpin) {
    btnUnpin.addEventListener("click", function () {
      cy.nodes().unlock();
    });
  }

  if (btnRelayout) {
    btnRelayout.addEventListener("click", function () {
      cy.layout({ name: "breadthfirst", directed: true, padding: 20 }).run();
    });
  }
};
