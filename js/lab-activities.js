// Lesson 1 activities: "Spot the hazards" picture and "Risky or not?" sorter.
(function () {
  // ---------- Activity 1: Spot the hazards ----------
  var svg = document.getElementById("lab-scene");
  if (svg) {
    var NS = "http://www.w3.org/2000/svg";
    var wrap = svg.parentNode;
    var hazards = Array.prototype.slice.call(svg.querySelectorAll(".hazard"));
    var rings = document.createElementNS(NS, "g");
    rings.setAttribute("class", "rings");
    svg.appendChild(rings);
    var pop = document.getElementById("hazard-pop");
    var popTitle = pop.querySelector(".pop-title");
    var popText = pop.querySelector(".pop-text");
    var counter = document.getElementById("hazard-count");
    var list = document.getElementById("hazard-found");
    var found = 0;
    var vb = svg.viewBox.baseVal;

    function updateCount() {
      counter.textContent = "You have found " + found + " of " + hazards.length + " hazards.";
      if (found === hazards.length) {
        counter.textContent += " 🎉 Brilliant, you found them all!";
      }
    }

    function showPop(h) {
      var box = h.querySelector(".hit").getBBox();
      popTitle.textContent = "⚠️ " + h.getAttribute("data-title");
      popText.textContent = h.getAttribute("data-desc");
      pop.hidden = false;
      var W = wrap.clientWidth, H = svg.getBoundingClientRect().height;
      // Small screens: show the box underneath the picture instead of on top of it.
      if (W < 560) {
        pop.classList.add("below");
        pop.style.left = ""; pop.style.top = "";
      } else {
        pop.classList.remove("below");
        var sx = W / vb.width, sy = H / vb.height;
        var pw = pop.offsetWidth, ph = pop.offsetHeight;
        var bx = box.x * sx, by = box.y * sy, bw = box.width * sx, bh = box.height * sy;
        var left, top;
        if (by + bh + 8 + ph <= H) { top = by + bh + 8; left = bx + bw / 2 - pw / 2; }
        else if (by - ph - 8 >= 0) { top = by - ph - 8; left = bx + bw / 2 - pw / 2; }
        else {
          top = Math.max(6, Math.min(by + bh / 2 - ph / 2, H - ph - 6));
          left = (bx + bw + 12 + pw <= W) ? bx + bw + 12 : bx - pw - 12;
        }
        left = Math.max(6, Math.min(left, W - pw - 6));
        pop.style.left = left + "px";
        pop.style.top = top + "px";
      }
      pop.querySelector("button").focus({ preventScroll: true });
    }

    function markFound(h, quiet) {
      if (!h.classList.contains("found")) {
        h.classList.add("found");
        var box = h.querySelector(".hit").getBBox();
        var ring = document.createElementNS(NS, "ellipse");
        ring.setAttribute("cx", box.x + box.width / 2);
        ring.setAttribute("cy", box.y + box.height / 2);
        ring.setAttribute("rx", box.width / 2 + 10);
        ring.setAttribute("ry", box.height / 2 + 10);
        ring.setAttribute("class", "ring");
        rings.appendChild(ring);
        found++;
        var li = document.createElement("li");
        li.innerHTML = "<strong></strong> ";
        li.firstChild.textContent = h.getAttribute("data-title") + ":";
        li.appendChild(document.createTextNode(h.getAttribute("data-desc")));
        list.appendChild(li);
        updateCount();
      }
      if (!quiet) { showPop(h); }
    }

    hazards.forEach(function (h) {
      h.addEventListener("click", function (e) { e.stopPropagation(); markFound(h); });
      h.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); markFound(h); }
      });
    });
    pop.querySelector("button").addEventListener("click", function () { pop.hidden = true; });
    svg.addEventListener("click", function () { pop.hidden = true; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { pop.hidden = true; } });
    var reveal = document.getElementById("hazard-reveal");
    if (reveal) {
      reveal.addEventListener("click", function () {
        hazards.forEach(function (h) { markFound(h, true); });
        pop.hidden = true;
      });
    }
    updateCount();
  }


  // ---------- Shared drag-and-drop helper ----------
  // Works with mouse, pen and touch. A press without moving counts as a tap.
  function enableDrag(card, onDrop, onTap) {
    card.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || card.classList.contains("locked")) { return; }
      var startX = e.clientX, startY = e.clientY, ghost = null, lastX = startX, lastY = startY, raf = null;
      // Keep scrolling while the pointer is held near the top or bottom of the screen.
      function edgeScroll() {
        raf = null;
        if (!ghost) { return; }
        var dy = lastY < 70 ? -12 : (lastY > window.innerHeight - 70 ? 12 : 0);
        if (dy) { window.scrollBy(0, dy); highlight(); raf = requestAnimationFrame(edgeScroll); }
      }
      function highlight() {
        document.querySelectorAll(".over").forEach(function (z) { z.classList.remove("over"); });
        var z = zoneAt(lastX, lastY);
        if (z) { z.classList.add("over"); }
      }
      var rect = card.getBoundingClientRect();
      var offX = startX - rect.left, offY = startY - rect.top;
      try { card.setPointerCapture(e.pointerId); } catch (err) {}
      function move(ev) {
        if (!ghost && Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) > 6) {
          ghost = card.cloneNode(true);
          ghost.classList.add("dd-ghost");
          ghost.classList.remove("selected", "ok", "wrong");
          ghost.style.width = rect.width + "px";
          document.body.appendChild(ghost);
          card.classList.add("dragging");
        }
        if (ghost) {
          lastX = ev.clientX; lastY = ev.clientY;
          ghost.style.left = (ev.clientX - offX) + "px";
          ghost.style.top = (ev.clientY - offY) + "px";
          highlight();
          if (!raf) { raf = requestAnimationFrame(edgeScroll); }
        }
      }
      function up(ev) {
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerup", up);
        card.removeEventListener("pointercancel", up);
        document.querySelectorAll(".over").forEach(function (z) { z.classList.remove("over"); });
        if (raf) { cancelAnimationFrame(raf); raf = null; }
        if (ghost) {
          ghost.remove();
          ghost = null;
          card.classList.remove("dragging");
          var z = zoneAt(ev.clientX, ev.clientY);
          if (z && ev.type === "pointerup") { onDrop(card, z); }
        } else if (ev.type === "pointerup") {
          onTap(card);
        }
      }
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerup", up);
      card.addEventListener("pointercancel", up);
    });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onTap(card); }
    });
  }
  function zoneAt(x, y) {
    var el = document.elementFromPoint(x, y);
    return el ? el.closest("[data-zone]") : null;
  }
  // Tap-to-place: remember one selected card per activity.
  function selector() {
    var sel = { card: null };
    sel.toggle = function (card) {
      if (sel.card) { sel.card.classList.remove("selected"); }
      sel.card = (sel.card === card) ? null : card;
      if (sel.card) { sel.card.classList.add("selected"); }
    };
    sel.clear = function () { if (sel.card) { sel.card.classList.remove("selected"); } sel.card = null; };
    return sel;
  }
  function onZoneTap(zone, fn) {
    zone.addEventListener("click", function (e) { if (!e.target.closest(".dd-card")) { fn(zone); } });
    zone.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && e.target === zone) { e.preventDefault(); fn(zone); }
    });
  }


  // ---------- Activity 2: hazard and risk flip book ----------
  var book = document.getElementById("hr-book");
  if (book) {
    var stage = book.querySelector(".fb-stage");
    var pages = Array.prototype.slice.call(book.querySelectorAll(".fb-page"));
    var prev = document.getElementById("fb-prev");
    var next = document.getElementById("fb-next");
    var count = document.getElementById("fb-count");
    var cur = 0, busy = false;
    function update() {
      count.textContent = "Page " + (cur + 1) + " of " + pages.length;
      prev.disabled = cur === 0;
      next.disabled = cur === pages.length - 1;
    }
    function go(to) {
      if (busy || to < 0 || to >= pages.length || to === cur) { return; }
      var from = pages[cur], into = pages[to], forward = to > cur;
      busy = true;
      into.classList.add("active");
      var mover = forward ? from : into;
      mover.classList.add(forward ? "turn-out" : "turn-in");
      // the page being turned sits on top while it moves
      if (forward) { from.classList.add("on-top"); } else { into.classList.add("on-top"); from.classList.add("under"); }
      setTimeout(function () {
        from.classList.remove("active", "turn-out", "on-top", "under");
        into.classList.remove("turn-in", "on-top");
        cur = to;
        busy = false;
        update();
      }, 650);
    }
    next.addEventListener("click", function () { go(cur + 1); });
    prev.addEventListener("click", function () { go(cur - 1); });
    stage.addEventListener("click", function () { go(cur + 1); });
    stage.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") { e.preventDefault(); go(cur + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
    });
    book.classList.add("ready");
    update();
  }

  // ---------- Activity 2: Hazard or risk? ----------
  var dd = document.getElementById("hazard-risk-sort");
  if (dd) {
    var pool = dd.querySelector(".dd-pool");
    var cards = Array.prototype.slice.call(dd.querySelectorAll(".dd-card"));
    var original = cards.slice();
    var sel = selector();
    var ddResult = document.getElementById("dd-result");
    function listFor(zone) { return zone.getAttribute("data-zone") === "pool" ? pool : zone.querySelector(".dd-list"); }
    function place(card, zone) {
      if (!dd.contains(zone)) { return; }
      listFor(zone).appendChild(card);
      sel.clear();
      cards.forEach(function (c) { c.classList.remove("ok", "wrong"); });
      ddResult.textContent = "";
    }
    cards.forEach(function (c) { enableDrag(c, place, sel.toggle); });
    dd.querySelectorAll("[data-zone]").forEach(function (z) {
      onZoneTap(z, function (zone) { if (sel.card) { place(sel.card, zone); } });
    });
    document.getElementById("dd-check").addEventListener("click", function () {
      var right = 0, left = pool.querySelectorAll(".dd-card").length;
      ["hazard", "risk"].forEach(function (zn) {
        dd.querySelectorAll('[data-zone="' + zn + '"] .dd-card').forEach(function (c) {
          var ok = c.getAttribute("data-type") === zn;
          c.classList.toggle("ok", ok);
          c.classList.toggle("wrong", !ok);
          if (ok) { right++; }
        });
      });
      var msg = "You got " + right + " out of " + cards.length + " right.";
      if (left) { msg += " You still have " + left + " card" + (left > 1 ? "s" : "") + " to sort."; }
      else if (right === cards.length) { msg += " 🎉 Amazing! You know the difference between a hazard and a risk."; }
      else { msg += " Cards in red are in the wrong column. Move them across and check again."; }
      ddResult.textContent = msg;
    });
    document.getElementById("dd-reset").addEventListener("click", function () {
      original.forEach(function (c) { pool.appendChild(c); c.classList.remove("ok", "wrong"); });
      sel.clear();
      ddResult.textContent = "";
    });
  }

  // ---------- Activity 4: Lab equipment names and uses ----------
  var eq = document.getElementById("equipment-match");
  if (eq) {
    var eqCards = Array.prototype.slice.call(eq.querySelectorAll(".eq-card"));
    var eqOriginal = eqCards.slice();
    var eqSel = selector();
    var eqResult = document.getElementById("eq-result");
    function poolFor(kind) { return eq.querySelector('.eq-pool[data-accept="' + kind + '"]'); }
    function eqClear() {
      eqCards.forEach(function (c) { c.classList.remove("ok", "wrong"); });
      eq.querySelectorAll(".eq-slot").forEach(function (s) { s.classList.remove("ok", "wrong"); });
      eqResult.textContent = "";
    }
    function eqPlace(card, zone) {
      if (!eq.contains(zone)) { return; }
      var kind = card.getAttribute("data-kind");
      if (zone.getAttribute("data-accept") !== kind) {
        eqResult.textContent = kind === "name" ? "That box is for a use. Put names in the Name boxes." : "That box is for a name. Put uses in the 'What it is used for' boxes.";
        return;
      }
      if (zone.classList.contains("eq-slot")) {
        var old = zone.querySelector(".eq-card");
        if (old && old !== card) { poolFor(old.getAttribute("data-kind")).appendChild(old); }
        zone.appendChild(card);
      } else {
        zone.appendChild(card);
      }
      eqSel.clear();
      eqClear();
    }
    eqCards.forEach(function (c) { enableDrag(c, eqPlace, eqSel.toggle); });
    eq.querySelectorAll("[data-zone]").forEach(function (z) {
      onZoneTap(z, function (zone) { if (eqSel.card) { eqPlace(eqSel.card, zone); } });
    });
    document.getElementById("eq-check").addEventListener("click", function () {
      var slots = eq.querySelectorAll(".eq-slot"), right = 0, empty = 0;
      slots.forEach(function (s) {
        var c = s.querySelector(".eq-card");
        s.classList.remove("ok", "wrong");
        if (!c) { empty++; return; }
        var ok = c.getAttribute("data-id") === s.getAttribute("data-answer");
        c.classList.toggle("ok", ok);
        c.classList.toggle("wrong", !ok);
        if (ok) { right++; }
      });
      var msg = "You got " + right + " out of " + slots.length + " right.";
      if (empty) { msg += " There " + (empty > 1 ? "are " + empty + " empty boxes" : "is 1 empty box") + " still to fill."; }
      else if (right === slots.length) { msg += " 🎉 Fantastic! You are ready to use the lab."; }
      else { msg += " Swap the cards in red and check again."; }
      eqResult.textContent = msg;
    });
    document.getElementById("eq-reset").addEventListener("click", function () {
      eqOriginal.forEach(function (c) { poolFor(c.getAttribute("data-kind")).appendChild(c); });
      eqSel.clear();
      eqClear();
    });
  }

  // ---------- Activity 5: Set up a Bunsen burner to heat water ----------
  var build = document.getElementById("build-heat");
  if (build) {
    var steps = [
      { part: "mat", hint: "Start with something to protect the bench from the heat.", done: "Put a heat-proof mat on the bench to protect it." },
      { part: "bunsen", hint: "What will make the flame? It goes on the mat.", done: "Stand the Bunsen burner on the heat-proof mat." },
      { part: "tripod", hint: "You need something to hold the beaker up above the flame.", done: "Put the tripod over the Bunsen burner." },
      { part: "gauze", hint: "The tripod has big gaps. What goes on top so the beaker can sit flat and the heat spreads out?", done: "Put the gauze on top of the tripod." },
      { part: "beaker", hint: "Now you need something to hold the water.", done: "Put the beaker on the gauze." },
      { part: "cylinder", show: "water", hint: "How will you measure exactly 100 cm³ of water?", done: "Measure 100 cm³ of water in the measuring cylinder and pour it into the beaker." },
      { part: "thermometer", hint: "How will you measure how hot the water gets?", done: "Put the thermometer in the water." }
    ];
    var at = 0;
    var bSel = selector();
    var msg = document.getElementById("build-msg");
    var list = document.getElementById("build-steps");
    var area = build.querySelector(".build-area");
    var bCards = Array.prototype.slice.call(build.querySelectorAll(".build-card"));
    function show(part, on) {
      var g = area.querySelector('.build-part[data-part="' + part + '"]');
      if (g) { g.classList.toggle("shown", on); }
    }
    function tryPlace(card, zone) {
      if (zone !== area) { return; }
      bSel.clear();
      var step = steps[at];
      if (!step) { return; }
      if (card.getAttribute("data-part") === step.part) {
        show(step.show || step.part, true);
        card.classList.add("used", "locked");
        var li = document.createElement("li");
        li.textContent = step.done;
        list.appendChild(li);
        at++;
        if (at === steps.length) {
          show("flame", true);
          msg.textContent = "🎉 Brilliant! Now light the Bunsen burner with the air hole closed (yellow safety flame), then open the air hole to get the blue heating flame. Remember your goggles!";
          msg.className = "build-msg done";
        } else {
          msg.textContent = "✓ Correct! What comes next?";
          msg.className = "build-msg good";
        }
      } else {
        msg.textContent = "Not yet! Hint: " + step.hint;
        msg.className = "build-msg hint";
        area.classList.remove("shake"); void area.offsetWidth; area.classList.add("shake");
      }
    }
    bCards.forEach(function (c) { enableDrag(c, tryPlace, bSel.toggle); });
    onZoneTap(area, function () { if (bSel.card) { tryPlace(bSel.card, area); } });
    document.getElementById("build-reset").addEventListener("click", function () {
      at = 0;
      bSel.clear();
      area.querySelectorAll(".build-part").forEach(function (g) { g.classList.remove("shown"); });
      bCards.forEach(function (c) { c.classList.remove("used", "locked"); });
      list.innerHTML = "";
      msg.textContent = "Which piece goes on the bench first?";
      msg.className = "build-msg";
    });
  }

  // ---------- Activity 3: Risky or not? ----------
  var sorter = document.getElementById("risk-sorter");
  if (sorter) {
    var items = Array.prototype.slice.call(sorter.querySelectorAll(".risk-item"));
    var result = document.getElementById("risk-result");
    var checked = false;
    items.forEach(function (it) {
      it.setAttribute("aria-pressed", "false");
      it.addEventListener("click", function () {
        if (checked) { return; }
        var on = it.getAttribute("aria-pressed") !== "true";
        it.setAttribute("aria-pressed", on ? "true" : "false");
      });
    });
    document.getElementById("risk-check").addEventListener("click", function () {
      checked = true;
      var right = 0;
      items.forEach(function (it) {
        var risky = it.getAttribute("data-risky") === "yes";
        var picked = it.getAttribute("aria-pressed") === "true";
        var note = it.querySelector(".why");
        it.classList.remove("ok", "missed", "wrong");
        if (risky === picked) { right++; it.classList.add("ok"); }
        else if (risky) { it.classList.add("missed"); }
        else { it.classList.add("wrong"); }
        var label = risky ? (picked ? "✓ Yes, this is a risk. " : "✗ You missed this one. It is a risk. ")
                          : (picked ? "✗ This one is safe. " : "✓ Correct, this is safe. ");
        note.textContent = label + it.getAttribute("data-why");
        note.hidden = false;
      });
      result.textContent = "You got " + right + " out of " + items.length + " right." + (right === items.length ? " 🎉 Perfect!" : " Read the notes to see why.");
    });
    document.getElementById("risk-reset").addEventListener("click", function () {
      checked = false;
      result.textContent = "";
      items.forEach(function (it) {
        it.setAttribute("aria-pressed", "false");
        it.classList.remove("ok", "missed", "wrong");
        it.querySelector(".why").hidden = true;
      });
    });
  }
})();
