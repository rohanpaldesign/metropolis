/* ============================================================
   Metropolis Design System — shared interactions
   Tilt-on-press, theme toggle, and live motion demos, built to
   the documented Metro motion specs.  (c) Rohan Pal — MIT.
   ============================================================ */
(() => {
  "use strict";
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE_OUT = "cubic-bezier(0.1,0.9,0.2,1)";
  const EASE_INOUT = "cubic-bezier(0.4,0,0.2,1)";

  /* ---- tilt on press (WP toolkit tilt: toward contact, ~200ms return) ---- */
  function bindTilt(el) {
    el.addEventListener("pointerdown", e => {
      if (reduced()) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transition = `transform 100ms ${EASE_OUT}`;
      el.style.transform = `perspective(800px) rotateX(${(-py*10).toFixed(2)}deg) rotateY(${(px*10).toFixed(2)}deg) scale(.985)`;
      const back = () => {
        el.style.transition = `transform 200ms ${EASE_OUT}`;
        el.style.transform = "perspective(800px) rotateX(0) rotateY(0) scale(1)";
        removeEventListener("pointerup", back); removeEventListener("pointercancel", back);
      };
      addEventListener("pointerup", back); addEventListener("pointercancel", back);
    });
  }
  $$("[data-tilt]").forEach(bindTilt);

  /* ---- theme toggle (dark default, as Metro shipped); choice persists ---- */
  try { var savedTheme = localStorage.getItem("metropolis-theme"); if (savedTheme) document.documentElement.dataset.theme = savedTheme; } catch (e) {}
  const tgl = $(".theme-toggle");
  if (tgl) {
    tgl.innerHTML =
      '<svg class="ti ti-sun" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4.1"/><path d="M12 2.6v2.3M12 19.1v2.3M4.7 4.7l1.6 1.6M17.7 17.7l1.6 1.6M2.6 12h2.3M19.1 12h2.3M4.7 19.3l1.6-1.6M17.7 6.3l1.6-1.6"/></svg>' +
      '<svg class="ti ti-moon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M20.2 13.4A7.7 7.7 0 1 1 10.6 3.8a6.1 6.1 0 0 0 9.6 9.6z"/></svg>';
    tgl.setAttribute("aria-label", "Switch between light and dark theme");
    tgl.setAttribute("title", "Switch theme");
    tgl.addEventListener("click", () => {
      const light = document.documentElement.dataset.theme === "light";
      const next = light ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("metropolis-theme", next); } catch (e) {}
    });
  }

  /* ---- live motion demos (data-motion on a chip) ---- */
  const MOTION = {
    turnstile: el => el.animate(
      [{ transform: "rotateY(80deg)", opacity: 0, transformOrigin: "left center" },
       { transform: "rotateY(0deg)", opacity: 1, transformOrigin: "left center" }],
      { duration: 350, easing: EASE_OUT }),
    tilt: el => el.animate(
      [{ transform: "perspective(800px) rotateX(0) scale(1)" },
       { transform: "perspective(800px) rotateX(12deg) scale(.96)", offset: .4 },
       { transform: "perspective(800px) rotateX(0) scale(1)" }],
      { duration: 400, easing: EASE_OUT }),
    continuum: el => el.animate(
      [{ transform: "translateX(40px)", opacity: 0 }, { transform: "translateX(0)", opacity: 1 }],
      { duration: 350, easing: EASE_OUT }),
    slide: el => el.animate(
      [{ transform: "translateX(100%)", opacity: 0 }, { transform: "translateX(0)", opacity: 1 }],
      { duration: 300, easing: EASE_OUT }),
    swivel: el => el.animate(
      [{ transform: "perspective(800px) rotateX(-90deg)", opacity: 0, transformOrigin: "center bottom" },
       { transform: "perspective(800px) rotateX(0)", opacity: 1, transformOrigin: "center bottom" }],
      { duration: 300, easing: EASE_INOUT }),
  };
  $$("[data-motion]").forEach(el => el.addEventListener("click", () => {
    if (reduced()) return;
    (MOTION[el.dataset.motion] || MOTION.slide)(el);
  }));

  /* ---- entrance turnstile on page sections ---- */
  if (!reduced()) {
    $$("[data-enter]").forEach((el, i) => {
      el.style.opacity = "0";
      el.animate(
        [{ transform: "rotateY(-70deg)", opacity: 0, transformOrigin: "left center" },
         { transform: "rotateY(0deg)", opacity: 1, transformOrigin: "left center" }],
        { duration: 350, delay: 60 + i * 45, easing: EASE_OUT, fill: "forwards" });
    });
  }

  /* ---- component demos: tile flip, toggle, pivot ---- */
  $$(".c-tile.flip").forEach(t => t.addEventListener("click", () => t.classList.toggle("flipped")));
  $$(".c-tile.peek").forEach(t => t.addEventListener("click", () => t.classList.toggle("peeked")));

  /* ---- context selector (mobile / web), sub-page style ---- */
  $$(".ctx").forEach(ctx => {
    const tabs = $$(".ctx-tab", ctx), panels = $$(".ctx-panel", ctx);
    tabs.forEach(tab => tab.addEventListener("click", () => {
      tabs.forEach(t => t.setAttribute("aria-selected", String(t === tab)));
      panels.forEach(p => { p.hidden = p.dataset.ctx !== tab.dataset.ctx; });
    }));
  });
  /* ---- code platform switcher (web / react), per code block group ---- */
  $$(".langsw").forEach(sw => {
    const tabs = $$(".langtab", sw), panels = $$(".langsw-panel", sw);
    tabs.forEach(tab => tab.addEventListener("click", () => {
      tabs.forEach(t => t.setAttribute("aria-selected", String(t === tab)));
      panels.forEach(p => { p.hidden = p.dataset.lang !== tab.dataset.lang; });
    }));
  });
  $$(".c-toggle").forEach(t => t.addEventListener("click", () => {
    t.classList.toggle("on");
    const s = t.querySelector(".state"); if (s) s.textContent = t.classList.contains("on") ? "on" : "off";
  }));
  $$(".c-pivot").forEach(p => $$("button", p).forEach(b => b.addEventListener("click", () => {
    $$("button", p).forEach(x => x.setAttribute("aria-current", "false"));
    b.setAttribute("aria-current", "true");
  })));

  /* ---- swatches: copy hex, and set the live accent (persisted) ---- */
  $$(".swatch").forEach(s => s.addEventListener("click", () => {
    const hex = s.querySelector("code")?.textContent?.trim();
    if (!hex) return;
    if (s.hasAttribute("data-accent")) {
      document.documentElement.style.setProperty("--accent", hex);
      try { localStorage.setItem("metropolis-accent", hex); } catch (e) {}
      document.dispatchEvent(new CustomEvent("accentchange", { detail: hex.toLowerCase() }));
    }
    if (navigator.clipboard) navigator.clipboard.writeText(hex).catch(() => {});
  }));
})();

