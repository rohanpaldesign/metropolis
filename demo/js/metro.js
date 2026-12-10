/* ============================================================
   Metropolis — Metro interactions
   Faithful reconstructions of the Windows Phone / Windows 8
   motion vocabulary, built to the documented specs.
   ============================================================ */
(() => {
  "use strict";
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = () => document.documentElement.dataset.motion === "off";

  const EASE_OUT   = "cubic-bezier(0.1, 0.9, 0.2, 1)";   // ~ ExponentialEase EaseOut
  const EASE_INOUT = "cubic-bezier(0.4, 0, 0.2, 1)";     // ~ QuadraticEase EaseInOut

  /* ---------- clock ---------- */
  const tickClock = () => {
    const d = new Date();
    const el = $("#clock");
    if (el) el.textContent = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  };
  tickClock(); setInterval(tickClock, 15000);

  /* ============================================================
     TILT ON PRESS
     Press rotates the element toward the contact point via a 3D
     projection; release returns it (~200ms), matching the
     Windows Phone Toolkit tilt effect.
     ============================================================ */
  const TILT_MAX = 10;   // degrees
  function bindTilt(el) {
    el.addEventListener("pointerdown", e => {
      if (reduce()) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width  - 0.5;   // -0.5 .. 0.5
      const py = (e.clientY - r.top)  / r.height - 0.5;
      el.style.transition = `transform ${100}ms ${EASE_OUT}`;
      el.style.transform =
        `perspective(800px) rotateX(${(-py * TILT_MAX).toFixed(2)}deg) ` +
        `rotateY(${(px * TILT_MAX).toFixed(2)}deg) scale(0.985)`;
      const release = () => {
        el.style.transition = `transform 200ms ${EASE_OUT}`;   // ~200ms return
        el.style.transform = "perspective(800px) rotateX(0) rotateY(0) scale(1)";
        window.removeEventListener("pointerup", release);
        window.removeEventListener("pointercancel", release);
      };
      window.addEventListener("pointerup", release);
      window.addEventListener("pointercancel", release);
    });
  }
  const rebindTilt = () => $$("[data-tilt], .w-card, .w-tile, .w-btn, .w-tbtn, .w-li, .w-brand-mark").forEach(el => {
    if (!el.__tilt) { el.__tilt = true; bindTilt(el); }
  });
  rebindTilt();

  /* ============================================================
     TURNSTILE PAGE NAVIGATION
     Children rotate about the left edge in staggered succession:
     out 0 -> 80deg, in -80 -> 0, with a decelerating ease.
     ============================================================ */
  const DUR = 350, STAGGER = 45;
  const turnChildren = page => {
    const scope = $(".start-scroll, .panorama, .pivot, .about-body", page) || page;
    const kids = [...scope.children].filter(n => n.nodeType === 1);
    return kids.length ? kids : [page];
  };

  function turnstileOut(page, back, done) {
    if (reduce()) { done(); return; }
    const kids = turnChildren(page);
    let last = 0;
    kids.forEach((k, i) => {
      k.style.transformOrigin = back ? "right center" : "left center";
      const a = k.animate(
        [{ transform: "rotateY(0deg)", opacity: 1 },
         { transform: `rotateY(${back ? -80 : 80}deg)`, opacity: 0 }],
        { duration: DUR, delay: i * STAGGER, easing: EASE_INOUT, fill: "forwards" });
      last = i * STAGGER + DUR;
    });
    setTimeout(() => { kids.forEach(k => k.getAnimations().forEach(x => x.cancel())); done(); }, last + 20);
  }

  function turnstileIn(page, back) {
    if (reduce()) return;
    const kids = turnChildren(page);
    kids.forEach((k, i) => {
      k.style.transformOrigin = back ? "right center" : "left center";
      k.animate(
        [{ transform: `rotateY(${back ? 80 : -80}deg)`, opacity: 0 },
         { transform: "rotateY(0deg)", opacity: 1 }],
        { duration: DUR, delay: i * STAGGER, easing: EASE_OUT, fill: "backwards" });
    });
  }

  const stack = ["start"];
  let animating = false;
  function go(id, back = false) {
    if (animating) return;
    const cur = $(".page.is-active");
    const next = document.getElementById(id);
    if (!next || next === cur) return;
    animating = true;
    turnstileOut(cur, back, () => {
      cur.classList.remove("is-active"); cur.hidden = true;
      next.hidden = false; next.classList.add("is-active");
      setAppbar(id);
      // reset inline transforms left by tilt
      turnChildren(next).forEach(k => { k.style.transform = ""; });
      turnstileIn(next, back);
      animating = false;
      initPanorama(next);
    });
  }

  $$("[data-nav]").forEach(el => el.addEventListener("click", () => {
    if (!el.__pressedMoved) { stack.push(el.dataset.nav); go(el.dataset.nav, false); }
  }));
  function goBack() {
    if (stack.length > 1) { stack.pop(); go(stack[stack.length - 1], true); }
  }

  function setAppbar(id) {
    const hidden = id === "start";
    const ab = document.querySelector(".appbar");
    if (ab) ab.classList.toggle("is-hidden", hidden);
    const ph = document.getElementById("phone");
    if (ph) ph.classList.toggle("no-appbar", hidden);
  }
  setAppbar(($(".page.is-active") || {}).id);

  /* ============================================================
     DEVICE FRAME: mobile (WP7) / web selector + hardware keys
     ============================================================ */
  const device = document.getElementById("device");
  const DEV_WF = { htc: 0.71922, lumia: 0.81060 };   // screen-width fraction per shell
  function fitWp7() {
    const phone = document.getElementById("phone");
    if (!phone || !device) return;
    if (!device.classList.contains("m-mobile")) { phone.style.transform = ""; return; }
    const dev = device.classList.contains("d-lumia") ? "lumia" : "htc";
    phone.style.transform = "scale(" + (device.clientWidth * DEV_WF[dev] / 360) + ")";
  }
  function bootWeb() {   // shell appears first, then the site loads in
    device.classList.remove("web-booted");
    const show = () => setTimeout(() => device.classList.add("web-booted"), 450);
    const img = new Image();
    img.addEventListener("load", show);
    img.addEventListener("error", show);
    img.src = "img/web-shell.png";
    if (img.complete) show();
  }
  $$(".mode-tab").forEach(tab => tab.addEventListener("click", () => {
    $$(".mode-tab").forEach(t => { const on = t === tab; t.classList.toggle("is-active", on); t.setAttribute("aria-selected", String(on)); });
    const mobile = tab.dataset.mode === "mobile";
    device.classList.toggle("m-mobile", mobile);
    device.classList.toggle("m-web", !mobile);
    fitWp7();
    const dsM = document.getElementById("deviceSelect"), dsW = document.getElementById("deviceSelectWeb");
    if (dsM) dsM.hidden = !mobile;    // phones for mobile; Surface Studio for web (fixed, one device)
    if (dsW) dsW.hidden = mobile;
    if (mobile) device.classList.remove("web-booted"); else bootWeb();
  }));
  $$("#deviceSelect .seg-opt").forEach(tab => tab.addEventListener("click", () => {
    $$("#deviceSelect .seg-opt").forEach(t => { const on = t === tab; t.classList.toggle("is-active", on); t.setAttribute("aria-selected", String(on)); });
    const lumia = tab.dataset.dev === "lumia";
    device.classList.toggle("d-lumia", lumia);
    device.classList.toggle("d-htc", !lumia);
    fitWp7();
  }));
  fitWp7();
  window.addEventListener("resize", fitWp7);

  const wp7Back = $(".wp7-key.back");
  if (wp7Back) { bindTilt(wp7Back); wp7Back.addEventListener("click", goBack); }
  const wp7Start = $(".wp7-key.start");
  if (wp7Start) { bindTilt(wp7Start); wp7Start.addEventListener("click", () => {
    if ($(".page.is-active").id !== "start") { stack.splice(0, stack.length, "start"); go("start", true); }
  }); }
  const wp7Search = $(".wp7-key.search");
  if (wp7Search) bindTilt(wp7Search);

  /* ============================================================
     LIVE TILE FLIP
     Flip tiles rotate front/back on a slow, staggered cadence.
     ============================================================ */
  $$(".tile.flip").forEach((t, i) => {
    setInterval(() => { if (!reduce() && t.closest(".page").classList.contains("is-active")) t.classList.toggle("flipped"); },
      5200 + i * 1700);
  });

  /* ============================================================
     PANORAMA — horizontal drag with background parallax
     The background pans at ~0.3x the content, the title at ~0.5x.
     ============================================================ */
  function initPanorama(page) {
    const pano = $("[data-panorama]", page);
    if (!pano || pano.__init) return; pano.__init = true;
    const track = $("[data-pano-track]", pano);
    const bg = $("[data-pano-bg]", pano);
    const title = $(".pano-title", pano);
    let x = 0, startX = 0, base = 0, dragging = false, max = 0;
    const measure = () => { max = Math.max(0, track.scrollWidth - pano.clientWidth + 40); };
    const apply = () => {
      track.style.transform = `translateX(${-x}px)`;
      if (bg) bg.style.transform = `translateX(${-x * 0.30}px)`;
      if (title) title.style.transform = `translateX(${-x * 0.50}px)`;
    };
    measure(); apply();
    pano.addEventListener("pointerdown", e => { dragging = true; startX = e.clientX; base = x; track.style.transition = "none"; pano.setPointerCapture(e.pointerId); });
    pano.addEventListener("pointermove", e => {
      if (!dragging) return;
      x = Math.min(max, Math.max(0, base - (e.clientX - startX)));
      apply();
    });
    const end = () => { if (!dragging) return; dragging = false; track.style.transition = `transform ${DUR}ms ${EASE_OUT}`; };
    pano.addEventListener("pointerup", end);
    pano.addEventListener("pointercancel", end);
  }

  /* ============================================================
     PIVOT — tab headers + swipe between panels
     ============================================================ */
  (() => {
    const pivot = $("[data-pivot]"); if (!pivot) return;
    const track = $("[data-pivot-track]", pivot);
    const heads = $$(".pivot-head", pivot);
    let i = 0;
    const set = n => {
      i = Math.min(heads.length - 1, Math.max(0, n));
      track.style.transform = `translateX(${-i * 100}%)`;
      heads.forEach((h, k) => h.classList.toggle("is-active", k === i));
    };
    heads.forEach(h => h.addEventListener("click", () => set(+h.dataset.i)));
    let sx = 0, active = false;
    pivot.addEventListener("pointerdown", e => { sx = e.clientX; active = true; });
    pivot.addEventListener("pointerup", e => {
      if (!active) return; active = false;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 40) set(i + (dx < 0 ? 1 : -1));
    });
    set(0);
  })();

  /* ============================================================
     CONTROLS — accent + theme + motion
     ============================================================ */
  const ACCENTS = [
    ["cyan","#1ba1e2"],["cobalt","#0050ef"],["lime","#a4c400"],["emerald","#008a00"],
    ["magenta","#d80073"],["red","#e51400"],["orange","#fa6800"],["violet","#aa00ff"],
    ["indigo","#6a00ff"],["teal","#00aba9"]
  ];
  const sw = $("#swatches");
  ACCENTS.forEach(([name, hex], k) => {
    const b = document.createElement("button");
    b.className = "swatch"; b.style.background = hex; b.title = name;
    b.setAttribute("aria-pressed", k === 0 ? "true" : "false");
    b.addEventListener("click", () => {
      document.documentElement.style.setProperty("--accent", hex);
      $$(".swatch").forEach(s => s.setAttribute("aria-pressed", "false"));
      b.setAttribute("aria-pressed", "true");
    });
    sw.appendChild(b);
  });
  function initSeg(id, attr, apply) {
    const seg = document.getElementById(id);
    if (!seg) return;
    const opts = seg.querySelectorAll(".seg-opt");
    opts.forEach(opt => opt.addEventListener("click", () => {
      opts.forEach(o => { const on = o === opt; o.classList.toggle("is-active", on); o.setAttribute("aria-selected", String(on)); });
      apply(opt.dataset[attr]);
    }));
  }
  initSeg("themeSeg", "theme", v => { if (device) device.dataset.theme = v; });
  initSeg("motionSeg", "motion", v => { document.documentElement.dataset.motion = v; });

  /* ---------- in-situ controls: toggles, checkboxes, play ---------- */
  $$("[data-toggle]").forEach(t => t.addEventListener("click", () => {
    const on = t.classList.toggle("on");
    const st = t.querySelector(".st"); if (st) st.textContent = on ? "on" : "off";
  }));
  $$("[data-check]").forEach(c => c.addEventListener("click", e => { e.preventDefault(); c.classList.toggle("on"); }));
  const npPlay = $("#npPlay");
  if (npPlay) npPlay.addEventListener("click", () => {
    const playing = npPlay.classList.toggle("playing");
    npPlay.querySelector(".i-play").hidden = playing;
    npPlay.querySelector(".i-pause").hidden = !playing;
    npPlay.setAttribute("aria-label", playing ? "pause" : "play");
  });

  /* ============================================================
     BOOT
     The screen stays dark until the device shell image has loaded,
     so the content never flashes outside the frame. Once the shell
     is ready the Start tiles cascade in, the way a Windows Phone
     app's tiles turnstiled on launch.
     ============================================================ */
  function bootEntrance() {
    const start = document.getElementById("start");
    if (!start || reduce()) return;
    const head = start.querySelector(".page-head");
    if (head) head.animate(
      [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
      { duration: 280, easing: EASE_OUT, fill: "backwards" });
    const tiles = $$(".tilegrid > .tile", start);
    tiles.forEach((t, i) => {
      t.style.transformOrigin = "left center";
      const a = t.animate(
        [{ transform: "rotateY(-78deg)", opacity: 0 }, { transform: "rotateY(0deg)", opacity: 1 }],
        { duration: 360, delay: 110 + i * 55, easing: EASE_OUT, fill: "backwards" });
      if (i === tiles.length - 1) a.addEventListener("finish", () => tiles.forEach(x => { x.style.transformOrigin = ""; }));
    });
  }
  function boot() {
    if (!device) return;
    fitWp7();
    let done = false;
    const reveal = () => {
      if (done) return; done = true;
      device.classList.add("booted");
      bootEntrance();
    };
    const shell = device.classList.contains("d-lumia") ? "img/lumia-1020.png" : "img/wp7-shell.png";
    const img = new Image();
    img.src = shell;
    // reveal only once the shell is decoded and paint-ready, so the inner
    // content can never flash in before the device frame is on screen.
    if (img.decode) img.decode().then(reveal, reveal);
    img.addEventListener("load", reveal);
    img.addEventListener("error", reveal);
    if (img.complete) reveal();          // already cached (e.g. preloaded in <head>)
    setTimeout(reveal, 2500);            // safety: never leave the screen dark
  }
  boot();
})();

