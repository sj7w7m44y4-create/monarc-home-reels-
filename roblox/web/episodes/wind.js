// Roblox Town: WIND. Neighbour ignores loose shingles -> next storm they fly to Portland. Logan nails his down (huss).
import { THREE, buildTown, buildMacro, timeline, loganSmug, loganWin, hussIndex, HUSS_OFF, box, roofAt, ROOF_TILT, camPath, seg, lerp, ease, easeOut, rng } from '../kit.js';

export default {
  duration: (window.VO ? window.VO.total : 20),
  async setup(S, VO) {
    const T = buildTown(S, { look: 'golden' });
    const { scene } = S; const R = rng(13);
    const onRoof = (hx, f, x, color, w = 1.1, d = 0.6) => { const p = roofAt(f); const m = box(w, 0.13, d, color); m.position.set(hx + x, p.y + 0.04, p.z); m.rotation.x = ROOF_TILT; scene.add(m); return m; };
    const loose = [[0.3, -2.8], [0.45, 0.6], [0.6, 2.4], [0.25, 3.6]].map(([f, x]) => onRoof(13, f, x, 0x9a7a5a, 1.3, 0.7));
    // branches on the lawn after the windstorm
    [[11, 8.6, 0.4], [15.5, 9.2, -0.6], [2.5, 10.5, 1.1]].forEach(([x, z, r]) => { const b = box(1.6, 0.14, 0.14, 0x6b4a2b); b.position.set(x, 0.08, z); b.rotation.y = r; scene.add(b); });
    // the swarm of shingles heading to Portland + the road sign
    const swarm = Array.from({ length: 70 }, (_, i) => { const s = box(0.9, 0.08, 0.45, [0x5a4a40, 0x4e4038, 0x6a5040][i % 3]); s.userData = { a: R() * 6.28, r: R(), h: R() }; scene.add(s); return s; });
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
    g.fillStyle = '#1f6b3a'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(12, 12, 488, 232);
    g.fillStyle = '#fff'; g.font = 'bold 84px sans-serif'; g.textAlign = 'center'; g.fillText('PORTLAND', 256, 120); g.font = 'bold 64px sans-serif'; g.fillText('→  8 MI', 256, 205);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const sign = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.7, 0.15), [0, 0, 0, 0, 0, 0].map((_, i) => new THREE.MeshStandardMaterial(i === 4 ? { map: tex } : { color: 0x1f6b3a })));
    sign.position.set(14.6, 4.9, 13.2); scene.add(sign);
    [-1.6, 1.6].forEach((dx) => { const post = box(0.18, 4.4, 0.18, 0x999999, { metalness: 0.5 }); post.position.set(14.6 + dx * 0.75, 2.0, 13.1); scene.add(post); });
    // Logan: hammer + new shingles slapped onto his roof
    const hammer = new THREE.Group(); hammer.add(box(0.07, 0.07, 0.9, 0xd9a441)); const hh = box(0.3, 0.14, 0.14, 0x444444, { metalness: 0.6 }); hh.position.z = -0.45; hammer.add(hh);
    T.logan.hold(hammer, 'R', [0, -2.0, 0.2], [Math.PI / 2, 0, 0]);
    const mine = [-3, 0.3, 3.4].map((x) => onRoof(0, 0.32, x + 1.0, 0x6a6c74));
    const fixed = [-3, 0.3, 3.4].map((x) => onRoof(0, 0.32, x + 1.0, 0x2e3036));
    const sparks = Array.from({ length: 12 }, () => { const s = box(0.06, 0.06, 0.06, 0xfff2a0, { emissive: 0xffd070, emissiveIntensity: 2 }); scene.add(s); return s; });
    // macro: one loose tab flaps, then the rest peel off; then nails go in
    const M = buildMacro(S);
    const tabs = [-3.75, -1.25, 1.25, 3.75].map((x) => { const t = new THREE.Group(); const b = box(2.4, 0.12, 1.2, 0x6a6c76); b.position.z = 0.6; t.add(b); t.position.set(x, 0.24, -1.5); M.slope.add(t); return t; });
    const nails = [-1.9, -0.6, 0.6, 1.9].map((x) => { const n = box(0.3, 0.07, 0.3, 0xf2f3f6, { metalness: 0.6, roughness: 0.25, emissive: 0x333333 }); n.position.set(x, 0.32, -0.9); M.slope.add(n); return n; });
    const gust = Array.from({ length: 14 }, (_, i) => { const l = box(1.8 + (i % 3) * 0.6, 0.03, 0.03, 0xffffff, { transparent: true, opacity: 0.6 }); scene.add(l); return l; });

    const camHook = camPath([[0, [-1.0, 5.2, 27], [4, 4.6, 3]], [1.8, [6, 5.2, 20], [11, 4.8, 3.5]], [3.8, [12.2, 3.6, 15.4], [13.3, 4.2, 5]]]);
    const reset = () => { swarm.forEach((s) => (s.visible = false)); sign.visible = true; hammer.visible = false; mine.forEach((m) => (m.visible = true)); fixed.forEach((m) => (m.visible = false));
      sparks.forEach((s) => (s.visible = false)); tabs.forEach((t) => { t.visible = true; t.rotation.set(0, 0, 0); t.position.y = 0.24; t.position.z = -1.5; }); nails.forEach((n) => (n.visible = false)); gust.forEach((l) => (l.visible = false)); loose.forEach((l) => { l.visible = true; l.rotation.set(ROOF_TILT, 0, 0); }); };
    const gusts = (t, cx, cy, cz, span = 6) => gust.forEach((l, i) => { const u = ((t * 1.6 + i * 0.13) % 1); l.visible = true; l.position.set(cx - span + u * span * 2, cy + (i % 5) * 0.5 - 1, cz + (i % 3) * 0.4); });
    const shots = [
      (t, f, k) => {                                          // 0: "it survived the windstorm" (it did not)
        const [p, q] = camHook(t); S.look(p, q, 0.0018);
        loose.forEach((l, i) => (l.rotation.x = ROOF_TILT - 0.5 - 0.4 * Math.abs(Math.sin(t * 8 + i))));
        T.nb.place(13.4, 0, 7.6, -0.15); T.nb.pose({ ...S.moves.crossArms(), headY: 0.05 * Math.sin(t * 2) }); T.nb.face('smug');
      },
      (t, f, k) => {                                          // 1: one loose shingle -> the storm takes the rest
        S.setLook('day'); gusts(t, 200, 3.8, 1.2);
        tabs.forEach((tb, i) => { const order = [1, 2, 0, 3][i]; const go = seg(t, k.st(1) + 0.7 + order * 0.28, k.st(1) + 1.4 + order * 0.28);
          if (order === 0) tb.rotation.x = -0.35 - 0.3 * Math.abs(Math.sin(t * 14)); else tb.rotation.x = -0.2 * Math.abs(Math.sin(t * 14 + i)) * (go > 0 ? 1 : 0);
          if (go > 0) { tb.rotation.x = -go * 2.2; tb.position.y = 0.24 + go * go * 1.8; tb.position.z = -1.5 - go * 1.5; } });
        S.look([200 + lerp(-0.8, 0.6, f), lerp(6.4, 6.0, f), lerp(5.2, 4.6, f)], [200, 3.4, -1.3], 0.004);
      },
      (t, f, k) => loganSmug(S, T, t, f, k),                 // 2
      (t, f, k) => {                                          // 3: huss - new shingles nailed on, a jump cut per breath
        const i = hussIndex(t, k), X = [-3, 0.3, 3.4][i], p = roofAt(0.32);
        mine.forEach((m, j) => { const done = j < i || (j === i && t > k.st(3) + HUSS_OFF[i] + 0.08); m.visible = !done; fixed[j].visible = done; });
        T.logan.place(X, p.y - 0.15, p.z, 0); hammer.visible = true;
        T.logan.pose({ armR: 1.3 + 0.6 * Math.abs(Math.sin(t * 30)), armL: 0.5, legL: 0.25, headX: 0.3 }); T.logan.face('determined');
        const u0 = seg(t, k.st(3) + HUSS_OFF[i] + 0.05, k.st(3) + HUSS_OFF[i] + 0.2);
        sparks.forEach((s, j) => { s.visible = u0 > 0 && u0 < 1; const a = j * 0.52; s.position.set(X + 1.0 + Math.cos(a) * u0 * 0.9, p.y + 0.3 + Math.sin(a) * u0 * 0.6 + u0 * 0.3, p.z + 0.2); });
        S.look([X + [-1.2, 1.0, -0.8][i], p.y + 3.4, p.z + 4.4], [X + 0.4, p.y + 0.6, p.z - 0.4], 0.005);
      },
      (t, f, k) => {                                          // 4: replaced, nailed down right - the wind does nothing
        S.setLook('day'); gusts(t, 200, 3.8, 1.2);
        nails.forEach((n, i) => { const u = seg(t, k.st(4) + 1.1 + i * 0.18, k.st(4) + 1.2 + i * 0.18); n.visible = u > 0; n.position.y = 0.32 + (1 - u) * 0.5; });
        S.look([200 + lerp(-0.8, 0.6, f), lerp(6.4, 6.0, f), lerp(5.2, 4.6, f)], [200, 3.4, -1.3], 0.004);
      },
      (t, f, k) => { S.setLook('storm'); T.rain(t, true); gusts(t, 6, 6, 8, 14); S.look([lerp(4, 6, f), 6, lerp(30, 27, f)], [7, 4.2, 2], 0.0015); },      // 5: next storm
      (t, f, k) => {                                          // 6: they flew to Portland
        S.setLook('storm'); T.rain(t, true); loose.forEach((l) => (l.visible = false));
        swarm.forEach((s, i) => { const u = ((t * 0.55 + s.userData.r) % 1); s.visible = true;
          s.position.set(lerp(10, 26, u), 4.6 + u * 3.2 + Math.sin(t * 4 + i) * 0.5 + s.userData.h * 2.5, lerp(3, 13, u) + Math.cos(t * 3 + i) * 0.6); s.rotation.set(t * 6 + i, t * 4 + i, t * 5); });
        T.nb.place(lerp(14, 16.5, f), 0, 10.5, 1.0); T.nb.pose({ ...S.moves.run(t), armL: 2.8, armR: 2.8 }); T.nb.face('shock');
        S.look([lerp(11.5, 12.5, f), 4.4, 24], [15.2, 5.2, 11], 0.0015);
      },
      (t, f, k) => { S.setLook('storm'); T.rain(t, true); mine.forEach((m) => (m.visible = false)); fixed.forEach((m) => (m.visible = true)); loganWin(S, T, t, f, k); },   // 7: mine stayed home
    ];
    return timeline(S, VO, T, shots, reset);
  },
};
