// Roblox Town kit: the shared street, Logan, the neighbour, the macro shingle set, attics, and the 8-shot timeline
// every "Roblox Town" reel uses (see STYLES.md). An episode passes one function per shot; the kit handles cuts.
//   0 hook (street)  1 problem  2 "Everyone... except me" (Logan smug)  3 huss (jump cut per breath)
//   4 the fix  5 time jump  6 the funny consequence  7 "Mine is ..." (held under the end card)
import { THREE, camPath, seg, lerp, ease, easeOut, clamp, rng } from './engine.js';

export { THREE, camPath, seg, lerp, ease, easeOut, clamp, rng };
export const HUSS_OFF = [0.014, 0.24, 0.428];            // the three breaths inside Logan's huss clip
// house geometry (matches blender/build_assets.py): front roof runs from the eave (z 4.35, y 4.6) to the ridge (z 0, y 7.76)
export const ROOF = { eaveZ: 4.35, eaveY: 4.6, ridgeY: 7.76, halfW: 5.1 };
export const roofAt = (f) => ({ z: ROOF.eaveZ * (1 - f), y: ROOF.eaveY + (ROOF.ridgeY - ROOF.eaveY) * f + 0.2 });   // f 0 eave .. 1 ridge
export const ROOF_TILT = Math.atan2(ROOF.ridgeY - ROOF.eaveY, ROOF.eaveZ);       // 36 deg

export function box(w, h, d, color, opts = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...opts }));
  m.castShadow = m.receiveShadow = true; return m;
}
export function ball(r, color, opts = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...opts }));
  m.castShadow = m.receiveShadow = true; return m;
}

export function buildTown(S, { look = 'golden' } = {}) {
  const { scene } = S;
  S.street({ z: 15 });
  const mine = S.house({ siding: '#efe6d8', roof: '#3b3d45', door: '#2b2b30' });
  const nbHouse = S.house({ siding: '#cfe0ea', roof: '#5a4a40', door: '#8a4a2e' }); nbHouse.position.x = 13;
  const left = S.house({ siding: '#f0d9c0', roof: '#4a5263', door: '#3f6e4a' }); left.position.x = -13;
  const farR = S.house({ siding: '#e6d0e0', roof: '#3d3f46' }); farR.position.x = 26;
  const farL = S.house({ siding: '#d8e6cf', roof: '#55483e' }); farL.position.x = -26;
  [[-6.6, 1], [6.8, 0.5], [19.5, 1.5], [-19.5, -1], [32, 1]].forEach(([x, z]) => { const p = S.prop('Pine'); p.position.set(x, 0, z); scene.add(p); });
  [[-3.2, 4.6], [3.2, 4.6], [9.8, 4.6], [16.2, 4.6], [-16.2, 4.6]].forEach(([x, z]) => { const b = S.prop('Bush'); b.position.set(x, 0, z); scene.add(b); });
  const mb = S.prop('Mailbox'); mb.position.set(4.6, 0, 9.2); scene.add(mb);
  const logan = S.character({ shirt: '#1d1d22', pants: '#3d5078', hat: 'beanie', hatColor: '#1d1d22', hair: 'hair', hairColor: '#4a3020' });
  const nb = S.character({ shirt: '#6fc28a', pants: '#6b4a2b', hat: 'beanie', hatColor: '#d94a4a', scarf: '#f0d24a' });
  const ladder = S.prop('Ladder'); ladder.rotation.x = -0.2; scene.add(ladder);
  // rain (only shown when an episode asks)
  const rainG = new THREE.Group(); scene.add(rainG); const rr = rng(7); const drops = [];
  const rainMat = new THREE.MeshBasicMaterial({ color: 0xbfd0e6, transparent: true, opacity: 0.55 });
  for (let i = 0; i < 900; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.6, 0.02), rainMat); d.userData = { x: -30 + rr() * 60, z: -4 + rr() * 26, o: rr() * 12 }; rainG.add(d); drops.push(d); }
  const rain = (t, on) => { rainG.visible = on; if (on) drops.forEach((d) => { const u = d.userData; d.position.set(u.x, 24 - ((t * 26 + u.o * 2) % 24), u.z); }); };
  return { mine, nbHouse, left, farR, farL, logan, nb, ladder, rain, look };
}