/* ---- accent picker: the ten Windows Phone accents, user-selectable, persisted ---- */
(function () {
  var ACCENTS = [
    ["blue", "#1ba1e2"], ["teal", "#00aba9"], ["green", "#60a917"], ["lime", "#a4cc00"],
    ["orange", "#f09609"], ["red", "#e51400"], ["magenta", "#d80073"], ["pink", "#e671b8"],
    ["purple", "#a200ff"], ["brown", "#a05000"]
  ];
  var KEY = "metropolis-accent";
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }

  var saved = stored();
  if (saved) document.documentElement.style.setProperty("--accent", saved);

  var topbar = document.querySelector(".topbar");
  if (!topbar) return;
  var wrap = document.createElement("div");
  wrap.className = "accent-pick";
  wrap.innerHTML =
    '<button class="accent-btn" id="accentBtn" aria-label="Accent colour" aria-haspopup="true" aria-expanded="false" title="Accent colour"></button>' +
    '<div class="accent-menu" id="accentMenu" hidden>' +
    ACCENTS.map(function (a) {
      return '<button type="button" data-hex="' + a[1] + '" style="background:' + a[1] + '" aria-label="' + a[0] + '" title="' + a[0] + '"></button>';
    }).join("") + "</div>";
  topbar.appendChild(wrap);

  var btn = wrap.querySelector("#accentBtn");
  var menu = wrap.querySelector("#accentMenu");

  function mark(hex) {
    menu.querySelectorAll("button").forEach(function (b) {
      b.setAttribute("aria-current", b.dataset.hex === hex ? "true" : "false");
    });
  }
  function current() {
    return (stored() || getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#1ba1e2").toLowerCase();
  }
  mark(current());

  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    var show = menu.hidden;
    menu.hidden = !show;
    btn.setAttribute("aria-expanded", show ? "true" : "false");
  });
  menu.addEventListener("click", function (e) {
    e.stopPropagation();
    var b = e.target.closest("button[data-hex]");
    if (!b) return;
    var hex = b.dataset.hex;
    document.documentElement.style.setProperty("--accent", hex);
    try { localStorage.setItem(KEY, hex); } catch (e2) {}
    mark(hex);
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
  });
  document.addEventListener("click", function () {
    menu.hidden = true; btn.setAttribute("aria-expanded", "false");
  });
  document.addEventListener("accentchange", function (e) { mark((e.detail || "").toLowerCase()); });
})();

