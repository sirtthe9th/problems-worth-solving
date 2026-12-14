// Browse by area: draws the map of problems with markmap (falls back to the nested list when
// scripts don't load) and wires up the area filters on the problem cards.
(function () {
  "use strict";

  // ---- area filters on the cards ----
  var bar = document.querySelector(".filters");
  if (bar) {
    bar.hidden = false;
    bar.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-area]");
      if (!btn) return;
      var area = btn.getAttribute("data-area");
      bar.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      document.querySelectorAll(".cards .card").forEach(function (card) {
        var areas = (card.getAttribute("data-areas") || "").split(" ");
        card.hidden = area !== "" && areas.indexOf(area) === -1;
      });
    });
  }

  // ---- the mind map ----
  var data = document.getElementById("map-data");
  var box = document.querySelector(".mindmap");
  if (!data || !box || !window.markmap || !window.markmap.Markmap) return; // the list stays open

  var root = JSON.parse(data.textContent);
  var phone = window.matchMedia("(max-width: 640px)").matches;
  box.hidden = false;
  // On a phone the fitted map gets small as branches open, so the list stays open below it.
  var list = document.querySelector(".maplist");
  if (list && !phone) list.open = false;

  window.markmap.Markmap.create(
    document.getElementById("mindmap"),
    {
      // markmap counts the root as 1: the goals and their first topics show (only the goals on a
      // phone); click to open the rest.
      initialExpandLevel: phone ? 2 : 3,
      autoFit: true,
      fitRatio: 0.9,
      zoom: false, // keep page scrolling and swiping working
      pan: false,
      duration: 300,
      maxWidth: phone ? 150 : 230,
      spacingHorizontal: phone ? 20 : 40,
      maxInitialScale: 1.4,
      paddingX: 8,
      color: function (node) {
        return (node.payload && node.payload.c) || "#111111";
      },
    },
    root
  );

  // A click on a problem's link should open it, not fold the node.
  box.addEventListener("click", function (e) {
    if (e.target.closest("a")) e.stopPropagation();
  }, true);
})();
