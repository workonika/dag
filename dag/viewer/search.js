window.ReactDagViewer = window.ReactDagViewer || {};

window.ReactDagViewer.initSearch = function (cy) {
  var searchInput = document.getElementById("search");
  if (!searchInput) return;

  searchInput.addEventListener("input", function () {
    var term = searchInput.value.trim().toLowerCase();

    cy.nodes().forEach(function (n) {
      var label = (n.data("label") || "").toLowerCase();
      var match = term && label.indexOf(term) !== -1;

      n.style("opacity", term ? (match ? 1 : 0.1) : 1);
    });
  });
};
