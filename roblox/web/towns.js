// Shared helpers for "In this town v2" reels (45-60 s, one shot per voice line).
// LOCKED look (characters, camera feel, DOF/bloom/vignette, huss jump cuts) comes from engine.js + kit.js unchanged.
// Each town builds its OWN houses, props and light here, so no two towns look the same.
import { THREE, HUSS_OFF, ROOF, box, ball, seg, lerp, ease, clamp } from './kit.js';

// one shot per script line: shots[i](t, f, k) runs from just before line i to just before line i+1
export function timelineN(S, VO, cast, shots, reset = () => {}) {
  const L = VO.lines, st = (i) => L[i].start, cut = (i) => (i === 0 ? 0 : st(i) - 0.08);
  const n = shots.length;
  return (t) => {
    cast.forEach((c) => { c.place(0, 0, -400, 0); c.pose(S.moves.idle(t)); c.face('neutral'); c.root.rotation.x = 0; });
    reset(t);
    let i = 0; while (i < n - 1 && t >= cut(i + 1)) i++;
    const end = i < n - 1 ? cut(i + 1) : (L[L.length - 1].end + 0.6);
    const f = clamp((t - cut(i)) / Math.max(0.01, end - cut(i)));
    shots[i](t, f, { st, cut, i });
  };
}

// which breath of Logan's huss clip (0,1,2), given the huss line's start time
export const hussAt = (t, s0) => (t < s0 + HUSS_OFF[1] - 0.03 ? 0 : t < s0 + HUSS_OFF[2] - 0.03 ? 1 : 2);

// a point on a (possibly scaled/moved) house's front roof slope, f 0 eave .. 1 ridge, x across
export function roofPt(h, f, x = 0, lift = 0.2) {
  h.updateMatrixWorld(true);
  const v = new THREE.Vector3(x, ROOF.eaveY + (ROOF.ridgeY - ROOF.eaveY) * f + lift, ROOF.eaveZ * (1 - f));
  return h.localToWorld(v);
}
export const hideRoof = (h, hidden) => h.traverse((m) => { if (m.isMesh && /^Roof/.test(m.material.name)) m.visible = !hidden; });
export const glowWindows = (h, color = 0xffc070, k = 1.6) => h.traverse((m) => { if (m.isMesh && m.material.name === 'Glass') { m.material.emissive = new THREE.Color(color); m.material.emissiveIntensity = k; } });

// a flat sign with text (canvas texture). lines = string or array of strings
export function sign(S, lines, { w = 2.4, h = 1.2, bg = '#ffffff', fg = '#1d1d22', border = '#1d1d22', post = false, font = '900 360px Arial Black, Arial, sans-serif', radius = 30 } = {}) {
  lines = [].concat(lines);
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * h / w);
  const g = cv.getContext('2d');
  g.fillStyle = border; g.beginPath(); g.roundRect(0, 0, cv.width, cv.height, radius); g.fill();
  g.fillStyle = bg; g.beginPath(); g.roundRect(18, 18, cv.width - 36, cv.height - 36, radius * 0.7); g.fill();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = parseInt(font.match(/(\d+)px/)[1]);
  const fit = () => { g.font = font.replace(/\d+px/, size + 'px'); return Math.max(...lines.map((l) => g.measureText(l).width)) < cv.width - 90 && size * 1.15 * lines.length < cv.height - 60; };
  while (!fit() && size > 20) size -= 4;
  lines.forEach((l, i) => g.fillText(l, cv.width / 2, cv.height / 2 + (i - (lines.length - 1) / 2) * size * 1.15));
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const grp = new THREE.Group();
  const face = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), [0, 0, 0, 0, 1, 0].map((i) => (i ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }) : new THREE.MeshStandardMaterial({ color: border, roughness: 0.8 }))));
  face.castShadow = true; grp.add(face);
  if (post) { const p = box(0.14, post, 0.14, 0x6b4a2b); p.position.set(0, -post / 2 - h / 2 + 0.1, -0.06); grp.add(p); face.position.y = 0; }
  S.scene.add(grp); return grp;
}

// a little creature (moss clump, water drop ...) with one of the engine's canvas faces
export function critter(S, { kind = 'moss', color = 0x5d8a2f, size = 0.55 } = {}) {
  const g = new THREE.Group(); S.scene.add(g);
  let bodyMat;
  if (kind === 'drop') {
    bodyMat = new THREE.MeshStandardMaterial({ color: 0x5ab0ff, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.92, emissive: 0x123a66 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(size, 32, 24), bodyMat); b.scale.y = 1.05; g.add(b);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(size * 0.72, size * 1.1, 32), bodyMat); tip.position.y = size * 1.05; g.add(tip);
  } else {
    bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 1 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(size, 24, 18), bodyMat); b.scale.set(1.15, 0.8, 1); g.add(b);
    [[-0.55, 0.3, -0.15, 0.42], [0.5, 0.35, -0.2, 0.38], [0, 0.55, -0.4, 0.4]].forEach(([x, y, z, r]) => { const k = new THREE.Mesh(new THREE.SphereGeometry(size * r, 16, 12), new THREE.MeshStandardMaterial({ color: new THREE.Color(color).offsetHSL(0, 0, (x > 0 ? 0.05 : -0.03)), roughness: 1 })); k.position.set(x * size, y * size, z * size); g.add(k); });
  }
  g.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
  const fm = new THREE.MeshStandardMaterial({ map: S.FACES.neutral, transparent: true, alphaTest: 0.05, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(size * 1.25, size * 1.25), fm); face.position.set(0, kind === 'drop' ? size * 0.05 : size * 0.08, size * (kind === 'drop' ? 1.0 : 1.03)); face.rotation.z = Math.PI; g.add(face);
  g.userData.face = (k) => { fm.map = S.FACES[k] || S.FACES.neutral; fm.needsUpdate = true; };
  g.userData.hop = (t, a = 0.12, sp = 9, ph = 0) => Math.abs(Math.sin(t * sp + ph)) * a;
  return g;
}

