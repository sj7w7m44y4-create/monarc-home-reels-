// Roblox Town: RACCOONS. "The roof is fine" -> raccoons move into the attic and pay rent. Logan inspects (huss).
import { THREE, buildTown, buildMacro, timeline, loganSmug, hussIndex, HUSS_OFF, box, ball, roofAt, ROOF_TILT, camPath, seg, lerp, ease, easeOut, rng } from '../kit.js';

export default {
  duration: (window.VO ? window.VO.total : 20),
  async setup(S, VO) {
    const T = buildTown(S, { look: 'golden' });
    const { scene } = S; const R = rng(11);
    const onRoof = (hx, f, x, w, d, color) => { const p = roofAt(f); const m = box(w, 0.16, d, color); m.position.set(hx + x, p.y + 0.02, p.z); m.rotation.x = ROOF_TILT; scene.add(m); return m; };
    // the neighbour's roof: missing shingles, a flapping one, a hole
    const damage = [onRoof(13, 0.25, -2.5, 1.2, 0.7, 0x2a1a10), onRoof(13, 0.55, 1.8, 0.9, 0.6, 0x2a1a10), onRoof(13, 0.4, -0.5, 1.4, 0.9, 0x050505), onRoof(13, 0.7, -1.6, 0.8, 0.5, 0x2a1a10)];
    const flap = onRoof(13, 0.32, 3.0, 1.1, 0.6, 0x4a3a30);
    const mug = S.prop('Mug'); T.nb.hold(mug, 'R', [0, -2.05, 0.35], [0, 0, 0]);
    // raccoons: small grey blocky guys with ears and a striped tail
    const raccoon = (scale = 0.3) => {
      const c = S.character({ shirt: '#7d7f86', pants: '#5b5d63', skin: '#a3a5ab', hair: null, scale });
      [-0.55, 0.55].forEach((x) => { const e = box(0.35, 0.45, 0.2, 0x3a3b40); e.position.set(x, 0.55, 0); c.J.HatSocket.add(e); });
      const mask = box(1.5, 0.32, 0.1, 0x222326); mask.position.set(0, -0.62, -0.62); c.J.HatSocket.add(mask);
      const tail = new THREE.Group(); for (let i = 0; i < 5; i++) { const s = box(0.5, 0.5, 0.42, i % 2 ? 0x2a2b2f : 0x9a9ca2); s.position.set(0, 0, i * 0.42); tail.add(s); } tail.position.set(0, 2.2, 0.6); tail.rotation.x = 0.5; c.root.add(tail);
      return c;
    };
    const coonsRoof = raccoon(0.3);
    const coons = [raccoon(0.32), raccoon(0.3), raccoon(0.28)];
    const cash = box(0.5, 0.06, 0.26, 0x4caf50); coons[0].hold(cash, 'R', [0, -2.1, 0.4], [0, 0, 0]);
    const table = box(1.6, 0.5, 1.0, 0x8a5a32); table.position.set(-199.4, 0.25, 1.6); scene.add(table);
    const tv = box(1.0, 0.7, 0.12, 0x111111); tv.position.set(-201.8, 1.3, -1.8); scene.add(tv);
    const AT = S.attic(); AT.position.set(-200, 0, 0);
    const atticLight = new THREE.PointLight(0xffe0b0, 24, 18); atticLight.position.set(-200, 3.4, 2.6); scene.add(atticLight);
    // Logan: flashlight inspection
    const torch = S.prop('Flashlight'); T.logan.hold(torch, 'R', [0, -2.05, 0.3], [0, 0, 0]);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0.22, depthWrite: false })); scene.add(beam);
    const cracks = [-3, 0.3, 3.4].map((x) => { const p = roofAt(0.32); const m = box(0.6, 0.17, 0.08, 0x050505); m.position.set(x + 1.0, p.y + 0.03, p.z + 0.1); m.rotation.set(ROOF_TILT, 0.3, 0); scene.add(m); return m; });
    const ticks = [-3, 0.3, 3.4].map((x) => { const p = roofAt(0.32); const m = box(0.75, 0.18, 0.45, 0x3b3d45); m.position.set(x + 1.0, p.y + 0.05, p.z + 0.1); m.rotation.x = ROOF_TILT; scene.add(m); return m; });
    // Logan's dry attic
    const DRY = S.attic(); DRY.position.set(-260, 0, 0);
    const lamp = new THREE.PointLight(0xffd8a0, 26, 16); lamp.position.set(-259, 2.6, 3); scene.add(lamp);
    const lmug = S.prop('Mug');
    // macro: a crack that grows; then a small crack that gets fixed
    const M = buildMacro(S);
    const grow = box(1, 0.14, 1, 0x030303); grow.position.set(0.3, 0.12, -1.25); M.slope.add(grow);
    const patch = box(2.4, 0.13, 1.3, 0x3b3d45, { roughness: 0.9 }); M.slope.add(patch);

    const camHook = camPath([[0, [-1.0, 5.4, 26], [4, 4.6, 3]], [1.8, [6, 5.4, 19], [11, 4.8, 3.5]], [3.8, [12.2, 3.4, 15.8], [13.3, 4.0, 5]]]);
    const reset = () => { mug.visible = false; coonsRoof.place(0, -50, 0); coons.forEach((c) => c.place(0, -50, 0)); torch.visible = false; beam.visible = false; lmug.visible = false;
      cracks.forEach((c) => (c.visible = true)); ticks.forEach((c) => (c.visible = false)); grow.visible = true; patch.visible = false; flap.rotation.x = ROOF_TILT; };
    T.logan.hold(lmug, 'L', [0, -2.05, 0.35], [0, 0, 0]);
    const shots = [
      (t, f, k) => {                                          // 0: "the roof is fine" (it is not)
        const [p, q] = camHook(t); S.look(p, q, 0.0018);
        flap.rotation.x = ROOF_TILT - 0.4 - 0.25 * Math.sin(t * 9);
        mug.visible = true; T.nb.place(13.4, 0, 7.6, -0.15); T.nb.pose({ armR: 1.2, armL: 2.6 + 0.1 * Math.sin(t * 5), armLout: 0.3 }); T.nb.face('happy');
      },
      (t, f, k) => {                                          // 1: small problems turn into big ones
        S.setLook('day'); const g = 0.25 + 2.6 * ease(seg(t, k.st(1) + 0.3, k.cut(2) - 0.2)); grow.scale.set(g, 1, g * 0.55);
        S.look([200 + lerp(-0.8, 0.6, f), lerp(6.4, 6.0, f), lerp(5.0, 4.4, f)], [200.3, 3.3, -1.3], 0.004);
      },
      (t, f, k) => loganSmug(S, T, t, f, k),                 // 2
      (t, f, k) => {                                          // 3: huss - flashlight inspection, a jump cut per breath
        const i = hussIndex(t, k), X = [-3, 0.3, 3.4][i], p = roofAt(0.32);
        cracks.forEach((c, j) => { const done = j < i || (j === i && t > k.st(3) + HUSS_OFF[i] + 0.12); c.visible = !done; ticks[j].visible = done; });
        T.logan.place(X, p.y - 0.15, p.z, 0.5); torch.visible = true; beam.visible = true;
        T.logan.pose({ armR: 1.1 + 0.25 * Math.sin(t * 40), armRout: -0.2, armL: 0.4, legL: 0.25, headX: 0.45, headY: 0.4 }); T.logan.face('determined');
        beam.position.set(X + 0.9, p.y + 0.6, p.z + 0.3); beam.rotation.set(Math.PI * 0.75, 0, 0.5);
        S.look([X + [-1.2, 1.0, -0.8][i], p.y + 3.4, p.z + 4.4], [X + 0.4, p.y + 0.6, p.z - 0.4], 0.005);
      },
      (t, f, k) => {                                          // 4: free inspection, caught it early, small fix
        S.setLook('day'); grow.scale.set(0.25, 1, 0.14);
        const u = easeOut(seg(t, k.st(4) + 1.2, k.st(4) + 1.55)); patch.visible = true; patch.position.set(0.3, lerp(1.6, 0.24, u), -1.25); grow.visible = u < 1;
        S.look([200 + lerp(-0.8, 0.6, f), lerp(6.0, 5.6, f), lerp(5.0, 4.4, f)], [200.3, 3.3, -1.3], 0.004);
      },
      (t, f, k) => {                                          // 5: Spring. A raccoon pokes out of the hole
        S.setLook('day'); const p = roofAt(0.4); const pop = easeOut(seg(t, k.st(5) + 0.15, k.st(5) + 0.45));
        coonsRoof.place(12.5, p.y - 1.2 + pop * 1.05, p.z, 0); coonsRoof.pose(S.moves.wave(t)); coonsRoof.face('smug');
        S.look([lerp(10.5, 11.5, f), p.y + 0.8, lerp(13, 11.5, f)], [12.5, p.y + 0.2, p.z], 0.003);
      },
      (t, f, k) => {                                          // 6: they pay rent now
        S.setLook('interior');
        coons[0].place(-200.0, 0, 2.6, 1.3); coons[0].pose({ armR: 1.4 + 0.1 * Math.sin(t * 6), armL: 0.2 }); coons[0].face('smug');
        coons[1].place(-199.6, 0.15, 1.6, 0.3); coons[1].pose(S.moves.sit()); coons[1].face('happy');
        coons[2].place(-201.3, 0, 2.2, 0.5); coons[2].pose(S.moves.cheer(t)); coons[2].face('happy');
        T.nb.place(-198.3, 0, 2.6, -1.2); T.nb.pose({ armR: 1.3, armL: 0.3, headY: -0.3 }); T.nb.face(t > k.st(6) + 1.3 ? 'happy' : 'shock');
        S.look([-199.7 + lerp(0.5, 0.1, ease(f)), 2.3, lerp(9.0, 8.0, ease(f))], [-199.7, 1.1, 2.1], 0.004);
      },
      (t, f, k) => {                                          // 7: mine is raccoon free (Logan's dry attic)
        S.setLook('interior'); lmug.visible = true;
        T.logan.place(-260, -0.75, 1.0, 0.15); T.logan.pose({ ...S.moves.sit(), armL: 1.55 + 0.05 * Math.sin(t * 2), armR: 0.2 }); T.logan.face(t < k.st(7) + 0.35 ? 'neutral' : 'smug');
        const ff = seg(t, k.cut(7), VO.lines[7].end + 0.4);
        S.look([-260 + lerp(1.0, 0.4, ease(ff)), 2.0, lerp(7.6, 6.4, ease(ff))], [-260, 1.05, 1.0], 0.005);
      },
    ];
    return timeline(S, VO, T, shots, reset);
  },
};
