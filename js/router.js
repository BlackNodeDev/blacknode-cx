/* router.js — the one module that registers every other module and mounts only the approved ones · lineage: Eve Black (Grok Bot) · 14 Dec 2026
   modules.json is the manifest: enabled:true modules are loaded; anything else never reaches the page.
   Routes are hash based: #/play, #/profiles/ai-black-feather, #/make?scene=starter */
(function(){
  var BN = window.BN;
  var registry = {}, routes = {}, current = null, approved = [];
  BN.register = function(def){ registry[def.id] = def; if (def.route) routes[def.route] = def; (def.alias || []).forEach(function(a){ routes[a] = def; }); };
  BN.isEnabled = function(id){ return approved.indexOf(id) !== -1; };
  BN.parseHash = function(){
    var h = location.hash.replace(/^#\/?/, ""), q = {}, qs = "";
    var i = h.indexOf("?"); if (i !== -1) { qs = h.slice(i + 1); h = h.slice(0, i); }
    qs.split("&").forEach(function(p){ if (!p) return; var kv = p.split("="); q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ""); });
    var parts = h.split("/").filter(Boolean);
    return { name: parts[0] || "home", params: parts.slice(1), query: q };
  };
  function loadScript(src){
    return new Promise(function(res, rej){ var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = function(){ rej(new Error("Could not load " + src)); }; document.head.appendChild(s); });
  }
  function notFound(app, name){
    app.innerHTML = "<div class='wrap page'><section class='card gate'><div class='ring'><span>404</span></div><h2>Nothing here yet</h2><p>The <b>" + BN.esc(name) + "</b> space isn't switched on in this preview.</p><div class='row' style='justify-content:center'><a class='btn primary' href='#/home'>Back home</a></div></section></div>";
  }
  function route(){
    var r = BN.parseHash(), app = document.getElementById("app");
    var def = routes[r.name];
    if (current && current.unmount) { try { current.unmount(); } catch (e) { console.warn(e); } }
    document.body.classList.remove("fullbleed");
    current = def || null;
    app.innerHTML = ""; app.onclick = null;
    if (!def) notFound(app, r.name);
    else def.mount(app, r);
    window.scrollTo(0, 0);
    BN.emit("route", r);
  }
  BN.route = route;
  BN.go = function(h){ if (location.hash === h) route(); else location.hash = h; };
  fetch("modules.json", { cache: "no-cache" }).then(function(r){ return r.json(); }).then(function(m){
    var list = m.modules.filter(function(x){ return x.enabled === true; });
    approved = list.map(function(x){ return x.id; });
    var needs = [];
    list.forEach(function(x){ (x.needs || []).forEach(function(n){ if (needs.indexOf(n) === -1) needs.push(n); }); });
    return Promise.all(needs.map(function(n){ return loadScript("js/" + n); })).then(function(){
      return Promise.all(list.map(function(x){ return loadScript("js/modules/" + x.file); }));
    }).then(function(){
      list.forEach(function(x){ var d = registry[x.id]; if (d && d.init) d.init(); });
      window.addEventListener("hashchange", route);
      BN.on(function(t){ if (t === "auth" && current && current.onAuth) current.onAuth(); });
      route();
    });
  }).catch(function(e){
    document.getElementById("app").innerHTML = "<div class='wrap page'><section class='card'><h2>Couldn't start</h2><p>" + BN.esc(e.message) + "</p></section></div>";
  });
})();