/* ---- one-click copy on every code block ---- */
(function () {
  document.querySelectorAll(".code").forEach(function (block) {
    if (block.querySelector(".code-copy")) return;
    var text = block.textContent;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "code-copy";
    btn.textContent = "copy";
    btn.setAttribute("aria-label", "Copy code");
    btn.addEventListener("click", function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(text).then(function () {
        btn.textContent = "copied";
        setTimeout(function () { btn.textContent = "copy"; }, 1500);
      }).catch(function () {});
    });
    block.appendChild(btn);
  });
})();

/* ---- page tabs: guidelines / specs / code / accessibility ---- */
(function () {
  document.querySelectorAll(".ptabs").forEach(function (pt) {
    var tabs = [].slice.call(pt.querySelectorAll(".ptabs-bar .ptab"));
    var panels = [].slice.call(pt.children).filter(function (c) { return c.classList.contains("ppanel"); });
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t === tab)); });
        panels.forEach(function (p) { p.hidden = p.dataset.tab !== tab.dataset.tab; });
      });
    });
  });
})();

/* ---- component hub: filter the cards as you type ---- */
(function () {
  var input = document.getElementById("compFilter");
  if (!input) return;
  var cards = [].slice.call(document.querySelectorAll(".hub-card"));
  var groups = [].slice.call(document.querySelectorAll(".hub-group"));
  var empty = document.getElementById("compEmpty");
  function apply() {
    var q = input.value.trim().toLowerCase();
    var any = false;
    cards.forEach(function (c) {
      var hit = !q || c.textContent.toLowerCase().indexOf(q) !== -1;
      c.hidden = !hit; if (hit) any = true;
    });
    groups.forEach(function (g) {
      var grid = g.nextElementSibling;
      var visible = grid ? [].slice.call(grid.querySelectorAll(".hub-card")).some(function (c) { return !c.hidden; }) : false;
      g.hidden = !visible; if (grid) grid.hidden = !visible;
    });
    if (empty) {
      empty.hidden = any;
      var b = empty.querySelector("b"); if (b) b.textContent = '"' + input.value.trim() + '"';
    }
  }
  input.addEventListener("input", apply);
})();

/* ---- interactive rating: click, hover-preview or arrow-key to set a score ---- */
(function () {
  document.querySelectorAll(".c-rate[data-set]").forEach(function (rate) {
    var stars = [].slice.call(rate.querySelectorAll("button"));
    if (!stars.length) return;
    var value = parseInt(rate.getAttribute("data-value"), 10) || 0;
    function paint(n) {
      stars.forEach(function (b, i) {
        var p = b.querySelector("path");
        if (p) p.setAttribute("class", i < n ? "on" : "off");
      });
    }
    function roving() {
      var focusIndex = value ? value - 1 : 0;
      stars.forEach(function (b, i) {
        b.setAttribute("aria-checked", String(i + 1 === value));
        b.tabIndex = i === focusIndex ? 0 : -1;
      });
    }
    function label() {
      rate.setAttribute("aria-label", value ? "Rated " + value + " out of 5" : "Not yet rated");
    }
    function setValue(n) { value = Math.min(5, Math.max(1, n)); paint(value); roving(); label(); }
    stars.forEach(function (b, i) {
      b.addEventListener("click", function () { setValue(i + 1); });
      b.addEventListener("mouseenter", function () { paint(i + 1); });
      b.addEventListener("focus", function () { paint(i + 1); });
      b.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); setValue((value || 0) + 1); stars[value - 1].focus(); }
        else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); setValue((value || 1) - 1); stars[value - 1].focus(); }
      });
    });
    rate.addEventListener("mouseleave", function () { paint(value); });
    rate.addEventListener("focusout", function () { paint(value); });
    paint(value); roving(); label();
  });
})();

