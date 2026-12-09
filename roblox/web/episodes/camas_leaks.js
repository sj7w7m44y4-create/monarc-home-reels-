// In this town v2 — CAMAS: "Every roof gets exactly three leaks."
// Town look (new): hillside street of tall old craftsman houses on stepped terraces, deep porches, red maples, street lamps,
// paper-mill stacks in the distance, BLUE HOUR with warm lit windows. Voice + animation style locked (STYLES.md).
import { buildMacro, camPath, rng } from '../kit.js';
import { THREE, timelineN, hussAt, roofPt, hideRoof, glowWindows, sign, critter, faceCam, box, ball, seg, lerp, ease, clamp } from '../towns.js';

export default {
  duration: (window.VO ? window.VO.total : 48),
  async setup(S, VO) {
    const { scene } = S; const R = rng(21);
    S.addLook('bluehour', { sky: ['#1b2650', '#46598f', '#d99a78'], hemi: [0x9aaad8, 1.05], sun: [0xffa47a, 0.85, [-45, 12, 30]], fog: 0x3d4d7a, exp: 1.25, dark: 0.55 });
    S.addLook('jan', { sky: ['#1c2233', '#33405a', '#4d5b74'], hemi: [0x9aa8c0, 0.85], sun: [0xc0c8d8, 0.35, [-20, 40, 30]], fog: 0x33405a, exp: 1.05, dark: 0.66 });
    S.addLook('room', { sky: ['#20170f', '#20170f', '#20170f'], hemi: [0xffe2c0, 0.9], sun: [0xffffff, 0.15, [-20, 40, 30]], fog: 0x20170f, exp: 1.2, dark: 0.5 });
    S.ground.material.color.set(0x3f5f3a); scene.fog.near = 35; scene.fog.far = 150;

    // street (flat, brick-red sidewalk), stepped terraces up the hill, tall craftsman houses
    const road = box(600, 0.05, 7, 0x4a4d55, { roughness: 0.6 }); road.position.set(0, 0.03, 17); scene.add(road);
    const walk = box(600, 0.2, 2.2, 0x9a5a48, { roughness: 0.95 }); walk.position.set(0, 0.1, 12.4); scene.add(walk);
    const TER = { '-28': 0.0, '-14': 0.9, '0': 1.8, '14': 2.7, '28': 3.6 };
    const tY = (x) => TER[String(x)];
    Object.entries(TER).forEach(([x, h]) => { if (!h) return; const b = box(14, h, 22, 0x46653f, { roughness: 1 }); b.position.set(+x, h / 2, 0); scene.add(b); const wall = box(14, h, 0.6, 0x8a8278, { roughness: 1 }); wall.position.set(+x, h / 2, 11.1); scene.add(wall); const st = box(2.2, h, 1.6, 0x9a9488); st.position.set(+x, h / 2, 11.9); scene.add(st); });
    const craft = (x, siding, roof, door) => { const h = S.house({ siding, roof, door }); h.scale.set(1.0, 1.18, 1.0); h.position.set(x, tY(x), 0); glowWindows(h); return h; };
    const steveH = craft(0, '#4d6b4f', '#2b2b2b', '#b8954a');
    const lindaH = craft(-14, '#3f4d63', '#2e2e33', '#c94f3a');
    const ownerH = craft(14, '#8b5a3c', '#3a3330', '#e6dcc3');
    const mineH = craft(28, '#e6dcc3', '#24262b', '#1d1d22');
    const farH = craft(-28, '#b8954a', '#3b3836', '#3f4d63');
    const maple = (x, z, y = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g); const tr = box(0.5, 3.2, 0.5, 0x3a2a20); tr.position.y = 1.6; g.add(tr); [[0, 4.3, 0, 1.9, 0xb5402a], [1.1, 3.8, 0.4, 1.3, 0xd2642e], [-1.0, 3.9, -0.3, 1.4, 0x9c3324]].forEach(([a, b, c, r, col]) => { const s = ball(r, col, { roughness: 1 }); s.position.set(a, b, c); g.add(s); }); };
    [[-21, 9], [6.2, 9.5], [-35, 8], [33, -4]].forEach(([x, z]) => maple(x, z, tY(Math.round(x / 14) * 14) || 0));
    const lamps = [[-7, 13.6], [7, 13.6], [21, 13.6]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const p = box(0.18, 4.6, 0.18, 0x1d1d22); p.position.y = 2.3; g.add(p); const head = ball(0.32, 0xffe0a0, { emissive: 0xffc870, emissiveIntensity: 2.2 }); head.position.y = 4.7; g.add(head); const L = new THREE.PointLight(0xffc880, 14, 14); L.position.set(x, 4.5, z); scene.add(L); return g; });
    const mill = new THREE.Group(); mill.position.set(30, 0, -80); scene.add(mill);
    [[-6, 22], [0, 28], [5, 18]].forEach(([x, h]) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, h, 16), new THREE.MeshStandardMaterial({ color: 0x6a6f7a, roughness: 1 })); c.position.set(x, h / 2, 0); mill.add(c); });
    const smoke = Array.from({ length: 10 }, (_, i) => { const s = ball(2 + i * 0.25, 0xb8bcc8, { roughness: 1, transparent: true, opacity: 0.55 }); mill.add(s); return s; });
    const neSign = sign(S, ['NE 3RD AVE'], { w: 2.0, h: 0.5, bg: '#2e7d4f', fg: '#ffffff', border: '#ffffff', post: 2.8 }); neSign.position.set(4.0, 3.1, 13.6);

    // cast
    const logan = S.character({ shirt: '#1d1d22', pants: '#3d5078', hat: 'beanie', hatColor: '#1d1d22', hair: 'hair', hairColor: '#4a3020' });
    const steve = S.character({ shirt: '#b23a3a', pants: '#3a3a42', hat: 'cap', hatColor: '#1d1d22', hairColor: '#3a2a1a' });
    const linda = S.character({ shirt: '#2f8f8a', pants: '#4a3a5a', hair: 'hairlong', hairColor: '#b9a27a' });
    const owner = S.character({ shirt: '#e0c04a', pants: '#2f3a4a', hair: 'hair', hairColor: '#1d1d22' });
    const cast = [logan, steve, linda, owner];
    const flash = S.prop('Flashlight'); logan.hold(flash, 'R', [0, -2.0, 0.3], [-1.4, 0, 0]);
    const ladder = S.prop('Ladder'); scene.add(ladder);

    // leaks = water-drop critters
    const drops = Array.from({ length: 6 }, () => critter(S, { kind: 'drop', size: 0.5 }));
    const nums = ['1', '2', '3', '1', '1', '1'].map((n) => sign(S, [n], { w: 0.95, h: 0.95, bg: '#ffffff', fg: '#1f5fa8', border: '#1f5fa8', radius: 60 }));
    const suitcase = box(0.55, 0.42, 0.22, 0x8a5a2a); scene.add(suitcase);
    const retire = sign(S, ['HAPPY', 'RETIREMENT!'], { w: 2.6, h: 1.0, bg: '#fff3c4', fg: '#b5402a', border: '#b5402a' });
    const balloons = [0xe84a5f, 0x4aa3e8, 0xf2c14e].map((c) => { const b = ball(0.38, c, { roughness: 0.3 }); b.scale.y = 1.2; scene.add(b); return b; });
    const postcard = sign(S, ['GREETINGS FROM', 'ARIZONA', 'love, your roof'], { w: 2.0, h: 1.3, bg: '#ffd27a', fg: '#7a2f12', border: '#ffffff', radius: 14 });
    const patch = box(1.4, 0.06, 1.2, 0x1d1d22); scene.add(patch);
    const plaque = sign(S, ['22 YEARS', 'NO LEAKS'], { w: 3.0, h: 1.5, bg: '#ffffff', fg: '#2e7d4f', border: '#c9a35a' });
    const sick = sign(S, ['SICK DAYS: 0'], { w: 3.0, h: 1.0, bg: '#ffffff', fg: '#1d1d22', border: '#1d1d22' });
    const clipS = sign(S, ['LEAK COUNT'], { w: 1.4, h: 0.5, bg: '#ffffff', fg: '#1f5fa8', border: '#1f5fa8' });
    const zero = sign(S, ['LEAK COUNT: 0'], { w: 2.4, h: 0.7, bg: '#ffffff', fg: '#2e7d4f', border: '#2e7d4f' });
    const report = sign(S, ['FREE HONEST', 'ROOF HEALTH', 'REPORT'], { w: 0.9, h: 0.75, bg: '#ffffff', fg: '#1d1d22', border: '#1d1d22', radius: 12 });
    const shh = sign(S, ['shhh...'], { w: 1.1, h: 0.5, bg: '#ffffff', fg: '#1f5fa8', border: '#1f5fa8' });
    const bubble = sign(S, ['SO... HOW EARLY', 'CAN I RETIRE?'], { w: 4.6, h: 1.9, bg: '#ffffff', fg: '#1d1d22', border: '#1d1d22', radius: 80 });
    const leakTag = ['LEAK 1', 'LEAK 2', 'LEAK 3'].map((t) => sign(S, [t], { w: 1.4, h: 0.55, bg: '#1f5fa8', fg: '#ffffff', border: '#ffffff' }));

    // interior set (bedroom + dining room) far from the street
    const room = new THREE.Group(); room.position.set(-200, 0, 0); scene.add(room);
    const floor = box(14, 0.2, 10, 0x8a6a4a); floor.position.y = -0.1; room.add(floor);
    const back = box(14, 6, 0.3, 0xc9b79a); back.position.set(0, 3, -3); room.add(back);
    const ceil = box(14, 0.3, 10, 0xe8ded0); ceil.position.set(0, 6, 0); room.add(ceil);
    const bed = new THREE.Group(); bed.position.set(-3.5, 0, 0); room.add(bed);
    const frame = box(3.0, 0.8, 4.6, 0x6a4a32); frame.position.y = 0.4; bed.add(frame); const mat = box(2.8, 0.4, 4.4, 0xf2f2f2); mat.position.y = 1.0; bed.add(mat); const blanket = box(2.9, 0.2, 3.0, 0x3f6aa8); blanket.position.set(0, 1.25, 0.7); bed.add(blanket); const pillow = box(1.6, 0.3, 0.8, 0xffffff); pillow.position.set(0, 1.3, -1.6); bed.add(pillow);
    const table = new THREE.Group(); table.position.set(3.5, 0, 0); room.add(table);
    const top = box(3.6, 0.15, 2.2, 0x7a5232); top.position.y = 1.5; table.add(top); [[-1.6, -0.9], [1.6, -0.9], [-1.6, 0.9], [1.6, 0.9]].forEach(([x, z]) => { const l = box(0.15, 1.5, 0.15, 0x6a4428); l.position.set(x, 0.75, z); table.add(l); });
    const turkey = ball(0.55, 0xb8722e, { roughness: 0.6 }); turkey.scale.set(1.2, 0.8, 1); turkey.position.set(0, 1.95, 0); table.add(turkey);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.06, 24), new THREE.MeshStandardMaterial({ color: 0xffffff })); plate.position.set(0, 1.6, 0); table.add(plate);
    const roomLamp = new THREE.PointLight(0xffd8a0, 30, 18); roomLamp.position.set(-200, 4.8, 3); scene.add(roomLamp);
    const splash = Array.from({ length: 8 }, () => { const d = ball(0.09, 0x9fd6ff); d.material = new THREE.MeshStandardMaterial({ color: 0x5ab0ff, roughness: 0.05, transparent: true, opacity: 0.9, emissive: 0x123a66 }); scene.add(d); return d; });

    // January rain
    const rainG = new THREE.Group(); scene.add(rainG); const rd = [];
    const rainMat = new THREE.MeshBasicMaterial({ color: 0xbfd0e6, transparent: true, opacity: 0.55 });
    for (let i = 0; i < 800; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.6, 0.02), rainMat); d.userData = { x: -16 + R() * 32, z: -4 + R() * 24, o: R() * 12 }; rainG.add(d); rd.push(d); }
    const rain = (t, on) => { rainG.visible = on; if (on) rd.forEach((d) => { const u = d.userData; d.position.set(u.x, 26 - ((t * 26 + u.o * 2) % 26), u.z); }); };

    const P = (h, f, x, lift) => roofPt(h, f, x, lift);
    const camOpen = camPath([[0, [-10, 9, 38], [0, 6.5, 2]], [3.1, [1.2, 8.2, 18], [0, 8.4, 2.5]]]);
    const allSigns = [retire, postcard, plaque, sick, clipS, zero, report, shh, bubble, suitcase, patch, ...nums, ...leakTag, ...balloons];

    const reset = (t) => {
      S.setLook('bluehour'); rain(t, false); ladder.visible = false; flash.visible = false;
      drops.forEach((d) => { d.position.set(0, -60, 0); d.rotation.set(0, 0, 0); d.scale.setScalar(1); d.userData.face('smile'); });
      allSigns.forEach((s) => (s.visible = false)); splash.forEach((d) => (d.visible = false));
      hideRoof(steveH, false); steve.root.rotation.x = 0;
      smoke.forEach((s, i) => { const u = ((t * 0.08 + i / 10) % 1); s.position.set(-6 + (i % 3) * 6 + u * 10, 22 + u * 16, 0); s.material.opacity = 0.5 * (1 - u); });
    };
    const hover = (d, h, f, x, t, ph = 0, lift = 1.2) => { const p = P(h, f, x, lift); d.position.set(p.x, p.y + Math.sin(t * 4 + ph) * 0.12, p.z); };
    const numOn = (n, d) => { n.visible = true; const s = d.scale.x; n.position.set(d.position.x + 0.85 * s, d.position.y + 1.0 * s, d.position.z); n.scale.setScalar(Math.max(1, s * 0.9)); };
    const stand = (c, x, z, ry, base) => c.place(x, (base != null ? base : 0), z, ry);

    const shots = [
      (t, f, k) => {                                     // 0 In this town, every roof gets exactly three leaks.
        const [p, q] = camOpen(t); S.look(p, q, 0.0016);
        [-2.8, 0, 2.8].forEach((x, i) => { const on = t > k.st(0) + 0.9 + i * 0.45; if (!on) return; drops[i].scale.setScalar(1.5); hover(drops[i], steveH, 0.75, x, t, i, 1.9); numOn(nums[i], drops[i]); });
      },
      (t, f, k) => {                                     // 1 After the third, it's allowed to retire.
        retire.visible = true; retire.position.set(-0.2, tY(0) + 3.9, 6.6);
        balloons.forEach((b, i) => { b.visible = true; b.position.set(-2.2 + i * 2.2, tY(0) + 5.4 + Math.sin(t * 2 + i) * 0.12, 6.3); });
        [-2.6, 0, 2.6].forEach((x, i) => { hover(drops[i], steveH, 0.75, x, t, i, 1.4); drops[i].userData.face('happy'); });
        S.look([lerp(1.2, 0.4, f), tY(0) + 5.0, lerp(17.5, 15.5, f)], [0, tY(0) + 4.6, 4], 0.0035);
      },
      (t, f, k) => {                                     // 2 Leak one is a warning. Usually over the bed.
        S.setLook('room');
        steve.place(-203.5, 1.45, 0.4, 0); steve.root.rotation.x = -Math.PI / 2; steve.pose({ armL: 0, armR: 0 });
        const u = seg(t, k.st(2) + 0.5, k.st(2) + 1.3); const d = drops[0]; d.scale.setScalar(0.55);
        const hd = steve.head(); d.position.set(hd.x, lerp(5.4, hd.y + 0.55, u * u), hd.z + 0.1); d.userData.face(u < 1 ? 'smug' : 'happy');
        steve.face(u >= 1 ? 'shock' : 'blink');
        splash.forEach((s, i) => { const v = seg(t, k.st(2) + 1.3, k.st(2) + 1.8); s.visible = v > 0 && v < 1; const hd2 = steve.head(); s.position.set(hd2.x + Math.cos(i) * v * 0.9, hd2.y + 0.5 + Math.sin(v * 3) * 0.4, hd2.z + Math.sin(i * 2) * v * 0.9); });
        leakTag[0].visible = true; leakTag[0].position.set(-202.0, 4.3, -2.6);
        const h0 = steve.head(); S.look([h0.x + 1.2, 5.4, h0.z + 3.4], [h0.x, h0.y + 0.4, h0.z], 0.004);
      },
      (t, f, k) => {                                     // 3 Leak two shows up at Thanksgiving dinner.
        S.setLook('room');
        linda.place(-196.5 - 1.4, 0.55, -0.2, Math.PI / 2); linda.pose({ ...S.moves.sit(), armL: 1.2, armR: 1.2 });
        steve.place(-196.5 + 1.4, 0.55, -0.2, -Math.PI / 2); steve.pose({ ...S.moves.sit(), armL: 1.2, armR: 1.2 });
        const u = seg(t, k.st(3) + 0.4, k.st(3) + 1.1); const d = drops[1]; d.scale.setScalar(0.55); d.position.set(-196.5, lerp(5.6, 2.3, u * u), 0); d.userData.face('happy');
        const hit = u >= 1; linda.face(hit ? 'shock' : 'happy'); steve.face(hit ? 'shock' : 'smile');
        splash.forEach((s, i) => { const v = seg(t, k.st(3) + 1.1, k.st(3) + 1.6); s.visible = v > 0 && v < 1; s.position.set(-196.5 + Math.cos(i) * v * 1.2, 2.2 + Math.sin(v * 3) * 0.5, Math.sin(i * 2) * v * 1.2); });
        leakTag[1].visible = true; leakTag[1].position.set(-194.6, 4.4, -2.7);
        S.look([-196.5 + lerp(0.6, 0.2, f), 4.4, 7.8], [-196.5, 2.2, 0], 0.004);
      },
      (t, f, k) => {                                     // 4 Leak three just moves in for good.
        const d = drops[2]; const u = seg(t, k.st(4) + 0.1, k.st(4) + 1.6);
        d.position.set(lerp(3.2, 0, u), tY(0) + 0.55 + Math.abs(Math.sin(t * 9)) * 0.15, lerp(8.8, 4.6, u)); d.userData.face('happy'); d.scale.setScalar(1.2);
        suitcase.visible = true; suitcase.position.set(d.position.x + 0.85, d.position.y - 0.1, d.position.z + 0.1);
        leakTag[2].visible = true; leakTag[2].position.set(d.position.x, d.position.y + 1.7, d.position.z);
        S.look([lerp(3.4, 2.4, f), tY(0) + 2.6, lerp(15.5, 14.0, f)], [0.8, tY(0) + 1.4, 5.5], 0.0035);
      },
      (t, f) => {                                        // 5 Steve on Northeast Third used his fast.
        stand(steve, 2.2, 12.6, 0.2, 0.2); steve.pose({ ...S.moves.shrug() }); steve.face('smile');
        S.look([lerp(5.8, 5.0, f), 3.0, lerp(20.5, 19.0, f)], [2.8, 2.6, 12.6], 0.004);
      },
      (t, f, k) => {                                     // 6 One, two, three. All in one January.
        S.setLook('jan'); rain(t, true);
        const L6 = VO.lines[6]; const span = L6.end - L6.start;
        [-2.6, 0, 2.6].forEach((x, i) => { const tt = L6.start + span * (0.08 + i * 0.2); if (t < tt) return; const u = seg(t, tt, tt + 0.25); const p = P(steveH, 0.6, x, 0.35); drops[i].position.set(p.x, lerp(p.y + 6, p.y, u), p.z); drops[i].userData.face('happy'); numOn(nums[i], drops[i]); });
        stand(steve, 2.2, 12.6, 0.1, 0.2); steve.face('shock'); steve.pose({ armL: 0.5, armR: 0.5, armLout: 0.4, armRout: 0.4 });
        S.look([lerp(1.5, 0.5, f), tY(0) + 7.5, 27], [0.8, tY(0) + 5.0, 3], 0.0016);
      },
      (t, f, k) => {                                     // 7 His roof retired to Arizona. It sends postcards.
        hideRoof(steveH, true);
        stand(steve, 1.6, 9.0, 0, tY(0)); steve.pose({ headX: -0.45, armL: 0.2, armR: 0.2 }); steve.face('shock');
        const u = seg(t, k.st(7) + 1.1, k.st(7) + 2.1); postcard.visible = u > 0; postcard.position.set(1.4 + Math.sin(t * 3) * 0.3, lerp(tY(0) + 9, tY(0) + 5.2, ease(u)), 7.5); postcard.rotation.set(-0.1, 0, Math.sin(t * 4) * 0.1);
        S.look([lerp(3.8, 3.0, f), tY(0) + 4.0, lerp(17.5, 16.0, f)], [0.8, tY(0) + 4.4, 4.5], 0.003);
      },
      (t, f, k) => {                                     // 8 Linda fixed her first leak the same week.
        stand(linda, -12.6, 8.6, -0.3, tY(-14)); linda.pose({ ...S.moves.point(), armR: 2.2 }); linda.face('determined');
        const fixed = t > k.st(8) + 1.0;
        const d = drops[0]; hover(d, lindaH, 0.35, -1.0, t, 0, 0.7); d.scale.setScalar(fixed ? Math.max(0.01, 1.6 - (t - k.st(8) - 1.0) * 5) : 1.6); d.userData.face(fixed ? 'shock' : 'smug');
        patch.visible = fixed; const pp = P(lindaH, 0.45, -1.0, 0.04); patch.position.copy(pp); patch.rotation.x = 0.78;
        S.look([lerp(-9.8, -10.6, f), tY(-14) + 4.4, 17.5], [-13.0, tY(-14) + 3.6, 5.0], 0.003);
      },
      (t, f) => {                                        // 9 Her roof's been working twenty-two years straight.
        stand(linda, -12.6, 8.6, -0.1, tY(-14)); linda.pose(S.moves.crossArms()); linda.face('smug');
        plaque.visible = true; const p = P(lindaH, 0.55, 0, 0.25); plaque.position.set(p.x, p.y + 0.5, p.z + 0.2); plaque.rotation.x = -0.55;
        S.look([lerp(-15.0, -14.2, f), tY(-14) + 4.2, lerp(19.5, 18.0, f)], [-13.6, tY(-14) + 4.0, 5.5], 0.003);
      },
      (t, f) => {                                        // 10 Never once called in sick.
        stand(linda, -12.6, 8.6, -0.1, tY(-14)); linda.pose(S.moves.cheer(t)); linda.face('happy');
        sick.visible = true; const p = P(lindaH, 0.55, 0, 0.25); sick.position.set(p.x, p.y + 0.5, p.z + 0.2); sick.rotation.x = -0.55;
        S.look([-14.2, tY(-14) + 4.2, 18.0], [-13.6, tY(-14) + 4.0, 5.5], 0.003);
      },
      (t, f, k) => {                                     // 11 Me? I'm Logan. I'm a roofer in Clark County.
        logan.place(28, tY(28), 8.4, 0); logan.pose({ ...S.moves.crossArms(), headY: 0.05 * Math.sin(t * 2) }); logan.face(t < k.st(11) + 0.55 ? 'neutral' : 'smug');
        S.look([28 + lerp(0.9, 0.35, ease(f)), tY(28) + 2.55, lerp(12.8, 11.4, ease(f))], [28, tY(28) + 2.35, 8.4], 0.006);
      },
      (t, f) => {                                        // 12 Monarc Home. Owner-operated. No salespeople.
        const x = lerp(16, 8, f); logan.place(x, 0.2, 12.4, -Math.PI / 2); logan.pose(S.moves.walk(t)); logan.face('determined');
        S.look([x - 4.6, 2.6, 15.6], [x, 2.3, 12.4], 0.004);
      },
      (t, f, k) => {                                     // 13 I'll come count your leaks for free.
        ladder.visible = true; ladder.position.set(14 + 3.4, tY(14), 5.4); ladder.rotation.set(-0.22, 0, 0);
        const u = ease(seg(t, k.st(13), k.st(13) + 1.0)); logan.place(17.4, tY(14) + lerp(0.2, 2.8, u), lerp(6.4, 5.7, u), Math.PI); logan.pose({ ...S.moves.walk(t, 1.4), armR: 2.6 + 0.3 * Math.sin(t * 14), armL: 2.6 - 0.3 * Math.sin(t * 14) }); logan.face('determined');
        clipS.visible = true; clipS.position.set(19.6, tY(14) + 5.6, 6.2);
        S.look([lerp(23.5, 22.5, f), tY(14) + lerp(3.6, 4.8, f), 13], [17.4, tY(14) + lerp(3.0, 4.6, f), 5.4], 0.004);
      },
      (t, f, k) => {                                     // 14 Huss huss huss — on the roof, a jump cut per breath
        const i = hussAt(t, k.st(14)), X = [-3.4, 0.4, 3.6][i], RF = [0.28, 0.55, 0.32][i];
        const p = P(ownerH, RF, X, 0.05); logan.place(p.x, p.y - 0.2, p.z, Math.PI * 0.92);
        flash.visible = true; logan.pose({ armR: 1.3 + 0.3 * Math.sin(t * 40), armL: 0.9, legL: 0.4, legR: -0.2, headX: -0.35 }); logan.face('determined');
        S.look([p.x + [-2.2, 2.0, -1.8][i], p.y + 3.4, p.z + 5.4], [p.x, p.y + 1.3, p.z], 0.005);
      },
      (t, f, k) => {                                     // 15 Free honest roof health report.
        const b = tY(-14); logan.place(-12.9, b, 7.3, -0.8); logan.pose({ armL: 1.4, armLout: 0.1, armR: 0.1 }); logan.face('smile');
        linda.place(-15.0, b, 7.0, 0.9); linda.pose({ armR: lerp(0.2, 1.2, seg(t, k.st(15) + 0.6, k.st(15) + 1.2)) }); linda.face('happy');
        const ru = seg(t, k.st(15) + 0.2, k.st(15) + 1.2); report.visible = true; report.position.set(lerp(-13.25, -13.95, ru), b + 2.0, 7.75); report.rotation.set(-0.15, 0.1, 0);
        S.look([-14 + lerp(0.6, 0.2, f), b + 2.9, lerp(12.4, 11.2, f)], [-14.05, b + 2.3, 7.1], 0.006);
      },
      (t, f) => {                                        // 16 Most roofs around here are on leak one.
        [[farH, -28], [lindaH, -14], [steveH, 0], [ownerH, 14], [mineH, 28]].forEach(([h, x], i) => { if (h === mineH) return; const d = drops[i]; d.scale.setScalar(2.2); hover(d, h, 0.7, 0, t, i, 2.4); numOn(nums[3 + (i % 3)], d); d.userData.face('smile'); });
        S.look([lerp(-10, 4, ease(f)), 13, 36], [lerp(-10, 4, ease(f)), 7.5, 2], 0.0012);
      },
      (t, f) => {                                        // 17 They just haven't told anybody yet.
        const d = drops[0]; hover(d, steveH, 0.4, 1.2, t, 0, 0.7); d.userData.face(t % 1.2 < 0.15 ? 'blink' : 'smug');
        shh.visible = true; shh.position.set(d.position.x + 0.9, d.position.y + 1.0, d.position.z + 0.2);
        S.look([d.position.x + lerp(1.6, 1.1, f), d.position.y + 0.9, d.position.z + lerp(4.2, 3.4, f)], [d.position.x + 0.3, d.position.y + 0.4, d.position.z], 0.006);
      },
      (t, f) => {                                        // 18 Yesterday I found a roof on leak zero.
        const p = P(mineH, 0.5, 1.5, 0.05); logan.place(p.x, p.y - 0.2, p.z, 0.2); logan.pose({ armR: 1.6, armRout: 0.1, armL: 0.3 }); logan.face('happy');
        zero.visible = true; zero.position.set(p.x + 0.2, p.y + 3.2 + 0.05 * Math.sin(t * 4), p.z + 0.4);
        S.look([p.x + lerp(-1.5, -0.6, f), p.y + 2.4, p.z + lerp(9, 7.5, f)], [p.x, p.y + 2.0, p.z], 0.004);
      },
      (t, f, k) => {                                     // 19 Perfect shape. I told the owner so.
        const b = tY(28); logan.place(29.2, b, 8.0, -0.7); logan.pose({ armR: 1.7 + 0.15 * Math.sin(t * 8), armRout: 0.1 }); logan.face('happy');
        owner.place(27.0, b, 7.8, 0.8); owner.pose({ ...S.moves.cheer(t) }); owner.face('happy');
        S.look([28 + lerp(0.5, 0.1, f), b + 3.2, lerp(15.0, 13.8, f)], [28.1, b + 2.5, 7.9], 0.005);
      },
      (t, f, k) => {                                     // 20 Then it asked me about early retirement.
        const b = tY(28); logan.place(28.8, b, 9.2, 0.25); logan.pose({ headX: -0.4, armL: 0.3, armR: 0.3 }); logan.face(t > k.st(20) + 0.4 ? 'shock' : 'neutral');
        bubble.visible = t > k.st(20) + 0.25; const p = P(mineH, 0.75, 0, 0.3); bubble.position.set(p.x - 0.4, p.y + 1.8 + 0.06 * Math.sin(t * 5), p.z + 1.0);
        S.look([lerp(31.6, 30.8, f), b + 4.4, lerp(19.0, 17.5, f)], [28.6, b + 5.2, 6], 0.0022);
      },
      (t, f) => {                                        // 21-22 under the end card
        const b = tY(28); logan.place(28.8, b, 9.2, 0); logan.pose(S.moves.crossArms()); logan.face('smug');
        bubble.visible = true; const p = P(mineH, 0.75, 0, 0.3); bubble.position.set(p.x - 0.4, p.y + 1.8, p.z + 1.0);
        S.look([30.8, b + 4.4, 17.5], [28.6, b + 5.2, 6], 0.0022);
      },
    ];
    const shotsC = shots.map((fn) => (t, f, k) => { fn(t, f, k); drops.forEach((d) => d.position.y > -10 && faceCam(S, d)); [...nums, ...leakTag, shh, zero, bubble, clipS].forEach((s) => s.visible && (s.rotation.y = Math.atan2(S.camera.position.x - s.position.x, S.camera.position.z - s.position.z))); });
    return timelineN(S, VO, cast, shotsC, reset);
  },
};
