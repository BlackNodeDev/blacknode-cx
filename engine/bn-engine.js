/* bn-engine.js · Blacknode shared game runtime (v0.1)
   lineage: Eve Black (Grok Bot), 14 Dec 2026
   One engine, separate games: every 3D game on this site loads /engine/three.bundle.js (the one copy of three.js)
   and this file, then runs its own game.js. Classic script, exposes window.BNEngine. Needs THREE already loaded.
   Kept small on purpose: device tiers, renderer, resize, frame loop, joystick, hold buttons, audio, overscroll lock. */
(function(){
  'use strict';
  var E = window.BNEngine = { version: '0.1.0' };

  /* Device tiers: phone = small touch screen, mobile = any touch device. maxPR is the pixel-ratio ceiling per tier. */
  E.device = function(){
    var coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    var touchy = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    var smallScr = Math.min(window.screen.width || 9999, window.screen.height || 9999) <= 820;
    var isMobile = coarse || touchy || smallScr;
    var isPhone = isMobile && Math.min(window.screen.width || 9999, window.screen.height || 9999, window.innerWidth, window.innerHeight) < 600;
    return { isMobile: isMobile, isPhone: isPhone, maxPR: isPhone ? 1.5 : (isMobile ? 1.5 : 2) }; /* phones raised from 1 to 1.5 for sharpness (Eve Black (Grok Bot), 14 Dec 2026); auto-quality can still step down */
  };

  /* Renderer: sized to the window, pixel ratio capped (opts.maxPR, default by device tier), canvas appended to container. */
  E.createRenderer = function(container, opts){
    opts = opts || {};
    var dev = E.device();
    var r = new THREE.WebGLRenderer({ antialias: opts.antialias !== undefined ? opts.antialias : !dev.isMobile, powerPreference: opts.powerPreference || 'default' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxPR || dev.maxPR));
    r.setSize(window.innerWidth, window.innerHeight);
    if (container) container.appendChild(r.domElement);
    return r;
  };

  /* Keep camera and renderer matched to the window (also on rotate). */
  E.autoResize = function(renderer, camera, extra){
    function fit(){
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      if (extra) extra();
    }
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', fit);
    return fit;
  };

  /* Frame loop: frame(dt, realDt, now). dt is clamped to opts.maxDelta. Stops while the tab is hidden and restarts
     with a fresh clock, so coming back never produces a huge step. Errors go to opts.onError and the loop keeps going. */
  E.loop = function(frame, opts){
    opts = opts || {};
    var maxDelta = opts.maxDelta || 0.05, last = performance.now(), raf = 0, running = false;
    function tick(now){
      raf = requestAnimationFrame(tick);
      var real = (now - last) / 1000; if (real < 0) real = 0; last = now;
      try { frame(Math.min(real, maxDelta), real, now); }
      catch (e) { if (opts.onError) opts.onError(e); else console.error(e); }
    }
    function start(){ if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(tick); }
    function stop(){ running = false; cancelAnimationFrame(raf); }
    document.addEventListener('visibilitychange', function(){ if (document.hidden) { if (running) { stop(); loop.wasRunning = true; } } else if (loop.wasRunning) { loop.wasRunning = false; start(); } });
    var loop = { start: start, stop: stop, wasRunning: false, isRunning: function(){ return running; } };
    start();
    return loop;
  };

  /* Touch joystick on a zone + knob element. Reads as joy.x / joy.y in -1..1. */
  E.joystick = function(zone, knob, opts){
    opts = opts || {};
    var max = opts.max || 44, snap = opts.snapClass || 'snap', joy = { x: 0, y: 0, id: null };
    function move(e){
      var r = zone.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), len = Math.hypot(dx, dy);
      if (len > max) { dx = dx / len * max; dy = dy / len * max; }
      joy.x = dx / max; joy.y = dy / max;
      knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    }
    joy.reset = function(){ joy.id = null; joy.x = 0; joy.y = 0; knob.classList.add(snap); knob.style.transform = 'translate(0px,0px)'; };
    zone.addEventListener('pointerdown', function(e){
      e.preventDefault(); if (opts.onDown) opts.onDown(e);
      if (joy.id !== null) return;
      joy.id = e.pointerId;
      try { zone.setPointerCapture(e.pointerId); } catch (err) {}
      knob.classList.remove(snap); move(e);
    });
    zone.addEventListener('pointermove', function(e){ if (e.pointerId === joy.id) move(e); });
    function end(e){ if (e.pointerId === joy.id) joy.reset(); }
    zone.addEventListener('pointerup', end);
    zone.addEventListener('pointercancel', end);
    return joy;
  };

  /* A touch/mouse button that fires on press and shows a pressed class while held. */
  E.holdButton = function(el, onPress, opts){
    opts = opts || {}; var cls = opts.pressedClass || 'pressed';
    el.addEventListener('pointerdown', function(e){ e.preventDefault(); if (opts.beforePress) opts.beforePress(e); el.classList.add(cls); onPress(e); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function(ev){ el.addEventListener(ev, function(){ el.classList.remove(cls); }); });
    el.addEventListener('click', function(e){ e.preventDefault(); });
  };

  /* Tiny synth audio: starts on the first tap. */
  E.audio = function(opts){
    opts = opts || {}; var floor = opts.floor || 0.001, a = { ctx: null };
    a.ensure = function(){
      try {
        if (!a.ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) a.ctx = new AC(); }
        if (a.ctx && a.ctx.state === 'suspended') a.ctx.resume();
      } catch (e) {}
    };
    a.tone = function(freq, dur, type, vol, slideTo){
      if (!a.ctx) return;
      try {
        var t = a.ctx.currentTime, o = a.ctx.createOscillator(), g = a.ctx.createGain();
        o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
        g.gain.setValueAtTime(vol || 0.12, t); g.gain.exponentialRampToValueAtTime(floor, t + dur);
        o.connect(g); g.connect(a.ctx.destination); o.start(t); o.stop(t + dur + 0.02);
      } catch (e) {}
    };
    return a;
  };

  /* Auto quality: watches real frame times and steps the render pixel ratio down when the game is slow,
     and back up when it recovers. The first ~2 s after start and after the tab comes back are ignored.
     q = BNEngine.autoQuality(renderer, { enabled, max }); then call q.sample(realDt) once per frame. */
  E.autoQuality = function(renderer, opts){
    opts = opts || {};
    var max = opts.max || renderer.getPixelRatio(), min = opts.min || 0.75, step = 0.25;
    var cur = renderer.getPixelRatio(), acc = 0, n = 0, good = 0, ignoreUntil = performance.now() + 2000;
    var enabled = opts.enabled !== false;
    document.addEventListener('visibilitychange', function(){ if (!document.hidden) { ignoreUntil = performance.now() + 2000; acc = 0; n = 0; good = 0; } });
    function set(pr){
      pr = Math.max(min, Math.min(max, pr));
      if (Math.abs(pr - cur) < 0.01) return;
      cur = pr; renderer.setPixelRatio(pr); renderer.setSize(window.innerWidth, window.innerHeight);
    }
    return {
      sample: function(real){
        if (!enabled || !(real > 0) || performance.now() < ignoreUntil) return;
        acc += real; n++;
        if (acc < 2) return;
        var avg = n / acc; acc = 0; n = 0;
        if (avg < 40) { good = 0; if (cur > min + 0.01) set(cur - step); }
        else if (avg >= 55 && cur < max - 0.01) { good++; if (good >= 2) { good = 0; set(cur + step); } } /* 4 s of healthy FPS before stepping up */
        else good = 0;
      },
      get: function(){ return cur; }
    };
  };

  /* Stop the page from rubber-banding or scrolling under a game (the host page sits behind the iframe). */
  E.lockOverscroll = function(){
    var st = document.createElement('style');
    st.textContent = 'html,body{overflow:hidden;overscroll-behavior:none;touch-action:none}';
    document.head.appendChild(st);
    document.addEventListener('touchmove', function(e){ if (!e.target.closest || !e.target.closest('[data-scroll]')) e.preventDefault(); }, { passive: false });
    document.addEventListener('gesturestart', function(e){ e.preventDefault(); });
  };
})();
