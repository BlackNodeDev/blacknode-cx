/* viewer3d.js — Catalog 3D viewer (ES module) · lineage: Eve Black (Grok Bot) · 14 Dec 2026
   Adapted from the Avatar Codex 3D viewer. Featherfoot ships as 3 parts of one .glb, fetched and joined in the browser. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const MODELS = [{ name: 'Featherfoot', urls: ['models/featherfoot.part1.bin', 'models/featherfoot.part2.bin', 'models/featherfoot.part3.bin'], view: [1, 0.2, 0.5] }];

function fetchBuffer(urls, onProgress) {
  const got = new Array(urls.length); let loaded = 0;
  return Promise.all(urls.map((u, i) => fetch(u).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(b => { got[i] = b; loaded++; onProgress(loaded / urls.length); })))
    .then(() => { const total = got.reduce((n, b) => n + b.byteLength, 0), out = new Uint8Array(total); let o = 0; got.forEach(b => { out.set(new Uint8Array(b), o); o += b.byteLength; }); return out.buffer; });
}

export function createViewer(host, ui) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.domElement.setAttribute('aria-label', '3D model viewer. Drag to rotate, pinch to zoom.');
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 0.01, 100), clock = new THREE.Clock();
  const pmrem = new THREE.PMREMGenerator(renderer), env = new RoomEnvironment();
  [[0xff2e9a, -3.2, 2.2, 1.5], [0x00e5ff, 3.2, 2.0, 1.2], [0xb26bff, 0, 3.4, -3.2]].forEach(p => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3, 0.15), new THREE.MeshBasicMaterial({ color: new THREE.Color(p[0]).multiplyScalar(14) })); m.position.set(p[1], p[2], p[3]); m.lookAt(0, 1.5, 0); env.add(m); });
  scene.environment = pmrem.fromScene(env, 0.03).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2.5, 4, 3); scene.add(key);
  const rA = new THREE.DirectionalLight(0xff2e9a, 1.1); rA.position.set(-3, 2, -2.5); scene.add(rA);
  const rB = new THREE.DirectionalLight(0x00e5ff, 1.1); rB.position.set(3, 1.5, -2.5); scene.add(rB);
  scene.add(new THREE.HemisphereLight(0xb9a9ff, 0x14101f, 0.35));
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.07, rotateSpeed: 0.9, zoomSpeed: 0.9, screenSpacePanning: true, autoRotateSpeed: 1.6 });
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE };
  let needs = true, current = null, mixer = null, raf = 0, alive = true; const home = { pos: new THREE.Vector3(), target: new THREE.Vector3() };
  controls.addEventListener('change', () => { needs = true; });
  function resize() { const w = host.clientWidth || 300, h = host.clientHeight || 300; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (current) frame(current, true); needs = true; }
  const ro = new ResizeObserver(resize); ro.observe(host); resize();
  function frame(obj, keep, view) {
    const box = new THREE.Box3().setFromObject(obj), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const radius = Math.max(size.length() / 2, 0.001), vf = THREE.MathUtils.degToRad(camera.fov), hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
    const dist = (radius / Math.sin(Math.min(vf, hf) / 2)) * 0.7;
    const dir = keep ? camera.position.clone().sub(controls.target).normalize() : new THREE.Vector3().fromArray(view || [0.45, 0.22, 1]).normalize();
    controls.target.copy(c); camera.position.copy(c).addScaledVector(dir, dist);
    camera.near = Math.max(dist / 200, 0.001); camera.far = dist * 40; camera.updateProjectionMatrix();
    controls.minDistance = dist * 0.25; controls.maxDistance = dist * 3; controls.update();
    if (!keep) { home.pos.copy(camera.position); home.target.copy(controls.target); }
    needs = true;
  }
  function load(item) {
    ui.status('Loading ' + item.name + '…');
    return fetchBuffer(item.urls, f => ui.status('Loading ' + item.name + '… ' + Math.round(f * 100) + '%')).then(buf => new Promise((res, rej) => new GLTFLoader().parse(buf, '', res, rej))).then(gltf => {
      if (!alive) return;
      const root = gltf.scene; let tris = 0;
      root.traverse(o => { if (o.isMesh) { o.frustumCulled = false; const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
      scene.add(root); current = root; frame(root, false, item.view);
      if (gltf.animations && gltf.animations.length) { mixer = new THREE.AnimationMixer(root); mixer.clipAction(gltf.animations[0]).play(); }
      ui.loaded(item.name, Math.round(tris).toLocaleString() + ' triangles' + (gltf.animations && gltf.animations.length ? ' · animated' : ' · static pose'));
      ui.status('');
    }).catch(() => ui.status('Could not load the model.'));
  }
  function tick() { if (!alive) return; raf = requestAnimationFrame(tick); const dt = clock.getDelta(); if (mixer) { mixer.update(dt); needs = true; } if (controls.update()) needs = true; if (needs) { renderer.render(scene, camera); needs = false; } }
  tick();
  return {
    load,
    spin(on) { controls.autoRotate = on; needs = true; },
    reset() { controls.autoRotate = false; if (current) frame(current, false, MODELS[0].view); },
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); renderer.dispose(); renderer.forceContextLoss && renderer.forceContextLoss(); }
  };
}