/* ===========================================================
   Metropolis Music — web demo site behaviour
   =========================================================== */
(function initWebsite() {
  const site = document.getElementById("website");
  if (!site) return;
  const q = (s) => site.querySelector(s);
  const qa = (s) => [...site.querySelectorAll(s)];

  const pages = qa(".w-page"), tabs = qa(".w-tab");
  function go(name) {
    tabs.forEach(t => { const on = t.dataset.wnav === name; t.classList.toggle("is-active", on); t.setAttribute("aria-selected", String(on)); });
    pages.forEach(p => p.classList.toggle("is-active", p.dataset.wpage === name));
  }
  tabs.forEach(t => t.addEventListener("click", () => go(t.dataset.wnav)));

  qa(".w-pivot-tab").forEach(t => t.addEventListener("click", () => {
    qa(".w-pivot-tab").forEach(x => { const on = x === t; x.classList.toggle("is-active", on); x.setAttribute("aria-selected", String(on)); });
  }));

  const albums = [
    { t: "neon districts", a: "the midnight line · 2026", art: "a1", tr: ["overture|3:12", "neon districts|4:05", "last train|3:48", "paper skies|2:59", "the midnight line|5:21", "afterglow|4:14"] },
    { t: "glass harbour", a: "mono lake · 2025", art: "a3", tr: ["tideline|3:30", "glass harbour|4:12", "drift|2:50", "harbour lights|5:02", "low tide|3:41"] },
    { t: "north by north", a: "atlas & co · 2026", art: "a6", tr: ["compass|2:40", "north by north|4:22", "iron road|3:58", "high plains|4:10", "due north|3:19"] },
    { t: "paper planes", a: "the vale · 2024", art: "a4", tr: ["takeoff|2:22", "paper planes|3:44", "updraft|3:01", "the vale|4:33"] },
    { t: "signal fire", a: "halcyon · 2026", art: "a7", tr: ["spark|2:10", "signal fire|4:01", "ember|3:36", "beacon|4:48"] },
    { t: "after hours", a: "kite society · 2025", art: "a2", tr: ["midnight|3:05", "after hours|4:18", "neon rain|3:52", "closing time|5:10"] },
  ];
  const dTitle = q("#dTitle"), dArtist = q("#dArtist"), dTracks = q("#dTracks"), dArt = q(".w-detail-art");
  qa(".w-li[data-album]").forEach(li => li.addEventListener("click", () => {
    qa(".w-li[data-album]").forEach(x => x.classList.remove("is-sel"));
    li.classList.add("is-sel");
    const al = albums[+li.dataset.album];
    dTitle.textContent = al.t; dArtist.textContent = al.a;
    dArt.className = "art " + al.art + " w-detail-art";
    dTracks.innerHTML = al.tr.map((s, i) => { const p = s.split("|"); return '<li><span class="n">' + (i + 1) + '</span><span class="t">' + p[0] + '</span><span class="d">' + p[1] + '</span></li>'; }).join("");
  }));

  qa("[data-wtoggle]").forEach(t => t.addEventListener("click", () => { t.classList.toggle("on"); t.querySelector(".st").textContent = t.classList.contains("on") ? "on" : "off"; }));
  qa("[data-wcheck]").forEach(c => c.addEventListener("click", e => { e.preventDefault(); c.classList.toggle("on"); }));
  qa(".w-radios").forEach(g => [...g.querySelectorAll("[data-wradio]")].forEach(r => r.addEventListener("click", () => { [...g.querySelectorAll("[data-wradio]")].forEach(x => x.classList.remove("on")); r.classList.add("on"); })));

  qa("[data-play]").forEach(b => b.addEventListener("click", () => go("playing")));

  const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24"><path d="M8 5h3v14H8zM14 5h3v14h-3z"/></svg>';
  qa("#wPlay, #wPlay2").forEach(b => b.addEventListener("click", () => {
    const playing = b.getAttribute("aria-label") === "pause";
    b.setAttribute("aria-label", playing ? "play" : "pause");
    b.innerHTML = playing ? PLAY : PAUSE;
  }));

  const dlg = q("#wDialog");
  if (dlg) {
    q("#wSignout").addEventListener("click", () => { dlg.hidden = false; });
    q("#wDlgCancel").addEventListener("click", () => { dlg.hidden = true; });
    q("#wDlgOk").addEventListener("click", () => { dlg.hidden = true; go("home"); });
  }

  // interactive scrubber + progress bars (click and drag)
  function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function wireBar(el, onPct) {
    if (!el) return;
    el.style.cursor = "pointer";
    const set = (clientX) => { const r = el.getBoundingClientRect(); let p = (clientX - r.left) / r.width; p = Math.max(0, Math.min(1, p)); onPct(p); };
    let down = false;
    el.addEventListener("pointerdown", e => { down = true; try { el.setPointerCapture(e.pointerId); } catch (_) {} set(e.clientX); });
    el.addEventListener("pointermove", e => { if (down) set(e.clientX); });
    window.addEventListener("pointerup", () => { down = false; });
    el.addEventListener("click", e => set(e.clientX));   // fallback for environments that don't emit pointer events
  }
  const sFill = q(".w-scrub-fill"), sKnob = q(".w-scrub-knob"), times = qa(".w-times span"), TOTAL = 245; // 4:05
  wireBar(q(".w-scrub"), p => {
    if (sFill) sFill.style.width = (p * 100) + "%";
    if (sKnob) sKnob.style.left = (p * 100) + "%";
    if (times[0]) times[0].textContent = fmt(p * TOTAL);
  });
  const pFill = q(".w-player-bar span");
  wireBar(q(".w-player-bar"), p => { if (pFill) pFill.style.width = (p * 100) + "%"; });
})();
