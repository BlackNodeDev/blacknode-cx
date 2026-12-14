/* console.js — the console that plays games: a short procedural boot screen, then the game full screen in an iframe · lineage: Eve Black (Grok Bot) · 14 Dec 2026 */
(function(){
  var BN = window.BN;
  /* The game list lives in games/games.json (one entry per game folder). Orb Run is built in so the console always has something to launch. */
  BN.games = {
    starter: { id: "starter", title: "Orb Run", sub: "Starter template", src: "games/starter/index.html", by: "Blacknode", desc: "A small 3D platformer: run, jump and collect all 8 orbs. It's also the starter template you can open in Make." }
  };
  BN.gameList = [BN.games.starter];
  BN.gamesReady = fetch("games/games.json").then(function(r){ return r.json(); }).then(function(m){
    var list = (m.games || []).map(function(g){ g.src = g.path; return g; });
    if (list.length) { BN.gameList = list; list.forEach(function(g){ BN.games[g.id] = g; }); }
    BN.emit("games", list);
  }).catch(function(e){ console.warn("games.json", e); });
  /* Procedural boot: lines are built from the game and device, so each boot reads a little differently. */
  function bootLines(g){
    var mem = (navigator.deviceMemory || 4) * 1024, cores = navigator.hardwareConcurrency || 4;
    var w = Math.round(screen.width * (devicePixelRatio || 1)), h = Math.round(screen.height * (devicePixelRatio || 1));
    var hex = function(){ return Math.floor(Math.random() * 65535).toString(16).toUpperCase().padStart(4, "0"); };
    return [
      "BN-CONSOLE v0.1 (preview)   build " + hex() + "-" + hex(),
      "cpu ........ " + cores + " threads            [ OK ]",
      "memory ..... " + mem + " MB                [ OK ]",
      "display .... " + w + "x" + h + "            [ OK ]",
      "input ...... touch + keys + pad        [ OK ]",
      "renderer ... webgl                     [ OK ]",
      "mount cart > " + g.title.toUpperCase() + " (" + g.sub.toLowerCase() + ")",
      "entities ... scene loaded",
      "starting game_"
    ];
  }
  BN.runBoot = function(host, opts){
    var calm = document.body.classList.contains("calm");
    var box = document.createElement("div");
    box.className = "boot"; box.setAttribute("role", "status"); box.setAttribute("aria-label", "Console starting");
    box.innerHTML = "<div class='logo'>" + (opts.logo || "Black<span class='grad-text'>node</span>") + "</div><pre></pre><div class='bar'><i></i></div><button class='skip' type='button'>Skip ›</button>";
    host.appendChild(box);
    var pre = box.querySelector("pre"), bar = box.querySelector(".bar i"), lines = opts.lines, i = 0, done = false, timer = 0;
    function finish(){ if (done) return; done = true; clearTimeout(timer); box.remove(); opts.onDone && opts.onDone(); }
    box.querySelector(".skip").addEventListener("click", finish);
    function step(){
      if (done) return;
      if (i >= lines.length) { bar.style.width = "100%"; timer = setTimeout(finish, calm ? 150 : 420); return; }
      pre.textContent += (i ? "\n" : "") + lines[i]; i++;
      bar.style.width = Math.round(i / lines.length * 100) + "%";
      timer = setTimeout(step, calm ? 40 : 150 + Math.random() * 110);
    }
    step();
    return { skip: finish };
  };
  BN.launchGame = function(id){
    var g = BN.games[id] || BN.games.starter;
    var root = document.getElementById("overlay-root");
    root.innerHTML = "<div class='gl' role='dialog' aria-modal='true' aria-label='" + BN.esc(g.title) + "'><div class='gl-bar'><b>▶ " + BN.esc(g.title) + " · " + BN.esc(g.sub) + "</b><button class='btn small' type='button' id='glFull'>Full screen</button><button class='btn small' type='button' id='glExit'>Exit</button></div><div style='position:relative;flex:1;display:flex'><div id='glStage' style='flex:1;display:flex'></div></div></div>";
    var gl = root.firstChild, stage = document.getElementById("glStage");
    document.documentElement.style.overflow = "hidden";
    document.body.classList.add("game-open"); /* pauses the page underneath: home sparkles, make loop, CSS animations */
    function exit(){ root.innerHTML = ""; document.documentElement.style.overflow = ""; document.body.classList.remove("game-open"); document.removeEventListener("keydown", esc); }
    function esc(e){ if (e.key === "Escape") exit(); }
    document.addEventListener("keydown", esc);
    document.getElementById("glExit").addEventListener("click", exit);
    document.getElementById("glFull").addEventListener("click", function(){ var el = gl; (el.requestFullscreen || el.webkitRequestFullscreen || function(){}).call(el); });
    BN.runBoot(stage.parentNode, { lines: bootLines(g), onDone: function(){
      var f = document.createElement("iframe");
      f.src = g.src; f.title = g.title; f.id = "glFrame";
      f.setAttribute("allow", "fullscreen; gamepad; autoplay");
      stage.appendChild(f);
      f.addEventListener("load", function(){ try { f.focus(); } catch (e) {} });
    } });
  };
  BN.register({ id: "console" });
})();
