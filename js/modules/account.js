/* account.js — sign in, create account, demo account, or continue as guest (preview accounts saved on this device) · lineage: Eve Black (Grok Bot) · 14 Dec 2026 */
(function(){
  var BN = window.BN;
  function next(r){ return r.query.next && r.query.next.charAt(0) === "#" ? r.query.next : "#/chat"; }
  function render(el, r){
    var u = BN.auth.current(), guest = BN.auth.isGuest();
    if (u) {
      el.innerHTML = "<div class='wrap page'><p class='mono'>Account</p><h1 class='page-h'>Signed <span class='l2'>in</span></h1><section class='card'><h2>" + BN.esc(u.name) + "</h2><p>Preview account on this device. You get the members chat, and you can make and host games.</p><div class='row'><a class='btn primary' href='#/profiles/me'>Your profile</a><a class='btn' href='#/chat'>Members chat</a><button class='btn ghost' id='acOut' type='button'>Sign out</button></div></section></div>";
      BN.$("#acOut", el).addEventListener("click", function(){ BN.auth.signOut(); BN.go("#/home"); });
      return;
    }
    var saved = BN.auth.accounts();
    el.innerHTML = "<div class='wrap page' style='max-width:620px'><p class='mono'>Account · preview</p><h1 class='page-h'>Sign <span class='l2'>in</span></h1>" +
      "<p class='lede'>" + (guest ? "You're browsing as a guest. " : "") + "Accounts in this preview are saved only on this device, with no password. Real sign-in comes later.</p>" +
      "<section class='card'><div class='modebar' role='tablist' style='margin-top:0'><button type='button' class='sel' data-t='in' role='tab'>Sign in</button><button type='button' data-t='up' role='tab'>Create account</button></div>" +
      "<form id='acIn'><label class='field'><span>Display name</span><input type='text' id='acInName' autocomplete='nickname' placeholder='Your display name' required></label><div class='row'><button class='btn primary' type='submit'>Sign in</button></div></form>" +
      "<form id='acUp' class='hidden'><label class='field'><span>Display name</span><input type='text' id='acUpName' autocomplete='nickname' placeholder='Pick a display name' required></label><label class='field'><span>Email (optional)</span><input type='email' id='acUpEmail' autocomplete='email' placeholder='Not sent anywhere'></label><div class='row'><button class='btn primary' type='submit'>Create account</button></div></form>" +
      "<div class='hint' id='acErr' role='alert'></div>" +
      (saved.length ? "<h3>On this device</h3><div class='row' id='acSaved' style='margin-top:6px'>" + saved.map(function(a){ return "<button class='btn small' type='button' data-id='" + BN.esc(a.id) + "'>" + BN.esc(a.name) + "</button>"; }).join("") + "</div>" : "") +
      "<div class='row'><button class='btn' type='button' id='acDemo'>Use the demo account</button>" + (guest ? "" : "<button class='btn ghost' type='button' id='acGuest'>Continue as guest</button>") + "</div>" +
      "<p class='note' style='margin-top:12px'>Guests can play, browse the Catalog, read the Docs and News, and use the guest chat. Members also get the members chat, Make and Host.</p></section></div>";
    var err = BN.$("#acErr", el);
    function ok(){ BN.go(next(r)); }
    function attempt(fn){ try { fn(); ok(); } catch (e) { err.textContent = e.message; } }
    BN.$$("[data-t]", el).forEach(function(b){ b.addEventListener("click", function(){ BN.$$("[data-t]", el).forEach(function(x){ x.classList.toggle("sel", x === b); }); BN.$("#acIn", el).classList.toggle("hidden", b.dataset.t !== "in"); BN.$("#acUp", el).classList.toggle("hidden", b.dataset.t !== "up"); err.textContent = ""; }); });
    BN.$("#acIn", el).addEventListener("submit", function(e){ e.preventDefault(); attempt(function(){ BN.auth.signIn(BN.$("#acInName", el).value); }); });
    BN.$("#acUp", el).addEventListener("submit", function(e){ e.preventDefault(); attempt(function(){ BN.auth.signUp(BN.$("#acUpName", el).value, BN.$("#acUpEmail", el).value); }); });
    BN.$("#acDemo", el).addEventListener("click", function(){ attempt(function(){ BN.auth.demo(); }); });
    var g = BN.$("#acGuest", el); if (g) g.addEventListener("click", function(){ BN.auth.guest(); BN.go("#/home"); });
    var s = BN.$("#acSaved", el); if (s) s.addEventListener("click", function(e){ var b = e.target.closest("[data-id]"); if (b) attempt(function(){ BN.auth.signIn(b.dataset.id); }); });
  }
  BN.register({ id: "account", route: "signin", alias: ["account"], mount: render });
})();
