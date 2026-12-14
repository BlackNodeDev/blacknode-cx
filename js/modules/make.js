/* make.js — Make space: a small, phone-friendly editor on top of the Parts engine (js/ecs/core.js) · lineage: Eve Black (Grok Bot) · 14 Dec 2026
   Top-down scene view, entity list, add parts, property panel, a quick test run, save to this device and export JSON. */
(function(){
  var BN = window.BN, P = window.BNParts;
  var CSS = "" +
    ".mk-top{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}.mk-top input{flex:1;min-width:160px}" +
    ".mk-grid{display:grid;grid-template-columns:1.25fr .75fr;gap:14px;align-items:start}@media(max-width:860px){.mk-grid{grid-template-columns:1fr}}" +
    ".mk-view{position:relative;border-radius:16px;border:1px solid var(--line);overflow:hidden;background:#05050c;aspect-ratio:1/1;max-height:62vh;width:100%;touch-action:none}" +
    ".mk-view canvas{width:100%;height:100%;display:block}" +
    ".mk-hud{position:absolute;left:10px;top:10px;font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.1em;text-transform:uppercase;background:rgba(0,0,0,.6);border:1px solid var(--line2);border-radius:10px;padding:6px 9px}" +
    ".mk-pad{position:absolute;right:10px;bottom:10px;display:grid;grid-template-columns:repeat(3,48px);gap:4px}.mk-pad button{width:48px;height:48px;border-radius:12px;border:1px solid var(--line2);background:rgba(10,10,20,.8);font-size:18px;padding:0}" +
    ".mk-list{display:flex;flex-direction:column;gap:6px;max-height:300px;overflow:auto;margin-top:8px}" +
    ".mk-ent{display:flex;align-items:center;gap:10px;text-align:left;border:1px solid var(--line);background:#0d0d18;border-radius:12px;padding:8px 10px;min-height:48px;width:100%}" +
    ".mk-ent.sel{border-color:var(--cyan);box-shadow:0 0 0 2px rgba(0,229,255,.2)}.mk-ent i{width:14px;height:14px;border-radius:4px;flex:none}.mk-ent small{margin-left:auto;color:var(--muted2);font-family:'JetBrains Mono',monospace;font-size:10px}" +
    ".mk-part{border:1px solid var(--line);border-radius:14px;padding:12px;margin-top:10px;background:#0a0a14}" +
    ".mk-part header{display:flex;justify-content:space-between;align-items:center;gap:8px}.mk-part header b{font-family:Sora,sans-serif;font-style:italic;text-transform:uppercase}" +
    ".mk-fields{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.mk-fields label{display:block}.mk-fields span{display:block;font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:4px}" +
    ".mk-fields input[type=color]{width:100%;height:46px;border:1px solid var(--line2);border-radius:12px;background:#07070e;padding:4px}" +
    ".mk-fields input[type=checkbox]{width:26px;height:26px;accent-color:var(--purple)}" +
    ".mk-add{display:flex;gap:8px;margin-top:12px}.mk-add select{flex:1}";
  var scene = null, sel = null, test = null, raf = 0, input = { x: 0, z: 0 }, keys = {};
  function key(){ var u = BN.auth.current(); return "scenes_" + (u ? u.id : "x"); }
  function saved(){ return BN.store.get(key(), {}); }
  function shape(e){ var l = e.parts.Look; return l ? l.shape : "box"; }
  function color(e){ var l = e.parts.Look; return l ? l.color : "#888"; }

  function draw(cv){
    var ctx = cv.getContext("2d"), r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(r.width * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
    var W = cv.width, H = cv.height, S = Math.min(W, H) / 22;
    ctx.fillStyle = "#05050c"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(178,107,255,.12)"; ctx.lineWidth = 1;
    for (var g = -11; g <= 11; g++) { ctx.beginPath(); ctx.moveTo(W / 2 + g * S, 0); ctx.lineTo(W / 2 + g * S, H); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, H / 2 + g * S); ctx.lineTo(W, H / 2 + g * S); ctx.stroke(); }
    var s = test ? test.scene : scene, ids = s.each("Place").slice().sort(function(a, b){ return s.part(a, "Place").y - s.part(b, "Place").y; });
    ids.forEach(function(id){
      var e = s.entities[id], p = e.parts.Place, l = e.parts.Look || { w: 1, d: 1 };
      if (test && test.state.got[id]) return;
      var x = W / 2 + p.x * S, y = H / 2 + p.z * S, sz = p.size;
      ctx.save(); ctx.translate(x, y); ctx.rotate(p.turn * Math.PI / 180);
      ctx.fillStyle = color(e); ctx.globalAlpha = shape(e) === "box" && l.w > 10 ? .55 : 1;
      var sh = shape(e);
      if (sh === "ball" || sh === "capsule" || sh === "ring") { ctx.beginPath(); ctx.arc(0, 0, S * .5 * sz * (sh === "capsule" ? 1.2 : 1), 0, 7); if (sh === "ring") { ctx.lineWidth = S * .18; ctx.strokeStyle = color(e); ctx.stroke(); } else ctx.fill(); }
      else { var w = (l.w || 1) * S * sz, d = (l.d || 1) * S * sz; ctx.fillRect(-w / 2, -d / 2, w, d); if (sh === "box" && l.w <= 10) { ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(-w / 2, -d / 2, w, Math.max(2, d * .18)); } }
      ctx.restore();
      if (!test && id === sel) { ctx.strokeStyle = "#00e5ff"; ctx.lineWidth = 2 * dpr; ctx.setLineDash([6 * dpr, 4 * dpr]); var rr = Math.max(S * .7, ((l.w || 1) > 10 ? 0 : (l.w || 1)) * S * .6 * sz + 6); ctx.strokeRect(x - rr, y - rr, rr * 2, rr * 2); ctx.setLineDash([]); }
    });
  }
  function hitTest(cv, cx, cy){
    var r = cv.getBoundingClientRect(), S = Math.min(r.width, r.height) / 22, best = null, bd = 1e9;
    scene.each("Place").forEach(function(id){ var p = scene.part(id, "Place"), l = scene.part(id, "Look"); if (l && l.w > 10) return; var x = r.width / 2 + p.x * S, y = r.height / 2 + p.z * S, d = Math.hypot(cx - x, cy - y); if (d < bd && d < S * 1.6 + (l ? l.w * S / 2 : 0)) { bd = d; best = id; } });
    return best;
  }
  function fieldHtml(id, part, k, f, v){
    var lab = "<span>" + BN.esc(f.label || k) + "</span>", a = " data-e='" + id + "' data-p='" + part + "' data-k='" + k + "'";
    if (f.type === "num") return "<label>" + lab + "<input type='number' inputmode='decimal' step='" + (f.step || 1) + "' value='" + v + "'" + a + "></label>";
    if (f.type === "bool") return "<label>" + lab + "<input type='checkbox'" + (v ? " checked" : "") + a + "></label>";
    if (f.type === "color") return "<label>" + lab + "<input type='color' value='" + BN.esc(v) + "'" + a + "></label>";
    if (f.type === "pick") return "<label>" + lab + "<select" + a + ">" + f.options.map(function(o){ return "<option" + (o === v ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select></label>";
    return "<label>" + lab + "<input type='text' value='" + BN.esc(v) + "'" + a + "></label>";
  }
  function renderProps(el){
    var box = BN.$("#mkProps", el), e = scene.entities[sel];
    if (!e) { box.innerHTML = "<p>Tap an entity in the scene or the list to edit its parts.</p>"; return; }
    var html = "<label class='field'><span>Entity name</span><input type='text' id='mkName' value='" + BN.esc(e.name) + "'></label>";
    Object.keys(e.parts).forEach(function(pn){
      var spec = P.PARTS[pn];
      html += "<div class='mk-part'><header><b>" + spec.label + "</b><button class='btn small ghost' type='button' data-detach='" + pn + "' aria-label='Remove " + pn + "'>Remove</button></header><p class='note' style='margin:4px 0 0'>" + spec.about + "</p><div class='mk-fields'>";
      for (var k in spec.fields) html += fieldHtml(sel, pn, k, spec.fields[k], e.parts[pn][k]);
      html += "</div></div>";
    });
    var free = Object.keys(P.PARTS).filter(function(n){ return !(n in e.parts); });
    html += free.length ? "<div class='mk-add'><select id='mkPartSel' aria-label='Part to add'>" + free.map(function(n){ return "<option>" + n + "</option>"; }).join("") + "</select><button class='btn small primary' type='button' id='mkAddPart'>+ Add part</button></div>" : "";
    html += "<div class='row'><button class='btn small' type='button' id='mkDup'>Duplicate</button><button class='btn small ghost' type='button' id='mkDel'>Delete entity</button></div>";
    box.innerHTML = html;
  }
  function renderList(el){
    BN.$("#mkList", el).innerHTML = scene.order.map(function(id){ var e = scene.entities[id]; return "<button type='button' class='mk-ent" + (id === sel ? " sel" : "") + "' data-id='" + id + "'><i style='background:" + BN.esc(color(e)) + "'></i>" + BN.esc(e.name) + "<small>" + Object.keys(e.parts).length + " parts</small></button>"; }).join("");
    BN.$("#mkCount", el).textContent = scene.order.length + " entities";
  }
  function refresh(el){ renderList(el); renderProps(el); draw(BN.$("#mkCv", el)); }
  function loop(el){
    var cv = BN.$("#mkCv", el); if (!cv) return;
    var last = performance.now();
    (function f(t){
      if (!cv.isConnected) return;
      if (document.body.classList.contains("game-open")) { last = t; raf = requestAnimationFrame(f); return; }
      var dt = Math.min(.05, (t - last) / 1000); last = t;
      if (test) {
        input.x = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0) + test.pad.x;
        input.z = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0) + test.pad.z;
        test.state.input = input; test.scene.tick(dt);
        var total = test.scene.each("Pickup").length;
        BN.$("#mkHud", el).textContent = "TEST RUN · " + test.state.score + " / " + total + (test.state.score >= total && total ? " · CLEAR!" : "");
      }
      draw(cv); raf = requestAnimationFrame(f);
    })(last);
  }
  function startTest(el){
    var s = P.Scene.fromJSON(scene.toJSON()), state = { home: {}, got: {}, score: 0, input: input };
    P.standardRoutines(s, state);
    test = { scene: s, state: state, pad: { x: 0, z: 0 } };
    BN.$("#mkPad", el).classList.remove("hidden"); BN.$("#mkHud", el).classList.remove("hidden");
    BN.$("#mkTest", el).textContent = "■ Stop test";
  }
  function stopTest(el){ test = null; BN.$("#mkPad", el).classList.add("hidden"); BN.$("#mkHud", el).classList.add("hidden"); BN.$("#mkTest", el).textContent = "▶ Test run"; draw(BN.$("#mkCv", el)); }
  function msg(el, t){ var m = BN.$("#mkMsg", el); m.textContent = t; clearTimeout(m._t); m._t = setTimeout(function(){ m.textContent = ""; }, 3500); }

  function mount(el, r){
    if (!BN.auth.current()) { BN.gate(el, "Make"); return; }
    var all = saved();
    if (r.query.scene === "starter" || !scene) scene = P.starterScene();
    if (r.query.load && all[r.query.load]) scene = P.Scene.fromJSON(all[r.query.load]);
    sel = scene.order[1] || null; test = null;
    el.innerHTML = "<style>" + CSS + "</style><div class='wrap page'><p class='mono'>Make · members</p><h1 class='page-h'>Make <span class='l2'>a game</span></h1>" +
      "<p class='lede'>Every game is a scene of <b>entities</b>. Give an entity <b>parts</b> (Place, Look, Body, Pickup, Behaviour) and the engine's routines bring it to life. Start from the Orb Run template.</p>" +
      "<div class='mk-top'><input type='text' id='mkScene' aria-label='Scene name' value='" + BN.esc(scene.name) + "'><button class='btn small primary' type='button' id='mkSave'>Save</button><button class='btn small' type='button' id='mkTest'>▶ Test run</button></div>" +
      "<div class='mk-top'><button class='btn small' type='button' id='mkStarter'>New from starter</button><button class='btn small' type='button' id='mkBlank'>Blank scene</button><select id='mkLoad' aria-label='Open a saved scene' style='flex:1;min-width:150px'><option value=''>Open saved…</option>" + Object.keys(all).map(function(k){ return "<option value='" + BN.esc(k) + "'>" + BN.esc(k) + "</option>"; }).join("") + "</select><button class='btn small ghost' type='button' id='mkExport'>Export JSON</button></div>" +
      "<div class='ok' id='mkMsg' role='status'></div>" +
      "<div class='mk-grid'><div><section class='card' style='padding:12px'><div class='mk-view'><canvas id='mkCv' aria-label='Top-down scene view. Tap an entity to select it.'></canvas><div class='mk-hud hidden' id='mkHud'></div>" +
      "<div class='mk-pad hidden' id='mkPad'><span></span><button type='button' data-dx='0' data-dz='-1' aria-label='Up'>▲</button><span></span><button type='button' data-dx='-1' data-dz='0' aria-label='Left'>◀</button><button type='button' data-dx='0' data-dz='1' aria-label='Down'>▼</button><button type='button' data-dx='1' data-dz='0' aria-label='Right'>▶</button></div></div>" +
      "<div class='card-head' style='margin-top:12px'><b class='mono' id='mkCount'></b><div style='display:flex;gap:8px'><button class='btn small' type='button' id='mkAdd'>+ Entity</button><button class='btn small' type='button' id='mkPlay'>Play Orb Run</button></div></div><div class='mk-list' id='mkList'></div></section></div>" +
      "<div><section class='card'><h2>Parts</h2><div id='mkProps'></div></section>" +
      "<section class='card'><h2>How it works</h2><p><b>Entity</b>: anything in your game. <b>Part</b>: a bundle of settings you attach. <b>Routine</b>: code that runs every frame for entities with certain parts — e.g. Behaviour spins orbs, Pickup scores when the player touches one.</p><p class='note'>Preview: the test run is a top-down 2D check. Publishing a scene into the full 3D player comes next.</p></section></div></div></div>";
    var cv = BN.$("#mkCv", el);
    function pick(e){ if (test) return; var r2 = cv.getBoundingClientRect(), id = hitTest(cv, e.clientX - r2.left, e.clientY - r2.top); if (id) { sel = id; refresh(el); } }
    cv.addEventListener("pointerdown", pick);
    BN.$("#mkList", el).addEventListener("click", function(e){ var b = e.target.closest("[data-id]"); if (b) { sel = b.dataset.id; refresh(el); } });
    BN.$("#mkProps", el).addEventListener("input", function(e){
      var t = e.target;
      if (t.id === "mkName") { scene.entities[sel].name = t.value; renderList(el); return; }
      if (!t.dataset.k) return;
      var f = P.PARTS[t.dataset.p].fields[t.dataset.k], v = t.type === "checkbox" ? t.checked : t.value;
      if (f.type === "num") { v = parseFloat(v); if (isNaN(v)) return; if (f.min != null) v = Math.max(f.min, v); if (f.max != null) v = Math.min(f.max, v); }
      scene.entities[t.dataset.e].parts[t.dataset.p][t.dataset.k] = v;
      draw(cv); if (t.dataset.k === "color") renderList(el);
    });
    BN.$("#mkProps", el).addEventListener("change", function(e){ if (e.target.tagName === "SELECT" && e.target.id !== "mkPartSel") draw(cv); });
    BN.$("#mkProps", el).addEventListener("click", function(e){
      var d = e.target.closest("[data-detach]"); if (d) { scene.detach(sel, d.dataset.detach); refresh(el); return; }
      if (e.target.id === "mkAddPart") { scene.attach(sel, BN.$("#mkPartSel", el).value); refresh(el); }
      if (e.target.id === "mkDel") { scene.remove(sel); sel = scene.order[0] || null; refresh(el); }
      if (e.target.id === "mkDup") { var src = scene.entities[sel], id = scene.spawn(src.name + " copy", JSON.parse(JSON.stringify(src.parts))); var p = scene.part(id, "Place"); if (p) p.x += 1; sel = id; refresh(el); }
    });
    BN.$("#mkAdd", el).addEventListener("click", function(){ sel = scene.spawn("New entity", { Place: { y: 1 }, Look: { shape: "box", color: "#00e5ff" } }); refresh(el); });
    BN.$("#mkScene", el).addEventListener("input", function(e){ scene.name = e.target.value || "Untitled scene"; });
    BN.$("#mkSave", el).addEventListener("click", function(){ var a = saved(); a[scene.name] = scene.toJSON(); BN.store.set(key(), a); msg(el, "Saved “" + scene.name + "” on this device."); });
    BN.$("#mkStarter", el).addEventListener("click", function(){ scene = P.starterScene(); sel = scene.order[1]; if (test) stopTest(el); BN.$("#mkScene", el).value = scene.name; refresh(el); });
    BN.$("#mkBlank", el).addEventListener("click", function(){ scene = new P.Scene("My game"); sel = scene.spawn("Ground", { Place: { y: -.5 }, Look: { shape: "box", color: "#1b1b33", w: 20, d: 20 }, Body: {} }); if (test) stopTest(el); BN.$("#mkScene", el).value = scene.name; refresh(el); });
    BN.$("#mkLoad", el).addEventListener("change", function(e){ var a = saved(); if (a[e.target.value]) { scene = P.Scene.fromJSON(a[e.target.value]); sel = scene.order[0]; BN.$("#mkScene", el).value = scene.name; refresh(el); msg(el, "Opened “" + scene.name + "”."); } });
    BN.$("#mkExport", el).addEventListener("click", function(){ var b = new Blob([JSON.stringify(scene.toJSON(), null, 2)], { type: "application/json" }), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = scene.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase() + ".bn-scene.json"; a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000); });
    BN.$("#mkTest", el).addEventListener("click", function(){ if (test) stopTest(el); else startTest(el); });
    BN.$("#mkPlay", el).addEventListener("click", function(){ BN.launchGame("starter"); });
    var pad = BN.$("#mkPad", el);
    pad.addEventListener("pointerdown", function(e){ var b = e.target.closest("[data-dx]"); if (b && test) { test.pad.x = +b.dataset.dx; test.pad.z = +b.dataset.dz; } });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function(n){ pad.addEventListener(n, function(){ if (test) { test.pad.x = 0; test.pad.z = 0; } }); });
    refresh(el); loop(el);
  }
  function kd(e){ keys[e.key] = true; } function ku(e){ keys[e.key] = false; }
  BN.register({ id: "make", route: "make",
    init: function(){ addEventListener("keydown", kd); addEventListener("keyup", ku); },
    mount: mount, unmount: function(){ cancelAnimationFrame(raf); test = null; },
    onAuth: function(){ var r = BN.parseHash(); this.mount(document.getElementById("app"), r); }
  });
})();
