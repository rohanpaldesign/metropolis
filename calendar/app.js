/* Metropolis Calendar — app logic.
   Views: week (default) · day · month · agenda. Keyboard-first with a command
   menu (Cron-inspired), Metro skin. Data persists in localStorage. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var HOURH = 46, DAYMS = 864e5;
  var DOW = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  var MON = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

  /* ---------- date helpers ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function startOfDay(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function addMonths(d, n) { var x = new Date(d); x.setMonth(x.getMonth() + n); return x; }
  function startOfWeek(d) { var x = startOfDay(d); return addDays(x, -x.getDay()); }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function isToday(d) { return sameDay(d, new Date()); }
  function weekNo(d) { var o = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); o.setUTCDate(o.getUTCDate() + 4 - (o.getUTCDay() || 7)); var ys = new Date(Date.UTC(o.getUTCFullYear(), 0, 1)); return Math.ceil(((o - ys) / DAYMS + 1) / 7); }
  function ft(ms) { var d = new Date(ms), h = d.getHours(), m = d.getMinutes(), ap = h < 12 ? "am" : "pm", hh = h % 12 || 12; return hh + (m ? ":" + pad(m) : "") + ap; }
  function minsOfDay(ms) { var d = new Date(ms); return d.getHours() * 60 + d.getMinutes(); }
  function mk(d, h, mi) { var x = new Date(d); x.setHours(h, mi || 0, 0, 0); return x.getTime(); }

  /* ---------- state ---------- */
  var S = {
    view: "week", cursor: startOfDay(new Date()), mini: startOfDay(new Date()),
    cals: [], events: [], sel: null
  };
  var EK = "mcal.events.v2", CK = "mcal.cals.v2";
  function save() { try { localStorage.setItem(EK, JSON.stringify(S.events)); localStorage.setItem(CK, JSON.stringify(S.cals)); } catch (e) {} }
  function load() {
    try { S.events = JSON.parse(localStorage.getItem(EK)) || null; S.cals = JSON.parse(localStorage.getItem(CK)) || null; } catch (e) {}
    if (!S.cals) S.cals = [
      { id: "personal", name: "Personal", color: "#0050ef", on: true },
      { id: "work", name: "Work", color: "#008a00", on: true },
      { id: "social", name: "Social", color: "#d80073", on: true }
    ];
    if (!S.events) S.events = seed();
  }
  function seed() {
    var t = startOfDay(new Date()), ev = [], id = 1;
    function e(dayOff, sh, sm, eh, em, title, cal, loc, allDay) {
      var d = addDays(t, dayOff);
      ev.push({ id: "s" + (id++), title: title, cal: cal, loc: loc || "",
        start: allDay ? startOfDay(d).getTime() : mk(d, sh, sm), end: allDay ? mk(d, 23, 59) : mk(d, eh, em),
        allDay: !!allDay, notes: "", rem: 10 });
    }
    e(0, 9, 0, 9, 30, "Standup", "work", "Zoom");
    e(0, 12, 30, 13, 30, "Lunch with Sam", "personal", "Cafe Vita");
    e(0, 15, 0, 16, 0, "Design review", "work", "Room 4");
    e(1, 7, 0, 8, 0, "Morning run", "personal", "Burke-Gilman");
    e(1, 11, 0, 12, 0, "1:1 with Alex", "work");
    e(2, 0, 0, 0, 0, "Priya's birthday", "social", "", true);
    e(2, 18, 30, 20, 0, "Dinner party", "social", "Home");
    e(3, 10, 0, 11, 30, "Sprint planning", "work", "Room 2");
    e(4, 14, 0, 15, 0, "Dentist", "personal", "5th Ave Dental");
    e(-1, 16, 0, 17, 0, "Gym", "personal");
    return ev;
  }
  function calOf(id) { for (var i = 0; i < S.cals.length; i++) if (S.cals[i].id === id) return S.cals[i]; return S.cals[0]; }
  function visEvents() { var on = {}; S.cals.forEach(function (c) { on[c.id] = c.on; }); return S.events.filter(function (e) { return on[e.cal]; }); }
  function evHidden(id) { return calOf(id).on ? "" : " ev-hidden"; }

  /* ---------- DOM refs ---------- */
  var main = $("#main");

  /* ---------- render dispatch ---------- */
  function render() {
    document.querySelectorAll("#views button").forEach(function (b) { b.setAttribute("aria-current", b.dataset.view === S.view ? "true" : "false"); });
    setTitle();
    if (S.view === "month") renderMonth();
    else if (S.view === "agenda") renderAgenda();
    else renderTime(S.view === "day" ? 1 : 7);
    renderMini(); renderWhatsNext(); renderCals();
  }
  function setTitle() {
    var d = S.cursor, now = new Date(), cap = "calendar", t = "";
    if (S.view === "week") {
      var ws = startOfWeek(d), we = addDays(ws, 6);
      t = (ws.getMonth() === we.getMonth() ? MON[ws.getMonth()] + " " + ws.getFullYear()
        : MON[ws.getMonth()] + " – " + MON[we.getMonth()] + " " + we.getFullYear()) + " · w" + weekNo(d);
      if (now >= ws && now < addDays(we, 1)) cap = "this week";
    } else if (S.view === "day") {
      t = DOW[d.getDay()] + ", " + MON[d.getMonth()] + " " + d.getDate();
      cap = isToday(d) ? "today" : "day";
    } else if (S.view === "month") {
      t = MON[d.getMonth()] + " " + d.getFullYear();
      if (now.getMonth() === d.getMonth() && now.getFullYear() === d.getFullYear()) cap = "this month";
    } else { cap = "agenda"; t = "upcoming"; }
    document.getElementById("calCap").textContent = cap;
    document.getElementById("calTitle").textContent = t;
  }

  /* ---------- simple overlap layout ---------- */
  function layout(evs) {
    evs.sort(function (a, b) { return a.start - b.start || b.end - a.end; });
    var clusters = [], cur = [], end = -1;
    evs.forEach(function (e) { if (cur.length && e.start >= end) { clusters.push(cur); cur = []; end = -1; } cur.push(e); end = Math.max(end, e.end); });
    if (cur.length) clusters.push(cur);
    clusters.forEach(function (cl) {
      var lanes = [];
      cl.forEach(function (e) {
        var i = 0; for (; i < lanes.length; i++) if (lanes[i] <= e.start) break;
        lanes[i] = e.end; e._lane = i;
      });
      cl.forEach(function (e) { e._lanes = lanes.length; });
    });
  }

  /* ---------- WEEK / DAY ---------- */
  function renderTime(cols) {
    var base = cols === 1 ? S.cursor : startOfWeek(S.cursor);
    var days = []; for (var i = 0; i < cols; i++) days.push(addDays(base, i));
    var evAll = S.events;
    var html = '<div class="tg" style="--cols:' + cols + '">';
    // head
    html += '<div class="tg-head"><div class="tg-corner"></div>';
    days.forEach(function (d) { html += '<div class="tg-dh' + (isToday(d) ? " today" : "") + '" data-d="' + ymd(d) + '"><div class="dow">' + DOW[d.getDay()] + '</div><div class="dnum">' + d.getDate() + '</div></div>'; });
    html += '</div>';
    // all-day row
    html += '<div class="tg-allday"><div class="tg-corner2">all-day</div>';
    days.forEach(function (d) {
      var ads = evAll.filter(function (e) { return e.allDay && sameDay(new Date(e.start), d); });
      html += '<div class="tg-ad" data-d="' + ymd(d) + '">';
      ads.forEach(function (e) { html += chip(e, "tg-ev", "position:static"); });
      html += '</div>';
    });
    html += '</div>';
    // body
    html += '<div class="tg-body"><div class="tg-hours">';
    for (var h = 0; h < 24; h++) html += '<div class="tg-hr"><span>' + (h === 0 ? "" : (h % 12 || 12) + (h < 12 ? "am" : "pm")) + '</span></div>';
    html += '</div><div class="tg-cols">';
    days.forEach(function (d) {
      var de = evAll.filter(function (e) { return !e.allDay && new Date(e.start) < addDays(d, 1) && new Date(e.end) > d && sameDay(new Date(e.start), d); });
      layout(de);
      html += '<div class="tg-col' + (isToday(d) ? " today" : "") + '" data-d="' + ymd(d) + '">';
      de.forEach(function (e) {
        var top = minsOfDay(e.start) / 60 * HOURH, hgt = Math.max(16, (e.end - e.start) / 36e5 * HOURH - 1);
        var w = 100 / e._lanes, left = e._lane * w;
        html += chip(e, "tg-ev", "top:" + top + "px;height:" + hgt + "px;left:" + left + "%;width:calc(" + w + "% - 3px)");
      });
      if (isToday(d)) { var nowTop = minsOfDay(Date.now()) / 60 * HOURH; html += '<div class="tg-now" style="top:' + nowTop + 'px"></div>'; }
      html += '</div>';
    });
    html += '</div></div></div>';
    main.innerHTML = html;
    var body = $(".tg-body", main); if (body) body.scrollTop = 7 * HOURH - 8;
  }
  function chip(e, cls, style) {
    var c = calOf(e.cal).color;
    return '<div class="' + cls + evHidden(e.cal) + '" data-ev="' + e.id + '" data-cal="' + e.cal + '" style="--c:' + c + ';' + style + '"><span class="t">' + esc(e.title) + '</span>' +
      (e.allDay ? "" : '<span class="w">' + ft(e.start) + '</span>') + '</div>';
  }

  /* ---------- MONTH ---------- */
  function renderMonth() {
    var first = new Date(S.cursor.getFullYear(), S.cursor.getMonth(), 1);
    var gs = startOfWeek(first), evAll = S.events;
    var html = '<div class="mg"><div class="mg-head">';
    for (var i = 0; i < 7; i++) html += '<span>' + DOW[i] + '</span>';
    html += '</div><div class="mg-weeks">';
    for (var w = 0; w < 6; w++) {
      html += '<div class="mg-wk">';
      for (var dd = 0; dd < 7; dd++) {
        var day = addDays(gs, w * 7 + dd), other = day.getMonth() !== S.cursor.getMonth();
        var des = evAll.filter(function (e) { return new Date(e.start) < addDays(day, 1) && new Date(e.end) >= day && (sameDay(new Date(e.start), day) || e.allDay && sameDay(new Date(e.start), day)); });
        des.sort(function (a, b) { return (b.allDay - a.allDay) || a.start - b.start; });
        html += '<div class="mg-cell' + (other ? " other" : "") + (isToday(day) ? " today" : "") + '" data-d="' + ymd(day) + '"><span class="mg-dnum">' + day.getDate() + '</span>';
        des.slice(0, 3).forEach(function (e) {
          html += '<span class="mg-chip' + evHidden(e.cal) + '" data-ev="' + e.id + '" data-cal="' + e.cal + '" style="--c:' + calOf(e.cal).color + '">' + (e.allDay ? "" : ft(e.start) + " ") + esc(e.title) + '</span>';
        });
        if (des.length > 3) html += '<span class="mg-more" data-d="' + ymd(day) + '">+' + (des.length - 3) + ' more</span>';
        html += '</div>';
      }
      html += '</div>';
    }
    html += '</div></div>';
    main.innerHTML = html;
  }

  /* ---------- AGENDA ---------- */
  function renderAgenda() {
    var from = startOfDay(S.cursor), evAll = S.events.filter(function (e) { return e.end >= from.getTime(); });
    evAll.sort(function (a, b) { return a.start - b.start; });
    var byDay = {}, order = [];
    evAll.forEach(function (e) { var k = ymd(new Date(e.start)); if (!byDay[k]) { byDay[k] = []; order.push(k); } byDay[k].push(e); });
    order = order.slice(0, 40);
    var html = '<div class="ag"><div class="ag-wrap">';
    if (!order.length) html += '<p class="ag-empty">Nothing coming up. Press <kbd>n</kbd> to add an event.</p>';
    order.forEach(function (k) {
      var d = new Date(k + "T00:00"), td = isToday(d);
      html += '<div class="ag-day"><div class="ag-dlabel' + (td ? " today" : "") + '"><div class="d1">' + d.getDate() + '</div><div class="d2">' + DOW[d.getDay()] + " · " + MON[d.getMonth()].slice(0, 3) + '</div></div><div class="ag-list">';
      byDay[k].forEach(function (e) {
        html += '<div class="ag-ev' + evHidden(e.cal) + '" data-ev="' + e.id + '" data-cal="' + e.cal + '"><span class="dot" style="--c:' + calOf(e.cal).color + '"></span>' +
          '<span class="when">' + (e.allDay ? "all day" : ft(e.start) + " – " + ft(e.end)) + '</span>' +
          '<span><span class="ttl">' + esc(e.title) + '</span>' + (e.loc ? ' <span class="loc">· ' + esc(e.loc) + '</span>' : "") + '</span></div>';
      });
      html += '</div></div>';
    });
    html += '</div></div>';
    main.innerHTML = html;
  }

  /* ---------- mini month ---------- */
  function renderMini() {
    var m = S.mini, first = new Date(m.getFullYear(), m.getMonth(), 1), gs = startOfWeek(first);
    var lo, hi;
    if (S.view === "month") { lo = startOfWeek(new Date(S.cursor.getFullYear(), S.cursor.getMonth(), 1)).getTime(); hi = addDays(new Date(lo), 41).getTime(); }
    else if (S.view === "day") { lo = hi = startOfDay(S.cursor).getTime(); }
    else { lo = startOfWeek(S.cursor).getTime(); hi = addDays(new Date(lo), 6).getTime(); }
    var days = {}; visEvents().forEach(function (e) { days[ymd(new Date(e.start))] = 1; });
    var html = '<div class="mini-top"><span class="mini-title">' + MON[m.getMonth()] + " " + m.getFullYear() + '</span><span class="mini-nav"><button data-mini="-1" aria-label="Previous month">&lsaquo;</button><button data-mini="1" aria-label="Next month">&rsaquo;</button></span></div><div class="mini-grid">';
    for (var i = 0; i < 7; i++) html += '<span>' + DOW[i][0] + '</span>';
    for (var k = 0; k < 42; k++) {
      var day = addDays(gs, k), t = startOfDay(day).getTime();
      var cls = "";
      if (day.getMonth() !== m.getMonth()) cls += " other";
      if (t >= lo && t <= hi) cls += " inrange";
      if (isToday(day)) cls += " today";
      if (days[ymd(day)]) cls += " has";
      html += '<button class="' + cls.trim() + '" data-go="' + ymd(day) + '">' + day.getDate() + '</button>';
    }
    html += '</div>';
    $("#mini").innerHTML = html;
  }

  /* ---------- what's next ---------- */
  function renderWhatsNext() {
    var now = Date.now(), up = visEvents().filter(function (e) { return e.end >= now; }).sort(function (a, b) { return a.start - b.start; });
    var host = $("#wnext");
    if (!up.length) { host.innerHTML = '<p class="wn-none">Nothing upcoming.</p>'; return; }
    var e = up[0], c = calOf(e.cal).color, when = e.allDay ? "all day" : (sameDay(new Date(e.start), new Date()) ? ft(e.start) : (DOW[new Date(e.start).getDay()] + " " + ft(e.start)));
    host.innerHTML = '<a class="wn" href="#" data-ev="' + e.id + '" style="--evc:' + c + '"><span class="wn-when">' + when + '</span><span class="wn-title">' + esc(e.title) + '</span>' + (e.loc ? '<span class="wn-sub">' + esc(e.loc) + '</span>' : "") + '</a>';
  }

  /* ---------- calendars list ---------- */
  function renderCals() {
    var html = "";
    S.cals.forEach(function (c) { html += '<div class="calrow' + (c.on ? "" : " off") + '" data-cal="' + c.id + '" style="--c:' + c.color + '"><span class="sw"></span><span class="nm">' + esc(c.name) + '</span></div>'; });
    $("#calList").innerHTML = html;
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- dialog ---------- */
  var dlg = { scrim: $("#dlgScrim"), el: $("#dlg"), editing: null };
  function fillCalSelect(sel) { var s = $("#fCal"); s.innerHTML = S.cals.map(function (c) { return '<option value="' + c.id + '"' + (c.id === sel ? " selected" : "") + '>' + esc(c.name) + '</option>'; }).join(""); updateCalDot(); }
  function updateCalDot() { $("#dlgCalDot").style.background = calOf($("#fCal").value).color; }
  function setAllday(on) { var t = $("#fAllday"); t.classList.toggle("on", on); t.setAttribute("aria-checked", on ? "true" : "false"); $(".state", t).textContent = on ? "on" : "off"; dlg.el.classList.toggle("allday", on); }
  function openNew(startMs, allDay) {
    dlg.editing = null; $("#dlgH").textContent = "New event"; $("#fDelete").hidden = true;
    var s = startMs || mk(new Date(), new Date().getHours() + 1, 0), e = s + 36e5;
    $("#fTitle").value = ""; $("#fLoc").value = ""; $("#fNotes").value = ""; $("#fRem").value = "10";
    setAllday(!!allDay);
    $("#fSd").value = ymd(new Date(s)); $("#fEd").value = ymd(new Date(e));
    $("#fSt").value = tval(s); $("#fEt").value = tval(e);
    fillCalSelect(S.cals[0].id);
    open(dlg.scrim); setTimeout(function () { $("#fTitle").focus(); }, 30);
  }
  function openEdit(ev) {
    dlg.editing = ev.id; $("#dlgH").textContent = "Edit event"; $("#fDelete").hidden = false;
    $("#fTitle").value = ev.title; $("#fLoc").value = ev.loc || ""; $("#fNotes").value = ev.notes || ""; $("#fRem").value = String(ev.rem);
    setAllday(ev.allDay);
    $("#fSd").value = ymd(new Date(ev.start)); $("#fEd").value = ymd(new Date(ev.end));
    $("#fSt").value = tval(ev.start); $("#fEt").value = tval(ev.end);
    fillCalSelect(ev.cal);
    open(dlg.scrim); setTimeout(function () { $("#fTitle").focus(); }, 30);
  }
  function tval(ms) { var d = new Date(ms); return pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function saveDlg(e) {
    e.preventDefault();
    var allDay = $("#fAllday").classList.contains("on");
    var sd = $("#fSd").value, ed = $("#fEd").value || sd;
    var st = allDay ? "00:00" : ($("#fSt").value || "09:00"), et = allDay ? "23:59" : ($("#fEt").value || "10:00");
    var start = new Date(sd + "T" + st).getTime(), end = new Date(ed + "T" + et).getTime();
    if (end <= start) end = start + 36e5;
    var obj = { id: dlg.editing || "e" + Date.now(), title: $("#fTitle").value.trim() || "(no title)", cal: $("#fCal").value,
      start: start, end: end, allDay: allDay, loc: $("#fLoc").value.trim(), notes: $("#fNotes").value.trim(), rem: parseInt($("#fRem").value, 10) };
    if (dlg.editing) { for (var i = 0; i < S.events.length; i++) if (S.events[i].id === dlg.editing) S.events[i] = obj; }
    else S.events.push(obj);
    save(); close(dlg.scrim); render(); toast(dlg.editing ? "Event updated" : "Event added");
  }
  function delDlg() { if (!dlg.editing) return; S.events = S.events.filter(function (e) { return e.id !== dlg.editing; }); save(); close(dlg.scrim); render(); toast("Event deleted"); }

  /* ---------- toasts ---------- */
  function toast(msg) { var t = document.createElement("div"); t.className = "c-toast"; t.textContent = msg; $("#toasts").appendChild(t); setTimeout(function () { t.style.opacity = "0"; setTimeout(function () { t.remove(); }, 300); }, 2600); }

  /* ---------- scrim open/close ---------- */
  function open(s) { s.hidden = false; }
  function close(s) { s.hidden = true; }
  function anyOpen() { return !$("#dlgScrim").hidden || !$("#cmdScrim").hidden || !$("#helpScrim").hidden; }
  function closeAll() { ["#dlgScrim", "#cmdScrim", "#helpScrim"].forEach(function (id) { $(id).hidden = true; }); }

  /* ---------- navigation ---------- */
  function go(view) { S.view = view; render(); }
  function today() { S.cursor = startOfDay(new Date()); S.mini = startOfDay(new Date()); render(); }
  function step(dir) {
    if (S.view === "month") S.cursor = addMonths(S.cursor, dir);
    else if (S.view === "day") S.cursor = addDays(S.cursor, dir);
    else if (S.view === "agenda") S.cursor = addDays(S.cursor, dir * 7);
    else S.cursor = addDays(S.cursor, dir * 7);
    S.mini = startOfDay(S.cursor); render();
  }
  function toggleRail() { var col = $("#rail").classList.toggle("collapsed"); $("#btnRail").setAttribute("aria-expanded", col ? "false" : "true"); try { localStorage.setItem("mcal.rail", col ? "1" : "0"); } catch (e) {} }

  /* ---------- command menu ---------- */
  var CMDS = [
    { t: "New event", k: "N", run: function () { close($("#cmdScrim")); openNew(); } },
    { t: "Go to today", k: "T", run: function () { close($("#cmdScrim")); today(); } },
    { t: "Week view", k: "W", run: function () { close($("#cmdScrim")); go("week"); } },
    { t: "Day view", k: "D", run: function () { close($("#cmdScrim")); go("day"); } },
    { t: "Month view", k: "M", run: function () { close($("#cmdScrim")); go("month"); } },
    { t: "Agenda view", k: "A", run: function () { close($("#cmdScrim")); go("agenda"); } },
    { t: "Toggle sidebar", k: "~", run: function () { close($("#cmdScrim")); toggleRail(); } },
    { t: "Toggle theme", k: "", run: function () { close($("#cmdScrim")); $(".theme-toggle").click(); } },
    { t: "Keyboard shortcuts", k: "?", run: function () { close($("#cmdScrim")); openHelp(); } }
  ];
  var cmdSel = 0, cmdItems = [];
  function openCmd() { closeAll(); open($("#cmdScrim")); $("#cmdInput").value = ""; buildCmd(""); setTimeout(function () { $("#cmdInput").focus(); }, 30); }
  function buildCmd(q) {
    var ql = q.toLowerCase().trim(), list = [];
    var parsed = q.trim() ? parseNL(q) : null;
    if (parsed && parsed.looksEvent) list.push({ create: parsed, label: 'Create &ldquo;<b>' + esc(parsed.title) + '</b>&rdquo; · ' + parsed.when });
    CMDS.forEach(function (c) { if (!ql || c.t.toLowerCase().indexOf(ql) >= 0) list.push({ cmd: c }); });
    cmdItems = list; cmdSel = 0;
    $("#cmdList").innerHTML = list.map(function (it, i) {
      if (it.create) return '<div class="cmd-item create' + (i === cmdSel ? " sel" : "") + '" data-i="' + i + '"><span class="ci-main">' + it.label + '</span><span class="ci-k">enter</span></div>';
      return '<div class="cmd-item' + (i === cmdSel ? " sel" : "") + '" data-i="' + i + '"><span class="ci-main">' + esc(it.cmd.t) + '</span>' + (it.cmd.k ? '<span class="ci-k">' + esc(it.cmd.k) + '</span>' : "") + '</div>';
    }).join("");
  }
  function runCmd(i) { var it = cmdItems[i]; if (!it) return; if (it.create) { close($("#cmdScrim")); openNew(it.create.start, it.create.allDay); $("#fTitle").value = it.create.title; $("#fEt").value = tval(it.create.end); $("#fSt").value = tval(it.create.start); } else it.cmd.run(); }

  function parseNL(text) {
    var s = text.trim(), low = " " + s.toLowerCase() + " ", base = startOfDay(S.cursor), allDay = true;
    // date
    if (/\btomorrow\b/.test(low)) base = addDays(startOfDay(new Date()), 1);
    else if (/\btoday\b/.test(low)) base = startOfDay(new Date());
    else { for (var i = 0; i < 7; i++) { if (new RegExp("\\b" + DOW[i] + "\\b").test(low)) { var t0 = startOfDay(new Date()); var diff = (i - t0.getDay() + 7) % 7 || 7; base = addDays(t0, diff); break; } } }
    // time range: 12-1pm / 9:30am-11am / at 3pm
    var start = null, end = null;
    var rng = s.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:-|–|to)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
    var one = !rng && s.match(/\b(?:at\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
    function hr(h, ap, other) { h = parseInt(h, 10); ap = ap || other; if (ap) { ap = ap.toLowerCase(); if (ap === "pm" && h < 12) h += 12; if (ap === "am" && h === 12) h = 0; } else if (h <= 7) h += 12; return h; }
    if (rng) { allDay = false; var sh = hr(rng[1], rng[3], rng[6]), eh = hr(rng[4], rng[6], rng[3]);
      start = mk(base, sh, rng[2] ? +rng[2] : 0); end = mk(base, eh, rng[5] ? +rng[5] : 0); if (end <= start) end += 36e5; }
    else if (one) { allDay = false; var h = hr(one[1], one[3]); start = mk(base, h, one[2] ? +one[2] : 0); end = start + 36e5; }
    else { start = startOfDay(base).getTime(); end = mk(base, 23, 59); }
    // title = remove date/time tokens
    var title = s.replace(/\b(today|tomorrow|sun(day)?|mon(day)?|tue(sday)?|wed(nesday)?|thu(rsday)?|fri(day)?|sat(urday)?)\b/ig, "")
      .replace(/(\d{1,2})(?::\d{2})?\s*(am|pm)?\s*(?:-|–|to)\s*(\d{1,2})(?::\d{2})?\s*(am|pm)?/ig, "")
      .replace(/\b(?:at\s*)?\d{1,2}(?::\d{2})?\s*(am|pm)\b/ig, "").replace(/\s{2,}/g, " ").replace(/^[\s,–-]+|[\s,–-]+$/g, "").trim();
    var when = allDay ? (DOW[new Date(start).getDay()] + " all day") : (DOW[new Date(start).getDay()] + " " + ft(start));
    return { title: title || "New event", start: start, end: end, allDay: allDay, when: when, looksEvent: !!(title || start) };
  }

  /* ---------- help ---------- */
  var HELP = [["today", "t"], ["previous / next", "[ ]"], ["day / week", "d w"], ["month / agenda", "m a"],
    ["new event", "n"], ["command menu", "k"], ["toggle sidebar", "~"], ["this help", "?"]];
  function openHelp() { closeAll(); $("#helpGrid").innerHTML = HELP.map(function (r) { return '<div class="help-row"><span>' + r[0] + '</span><span>' + r[1].split(" ").map(function (k) { return "<kbd>" + k + "</kbd>"; }).join("") + '</span></div>'; }).join(""); open($("#helpScrim")); }

  /* ---------- wire ---------- */
  function wire() {
    $("#btnToday").onclick = today;
    $("#btnPrev").onclick = function () { step(-1); };
    $("#btnNext").onclick = function () { step(1); };
    $("#btnNew").onclick = function () { openNew(); };
    $("#btnCmd").onclick = openCmd;
    $("#views").addEventListener("click", function (e) { var b = e.target.closest("button[data-view]"); if (b) go(b.dataset.view); });
    $("#fCal").onchange = updateCalDot;
    $("#fAllday").addEventListener("click", function () { setTimeout(function () { setAllday($("#fAllday").classList.contains("on")); }, 0); });
    $("#dlg").addEventListener("submit", saveDlg);
    $("#fCancel").onclick = function () { close(dlg.scrim); };
    $("#fDelete").onclick = delDlg;
    $("#helpClose").onclick = function () { close($("#helpScrim")); };
    // scrims: click backdrop closes
    document.querySelectorAll(".scrim").forEach(function (s) { s.addEventListener("mousedown", function (e) { if (e.target === s) close(s); }); });

    // main clicks (delegation)
    main.addEventListener("click", function (e) {
      var ev = e.target.closest("[data-ev]"); if (ev) { var o = find(ev.dataset.ev); if (o) openEdit(o); return; }
      var more = e.target.closest(".mg-more"); if (more) { S.cursor = new Date(more.dataset.d + "T00:00"); go("day"); return; }
      var cell = e.target.closest(".mg-cell"); if (cell) { openNew(mk(new Date(cell.dataset.d + "T00:00"), 9, 0)); return; }
      var dh = e.target.closest(".tg-dh"); if (dh) { S.cursor = new Date(dh.dataset.d + "T00:00"); go("day"); return; }
      var col = e.target.closest(".tg-col"); if (col) { var r = col.getBoundingClientRect(); var mins = (e.clientY - r.top + col.scrollTop) / HOURH * 60; var h = Math.max(0, Math.min(23, Math.floor(mins / 60))); openNew(mk(new Date(col.dataset.d + "T00:00"), h, Math.floor(mins % 60 / 30) * 30)); return; }
      var ad = e.target.closest(".tg-ad"); if (ad) { openNew(mk(new Date(ad.dataset.d + "T00:00"), 0, 0), true); return; }
    });
    // mini + rail
    $("#mini").addEventListener("click", function (e) {
      var mn = e.target.closest("[data-mini]"); if (mn) { S.mini = addMonths(S.mini, +mn.dataset.mini); renderMini(); return; }
      var g = e.target.closest("[data-go]"); if (g) { S.cursor = new Date(g.dataset.go + "T00:00"); S.mini = startOfDay(S.cursor); if (S.view === "agenda") {} render(); }
    });
    $("#calList").addEventListener("click", function (e) {
      var r = e.target.closest("[data-cal]"); if (!r) return;
      var c = calOf(r.dataset.cal); c.on = !c.on; save();
      document.querySelectorAll('#main [data-cal="' + c.id + '"]').forEach(function (el) { el.classList.toggle("ev-hidden", !c.on); });
      renderMini(); renderWhatsNext(); renderCals();
    });
    $("#btnRail").onclick = toggleRail;
    $("#wnext").addEventListener("click", function (e) { var a = e.target.closest("[data-ev]"); if (a) { e.preventDefault(); var o = find(a.dataset.ev); if (o) openEdit(o); } });

    // command menu input
    $("#cmdInput").addEventListener("input", function () { buildCmd(this.value); });
    $("#cmdList").addEventListener("click", function (e) { var it = e.target.closest(".cmd-item"); if (it) runCmd(+it.dataset.i); });
    $("#cmdInput").addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); cmdSel = Math.min(cmdItems.length - 1, cmdSel + 1); paintCmdSel(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); cmdSel = Math.max(0, cmdSel - 1); paintCmdSel(); }
      else if (e.key === "Enter") { e.preventDefault(); runCmd(cmdSel); }
    });

    // global keys
    document.addEventListener("keydown", onKey);
  }
  function paintCmdSel() { document.querySelectorAll("#cmdList .cmd-item").forEach(function (el, i) { el.classList.toggle("sel", i === cmdSel); }); }
  function find(id) { for (var i = 0; i < S.events.length; i++) if (S.events[i].id === id) return S.events[i]; return null; }

  function onKey(e) {
    if (e.key === "Escape") { if (anyOpen()) { closeAll(); } return; }
    var tag = (e.target.tagName || "").toLowerCase(), typing = tag === "input" || tag === "textarea" || tag === "select";
    if (anyOpen() || typing) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    switch (e.key) {
      case "t": today(); break;
      case "[": case "ArrowLeft": step(-1); break;
      case "]": case "ArrowRight": step(1); break;
      case "d": go("day"); break;
      case "w": go("week"); break;
      case "m": go("month"); break;
      case "a": go("agenda"); break;
      case "n": e.preventDefault(); openNew(); break;
      case "k": e.preventDefault(); openCmd(); break;
      case "~": toggleRail(); break;
      case "?": openHelp(); break;
      default: return;
    }
  }

  /* ---------- reminders ---------- */
  var fired = {};
  function checkReminders() {
    var now = Date.now();
    visEvents().forEach(function (e) {
      if (e.rem < 0 || fired[e.id]) return;
      var at = e.start - e.rem * 60000;
      if (now >= at && now < at + 60000) { fired[e.id] = 1; toast("⏰ " + e.title + (e.allDay ? "" : " · " + ft(e.start))); }
    });
  }

  /* ---------- boot ---------- */
  load(); wire(); render();
  if (localStorage.getItem("mcal.rail") === "1") { $("#rail").classList.add("collapsed"); $("#btnRail").setAttribute("aria-expanded", "false"); }
  setInterval(checkReminders, 30000);
})();
