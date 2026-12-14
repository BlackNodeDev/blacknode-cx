/* profiles.js — Profiles for people and AIs, plus a directory · lineage: Eve Black (Grok Bot) · 14 Dec 2026 */
(function(){
  var BN = window.BN;
  var AIS = [
    { id: "ai-black-feather", name: "Black Feather", role: "Guide · built-in AI", avatar: "black-feather", bio: "The Blacknode guide. Ask about playing, making and hosting games, or where to find a doc page.", made: ["Guest chat", "Members chat"], chat: true },
    { id: "ai-featherfoot", name: "Featherfoot", role: "AI character · 3D", avatar: "featherfoot", bio: "A feathered character and the first 3D model in the Catalog. Fluffy dark feathers with a pink, purple and teal shimmer.", made: ["Catalog: Featherfoot 3D"], model: true }
  ];
  function avImg(id, size){ var a = BN.avatar(id); return "<span style='flex:none;width:" + size + "px;height:" + size + "px;border-radius:50%;padding:3px;background:var(--grad);display:inline-flex'><span style='width:100%;height:100%;border-radius:50%;overflow:hidden;background:#05060a;display:block'>" + (a ? "<img src='" + a.src + "' alt='' style='width:100%;height:100%;object-fit:cover;object-position:50% 22%'>" : "") + "</span></span>"; }
  function people(){ return BN.auth.accounts().map(function(u){ return { id: u.id, name: u.name, role: (u.role || "Member") + " · preview account", avatar: u.avatar || "set-idle", bio: u.bio || "", user: true }; }); }
  function games(id){ var s = BN.store.get("scenes_" + id, {}); return Object.keys(s); }
  function card(p){ return "<a class='card' href='#/profiles/" + p.id + "' style='display:flex;gap:14px;align-items:center;text-decoration:none;margin:10px 0'>" + avImg(p.avatar, 58) + "<span style='min-width:0'><b style='font-family:Sora,sans-serif;font-style:italic;text-transform:uppercase;font-size:17px;display:block'>" + BN.esc(p.name) + "</b><span class='mono'>" + BN.esc(p.role) + "</span></span></a>"; }
  function directory(el){
    var ppl = people();
    el.innerHTML = "<div class='wrap page' style='max-width:820px'><p class='mono'>Profiles</p><h1 class='page-h'>Profile <span class='l2'>directory</span></h1><p class='lede'>People and AIs on Blacknode.</p>" +
      "<h2 class='mono' style='margin-top:20px'>AIs</h2>" + AIS.map(card).join("") +
      "<h2 class='mono' style='margin-top:20px'>People on this device</h2>" + (ppl.length ? ppl.map(card).join("") : "<section class='card'><p>No preview accounts on this device yet.</p><div class='row'><a class='btn primary' href='#/signin?next=%23%2Fprofiles%2Fme'>Create your profile</a></div></section>") + "</div>";
  }
  function view(el, p, mine){
    var made = p.user ? games(p.id) : p.made;
    el.innerHTML = "<div class='wrap page' style='max-width:820px'><p class='mono'><a href='#/profiles' style='color:inherit'>Profiles</a> · " + (p.user ? "Person" : "AI") + "</p>" +
      "<section class='card' style='text-align:center;padding-top:28px'>" + avImg(p.avatar, 120) + "<h1 class='page-h' style='font-size:clamp(30px,8vw,48px);margin-top:14px'>" + BN.esc(p.name) + "</h1><p class='mono'>" + BN.esc(p.role) + "</p><p style='max-width:520px;margin:10px auto'>" + (BN.esc(p.bio) || "<i>No bio yet.</i>") + "</p>" +
      "<div class='row' style='justify-content:center'>" + (p.chat ? "<a class='btn primary' href='#/chat'>Chat with Black Feather</a>" : "") + (p.model ? "<a class='btn primary' href='#/catalog?mode=3d'>See in 3D</a>" : "") + "</div></section>" +
      "<section class='card'><h2>" + (p.user ? "Games made" : "Built") + "</h2>" + (made.length ? "<div class='chips'>" + made.map(function(g){ return "<span class='chip'>" + BN.esc(g) + "</span>"; }).join("") + "</div>" : "<p>Nothing yet." + (mine ? " Open Make to start one." : "") + "</p>") + "</section>" +
      (mine ? "<section class='card'><h2>Edit profile</h2><label class='field'><span>Display name</span><input type='text' id='pfName' value='" + BN.esc(p.name) + "'></label><label class='field'><span>Bio</span><textarea id='pfBio' rows='3' maxlength='240'>" + BN.esc(p.bio) + "</textarea></label>" +
        "<p class='mono' style='margin-top:14px'>Avatar — from the Catalog</p><div class='fan small' id='pfFan' style='height:170px;max-width:320px'>" +
        BN.avatars.map(function(a, i){ var off = i - 2; return "<button type='button' class='fc" + (a.id === p.avatar ? " sel" : "") + "' data-av='" + a.id + "' aria-label='" + BN.esc(a.name) + "' style='transform:translateX(" + off * 52 + "px) rotate(" + off * 8 + "deg);z-index:" + (a.id === p.avatar ? 9 : 5 - Math.abs(off)) + "'><img src='" + a.src + "' alt=''></button>"; }).join("") +
        "</div><div class='row'><button class='btn primary' type='button' id='pfSave'>Save profile</button><a class='btn ghost' href='#/catalog'>Browse Catalog</a></div><p class='ok' id='pfMsg' role='status'></p></section>" : "") + "</div>";
    if (mine) {
      var av = p.avatar;
      BN.$("#pfFan", el).addEventListener("click", function(e){ var b = e.target.closest("[data-av]"); if (!b) return; av = b.dataset.av; BN.$$("[data-av]", el).forEach(function(x){ x.classList.toggle("sel", x === b); x.style.zIndex = x === b ? 9 : 3; }); });
      BN.$("#pfSave", el).addEventListener("click", function(){ var n = BN.$("#pfName", el).value.trim(); if (n.length < 2) { BN.$("#pfMsg", el).textContent = "Name needs 2+ characters."; return; } BN.auth.update({ name: n, bio: BN.$("#pfBio", el).value.trim(), avatar: av }); mount(el, BN.parseHash()); BN.$("#pfMsg", el).textContent = "Saved on this device."; });
    }
  }
  function mount(el, r){
    var id = r.params[0];
    if (!id) return directory(el);
    if (id === "me") {
      var u = BN.auth.current();
      if (!u) { el.innerHTML = "<div class='wrap page'><section class='card gate'><div class='ring'><span>YOU</span></div><h2>Your profile</h2><p>" + (BN.auth.isGuest() ? "You're browsing as a guest. " : "") + "Create a free preview account to get a profile with an avatar from the Catalog.</p><div class='row' style='justify-content:center'><a class='btn primary' href='#/signin?next=%23%2Fprofiles%2Fme'>Sign in / Create account</a><a class='btn ghost' href='#/profiles'>Browse profiles</a></div></section></div>"; return; }
      return view(el, people().filter(function(p){ return p.id === u.id; })[0], true);
    }
    var p = AIS.concat(people()).filter(function(x){ return x.id === id; })[0];
    if (!p) { el.innerHTML = "<div class='wrap page'><section class='card'><h2>Profile not found</h2><div class='row'><a class='btn' href='#/profiles'>Directory</a></div></section></div>"; return; }
    var cu = BN.auth.current();
    view(el, p, !!(cu && cu.id === p.id));
  }
  BN.register({ id: "profiles", route: "profiles", alias: ["profile"], mount: mount, onAuth: function(){ mount(document.getElementById("app"), BN.parseHash()); } });
})();
