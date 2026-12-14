/* home.js — self-contained homepage module: console boot-up first, then the Avatar Codex styled home · lineage: Eve Black (Grok Bot) · 14 Dec 2026
   Everything the homepage needs (styles, boot sequence, sparkles, content) lives in this one file. */
(function(){
  var BN = window.BN;
  var CSS = "" +
    ".hm-boot{position:fixed;inset:0;z-index:70;background:#020205}" +
    ".hm-hero{position:relative;overflow:hidden;border-bottom:1px solid var(--line);isolation:isolate}" +
    ".hm-bg{position:absolute;inset:0;z-index:-3}.hm-bg img{width:100%;height:100%;object-fit:cover;object-position:68% 30%;opacity:.9}" +
    ".hm-bg::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.92) 0%,rgba(0,0,0,.6) 46%,rgba(0,0,0,.06) 80%),linear-gradient(0deg,#000 2%,transparent 36%),linear-gradient(180deg,rgba(0,0,0,.5),transparent 30%)}" +
    ".hm-smoke{position:absolute;inset:auto -10% -22% -10%;height:55%;z-index:-2;filter:blur(38px);opacity:.75;background:radial-gradient(45% 90% at 22% 60%,rgba(255,46,154,.5),transparent 70%),radial-gradient(45% 90% at 55% 40%,rgba(178,107,255,.45),transparent 70%),radial-gradient(45% 90% at 84% 60%,rgba(0,229,255,.42),transparent 70%)}" +
    ".hm-spark{position:absolute;inset:0;z-index:-1;pointer-events:none;width:100%;height:100%}" +
    ".hm-in{max-width:1180px;margin:0 auto;padding:44px 16px 34px}" +
    ".hm-in h1{font-family:Sora,sans-serif;font-style:italic;font-weight:800;font-size:clamp(50px,13vw,108px);line-height:.88;letter-spacing:-.02em;margin:16px 0 0;text-transform:uppercase;text-shadow:0 6px 44px rgba(0,0,0,.7)}" +
    ".hm-in h1 .l2{display:block;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 26px rgba(178,107,255,.45))}" +
    ".hm-lede{max-width:500px;color:#e3e3ef;font-size:16.5px;line-height:1.6;margin:14px 0 0;text-shadow:0 2px 14px rgba(0,0,0,.8)}" +
    ".hm-ctas{display:flex;gap:12px;flex-wrap:wrap;margin-top:22px}" +
    ".hm-feats{display:flex;gap:8px;flex-wrap:wrap;margin-top:20px}" +
    ".hm-feat{font-family:'JetBrains Mono',monospace;font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;background:rgba(0,0,0,.6);border:1px solid rgba(255,255,255,.18);padding:8px 11px;border-radius:999px;color:#dcdcf0}" +
    ".hm-access{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}.hm-access .btn{flex:1;min-width:150px}" +
    ".hm-spaces{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}" +
    ".hm-space{display:block;text-decoration:none;border:1px solid var(--line2);background:#0d0d18;border-radius:16px;padding:14px;min-height:96px;position:relative;overflow:hidden}" +
    ".hm-space b{font-family:Sora,sans-serif;font-style:italic;text-transform:uppercase;display:block;font-size:17px}" +
    ".hm-space span{color:var(--muted);font-size:12.5px;line-height:1.4;display:block;margin-top:4px}" +
    ".hm-space .r{position:absolute;top:10px;right:10px;font-family:'JetBrains Mono',monospace;font-size:9.5px;letter-spacing:.12em;text-transform:uppercase;padding:4px 7px;border-radius:6px;border:1px solid var(--rar);color:var(--rar)}" +
    ".hm-game{display:grid;grid-template-columns:120px 1fr;gap:14px;align-items:center}" +
    ".hm-cart{aspect-ratio:3/4;border-radius:14px;border:1px solid var(--line2);background:radial-gradient(60% 50% at 30% 70%,rgba(255,46,154,.5),transparent 70%),radial-gradient(60% 50% at 75% 30%,rgba(0,229,255,.45),transparent 70%),#06060e;display:grid;place-items:center;font-family:Sora,sans-serif;font-style:italic;font-weight:800;text-transform:uppercase;font-size:20px;text-align:center;line-height:.95}" +
    ".hm-news a{display:block;padding:10px 0;border-top:1px solid var(--line);text-decoration:none}.hm-news a:first-child{border-top:0}" +
    ".hm-news small{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.12em;color:var(--cyan);text-transform:uppercase}" +
    "@media(max-width:600px){.hm-bg img{width:78%;margin-left:30%;object-position:50% 22%}.hm-bg::after{background:linear-gradient(90deg,rgba(0,0,0,.95) 0%,rgba(0,0,0,.7) 40%,rgba(0,0,0,.1) 85%),linear-gradient(0deg,#000 2%,transparent 36%)}.hm-spaces{grid-template-columns:1fr 1fr}.hm-spaces a:last-child{grid-column:span 2}.hm-in{padding:34px 16px 28px}}";
  var LOGO_ROWS = ["█▀▄ █   ▄▀▄ ▄▀▀ █▄▀ █▄ █ ▄▀▄ █▀▄ ██▀", "█▄█ █▄▄ █▀█ ▀▄▄ █ █ █ ▀█ ▀▄▀ █▄▀ █▄▄"];
  function bootLines(){
    var y = new Date(), seed = (y.getHours() * 60 + y.getMinutes()).toString(16).toUpperCase();
    return [
      LOGO_ROWS[0], LOGO_ROWS[1], "",
      "BLACKNODE CONSOLE OS 0.1 · preview · rev " + seed,
      "checking device ............ phone/tablet ready",
      "loading spaces ............. play · make · host",
      "loading catalog ............ featherfoot 3d",
      "starting guide ............. black feather online",
      "entering home_"
    ];
  }
  var spark = 0;
  function sparkles(c){
    if (document.body.classList.contains("calm")) return;
    var x = c.getContext("2d"), W, H, ps = [], cols = ["#ff2e9a", "#b26bff", "#00e5ff", "#ffffff"];
    function size(){ W = c.width = c.offsetWidth; H = c.height = c.offsetHeight; }
    size();
    for (var i = 0; i < 60; i++) ps.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .5, s: Math.random() * .00045 + .00012, o: Math.random() * 7, co: cols[i % 4] });
    (function loop(){
      if (!c.isConnected) return;
      if (document.body.classList.contains("game-open")) { spark = requestAnimationFrame(loop); return; }
      x.clearRect(0, 0, W, H);
      ps.forEach(function(p){ p.y -= p.s; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); } p.o += .03; x.globalAlpha = .35 + Math.abs(Math.sin(p.o)) * .65; x.fillStyle = p.co; x.beginPath(); x.arc(p.x * W, p.y * H, p.r, 0, 7); x.fill(); });
      x.globalAlpha = 1; spark = requestAnimationFrame(loop);
    })();
  }
  function accessBlock(){
    var m = BN.auth.mode(), u = BN.auth.current();
    if (m === "member") return "<p class='mono' style='margin-top:16px'>Signed in · " + BN.esc(u.name) + " (preview account)</p>";
    if (m === "guest") return "<p class='mono' style='margin-top:16px'>Guest mode · <a href='#/signin' style='color:var(--pink)'>sign in</a> to make and host</p>";
    return "<div class='hm-access' id='hmAccess'><a class='btn primary' href='#/signin'>Sign in / Create account</a><button class='btn ghosty' type='button' id='hmGuest'>Continue as guest</button></div>";
  }
  function homeHtml(){
    var items = "PLAY ✦ MAKE ✦ HOST ✦ SHARE WITH FRIENDS ✦ CATALOG OPENS WITH FEATHERFOOT IN 3D ✦ ORB RUN STARTER IS LIVE ✦ PREVIEW BUILD ✦ ";
    return "<style>" + CSS + "</style>" +
      "<section class='hm-hero'><div class='hm-bg'><img src='img/set-magic.webp' alt='A black feathered plush avatar in the Midnight Iridescent look, inside a pink, purple and cyan laser ring'></div><div class='hm-smoke'></div><canvas class='hm-spark' id='hmSpark' aria-hidden='true'></canvas>" +
      "<div class='hm-in'><span class='live-pill'><span class='live-dot'></span>Preview • Season 01</span>" +
      "<h1>Blacknode <span class='l2'>Make. Play. Host.</span></h1>" +
      "<p class='hm-lede'>Make your own games, play them in the browser and host them for your friends. No downloads, phone first, and it starts with one tap.</p>" +
      "<div class='hm-ctas'><button class='btn primary skew' type='button' id='hmPlay'><span>▶ Play the demo</span></button><a class='btn ghosty skew' href='#/make'><span>Open Make</span></a></div>" +
      accessBlock() +
      "<div class='hm-feats'><span class='hm-feat'>Console boot</span><span class='hm-feat'>Entities &amp; parts</span><span class='hm-feat'>3D catalog</span><span class='hm-feat'>Share codes</span></div></div></section>" +
      "<div class='ticker' aria-hidden='true'><div class='ticker-track'><b>" + items + "</b>" + items + "</div></div>" +
      "<div class='wrap'>" +
      "<div class='stats'><div class='stat'><b>1</b><span>Games</span></div><div class='stat'><b>" + BN.avatars.length + "</b><span>Catalog items</span></div><div class='stat'><b>" + (2 + BN.auth.accounts().length) + "</b><span>Profiles</span></div></div>" +
      "<div class='grid2'><div>" +
      "<section class='card'><div class='card-head'><div><h2>Game Vault</h2><p>Featured game. It boots like a console, then plays full screen.</p></div><span class='chip pv'>Preview</span></div>" +
      "<div class='hm-game'><div class='hm-cart'>Orb<br>Run</div><div><b style='font-family:Sora,sans-serif;font-size:17px'>Orb Run</b><p style='margin:4px 0'>Run, jump and grab all 8 orbs. It's also the starter template in Make.</p><div class='row' style='margin-top:8px'><button class='btn primary small' type='button' id='hmPlay2'>▶ Play</button><a class='btn small' href='#/make?scene=starter'>Open in Make</a></div></div></div></section>" +
      "<section class='card'><h2>Spaces</h2><div class='hm-spaces'>" +
      "<a class='hm-space' href='#/play' style='--rar:var(--cyan)'><span class='r'>Open</span><b>Play</b><span>The game library</span></a>" +
      "<a class='hm-space' href='#/make' style='--rar:var(--purple)'><span class='r'>Members</span><b>Make</b><span>Build from the starter</span></a>" +
      "<a class='hm-space' href='#/host' style='--rar:var(--pink)'><span class='r'>Members</span><b>Host</b><span>Share with friends</span></a>" +
      "<a class='hm-space' href='#/profiles' style='--rar:#4da3ff'><span class='r'>Open</span><b>Profiles</b><span>People and AIs</span></a>" +
      "<a class='hm-space' href='#/news' style='--rar:var(--cyan)'><span class='r'>New</span><b>News</b><span>What's changed</span></a>" +
      "</div></section></div><div>" +
      "<section class='card'><div class='card-head'><div><h2>Catalog</h2><p>Avatars and 3D models. Featherfoot opens the Catalog in 3D.</p></div><a class='btn small' href='#/catalog'>Open</a></div>" +
      "<a class='fan' href='#/catalog' aria-label='Open the Catalog' style='display:block'>" +
      [["set-idle", -14, -70], ["set-magic", 0, 0], ["set-wave", 14, 70]].map(function(f, i){ var a = BN.avatar(f[0]); return "<span class='fc' style='transform:translateX(" + f[2] + "px) rotate(" + f[1] + "deg);z-index:" + (i === 1 ? 3 : 1) + "'><img src='" + a.src + "' alt=''><span class='cap'>" + BN.esc(a.name.split("— ")[1] || a.name) + "</span></span>"; }).join("") +
      "</a><div class='row'><a class='btn primary' href='#/catalog?mode=3d'>See Featherfoot in 3D</a></div></section>" +
      "<section class='card hm-news'><div class='card-head'><h2>News</h2><a class='btn small ghost' href='#/news'>All</a></div><div>" +
      "<a href='#/news'><small>Preview</small><div>Catalog opens with Featherfoot in 3D</div></a><a href='#/news'><small>Preview</small><div>Starter template is live in Play</div></a></div></section>" +
      "</div></div>" +
      "<footer class='site'>Blacknode · BlackNodeDev · preview build — accounts and hosted games are saved on this device only.</footer></div>";
  }
  function land(el){
    el.innerHTML = homeHtml();
    sparkles(document.getElementById("hmSpark"));
    var play = function(){ BN.launchGame("starter"); };
    document.getElementById("hmPlay").addEventListener("click", play);
    document.getElementById("hmPlay2").addEventListener("click", play);
    var g = document.getElementById("hmGuest");
    if (g) g.addEventListener("click", function(){ BN.auth.guest(); });
  }
  var bootHandle = null;
  BN.register({ id: "home", route: "home", alias: [""],
    mount: function(el){
      var seen = false; try { seen = sessionStorage.getItem("bnx_booted") === "1"; } catch (e) {}
      if (seen || BN.settings().skipBoot) { land(el); return; }
      try { sessionStorage.setItem("bnx_booted", "1"); } catch (e) {}
      var host = document.createElement("div"); host.className = "hm-boot"; document.body.appendChild(host);
      el.innerHTML = "<style>" + CSS + "</style>";
      bootHandle = BN.runBoot(host, { logo: "", lines: bootLines(), onDone: function(){ host.remove(); bootHandle = null; land(el); } });
    },
    unmount: function(){ cancelAnimationFrame(spark); if (bootHandle) bootHandle.skip(); BN.$$(".hm-boot").forEach(function(n){ n.remove(); }); },
    onAuth: function(){ var el = document.getElementById("app"); if (el.querySelector(".hm-hero")) land(el); }
  });
})();
