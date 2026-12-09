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
    { n: "help", k: "question support faq", s: '<circle cx="12" cy="12" r="8"/><path d="M9.6 9.5a2.5 2.5 0 0 1 4 2c0 1.5-2 2-2 3.5M12 17.2v.1"/>' },
    // editing
    { n: "bold", k: "text format weight editor", s: '<path d="M7 4h6a3.5 3.5 0 0 1 0 7H7z"/><path d="M7 11h7a4 4 0 0 1 0 8H7z"/>' },
    { n: "italic", k: "text format slant editor", s: '<path d="M10 4h7M7 20h7M14 4l-4 16"/>' },
    { n: "underline", k: "text format editor", s: '<path d="M7 4v7a5 5 0 0 0 10 0V4"/><path d="M5 20h14"/>' },
    { n: "align-left", k: "text paragraph format", s: '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>' },
    { n: "align-center", k: "text paragraph format", s: '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>' },
    { n: "list-ordered", k: "numbered list editor", s: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 4l1.2-.6V9M4 9h2.4"/>' },
    { n: "undo", k: "back revert history", s: '<path d="M9 7L5 11l4 4"/><path d="M5 11h9a5 5 0 0 1 0 10h-3"/>' },
    { n: "redo", k: "forward history", s: '<path d="M15 7l4 4-4 4"/><path d="M19 11h-9a5 5 0 0 0 0 10h3"/>' },
    // developer
    { n: "code", k: "developer brackets html", s: '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>' },
    { n: "terminal", k: "console command developer", s: '<path d="M4 5h16v14H4z"/><path d="M7 9l3 3-3 3M13 15h4"/>' },
    { n: "bug", k: "debug issue developer", s: '<path d="M9 8a3 3 0 0 1 6 0"/><path d="M7 11a5 5 0 0 1 10 0v3a5 5 0 0 1-10 0z"/><path d="M4 11h3M17 11h3M4 16h3M17 16h3M12 8v11"/>' },
    { n: "branch", k: "git version merge developer", s: '<circle cx="7" cy="6" r="2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="8" r="2"/><path d="M7 8v8M7 13a6 6 0 0 0 10-4"/>' },
    { n: "external-link", k: "open new window out", s: '<path d="M14 5h5v5"/><path d="M19 5l-8 8"/><path d="M19 13v6H5V5h6"/>' },
    { n: "qr", k: "code scan barcode", s: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/><path d="M14 14h3v3h-3zM19 19v.1M17 19v.1M19 14v3"/>' },
    { n: "scan", k: "frame capture qr", s: '<path d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4"/><path d="M4 12h16"/>' },
    { n: "cast", k: "screen stream connect", s: '<path d="M4 6h16v12h-5"/><path d="M4 14a6 6 0 0 1 6 6M4 17a3 3 0 0 1 3 3"/><path d="M4 20v.1"/>' },
    // commerce
    { n: "credit-card", k: "payment pay money bank", s: '<path d="M3 6h18v12H3z"/><path d="M3 10h18M6 15h4"/>' },
    { n: "wallet", k: "money payment cash", s: '<path d="M4 7h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4z"/><path d="M4 7V5h12"/><circle cx="16" cy="13" r="1.3"/>' },
    { n: "gift", k: "present reward box", s: '<path d="M4 9h16v4H4z"/><path d="M5 13h14v7H5z"/><path d="M12 9v11"/><path d="M12 9S9 4 7 6s3 3 5 3M12 9s3-5 5-3-3 3-5 3"/>' },
    { n: "trophy", k: "award win achievement", s: '<path d="M8 4h8v4a4 4 0 0 1-8 0z"/><path d="M8 5H5v2a3 3 0 0 0 3 3M16 5h3v2a3 3 0 0 1-3 3"/><path d="M12 12v4M9 20h6M10 20l1-4h2l1 4"/>' },
    // weather
    { n: "rain", k: "weather shower storm", s: '<path d="M7 14h10a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.2A3.6 3.6 0 0 0 7 14z"/><path d="M8 18l-1 2M12 18l-1 2M16 18l-1 2"/>' },
    { n: "snow", k: "weather winter cold", s: '<path d="M7 13h10a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.2A3.6 3.6 0 0 0 7 13z"/><path d="M9 18v.1M13 18v.1M11 20v.1M15 20v.1"/>' },
    { n: "wind", k: "weather breeze air", s: '<path d="M4 9h10a2.5 2.5 0 1 0-2.5-2.5"/><path d="M4 14h13a2.5 2.5 0 1 1-2.5 2.5"/>' },
    { n: "thermometer", k: "temperature weather heat", s: '<path d="M12 4a2 2 0 0 1 2 2v8a4 4 0 1 1-4 0V6a2 2 0 0 1 2-2z"/><path d="M12 10v6"/>' },
    // misc
    { n: "at", k: "email mention username", s: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a2 2 0 0 0 4 0 8 8 0 1 0-3 6"/>' },
    { n: "idea", k: "bulb lightbulb tip hint", s: '<path d="M9 17a5 5 0 1 1 6 0c-.7.5-1 1.2-1 2h-4c0-.8-.3-1.5-1-2z"/><path d="M10 21h4"/>' },
    { n: "rocket", k: "launch startup ship fast", s: '<path d="M12 3c3 2 5 6 5 10l-3 3h-4l-3-3c0-4 2-8 5-10z"/><circle cx="12" cy="10" r="1.6"/><path d="M9 16l-2 4 4-2M15 16l2 4-4-2"/>' },
    { n: "thumbs-up", k: "like approve good", s: '<path d="M7 11v8H4v-8z"/><path d="M7 11l4-7a2 2 0 0 1 3 2l-1 4h5a2 2 0 0 1 2 2.4l-1.2 5A2 2 0 0 1 16 19H7"/>' },
    { n: "thumbs-down", k: "dislike reject bad", s: '<path d="M17 13V5h3v8z"/><path d="M17 13l-4 7a2 2 0 0 1-3-2l1-4H6a2 2 0 0 1-2-2.4l1.2-5A2 2 0 0 1 8 5h9"/>' },
    { n: "calendar-check", k: "date done scheduled confirm", s: '<path d="M4 6h16v14H4z"/><path d="M4 10h16M8 3v4M16 3v4"/><path d="M9 15l2 2 4-4"/>' },
    // more editing
    { n: "remove", k: "minus subtract take away", s: '<path d="M5 12h14"/>' },
    { n: "cut", k: "scissors clip trim", s: '<circle cx="6.5" cy="7" r="2.3"/><circle cx="6.5" cy="17" r="2.3"/><path d="M8.5 8.4L19 18M8.5 15.6L19 6"/>' },
    { n: "paste", k: "clipboard insert", s: '<path d="M6 7h12v13H6z"/><path d="M9.5 5h5v3h-5z"/>' },
    { n: "select", k: "checkbox selection choose tick", s: '<path d="M4 4h16v16H4z"/><path d="M8 12l3 3 5-6"/>' },
    { n: "crop", k: "trim photo frame", s: '<path d="M7 3v14h14"/><path d="M3 7h14v14"/>' },
    // media transport
    { n: "rewind", k: "back media previous skip", f: true, s: '<path d="M11 6L4 12l7 6z"/><path d="M20 6l-7 6 7 6z"/>' },
    { n: "fast-forward", k: "forward media next skip", f: true, s: '<path d="M4 6l7 6-7 6z"/><path d="M13 6l7 6-7 6z"/>' },
    { n: "shuffle", k: "random mix media", s: '<path d="M4 7h4l8 10h4"/><path d="M4 17h4l8-10h4"/><path d="M17 4l3 3-3 3M17 14l3 3-3 3"/>' },
    { n: "repeat", k: "loop media again", s: '<path d="M7 7h10a3 3 0 0 1 3 3v1"/><path d="M17 17H7a3 3 0 0 1-3-3v-1"/><path d="M7 4L4 7l3 3M17 20l3-3-3-3"/>' },
    { n: "mute", k: "volume off silent sound", s: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 10l4 4M20 10l-4 4"/>' },
    // communication
    { n: "reply-all", k: "respond mail everyone", s: '<path d="M8 8L3 12l5 4"/><path d="M12 8l-4 4 4 4"/><path d="M12 12h5a4 4 0 0 1 4 4v1"/>' },
    { n: "rss", k: "feed subscribe news", s: '<circle cx="6" cy="18" r="1.4"/><path d="M5 11a8 8 0 0 1 8 8"/><path d="M5 5a14 14 0 0 1 14 14"/>' },
    { n: "emoji", k: "smiley face emoticon happy", s: '<circle cx="12" cy="12" r="8"/><path d="M9 10v.1M15 10v.1"/><path d="M8.5 14a4 4 0 0 0 7 0"/>' },
    // connectivity + status
    { n: "bluetooth", k: "wireless connect device", s: '<path d="M7 16.5L17 7.5 12 3v18l5-4.5L7 7.5"/>' },
    { n: "airplane", k: "flight mode travel plane", f: true, s: '<path d="M12 2.4C12.7 2.4 13 3.8 13 5.5L13 9.5 21.5 14 21.5 15.4 13 12.8 13 17.2 16 19.6 16 20.8 12.6 19.8 12 20.2 11.4 19.8 8 20.8 8 19.6 11 17.2 11 12.8 2.5 15.4 2.5 14 11 9.5 11 5.5C11 3.8 11.3 2.4 12 2.4Z"/>' },
    { n: "signal", k: "cellular bars reception network", f: true, s: '<path d="M4 17h2v3H4zM9.5 13h2v7h-2zM15 9h2v11h-2zM20 5h2v15h-2z"/>' },
    { n: "sync", k: "refresh update two arrows", s: '<path d="M4 9a8 8 0 0 1 13-3l2 2"/><path d="M20 15a8 8 0 0 1-13 3l-2-2"/><path d="M19 4v4h-4M5 20v-4h4"/>' },
    // files
    { n: "folder-open", k: "directory open files", s: '<path d="M4 7h6l2 2h8v2H4z"/><path d="M3 11h18l-2.5 9H5.5z"/>' },
    { n: "new-folder", k: "directory add create", s: '<path d="M4 7h6l2 2h8v9H4z"/><path d="M14 13.5h4M16 11.5v4"/>' },
    { n: "unlock", k: "open unlocked security", s: '<path d="M6 11h12v9H6z"/><path d="M9 11V8a3 3 0 0 1 5.8-1"/>' },
    // time
    { n: "alarm", k: "clock wake reminder", s: '<circle cx="12" cy="13" r="7"/><path d="M12 10v3l2.5 1.5"/><path d="M4.5 6L8 3M19.5 6L16 3"/>' },
    { n: "timer", k: "stopwatch countdown clock", s: '<circle cx="12" cy="13" r="7"/><path d="M12 13V9"/><path d="M10 3h4M18.5 6.5L20 5"/>' },
    // maps
    { n: "directions", k: "navigate route turn maps", s: '<path d="M3 12l9-9 9 9-9 9z"/><path d="M10 15v-3a2 2 0 0 1 2-2h3"/><path d="M13 7l3 3-3 3"/>' },
    { n: "compass", k: "navigate direction explore", s: '<circle cx="12" cy="12" r="8"/><path d="M15 9l-2 5-4 1 2-5z"/>' },
    { n: "locate", k: "gps location crosshair position", s: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>' },
    // design system
    { n: "type", k: "text typography font letters aa", s: '<path d="M5 20L12 4l7 16"/><path d="M8.2 14.5h7.6"/>' },
    { n: "palette", k: "colour color paint swatch theme", s: '<path d="M12 3a9 9 0 1 0 0 18 1.7 1.7 0 0 0 1.4-2.7 1.7 1.7 0 0 1 1.4-2.7H17a4 4 0 0 0 4-4C21 6.3 17 3 12 3z"/><circle cx="7.6" cy="12.4" r="1"/><circle cx="10" cy="8.2" r="1"/><circle cx="14.4" cy="8.2" r="1"/>' },
    { n: "smartphone", k: "phone device mobile screen demo", s: '<path d="M7 3h10v18H7z"/><path d="M10.5 18.5h3"/>' },
    { n: "layout", k: "patterns template screen compose regions", s: '<path d="M4 5h16v14H4z"/><path d="M4 9h16M9 9v10"/>' }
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

  /* App-bar circle variant: the glyph centred inside a thin ring, as Metro's
     Windows Phone app-bar buttons drew it. The glyph is scaled to ~half the
     ring; its stroke is rendered finer than the standalone icon (and finer
     than the ring) so it sits lightly inside the circle. stroke-width is
     pre-divided by the scale so the target weight survives scaling. */
  function circleInner(ic) {
    const scale = 0.5;
    const glyphWeight = 1.0; /* effective inner-glyph stroke, finer than the 1.1 ring */
    const glyph = ic.f
      ? 'fill="currentColor" stroke="none"'
      : 'fill="none" stroke="currentColor" stroke-width="' + (glyphWeight / scale).toFixed(2) + '" stroke-linejoin="round" stroke-linecap="round"';
    return '<circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" stroke-width="1.1"/>' +
      '<g transform="translate(12 12) scale(' + scale + ') translate(-12 -12)" ' + glyph + '>' + ic.s + '</g>';
  }
  function svgInlineCircle(ic) {
    return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none">' + circleInner(ic) + '</svg>';
  }
  function svgFileCircle(ic) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none">' + circleInner(ic) + '</svg>';
  }

  window.MetroIcons = {
    list: ICONS,
    svgInline: svgInline, svgFile: svgFile,
    svgInlineCircle: svgInlineCircle, svgFileCircle: svgFileCircle
  };

  // fill any <span data-icon="name"> slots on the page
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-icon]").forEach(function (el) {
      const ic = ICONS.find(function (i) { return i.n === el.getAttribute("data-icon"); });
      if (ic) el.innerHTML = svgInline(ic);
    });
  });
})();
