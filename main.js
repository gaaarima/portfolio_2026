// Garima Shrestha — Portfolio interactions
(function () {
  // Mobile nav toggle
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "✕" : "≡";
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "≡";
      }
    });
  }

  // Scroll reveal
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && items.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }


  // ---- Audience paths: "ux" (recruiters) or "all" (everyone else) ----
  var PATH_KEY = "gs-path";
  // No switch any more: everything shows, unless a link explicitly asks for ?path=ux
  function readPath() {
    var fromUrl = new URLSearchParams(location.search).get("path");
    return fromUrl === "ux" ? "ux" : "all";
  }
  try { localStorage.removeItem(PATH_KEY); } catch (e) {}
  var path = readPath();

  function applyPath() {
    var p = path || "all";
    document.documentElement.setAttribute("data-path", p);
    // show/hide by tag (e.g. data-tags="ux web")
    document.querySelectorAll("[data-tags]").forEach(function (el) {
      var tags = el.getAttribute("data-tags").split(/\s+/);
      var hide = p === "ux" && tags.indexOf("ux") === -1;
      el.classList.toggle("is-hidden", hide);
    });
    // path-only copy
    document.querySelectorAll("[data-show]").forEach(function (el) {
      el.hidden = el.getAttribute("data-show") !== p;
    });
    // number the visible work rows 01, 02, ...
    var n = 0;
    document.querySelectorAll(".work-row, .work-filter-item").forEach(function (row) {
      if (row.classList.contains("is-hidden") || row.classList.contains("is-filtered")) return;
      var num = row.querySelector(".work-row__num");
      if (num) num.textContent = ("0" + (++n)).slice(-2);
    });
    document.querySelectorAll(".path-switch button").forEach(function (b) {
      var on = b.getAttribute("data-path") === p;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function setPath(p) {
    path = p;
    try { localStorage.setItem(PATH_KEY, p); } catch (e) {}
    if (history.replaceState) {
      var u = new URL(location.href); u.searchParams.set("path", p);
      history.replaceState(null, "", u.pathname + u.search + u.hash);
    }
    applyPath();
  }

  // path chooser cards on the home page
  document.querySelectorAll("[data-choose]").forEach(function (card) {
    card.addEventListener("click", function (e) {
      e.preventDefault();
      setPath(card.getAttribute("data-choose"));
      var dest = card.getAttribute("data-go");
      if (dest) {
        document.body.classList.add("leaving");
        setTimeout(function () { location.href = dest; }, 280);
      }
    });
  });

  // Work page filter bar
  var filterBar = document.querySelector(".filter-bar");
  if (filterBar) {
    filterBar.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-filter]");
      if (!b) return;
      var f = b.getAttribute("data-filter");
      filterBar.querySelectorAll("button").forEach(function (x) {
        var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false");
      });
      document.querySelectorAll(".work-row, .work-filter-item").forEach(function (row) {
        var tags = (row.getAttribute("data-tags") || "").split(/\s+/);
        row.classList.toggle("is-filtered", f !== "all" && tags.indexOf(f) === -1);
      });
      var list = document.querySelector(".work-list");
      if (list) {
        var any = list.querySelector(".work-row:not(.is-filtered)");
        list.closest("section").classList.toggle("is-filtered", !any);
      }
      applyPath();
    });
  }

  applyPath();

  // Case-study numbered pills + dots navigation
  (function () {
    if (!document.querySelector(".cs-hero")) return;
    var blocks = Array.prototype.filter.call(document.querySelectorAll("main .cs-body"), function (b) { return b.querySelector("h2"); });
    if (blocks.length < 2) return;
    var nav = document.createElement("nav"); nav.className = "dots-nav"; nav.setAttribute("aria-label", "Case study sections");
    var dots = [];
    blocks.forEach(function (b, i) {
      var h2 = b.querySelector("h2"), tag = b.querySelector(".phase-tag");
      var label = (tag ? tag.textContent : h2.textContent).trim();
      if (label.length > 34) label = label.slice(0, 32).trim() + "\u2026";
      var n = String(i + 1).padStart(2, "0");
      var pill = document.createElement("div"); pill.className = "sec-pill reveal";
      pill.innerHTML = "<i>" + n + "</i><b></b>"; pill.querySelector("b").textContent = label;
      if (tag) tag.remove();
      b.insertBefore(pill, b.firstChild);
      if (h2.style.marginTop) h2.style.marginTop = "0";
      b.id = b.id || "sec-" + (i + 1);
      var a = document.createElement("a"); a.href = "#" + b.id; a.setAttribute("aria-label", label);
      a.innerHTML = "<span></span>"; a.firstChild.textContent = label; nav.appendChild(a); dots.push(a);
    });
    document.body.appendChild(nav);
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { var i = blocks.indexOf(e.target); dots.forEach(function (d, j) { d.classList.toggle("on", i === j); }); } });
      }, { rootMargin: "-40% 0px -50% 0px" });
      blocks.forEach(function (b) { io.observe(b); });
    }
  })();

  // Reading progress bar on case-study pages
  if (document.querySelector(".cs-body")) {
    var bar = document.createElement("div");
    bar.className = "read-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    var ticking = false;
    var update = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ")";
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }
})();

