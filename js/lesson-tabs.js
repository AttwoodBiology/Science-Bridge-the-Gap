// Splits a lesson into pages (one per .lesson-panel) with tabs at the top
// and Back / Next buttons at the bottom of each page.
(function () {
  var bar = document.getElementById("lesson-tabs");
  var panels = Array.prototype.slice.call(document.querySelectorAll(".lesson-panel"));
  if (!bar || !panels.length) { return; }
  var lessonKey = "sbtg-tabs-" + location.pathname;
  var seen = {};
  try { seen = JSON.parse(sessionStorage.getItem(lessonKey)) || {}; } catch (e) {}
  var tabs = [];

  panels.forEach(function (panel, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "lesson-tab";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-controls", panel.id);
    b.textContent = panel.getAttribute("data-tab");
    b.addEventListener("click", function () { show(i, true); });
    bar.appendChild(b);
    tabs.push(b);

    var nav = document.createElement("div");
    nav.className = "panel-nav";
    if (i > 0) {
      var back = document.createElement("button");
      back.type = "button";
      back.className = "btn secondary";
      back.textContent = "← " + panels[i - 1].getAttribute("data-tab");
      back.addEventListener("click", function () { show(i - 1, true); });
      nav.appendChild(back);
    } else {
      nav.appendChild(document.createElement("span"));
    }
    if (i < panels.length - 1) {
      var next = document.createElement("button");
      next.type = "button";
      next.className = "btn";
      next.textContent = (i === 0 ? "Let's start: " : "Next: ") + panels[i + 1].getAttribute("data-tab") + " →";
      next.addEventListener("click", function () { show(i + 1, true); });
      nav.appendChild(next);
    }
    panel.appendChild(nav);
  });
  bar.setAttribute("role", "tablist");
  document.body.classList.add("tabs-ready");

  var current = -1;
  var loaded = document.readyState === "complete";
  window.addEventListener("load", function () { loaded = true; });
  function show(i, scroll) {
    if (i === current) { if (scroll) { bar.scrollIntoView({ behavior: "smooth", block: "start" }); } return; }
    current = i;
    panels.forEach(function (p, k) { p.hidden = k !== i; });
    tabs.forEach(function (t, k) {
      t.setAttribute("aria-selected", k === i ? "true" : "false");
      t.classList.toggle("active", k === i);
      t.classList.toggle("seen", !!seen[k] && k !== i);
    });
    seen[i] = true;
    try { sessionStorage.setItem(lessonKey, JSON.stringify(seen)); } catch (e) {}
    // Only change the address after the page has loaded: a hash set during loading
    // makes the browser jump down to that part of the page.
    if (loaded && history.replaceState) { history.replaceState(null, "", "#" + panels[i].id); }
    if (scroll) { bar.scrollIntoView({ block: "start" }); }
  }

  // Open the page that holds an element (used by "Need more help?" links and URL hashes).
  function openFor(id) {
    var el = id && document.getElementById(id);
    if (!el) { return false; }
    for (var k = 0; k < panels.length; k++) {
      if (panels[k] === el || panels[k].contains(el)) {
        show(k, false);
        if (el !== panels[k]) { setTimeout(function () { el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 30); }
        else { bar.scrollIntoView({ block: "start" }); }
        return true;
      }
    }
    return false;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) { return; }
    var id = a.getAttribute("href").slice(1);
    if (id && openFor(id)) { e.preventDefault(); }
  });
  window.addEventListener("hashchange", function () { openFor(location.hash.slice(1)); });

  // On arrival, open the right page and start at the top of the screen
  // (unless the link points at something inside a page, like a video).
  var startId = location.hash.slice(1);
  var startEl = startId && document.getElementById(startId);
  var startIsPanel = !startEl || panels.indexOf(startEl) !== -1;
  if (startEl && !startIsPanel) { openFor(startId); }
  else {
    var k0 = startEl ? panels.indexOf(startEl) : 0;
    show(k0, false);
    if (startEl) { window.addEventListener("load", function () { setTimeout(function () { window.scrollTo({ top: 0, behavior: "instant" }); }, 0); }); }
  }
})();
