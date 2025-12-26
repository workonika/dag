window.i18n = {
  lang: "en",
  dict: null,

  load: function () {
    return fetch("./language.json")
      .then(function (r) { return r.json(); })
      .then(function (json) {
        window.i18n.dict = json;
        window.i18n.apply();
      })
      .catch(function (err) {
        console.error("Failed to load language.json", err);
      });
  },

  setLang: function (lang) {
    window.i18n.lang = lang;
    window.i18n.apply();
  },

  t: function (key) {
    var dict = window.i18n.dict && window.i18n.dict[window.i18n.lang];
    return (dict && dict[key]) || key;
  },

  apply: function () {
    if (!window.i18n.dict) return;

    document.getElementById("title").textContent = window.i18n.t("title");
    document.getElementById("search").placeholder = window.i18n.t("search");

    document.getElementById("btn-focus").textContent = window.i18n.t("focus");
    document.getElementById("btn-reset").textContent = window.i18n.t("reset");
    document.getElementById("btn-unpin").textContent = window.i18n.t("unpin");
    document.getElementById("btn-relayout").textContent = window.i18n.t("relayout");
    document.getElementById("btn-png").textContent = window.i18n.t("png");

    document.getElementById("lbl-breadcrumb").textContent = window.i18n.t("breadcrumb");
    document.getElementById("lbl-component").textContent = window.i18n.t("component");
    document.getElementById("lbl-deps").textContent = window.i18n.t("deps");
    document.getElementById("lbl-snippet").textContent = window.i18n.t("snippet");

    document.getElementById("breadcrumb").textContent = window.i18n.t("clickNode");
  }
};

document.addEventListener("DOMContentLoaded", function () {
  window.i18n.load();
  var langSelect = document.getElementById("lang");
  if (langSelect) {
    langSelect.addEventListener("change", function (e) {
      window.i18n.setLang(e.target.value);
    });
  }
});
