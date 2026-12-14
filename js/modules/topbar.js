/* topbar.js — permanent top bar: drawer button, logo, console search, Docs, Black Feather (opens chat), Settings, Account · lineage: Eve Black (Grok Bot) · 14 Dec 2026 */
(function(){
  var BN = window.BN;
  var INDEX = [
    { t: "Orb Run — starter template", k: "Game", h: "#/play", w: "game demo starter template orbs 3d play" },
    { t: "Laser Dash — Black Feather", k: "Game", h: "#/play", w: "game laser dash shards philip phillip black feather bots 3d play" },
    { t: "Featherfoot (3D)", k: "Catalog", h: "#/catalog?mode=3d", w: "featherfoot 3d model avatar catalog" },
    { t: "Midnight Iridescent sets", k: "Catalog", h: "#/catalog", w: "avatar set idle wave magic midnight iridescent catalog" },
    { t: "Black Feather", k: "Profile", h: "#/profiles/ai-black-feather", w: "black feather guide assistant ai profile chat" },
    { t: "Getting started", k: "Docs", h: "#/docs/start", w: "docs start guide help how" },
    { t: "Playing games", k: "Docs", h: "#/docs/play", w: "docs play games vault" },
    { t: "Making games: entities and parts", k: "Docs", h: "#/docs/make", w: "docs make ecs entity component part system scene editor" },
    { t: "Hosting and sharing", k: "Docs", h: "#/docs/host", w: "docs host share friends link code" },
    { t: "Catalog and avatars", k: "Docs", h: "#/docs/catalog", w: "docs catalog avatar 3d" },
    { t: "Accounts and guest mode", k: "Docs", h: "#/docs/accounts", w: "docs account sign in guest profile" },
    { t: "Make space", k: "Space", h: "#/make", w: "make editor build create" },
    { t: "Host space", k: "Space", h: "#/host", w: "host share publish" },
    { t: "News", k: "Space", h: "#/news", w: "news updates" },
    { t: "Profiles directory", k: "Space", h: "#/profiles", w: "profiles directory people ai users" }
  ];
  BN.searchIndex = INDEX;
  function search(q){
    q = q.trim().toLowerCase(); if (!q) return [];
    var words = q.split(/\s+/);
    return INDEX.filter(function(x){ var hay = (x.t + " " + x.k + " " + x.w).toLowerCase(); return words.every(function(w){ return hay.indexOf(w) !== -1; }); }).slice(0, 8);
  }
  function render(){
    var bar = document.getElementById("topbar");
    bar.className = "topbar";
    bar.innerHTML =
      "<button class='tb-btn' id='tbMenu' type='button' aria-label='Open menu' aria-controls='drawer'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'><path d='M4 7h16M4 12h16M4 17h16'/></svg></button>" +
      "<a class='tb-logo' href='#/home' aria-label='Blacknode home'><i></i>BN<span>&nbsp;</span></a>" +
      "<div class='tb-search' role='search'><label><b aria-hidden='true'>&gt;_</b><span class='sr'>Search games, catalog and docs</span><input id='tbQ' type='search' placeholder='search' autocomplete='off' enterkeyhint='search' aria-controls='tbRes'></label><div class='tb-results hidden' id='tbRes' role='listbox'></div></div>" +
      "<a class='tb-docs' href='#/docs'>DOCS</a>" +
      "<a class='tb-btn tb-bf' href='#/chat' aria-label='Chat with Black Feather' title='Black Feather'><img src='img/black-feather.webp' alt=''></a>" +
      "<a class='tb-btn' href='#/settings' aria-label='Settings' title='Settings'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='3'/><path d='M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z'/></svg></a>" +
      "<a class='tb-acct' id='tbAcct' href='#/signin'></a>";
    var q = document.getElementById("tbQ"), res = document.getElementById("tbRes");
    function show(){
      var v = q.value, hits = search(v);
      if (!v.trim()) { res.classList.add("hidden"); return; }
      res.innerHTML = hits.length ? hits.map(function(h){ return "<a role='option' href='" + h.h + "'><small>" + BN.esc(h.k) + "</small><span>" + BN.esc(h.t) + "</span></a>"; }).join("") : "<p>No matches for “" + BN.esc(v) + "”. Try game, avatar or docs.</p>";
      res.classList.remove("hidden");
    }
    q.addEventListener("input", show);
    q.addEventListener("focus", show);
    q.addEventListener("keydown", function(e){ if (e.key === "Enter") { var a = res.querySelector("a"); if (a) { location.hash = a.getAttribute("href"); q.blur(); } } if (e.key === "Escape") { q.value = ""; show(); q.blur(); } });
    res.addEventListener("click", function(){ q.value = ""; res.classList.add("hidden"); });
    document.addEventListener("click", function(e){ if (!e.target.closest(".tb-search")) res.classList.add("hidden"); });
    document.getElementById("tbMenu").addEventListener("click", function(){ BN.drawer && BN.drawer(true); });
    sync();
  }
  function sync(){
    var a = document.getElementById("tbAcct"); if (!a) return;
    var u = BN.auth.current();
    if (u) {
      var av = BN.avatar(u.avatar);
      a.className = "tb-acct on"; a.href = "#/profiles/me";
      a.setAttribute("aria-label", "Your profile: " + u.name);
      a.innerHTML = "<span>" + (av ? "<img src='" + av.src + "' alt=''>" : BN.esc(BN.initials(u.name))) + "</span>";
    } else {
      a.className = "tb-acct"; a.href = "#/signin";
      a.setAttribute("aria-label", BN.auth.isGuest() ? "Guest — sign in or create account" : "Sign in or create account");
      a.innerHTML = "◉ SIGN IN";
    }
  }
  BN.register({ id: "topbar", init: function(){ render(); BN.on(function(t){ if (t === "auth") sync(); }); } });
})();