/* ---- responsive pivot nav: its own sticky bar on small screens ---- */
(function () {
  function setupNav() {
    var topbar = document.querySelector(".topbar");
    var nav = document.querySelector(".pivot-nav");
    if (!topbar || !nav) return;
    var mobile = window.matchMedia("(max-width: 640px)").matches;
    var sub = document.querySelector(".subnav");
    if (mobile) {
      if (!sub) {
        sub = document.createElement("div");
        sub.className = "subnav";
        topbar.parentNode.insertBefore(sub, topbar.nextSibling);
      }
      if (nav.parentNode !== sub) sub.appendChild(nav);
    } else if (sub) {
      topbar.insertBefore(nav, topbar.querySelector(".theme-toggle"));
      sub.remove();
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupNav);
  else setupNav();
  window.addEventListener("resize", setupNav);
})();

/* ---- component pages: build "On this page" ToC + scrollspy ---- */
(function () {
  var host = document.getElementById("onthispage");
  if (!host) return;
  var heads = [].slice.call(document.querySelectorAll("main.page .section-head"));
  if (!heads.length) return;
  var links = {};
  heads.forEach(function (h) {
    if (!h.id) h.id = h.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    var a = document.createElement("a");
    a.href = "#" + h.id;
    a.className = "toc-link";
    a.textContent = h.textContent;
    host.appendChild(a);
    links[h.id] = a;
  });
  if (!("IntersectionObserver" in window)) return;
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      Object.keys(links).forEach(function (k) { links[k].classList.remove("active"); });
      if (links[e.target.id]) links[e.target.id].classList.add("active");
    });
  }, { rootMargin: "0px 0px -72% 0px", threshold: 0 });
  heads.forEach(function (h) { obs.observe(h); });
})();

/* ---- component rail: dropdown built from one list ---- */
/* add a component in ONE place and every page's dropdown updates */
var COMPONENTS = [
  ["tiles.html", "Live tiles"],
  ["lists.html", "Lists"],
  ["hub.html", "Hub"],
  ["map.html", "Map"],
  ["buttons.html", "Buttons & toggles"],
  ["checkbox.html", "Checkbox"],
  ["radio.html", "Radio buttons"],
  ["slider.html", "Slider"],
  ["rating.html", "Rating"],
  ["linkbutton.html", "Link button"],
  ["inputs.html", "Text input"],
  ["autosuggest.html", "Autosuggest"],
  ["picker.html", "List picker"],
  ["datetime.html", "Date & time"],
  ["expander.html", "Expander"],
  ["pivot.html", "Pivot"],
  ["panorama.html", "Panorama"],
  ["appbar.html", "App bar"],
  ["status.html", "Status bar"],
  ["menu.html", "Context menu"],
  ["transport.html", "Media controls"],
  ["progress.html", "Progress"],
  ["badge.html", "Badge"],
  ["dialogs.html", "Dialogs & toasts"]
];
(function () {
  var s = document.getElementById("compSelect");
  if (!s) return;
  var cur = (location.pathname.split("/").pop() || "").toLowerCase();
  s.innerHTML = COMPONENTS.map(function (c) {
    var sel = c[0] === cur ? " selected" : "";
    return '<option value="' + c[0] + '"' + sel + '>' + c[1] + "</option>";
  }).join("");
  s.addEventListener("change", function () {
    if (s.value && s.value !== cur) location.href = s.value;
  });
})();

