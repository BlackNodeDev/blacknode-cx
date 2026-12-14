/* play.js — Play space: the game library. Games launch through the console boot screen · lineage: Eve Black (Grok Bot) · 14 Dec 2026 */
(function(){
  var BN = window.BN;
  BN.register({ id: "play", route: "play", alias: ["games", "vault"], mount: function(el, r){
    var g = BN.games.starter, hosted = BN.store.get("hosted", []);
    var code = r.query.code, hit = code ? hosted.filter(function(h){ return h.code === code; })[0] : null;
    el.innerHTML = "<div class='wrap page'><p class='mono'>Play · Game Vault</p><h1 class='page-h'>Play <span class='l2'>games</span></h1><p class='lede'>Tap Play: the console boots, then the game runs full screen. No downloads.</p>" +
      (code ? "<section class='card'><h2>Share code " + BN.esc(code) + "</h2><p>" + (hit ? "“" + BN.esc(hit.title) + "” was hosted on this device. In the preview, shared games open the starter player." : "That code isn't on this device. In the preview, share codes only work on the device that made them.") + "</p>" + (hit ? "<div class='row'><button class='btn primary' type='button' data-play='starter'>▶ Play</button></div>" : "") + "</section>" : "") +
      "<section class='card'><div class='card-head'><div><span class='chip pv'>Starter template</span><h2 style='margin-top:8px'>" + BN.esc(g.title) + "</h2></div><span class='chip'>3D · touch + keys</span></div>" +
      "<div class='hm-game' style='display:grid;grid-template-columns:110px 1fr;gap:14px;align-items:center;margin-top:8px'><div style='aspect-ratio:3/4;border-radius:14px;border:1px solid var(--line2);background:radial-gradient(60% 50% at 30% 70%,rgba(255,46,154,.5),transparent 70%),radial-gradient(60% 50% at 75% 30%,rgba(0,229,255,.45),transparent 70%),#06060e;display:grid;place-items:center;font-family:Sora,sans-serif;font-style:italic;font-weight:800;text-transform:uppercase;font-size:19px;text-align:center;line-height:.95'>Orb<br>Run</div>" +
      "<div><p style='margin:0'>" + BN.esc(g.desc) + "</p><p class='note'>By " + BN.esc(g.by) + " · plays offline once loaded</p></div></div>" +
      "<div class='row'><button class='btn primary' type='button' data-play='starter' id='plPlay'>▶ Play</button><a class='btn' href='#/make?scene=starter'>Open in Make</a></div></section>" +
      "<section class='card'><h2>More games</h2><p>Games people make and host land here after a quick review. The vault opens with the starter while the preview runs.</p><div class='row'><a class='btn ghost' href='#/build'>How to add yours</a></div></section></div>";
    el.onclick = function(e){ var b = e.target.closest("[data-play]"); if (b) BN.launchGame(b.dataset.play); };
  } });
})();
