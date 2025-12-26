window.ReactDagViewer = window.ReactDagViewer || {};

window.ReactDagViewer.initExporter = function (cy) {
  var btnPng = document.getElementById("btn-png");
  if (!btnPng) return;

  btnPng.addEventListener("click", function () {
    var png = cy.png({ full: true, scale: 2 });
    var a = document.createElement("a");
    a.href = png;
    a.download = "component-dag.png";
    a.click();
  });
};
