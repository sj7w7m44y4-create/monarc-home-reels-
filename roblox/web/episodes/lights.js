// "In this town" — Christmas lights. Shots follow the voice lines in window.VO (see lights.lines.json).
// 0 town staples | 1 staple macro | 2 Logan smug | 3 huss x3 (cut per huss) | 4 clip macro | 5 January storm
// 6 neighbour's attic pool | 7 Logan's dry attic | end card is added by Remotion.
import { THREE, camPath, seg, lerp, ease, easeOut, clamp, rng } from '../engine.js';

const HUSS_OFF = [0.014, 0.24, 0.428];   // the three breaths inside Logan's huss clip (s from the line start)

export default {
  duration: (window.VO ? window.VO.total : 17.46),
  async setup(S, VO) {
    const L = VO.lines, st = (i) => L[i].start, en = (i) => L[i].end;
    const cut = (i) => st(i) - 0.08;
    const { scene } = S;
    const box = (w, h, d, color, opts = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...opts })); m.castShadow = m.receiveShadow = true; return m; };

    // ------------------------------------------------------------ the street
    S.street({ z: 15 });
    const mine = S.house({ siding: '#efe6d8', roof: '#3b3d45', door: '#2b2b30' });
    const right = S.house({ siding: '#cfe0ea', roof: '#5a4a40', door: '#8a4a2e' }); right.position.x = 13;
    const left = S.house({ siding: '#f0d9c0', roof: '#4a5263', door: '#3f6e4a' }); left.position.x = -13;
    const farR = S.house({ siding: '#e6d0e0', roof: '#3d3f46' }); farR.position.x = 26;
    const farL = S.house({ siding: '#d8e6cf', roof: '#55483e' }); farL.position.x = -26;
    const nLights = [S.lights(right), S.lights(left), S.lights(farR), S.lights(farL)];
    const myLights = S.lights(mine);
    [[-6.6, 1], [6.8, 0.5], [19.5, 1.5], [-19.5, -1], [32, 1]].forEach(([x, z]) => { const p = S.prop('Pine'); p.position.set(x, 0, z); scene.add(p); });
    [[-3.2, 4.6], [3.2, 4.6], [9.8, 4.6], [-16.2, 4.6]].forEach(([x, z]) => { const b = S.prop('Bush'); b.position.set(x, 0, z); scene.add(b); });
    const mb = S.prop('Mailbox'); mb.position.set(4.6, 0, 9.2); scene.add(mb);
    mine.updateMatrixWorld(true);
    const eave = S.worldPos(S.findIn(mine, 'EaveLine'));                 // front eave of every house (same model)

    // neighbours on ladders, stapling
    const stapler = (hx, shirt, hatColor, scarf, side) => {
      const lad = S.prop('Ladder'); lad.position.set(hx + side, 0, eave.z + 1.35); lad.rotation.x = -0.2; scene.add(lad);
      const c = S.character({ shirt, pants: '#6b4a2b', hat: 'beanie', hatColor, scarf });
      c.hold(S.prop('StapleGun'), 'R', [0, -2.0, 0.2], [Math.PI / 2, 0, 0]);
      c.place(hx + side, 2.35, eave.z + 0.8, Math.PI); return c;
    };
    const nbR = stapler(13, '#6fc28a', '#d94a4a', '#f0d24a', 1.4);
    const nbL = stapler(-13, '#e8935a', '#2f6fb0', null, -1.6);

    // Logan
    const logan = S.character({ shirt: '#1d1d22', pants: '#3d5078', hat: 'beanie', hatColor: '#1d1d22', hair: 'hair', hairColor: '#4a3020' });
    const myLad = S.prop('Ladder'); myLad.rotation.x = -0.2; scene.add(myLad);

    // rain for January
    const rainG = new THREE.Group(); scene.add(rainG); const rr = rng(7); const drops = [];
    const rainMat = new THREE.MeshBasicMaterial({ color: 0xbfd0e6, transparent: true, opacity: 0.55 });
    for (let i = 0; i < 900; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.6, 0.02), rainMat); d.userData = { x: -30 + rr() * 60, z: -4 + rr() * 26, o: rr() * 12 }; rainG.add(d); drops.push(d); }

    // ------------------------------------------------------------ macro shingle set (far away, big scale)
    const macro = new THREE.Group(); macro.position.set(200, 0, 0); scene.add(macro);
    const slope = new THREE.Group(); slope.rotation.x = 0.5; slope.position.set(0, 3, 0); macro.add(slope);
    const shingle = 0x3b3d45, groove = 0x1c1d22;
    for (let i = 0; i < 6; i++) {
      const course = box(14, 0.12, 1.5, i % 2 ? 0x44464f : shingle, { roughness: 0.95 }); course.position.set(0, i * 0.11, -i * 1.1); slope.add(course);
      for (let k = -7; k <= 7; k++) { const g = box(0.06, 0.125, 0.75, groove); g.position.set(k * 1.25 + (i % 2) * 0.62, i * 0.11 + 0.002, -i * 1.1 + 0.38); slope.add(g); }
      const sh = box(14, 0.02, 0.12, 0x15161a); sh.position.set(0, i * 0.11 - 0.05, -i * 1.1 + 0.74); slope.add(sh);
    }
    const drip = box(14, 0.5, 0.12, 0xdedede, { roughness: 0.4 }); drip.position.set(0, -0.2, 0.78); slope.add(drip);
    const fascia = box(14, 2.4, 0.5, 0xf1ece2); fascia.position.set(0, 1.4, -0.2); macro.add(fascia);
    const SURF = 0.06;                                                      // top of course 0 (local y)
    // the staple and its holes
    const staple = S.prop('Staple'); staple.scale.setScalar(2.6); slope.add(staple);
    const holes = [-0.73, 0.73].map((x) => { const h = box(0.2, 0.02, 0.22, 0x050505); h.position.set(x, SURF + 0.005, -0.1); slope.add(h); return h; });
    const crack = box(1.8, 0.015, 0.05, 0x0a0a0a); crack.position.set(0, SURF + 0.006, 0.05); crack.rotation.y = 0.25; slope.add(crack);
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x5ab0ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.9, emissive: 0x123a66 });
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), waterMat); drop.scale.set(1, 0.7, 1.3); slope.add(drop);
    // the clips + bulbs
    const clips = [-3.2, 0, 3.2].map((x) => {
      const c = S.prop('Clip'); c.scale.setScalar(2.5); slope.add(c); c.traverse((m) => { if (m.isMesh && m.material.name === 'ClipPlastic') { m.material = m.material.clone(); m.material.color.set('#b9b9b2'); } });
      const b = S.prop('Bulb'); b.position.set(0, -0.42, 0.3); c.add(b);
      b.traverse((m) => { if (m.isMesh && m.material.name === 'Bulb') { m.material = m.material.clone(); m.material.emissive.set([0xff4d4d, 0x4dff7a, 0x4d9bff][(x / 3.2 + 1) | 0]); m.material.color.set(0); m.material.emissiveIntensity = 2.2; } });
      c.userData.x = x; return c;
    });
    const rollers = [-1.6, 1.6, 4.6].map(() => { const d = drop.clone(); slope.add(d); return d; });
    const macroLight = new THREE.PointLight(0xfff0e0, 10, 30); macroLight.position.set(200, 8, 8); scene.add(macroLight);

    // ------------------------------------------------------------ attics
    const pool = S.attic(); pool.position.set(-200, 0, 0);
    const water = new THREE.Mesh(new THREE.BoxGeometry(9.8, 1.3, 8.8), new THREE.MeshStandardMaterial({ color: 0x3f9ae8, roughness: 0.05, transparent: true, opacity: 0.78, emissive: 0x0d2d55 }));
    water.position.set(-200, 0.65, 0); scene.add(water);
    const ring = S.prop('SwimRing'); ring.scale.setScalar(0.75); scene.add(ring);
    const duck = S.prop('Duck'); duck.scale.setScalar(0.7); scene.add(duck);
    const sad = S.character({ shirt: '#6fc28a', pants: '#6b4a2b', hat: 'beanie', hatColor: '#d94a4a', scarf: '#f0d24a' });
    const leaks = Array.from({ length: 10 }, (_, i) => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), waterMat); d.userData = { x: -203.5 + (i % 5) * 1.7, z: -2.5 + Math.floor(i / 5) * 2.2, o: i * 0.17 }; scene.add(d); return d; });
    const poolLight = new THREE.PointLight(0xbfd8ff, 22, 18); poolLight.position.set(-200, 3.4, 2.5); scene.add(poolLight);

    const dry = S.attic(); dry.position.set(-260, 0, 0);
    const mug = S.prop('Mug'); const flash = S.prop('Flashlight'); flash.position.set(-258.6, 0.13, 1.6); flash.rotation.y = 2.4; scene.add(flash);
    const lamp = new THREE.PointLight(0xffd8a0, 26, 16); lamp.position.set(-259, 2.6, 3); scene.add(lamp);
    const logan2 = S.character({ shirt: '#1d1d22', pants: '#3d5078', hat: 'beanie', hatColor: '#1d1d22', hair: 'hair', hairColor: '#4a3020' });
    logan2.hold(mug, 'R', [0, -2.05, 0.35], [0, 0, 0]);
    logan2.place(-260, -0.75, 1.0, 0.15);

    // ------------------------------------------------------------ helpers
    const showRain = (on) => { rainG.visible = on; };
    const lightsUpTo = (x) => myLights.bulbs.forEach((b) => (b.visible = b.position.x <= x));
    const shake = (t, t0, amt = 0.06) => { const k = Math.max(0, 1 - (t - t0) / 0.25); return t >= t0 ? amt * k * Math.sin((t - t0) * 90) : 0; };

    const camStreet = camPath([
      [0, [-1.5, 4.2, 27], [2, 3.6, 4]],
      [1.6, [4, 4.4, 21], [9, 3.9, 4.5]],
      [cut(1), [11.2, 4.6, 12.2], [14.2, 4.6, 5.2]],
    ]);

    return (t) => {
      // defaults every frame
      [...nLights, myLights].forEach((l) => l.twinkle(t));
      showRain(false); lightsUpTo(99); myLights.g.visible = t >= st(3);
      myLad.visible = false; S.setLook('golden');
      nbR.pose({ ...S.moves.reachUp(t), headY: 0 }); nbR.face('happy');
      nbL.pose({ ...S.moves.reachUp(t + 0.21), headY: 0 }); nbL.face('smile');
      logan.place(0, 0, 8.2, 0); logan.pose(S.moves.idle(t)); logan.face('neutral');

      if (t < cut(1)) {                                   // 0 — "In this town, everyone staples their Christmas lights into the roof."
        const [p, q] = camStreet(t); S.look(p, q, 0.0018);
        logan.place(0, 0, -30, 0);                         // Logan not in this shot
      } else if (t < cut(2)) {                            // 1 — "Every staple is a hole in the shingle."
        S.setLook('day');
        const hit = st(1) + 0.45, f = seg(t, cut(1), cut(2));
        const fall = easeOut(seg(t, hit - 0.18, hit));
        staple.position.set(0, lerp(1.6, SURF - 0.32, Math.pow(seg(t, hit - 0.18, hit), 2)), -0.1);
        staple.visible = true; holes.forEach((h) => (h.visible = t >= hit)); crack.visible = t >= hit + 0.05;
        const d = seg(t, hit + 0.45, cut(2) - 0.1);           // a raindrop runs down the shingle into the hole
        drop.visible = d > 0 && d < 1; drop.position.set(-0.73, SURF + 0.1, lerp(-3.4, -0.1, ease(d))); drop.scale.setScalar(d > 0.92 ? 1 - (d - 0.92) * 10 : 1).multiply(new THREE.Vector3(1, 0.7, 1.3));
        clips.forEach((c) => (c.visible = false)); rollers.forEach((r) => (r.visible = false));
        const s = shake(t, hit, 0.09);
        S.look([200 + 0.8 + s, lerp(6.4, 5.9, f), lerp(4.6, 3.9, f)], [200, 3.4 + s * 0.5, -1.0], 0.004);
        void fall;
      } else if (t < cut(3)) {                            // 2 — "Everyone... except me."
        const f = seg(t, cut(2), cut(3));
        logan.pose({ ...S.moves.crossArms(), headY: 0.05 * Math.sin(t * 2) }); logan.face(t < st(2) + 0.55 ? 'neutral' : 'smug');
        S.look([lerp(0.9, 0.35, ease(f)), 2.55, lerp(12.6, 11.2, ease(f))], [0, 2.35, 8.2], 0.006);
      } else if (t < cut(4)) {                            // 3 — huss, huss, huss: a jump cut on every breath
        const k = t < st(3) + HUSS_OFF[1] - 0.03 ? 0 : t < st(3) + HUSS_OFF[2] - 0.03 ? 1 : 2;
        const X = [-3.2, 0.2, 3.4][k];
        myLad.visible = false;
        logan.place(X + 0.2, 2.35, eave.z + 0.8, Math.PI);
        logan.pose({ armR: 1.9 + 0.4 * Math.sin(t * 46), armL: 1.9 + 0.4 * Math.sin(t * 46 + 2), armRout: 0.75, armLout: 0.75, headX: -0.25 });
        logan.face('determined');
        lightsUpTo(X + 0.9 + 1.6 * seg(t, st(3) + HUSS_OFF[k], st(3) + HUSS_OFF[k] + 0.18));
        const lx = [-0.6, 0.5, -0.4][k];
        S.look([X + lx + 0.2, eave.y + 2.3, eave.z - 0.7], [X + 0.2, eave.y - 0.75, eave.z + 1.1], 0.005);
      } else if (t < cut(5)) {                            // 4 — "Clips. Zero holes. Zero leaks."
        S.setLook('day');
        staple.visible = false; holes.forEach((h) => (h.visible = false)); crack.visible = false; drop.visible = false;
        clips.forEach((c, i) => {
          const a = st(4) + 0.05 + i * 0.22, f = easeOut(seg(t, a, a + 0.22));
          c.visible = true; c.position.set(c.userData.x, SURF - 0.33 + 0.02, lerp(0.78 - 0.6 + 2.2, 0.78 - 0.6 + 0.04, f));
        });
        rollers.forEach((r, i) => {                         // "zero leaks": water runs over the clips and off the edge
          const a = st(4) + 1.05 + i * 0.12, d = seg(t, a, a + 0.75);
          r.visible = d > 0 && d < 1; const z = lerp(-4.2, 1.6, d);
          r.position.set([-1.6, 1.6, 4.6][i], z < 0.78 ? SURF + 0.1 : SURF + 0.1 - (z - 0.78) * 1.8, z);
        });
        const f = seg(t, cut(4), cut(5));
        S.look([200 + lerp(-2.2, 1.6, ease(f)), lerp(2.3, 2.6, f), 6.4], [200, 2.7, 0.6], 0.0035);
      } else if (t < cut(6)) {                            // 5 — "January."
        S.setLook('storm'); showRain(true);
        drops.forEach((d) => { const u = d.userData; d.position.set(u.x, 24 - ((t * 26 + u.o * 2) % 24), u.z); });
        const f = seg(t, cut(5), cut(6));
        logan.place(0, 0, -30, 0);
        S.look([lerp(1.5, 0, f), 5.5, lerp(30, 27, f)], [0, 3.6, 2], 0.0015);
      } else if (t < cut(7)) {                            // 6 — "Everyone's attic is a swimming pool."
        S.setLook('interior');
        const bob = Math.sin(t * 2.4) * 0.06;
        sad.place(-200.3, -0.35 + bob, 0.6, 0.1); sad.pose({ armL: 0.6, armR: 0.6, armLout: 0.9, armRout: 0.9, headZ: 0.08 * Math.sin(t * 1.7) }); sad.face('cry');
        ring.position.set(-200.3, 0.95 + bob, 0.6);
        duck.position.set(-198.2, 1.22 + Math.sin(t * 2.4 + 1) * 0.05, 1.6); duck.rotation.y = -0.6 + 0.15 * Math.sin(t);
        leaks.forEach((d) => { const u = d.userData, p = ((t + u.o) % 0.9) / 0.9; d.position.set(u.x, lerp(4.0, 1.3, p * p), u.z); });
        const f = seg(t, cut(6), cut(7));
        S.look([-200 + lerp(1.4, 0.6, ease(f)), lerp(2.6, 2.2, f), lerp(8.8, 7.0, ease(f))], [-200.2, 1.2, 0.4], 0.005);
      } else {                                           // 7 — "Mine is dry."  (held under the end card)
        S.setLook('interior');
        logan2.pose({ ...S.moves.sit(), armR: 1.55 + 0.05 * Math.sin(t * 2), armL: 0.2 }); logan2.face(t < st(7) + 0.35 ? 'neutral' : 'smug');
        const f = seg(t, cut(7), en(7) + 0.4);
        S.look([-260 + lerp(1.0, 0.4, ease(f)), 2.0, lerp(7.6, 6.4, ease(f))], [-260, 1.05, 1.0], 0.005);
      }
    };
  },
};
