/* catalog.js — Catalog space: Avatar Codex becomes the Catalog. Avatar sets as a fanned card stack, plus Featherfoot in 3D · lineage: Eve Black (Grok Bot) · 14 Dec 2026 */
(function(){
  var BN = window.BN, viewer = null;
  var SETS = ["set-idle", "set-wave", "set-magic"];
  var CSS = ".ct-stage{margin-top:12px;border-radius:18px;border:1px solid var(--line);aspect-ratio:4/5;max-height:62vh;width:100%;position:relative;overflow:hidden;display:grid;place-items:center;background:radial-gradient(60% 42% at 18% 78%,rgba(255,46,154,.30),transparent 70%),radial-gradient(60% 42% at 84% 74%,rgba(0,229,255,.26),transparent 70%),radial-gradient(75% 55% at 50% 26%,rgba(178,107,255,.30),transparent 70%),#040409}" +
    ".ct-stage img{width:100%;height:100%;object-fit:cover;object-position:50% 30%}" +
    ".ct-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none}" +
    ".ct-status{position:absolute;left:12px;right:12px;bottom:12px;z-index:3;text-align:center;font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#e3e3ef;background:rgba(0,0,0,.62);border:1px solid var(--line2);border-radius:12px;padding:9px 12px}" +
    ".ct-name{display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap;margin-top:12px}.ct-name b{font-family:Sora,sans-serif;font-style:italic;font-size:18px;text-transform:uppercase}" +
    ".fan .fc{cursor:pointer}";
  var pick = "set-magic";
  function fanHtml(){
    var n = SETS.length;
    return SETS.map(function(id, i){
      var a = BN.avatar(id), mid = (n - 1) / 2, off = i - mid, isSel = id === pick;
      return "<button type='button' class='fc" + (isSel ? " sel" : "") + "' data-pick='" + id + "' aria-label='" + BN.esc(a.name) + "' aria-pressed='" + isSel + "' style='transform:translateX(" + off * 78 + "px) translateY(" + Math.abs(off) * 10 + "px) rotate(" + off * 12 + "deg);z-index:" + (isSel ? 5 : 3 - Math.abs(off)) + "'><img src='" + a.src + "' alt=''><span class='cap'>" + BN.esc(a.name.split("— ")[1]) + "</span></button>";
    }).join("");
  }
  function useBtn(id){ var u = BN.auth.current(); if (!u) return "<a class='btn' href='#/signin?next=%23%2Fcatalog'>Sign in to use as avatar</a>"; return u.avatar === id ? "<button class='btn' type='button' disabled>Your avatar ✓</button>" : "<button class='btn' type='button' data-use='" + id + "'>Use as avatar</button>"; }
  function render(el, mode){
    if (viewer) { viewer.dispose(); viewer = null; }
    var a = BN.avatar(pick);
    el.innerHTML = "<style>" + CSS + "</style><div class='wrap page'><p class='mono'>Catalog · Season 01 — Midnight Iridescent</p><h1 class='page-h'>The <span class='l2'>Catalog</span></h1><p class='lede'>Avatars and 3D models for your profile and your games. It starts here — more drops land each season.</p>" +
      "<div class='modebar' role='tablist' aria-label='Catalog view'><button type='button' role='tab' data-mode='sets' class='" + (mode === "3d" ? "" : "sel") + "' aria-selected='" + (mode !== "3d") + "'>Avatar sets</button><button type='button' role='tab' data-mode='3d' class='" + (mode === "3d" ? "sel" : "") + "' aria-selected='" + (mode === "3d") + "' id='ct3d'>3D</button></div>" +
      "<div class='stats'><div class='stat'><b>" + SETS.length + "</b><span>Avatar sets</span></div><div class='stat'><b>1</b><span>3D models</span></div><div class='stat'><b>1</b><span>Guide</span></div></div>" +
      (mode === "3d" ?
        "<section class='card'><div class='card-head'><div><h2>Featherfoot</h2><p>Drag to orbit, pinch to zoom.</p></div><span class='chip pv'>3D model</span></div><div class='ct-stage' id='ctStage'><div class='ct-status' id='ctStatus' role='status'>Loading…</div></div>" +
        "<div class='ct-name'><b id='ctName'>Featherfoot</b><span class='mono' id='ctMeta'></span></div><div class='row'><button class='btn' type='button' id='ctSpin' aria-pressed='false'>Auto-spin</button><button class='btn' type='button' id='ctReset'>Reset view</button>" + useBtn("featherfoot") + "</div></section>"
      :
        "<div class='grid2'><section class='card'><div class='card-head'><div><h2>Avatar sets</h2><p>Tap a card to put it on stage.</p></div><span class='chip'>" + SETS.length + " looks</span></div><div class='fan' id='ctFan'>" + fanHtml() + "</div></section>" +
        "<section class='card'><h2>On stage</h2><div class='ct-stage'><img src='" + a.src + "' alt='" + BN.esc(a.name) + "'></div><div class='ct-name'><b>" + BN.esc(a.name.split(" — ")[1]) + "</b><span class='mono'>Midnight Iridescent</span></div><div class='row'>" + useBtn(pick) + "<a class='btn ghost' href='#/catalog?mode=3d'>Featherfoot in 3D</a></div></section></div>" +
        "<section class='card'><h2>Black Feather</h2><div style='display:flex;gap:14px;align-items:center'><span class='bf-ring' style='border-radius:50%;padding:2px;background:var(--grad);display:inline-flex;flex:none'><img src='img/black-feather.webp' width='64' height='64' alt='' style='border-radius:50%;background:#05060a'></span><p style='margin:0'>The built-in guide. Its icon sits in the top bar — tap it any time to chat.</p></div><div class='row'>" + useBtn("black-feather") + "</div></section>") +
      "<p class='ok' id='ctMsg' role='status'></p></div>";
    el.onclick = function(e){
      var m = e.target.closest("[data-mode]"); if (m) { BN.go(m.dataset.mode === "3d" ? "#/catalog?mode=3d" : "#/catalog"); return; }
      var p = e.target.closest("[data-pick]"); if (p) { pick = p.dataset.pick; render(el, "sets"); return; }
      var u = e.target.closest("[data-use]"); if (u) { BN.auth.update({ avatar: u.dataset.use }); render(el, mode); BN.$("#ctMsg", el).textContent = "Avatar updated on your profile."; }
    };
    if (mode === "3d") {
      var st = BN.$("#ctStatus", el);
      import(new URL("js/viewer3d.js", document.baseURI).href).then(function(mod){
        var stage = BN.$("#ctStage", el); if (!stage) return;
        viewer = mod.createViewer(stage, { status: function(t){ st.textContent = t; st.classList.toggle("hidden", !t); }, loaded: function(n, meta){ BN.$("#ctName", el).textContent = n; BN.$("#ctMeta", el).textContent = meta; window.__ffLoaded = true; } });
        viewer.load(mod.MODELS[0]);
        var spin = BN.$("#ctSpin", el), on = false;
        spin.addEventListener("click", function(){ on = !on; viewer.spin(on); spin.setAttribute("aria-pressed", on); spin.classList.toggle("primary", on); });
        BN.$("#ctReset", el).addEventListener("click", function(){ on = false; spin.classList.remove("primary"); viewer.reset(); });
      }).catch(function(){ st.textContent = "3D needs a newer browser."; });
    }
  }
  BN.register({ id: "catalog", route: "catalog", alias: ["codex"],
    mount: function(el, r){ render(el, r.query.mode === "3d" ? "3d" : "sets"); },
    unmount: function(){ if (viewer) { viewer.dispose(); viewer = null; } },
    onAuth: function(){ render(document.getElementById("app"), BN.parseHash().query.mode === "3d" ? "3d" : "sets"); }
  });
})();