// static clumps of moss scattered on a roof (no faces)
export function mossCoat(S, h, n = 30, seed = 3, color = 0x5d8a2f) {
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const g = new THREE.Group(); S.scene.add(g);
  for (let i = 0; i < n; i++) {
    const p = roofPt(h, r() * 0.95, (r() - 0.5) * 9.4, 0.05);
    const m = ball(0.18 + r() * 0.32, new THREE.Color(color).offsetHSL(0, 0, (r() - 0.5) * 0.1), { roughness: 1 }); m.scale.y = 0.45; m.position.copy(p); g.add(m);
  }
  return g;
}

// dollar bill
// turn a critter (y only) to face the camera
export const faceCam = (S, c) => { const p = S.camera.position; c.rotation.y = Math.atan2(p.x - c.position.x, p.z - c.position.z); };

export const bill = () => { const b = box(0.36, 0.02, 0.17, 0x7fb069, { roughness: 0.8 }); return b; };

export { THREE, box, ball, seg, lerp, ease, clamp };

// ---------------------------------------------------------------- Blender kit v2 (blender/build_town2.py -> assets/town2.glb)
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export async function loadKit2(S) {
  const g = await new Promise((res, rej) => new GLTFLoader().load('assets/town2.glb', (x) => res(x.scene), undefined, rej));
  const get = (name, colors = {}) => {
    const src = g.getObjectByName(name); const o = src.clone(true);
    o.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.castShadow = m.receiveShadow = true; const c = colors[m.material.name]; if (c != null) m.material.color.set(c); } });
    o.position.set(0, 0, 0); S.scene.add(o); return o;
  };
  return { get, find: (root, n) => root.getObjectByName(n) };
}
// a canvas texture for a screen material (TV, laptop); draw(ctx, w, h, t) is called by update(t)
export function screenTex(root, matName, draw, w = 512, h = 288) {
  // overlays an unlit canvas plane on the Blender screen mesh (its UVs are not reliable for text)
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  let scr = null; root.traverse((m) => { if (m.isMesh && m.material.name === matName) scr = m; });
  scr.geometry.computeBoundingBox(); const bb = scr.geometry.boundingBox;
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(bb.max.x - bb.min.x, bb.max.y - bb.min.y), new THREE.MeshBasicMaterial({ map: tex, color: 0xd8d8d8, toneMapped: false }));
  pl.position.set((bb.max.x + bb.min.x) / 2, (bb.max.y + bb.min.y) / 2, bb.max.z + 0.004); scr.add(pl);
  return { update: (t) => { draw(ctx, w, h, t); tex.needsUpdate = true; } };
}

// a water drop character from the Blender model, with an engine face
export function dropChar(S, K, size = 1) {
  const g = new THREE.Group(); S.scene.add(g); const d = K.get('M_Drop'); S.scene.remove(d); g.add(d); g.scale.setScalar(size);
  const fm = new THREE.MeshStandardMaterial({ map: S.FACES.neutral, transparent: true, alphaTest: 0.05, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), fm); face.position.set(0, 0.5, 0.52); face.rotation.z = Math.PI; g.add(face);
  g.userData.face = (k) => { fm.map = S.FACES[k] || S.FACES.neutral; fm.needsUpdate = true; };
  return g;
}
// puffs of dust / debris that burst out from p over [t0, t0+dur]
export function puffs(S, n = 14, color = 0xcfc6b8) {
  const ps = Array.from({ length: n }, (_, i) => { const b = ball(0.25 + (i % 4) * 0.08, color, { roughness: 1, transparent: true, opacity: 0.85 }); S.scene.add(b); b.userData.a = i * 2.39; b.userData.v = 0.6 + (i % 5) * 0.25; return b; });
  return (t, t0, p, spread = 2.2, dur = 1.2) => { const u = (t - t0) / dur; ps.forEach((b) => { b.visible = u > 0 && u < 1; if (!b.visible) return; const a = b.userData.a; const r = spread * b.userData.v * (1 - Math.pow(1 - u, 2)); b.position.set(p.x + Math.cos(a) * r, p.y + Math.abs(Math.sin(a * 1.7)) * r * 0.6, p.z + Math.sin(a) * r * 0.6); b.scale.setScalar(1 + u * 1.5); b.material.opacity = 0.85 * (1 - u); }); };
}
// little white sparks (electronics shorting out)
export function sparks(S, n = 16) {
  const ps = Array.from({ length: n }, (_, i) => { const b = ball(0.05, 0xffffff, { emissive: 0xfff2a0, emissiveIntensity: 3 }); S.scene.add(b); b.userData.a = i * 2.39; return b; });
  return (t, t0, p, dur = 0.8) => { const u = (t - t0) / dur; ps.forEach((b, i) => { b.visible = u > 0 && u < 1; if (!b.visible) return; const a = b.userData.a, v = 1.2 + (i % 4) * 0.5; b.position.set(p.x + Math.cos(a) * v * u, p.y + Math.sin(a * 1.3) * v * u * 0.8 - 2 * u * u, p.z + 0.3 + Math.abs(Math.sin(a)) * v * u * 0.5); }); };
}
