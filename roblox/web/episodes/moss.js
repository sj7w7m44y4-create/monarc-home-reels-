// Roblox Town: MOSS. Neighbour lets moss grow -> mows his roof in spring. Logan scrubs his off (huss).
import { THREE, buildTown, buildMacro, timeline, loganSmug, loganWin, hussIndex, HUSS_OFF, box, ball, roofAt, ROOF_TILT, camPath, seg, lerp, ease, easeOut, rng, waterMat } from '../kit.js';

export default {
  duration: (window.VO ? window.VO.total : 20),
  async setup(S, VO) {
    const T = buildTown(S, { look: 'golden' });
    const { scene } = S; const R = rng(3);
    // moss tufts on a roof
    const mossOn = (hx, n, scale = 1) => {
      const g = new THREE.Group(); scene.add(g); const tufts = [];
      for (let i = 0; i < n; i++) {
        const f = 0.05 + R() * 0.85, p = roofAt(f);
        const m = ball(0.28 + R() * 0.22, [0x5f8f3a, 0x6fa043, 0x4f7a32][i % 3], { roughness: 1 }); m.scale.set(1.4 * scale, 0.45 * scale, 1.1 * scale);
        m.position.set(hx - 4.6 + R() * 9.2, p.y + 0.05, p.z); m.rotation.x = ROOF_TILT; g.add(m); tufts.push(m);
      }
      return { g, tufts };
    };
    const nbMoss = mossOn(13, 90, 1.3); mossOn(-13, 70, 1.1); mossOn(26, 60, 1.0); mossOn(-26, 60, 1.0);
    const myMoss = mossOn(0, 24, 0.8);
    // spring: the neighbour's roof is a lawn
    const lawn = box(10.3, 0.5, 5.5, 0x5fa83a, { roughness: 1 }); const mid = roofAt(0.5); lawn.position.set(13, mid.y + 0.1, mid.z); lawn.rotation.x = ROOF_TILT; scene.add(lawn);
    const blades = new THREE.Group(); scene.add(blades);
    for (let i = 0; i < 160; i++) { const f = R(), p = roofAt(f); const b = box(0.05, 0.25 + R() * 0.2, 0.05, 0x4c9a2a); b.position.set(13 - 5 + R() * 10, p.y + 0.5, p.z); b.rotation.set(ROOF_TILT * 0.4, 0, (R() - 0.5) * 0.4); blades.add(b); }
    const mower = new THREE.Group(); scene.add(mower);
    const body = box(1.0, 0.45, 0.8, 0xd8342c); body.position.y = 0.35; mower.add(body);
    const motor = box(0.5, 0.3, 0.45, 0x2a2a2a); motor.position.set(0, 0.7, 0); mower.add(motor);
    [[-0.45, 0.35], [0.45, 0.35], [-0.45, -0.35], [0.45, -0.35]].forEach(([x, z]) => { const w = ball(0.16, 0x111111); w.position.set(x, 0.15, z); mower.add(w); });
    [-0.3, 0.3].forEach((x) => { const h = box(0.06, 0.06, 1.3, 0x888888, { metalness: 0.6 }); h.position.set(x, 0.85, 0.85); h.rotation.x = -0.6; mower.add(h); });
    const clip = []; for (let i = 0; i < 40; i++) { const c = box(0.06, 0.06, 0.18, 0x6fbf3a); scene.add(c); clip.push(c); }
    const bits = []; for (let i = 0; i < 30; i++) { const c = box(0.16, 0.08, 0.14, [0x5f8f3a, 0x6fa043][i % 2]); scene.add(c); bits.push(c); }
    // Logan's brush
    const brush = new THREE.Group(); const bh = box(0.08, 0.08, 1.6, 0xd9a441); brush.add(bh); const bb = box(0.6, 0.18, 0.3, 0x2a2a2a); bb.position.z = -0.8; brush.add(bb);
    T.logan.hold(brush, 'R', [0, -2.0, 0.2], [Math.PI / 2, 0, 0]); brush.visible = false;
    // macro set with moss + a lifted shingle
    const M = buildMacro(S);
    const mm = []; for (let i = 0; i < 26; i++) { const m = ball(0.2 + R() * 0.16, [0x5f8f3a, 0x6fa043, 0x4f7a32][i % 3], { roughness: 1 }); m.scale.set(1.5, 0.5, 1.2); m.position.set(-5 + R() * 10, M.SURF + 0.12 + Math.floor(R() * 3) * 0.11, -R() * 3.4); M.slope.add(m); mm.push(m); }
    const lifted = M.courses[1]; const drop = ball(0.16, 0x5ab0ff); drop.material = waterMat(); drop.scale.set(1, 0.7, 1.3); M.slope.add(drop);
    const rollers = [-2, 1, 3.5].map(() => { const d = drop.clone(); M.slope.add(d); return d; });

    const camHook = camPath([[0, [-1.5, 5.2, 27], [3, 4.6, 3]], [1.8, [5, 5.6, 21], [10, 5.4, 3]], [3.6, [11, 6.4, 13], [13.5, 6.2, 2]]]);
    const shots = [
      (t, f, k) => {                                    // 0: everyone lets moss grow
        const [p, q] = camHook(t); S.look(p, q, 0.0018);
        T.nb.place(15.5, 0, 7.5, -0.3); T.nb.pose(S.moves.wave(t)); T.nb.face('happy');
        lawn.visible = blades.visible = mower.visible = false; clip.forEach((c) => (c.visible = false)); myMoss.g.visible = true; nbMoss.g.visible = true;
      },
      (t, f, k) => {                                    // 1: moss holds water and lifts the shingles
        S.setLook('day'); mm.forEach((m) => (m.visible = true));
        lifted.rotation.x = -0.16 * ease(seg(t, k.st(1) + 0.4, k.st(1) + 1.2));
        const d = seg(t, k.st(1) + 0.9, k.cut(2) - 0.1); drop.visible = d > 0 && d < 1; drop.position.set(1.5, M.SURF + 0.25, lerp(-3.4, -1.0, ease(d)));
        rollers.forEach((r) => (r.visible = false));
        S.look([200 + lerp(-1.0, 0.8, f), lerp(6.6, 6.0, f), lerp(5.2, 4.4, f)], [200, 3.4, -1.2], 0.004);
      },
      (t, f, k) => { myMoss.g.visible = true; loganSmug(S, T, t, f, k); },                   // 2
      (t, f, k) => {                                    // 3: huss - scrubbing his roof, a jump cut per breath
        const i = hussIndex(t, k), X = [-3, 0.3, 3.2][i], p = roofAt(0.32);
        myMoss.tufts.forEach((m) => (m.visible = m.position.x > X + 1.8 + 1.4 * seg(t, k.st(3) + HUSS_OFF[i], k.st(3) + HUSS_OFF[i] + 0.18)));
        T.logan.place(X, p.y - 0.15, p.z, 0); brush.visible = true;
        const u0 = seg(t, k.st(3) + HUSS_OFF[i], k.st(3) + HUSS_OFF[i] + 0.22);
        bits.forEach((c, j) => { const a = j * 2.4, sp = 1 + (j % 5) * 0.35; c.visible = u0 > 0 && u0 < 1; c.position.set(X + 0.8 + Math.cos(a) * u0 * 2.2 * sp, p.y + 0.3 + Math.sin(u0 * 3) * 1.2 * sp * 0.6, p.z + Math.sin(a) * u0 * 1.4); c.rotation.set(j + t * 12, j, t * 9); });
        T.logan.pose({ armR: 1.2 + 0.5 * Math.sin(t * 46), armL: 0.6, armRout: 0.2, legL: 0.25, headX: 0.25 }); T.logan.face('determined');
        S.look([X + [-1.2, 1.0, -0.8][i], p.y + 3.4, p.z + 4.4], [X, p.y + 0.6, p.z - 0.6], 0.005);
      },
      (t, f, k) => {                                    // 4: moss off, shingles flat, water rolls off
        S.setLook('day'); mm.forEach((m) => (m.visible = false)); lifted.rotation.x = 0; drop.visible = false;
        rollers.forEach((r, i) => { const d = seg(t, k.st(4) + 0.9 + i * 0.12, k.st(4) + 1.7 + i * 0.12); r.visible = d > 0 && d < 1; const z = lerp(-4.2, 1.6, d); r.position.set([-2, 1, 3.5][i], z < 0.78 ? M.SURF + 0.1 : M.SURF + 0.1 - (z - 0.78) * 1.8, z); });
        S.look([200 + lerp(-1.6, 1.2, ease(f)), lerp(4.6, 4.9, f), 6.0], [200, 3.2, -0.6], 0.0035);
      },
      (t, f, k) => {                                    // 5: Spring.
        S.setLook('day'); myMoss.g.visible = false; nbMoss.g.visible = false; lawn.visible = blades.visible = true; mower.visible = false;
        S.look([lerp(9, 10.5, f), 7.2, lerp(22, 19, f)], [13, 5.6, 2], 0.0015);
      },
      (t, f, k) => {                                    // 6: my neighbour mows his roof
        S.setLook('day'); myMoss.g.visible = false; nbMoss.g.visible = false; lawn.visible = blades.visible = mower.visible = true;
        const x = lerp(9.5, 16, ease(f)), p = roofAt(0.45);
        mower.position.set(x, p.y + 0.45, p.z); mower.rotation.set(0, -Math.PI / 2, 0);
        mower.position.y += Math.sin(t * 40) * 0.02;
        T.nb.place(x - 1.5, p.y + 0.4, p.z, Math.PI / 2); T.nb.pose({ armL: 1.3, armR: 1.3, ...S.moves.walk(t, 1.2), armL: 1.3, armR: 1.3 }); T.nb.face('happy');
        clip.forEach((c, i) => { const u = ((t * 1.6 + i * 0.137) % 1); c.visible = true; c.position.set(x + 0.4 + u * 2.2, p.y + 0.6 + Math.sin(u * 3.1) * 1.4, p.z + 0.6 + (i % 5 - 2) * 0.15); c.rotation.set(t * 9 + i, i, t * 7); });
        S.look([x + lerp(2.5, 1.5, f), p.y + 3.2, p.z + 8.5], [x - 0.6, p.y + 1.2, p.z], 0.003);
      },
      (t, f, k) => { S.setLook('day'); lawn.visible = blades.visible = true; myMoss.g.visible = false; clip.forEach((c) => (c.visible = false)); loganWin(S, T, t, f, k); },   // 7: Mine is a roof.
    ];
    const reset = () => { lawn.visible = blades.visible = mower.visible = false; clip.forEach((c) => (c.visible = false)); myMoss.g.visible = true; nbMoss.g.visible = true; brush.visible = false;
      mm.forEach((m) => (m.visible = true)); lifted.rotation.x = 0; drop.visible = false; rollers.forEach((r) => (r.visible = false)); myMoss.tufts.forEach((m) => (m.visible = true)); bits.forEach((c) => (c.visible = false)); };
    return timeline(S, VO, T, shots, reset);
  },
};