// big close-up shingle set far from the street (problem / fix beats)
export function buildMacro(S, { x = 200, color = 0x3b3d45, fascia = true } = {}) {
  const macro = new THREE.Group(); macro.position.set(x, 0, 0); S.scene.add(macro);
  const slope = new THREE.Group(); slope.rotation.x = 0.5; slope.position.set(0, 3, 0); macro.add(slope);
  const courses = [];
  for (let i = 0; i < 6; i++) {
    const c = box(14, 0.12, 1.5, i % 2 ? new THREE.Color(color).offsetHSL(0, 0, 0.04) : color, { roughness: 0.95 }); c.position.set(0, i * 0.11, -i * 1.1); slope.add(c); courses.push(c);
    for (let k = -7; k <= 7; k++) { const g = box(0.06, 0.125, 0.75, 0x1c1d22); g.position.set(k * 1.25 + (i % 2) * 0.62, i * 0.11 + 0.002, -i * 1.1 + 0.38); slope.add(g); }
    const sh = box(14, 0.02, 0.12, 0x15161a); sh.position.set(0, i * 0.11 - 0.05, -i * 1.1 + 0.74); slope.add(sh);
  }
  const drip = box(14, 0.5, 0.12, 0xdedede, { roughness: 0.4 }); drip.position.set(0, -0.2, 0.78); slope.add(drip);
  let gutter = null;
  if (fascia) { const f = box(14, 2.4, 0.5, 0xf1ece2); f.position.set(0, 1.4, -0.2); macro.add(f); }
  gutter = box(14, 0.7, 1.0, 0xeeeeea, { roughness: 0.35 }); gutter.position.set(0, -0.55, 1.35); slope.add(gutter);
  const light = new THREE.PointLight(0xfff0e0, 10, 30); light.position.set(x, 8, 8); S.scene.add(light);
  return { macro, slope, courses, gutter, SURF: 0.06, x };
}

export const waterMat = () => new THREE.MeshStandardMaterial({ color: 0x5ab0ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.9, emissive: 0x123a66 });

// shot timeline. shots = [fn0..fn7]; each fn(t, f, k) where f = 0..1 through its shot and k = shared context
export function timeline(S, VO, T, shots, reset = () => {}) {
  const L = VO.lines, st = (i) => L[i].start;
  const cut = (i) => st(i) - 0.08;
  const bounds = [0, cut(1), cut(2), cut(3), cut(4), cut(5), cut(6), cut(7), 1e9];
  return (t) => {
    S.setLook(T.look); T.rain(t, false); T.ladder.visible = false;
    T.logan.place(0, 0, -40, 0); T.logan.pose(S.moves.idle(t)); T.logan.face('neutral');
    T.nb.place(13, 0, -40, 0); T.nb.pose(S.moves.idle(t)); T.nb.face('neutral');
    reset(t);
    let i = 0; while (t >= bounds[i + 1]) i++;
    const end = i < 7 ? bounds[i + 1] : L[7].end + 0.6;
    const f = clamp((t - bounds[i]) / Math.max(0.01, end - bounds[i]));
    shots[i](t, f, { st, cut, i });
  };
}

// shot 2: Logan, arms crossed, smug, slow push in
export function loganSmug(S, T, t, f, k) {
  T.logan.place(0, 0, 8.2, 0);
  T.logan.pose({ ...S.moves.crossArms(), headY: 0.05 * Math.sin(t * 2) }); T.logan.face(t < k.st(2) + 0.55 ? 'neutral' : 'smug');
  S.look([lerp(0.9, 0.35, ease(f)), 2.55, lerp(12.6, 11.2, ease(f))], [0, 2.35, 8.2], 0.006);
}
// which breath of the huss we are on (0,1,2)
export const hussIndex = (t, k) => (t < k.st(3) + HUSS_OFF[1] - 0.03 ? 0 : t < k.st(3) + HUSS_OFF[2] - 0.03 ? 1 : 2);
// shot 7: Logan in his yard / attic, smug, end card covers the tail
export function loganWin(S, T, t, f, k, { x = 0, z = 8.2, face = 'smug' } = {}) {
  T.logan.place(x, 0, z, 0); T.logan.pose({ ...S.moves.idle(t), armR: 0.25, armL: 0.25 }); T.logan.face(t < k.st(7) + 0.35 ? 'neutral' : face);
  S.look([x + lerp(0.9, 0.4, ease(f)), 2.6, z + lerp(4.4, 3.2, ease(f))], [x, 2.35, z], 0.006);
}
