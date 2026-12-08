/* ============================================================
   Metropolis icon set — open, redrawn Metro-style glyphs.
   Each: n=name, k=keywords, f=filled, s=inner SVG (24x24).
   (c) Rohan Pal, MIT. Not the Microsoft Segoe fonts.
   ============================================================ */
(function () {
  "use strict";
  const ICONS = [
    // navigation
    { n: "back", k: "arrow left previous return", s: '<path d="M15 5l-7 7 7 7"/>' },
    { n: "forward", k: "arrow right next chevron", s: '<path d="M9 5l7 7-7 7"/>' },
    { n: "chevron-up", k: "arrow up expand", s: '<path d="M5 15l7-7 7 7"/>' },
    { n: "chevron-down", k: "arrow down collapse more", s: '<path d="M5 9l7 7 7-7"/>' },
    { n: "home", k: "house start main", s: '<path d="M3 11l9-7 9 7"/><path d="M6 10v9h12v-9"/>' },
    { n: "menu", k: "hamburger nav lines", s: '<path d="M4 7h16M4 12h16M4 17h16"/>' },
    { n: "more", k: "ellipsis overflow dots options", f: true, s: '<circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/>' },
    { n: "close", k: "x cancel dismiss remove", s: '<path d="M6 6l12 12M18 6L6 18"/>' },
    { n: "fullscreen", k: "expand maximize corners", s: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>' },
    // actions
    { n: "add", k: "plus new create", s: '<path d="M12 5v14M5 12h14"/>' },
    { n: "edit", k: "pencil write modify", s: '<path d="M4 20l.8-4L16 4.8l3.2 3.2L8 19.2 4 20z"/>' },
    { n: "delete", k: "trash bin remove", s: '<path d="M5 7h14"/><path d="M9 7V5h6v2"/><path d="M7 7l1 13h8l1-13"/>' },
    { n: "check", k: "tick done confirm accept", s: '<path d="M5 13l4.5 4.5L19 8"/>' },
    { n: "refresh", k: "reload sync update", s: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4h-4"/>' },
    { n: "search", k: "find magnify look", s: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-5-5"/>' },
    { n: "settings", k: "gear cog options preferences", s: '<circle cx="12" cy="12" r="3.4"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>' },
    { n: "filter", k: "funnel sort refine", s: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>' },
    { n: "sort", k: "order arrange up down", s: '<path d="M7 20V4M7 4L4 7M7 4l3 3"/><path d="M17 4v16M17 20l-3-3M17 20l3-3"/>' },
    { n: "copy", k: "duplicate clone", s: '<path d="M9 9h10v11H9z"/><path d="M5 15V4h10"/>' },
    { n: "print", k: "printer document", s: '<path d="M7 9V4h10v5"/><path d="M5 9h14v7H5z"/><path d="M8 15h8v5H8z"/>' },
    { n: "link", k: "chain url hyperlink", s: '<path d="M10 14a4 4 0 0 0 6 .5l2-2a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6-.5l-2 2a4 4 0 0 0 6 6l1-1"/>' },
    { n: "attach", k: "paperclip clip file", s: '<path d="M8 12V7a4 4 0 0 1 8 0v9a2.5 2.5 0 0 1-5 0V8"/>' },
    { n: "zoom-in", k: "magnify plus enlarge", s: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4M11 8v6M8 11h6"/>' },
    { n: "zoom-out", k: "magnify minus reduce", s: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4M8 11h6"/>' },
    { n: "power", k: "on off shutdown standby", s: '<path d="M12 4v8"/><path d="M7.5 7a7 7 0 1 0 9 0"/>' },
    // content
    { n: "list", k: "bullets items rows", s: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>' },
    { n: "grid-view", k: "tiles squares layout", s: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>' },
    { n: "bookmark", k: "save ribbon flag", s: '<path d="M7 4h10v16l-5-4-5 4z"/>' },
    { n: "flag", k: "mark report banner", s: '<path d="M6 20V4h11l-2 4 2 4H6"/>' },
    { n: "tag", k: "label price category", s: '<path d="M4 4h7l9 9-7 7-9-9z"/><circle cx="8" cy="8" r="1.3"/>' },
    { n: "document", k: "file page text doc", s: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 15h6M9 18h4"/>' },
    { n: "folder", k: "directory files", s: '<path d="M4 7h6l2 2h8v10H4z"/>' },
    { n: "download", k: "save arrow down import", s: '<path d="M12 4v11"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/>' },
    { n: "upload", k: "arrow up export send", s: '<path d="M12 20V9"/><path d="M8 13l4-4 4 4"/><path d="M5 5h14"/>' },
    { n: "save", k: "disk floppy store", s: '<path d="M5 5h11l3 3v11H5z"/><path d="M8 5v5h7V5"/><path d="M8 13h8v6H8z"/>' },
    // communication
    { n: "mail", k: "email envelope message", s: '<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>' },
    { n: "send", k: "paper plane submit", s: '<path d="M4 12L20 4l-6 16-3-7z"/>' },
    { n: "reply", k: "respond arrow back", s: '<path d="M9 7L4 12l5 5"/><path d="M4 12h9a6 6 0 0 1 6 6"/>' },
    { n: "message", k: "chat bubble comment sms", s: '<path d="M4 5h16v11H9l-5 4z"/>' },
    { n: "bell", k: "notification alert ring", s: '<path d="M7 17V11a5 5 0 0 1 10 0v6"/><path d="M4 17h16"/><path d="M10 20a2 2 0 0 0 4 0"/>' },
    { n: "share", k: "send nodes connect", s: '<circle cx="6" cy="12" r="2.3"/><circle cx="17" cy="6" r="2.3"/><circle cx="17" cy="18" r="2.3"/><path d="M8 11l7-4M8 13l7 4"/>' },
    { n: "phone", k: "call telephone contact", s: '<path d="M6 4h3.5l1.8 4.5-2.3 1.6a11 11 0 0 0 4.9 4.9l1.6-2.3 4.5 1.8V18a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2z"/>' },
    // people
    { n: "people", k: "contacts group users", s: '<circle cx="9" cy="9" r="3"/><path d="M4 20c0-3 2-5 5-5s5 2 5 5"/><circle cx="16.5" cy="9.5" r="2.3"/><path d="M15 15.2c2.6.2 5 2 5 4.8"/>' },
    { n: "user", k: "person account profile", s: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>' },
    { n: "user-add", k: "person plus invite new", s: '<circle cx="9" cy="8" r="3.3"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6"/><path d="M18 8v6M15 11h6"/>' },
    // media
    { n: "play", k: "start media triangle", f: true, s: '<path d="M8 5l12 7-12 7z"/>' },
    { n: "pause", k: "stop media bars", f: true, s: '<path d="M8 5h3v14H8zM13 5h3v14h-3z"/>' },
    { n: "stop", k: "square media halt", f: true, s: '<path d="M6 6h12v12H6z"/>' },
    { n: "previous", k: "rewind back skip", s: '<path d="M16 6l-8 6 8 6z"/><path d="M7 6v12"/>' },
    { n: "next", k: "forward skip advance", s: '<path d="M8 6l8 6-8 6z"/><path d="M17 6v12"/>' },
    { n: "volume", k: "sound audio speaker", s: '<path d="M4 9v6h3.5L12 19V5L7.5 9H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/>' },
    { n: "mic", k: "microphone record voice", s: '<path d="M12 4a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3z"/><path d="M6 11a6 6 0 0 0 12 0"/><path d="M12 17v3"/>' },
    { n: "mic-off", k: "mute microphone muted", s: '<path d="M12 4a3 3 0 0 1 3 3v3"/><path d="M9 9v3a3 3 0 0 0 5 2.4"/><path d="M6 11a6 6 0 0 0 9 4.6"/><path d="M12 17v3"/><path d="M4 4l16 16"/>' },
    { n: "headphones", k: "audio music listen", s: '<path d="M5 14v-1a7 7 0 0 1 14 0v1"/><path d="M4 14h3v5H5a1 1 0 0 1-1-1z"/><path d="M20 14h-3v5h2a1 1 0 0 0 1-1z"/>' },
    { n: "music", k: "note song audio", s: '<path d="M9 18V6l10-2v10"/><circle cx="6.8" cy="18" r="2.2"/><circle cx="16.8" cy="14" r="2.2"/>' },
    { n: "video", k: "movie film camera play", s: '<path d="M4 7h12v10H4z"/><path d="M16 10l4-2v8l-4-2"/>' },
    { n: "camera", k: "photo capture lens", s: '<path d="M4 8h3l1.8-2h6.4L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.4"/>' },
    { n: "pictures", k: "image photo gallery", s: '<path d="M4 5h16v14H4z"/><circle cx="9" cy="10" r="1.7"/><path d="M4 17l5-5 4 4 3-3 4 4"/>' },
    // time & place
    { n: "calendar", k: "date schedule event", s: '<path d="M4 6h16v14H4z"/><path d="M4 10h16"/><path d="M8 3v4M16 3v4"/>' },
    { n: "clock", k: "time watch schedule", s: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3.5 2"/>' },
    { n: "pin", k: "location place map marker", s: '<path d="M12 21s6.5-6 6.5-11.5A6.5 6.5 0 1 0 5.5 9.5C5.5 15 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.2"/>' },
    { n: "map", k: "navigation directions place", s: '<path d="M9 4L4 6v14l5-2 6 2 5-2V4l-5 2-6-2z"/><path d="M9 4v14M15 6v14"/>' },
    { n: "globe", k: "world web internet language", s: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16"/><path d="M12 4a12 12 0 0 1 0 16M12 4a12 12 0 0 0 0 16"/>' },
    // device & status
    { n: "wifi", k: "network wireless signal", s: '<path d="M4 9a13 13 0 0 1 16 0M7 12.5a8 8 0 0 1 10 0M10 16a3 3 0 0 1 4 0"/><circle cx="12" cy="19" r="0.8"/>' },
    { n: "battery", k: "power charge energy", s: '<path d="M4 8h14v8H4z"/><path d="M20 10v4"/><path d="M6 10h6v4H6z"/>' },
    { n: "cloud", k: "weather storage sync", s: '<path d="M7 18h10a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.2A3.6 3.6 0 0 0 7 18z"/>' },
    { n: "sun", k: "weather light day bright", s: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>' },
    { n: "moon", k: "weather night dark sleep", s: '<path d="M20 13a8 8 0 1 1-9-9 7 7 0 0 0 9 9z"/>' },
    { n: "lock", k: "secure private password", s: '<path d="M6 10h12v9H6z"/><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3"/>' },
    { n: "key", k: "password access unlock", s: '<circle cx="8" cy="8" r="3.5"/><path d="M10.5 10.5L20 20M16 16l2-2M18 18l2-2"/>' },
    { n: "shield", k: "security protect safe", s: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>' },
    { n: "eye", k: "view show visible preview", s: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>' },
    { n: "eye-off", k: "hide hidden invisible", s: '<path d="M4 4l16 16"/><path d="M9.5 9.5a3 3 0 0 0 4 4"/><path d="M6 6.5C3.8 8 2 12 2 12s4 7 10 7a9 9 0 0 0 4-.9M18 17.5C20.2 16 22 12 22 12s-4-7-10-7a9 9 0 0 0-2 .2"/>' },
    // misc
    { n: "star", k: "favorite rate bookmark", f: true, s: '<path d="M12 4l2.5 5.2 5.7.8-4.1 4 .97 5.7L12 17l-5.1 2.7.97-5.7-4.1-4 5.7-.8z"/>' },
    { n: "heart", k: "like love favorite", f: true, s: '<path d="M12 20.5S4 15 4 9.2A3.6 3.6 0 0 1 12 7a3.6 3.6 0 0 1 8 2.2C20 15 12 20.5 12 20.5z"/>' },
    { n: "cart", k: "shopping buy store basket", s: '<path d="M4 5h2l2 10h9l2-7H7"/><circle cx="9" cy="19" r="1.3"/><circle cx="17" cy="19" r="1.3"/>' },
    { n: "dollar", k: "money price cost currency", s: '<path d="M12 3v18"/><path d="M16 7a4 3 0 0 0-4-2c-2.5 0-4 1.2-4 3s1.5 2.6 4 3 4 1.4 4 3-1.5 3-4 3a4 3 0 0 1-4-2"/>' },
    { n: "chart-bar", k: "analytics graph stats data", s: '<path d="M4 20V4M4 20h16"/><path d="M8 20v-6M13 20v-10M18 20v-4"/>' },
    { n: "chart-pie", k: "analytics graph stats report", s: '<path d="M12 12V4a8 8 0 1 1-8 8z"/><path d="M12 12h8a8 8 0 0 0-8-8"/>' },
    { n: "warning", k: "alert caution error", s: '<path d="M12 4l9 16H3z"/><path d="M12 10v5M12 17.5v.1"/>' },
    { n: "info", k: "information help about", s: '<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8v.1"/>' },
    { n: "help", k: "question support faq", s: '<circle cx="12" cy="12" r="8"/><path d="M9.6 9.5a2.5 2.5 0 0 1 4 2c0 1.5-2 2-2 3.5M12 17.2v.1"/>' }
  ];

  function svgInline(ic) {
    return '<svg class="ic' + (ic.f ? ' ic--fill' : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ic.s + '</svg>';
  }
  function svgFile(ic) {
    const fill = ic.f ? 'currentColor' : 'none';
    const stroke = ic.f ? 'none' : 'currentColor';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="' + fill +
      '" stroke="' + stroke + '" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">' + ic.s + '</svg>';
  }

  window.MetroIcons = { list: ICONS, svgInline: svgInline, svgFile: svgFile };

  // fill any <span data-icon="name"> slots on the page
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-icon]").forEach(function (el) {
      const ic = ICONS.find(function (i) { return i.n === el.getAttribute("data-icon"); });
      if (ic) el.innerHTML = svgInline(ic);
    });
  });
})();
