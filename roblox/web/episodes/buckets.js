// Roblox Town: BUCKETS. Neighbour catches leaks in buckets -> 47 buckets and a drum band. Logan fixes the roof (huss).
import { THREE, buildTown, buildMacro, timeline, loganSmug, hussIndex, HUSS_OFF, box, ball, roofAt, camPath, seg, lerp, ease, easeOut, rng, waterMat } from '../kit.js';

export default {
  duration: (window.VO ? window.VO.total : 20),
  async setup(S, VO) {
    const T = buildTown(S, { look: 'day' });
    const { scene } = S; const R = rng(9); const WM = waterMat();
    const drop = () => { const d = ball(0.07, 0x5ab0ff); d.material = WM; d.scale.set(1, 1.5, 1); scene.add(d); return d; };
    // hook: neighbour on the lawn holding a bucket up under a drip off the eave
    const hookBucket = S.prop('Bucket'); T.nb.hold(hookBucket, 'R', [0, -2.3, 0.2], [Math.PI, 0, 0]);
    const hookDrips = Array.from({ length: 6 }, drop);
    // neighbour's attic: buckets everywhere, he plays them
    const AT = S.attic(); AT.position.set(-200, 0, 0);
    const atticLight = new THREE.PointLight(0xffe0b0, 24, 18); atticLight.position.set(-200, 3.4, 2.6); scene.add(atticLight);
    const buckets = []; for (let i = 0; i < 47; i++) { const b = S.prop('Bucket'); const a = R() * Math.PI * 2, r = 1.4 + R() * 2.8; b.position.set(-200 + Math.cos(a) * r, 0, 0.6 + Math.sin(a) * r * 0.75); b.scale.setScalar(0.8 + R() * 0.5); scene.add(b); buckets.push(b); }
    const kit = [[-1.1, 0.9], [-0.4, 1.35], [0.4, 1.35], [1.1, 0.9]].map(([x, z]) => { const b = S.prop('Bucket'); b.rotation.x = Math.PI; b.position.set(-200 + x, 0.62, 1.4 + z); b.scale.setScalar(1.15); scene.add(b); return b; });
    const sticks = ['L', 'R'].map((h) => T.nb.hold(box(0.06, 0.06, 0.8, 0xd9a441), h, [0, -2.05, 0.55], [0.3, 0, 0]));
    const atticDrips = Array.from({ length: 14 }, drop);
    // Logan: hammer, new shingles slapping down on his roof
    const hammer = new THREE.Group(); hammer.add(box(0.07, 0.07, 0.9, 0xd9a441)); const hh = box(0.3, 0.14, 0.14, 0x444444, { metalness: 0.6 }); hh.position.z = -0.45; hammer.add(hh);
    T.logan.hold(hammer, 'R', [0, -2.0, 0.2], [Math.PI / 2, 0, 0]);
    const patches = [-3, 0.3, 3.4].map((x) => { const p = roofAt(0.32); const s = box(1.4, 0.14, 0.7, 0x2e3036); s.position.set(x + 1.0, p.y + 0.06, p.z + 0.25); s.rotation.x = Math.atan2(3.16, 4.35); scene.add(s); return s; });
    const holes = [-3, 0.3, 3.4].map((x) => { const p = roofAt(0.32); const h = box(0.9, 0.16, 0.5, 0x050505); h.position.set(x + 1.0, p.y + 0.02, p.z + 0.25); h.rotation.x = Math.atan2(3.16, 4.35); scene.add(h); return h; });
    // Logan's dry attic
    const DRY = S.attic(); DRY.position.set(-260, 0, 0);
    const lamp = new THREE.PointLight(0xffd8a0, 26, 16); lamp.position.set(-259, 2.6, 3); scene.add(lamp);
    const mug = S.prop('Mug');
    // macro: a hole in the shingle, the drop goes through; then a new shingle covers it
    const M = buildMacro(S);
    const mhole = box(1.0, 0.14, 0.6, 0x030303); mhole.position.set(0.5, 0.12, -1.25); M.slope.add(mhole);
    const mdrops = [0, 1, 2].map(() => { const d = ball(0.16, 0x5ab0ff); d.material = waterMat(); d.scale.set(1, 0.7, 1.3); M.slope.add(d); return d; });
    const newShingle = box(2.6, 0.13, 1.3, 0x3b3d45, { roughness: 0.9 }); M.slope.add(newShingle);

    const camHook = camPath([[0, [-1.0, 4.4, 26], [4, 3.6, 5]], [1.8, [6, 3.8, 18], [11, 3.4, 5.5]], [3.6, [12.2, 3.0, 10.4], [13.2, 3.3, 4.9]]]);
    const reset = () => { hookBucket.visible = false; hookDrips.forEach((d) => (d.visible = false)); sticks.forEach((s) => (s.visible = false)); atticDrips.forEach((d) => (d.visible = false)); hammer.visible = false; mug.visible = false;
      patches.forEach((p) => (p.visible = false)); holes.forEach((h) => (h.visible = true)); mhole.visible = true; mdrops.forEach((d) => (d.visible = false)); newShingle.visible = false; };
    const shots = [
      (t, f, k) => {                                          // 0: everyone fixes leaks with a bucket
        const [p, q] = camHook(t); S.look(p, q, 0.002);
        hookBucket.visible = true; T.nb.place(13.2, 0, 4.85, 0.2); T.nb.pose({ armR: 2.9, armRout: 0.15, armL: 0.2, headX: -0.2 }); T.nb.face('smile');
        hookDrips.forEach((d, i) => { const u = ((t * 1.3 + i / 6) % 1); d.visible = true; d.position.set(13.2, lerp(4.3, 3.45, u * u), 4.62); });
      },
      (t, f, k) => {                                          // 1: the bucket doesn't fix the hole
        S.setLook('day');
        mdrops.forEach((d, i) => { const u = seg(t, k.st(1) + 0.3 + i * 0.5, k.st(1) + 1.1 + i * 0.5); d.visible = u > 0 && u < 0.98; d.position.set(0.5, 0.42 - (u > 0.85 ? (u - 0.85) * 4 : 0), lerp(-4.0, -1.25, Math.min(1, u / 0.85))); });
        S.look([200 + lerp(-0.8, 0.6, f), lerp(6.4, 5.8, f), lerp(5.0, 4.2, f)], [200.3, 3.3, -1.4], 0.004);
      },
      (t, f, k) => loganSmug(S, T, t, f, k),                 // 2
      (t, f, k) => {                                          // 3: huss - new shingles slapped on, a jump cut per breath
        const i = hussIndex(t, k), X = [-3, 0.3, 3.4][i], p = roofAt(0.32);
        patches.forEach((pt, j) => { const done = j < i || (j === i && t > k.st(3) + HUSS_OFF[i] + 0.08); pt.visible = done; holes[j].visible = !done; });
        T.logan.place(X, p.y - 0.15, p.z, 0); hammer.visible = true;
        T.logan.pose({ armR: 1.3 + 0.6 * Math.abs(Math.sin(t * 30)), armL: 0.5, legL: 0.25, headX: 0.3 }); T.logan.face('determined');
        S.look([X + [-1.2, 1.0, -0.8][i], p.y + 3.4, p.z + 4.4], [X + 0.4, p.y + 0.6, p.z - 0.4], 0.005);
      },
      (t, f, k) => {                                          // 4: find it, fix it, done
        S.setLook('day');
        const u = easeOut(seg(t, k.st(4) + 0.5, k.st(4) + 0.85)); newShingle.visible = true; newShingle.position.set(0.5, lerp(1.6, 0.24, u), -1.25); mhole.visible = u < 1;
        mdrops.forEach((d, i) => { const v = seg(t, k.st(4) + 1.1 + i * 0.2, k.st(4) + 1.9 + i * 0.2); d.visible = v > 0 && v < 1; const z = lerp(-4.2, 1.6, v); d.position.set(-1 + i, z < 0.78 ? M.SURF + 0.16 : M.SURF + 0.16 - (z - 0.78) * 1.8, z); });
        S.look([200 + lerp(-1.0, 0.8, f), lerp(6.0, 5.6, f), lerp(5.2, 4.6, f)], [200.3, 3.2, -1.2], 0.004);
      },
      (t, f, k) => {                                          // 5: three months later (the neighbour's attic)
        S.setLook('interior');
        atticDrips.forEach((d, i) => { const u = ((t * 1.1 + i * 0.137) % 1); d.visible = true; d.position.set(-203.5 + (i % 7) * 1.1, lerp(4.0, 0.9, u * u), -1.5 + Math.floor(i / 7) * 2.6); });
        T.nb.place(-200, 0, 2.2, 0); T.nb.pose(S.moves.sit()); T.nb.face('neutral');
        S.look([-200 + lerp(2.2, 1.4, f), lerp(3.6, 3.2, f), lerp(10.5, 9.5, f)], [-200.2, 1.2, 0.8], 0.003);
      },
      (t, f, k) => {                                          // 6: 47 buckets, a drum band
        S.setLook('interior'); sticks.forEach((s) => (s.visible = true));
        atticDrips.forEach((d, i) => { const u = ((t * 1.1 + i * 0.137) % 1); d.visible = true; d.position.set(-203.5 + (i % 7) * 1.1, lerp(4.0, 0.9, u * u), -1.5 + Math.floor(i / 7) * 2.6); });
        const b1 = Math.abs(Math.sin(t * 13)), b2 = Math.abs(Math.sin(t * 13 + 1.6));
        T.nb.place(-200, -0.35, 2.4, 0); T.nb.pose({ ...S.moves.sit(), armL: 0.7 + 0.6 * b1, armR: 0.7 + 0.6 * b2, armLout: 0.35, armRout: 0.35, headX: 0.15 * Math.sin(t * 13), headZ: 0.1 * Math.sin(t * 6.5) });
        T.nb.face(Math.sin(t * 3) > 0 ? 'happy' : 'smug');
        S.look([-200 + lerp(1.2, 0.5, ease(f)), 2.6, lerp(7.6, 6.6, ease(f))], [-200, 1.4, 2.2], 0.005);
      },
      (t, f, k) => {                                          // 7: I have zero (Logan's dry attic)
        S.setLook('interior'); mug.visible = true;
        T.logan.place(-260, -0.75, 1.0, 0.15); T.logan.pose({ ...S.moves.sit(), armR: 1.55 + 0.05 * Math.sin(t * 2), armL: 0.2 }); T.logan.face(t < k.st(7) + 0.35 ? 'neutral' : 'smug');
        const ff = seg(t, k.cut(7), VO.lines[7].end + 0.4);
        S.look([-260 + lerp(1.0, 0.4, ease(ff)), 2.0, lerp(7.6, 6.4, ease(ff))], [-260, 1.05, 1.0], 0.005);
      },
    ];
    T.logan.hold(mug, 'R', [0, -2.05, 0.35], [0, 0, 0]);
    return timeline(S, VO, T, shots, reset);
  },
};