/* ---- expander / accordion (animated height) ---- */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".c-exp-head").forEach(function (h) {
    var body = document.getElementById(h.getAttribute("aria-controls"));
    if (!body) return;
    h.addEventListener("click", function () {
      var open = h.getAttribute("aria-expanded") === "true";
      h.setAttribute("aria-expanded", open ? "false" : "true");
      if (reduce || !body.animate) { body.hidden = open; return; }
      if (open) {
        var from = body.scrollHeight;
        var a = body.animate(
          [{ height: from + "px", opacity: 1 }, { height: "0px", opacity: 0 }],
          { duration: 180, easing: "ease-out" });
        a.onfinish = function () { body.hidden = true; };
      } else {
        body.hidden = false;
        var to = body.scrollHeight;
        body.animate(
          [{ height: "0px", opacity: 0 }, { height: to + "px", opacity: 1 }],
          { duration: 200, easing: "ease-out" });
      }
    });
  });
})();

/* ---- password reveal ---- */
(function () {
  document.querySelectorAll(".c-pass .reveal").forEach(function (btn) {
    var inp = btn.parentNode.querySelector(".c-input");
    if (!inp) return;
    btn.addEventListener("click", function () {
      var show = inp.type === "password";
      inp.type = show ? "text" : "password";
      btn.textContent = show ? "hide" : "show";
    });
  });
})();

/* ---- autosuggest demo ---- */
(function () {
  var inp = document.getElementById("suggInput");
  var list = document.getElementById("suggList");
  if (!inp || !list) return;
  var DATA = ["Seattle", "San Francisco", "San Diego", "Sacramento", "Santa Fe",
    "Austin", "Atlanta", "Boston", "Chicago", "Denver", "Portland", "Phoenix"];
  function render(q) {
    q = q.trim().toLowerCase();
    if (!q) { list.hidden = true; list.innerHTML = ""; return; }
    var m = DATA.filter(function (d) { return d.toLowerCase().indexOf(q) === 0; }).slice(0, 5);
    if (!m.length) { list.hidden = true; return; }
    list.innerHTML = m.map(function (d) { return '<button type="button">' + d + "</button>"; }).join("");
    list.hidden = false;
  }
  inp.addEventListener("input", function () { render(inp.value); });
  list.addEventListener("click", function (e) {
    if (e.target.tagName === "BUTTON") { inp.value = e.target.textContent; list.hidden = true; }
  });
})();

/* ---- media transport: play / pause toggle ---- */
(function () {
  var pb = document.getElementById("playBtn");
  if (!pb) return;
  pb.addEventListener("click", function () {
    var playing = pb.classList.toggle("playing");
    pb.querySelector(".i-play").hidden = playing;
    pb.querySelector(".i-pause").hidden = !playing;
    pb.setAttribute("aria-label", playing ? "Pause" : "Play");
  });
})();

/* ---- context menu / flyout demo ---- */
(function () {
  var btn = document.getElementById("menuBtn");
  var menu = document.getElementById("menu");
  if (!btn || !menu) return;
  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    menu.hidden = !menu.hidden;
  });
  document.addEventListener("click", function () { menu.hidden = true; });
  menu.addEventListener("click", function (e) { e.stopPropagation(); });
})();

/* ---- pivot demo: switch panels on header click ---- */
(function () {
  document.querySelectorAll(".c-pivot[data-panels]").forEach(function (p) {
    var heads = [].slice.call(p.querySelectorAll("button"));
    var panels = [].slice.call(document.querySelectorAll("#" + p.dataset.panels + " .c-pivot-panel"));
    heads.forEach(function (b, i) {
      b.addEventListener("click", function () {
        heads.forEach(function (x) { x.setAttribute("aria-current", "false"); });
        b.setAttribute("aria-current", "true");
        panels.forEach(function (pn, j) { pn.classList.toggle("on", i === j); });
      });
    });
  });
})();

/* ---- toast demo ---- */
(function () {
  var btn = document.getElementById("toastBtn");
  var toast = document.getElementById("toast");
  if (!btn || !toast) return;
  var t;
  btn.addEventListener("click", function () {
    toast.classList.add("show");
    clearTimeout(t);
    t = setTimeout(function () { toast.classList.remove("show"); }, 2200);
  });
})();
