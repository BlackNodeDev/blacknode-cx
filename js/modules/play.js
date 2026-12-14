/* play.js — Play space: the game library. Cards are built from games/games.json; games launch through the console boot screen · lineage: Eve Black (Grok Bot) · 14 Dec 2026 */
(function(){
  var BN = window.BN;
  function art(g){
    if (g.thumb) return "<div class='thumb' role='img' aria-label='" + BN.esc(g.title) + " artwork' style=\"background-image:url('" + BN.esc(g.thumb) + "')\"></div>";
    return "<div style='aspect-ratio:3/4;border-radius:14px;border:1px solid var(--line2);background:radial-gradient(60% 50% at 30% 70%,rgba(255,46,154,.5),transparent 70%),radial-gradient(60% 50% at 75% 30%,rgba(0,229,255,.45),transparent 70%),#06060e;display:grid;place-items:center;font-family:Sora,sans-serif;font-style:italic;font-weight:800;text-transform:uppercase;font-size:19px;text-align:center;line-height:.95'>" + (g.art || BN.esc(g.title)) + "</div>";
  }
  function card(g, first){
    return "<section class='card' data-game='" + BN.esc(g.id) + "'><div class='card-head'><span class='chip pv'>" + BN.esc(g.chip || g.sub || "Game") + "</span><span class='chip'>" + BN.esc(g.tags || "") + "</span></div>" +
      (g.thumb ? "<img class='game-thumb' src='" + BN.esc(g.thumb) + "' alt='" + BN.esc(g.title) + " in-game screenshot' width='720' height='540' loading='lazy' decoding='async'>" : "") +
      "<h2 style='margin-top:12px'>" + BN.esc(g.title) + "</h2>" +
      "<div class='hm-game' style='margin-top:6px'>" +
      "<div><p style='margin:0'><b>" + BN.esc(g.blurb || "") + "</b></p><p style='margin:6px 0 0'>" + BN.esc(g.desc || "") + "</p><p class='note'>By " + BN.esc(g.by || "Blacknode") + (g.note ? " · " + BN.esc(g.note) : "") + "</p></div></div>" +
      "<div class='row'><button class='btn primary' type='button' data-play='" + BN.esc(g.id) + "'" + (first ? " id='plPlay'" : "") + ">▶ Play</button>" +
      (g.make ? "<a class='btn' href='#/make?scene=starter'>Open in Make</a>" : "") +
      (g.download ? "<a class='btn' href='" + BN.esc(g.download) + "' download='" + BN.esc(g.downloadName || "") + "' data-dl='" + BN.esc(g.id) + "'>⬇ Download</a>" : "") + "</div></section>";
  }
  BN.register({ id: "play", route: "play", alias: ["games", "vault"], mount: function(el, r){
    var hosted = BN.store.get("hosted", []);
    var code = r.query.code, hit = code ? hosted.filter(function(h){ return h.code === code; })[0] : null;
    function build(){
      var list = BN.gameList || [BN.games.starter];
      el.innerHTML = "<div class='wrap page'><p class='mono'>Play · Game Vault</p><h1 class='page-h'>Play <span class='l2'>games</span></h1><p class='lede'>Tap Play: the console boots, then the game runs full screen. No download needed.</p>" +
        (code ? "<section class='card'><h2>Share code " + BN.esc(code) + "</h2><p>" + (hit ? "“" + BN.esc(hit.title) + "” was hosted on this device. In the preview, shared games open the starter player." : "That code isn't on this device. In the preview, share codes only work on the device that made them.") + "</p>" + (hit ? "<div class='row'><button class='btn primary' type='button' data-play='starter'>▶ Play</button></div>" : "") + "</section>" : "") +
        list.map(function(g, i){ return card(g, i === 0); }).join("") +
        "<section class='card'><h2>More games</h2><p>Games people make and host land here after a quick review. Every game here runs on the same Blacknode engine, each in its own folder.</p><div class='row'><a class='btn ghost' href='#/build'>How to add yours</a></div></section></div>";
    }
    build();
    BN.gamesReady.then(function(){ if (el.isConnected && (BN.gameList || []).length > 1) build(); });
    el.onclick = function(e){ var b = e.target.closest("[data-play]"); if (b) BN.launchGame(b.dataset.play); };
  } });
})();
