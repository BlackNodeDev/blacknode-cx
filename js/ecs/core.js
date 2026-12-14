/* ecs/core.js — Blacknode "Parts" engine core: an original entity-component-system · lineage: Eve Black (Grok Bot) · 14 Dec 2026
   Vocabulary: a Scene holds Entities (just ids with a name). Parts are plain data attached to an entity (Place, Look, Body, Pickup,
   Behaviour). Routines are systems: functions that run every tick over every entity that has the parts they ask for.
   Scenes serialise to plain JSON so they can be saved, shared and loaded again. */
(function(root){
  "use strict";
  var PARTS = {};
  /* field types: num, text, bool, color, pick (options) */
  function definePart(name, spec){ PARTS[name] = spec; }
  definePart("Place", { label: "Place", about: "Where it is, which way it faces and how big it is.", fields: {
    x: { type: "num", def: 0, step: .5 }, y: { type: "num", def: 0, step: .5 }, z: { type: "num", def: 0, step: .5 },
    turn: { type: "num", def: 0, step: 15, label: "turn (deg)" }, size: { type: "num", def: 1, step: .1, min: .1 } } });
  definePart("Look", { label: "Look", about: "What it looks like.", fields: {
    shape: { type: "pick", def: "box", options: ["box", "ball", "capsule", "ring", "model"] },
    color: { type: "color", def: "#b26bff" }, w: { type: "num", def: 1, step: .5, min: .1 }, d: { type: "num", def: 1, step: .5, min: .1 },
    model: { type: "text", def: "", label: "model (catalog id)" } } });
  definePart("Body", { label: "Body", about: "Physics: solid things, gravity and bounce.", fields: {
    solid: { type: "bool", def: true }, fixed: { type: "bool", def: true, label: "fixed in place" },
    mass: { type: "num", def: 1, step: .5, min: 0 }, bounce: { type: "num", def: 0, step: .1, min: 0, max: 1 } } });
  definePart("Pickup", { label: "Pickup", about: "Collected when the player touches it.", fields: {
    points: { type: "num", def: 1, step: 1 }, sound: { type: "pick", def: "chime", options: ["chime", "pop", "none"] } } });
  definePart("Behaviour", { label: "Behaviour", about: "Ready-made actions. Pick one and tune it.", fields: {
    kind: { type: "pick", def: "spin", options: ["spin", "patrol", "player", "goal", "hover-off"] },
    speed: { type: "num", def: 1, step: .25 }, range: { type: "num", def: 2, step: .5, min: 0 } } });

  function defaults(name){ var f = PARTS[name].fields, o = {}; for (var k in f) o[k] = f[k].def; return o; }

  function Scene(name){ this.name = name || "Untitled scene"; this.next = 1; this.entities = {}; this.order = []; this.routines = []; this.time = 0; this.meta = {}; }
  Scene.prototype.spawn = function(name, parts){
    var id = "e" + (this.next++);
    this.entities[id] = { id: id, name: name || ("Entity " + id.slice(1)), parts: {} };
    this.order.push(id);
    for (var p in (parts || {})) this.attach(id, p, parts[p]);
    return id;
  };
  Scene.prototype.remove = function(id){ delete this.entities[id]; this.order = this.order.filter(function(x){ return x !== id; }); };
  Scene.prototype.attach = function(id, part, data){
    if (!PARTS[part]) throw new Error("Unknown part: " + part);
    var d = defaults(part); for (var k in (data || {})) if (k in d) d[k] = data[k];
    this.entities[id].parts[part] = d; return d;
  };
  Scene.prototype.detach = function(id, part){ delete this.entities[id].parts[part]; };
  Scene.prototype.part = function(id, part){ var e = this.entities[id]; return e ? e.parts[part] : undefined; };
  Scene.prototype.each = function(){ var need = Array.prototype.slice.call(arguments), self = this; return this.order.filter(function(id){ var e = self.entities[id]; return need.every(function(n){ return n in e.parts; }); }); };
  Scene.prototype.addRoutine = function(name, needs, fn){ this.routines.push({ name: name, needs: needs, fn: fn }); };
  Scene.prototype.tick = function(dt){ var self = this; this.time += dt; this.routines.forEach(function(r){ var ids = self.each.apply(self, r.needs); r.fn(self, ids, dt); }); };
  Scene.prototype.toJSON = function(){ var self = this; return { format: "bn-scene/1", name: this.name, meta: this.meta, entities: this.order.map(function(id){ var e = self.entities[id]; return { name: e.name, parts: JSON.parse(JSON.stringify(e.parts)) }; }) }; };
  Scene.fromJSON = function(j){
    if (!j || j.format !== "bn-scene/1") throw new Error("Not a Blacknode scene file.");
    var s = new Scene(j.name); s.meta = j.meta || {};
    (j.entities || []).forEach(function(e){ s.spawn(e.name, e.parts); });
    return s;
  };

  /* Built-in routines used by the editor's test run. Positions are snapshotted so a test never changes the saved scene. */
  function standardRoutines(scene, state){
    scene.addRoutine("behaviour", ["Place", "Behaviour"], function(s, ids, dt){
      ids.forEach(function(id){
        var p = s.part(id, "Place"), b = s.part(id, "Behaviour"), h = state.home[id] || (state.home[id] = { x: p.x, z: p.z });
        if (b.kind === "spin") p.turn = (p.turn + 90 * b.speed * dt) % 360;
        if (b.kind === "patrol") p.x = h.x + Math.sin(s.time * b.speed) * b.range;
        if (b.kind === "player") { var i = state.input; p.x += i.x * 4 * b.speed * dt; p.z += i.z * 4 * b.speed * dt; }
      });
    });
    scene.addRoutine("pickup", ["Place", "Pickup"], function(s, ids){
      var players = s.each("Place", "Behaviour").filter(function(id){ return s.part(id, "Behaviour").kind === "player"; });
      players.forEach(function(pid){
        var pp = s.part(pid, "Place");
        ids.forEach(function(id){
          if (state.got[id]) return;
          var q = s.part(id, "Place"); var dx = q.x - pp.x, dz = q.z - pp.z;
          if (dx * dx + dz * dz < Math.pow((q.size + pp.size) * .6, 2)) { state.got[id] = true; state.score += s.part(id, "Pickup").points; }
        });
      });
    });
  }

  /* The starter template: the same layout idea as Orb Run — a ground, a few platforms, a player and 8 orbs. */
  function starterScene(){
    var s = new Scene("Orb Run — starter");
    s.meta = { from: "starter", game: "starter" };
    s.spawn("Ground", { Place: { x: 0, y: -.5, z: 0 }, Look: { shape: "box", color: "#1b1b33", w: 20, d: 20 }, Body: { solid: true, fixed: true } });
    s.spawn("Player", { Place: { x: 0, y: 1, z: 6 }, Look: { shape: "capsule", color: "#00e5ff" }, Body: { solid: true, fixed: false, mass: 1 }, Behaviour: { kind: "player", speed: 1 } });
    [[-5, -3, 3, 2], [4, -5, 2.5, 2.5], [0, -8, 4, 1.5], [6, 2, 2, 2]].forEach(function(p, i){
      s.spawn("Platform " + (i + 1), { Place: { x: p[0], y: 1 + i * .6, z: p[1] }, Look: { shape: "box", color: "#34345a", w: p[2], d: p[3] }, Body: { solid: true, fixed: true } });
    });
    s.spawn("Mover", { Place: { x: -2, y: 1.5, z: 1 }, Look: { shape: "box", color: "#ff2e9a", w: 2, d: 1 }, Body: { solid: true, fixed: true }, Behaviour: { kind: "patrol", speed: 1, range: 3 } });
    var orbs = [[-6, 4], [-5, -3], [4, -5], [0, -8], [6, 2], [7, 7], [-7, 7], [2, 3]];
    orbs.forEach(function(o, i){ s.spawn("Orb " + (i + 1), { Place: { x: o[0], y: 2, z: o[1], size: .6 }, Look: { shape: "ball", color: "#ffd166" }, Pickup: { points: 1 }, Behaviour: { kind: "spin", speed: 1 } }); });
    return s;
  }

  root.BNParts = { PARTS: PARTS, definePart: definePart, defaults: defaults, Scene: Scene, standardRoutines: standardRoutines, starterScene: starterScene };
})(window);