/* Design thinking steps: one gentle dotted arc between each pair of pills */
(function () {
  var lists = document.querySelectorAll(".bp-steps");
  if (!lists.length) return;
  var NS = "http://www.w3.org/2000/svg";
  function draw() {
    for (var i = 0; i < lists.length; i++) {
      var ol = lists[i], old = ol.querySelector(".bp-steps__arcs");
      if (old) old.remove();
      if (window.innerWidth <= 900) continue;
      var pills = ol.querySelectorAll("b"), box = ol.getBoundingClientRect();
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "bp-steps__arcs"); svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("width", box.width); svg.setAttribute("height", 60);
      for (var j = 0; j < pills.length - 1; j++) {
        var a = pills[j].getBoundingClientRect(), b = pills[j + 1].getBoundingClientRect();
        var x1 = a.right - box.left + 8, x2 = b.left - box.left - 8, y = a.top - box.top + a.height / 2 + 20;
        if (x2 - x1 < 16) continue;
        var p = document.createElementNS(NS, "path");
        p.setAttribute("d", "M" + x1 + " " + y + " Q" + (x1 + x2) / 2 + " " + (y - 18) + " " + x2 + " " + y);
        svg.appendChild(p);
      }
      ol.appendChild(svg);
    }
  }
  var t; window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(draw, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw); else window.addEventListener("load", draw);
  draw();
})();

// Home hero video: a lighter file on narrow screens, starts paused for reduced motion or data saver,
// fades into the cobalt before each restart (the clip isn't a seamless loop), pauses when scrolled away.
(function () {
  var video = document.querySelector(".home-hero__video");
  var btn = document.querySelector(".home-hero__motion");
  if (!video || !btn) return;
  var narrow = window.matchMedia("(max-width: 899px)").matches;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var saveData = navigator.connection && navigator.connection.saveData;
  var paused = reduce.matches || !!saveData;
  var inView = true;

  function setButton() {
    btn.classList.toggle("is-paused", paused);
    btn.setAttribute("aria-label", paused ? "Play background animation" : "Pause background animation");
  }
  function sync() {
    btn.hidden = false;
    if (paused || !inView) { video.pause(); return; }
    if (!video.getAttribute("src")) video.setAttribute("src", narrow ? video.dataset.srcSmall : video.dataset.src);
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }

  btn.addEventListener("click", function () { paused = !paused; setButton(); sync(); });
  video.addEventListener("timeupdate", function () {
    if (video.duration && video.duration - video.currentTime < 1.3) video.classList.add("is-fading");
  });
  video.addEventListener("ended", function () {
    video.currentTime = 0;
    sync();
    setTimeout(function () { video.classList.remove("is-fading"); }, 60);
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; sync(); })
      .observe(video.closest(".home-hero"));
  }
  setButton();
  sync();
})();
