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

  // ---------- Activity 2: Risky or not? ----------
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
