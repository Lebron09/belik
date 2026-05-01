(function () {
  var container = document.getElementById("sparkles");
  if (!container) return;

  var reduce =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  var count = 48;
  var starEvery = 5;

  for (var i = 0; i < count; i++) {
    var el = document.createElement("span");
    var isStar = i % starEvery === 0;
    el.className = isStar ? "hero__sparkle hero__sparkle--star" : "hero__sparkle";
    el.style.left = Math.random() * 100 + "%";
    el.style.top = Math.random() * 100 + "%";
    el.style.setProperty("--delay", (Math.random() * 4).toFixed(2) + "s");
    el.style.setProperty("--dur", (1.4 + Math.random() * 1.8).toFixed(2) + "s");

    if (!isStar) {
      var s = 2 + Math.random() * 4;
      el.style.setProperty("--s", s.toFixed(1) + "px");
      el.style.setProperty("--glow", (4 + Math.random() * 8).toFixed(1) + "px");
    } else {
      el.style.setProperty("--len", (8 + Math.random() * 14).toFixed(1) + "px");
    }

    container.appendChild(el);
  }
})();
