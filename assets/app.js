/* ==========================================================
   GraphQL Mastery — site shell
   Builds header, sidebar, TOC, code blocks, progress & pager.
   ========================================================== */
(function () {
  "use strict";

  var PARTS = [
    { title: "Part 1 · Foundations", chapters: [
      ["01-what-is-graphql", "What is GraphQL?"],
      ["02-graphql-language", "The GraphQL Language"],
      ["03-setup", "Environment & Project Setup"]
    ]},
    { title: "Part 2 · NestJS Backend", chapters: [
      ["04-first-api", "Your First GraphQL API"],
      ["05-types-resolvers", "Object Types & Resolvers"],
      ["06-mutations-validation", "Mutations, Inputs & Validation"],
      ["07-database", "Database with TypeORM"],
      ["08-relations-dataloader", "Relations, Field Resolvers & DataLoader"],
      ["09-auth", "Authentication & Authorization"],
      ["10-errors-pagination", "Errors, Filtering & Pagination"],
      ["11-subscriptions", "Real-time Subscriptions"],
      ["12-advanced-schema", "Advanced Schema Design"]
    ]},
    { title: "Part 3 · React Frontend", chapters: [
      ["13-react-apollo-setup", "React + Apollo Client Setup"],
      ["14-queries-mutations", "Queries, Mutations & the Cache"],
      ["15-frontend-auth", "Auth & Protected Routes"],
      ["16-realtime", "Real-time UI with Subscriptions"],
      ["17-codegen", "Type-safe GraphQL with Codegen"],
      ["18-pagination-ui", "Pagination & Infinite Lists"]
    ]},
    { title: "Part 4 · Production & Mastery", chapters: [
      ["19-testing", "Testing Backend & Frontend"],
      ["20-performance-security", "Performance & Security"],
      ["21-deployment", "Configuration & Deployment"],
      ["22-mastery", "Cheatsheet, Troubleshooting & Next Steps"]
    ]}
  ];

  var FLAT = [];
  PARTS.forEach(function (p) {
    p.chapters.forEach(function (c) { FLAT.push({ slug: c[0], title: c[1], part: p.title, n: FLAT.length + 1 }); });
  });

  var body = document.body;
  var ROOT = body.getAttribute("data-root") || "";
  var PAGE = body.getAttribute("data-page") || "home";
  var STORE_KEY = "gqlm-done";

  function href(slug) { return ROOT + "chapters/" + slug + ".html"; }
  function getDone() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || "[]"); } catch (e) { return []; }
  }
  function setDone(list) { try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) {} }
  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var ICONS = {
    logo: '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="5" style="color:var(--accent)"><path d="M50 8 86.4 29v42L50 92 13.6 71V29z"/><path d="M50 8 13.6 71h72.8z"/></g><g fill="var(--accent)"><circle cx="50" cy="8" r="8"/><circle cx="86.4" cy="29" r="8"/><circle cx="86.4" cy="71" r="8"/><circle cx="50" cy="92" r="8"/><circle cx="13.6" cy="71" r="8"/><circle cx="13.6" cy="29" r="8"/></g></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
  };

  /* ---------- header ---------- */
  var progressBar = el("div", { "class": "read-progress" });
  var header = el("header", { "class": "site-header" });
  header.innerHTML =
    '<button class="icon-btn menu-btn" aria-label="Open navigation">' + ICONS.menu + '</button>' +
    '<a class="brand" href="' + ROOT + 'index.html">' + ICONS.logo + '<span>GraphQL Mastery <small>NestJS + React</small></span></a>' +
    '<div class="header-spacer"></div>' +
    '<div class="search-wrap"><input type="search" placeholder="Search chapters & topics…" aria-label="Search"><kbd>/</kbd><div class="search-results" role="listbox"></div></div>' +
    '<button class="icon-btn theme-btn" aria-label="Toggle dark mode"></button>';

  /* ---------- sidebar ---------- */
  var sidebar = el("nav", { "class": "sidebar", "aria-label": "Chapters" });
  function renderSidebar() {
    var done = getDone();
    var pct = Math.round((done.length / FLAT.length) * 100);
    var html =
      '<div class="progress-card"><div class="row"><span>Your progress</span><strong>' + done.length + " / " + FLAT.length + '</strong></div>' +
      '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div></div>' +
      '<a class="nav-link' + (PAGE === "home" ? " current" : "") + '" href="' + ROOT + 'index.html"><span class="nav-num">★</span><span>Start here</span></a>';
    PARTS.forEach(function (p) {
      html += '<div class="nav-part"><div class="nav-part-title">' + esc(p.title) + "</div>";
      p.chapters.forEach(function (c) {
        var item = FLAT.filter(function (f) { return f.slug === c[0]; })[0];
        var cls = "nav-link" + (c[0] === PAGE ? " current" : "") + (done.indexOf(c[0]) > -1 ? " done" : "");
        html += '<a class="' + cls + '" href="' + href(c[0]) + '"><span class="nav-num"><span>' + item.n + "</span></span><span>" + esc(c[1]) + "</span></a>";
      });
      html += "</div>";
    });
    sidebar.innerHTML = html;
    var cur = sidebar.querySelector(".current");
    if (cur && cur.scrollIntoView && PAGE !== "home") { setTimeout(function () { cur.scrollIntoView({ block: "center" }); }, 0); }
  }

  /* ---------- layout ---------- */
  var main = document.querySelector("main");
  var layout = el("div", { "class": "layout" });
  var toc = el("aside", { "class": "toc", "aria-label": "On this page" });
  body.insertBefore(progressBar, body.firstChild);
  body.insertBefore(header, progressBar.nextSibling);
  body.insertBefore(layout, header.nextSibling);
  layout.appendChild(sidebar);
  if (main) { main.classList.add("content"); layout.appendChild(main); }
  layout.appendChild(toc);
  renderSidebar();

  /* ---------- theme ---------- */
  var themeBtn = header.querySelector(".theme-btn");
  function paintThemeBtn() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    themeBtn.innerHTML = dark ? ICONS.sun : ICONS.moon;
  }
  themeBtn.addEventListener("click", function () {
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("gqlm-theme", next); } catch (e) {}
    paintThemeBtn();
  });
  paintThemeBtn();

  /* ---------- mobile nav ---------- */
  header.querySelector(".menu-btn").addEventListener("click", function () { body.classList.toggle("nav-open"); });
  sidebar.addEventListener("click", function (e) { if (e.target.closest("a")) body.classList.remove("nav-open"); });

  /* ---------- code blocks ---------- */
  var LANG_LABEL = { ts: "TypeScript", tsx: "TSX", js: "JavaScript", graphql: "GraphQL", json: "JSON", bash: "Terminal", sh: "Terminal", powershell: "PowerShell", yaml: "YAML", dockerfile: "Dockerfile", env: ".env", html: "HTML", css: "CSS", text: "Text" };
  var HL_LANG = { ts: "typescript", tsx: "typescript", js: "javascript", graphql: "graphql", json: "json", bash: "bash", sh: "bash", powershell: "powershell", yaml: "yaml", dockerfile: "dockerfile", env: "ini", html: "xml", css: "css", text: "plaintext" };

  function dedent(src) {
    src = src.replace(/<\\\/script>/g, "</script>").replace(/\t/g, "  ");
    var lines = src.split("\n");
    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    var min = Infinity;
    lines.forEach(function (l) { if (l.trim()) { var m = l.match(/^ */)[0].length; if (m < min) min = m; } });
    if (!isFinite(min)) min = 0;
    return lines.map(function (l) { return l.slice(min); }).join("\n");
  }

  function copyText(text, btn) {
    function ok() {
      btn.classList.add("copied");
      btn.innerHTML = ICONS.check + "<span>Copied</span>";
      setTimeout(function () { btn.classList.remove("copied"); btn.innerHTML = ICONS.copy + "<span>Copy</span>"; }, 1600);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(ok, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = el("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); ok(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  document.querySelectorAll('script[type="text/x-code"]').forEach(function (s) {
    var lang = s.getAttribute("data-lang") || "text";
    var file = s.getAttribute("data-file");
    var code = dedent(s.textContent);
    var isTerm = lang === "bash" || lang === "sh" || lang === "powershell";
    var wrap = el("div", { "class": "codeblock" });
    var head = el("div", { "class": "codeblock-head" });
    head.innerHTML =
      '<span class="dot' + (isTerm ? " term-dot" : "") + '"></span>' +
      (file ? '<span class="file">' + esc(file) + "</span>" : '<span class="file">' + (isTerm ? "Terminal" : esc(LANG_LABEL[lang] || lang)) + "</span>") +
      (file ? '<span class="lang">' + esc(LANG_LABEL[lang] || lang) + "</span>" : "") +
      '<span class="spacer"></span>';
    var btn = el("button", { "class": "copy-btn", type: "button", "aria-label": "Copy code" }, ICONS.copy + "<span>Copy</span>");
    btn.addEventListener("click", function () { copyText(code, btn); });
    head.appendChild(btn);
    var pre = el("pre");
    var c = el("code", { "class": "language-" + (HL_LANG[lang] || "plaintext") });
    c.textContent = code;
    pre.appendChild(c);
    wrap.appendChild(head);
    wrap.appendChild(pre);
    s.parentNode.replaceChild(wrap, s);
    if (window.hljs && HL_LANG[lang] && window.hljs.getLanguage(HL_LANG[lang])) {
      try { window.hljs.highlightElement(c); } catch (e) {}
    }
  });

  /* ---------- callout icons ---------- */
  var CALLOUT_IC = { tip: "💡", warn: "⚠️", note: "ℹ️", danger: "🛑" };
  document.querySelectorAll(".callout").forEach(function (c) {
    if (c.querySelector(".ic")) return;
    var kind = ["tip", "warn", "note", "danger"].filter(function (k) { return c.classList.contains(k); })[0] || "note";
    var inner = el("div");
    while (c.firstChild) inner.appendChild(c.firstChild);
    c.appendChild(el("span", { "class": "ic", "aria-hidden": "true" }, CALLOUT_IC[kind]));
    c.appendChild(inner);
  });

  /* wrap bare tables for horizontal scroll */
  document.querySelectorAll("article table").forEach(function (t) {
    if (t.parentElement.classList.contains("table-wrap")) return;
    var w = el("div", { "class": "table-wrap" });
    t.parentNode.insertBefore(w, t); w.appendChild(t);
  });

  /* ---------- headings, TOC & scrollspy ---------- */
  function slugify(s) { return s.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  var heads = main ? Array.prototype.slice.call(main.querySelectorAll("article h2, article h3")) : [];
  var used = {};
  heads.forEach(function (h) {
    if (!h.id) {
      var id = slugify(h.textContent) || "section";
      while (used[id]) id += "-x";
      h.id = id;
    }
    used[h.id] = true;
    var a = el("a", { "class": "heading-anchor", href: "#" + h.id, "aria-label": "Link to section" }, "#");
    h.appendChild(a);
  });
  if (heads.length > 2) {
    var tocHtml = "<h5>On this page</h5>";
    heads.forEach(function (h) {
      var text = h.textContent.replace(/#$/, "");
      tocHtml += '<a class="lvl-' + h.tagName.charAt(1) + '" href="#' + h.id + '">' + esc(text) + "</a>";
    });
    toc.innerHTML = tocHtml;
    var tocLinks = toc.querySelectorAll("a");
    var onScroll = function () {
      var y = window.scrollY + 120, current = heads[0];
      heads.forEach(function (h) { if (h.offsetTop <= y) current = h; });
      tocLinks.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + current.id); });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  } else {
    layout.classList.add("no-toc");
    toc.remove();
  }

  /* reading progress */
  window.addEventListener("scroll", function () {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + "%";
  }, { passive: true });

  /* ---------- chapter footer: complete + pager ---------- */
  var idx = -1;
  FLAT.forEach(function (f, i) { if (f.slug === PAGE) idx = i; });
  var article = main && main.querySelector("article");

  if (idx > -1 && article) {
    var meta = article.querySelector(".chapter-meta");
    if (meta && !meta.querySelector(".part")) {
      meta.insertBefore(el("span", { "class": "part" }, "📚 " + esc(FLAT[idx].part)), meta.firstChild);
    }

    var bar = el("div", { "class": "complete-bar" });
    var p = el("p");
    var cbtn = el("button", { "class": "btn", type: "button" });
    function paintComplete() {
      var isDone = getDone().indexOf(PAGE) > -1;
      p.innerHTML = isDone ? "Nice work — this chapter is marked as complete." : "Finished the chapter and ran the code yourself?";
      cbtn.className = "btn " + (isDone ? "success" : "primary");
      cbtn.innerHTML = isDone ? ICONS.check.replace("<svg", '<svg width="16" height="16"') + " Completed" : "Mark chapter complete";
    }
    cbtn.addEventListener("click", function () {
      var d = getDone(), i = d.indexOf(PAGE);
      if (i > -1) d.splice(i, 1); else d.push(PAGE);
      setDone(d); paintComplete(); renderSidebar();
    });
    bar.appendChild(p); bar.appendChild(cbtn);
    article.appendChild(bar);
    paintComplete();

    var pager = el("nav", { "class": "pager", "aria-label": "Chapter navigation" });
    var prev = FLAT[idx - 1], next = FLAT[idx + 1];
    if (prev) pager.appendChild(el("a", { "class": "prev", href: href(prev.slug) }, "<small>← Previous</small><strong>" + prev.n + ". " + esc(prev.title) + "</strong>"));
    else pager.appendChild(el("a", { "class": "prev", href: ROOT + "index.html" }, "<small>← Back</small><strong>Start here</strong>"));
    if (next) pager.appendChild(el("a", { "class": "next", href: href(next.slug) }, "<small>Next →</small><strong>" + next.n + ". " + esc(next.title) + "</strong>"));
    article.appendChild(pager);
  }

  /* ---------- home page: chapter cards ---------- */
  var partsGrid = document.querySelector("[data-parts-grid]");
  if (partsGrid) {
    var done = getDone(), html = "";
    PARTS.forEach(function (pt) {
      var bits = pt.title.split(" · ");
      html += '<div class="part-card"><p class="eyebrow">' + esc(bits[0]) + "</p><h3>" + esc(bits[1]) + "</h3><ol>";
      pt.chapters.forEach(function (c) {
        var item = FLAT.filter(function (f) { return f.slug === c[0]; })[0];
        html += '<li><a class="' + (done.indexOf(c[0]) > -1 ? "done" : "") + '" href="' + href(c[0]) + '"><b>' + item.n + "</b>" + esc(c[1]) + "</a></li>";
      });
      html += "</ol></div>";
    });
    partsGrid.innerHTML = html;
  }
  var resume = document.querySelector("[data-resume]");
  if (resume) {
    var d2 = getDone();
    var firstUndone = FLAT.filter(function (f) { return d2.indexOf(f.slug) === -1; })[0];
    if (d2.length && firstUndone) { resume.href = href(firstUndone.slug); resume.textContent = "Continue: " + firstUndone.n + ". " + firstUndone.title + " →"; }
  }

  /* ---------- search ---------- */
  var input = header.querySelector(".search-wrap input");
  var results = header.querySelector(".search-results");
  var KEYWORDS = {
    "01-what-is-graphql": "rest overfetching underfetching schema resolver endpoint graph history",
    "02-graphql-language": "sdl query mutation subscription fragment alias variable directive include skip introspection scalar non-null list enum input interface union __typename",
    "03-setup": "node npm nest cli vite install folder structure vscode extension esm nestjs 12 observe install-scripts",
    "04-first-api": "graphqlmodule apollodriver autoschemafile code-first schema-first sandbox playground hello resolver",
    "05-types-resolvers": "objecttype field int float id enum registerenumtype nullable query args",
    "06-mutations-validation": "inputtype mutation class-validator validationpipe partialtype whitelist",
    "07-database": "typeorm sqlite better-sqlite3 entity repository column synchronize",
    "08-relations-dataloader": "onetomany manytoone resolvefield parent n+1 dataloader batching context forrootasync",
    "09-auth": "jwt bcrypt guard canactivate gqlexecutioncontext currentuser decorator roles login register me",
    "10-errors-pagination": "exception notfound formaterror graphqlerror extensions code argstype offset cursor paginated generic search filter",
    "11-subscriptions": "pubsub graphql-ws websocket asynciterableiterator filter realtime onconnect",
    "12-advanced-schema": "interfacetype union createuniontype scalar custom field middleware depth limit complexity",
    "13-react-apollo-setup": "vite apolloclient inmemorycache httplink apolloprovider usequery gql cors",
    "14-queries-mutations": "usequery usemutation refetchqueries cache evict optimisticresponse fetchpolicy normalized",
    "15-frontend-auth": "login token localstorage apollolink authorization header react-router protected route logout clearstore",
    "16-realtime": "graphqlwslink split getmaindefinition usesubscription websocket",
    "17-codegen": "graphql-codegen client-preset typeddocumentnode types generated",
    "18-pagination-ui": "fetchmore typepolicies merge keyargs infinite load more",
    "19-testing": "vitest supertest e2e unit mockedprovider overrideguard testing-library",
    "20-performance-security": "throttler rate limit introspection csrf depth complexity caching persisted queries",
    "21-deployment": "config env configservice postgres docker dockerfile compose build migrations",
    "22-mastery": "cheatsheet troubleshooting errors exercises projects glossary interview resources"
  };
  var active = -1;
  function runSearch() {
    var q = input.value.trim().toLowerCase();
    if (!q) { results.classList.remove("open"); return; }
    var terms = q.split(/\s+/);
    var hits = FLAT.filter(function (f) {
      var hay = (f.title + " " + f.part + " " + (KEYWORDS[f.slug] || "")).toLowerCase();
      return terms.every(function (t) { return hay.indexOf(t) > -1; });
    });
    active = hits.length ? 0 : -1;
    results.innerHTML = hits.length
      ? hits.map(function (f, i) { return '<a href="' + href(f.slug) + '" class="' + (i === 0 ? "active" : "") + '">' + f.n + ". " + esc(f.title) + "<span>" + esc(f.part) + "</span></a>"; }).join("")
      : '<div class="empty">No chapters match “' + esc(q) + "”</div>";
    results.classList.add("open");
  }
  input.addEventListener("input", runSearch);
  input.addEventListener("focus", runSearch);
  input.addEventListener("keydown", function (e) {
    var links = results.querySelectorAll("a");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!links.length) return;
      active = (active + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
      links.forEach(function (a, i) { a.classList.toggle("active", i === active); });
    } else if (e.key === "Enter" && links[active]) {
      window.location.href = links[active].href;
    } else if (e.key === "Escape") {
      input.blur(); results.classList.remove("open");
    }
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".search-wrap")) results.classList.remove("open"); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement !== input && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
      e.preventDefault(); input.focus();
    }
  });
})();
