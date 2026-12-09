// In this town v2 — BATTLE GROUND: "Every leak lands on the most expensive thing you own."
// Town look: rural acreage, Blender ranch houses + barn, wood fences, gravel road, firs, flat silver overcast.
// Interiors: Blender room shell + couch/TV, desk/laptop, bed. Voice + animation style locked (STYLES.md).
import { rng } from '../kit.js';
import { THREE, timelineN, hussAt, sign, box, ball, seg, lerp, ease, clamp, loadKit2, screenTex, dropChar, puffs, sparks } from '../towns.js';

const RANCH = { eaveY: 3.6, ridgeY: 5.89, run: 4.7 };            // blender/build_town2.py printout
const onRanch = (h, f, x) => ({ x: h.position.x + x, y: RANCH.eaveY + (RANCH.ridgeY - RANCH.eaveY) * f + 0.12, z: h.position.z + RANCH.run * (1 - f) });

export default {
  duration: (window.VO ? window.VO.total : 35),
  async setup(S, VO) {
    const { scene } = S; const R = rng(31); const K = await loadKit2(S);
    S.addLook('overcast', { sky: ['#8e98a3', '#b9c0c7', '#d9dcdf'], hemi: [0xdfe5ec, 1.75], sun: [0xe6ebf0, 0.9, [-10, 50, 25]], fog: 0xbfc5cb, exp: 1.12, dark: 0.52 });
    S.addLook('room', { sky: ['#2a2018', '#2a2018', '#2a2018'], hemi: [0xffe6c8, 1.25], sun: [0xfff0e0, 0.6, [10, 40, 30]], fog: 0x2a2018, exp: 1.15, dark: 0.5 });
    S.addLook('night', { sky: ['#101528', '#1a2140', '#2a2f4a'], hemi: [0x8090c0, 0.75], sun: [0x9aa8d0, 0.3, [-20, 40, 30]], fog: 0x1a2140, exp: 1.1, dark: 0.58 });
    S.addLook('clearing', { sky: ['#6fa0d8', '#bcd2ea', '#efe6d8'], hemi: [0xeef4ff, 1.7], sun: [0xfff0d0, 2.4, [-30, 40, 30]], fog: 0xd6e0ea, exp: 1.15, dark: 0.48 });
    S.ground.material.color.set(0x5f8a48); scene.fog.near = 35; scene.fog.far = 140;

    // ---------- the town
    const road = box(600, 0.05, 6, 0xa99c86, { roughness: 1 }); road.position.set(0, 0.03, 17); scene.add(road);
    const ranch = (x, siding, roof, door) => { const h = K.get('M_Ranch', { Siding: siding, Roof: roof, Roof2: roof, Door: door, Shutter: door }); h.position.set(x, 0, 0); return h; };
    const daveH = ranch(0, '#c9b48f', '#4a4a42', '#6b3b2a');
    const pattyH = ranch(-24, '#a9b8a0', '#55504a', '#3f5a6e');
    const mikeH = ranch(24, '#e8e2d4', '#3a3632', '#7a2f2f');
    const mineH = ranch(48, '#5b5f66', '#24262b', '#1d1d22');
    const barn = K.get('M_Barn'); barn.position.set(-10, 0, -22); barn.rotation.y = 0.15;
    for (let x = -70; x <= 70; x += 3.2) { if (Math.abs(((x + 70) % 24) - 4.9) < 3) continue; const f = S.prop('Fence'); f.position.set(x, 0, 12.6); scene.add(f); }
    const fir = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const tr = box(0.5, 2, 0.5, 0x5a3e2a); tr.position.y = 1; g.add(tr); for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(2.4 - i * 0.5, 3, 10), new THREE.MeshStandardMaterial({ color: 0x2f5a3a, roughness: 1 })); c.position.y = 2.6 + i * 1.6; c.castShadow = true; g.add(c); } g.scale.setScalar(s); };
    [[-13, -8, 1.7], [13, -9, 1.9], [-36, -10, 2.1], [36, -12, 1.8], [60, -7, 2], [-60, -5, 1.8], [2, -32, 2.4], [26, -30, 2.2]].forEach(([x, z, s]) => fir(x, z, s));
    [[-30, -16], [30, -18], [6, -20]].forEach(([x, z]) => { const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.4, 20), new THREE.MeshStandardMaterial({ color: 0xd8c27a, roughness: 1 })); hb.rotation.z = Math.PI / 2; hb.position.set(x, 0.9, z); hb.castShadow = true; scene.add(hb); });
    const mbox = S.prop('Mailbox'); mbox.position.set(28, 0, 14.2); scene.add(mbox);

    // ---------- interiors (open side faces +z)
    const ROOMS = { dave: -200, patty: -240, mike: -280 };
    Object.values(ROOMS).forEach((x) => { const r = K.get('M_Room', { Wall: x === ROOMS.mike ? '#c9b4c4' : x === ROOMS.patty ? '#c9d4c0' : '#d8cbb3' }); r.position.set(x, 0, 0); const L = new THREE.PointLight(0xffe2c0, 26, 20); L.position.set(x + 1, 4.4, 2); scene.add(L); });
    // Dave: couch facing the TV on the back wall
    const couch = K.get('M_Couch', { Fabric: '#6a7a8c' }); couch.position.set(ROOMS.dave, 0, 2.2); couch.rotation.y = Math.PI;
    const stand = K.get('M_TVStand'); stand.position.set(ROOMS.dave, 0, -3.6);
    const tv = K.get('M_TV'); tv.position.set(ROOMS.dave, 1.2, -3.5);
    const rug = K.get('M_Rug'); rug.position.set(ROOMS.dave, 0, 0);
    const frameA = K.get('M_Frame'); frameA.position.set(ROOMS.dave - 3.5, 3.2, -4.3);
    let tvState = 'game';
    const tvS = screenTex(tv, 'Screen', (c, w, h, t) => {
      if (tvState === 'game') {
        c.fillStyle = '#2f8a3a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffffff'; c.lineWidth = 3; for (let x = 40; x < w; x += 54) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x, h); c.stroke(); }
        for (let i = 0; i < 8; i++) { c.fillStyle = i < 4 ? '#c0392b' : '#2f5d8a'; c.beginPath(); c.arc(120 + i * 38 + Math.sin(t * 3 + i) * 8, 150 + (i % 2) * 40, 9, 0, 7); c.fill(); }
        c.fillStyle = '#111'; c.fillRect(0, 0, w, 40); c.fillStyle = '#fff'; c.font = '900 26px Arial'; c.fillText('HOME 21   AWAY 24   4TH  0:' + String(12 - Math.floor(t % 12)).padStart(2, '0'), 14, 29);
      } else { for (let i = 0; i < 900; i++) { const v = (Math.random() * 255) | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(Math.random() * w, Math.random() * h, 6, 4); } c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(w / 2 - 120, h / 2 - 26, 240, 52); c.fillStyle = '#fff'; c.font = '900 30px Arial'; c.textAlign = 'center'; c.fillText('NO SIGNAL', w / 2, h / 2 + 11); c.textAlign = 'left'; }
    });
    // Patty: desk + laptop against the back wall
    const desk = K.get('M_Desk'); desk.position.set(ROOMS.patty, 0, -2.6);
    const lap = K.get('M_Laptop'); lap.position.set(ROOMS.patty + 0.6, 1.82, -2.6); lap.rotation.y = 0.6;
    const chair = K.get('M_Chair'); chair.position.set(ROOMS.patty - 0.5, 0, -1.1); chair.rotation.y = Math.PI - 0.5;
    const plant = K.get('M_XmasTree'); plant.position.set(ROOMS.patty + 4.4, 0, -3.2); plant.scale.setScalar(0.6);
    let lapState = 'taxes';
    const lapS = screenTex(lap, 'LaptopScreen', (c, w, h, t) => {
      if (lapState === 'taxes') {
        c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1e6e3a'; c.fillRect(0, 0, w, 34); c.fillStyle = '#fff'; c.font = '900 22px Arial'; c.fillText('TAXES_2026_FINAL_final2.xls', 10, 24);
        c.strokeStyle = '#cfcfcf'; for (let y = 34; y < h; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let x = 0; x < w; x += 90) { c.beginPath(); c.moveTo(x, 34); c.lineTo(x, h); c.stroke(); }
        c.fillStyle = '#222'; c.font = '16px Arial'; for (let r = 0; r < 9; r++) for (let k = 0; k < 5; k++) if (r * 5 + k < 26) c.fillText(String(((r * 37 + k * 91) % 900) + 100) + '.00', 6 + k * 90, 52 + r * 22);
        c.fillStyle = '#eee'; c.fillRect(20, h - 40, w - 40, 22); c.fillStyle = '#1e6e3a'; c.fillRect(20, h - 40, (w - 40) * 0.5, 22); c.fillStyle = '#111'; c.font = '900 16px Arial'; c.fillText('50% DONE', w / 2 - 36, h - 23);
      } else { c.fillStyle = '#1f5fbf'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 70px Arial'; c.fillText(':(', 30, 100); c.font = '900 24px Arial'; c.fillText('Your taxes ran into a problem', 30, 150); c.fillText('and need to start over.', 30, 182); c.font = '18px Arial'; c.fillText('0% complete', 30, 230); }
    });
    // Mike: bed against the back wall, nightstands, candles
    const bed = K.get('M_Bed', { Duvet: '#8a2f4a' }); bed.position.set(ROOMS.mike, 0, -1.6);
    [-2.8, 2.8].forEach((dx) => { const n = K.get('M_Nightstand'); n.position.set(ROOMS.mike + dx, 0, -3.6); });
    const candles = [-1.6, 1.6].map((dx) => { const c = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.4, 12), new THREE.MeshStandardMaterial({ color: 0xf3eee0 })); b.position.y = 0.2; c.add(b); const fl = ball(0.07, 0xffc060, { emissive: 0xffa030, emissiveIntensity: 3 }); fl.position.y = 0.48; c.add(fl); c.position.set(ROOMS.mike + dx * 1.75, 1.2, -3.6); scene.add(c); return fl; });
    const candleLight = new THREE.PointLight(0xffa860, 10, 9); candleLight.position.set(ROOMS.mike, 2.4, -2.6); scene.add(candleLight);
    const roses = Array.from({ length: 10 }, (_, i) => { const p = box(0.18, 0.02, 0.14, 0xc0283a); p.rotation.y = i; p.position.set(ROOMS.mike - 1.4 + (i % 5) * 0.7, 1.48, -0.4 + Math.floor(i / 5) * 0.6); scene.add(p); return p; });

    // ---------- cast
    const logan = S.character({ shirt: '#1d1d22', pants: '#3d5078', hat: 'beanie', hatColor: '#1d1d22', hair: 'hair', hairColor: '#4a3020' });
    const dave = S.character({ shirt: '#e3a33b', pants: '#4a5a3a', hat: 'cap', hatColor: '#2f5d8a', hairColor: '#7a5a3a' });
    const patty = S.character({ shirt: '#b04a7a', pants: '#3a4a6a', hair: 'hairlong', hairColor: '#c9a35a' });
    const mike = S.character({ shirt: '#f2f2f2', pants: '#3a3a42', hair: 'hair', hairColor: '#2a1a10' });
    const wife = S.character({ shirt: '#d65a8a', pants: '#3a3a42', hair: 'hairlong', hairColor: '#5a3a22' });
    const cast = [logan, dave, patty, mike, wife];
    const flash = S.prop('Flashlight'); logan.hold(flash, 'R', [0, -2.0, 0.3], [-1.4, 0, 0]);
    const bucket = S.prop('Bucket'); logan.hold(bucket, 'R', [0, -2.15, 0.2], [2.6, 0, 0]);
    const report = K.get('M_Report');
    const ladder = S.prop('Ladder'); scene.add(ladder);
    const remote = box(0.16, 0.5, 0.08, 0x222222); dave.hold(remote, 'R', [0, -2.0, 0.3], [0.8, 0, 0]);

    // ---------- drops, stains, effects
    const drop = dropChar(S, K, 0.55); const drop2 = dropChar(S, K, 0.4);
    const stain = (x, z) => { const s = new THREE.Mesh(new THREE.CircleGeometry(0.7, 24), new THREE.MeshStandardMaterial({ color: 0x8a7a5a, transparent: true, opacity: 0.7 })); s.rotation.x = Math.PI / 2; s.position.set(x, 5.06, z); scene.add(s); return s; };
    const stains = [stain(ROOMS.dave, -3.0), stain(ROOMS.patty + 0.45, -2.85), stain(ROOMS.mike, -1.4)];
    const reticle = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.9, 40), new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.9, side: THREE.DoubleSide })); scene.add(reticle);
    const cross = [0, 1].map((k) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.08), new THREE.MeshBasicMaterial({ color: 0xff2a2a, side: THREE.DoubleSide })); b.rotation.z = k * Math.PI / 2; reticle.add(b); return b; });
    const spark = sparks(S, 18); const dust = puffs(S, 14, 0xd8d0c0);
    const splash = Array.from({ length: 10 }, () => { const b = ball(0.07, 0x9fd6ff); b.material = new THREE.MeshStandardMaterial({ color: 0x5ab0ff, roughness: 0.05, transparent: true, opacity: 0.9, emissive: 0x123a66 }); scene.add(b); return b; });
    const splashAt = (t, t0, p) => splash.forEach((b, i) => { const u = (t - t0) / 0.5; b.visible = u > 0 && u < 1; if (!b.visible) return; const a = i * 0.63; b.position.set(p.x + Math.cos(a) * u * 0.9, p.y + Math.sin(u * 3.1) * 0.45, p.z + Math.sin(a) * u * 0.9); });
    const sweat = Array.from({ length: 3 }, () => { const b = ball(0.08, 0x9fd6ff); scene.add(b); return b; });
    const dryTag = sign(S, ['BONE DRY'], { w: 3.4, h: 1.1, bg: '#ffffff', fg: '#2e7d4f', border: '#2e7d4f' });

    const fallDrop = (d, t, t0, t1, from, to) => { const u = seg(t, t0, t1); d.position.set(lerp(from.x, to.x, u), lerp(from.y, to.y, u * u), lerp(from.z, to.z, u)); d.scale.set(0.55 * (1 - 0.15 * u), 0.55 * (1 + 0.25 * u), 0.55); return u; };
    const lie = (c, x, z, ry = 0) => { c.place(x, 1.55, z, ry); c.root.rotation.x = -Math.PI / 2; c.pose({ armL: 0.1, armR: 0.1 }); };

    const reset = (t) => {
      S.setLook('overcast'); ladder.visible = false; flash.visible = bucket.visible = report.visible = remote.visible = false;
      [drop, drop2].forEach((d) => { d.position.set(0, -50, 0); d.rotation.set(0, 0, 0); d.scale.setScalar(0.55); d.userData.face('smug'); });
      reticle.visible = false; dryTag.visible = false; sweat.forEach((b) => (b.visible = false));
      tvState = 'game'; lapState = 'taxes'; tvS.update(t); lapS.update(t);
      candles.forEach((c, i) => c.scale.setScalar(1 + 0.12 * Math.sin(t * 13 + i)));
      spark(t, -9, new THREE.Vector3()); dust(t, -9, new THREE.Vector3()); splashAt(t, -9, new THREE.Vector3());
    };
    const ceilY = 5.0;

    const shots = [
      (t, f) => {                                                             // 0 In this town, every leak lands on the most expensive thing you own.
        S.look([lerp(-9, -1.5, ease(f)), lerp(11, 7.2, ease(f)), lerp(36, 16, ease(f))], [0, lerp(4.5, 4.8, f), 1.5], 0.0016);
      },
      (t, f, k) => {                                                          // 1 One drop. Perfect aim, every time.
        S.setLook('room'); const d = drop; const p = { x: ROOMS.dave, y: ceilY - 0.45 + 0.05 * Math.sin(t * 5), z: -3.0 };
        d.position.set(p.x, p.y, p.z); d.scale.setScalar(0.55 * Math.min(1, 0.4 + f * 1.6)); d.userData.face(f > 0.4 ? 'smug' : 'neutral');
        reticle.visible = true; reticle.position.set(ROOMS.dave + Math.sin(t * 3) * 0.6 * (1 - f), 2.35, -3.38); reticle.rotation.set(0, 0, t * 1.5); reticle.scale.setScalar(lerp(1.15, 0.7, ease(f)));
        dave.place(ROOMS.dave + 0.3, 0.55, 2.0, Math.PI); dave.pose({ ...S.moves.sit(), armR: 0.9, armL: 0.4 }); dave.face('happy'); remote.visible = true;
        S.look([ROOMS.dave + lerp(3.0, 2.4, f), 3.3, lerp(4.2, 3.6, f)], [ROOMS.dave, 3.3, -3.0], 0.003);
      },
      (t, f, k) => {                                                          // 2 Dave's hit his brand-new eighty-inch TV.
        S.setLook('room'); const t0 = k.st(2) + 0.25, t1 = t0 + 0.6;
        const u = fallDrop(drop, t, t0, t1, { x: ROOMS.dave, y: ceilY - 0.45, z: -3.0 }, { x: ROOMS.dave, y: 2.55, z: -3.25 });
        drop.visible = u < 1; drop.userData.face('happy');
        if (t > t1) { tvState = 'static'; tvS.update(t); spark(t, t1, new THREE.Vector3(ROOMS.dave, 2.4, -3.3)); splashAt(t, t1, { x: ROOMS.dave, y: 2.4, z: -3.2 }); }
        const hit = t > t1; dave.place(ROOMS.dave + 0.4, hit ? 0 : 0.55, hit ? 0.9 : 2.0, hit ? lerp(Math.PI, 0.35, seg(t, t1 + 0.1, t1 + 0.4)) : Math.PI); dave.pose(hit ? { ...S.moves.cheer(t), armLout: 0.6, armRout: 0.6 } : { ...S.moves.sit(), armR: 0.9 }); dave.face(hit ? 'shock' : 'happy'); remote.visible = !hit;
        S.look([ROOMS.dave + 1.4, 3.9, lerp(6.8, 6.2, f)], [ROOMS.dave, 2.4, -2.4], 0.003);
      },
      (t, f, k) => {                                                          // 3 Fourth quarter of the playoffs.
        S.setLook('room'); tvState = 'static'; tvS.update(t); spark(t, k.st(3) + 0.1, new THREE.Vector3(ROOMS.dave + 0.6, 2.2, -3.3), 0.7);
        dave.place(ROOMS.dave + 0.2, 0, -1.0, 0.15); dave.pose({ legL: -1.0, legR: -1.0, armL: 2.6, armR: 2.6, armLout: 0.4 + 0.2 * Math.sin(t * 9), armRout: 0.4 + 0.2 * Math.sin(t * 9) }); dave.root.position.y = -0.55; dave.face('cry');
        S.look([ROOMS.dave + lerp(1.2, 0.8, f), 2.6, lerp(4.6, 4.0, f)], [ROOMS.dave + 0.1, 2.0, -1.8], 0.004);
      },
      (t, f, k) => {                                                          // 4 Patty's found her laptop.
        S.setLook('room'); const t0 = k.st(4) + 0.15, t1 = t0 + 0.55;
        patty.place(ROOMS.patty - 0.5, 0.55, -1.1, Math.PI - 0.5); patty.pose({ ...S.moves.sit(), armL: 1.3 + 0.1 * Math.sin(t * 20), armR: 1.3 + 0.1 * Math.sin(t * 20 + 1) }); patty.face(t > t1 ? 'shock' : 'determined');
        const u = fallDrop(drop, t, t0, t1, { x: ROOMS.patty + 0.45, y: ceilY - 0.45, z: -2.85 }, { x: ROOMS.patty + 0.45, y: 2.15, z: -2.85 }); drop.visible = u < 1;
        if (t > t1) { lapState = 'dead'; lapS.update(t); spark(t, t1, new THREE.Vector3(ROOMS.patty, 2.1, -2.7), 0.6); splashAt(t, t1, { x: ROOMS.patty, y: 1.95, z: -2.6 }); }
        if (t < t1 + 0.12) S.look([ROOMS.patty + lerp(3.4, 3.0, f), 3.3, lerp(2.6, 2.2, f)], [ROOMS.patty + 0.1, 2.6, -2.2], 0.004); else S.look([ROOMS.patty + 1.5, 3.0, -3.7], [ROOMS.patty - 0.5, 2.4, -1.1], 0.006);
      },
      (t, f, k) => {                                                          // 5 Halfway through her taxes.
        S.setLook('room'); lapState = t > k.st(5) + 0.7 ? 'dead' : 'taxes'; lapS.update(t);
        patty.place(ROOMS.patty - 0.5, 0.55, -1.1, Math.PI - 0.5); patty.pose({ ...S.moves.sit(), armL: 2.5, armR: 2.5, armLout: 0.3, armRout: 0.3 }); patty.face(lapState === 'dead' ? 'cry' : 'shock');
        if (t < k.st(5) + 0.75) S.look([ROOMS.patty + 1.55, 2.6, -1.6], [ROOMS.patty + 0.6, 2.25, -2.95], 0.006); else S.look([ROOMS.patty + 1.5, 3.0, -3.7], [ROOMS.patty - 0.5, 2.4, -1.1], 0.006);
      },
      (t, f, k) => {                                                          // 6 Mike's picked date night. Right over the bed.
        S.setLook('night'); const t0 = k.st(6) + 0.9, t1 = t0 + 0.6;
        lie(mike, ROOMS.mike - 0.9, 0.7); lie(wife, ROOMS.mike + 0.9, 0.7);
        const hm = mike.head(); const u = fallDrop(drop, t, t0, t1, { x: hm.x, y: ceilY - 0.45, z: hm.z }, { x: hm.x, y: hm.y + 0.4, z: hm.z }); drop.visible = u < 1;
        mike.face(t > t1 ? 'shock' : 'smug'); wife.face(t > t1 ? 'neutral' : 'smile');
        if (t > t1) splashAt(t, t1, { x: hm.x, y: hm.y + 0.3, z: hm.z });
        S.look([ROOMS.mike + lerp(0.5, 0.2, f), 4.9, lerp(4.2, 3.6, f)], [ROOMS.mike, 1.4, -0.9], 0.004);
      },
      (t, f, k) => {                                                          // 7 His wife said it's the most action that room's seen in years.
        S.setLook('night'); lie(mike, ROOMS.mike - 0.9, 0.7); mike.face('sad');
        wife.place(ROOMS.mike + 0.9, 1.3, -1.9, 0); wife.pose({ ...S.moves.sit(), ...S.moves.crossArms(), headZ: 0.12 }); wife.face('smug');
        S.look([ROOMS.mike + lerp(2.4, 2.0, f), 3.6, lerp(4.4, 3.8, f)], [ROOMS.mike + 0.3, 2.9, -1.7], 0.005);
      },
      (t, f, k) => {                                                          // 8 Me? I'm Logan. The roofer in Clark County.
        logan.place(48 - 2.2, 0, 8.6, 0); logan.pose({ ...S.moves.crossArms(), headY: 0.05 * Math.sin(t * 2) }); logan.face(t < k.st(8) + 0.55 ? 'neutral' : 'smug');
        S.look([45.8 + lerp(0.9, 0.35, ease(f)), 2.55, lerp(12.8, 11.4, ease(f))], [45.8, 2.35, 8.6], 0.006);
      },
      (t, f) => {                                                             // 9 Monarc Home. Owner-operated. No salespeople.
        const x = lerp(40, 30, f); logan.place(x, 0, 16.6, -Math.PI / 2); logan.pose(S.moves.walk(t)); logan.face('determined');
        S.look([x - 4.4, 2.5, 20.6], [x, 2.2, 16.6], 0.004);
      },
      (t, f, k) => {                                                          // 10 I find the leak before it finds your stuff.
        S.setLook('room'); tvState = 'game'; tvS.update(t);
        const t0 = k.st(10) + 0.2, t1 = t0 + 0.6; const u = fallDrop(drop, t, t0, t1, { x: ROOMS.dave, y: ceilY - 0.45, z: -3.0 }, { x: ROOMS.dave, y: 3.35, z: -3.0 }); drop.visible = u < 1; drop.userData.face(u < 1 ? 'smug' : 'shock');
        logan.place(ROOMS.dave + 0.6, 0, -2.4, -0.3); logan.pose({ armR: 2.6, armRout: 0.25, armL: 0.3 }); bucket.visible = true; logan.face(t > t1 ? 'smug' : 'determined');
        dave.place(ROOMS.dave + 0.3, 0.55, 2.0, Math.PI); dave.pose({ ...S.moves.sit(), armR: 0.9 }); dave.face('happy'); remote.visible = true;
        S.look([ROOMS.dave + 4.2, 3.4, 3.4], [ROOMS.dave + 0.2, 3.0, -2.4], 0.003);
      },
      (t, f, k) => {                                                          // 11 Huss huss huss — on Dave's roof, a jump cut per breath
        const i = hussAt(t, k.st(11)), X = [-4.4, 0.2, 4.4][i], RF = [0.3, 0.6, 0.35][i];
        const p = onRanch(daveH, RF, X); logan.place(p.x, p.y - 0.1, p.z, Math.PI * 0.92); flash.visible = true;
        logan.pose({ armR: 1.3 + 0.3 * Math.sin(t * 40), armL: 0.9, legL: 0.4, legR: -0.2, headX: -0.35 }); logan.face('determined');
        S.look([p.x + [-2.2, 2.0, -1.8][i], p.y + 3.2, p.z + 5.4], [p.x, p.y + 1.3, p.z], 0.005);
      },
      (t, f, k) => {                                                          // 12 Free honest roof health report.
        const bx = 24 - 2.2; logan.place(bx + 1.3, 0, 7.2, -0.8); logan.pose({ armL: 1.4, armR: 0.1 }); logan.face('smile'); report.visible = true; const ru = seg(t, k.st(12) + 0.1, k.st(12) + 1.0); report.position.set(lerp(bx + 0.75, bx + 0.0, ru), 1.45, 7.75); report.rotation.set(-0.15, 0.08, 0);
        mike.place(bx - 0.9, 0, 6.9, 0.9); mike.pose({ armR: lerp(0.2, 1.2, seg(t, k.st(12) + 0.5, k.st(12) + 1.0)) }); mike.face('happy');
        S.look([bx + lerp(0.6, 0.2, f), 2.9, lerp(13.6, 12.6, f)], [bx + 0.2, 2.3, 7.0], 0.006);
      },
      (t, f, k) => {                                                          // 13 Yesterday I fixed Mike's roof. Bone dry.
        S.setLook(t > k.st(13) + 1.0 ? 'clearing' : 'overcast');
        logan.place(24 + 1.2, 0, 9.0, -0.3); logan.pose({ armR: 2.7, armRout: 0.15, armL: 0.2 }); logan.face('smug');
        mike.place(24 - 1.4, 0, 9.0, 0.3); mike.pose(S.moves.cheer(t)); mike.face('happy');
        dryTag.visible = t > k.st(13) + 1.0; dryTag.position.set(24, 7.0 + 0.06 * Math.sin(t * 4), 3.6);
        S.look([24 + lerp(-1.5, 0, f), lerp(4.6, 5.2, f), lerp(22, 19.5, f)], [24, 4.0, 4], 0.0022);
      },
      (t, f, k) => {                                                          // 14 Now he's got no excuse.  (held under the end card)
        S.setLook('night'); lie(mike, ROOMS.mike - 0.9, 0.7); mike.face('shock');
        wife.place(ROOMS.mike + 0.9, 1.3, -1.9, -0.35); wife.pose({ ...S.moves.sit(), armL: 0.3, armR: 0.3, headZ: -0.1 }); wife.face('smug');
        const hm = mike.head(); sweat.forEach((b, i) => { b.visible = true; const u = ((t * 0.9 + i / 3) % 1); b.position.set(hm.x + (i - 1) * 0.35, hm.y + 0.45 - u * 0.3, hm.z + 0.2); });
        S.look([ROOMS.mike + lerp(0.6, 0.2, ease(Math.min(1, f * 2))), lerp(4.2, 3.9, ease(Math.min(1, f * 2))), lerp(4.0, 3.2, ease(Math.min(1, f * 2)))], [ROOMS.mike, 2.2, -1.5], 0.005);
      },
    ];
    return timelineN(S, VO, cast, shots, reset);
  },
};
