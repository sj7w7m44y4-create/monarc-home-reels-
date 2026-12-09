// In this town v2 — CAMAS: "Roofs only fail at the worst possible moment."
// Town look: hillside street of Blender two-story craftsman houses on stepped terraces, porches, Christmas lights,
// wreaths, red maples, street lamps, blue hour. Interiors: Blender room shell, dining table, turkey, tree.
import { rng } from '../kit.js';
import { THREE, timelineN, hussAt, sign, box, ball, seg, lerp, ease, clamp, loadKit2, puffs } from '../towns.js';

const CR = { eaveY: 6.6, ridgeY: 11.47, run: 5.8 };     // blender/build_town2.py printout (ridge runs front-to-back)
const TER = { '-32': 0.0, '-16': 0.9, '0': 1.8, '16': 2.7, '32': 3.6 };
const tY = (x) => TER[String(x)] || 0;

export default {
  duration: (window.VO ? window.VO.total : 38),
  async setup(S, VO) {
    const { scene } = S; const R = rng(41); const K = await loadKit2(S);
    S.addLook('bluehour', { sky: ['#1b2650', '#46598f', '#d99a78'], hemi: [0x9aaad8, 1.1], sun: [0xffa47a, 0.9, [-45, 12, 30]], fog: 0x3d4d7a, exp: 1.25, dark: 0.55 });
    S.addLook('wind', { sky: ['#1c2233', '#33405a', '#4d5b74'], hemi: [0x9aa8c0, 0.85], sun: [0xc0c8d8, 0.35, [-20, 40, 30]], fog: 0x33405a, exp: 1.05, dark: 0.66 });
    S.addLook('dining', { sky: ['#20170f', '#20170f', '#20170f'], hemi: [0xffe2c0, 1.15], sun: [0xfff0e0, 0.5, [10, 40, 30]], fog: 0x20170f, exp: 1.2, dark: 0.5 });
    S.addLook('xmasday', { sky: ['#9db8dc', '#d6e2ee', '#f4efe8'], hemi: [0xeef4ff, 1.6], sun: [0xfff0d8, 1.8, [-30, 35, 30]], fog: 0xdfe6ee, exp: 1.12, dark: 0.48 });
    S.ground.material.color.set(0x3f5f3a); scene.fog.near = 40; scene.fog.far = 160;

    // ---------- the hill street
    const road = box(600, 0.05, 7, 0x4a4d55, { roughness: 0.6 }); road.position.set(0, 0.03, 19); scene.add(road);
    const walkway = box(600, 0.2, 2.2, 0x9a5a48, { roughness: 0.95 }); walkway.position.set(0, 0.1, 14.4); scene.add(walkway);
    Object.entries(TER).forEach(([x, h]) => { if (!h) return; const b = box(16, h, 26, 0x46653f, { roughness: 1 }); b.position.set(+x, h / 2, 0); scene.add(b); const w = box(16, h, 0.6, 0x8a8278, { roughness: 1 }); w.position.set(+x, h / 2, 13.1); scene.add(w); const st = box(2.4, h, 1.6, 0x9a9488); st.position.set(+x + 2, h / 2, 13.9); scene.add(st); });
    const craft = (x, siding, roof, door) => { const h = K.get('M_Craftsman', { Siding: siding, Roof: roof, Roof2: roof, Door: door }); h.position.set(x, tY(x), 0); h.traverse((m) => { if (m.isMesh && m.material.name === 'Glass') { m.material.emissive = new THREE.Color(0xffc070); m.material.emissiveIntensity = 1.5; } }); return h; };
    const steveH = craft(0, '#4d6b4f', '#2b2b2b', '#b8954a');
    const lindaH = craft(-16, '#3f4d63', '#2e2e33', '#c94f3a');
    const garyH = craft(16, '#8b5a3c', '#3a3330', '#e6dcc3');
    const mineH = craft(32, '#e6dcc3', '#24262b', '#1d1d22');
    const farH = craft(-32, '#b8954a', '#3b3836', '#3f4d63');
    const roofOf = (h) => { let r = null; h.traverse((o) => { if (!r && !o.isMesh && /^RoofGroup/.test(o.name)) r = o; }); return r; };
    // Christmas lights along every porch beam + wreaths on the doors
    const bulbs = [];
    [steveH, lindaH, garyH, mineH, farH].forEach((h, hi) => { for (let i = 0; i < 22; i++) { const b = ball(0.11, 0, { emissive: [0xff4d4d, 0x4dff7a, 0x4d9bff, 0xffd84d][(i + hi) % 4], emissiveIntensity: 2.4 }); b.position.set(h.position.x - 5.2 + i * 0.5, h.position.y + 3.45 - Math.abs(Math.sin(i * 0.9)) * 0.12, 7.75); scene.add(b); bulbs.push(b); } const w = K.get('M_Wreath'); w.position.set(h.position.x + 2.0, h.position.y + 2.4, 4.85); });
    const maple = (x, z, y = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g); const tr = box(0.5, 3.2, 0.5, 0x3a2a20); tr.position.y = 1.6; g.add(tr); [[0, 4.3, 0, 1.9, 0xb5402a], [1.1, 3.8, 0.4, 1.3, 0xd2642e], [-1.0, 3.9, -0.3, 1.4, 0x9c3324]].forEach(([a, b, c, r, col]) => { const s = ball(r, col, { roughness: 1 }); s.position.set(a, b, c); g.add(s); }); };
    [[-24, 11], [8, 11.5], [24, 11], [-40, 10]].forEach(([x, z]) => maple(x, z, tY(Math.round(x / 16) * 16)));
    [[-8, 15.6], [8, 15.6], [24, 15.6]].forEach(([x, z]) => { const p = box(0.18, 4.6, 0.18, 0x1d1d22); p.position.set(x, 2.3, z); scene.add(p); const hd = ball(0.32, 0xffe0a0, { emissive: 0xffc870, emissiveIntensity: 2.2 }); hd.position.set(x, 4.7, z); scene.add(hd); const L = new THREE.PointLight(0xffc880, 14, 14); L.position.set(x, 4.5, z); scene.add(L); });
    // the yard three blocks away: a ranch and a trampoline
    const farYardX = 110; const ranch = K.get('M_Ranch', { Siding: '#d8c8a8', Roof: '#4a4a42', Roof2: '#4a4a42' }); ranch.position.set(farYardX, 0, -4);
    const tramp = K.get('M_Trampoline'); tramp.position.set(farYardX - 2, 0, 9);
    const fence = []; for (let x = farYardX - 12; x < farYardX + 12; x += 3.2) { const f = S.prop('Fence'); f.position.set(x, 0, 14.2); scene.add(f); fence.push(f); }

    // ---------- dining room
    const DX = -200;
    const room = K.get('M_Room', { Wall: '#8a3a3a' }); room.position.set(DX, 0, 0);
    const table = K.get('M_DiningTable'); table.position.set(DX, 0, 0);
    const turkey = K.get('M_Turkey'); turkey.position.set(DX, 1.68, 0);
    const tree = K.get('M_XmasTree'); tree.position.set(DX - 4.4, 0, -3.0);
    const chairs = [-1.8, 0, 1.8].flatMap((x) => [-1, 1].map((sd) => { const c = K.get('M_Chair'); c.position.set(DX + x, 0, sd * 1.9); c.rotation.y = sd > 0 ? Math.PI : 0; return c; }));
    const dl = new THREE.PointLight(0xffd8a0, 32, 20); dl.position.set(DX, 4.4, 1.5); scene.add(dl);
    const ceilPanels = [0, 1, 2, 3, 4, 5].map((i) => room.getObjectByName('Ceiling_' + i));
    const panelHome = ceilPanels.map((p) => p.position.clone());
    const dust = puffs(S, 22, 0xe0d8c8); const dust2 = puffs(S, 22, 0xd8d0c0);
    const knife = box(0.08, 0.9, 0.04, 0xd6d8dc, { metalness: 0.9, roughness: 0.2 });

    // ---------- cast
    const logan = S.character({ shirt: '#1d1d22', pants: '#3d5078', hat: 'beanie', hatColor: '#1d1d22', hair: 'hair', hairColor: '#4a3020' });
    const steve = S.character({ shirt: '#b23a3a', pants: '#3a3a42', hat: 'beanie', hatColor: '#2e7d4f', hairColor: '#3a2a1a' });
    const linda = S.character({ shirt: '#2f8f8a', pants: '#4a3a5a', hair: 'hairlong', hairColor: '#b9a27a' });
    const bride = S.character({ shirt: '#f7f7f2', pants: '#f7f7f2', hair: 'hairlong', hairColor: '#6a4a2a' });
    const groom = S.character({ shirt: '#2a2a30', pants: '#1d1d22', hair: 'hair', hairColor: '#2a1a10' });
    const photog = S.character({ shirt: '#6a6f7a', pants: '#3a3a42', hat: 'cap', hatColor: '#1d1d22' });
    const gary = S.character({ shirt: '#e0c04a', pants: '#2f3a4a', hair: 'hair', hairColor: '#1d1d22' });
    const relColors = ['#4a7fc0', '#c07a4a', '#8a4ac0', '#4ac08a', '#c04a6a', '#c0b04a'];
    const rels = relColors.map((c, i) => S.character({ shirt: c, pants: '#3a3a42', hair: i % 2 ? 'hairlong' : 'hair', hairColor: ['#d8d8d8', '#5a3a22', '#2a1a10', '#b9a27a', '#7a5a3a', '#d8d8d8'][i], hat: i === 2 ? 'beanie' : null, hatColor: '#d94a4a' }));
    const inlaws = [['#7a5aa0', 'hairlong', '#d8d8d8'], ['#5a7a5a', 'hair', '#d8d8d8'], ['#c06a3a', 'hair', '#7a5a3a']].map(([c, h, hc]) => S.character({ shirt: c, pants: '#3a3a42', hair: h, hairColor: hc }));
    const cast = [logan, steve, linda, bride, groom, photog, gary, ...rels, ...inlaws];
    const veil = K.get('M_Veil'); scene.remove(veil); bride.J.HatSocket.add(veil); veil.position.set(0, 0, 0);
    const bouquet = K.get('M_Bouquet'); scene.remove(bouquet); bride.hold(bouquet, 'R', [0, -2.1, 0.4], [-1.2, 0, 0]);
    const tripod = K.get('M_CameraTripod');
    const flash = S.prop('Flashlight'); logan.hold(flash, 'R', [0, -2.0, 0.3], [-1.4, 0, 0]);
    steve.hold(knife, 'R', [0, -2.1, 0.3], [0, 0, 0]);
    const hammer = new THREE.Group(); const hh = box(0.12, 2.0, 0.12, 0x8a6a3a); hammer.add(hh); const hd = box(0.7, 0.35, 0.35, 0x3a3a3a); hd.position.y = 1.0; hammer.add(hd); steve.hold(hammer, 'R', [0, -2.1, 0.4], [0.9, 0, 0]);
    const cases = inlaws.map((c, i) => { const s = box(0.6, 0.8, 0.3, [0x8a5a2a, 0x2a4a8a, 0x8a2a3a][i]); c.hold(s, 'R', [0, -2.4, 0], [0, 0, 0]); return s; });
    const report = K.get('M_Report');
    const ladder = S.prop('Ladder'); scene.add(ladder);

    // ---------- signs, weather, flashes
    const calSign = sign(S, ['DEC 25'], { w: 2.0, h: 1.1, bg: '#ffffff', fg: '#c0392b', border: '#1d1d22' });
    const cancelled = sign(S, ['CANCELLED'], { w: 2.6, h: 0.7, bg: '#c0392b', fg: '#ffffff', border: '#ffffff' }); cancelled.rotation.z = 0.18;
    const ninety = sign(S, ['9 OUT OF 10', 'PICK THE HOLIDAYS'], { w: 6.4, h: 2.5, bg: '#ffffff', fg: '#1d1d22', border: '#c0392b' });
    const rainG = new THREE.Group(); scene.add(rainG); const rd = [];
    const rainMat = new THREE.MeshBasicMaterial({ color: 0xbfd0e6, transparent: true, opacity: 0.55 });
    for (let i = 0; i < 900; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.7, 0.02), rainMat); d.userData = { x: -2 + R() * 44, z: -6 + R() * 28, o: R() * 12 }; rainG.add(d); rd.push(d); }
    const rain = (t, on) => { rainG.visible = on; if (on) rd.forEach((d) => { const u = d.userData; d.position.set(u.x + ((t * 9 + u.o) % 6), 26 - ((t * 26 + u.o * 2) % 26), u.z); d.rotation.z = 0.35; }); };
    const snowG = new THREE.Group(); scene.add(snowG); const sn = [];
    for (let i = 0; i < 500; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff })); d.userData = { x: -12 + R() * 24, z: -2 + R() * 22, o: R() * 12 }; snowG.add(d); sn.push(d); }
    const snow = (t, on) => { snowG.visible = on; if (on) sn.forEach((d) => { const u = d.userData; d.position.set(u.x + Math.sin(t + u.o) * 0.4, 16 - ((t * 2.2 + u.o * 1.3) % 16), u.z); }); };
    const flashL = new THREE.PointLight(0xffffff, 0, 30); scene.add(flashL);
    const fill = new THREE.PointLight(0xffe6c8, 0, 14); scene.add(fill);
    const moonbeam = new THREE.SpotLight(0xdfe8ff, 0, 40, 0.35, 0.6); scene.add(moonbeam); scene.add(moonbeam.target);

    const onSlope = (h, f, z) => ({ x: h.position.x + CR.run * (1 - f), y: h.position.y + CR.eaveY + (CR.ridgeY - CR.eaveY) * f + 0.1, z: h.position.z + z });
    const sitAt = (c, x, z, ry) => { c.place(x, 0.6, z, ry); c.pose({ ...S.moves.sit(), armL: 0.9, armR: 0.9 }); };
    const relSeats = [[-1.8, -1], [0, -1], [1.8, -1], [-1.8, 1], [0, 1], [1.8, 1]];

    const reset = (t) => {
      S.setLook('bluehour'); rain(t, false); snow(t, false); ladder.visible = false; flash.visible = knife.visible = hammer.visible = false; cases.forEach((c) => (c.visible = false));
      report.position.set(0, -50, 0); calSign.visible = cancelled.visible = ninety.visible = false; flashL.intensity = 0; fill.intensity = 0; moonbeam.intensity = 0;
      [steveH, lindaH, garyH].forEach((h) => { const r = roofOf(h); r.position.set(0, 0, 0); r.rotation.set(0, 0, 0); r.scale.setScalar(1); r.visible = true; });
      ceilPanels.forEach((p, i) => { p.position.copy(panelHome[i]); p.rotation.set(0, 0, 0); });
      bulbs.forEach((b, i) => (b.material.emissiveIntensity = 1.8 + 0.8 * Math.sin(t * 5 + i)));
      tripod.position.set(0, -50, 0); dust(t, -9, new THREE.Vector3()); dust2(t, -9, new THREE.Vector3());
    };

    const shots = [
      (t, f) => {                                                             // 0 In this town, roofs only fail at the worst possible moment.
        S.look([lerp(-14, 2, ease(f)), lerp(15, 11, ease(f)), lerp(44, 26, ease(f))], [lerp(-6, 0, f), lerp(7, 8.5, f), 2], 0.0014);
      },
      (t, f, k) => {                                                          // 1 Nine out of ten pick the holidays.
        ninety.visible = true; ninety.position.set(0.2, tY(0) + 13.9 + 0.05 * Math.sin(t * 4), 6); ninety.scale.setScalar(Math.min(1, 0.4 + seg(t, k.st(1), k.st(1) + 0.25) * 0.6));
        const r = roofOf(steveH); r.rotation.z = 0.015 * Math.sin(t * 38) * seg(t, k.st(1) + 0.4, k.st(1) + 0.6);
        S.look([lerp(2.6, 1.8, f), tY(0) + 9.5, lerp(26, 24, f)], [0, tY(0) + 10.2, 2], 0.0018);
      },
      (t, f, k) => {                                                          // 2 Steve's waited for Christmas dinner.
        S.setLook('dining'); relSeats.forEach(([x, sd], i) => { sitAt(rels[i], DX + x, sd * 1.9, sd > 0 ? Math.PI : 0); rels[i].face(i % 2 ? 'happy' : 'smile'); });
        steve.place(DX - 3.4, 0, 0, Math.PI / 2); steve.pose({ armR: 1.6 + 0.25 * Math.sin(t * 6), armRout: 0.1, armL: 0.3 }); steve.face('happy'); knife.visible = true;
        ceilPanels[1].rotation.x = 0.02 * Math.sin(t * 30) * seg(t, k.st(2) + 0.9, k.st(2) + 1.1);
        S.look([DX + lerp(3.6, 3.0, f), 4.7, lerp(10.4, 9.6, f)], [DX - 0.6, 2.0, 0], 0.0025);
      },
      (t, f, k) => {                                                          // 3 Fourteen relatives. One turkey. Zero ceiling.
        S.setLook('dining'); const L3 = VO.lines[3]; const tc = L3.start + (L3.end - L3.start) * 0.68;
        relSeats.forEach(([x, sd], i) => { sitAt(rels[i], DX + x, sd * 1.9, sd > 0 ? Math.PI : 0); rels[i].face(t > tc + 0.15 ? 'shock' : 'happy'); });
        steve.place(DX - 3.4, 0, 0, Math.PI / 2); steve.pose(t > tc ? { armL: 2.6, armR: 2.6, armLout: 0.5, armRout: 0.5 } : { armR: 1.6, armL: 0.3 }); steve.face(t > tc + 0.1 ? 'shock' : 'happy'); knife.visible = t < tc;
        ceilPanels.forEach((p, i) => { const u = seg(t, tc + i * 0.05, tc + 0.45 + i * 0.05); p.position.y = panelHome[i].y - u * u * 3.45; p.rotation.set((i % 2 ? 1 : -1) * u * 0.25, 0, (i % 3 - 1) * u * 0.2); });
        dust(t, tc + 0.4, new THREE.Vector3(DX, 2.2, 0), 4.5, 1.4); dust2(t, tc + 0.5, new THREE.Vector3(DX - 2, 2.0, 1), 4, 1.4);
        if (t > tc + 0.5) { moonbeam.intensity = 80; moonbeam.position.set(DX, 14, 0); moonbeam.target.position.set(DX, 0, 0); }
        S.look([DX + 3.0, lerp(4.7, 4.3, seg(t, tc, tc + 0.4)), 9.6], [DX - 0.6, 2.0, 0], 0.0025);
      },
      (t, f, k) => {                                                          // 4 Linda's gave out during her daughter's wedding photos.
        const b = tY(-16) + 0.5, hx = -16; const tc = k.st(4) + 1.15;
        bride.place(hx - 0.8, b, 6.6, 0); bride.pose({ armR: 0.9, armL: 0.3 }); bride.face(t > tc + 0.2 ? 'shock' : 'happy');
        groom.place(hx + 0.8, b, 6.6, 0); groom.pose({ armL: 0.4, armLout: -0.3 }); groom.face(t > tc + 0.2 ? 'shock' : 'smile');
        linda.place(hx + 2.6, b, 6.8, -0.2); linda.pose(S.moves.cheer(t)); linda.face(t > tc + 0.2 ? 'shock' : 'happy');
        photog.place(hx + 0.3, tY(-16), 11.6, Math.PI); photog.pose({ armL: 1.5, armR: 1.5 }); tripod.position.set(hx + 0.3, tY(-16), 10.6); tripod.rotation.y = Math.PI;
        const r = roofOf(lindaH); const u = seg(t, tc, tc + 0.55); r.position.y = -u * u * 5.2; r.rotation.z = u * 0.08;
        dust(t, tc + 0.5, new THREE.Vector3(hx, tY(-16) + 6.5, 2), 6, 1.6);
        flashL.intensity = (t % 0.9 < 0.07 && t < tc) ? 60 : 0; flashL.position.set(hx + 0.3, tY(-16) + 3, 10.4);
        S.look([hx + lerp(1.0, 0.5, f), tY(-16) + 4.4, lerp(19.5, 18.0, f)], [hx + 0.3, tY(-16) + 4.6, 5], 0.002);
      },
      (t, f, k) => {                                                          // 5 The photographer called it dramatic lighting.
        const b = tY(-16) + 0.5, hx = -16; roofOf(lindaH).position.y = -5.2; roofOf(lindaH).rotation.z = 0.08;
        bride.place(hx - 0.8, b, 6.6, 0); bride.pose({ armR: 0.9, armL: 0.3, headZ: 0.15 }); bride.face('cry');
        groom.place(hx + 0.8, b, 6.6, 0); groom.pose({ armL: 0.4 }); groom.face('shock');
        linda.place(hx + 2.6, b, 6.8, -0.2); linda.pose({ armL: 0.2, armR: 0.2 }); linda.face('sad');
        photog.place(hx + 1.8, tY(-16), 11.2, Math.PI - 0.6); photog.pose({ armR: 2.6, armRout: 0.2, armL: 0.3 }); photog.face('happy');
        tripod.position.set(hx + 0.3, tY(-16), 10.6); tripod.rotation.y = Math.PI;
        moonbeam.intensity = 140; moonbeam.position.set(hx, tY(-16) + 20, 8); moonbeam.target.position.set(hx, b, 6.6);
        flashL.intensity = (t % 0.6 < 0.06) ? 70 : 0; flashL.position.set(hx + 0.3, tY(-16) + 3, 10.4);
        S.look([hx + 6.2, tY(-16) + 3.4, lerp(14.4, 13.6, f)], [hx + 0.2, b + 2.2, 7.4], 0.004);
      },
      (t, f, k) => {                                                          // 6 Gary's blew off in the first windstorm.
        S.setLook('wind'); rain(t, true); const hx = 16, b = tY(16) + 0.5; const tc = k.st(6) + 0.7;
        const r = roofOf(garyH); const u = seg(t, tc, tc + 1.6); r.position.set(u * 26, u * 9 + Math.sin(u * 9) * 0.6, 0); r.rotation.set(0, u * 1.2, -u * 1.6);
        gary.place(hx - 1.7, b + 1.6, 7.2, 0); gary.root.rotation.z = -1.25 - 0.12 * Math.sin(t * 14); gary.pose({ armL: 2.9, armR: 2.9, legL: 0.3 * Math.sin(t * 18), legR: -0.3 * Math.sin(t * 18) }); gary.face('shock');
        S.look([hx + lerp(-4, 2, f), tY(16) + lerp(8, 10, f), lerp(30, 27, f)], [hx + lerp(0, 6, f), tY(16) + 7, 2], 0.0014);
      },
      (t, f, k) => {                                                          // 7 He found it three blocks away on a trampoline.
        S.setLook('xmasday'); const r = roofOf(garyH); const bounce = Math.abs(Math.sin((t - k.st(7)) * 5.5)) * 1.6;
        r.scale.setScalar(0.42); r.position.set(farYardX - 2 - 16, -tY(16) + 1.5 - CR.eaveY * 0.42 + bounce, 9); r.rotation.set(0, 0.5, 0.08 * Math.sin(t * 5.5));
        const run = seg(t, k.st(7), k.st(7) + 1.0); gary.place(farYardX + lerp(6, 1.8, run), 0, 12.6, -Math.PI / 2 + 0.5); gary.pose(run < 1 ? S.moves.run(t) : { armL: 0.5, armR: 0.5, armLout: 0.4, armRout: 0.4 }); gary.face('shock');
        S.look([farYardX + 0.6, 5.0, 25], [farYardX - 0.2, 2.6, 10.5], 0.0018);
      },
      (t, f, k) => {                                                          // 8 Me? I'm Logan. I'm a roofer in Clark County.
        const b = tY(32); logan.place(32 + 2.0, b, 9.6, 0); logan.pose({ ...S.moves.crossArms(), headY: 0.05 * Math.sin(t * 2) }); logan.face(t < k.st(8) + 0.55 ? 'neutral' : 'smug');
        S.look([34 + lerp(0.9, 0.35, ease(f)), b + 2.55, lerp(13.8, 12.4, ease(f))], [34, b + 2.35, 9.6], 0.006);
      },
      (t, f) => {                                                             // 9 Monarc Home. Owner-operated. No salespeople.
        const x = lerp(26, 14, f); logan.place(x, 0, 17.0, -Math.PI / 2); logan.pose(S.moves.walk(t)); logan.face('determined');
        S.look([x - 4.6, 2.5, 20.6], [x, 2.2, 17.0], 0.004);
      },
      (t, f, k) => {                                                          // 10 I find the problem before your roof picks a date.
        const p = onSlope(steveH, 0.35, 3.0); logan.place(p.x, p.y, p.z, Math.PI / 2 + 0.3); logan.root.rotation.z = 0.35; logan.pose({ armR: 1.5, armL: 0.6, headX: -0.2 }); logan.face('determined'); flash.visible = true; fill.intensity = 26; fill.position.set(p.x + 3, p.y + 3, p.z + 3);
        calSign.visible = true; calSign.position.set(p.x + 0.6, p.y + 3.6, p.z + 1.4); calSign.rotation.y = 0.5;
        cancelled.visible = t > k.st(10) + 0.9; cancelled.position.set(p.x + 0.65, p.y + 3.55, p.z + 1.5); cancelled.rotation.y = 0.5; cancelled.scale.setScalar(lerp(1.6, 1, seg(t, k.st(10) + 0.9, k.st(10) + 1.05)));
        S.look([p.x + 6.5, p.y + 2.4, p.z + 6.5], [p.x + 0.4, p.y + 1.9, p.z + 0.4], 0.004);
      },
      (t, f, k) => {                                                          // 11 Huss huss huss — on Steve's roof, a jump cut per breath
        const i = hussAt(t, k.st(11)); const p = onSlope(steveH, [0.3, 0.55, 0.35][i], [3.0, -0.5, -3.6][i]);
        logan.place(p.x, p.y, p.z, Math.PI / 2 + 0.2); logan.root.rotation.z = 0.35; flash.visible = true; fill.intensity = 26; fill.position.set(p.x + 3, p.y + 3, p.z + 2);
        logan.pose({ armR: 1.3 + 0.3 * Math.sin(t * 40), armL: 0.9, legL: 0.4, legR: -0.2, headX: -0.35 }); logan.face('determined');
        S.look([p.x + 5.2, p.y + 2.6, p.z + [2.8, -2.2, 2.4][i]], [p.x, p.y + 1.2, p.z], 0.005);
      },
      (t, f, k) => {                                                          // 12 Free honest roof health report.
        const b = tY(0) + 0.5; logan.place(1.3, b, 6.9, -0.8); logan.pose({ armL: 1.4, armR: 0.1 }); logan.face('smile');
        steve.place(-0.9, b, 6.6, 0.9); steve.pose({ armR: lerp(0.2, 1.2, seg(t, k.st(12) + 0.5, k.st(12) + 1.0)) }); steve.face('happy');
        const ru = seg(t, k.st(12) + 0.1, k.st(12) + 1.0); report.position.set(lerp(0.75, 0.0, ru), b + 1.45, 7.45); report.rotation.set(-0.15, 0.08, 0);
        S.look([lerp(0.6, 0.2, f), b + 2.9, lerp(13.4, 12.4, f)], [0.2, b + 2.3, 6.8], 0.006);
      },
      (t, f) => {                                                             // 13 Yesterday I fixed Steve's roof, right before Christmas.
        S.setLook('xmasday'); snow(t, true); const b = tY(0);
        logan.place(1.4, b, 10.6, -0.3); logan.pose({ armR: 2.7, armRout: 0.15, armL: 0.2 }); logan.face('smug');
        steve.place(-1.2, b, 10.6, 0.3); steve.pose(S.moves.cheer(t)); steve.face('happy');
        S.look([lerp(-2, 0.5, f), b + lerp(6.5, 7.0, f), lerp(30, 27, f)], [0, b + 6.5, 4], 0.0018);
      },
      (t, f, k) => {                                                          // 14 Totally dry. The in-laws still came.
        S.setLook('xmasday'); snow(t, true); const b = tY(0); const tc = k.st(14) + 0.9;
        steve.place(-1.2, b + 0.5, 7.0, 0.2); steve.pose(t < tc ? S.moves.cheer(t) : { armL: 0.1, armR: 0.1 }); steve.face(t < tc ? 'happy' : 'sad');
        inlaws.forEach((c, i) => { const w = seg(t, tc - 0.2, tc + 1.6); c.place(lerp(3.5, 2.0, w) + i * 1.4, i === 0 ? b : 0.2 + (b - 0.2) * w, lerp(15, 10.2, w) + i * 0.6, Math.PI + 0.25); c.pose(w < 1 ? S.moves.walk(t + i) : S.moves.wave(t)); c.face(i === 0 ? 'smug' : 'happy'); cases[i].visible = true; });
        S.look([lerp(1.8, 1.2, f), b + 4.6, lerp(20.5, 19.0, f)], [-0.4, b + 2.3, 8.2], 0.0022);
      },
      (t, f, k) => {                                                          // 15 Now Steve's asking if I can break it again. (held under the end card)
        S.setLook('xmasday'); snow(t, true); const b = tY(0) + 0.5;
        steve.place(-0.9, b, 7.2, 0.9); steve.pose({ armR: 1.6, armL: 1.4, armLout: -0.3, headZ: 0.12 * Math.sin(t * 3) }); steve.face('sad'); hammer.visible = true;
        logan.place(1.2, b, 7.4, -0.8); logan.pose({ armL: 0.4, armR: 0.4, armLout: 0.4, armRout: 0.4 }); logan.face('shock');
        inlaws.forEach((c, i) => { c.place(-3.2 + i * 1.3, b, 5.4, 0.3); c.pose(S.moves.wave(t + i)); c.face('happy'); });
        S.look([lerp(0.8, 0.3, ease(Math.min(1, f * 2))), b + 3.0, lerp(14.4, 13.0, ease(Math.min(1, f * 2)))], [0.1, b + 2.3, 6.8], 0.005);
      },
    ];
    return timelineN(S, VO, cast, shots, reset);
  },
};
