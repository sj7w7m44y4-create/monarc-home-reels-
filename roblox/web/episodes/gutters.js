// Roblox Town: GUTTERS. Neighbour's gutters clog -> storm turns them into a waterfall he showers in. Logan scoops his clean (huss).
import { THREE, buildTown, buildMacro, timeline, loganSmug, loganWin, hussIndex, HUSS_OFF, box, ball, camPath, seg, lerp, ease, easeOut, rng, waterMat } from '../kit.js';

const GZ = 4.6, GY = 4.45;            // front gutter of every house (z, y)

export default {
  duration: (window.VO ? window.VO.total : 20),
  async setup(S, VO) {
    const T = buildTown(S, { look: 'golden' });
    const { scene } = S; const R = rng(5);
    const LEAF = [0xc8742a, 0xa0522d, 0xd9a03a, 0x7a5a2a];
    const leavesIn = (hx, n) => { const g = new THREE.Group(); scene.add(g); const out = [];
      for (let i = 0; i < n; i++) { const l = box(0.22, 0.05, 0.16, LEAF[i % 4]); l.position.set(hx - 5 + R() * 10, GY + 0.12 + R() * 0.25, GZ - 0.1 + R() * 0.25); l.rotation.set(R(), R() * 3, R()); g.add(l); out.push(l); }
      // a little plant growing out of the gutter
      return { g, out }; };
    const nbLeaves = leavesIn(13, 160); leavesIn(-13, 120); leavesIn(26, 90);
    const myLeaves = leavesIn(0, 70);
    const sprout = new THREE.Group(); for (let i = 0; i < 5; i++) { const s = box(0.06, 0.5 + i * 0.1, 0.06, 0x4c9a2a); s.position.set(14 + i * 0.12, GY + 0.5, GZ); s.rotation.z = (i - 2) * 0.25; sprout.add(s); } scene.add(sprout);
    // waterfall off the neighbour's gutter
    const fall = new THREE.Group(); scene.add(fall);
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(3.2, GY, 0.12), new THREE.MeshStandardMaterial({ color: 0x7cc4ff, transparent: true, opacity: 0.45, roughness: 0.05, emissive: 0x15406a })); sheet.position.set(13.6, GY / 2, GZ + 0.35); fall.add(sheet);
    const streams = Array.from({ length: 60 }, (_, i) => { const d = ball(0.07, 0x9fd6ff); d.material = waterMat(); d.userData = { x: 12.1 + (i % 15) * 0.21, o: i * 0.083 }; fall.add(d); return d; });
    const splash = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.05, 32), new THREE.MeshStandardMaterial({ color: 0x9fd6ff, transparent: true, opacity: 0.6 })); splash.position.set(13.6, 0.05, GZ + 0.4); fall.add(splash);
    const bubbles = Array.from({ length: 10 }, () => { const b = ball(0.14, 0xffffff, { roughness: 0.2 }); scene.add(b); return b; });
    const shampoo = box(0.22, 0.5, 0.14, 0xff6ab0); T.nb.hold(shampoo, 'L', [0, -2.0, 0.25], [0, 0, 0]);
    // Logan's scoop + flying leaves
    const scoop = box(0.45, 0.2, 0.5, 0xd84a3a); T.logan.hold(scoop, 'R', [0, -2.1, 0.3], [0, 0, 0]);
    const bits = Array.from({ length: 30 }, (_, i) => { const l = box(0.22, 0.05, 0.16, LEAF[i % 4]); scene.add(l); return l; });
    // macro: gutter full of leaves, water spilling over onto the fascia
    const M = buildMacro(S);
    const ml = Array.from({ length: 70 }, (_, i) => { const l = box(0.4, 0.08, 0.3, LEAF[i % 4]); l.position.set(-6 + R() * 12, -0.1 + R() * 0.3, 1.1 + R() * 0.5); l.rotation.set(R() - 0.5, R() * 3, R() - 0.5); M.slope.add(l); return l; });
    const spill = Array.from({ length: 40 }, (_, i) => { const d = ball(0.12, 0x5ab0ff); d.material = waterMat(); d.userData = { x: -5 + (i % 10) * 1.1, o: i * 0.07 }; S.scene.add(d); return d; });
    const runoff = [-3, 0, 3].map(() => { const d = ball(0.16, 0x5ab0ff); d.material = waterMat(); d.scale.set(1, 0.7, 1.3); M.slope.add(d); return d; });

    const camHook = camPath([[0, [-1.5, 5.0, 27], [3, 4.4, 4]], [1.8, [5, 5.0, 19], [10, 4.6, 4.5]], [3.6, [11, 5.3, 9.5], [13.4, 4.6, 4.5]]]);
    const reset = (t) => { sheet.visible = splash.visible = false; streams.forEach((d) => (d.visible = false)); bubbles.forEach((b) => (b.visible = false)); shampoo.visible = scoop.visible = false;
      bits.forEach((b) => (b.visible = false)); ml.forEach((l) => (l.visible = true)); spill.forEach((d) => (d.visible = false)); runoff.forEach((d) => (d.visible = false)); myLeaves.g.visible = true; nbLeaves.g.visible = true; sprout.visible = true; };
    const shots = [
      (t, f, k) => { const [p, q] = camHook(t); S.look(p, q, 0.0022); T.nb.place(16.2, 0, 7.4, -0.4); T.nb.pose(S.moves.idle(t)); T.nb.face('smile'); },        // 0
      (t, f, k) => {                                          // 1: clogged -> water spills onto the house
        S.setLook('day');
        spill.forEach((d) => { const u = ((t * 0.9 + d.userData.o) % 1); d.visible = t > k.st(1) + 0.5; d.position.set(200 + d.userData.x, 2.2 - u * 2.6, 1.75 + u * 0.15); });
        S.look([200 + lerp(-1.2, 0.8, f), lerp(3.4, 3.0, f), lerp(7.2, 6.4, f)], [200, 1.9, 0.6], 0.004);
      },
      (t, f, k) => loganSmug(S, T, t, f, k),                 // 2
      (t, f, k) => {                                          // 3: huss - scooping the gutter, a jump cut per breath
        const i = hussIndex(t, k), X = [-3.2, 0.2, 3.4][i];
        myLeaves.out.forEach((l) => (l.visible = l.position.x > X + 1.6 + 1.6 * seg(t, k.st(3) + HUSS_OFF[i], k.st(3) + HUSS_OFF[i] + 0.2)));
        T.logan.place(X + 0.2, 2.35, GZ + 0.45, Math.PI); scoop.visible = true;
        T.logan.pose({ armR: 2.2 + 0.4 * Math.sin(t * 46), armL: 1.6, armRout: 0.5, armLout: 0.5, headX: -0.25 }); T.logan.face('determined');
        const u0 = seg(t, k.st(3) + HUSS_OFF[i], k.st(3) + HUSS_OFF[i] + 0.25);
        bits.forEach((b, j) => { b.visible = u0 > 0 && u0 < 1; const a = j * 2.1; b.position.set(X + 0.5 + Math.cos(a) * u0 * 2.5, GY + 0.4 + Math.sin(u0 * 3) * 1.1, GZ + 0.6 + Math.abs(Math.sin(a)) * u0 * 1.8); b.rotation.set(j + t * 10, j, t * 8); });
        S.look([X + [-0.9, 0.8, -0.7][i] + 0.2, GY + 3.1, GZ - 1.9], [X + 0.2, GY - 0.9, GZ + 1.3], 0.004);
      },
      (t, f, k) => {                                          // 4: clean gutter, water goes in
        S.setLook('day'); ml.forEach((l) => (l.visible = false));
        runoff.forEach((r, i) => { const d = seg(t, k.st(4) + 0.6 + i * 0.15, k.st(4) + 1.5 + i * 0.15); r.visible = d > 0 && d < 1; const z = lerp(-4.2, 1.3, d); r.position.set([-3, 0, 3][i], z < 0.78 ? M.SURF + 0.1 : M.SURF + 0.1 - (z - 0.78) * 1.8, z); });
        S.look([200 + lerp(-1.4, 1.0, ease(f)), lerp(4.2, 4.6, f), 6.2], [200, 2.4, 0.4], 0.0035);
      },
      (t, f, k) => { S.setLook('storm'); T.rain(t, true); S.look([lerp(1.5, 0, f), 5.5, lerp(30, 27, f)], [3, 3.6, 2], 0.0015); },   // 5: first big storm
      (t, f, k) => {                                          // 6: the waterfall shower
        S.setLook('storm'); T.rain(t, true); sheet.visible = splash.visible = true; shampoo.visible = true;
        streams.forEach((d) => { const u = ((t * 1.4 + d.userData.o) % 1); d.visible = true; d.position.set(d.userData.x, GY - u * GY, GZ + 0.35 + u * 0.3); });
        T.nb.place(13.6, 0, GZ + 0.55, 0); T.nb.pose({ armR: 2.9, armRout: 0.2 + 0.3 * Math.sin(t * 12), armL: 1.2, headZ: 0.1 * Math.sin(t * 5) }); T.nb.face('happy');
        bubbles.forEach((b, i) => { b.visible = true; b.position.set(13.6 + Math.sin(i * 1.7 + t * 2) * 0.45, 2.85 + (i % 3) * 0.12 + Math.sin(t * 3 + i) * 0.05, GZ + 0.55 + Math.cos(i * 1.3) * 0.3); });
        S.look([13.6 + lerp(1.8, 1.1, f), 2.9, GZ + lerp(6.0, 5.0, f)], [13.6, 2.4, GZ + 0.5], 0.004);
      },
      (t, f, k) => { S.setLook('storm'); T.rain(t, true); loganWin(S, T, t, f, k); },   // 7: Mine is just a gutter.
    ];
    return timeline(S, VO, T, shots, reset);
  },
};
