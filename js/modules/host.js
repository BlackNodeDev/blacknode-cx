/* host.js — Host space: give a saved game a share code and link (preview: saved on this device only) · lineage: Eve Black (Grok Bot) · 14 Dec 2026 */
(function(){
  var BN = window.BN;
  function code(){ var c = "BN-", a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; var r = new Uint8Array(6); crypto.getRandomValues(r); for (var i = 0; i < 6; i++) { c += a[r[i] % a.length]; if (i === 2) c += "-"; } return c; }
  function render(el){
    if (!BN.auth.current()) { BN.gate(el, "Host"); return; }
    var u = BN.auth.current(), scenes = BN.store.get("scenes_" + u.id, {}), hosted = BN.store.get("hosted", []).filter(function(h){ return h.owner === u.id; });
    var base = location.origin + location.pathname;
    el.innerHTML = "<div class='wrap page'><p class='mono'>Host · members · preview</p><h1 class='page-h'>Host <span class='l2'>&amp; share</span></h1><p class='lede'>Pick a game, get a share code and a link, send it to your friends.</p>" +
      "<section class='card'><span class='chip pv'>Preview</span><h2 style='margin-top:8px'>Share a game</h2><p>In this preview, codes are saved on this device only — real hosting comes with real accounts.</p>" +
      "<label class='field'><span>Game</span><select id='hoGame'><option value='Orb Run (starter)'>Orb Run (starter)</option>" + Object.keys(scenes).map(function(k){ return "<option>" + BN.esc(k) + "</option>"; }).join("") + "</select></label>" +
      "<label class='field'><span>Who can play</span><select id='hoWho'><option>Friends with the link</option><option>Only me</option></select></label>" +
      "<div class='row'><button class='btn primary' type='button' id='hoMake'>Create share code</button></div><div class='ok' id='hoMsg' role='status'></div></section>" +
      "<section class='card'><h2>Your hosted games</h2>" + (hosted.length ? hosted.map(function(h){ var link = base + "#/play?code=" + h.code; return "<div style='border-top:1px solid var(--line);padding:12px 0'><b>" + BN.esc(h.title) + "</b><div class='chips'><span class='chip pv'>" + h.code + "</span><span class='chip'>" + BN.esc(h.who) + "</span></div><div class='row' style='margin-top:6px'><button class='btn small' type='button' data-copy='" + BN.esc(link) + "'>Copy link</button><a class='btn small ghost' href='#/play?code=" + h.code + "'>Open</a><button class='btn small ghost' type='button' data-del='" + h.code + "'>Stop hosting</button></div></div>"; }).join("") : "<p>Nothing hosted yet.</p>") + "</section></div>";
    BN.$("#hoMake", el).addEventListener("click", function(){
      var all = BN.store.get("hosted", []), c = code();
      all.push({ code: c, title: BN.$("#hoGame", el).value, who: BN.$("#hoWho", el).value, owner: u.id, at: Date.now() });
      BN.store.set("hosted", all); render(el); BN.$("#hoMsg", el).textContent = "Share code " + c + " created.";
    });
    el.onclick = function(e){
      var c = e.target.closest("[data-copy]"); if (c) { (navigator.clipboard ? navigator.clipboard.writeText(c.dataset.copy) : Promise.reject()).then(function(){ c.textContent = "Copied"; }, function(){ prompt("Copy this link", c.dataset.copy); }); }
      var d = e.target.closest("[data-del]"); if (d) { BN.store.set("hosted", BN.store.get("hosted", []).filter(function(h){ return h.code !== d.dataset.del; })); render(el); }
    };
  }
  BN.register({ id: "host", route: "host", mount: render, onAuth: function(){ render(document.getElementById("app")); } });
})();
