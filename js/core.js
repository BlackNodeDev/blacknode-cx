/* core.js — shared helpers, device storage and preview accounts · lineage: Eve Black (Grok Bot) · 14 Dec 2026
   Accounts are front-end demo accounts saved only on this device. There is no real sign-in yet. */
(function(){
  var BN = window.BN = window.BN || {};
  BN.$ = function(sel, el){ return (el || document).querySelector(sel); };
  BN.$$ = function(sel, el){ return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  BN.esc = function(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); };
  BN.store = {
    get: function(k, d){ try { var v = localStorage.getItem("bnx_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function(k, v){ try { localStorage.setItem("bnx_" + k, JSON.stringify(v)); } catch (e) {} },
    del: function(k){ try { localStorage.removeItem("bnx_" + k); } catch (e) {} }
  };
  var listeners = [];
  BN.on = function(fn){ listeners.push(fn); };
  BN.emit = function(type, data){ listeners.forEach(function(fn){ try { fn(type, data); } catch (e) { console.warn(e); } }); };
  BN.initials = function(name){ var p = String(name || "?").trim().split(/\s+/); return ((p[0] || "?").charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : "")).toUpperCase(); };

  /* Catalog items double as avatars for profiles. */
  BN.avatars = [
    { id: "black-feather", name: "Black Feather", src: "img/black-feather.webp", kind: "Guide" },
    { id: "featherfoot", name: "Featherfoot", src: "img/featherfoot.webp", kind: "3D model" },
    { id: "set-idle", name: "Midnight Iridescent — Idle", src: "img/set-idle.webp", kind: "Avatar set" },
    { id: "set-wave", name: "Midnight Iridescent — Wave", src: "img/set-wave.webp", kind: "Avatar set" },
    { id: "set-magic", name: "Midnight Iridescent — Magic Moment", src: "img/set-magic.webp", kind: "Avatar set" }
  ];
  BN.avatar = function(id){ for (var i = 0; i < BN.avatars.length; i++) if (BN.avatars[i].id === id) return BN.avatars[i]; return null; };

  /* Guest mode lasts for this browser tab only (sessionStorage), so coming back to the site shows the normal welcome choice.
     Members stay signed in on this device as before. Old "remembered guest" flags saved by earlier versions are cleared. */
  try { localStorage.removeItem("bnx_guest"); } catch (e) {}
  function guestFlag(v){
    try {
      if (v === undefined) return sessionStorage.getItem("bnx_guest") === "1";
      if (v) sessionStorage.setItem("bnx_guest", "1"); else sessionStorage.removeItem("bnx_guest");
    } catch (e) { return false; }
  }

  /* Preview accounts: member, guest, or not chosen yet. */
  BN.auth = {
    accounts: function(){ return BN.store.get("accounts", []); },
    save: function(list){ BN.store.set("accounts", list); },
    current: function(){ var id = BN.store.get("session", null); if (!id) return null; var l = this.accounts(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; },
    isGuest: function(){ return !this.current() && guestFlag(); },
    mode: function(){ return this.current() ? "member" : (this.isGuest() ? "guest" : "none"); },
    signUp: function(name, email){
      name = String(name || "").trim();
      if (name.length < 2) throw new Error("Pick a display name with at least 2 characters.");
      var l = this.accounts();
      for (var i = 0; i < l.length; i++) if (l[i].name.toLowerCase() === name.toLowerCase()) throw new Error("That name is already saved on this device. Sign in instead.");
      var u = { id: "u_" + Date.now().toString(36), name: name, email: String(email || "").trim(), created: new Date().toISOString(), avatar: "set-idle", bio: "", role: "Member" };
      l.push(u); this.save(l); this._start(u); return u;
    },
    signIn: function(nameOrId){
      var q = String(nameOrId || "").trim().toLowerCase(), l = this.accounts();
      for (var i = 0; i < l.length; i++) if (l[i].id === nameOrId || l[i].name.toLowerCase() === q) { this._start(l[i]); return l[i]; }
      throw new Error("No preview account with that name on this device yet. Create one, or use the demo account.");
    },
    demo: function(){
      var l = this.accounts(), u = null;
      for (var i = 0; i < l.length; i++) if (l[i].id === "u_demo") u = l[i];
      if (!u) { u = { id: "u_demo", name: "Demo Member", email: "", created: new Date().toISOString(), avatar: "set-wave", bio: "Trying out the Blacknode preview.", role: "Member", demo: true }; l.push(u); this.save(l); }
      this._start(u); return u;
    },
    update: function(patch){ var u = this.current(); if (!u) return null; var l = this.accounts(); for (var i = 0; i < l.length; i++) if (l[i].id === u.id) { for (var k in patch) l[i][k] = patch[k]; u = l[i]; } this.save(l); BN.emit("auth", this.mode()); return u; },
    guest: function(){ BN.store.del("session"); guestFlag(true); BN.emit("auth", "guest"); },
    signOut: function(){ BN.store.del("session"); guestFlag(false); BN.emit("auth", "none"); },
    _start: function(u){ BN.store.set("session", u.id); guestFlag(false); BN.emit("auth", "member"); }
  };
  BN.settings = function(){ return BN.store.get("settings", { calm: false, skipBoot: false }); };
  BN.applySettings = function(){ document.body.classList.toggle("calm", !!BN.settings().calm || window.matchMedia("(prefers-reduced-motion: reduce)").matches); };

  /* Sign-in prompt for spaces that need an account (Make, Host). */
  BN.gate = function(el, what){
    el.innerHTML = "<div class='wrap page'><section class='card gate'><div class='ring'><span>LOCKED</span></div>" +
      "<h2>" + BN.esc(what) + " needs an account</h2><p>Guests can play, browse the Catalog and read the Docs. To " + BN.esc(what.toLowerCase()) + ", sign in or create a free preview account. It's saved only on this device.</p>" +
      "<div class='row' style='justify-content:center'><a class='btn primary' href='#/signin?next=" + encodeURIComponent(location.hash) + "'>Sign in / Create account</a><a class='btn ghost' href='#/play'>Play as guest</a></div></section></div>";
  };
  BN.applySettings();
})();
