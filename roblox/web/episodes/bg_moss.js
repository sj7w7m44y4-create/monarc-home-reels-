// In this town v2 — BATTLE GROUND: "Moss has to pay rent."
// Town look (new, not the golden street): rural acreage, wide low ranch houses, wood fences, red barn, gravel road, hay bales,
// flat silver overcast light, wet dark-green pasture. Voice + animation style locked (STYLES.md).
import { buildMacro, camPath, waterMat, rng } from '../kit.js';
import { THREE, timelineN, hussAt, roofPt, sign, critter, mossCoat, bill, faceCam, box, ball, seg, lerp, ease, clamp } from '../towns.js';
import { HUSS_OFF } from '../kit.js';

export default {
  duration: (window.VO ? window.VO.total : 45),
  async setup(S, VO) {
    const { scene } = S; const R = rng(11);
    S.addLook('overcast', { sky: ['#8e98a3', '#b9c0c7', '#d9dcdf'], hemi: [0xdfe5ec, 1.75], sun: [0xe6ebf0, 0.9, [-10, 50, 25]], fog: 0xbfc5cb, exp: 1.12, dark: 0.52 });
    S.addLook('drizzle', { sky: ['#6f7883', '#959da6', '#b8bec4'], hemi: [0xc8d0da, 1.4], sun: [0xd0d8e0, 0.5, [-10, 50, 25]], fog: 0x9aa2ab, exp: 1.05, dark: 0.58 });
    S.ground.material.color.set(0x5f8a48);
    scene.fog.near = 30; scene.fog.far = 120;

    // gravel road + driveways
    const road = box(600, 0.05, 6, 0xa99c86, { roughness: 1 }); road.position.set(0, 0.03, 16); scene.add(road);
    // ranch houses: wide and low (scaled from the house model)
    const ranch = (x, siding, roof, door) => { const h = S.house({ siding, roof, door }); h.scale.set(1.28, 0.8, 1.05); h.position.x = x; const d = box(3.2, 0.04, 10, 0xb3a68f, { roughness: 1 }); d.position.set(x + 3.2, 0.03, 10); scene.add(d); return h; };
    const dave = ranch(0, '#c9b48f', '#4a4a42', '#6b3b2a');
    const patty = ranch(-20, '#a9b8a0', '#55504a', '#3f5a6e');
    const jim = ranch(20, '#ece7dc', '#3f3a36', '#7a2f2f');
    const tenth = ranch(-40, '#8a9db0', '#2f3238', '#e8e2d4');
    const mine = ranch(40, '#5b5f66', '#24262b', '#1d1d22');
    // moss on every roof but Logan's (Jim's is buried)
    mossCoat(S, dave, 38, 3); mossCoat(S, patty, 30, 5); mossCoat(S, jim, 140, 7, 0x4f7f28); mossCoat(S, tenth, 4, 9);
    // wood fences along the road, red barn, hay bales, big firs + bare oaks
    for (let x = -60; x <= 60; x += 3.2) { if (Math.abs(((x + 60) % 20) - 13.2) < 2) continue; const f = S.prop('Fence'); f.position.set(x, 0, 12); scene.add(f); }
    const barn = new THREE.Group(); scene.add(barn); barn.position.set(-9, 0, -16);
    const bw = box(9, 6, 10, 0x9c2f24, { roughness: 0.9 }); bw.position.y = 3; barn.add(bw);
    const roofG = new THREE.CylinderGeometry(6.6, 6.6, 10.4, 4, 1); const br = new THREE.Mesh(roofG, new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.8 })); br.rotation.set(Math.PI / 2, 0, Math.PI / 4); br.scale.set(1, 1, 0.55); br.position.y = 6; barn.add(br);
    const bd = box(3.6, 4.2, 0.1, 0xf2efe6); bd.position.set(0, 2.1, 5.05); barn.add(bd);
    [[-28, -6], [28, -7], [8, -24], [-50, -10]].forEach(([x, z]) => { const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.4, 20), new THREE.MeshStandardMaterial({ color: 0xd8c27a, roughness: 1 })); hb.rotation.z = Math.PI / 2; hb.position.set(x, 0.9, z); hb.castShadow = true; scene.add(hb); });
    const fir = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const tr = box(0.5, 2, 0.5, 0x5a3e2a); tr.position.y = 1; g.add(tr); for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(2.4 - i * 0.5, 3, 10), new THREE.MeshStandardMaterial({ color: 0x2f5a3a, roughness: 1 })); c.position.y = 2.6 + i * 1.6; c.castShadow = true; g.add(c); } g.scale.setScalar(s); };
    [[-12, -6, 1.6], [12, -8, 1.9], [-30, -12, 2.1], [30, -14, 1.7], [52, -6, 2], [-58, -4, 1.8], [-4, -30, 2.4], [22, -30, 2.2]].forEach(([x, z, s]) => fir(x, z, s));
    const oak = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const tr = box(0.6, 3.4, 0.6, 0x4d3a2c); tr.position.y = 1.7; g.add(tr); [[0.9, 3.8, 0.3], [-0.8, 4.2, -0.2], [0.2, 4.8, 0]].forEach(([a, b, c]) => { const br2 = box(0.25, 2.2, 0.25, 0x4d3a2c); br2.position.set(a * 0.6, b, c); br2.rotation.z = -a * 0.6; g.add(br2); }); };
    oak(-10, 8); oak(10.5, 8.5); oak(30, 8);
    const mbox = S.prop('Mailbox'); mbox.position.set(4.6, 0, 13.2); scene.add(mbox);
    const tenthSign = sign(S, ['10TH AVE'], { w: 1.8, h: 0.5, bg: '#2e7d4f', fg: '#ffffff', border: '#ffffff', post: 2.6 }); tenthSign.position.set(-34.5, 2.9, 13.5);
    const forRent = [dave, patty, jim].map((h) => { const s = sign(S, ['FOR RENT', 'ask the moss'], { w: 1.6, h: 0.9, bg: '#ffffff', fg: '#c0392b', border: '#c0392b', post: 1.1 }); s.position.set(h.position.x - 3.2, 1.6, 9.2); s.rotation.y = 0.2; return s; });

    // the cast
    const logan = S.character({ shirt: '#1d1d22', pants: '#3d5078', hat: 'beanie', hatColor: '#1d1d22', hair: 'hair', hairColor: '#4a3020' });
    const daveC = S.character({ shirt: '#e3a33b', pants: '#4a5a3a', hat: 'cap', hatColor: '#2f5d8a', hairColor: '#7a5a3a' });
    const pattyC = S.character({ shirt: '#b04a7a', pants: '#3a4a6a', hair: 'hairlong', hairColor: '#c9a35a', scarf: '#f2d36b' });
    const jimC = S.character({ shirt: '#6a7f9a', pants: '#5a4a3a', hair: 'hair', hairColor: '#d8d8d8', hat: 'cap', hatColor: '#8a3a2a' });
    const cast = [logan, daveC, pattyC, jimC];
    // props in hands
    const cash = new THREE.Group(); for (let i = 0; i < 6; i++) { const b = bill(); b.rotation.set(Math.PI / 2, 0, (i - 2.5) * 0.25); b.position.set(0, 0.08 * i, 0); cash.add(b); } daveC.hold(cash, 'R', [0, -2.0, 0.35], [0, 0, 0]);
    const broom = new THREE.Group(); const bh = box(0.08, 3.2, 0.08, 0x9a7a4a); broom.add(bh); const bb = box(1.2, 0.25, 0.25, 0x333333); bb.position.y = -1.6; broom.add(bb); pattyC.hold(broom, 'R', [0, -2.0, 0.6], [1.0, 0, 0]);
    const flash = S.prop('Flashlight'); logan.hold(flash, 'R', [0, -2.0, 0.3], [-1.4, 0, 0]);
    const clip = sign(S, ['ROOF', 'HEALTH', 'REPORT'], { w: 0.8, h: 1.0, bg: '#ffffff', fg: '#1d1d22', border: '#1d1d22' }); logan.hold(clip, 'L', [0, -2.05, 0.45], [-1.2, 0, 0]);
    const umb = new THREE.Group(); const ush = box(0.06, 2.2, 0.06, 0x333333); ush.position.y = 1.1; umb.add(ush); const ucan = new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.6, 12), new THREE.MeshStandardMaterial({ color: 0x2f5d8a, roughness: 0.6 })); ucan.position.y = 2.3; umb.add(ucan); umb.traverse((m) => m.isMesh && (m.castShadow = true)); scene.add(umb);
    const chair = new THREE.Group(); scene.add(chair); const cs = box(1.1, 0.15, 1.0, 0x7a5232); cs.position.y = 0.9; chair.add(cs); const cb = box(1.1, 1.4, 0.12, 0x7a5232); cb.position.set(0, 1.6, -0.5); chair.add(cb); [[-0.45, -0.4], [0.45, -0.4], [-0.45, 0.4], [0.45, 0.4]].forEach(([x, z]) => { const l = box(0.1, 0.9, 0.1, 0x6a4428); l.position.set(x, 0.45, z); chair.add(l); });
    chair.position.set(20 - 3.2, 0.4, 5.4);
    const ladder = S.prop('Ladder'); scene.add(ladder);

    // moss critters
    const crit = Array.from({ length: 6 }, () => critter(S, { kind: 'moss', size: 0.7 }));
    const crBills = crit.map((c) => { const b = bill(); b.scale.setScalar(1.6); b.rotation.set(Math.PI / 2, 0, 0.2); b.position.set(0.85, 0.35, 0.5); c.add(b); return b; });
    const suitcases = crit.map((c) => { const s = box(0.5, 0.38, 0.2, 0x8a5a2a); s.position.set(0.62, -0.25, 0.2); c.add(s); return s; });
    const gutterPiece = box(8, 0.3, 0.3, 0xeeeeea, { roughness: 0.35 }); scene.add(gutterPiece);
    const courtSign = sign(S, ['WE WON'], { w: 1.2, h: 0.6, bg: '#ffffff', fg: '#2e7d4f', border: '#2e7d4f' }); scene.add(courtSign);
    const ballotBox = new THREE.Group(); scene.add(ballotBox); const bxb = box(1.0, 1.1, 0.8, 0x2f5d8a); bxb.position.y = 0.55; ballotBox.add(bxb); const bxs = box(0.5, 0.04, 0.06, 0x111111); bxs.position.set(0, 1.11, 0); ballotBox.add(bxs);
    const voteSign = sign(S, ['VOTE'], { w: 0.9, h: 0.4, bg: '#ffffff', fg: '#c0392b', border: '#c0392b' }); voteSign.position.set(0, 0.7, 0.41); ballotBox.add(voteSign);
    const ballot = box(0.4, 0.02, 0.55, 0xffffff); scene.add(ballot);
    const card = sign(S, ['MOSS & SONS', 'seeking new roof'], { w: 0.9, h: 0.5, bg: '#fffbe8', fg: '#2f5a1f', border: '#2f5a1f', radius: 10 }); scene.add(card);
    const vacancy = sign(S, ['VACANCY?'], { w: 2.0, h: 0.8, bg: '#ffffff', fg: '#2f5a1f', border: '#2f5a1f', post: 1.0 }); scene.add(vacancy);
    const report = sign(S, ['FREE HONEST', 'ROOF HEALTH', 'REPORT'], { w: 0.9, h: 0.75, bg: '#ffffff', fg: '#1d1d22', border: '#1d1d22', radius: 12 }); scene.add(report);
    const great = sign(S, ['GREAT SHAPE', '20 YRS LEFT'], { w: 1.6, h: 0.8, bg: '#ffffff', fg: '#2e7d4f', border: '#2e7d4f' }); scene.add(great);
    const fallBills = Array.from({ length: 24 }, () => { const b = bill(); scene.add(b); return b; });
    const rainG = new THREE.Group(); scene.add(rainG); const drops = [];
    const rainMat = new THREE.MeshBasicMaterial({ color: 0xc8d4e2, transparent: true, opacity: 0.5 });
    for (let i = 0; i < 700; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.45, 0.02), rainMat); d.userData = { x: -14 + R() * 28, z: -2 + R() * 22, o: R() * 12 }; rainG.add(d); drops.push(d); }
    const rain = (t, on) => { rainG.visible = on; if (on) drops.forEach((d) => { const u = d.userData; d.position.set(u.x, 20 - ((t * 18 + u.o * 2) % 20), u.z); }); };
    const drips = Array.from({ length: 12 }, () => { const d = ball(0.07, 0x9fd6ff); d.material = waterMat(); scene.add(d); return d; });

    // macro shingle set for the money + water close-ups
    const M = buildMacro(S, { color: 0x4a4a42 });
    const mCrit = [-3.6, 0, 3.6].map((x, i) => { const c = critter(S, { kind: 'moss', size: 0.9 }); M.slope.add(c); c.position.set(x, 0.75, -1.4 - (i % 2) * 1.2); return c; });
    const mTags = mCrit.map((c) => { const s = sign(S, ['$4'], { w: 0.9, h: 0.6, bg: '#ffffff', fg: '#2e7d4f', border: '#2e7d4f' }); M.slope.add(s); return s; });
    const mOoze = Array.from({ length: 26 }, (_, i) => { const d = ball(0.14, 0x5ab0ff); d.material = waterMat(); M.slope.add(d); d.userData = { x: -5 + (i % 13) * 0.8, o: i * 0.11 }; return d; });

    const camOpen = camPath([[0, [-8, 10, 34], [0, 5, 2]], [2.25, [0.8, 6.9, 14], [0, 5.6, 2.5]]]);
    const P = (h, f, x, lift) => roofPt(h, f, x, lift);

    const reset = (t) => {
      S.setLook('overcast'); rain(t, false); umb.visible = false; ladder.visible = false;
      crit.forEach((c, i) => { c.position.set(0, -50, 0); c.rotation.set(0, 0, 0); c.scale.setScalar(1); c.userData.face('smile'); crBills[i].visible = false; suitcases[i].visible = false; });
      report.visible = gutterPiece.visible = courtSign.visible = ballot.visible = card.visible = vacancy.visible = great.visible = false;
      fallBills.forEach((b) => (b.visible = false)); drips.forEach((d) => (d.visible = false));
      mTags.forEach((s) => (s.visible = false)); mOoze.forEach((d) => (d.visible = false)); mCrit.forEach((c) => c.userData.face('smug'));
      cash.visible = broom.visible = flash.visible = clip.visible = false;
      forRent.forEach((s) => (s.visible = true));
    };
    const onRoof = (c, h, f, x, t, ph = 0) => { const p = P(h, f, x, 0.32); c.position.set(p.x, p.y + c.userData.hop(t, 0.1, 8, ph), p.z); c.rotation.set(-0.35, 0, 0); };

    const shots = [
      (t, f) => {                                           // 0 In this town, moss has to pay rent.
        const [p, q] = camOpen(t); S.look(p, q, 0.0018);
        [[0.35, -3], [0.55, 0.5], [0.3, 3.2]].forEach(([rf, x], i) => { onRoof(crit[i], dave, rf, x, t, i); crBills[i].visible = true; crBills[i].rotation.z = 0.2 + 0.25 * Math.sin(t * 7 + i); });
      },
      (t, f) => {                                           // 1 The rate is four dollars a shingle.
        mCrit.forEach((c, i) => { c.position.y = 0.75 + Math.abs(Math.sin(t * 7 + i)) * 0.15; });
        mTags.forEach((s, i) => { s.visible = t > VO.lines[1].start + 0.15 * i; const c = mCrit[i]; s.position.set(c.position.x + 0.9, 1.4 + Math.sin(t * 5 + i) * 0.05, c.position.z + 0.5); s.rotation.x = -0.45; });
        S.look([200 + lerp(-1.3, 1.0, ease(f)), lerp(6.2, 5.8, f), lerp(6.8, 6.0, f)], [200, 3.6, -1.6], 0.004);
      },
      (t, f) => {                                           // 2 Most roofs here are basically landlords now.
        [[dave, 0.4, -2], [patty, 0.5, 1], [jim, 0.45, -1.5], [jim, 0.6, 2.5]].forEach(([h, rf, x], i) => { onRoof(crit[i], h, rf, x, t, i); crit[i].userData.face('smug'); });
        S.look([lerp(-21, 21, ease(f)), 7.0, 26], [lerp(-20, 20, ease(f)), 4.4, 2], 0.0014);
      },
      (t, f, k) => {                                        // 3 Dave collects twelve hundred a month.
        daveC.place(-0.4, 0, 8.6, 0.15); daveC.pose({ armR: 1.5 + 0.15 * Math.sin(t * 8), armRout: 0.15, armL: 0.2 }); daveC.face('happy'); cash.visible = true;
        fallBills.forEach((b, i) => { const u = ((t - k.st(3)) * 0.7 + i / 24) % 1; b.visible = true; b.position.set(-3 + (i % 8) * 0.8 + Math.sin(i * 3 + t * 2) * 0.3, 4.3 - u * 4.3, 6.2 + (i % 3) * 0.5); b.rotation.set(t * 3 + i, i, t * 2 + i * 0.3); });
        onRoof(crit[0], dave, 0.15, -1.5, t); crit[0].userData.face('smug');
        S.look([lerp(1.8, 1.2, f), 3.2, lerp(15.5, 13.8, f)], [-0.4, 2.6, 6.5], 0.005);
      },
      (t, f, k) => {                                        // 4 His roof hasn't been dry since 2019.
        S.setLook('drizzle'); rain(t, true);
        drips.forEach((d, i) => { const u = ((t * 1.3 + i * 0.37) % 1); d.visible = true; const p = P(dave, 0, -5 + i * 0.9, 0); d.position.set(p.x, p.y - 0.3 - u * 4.2, p.z + 0.35); });
        daveC.place(2.6, 0, 8.2, -0.3); daveC.pose({ armR: 1.2, armL: 0.1 }); daveC.face('smile'); umb.visible = true; umb.position.set(2.75, 0.1, 8.4);
        S.look([lerp(-5, -3.5, f), lerp(2.2, 2.8, f), 13.5], [0, 4.4, 3], 0.003);
      },
      (t, f, k) => {                                        // 5 Patty tried evicting her moss once.
        ladder.visible = true; ladder.position.set(-17.2, 0, 5.4); ladder.rotation.set(-0.22, 0, 0);
        pattyC.place(-17.2, 2.4, 5.6, Math.PI); pattyC.pose({ armR: 2.3 + 0.35 * Math.sin(t * 14), armL: 2.0, armRout: 0.2 }); pattyC.face('determined'); broom.visible = true;
        onRoof(crit[0], patty, 0.18 + 0.05 * Math.sin(t * 14), 2.6, t); crit[0].userData.face(t > k.st(5) + 0.7 ? 'shock' : 'neutral');
        onRoof(crit[1], patty, 0.3, 4.2, t, 1); crit[1].userData.face('shock');
        S.look([-12.6 + lerp(0.5, 0, f), 6.0, 14.5], [-17.0, 4.6, 4.6], 0.004);
      },
      (t, f, k) => {                                        // 6 It sued. It won. It kept the gutters.
        pattyC.place(-17.6, 0, 10.6, 0.3); pattyC.pose({ ...S.moves.shrug(), armL: 0.1, armR: 0.1 }); pattyC.face(t > k.st(6) + 1.2 ? 'cry' : 'shock');
        const u = seg(t, k.st(6) + 1.4, k.st(6) + 2.6);
        gutterPiece.visible = true; gutterPiece.position.set(-19 + lerp(0, 5, u), lerp(4.6, 2.3, Math.min(1, u * 2)), lerp(5.6, 9.0, u)); gutterPiece.rotation.y = 0.15 * u;
        [-3, 0, 3].forEach((x, i) => { const c = crit[i + 2]; c.position.set(gutterPiece.position.x + x, gutterPiece.position.y - 0.95 + c.userData.hop(t, 0.12, 12, i), gutterPiece.position.z); c.rotation.set(0, -0.5 * u, 0); c.userData.face('happy'); });
        courtSign.visible = t > k.st(6) + 0.55; courtSign.position.set(crit[2].position.x - 0.4, crit[2].position.y + 1.2, crit[2].position.z + 0.2);
        S.look([-15.5 + lerp(0, 1.5, f), 4.4, 23.5], [-16.5 + lerp(0, 2, f), 2.6, 8], 0.0025);
      },
      (t, f) => {                                           // 7 Old Jim never charged rent at all.
        jimC.place(16.8, 0.65, 5.5, 0); jimC.pose({ ...S.moves.sit(), armL: 0.9, armR: 0.9, headY: 0.06 * Math.sin(t * 1.5) }); jimC.root.rotation.x = 0.06 * Math.sin(t * 2.2); jimC.face('smile');
        [[0.5, -3], [0.7, 0], [0.4, 3]].forEach(([rf, x], i) => { onRoof(crit[i], jim, rf, x, t, i); crit[i].userData.face('happy'); });
        S.look([lerp(23, 21.5, f), 4.6, lerp(18, 15.5, f)], [18.5, 3.8, 3.5], 0.0028);
      },
      (t, f, k) => {                                        // 8 Now his moss votes in county elections.
        forRent.forEach((s) => (s.visible = false));
        ballotBox.position.set(5.9, 0, 13.0);
        const c = crit[0]; const u = seg(t, k.st(8) + 0.3, k.st(8) + 1.2);
        c.position.set(lerp(7.6, 6.7, u), 0.55 + c.userData.hop(t, 0.25, 10), 13.1); c.rotation.set(0, -0.5, 0); c.userData.face('determined');
        ballot.visible = u < 1; const v = seg(t, k.st(8) + 1.0, k.st(8) + 1.4); ballot.position.set(lerp(c.position.x - 0.3, 5.9, v), lerp(c.position.y + 0.6, 1.2, v), 13.0); ballot.rotation.set(lerp(0.3, Math.PI / 2, v), 0, 0);
        S.look([lerp(9.6, 9.0, f), 2.6, 19.0], [6.4, 1.0, 13], 0.005);
      },
      (t, f, k) => {                                        // 9 Me? I'm Logan. The roofer in Clark County.
        forRent.forEach((s) => (s.visible = false));
        logan.place(40, 0, 8.4, 0); logan.pose({ ...S.moves.crossArms(), headY: 0.05 * Math.sin(t * 2) }); logan.face(t < k.st(9) + 0.55 ? 'neutral' : 'smug');
        S.look([40 + lerp(0.9, 0.35, ease(f)), 2.55, lerp(12.8, 11.4, ease(f))], [40, 2.35, 8.4], 0.006);
      },
      (t, f) => {                                           // 10 Monarc Home. Owner-operated. No salespeople.
        const z = lerp(4, 13.5, f); logan.place(-1 + 2.2, 0, z + 2, 0); logan.pose(S.moves.walk(t)); logan.face('determined');
        S.look([1.2 + 0.6, 2.4, z + 2 + 5.2], [1.2, 2.2, z + 2], 0.004);
      },
      (t, f, k) => {                                        // 11 Moss holds water against your shingles.
        mCrit.forEach((c) => { c.position.y = 0.75; c.userData.face('smug'); });
        mOoze.forEach((d) => { const u = ((t * 0.55 + d.userData.o) % 1); d.visible = t > k.st(11) + 0.2; d.position.set(d.userData.x + Math.sin(d.userData.o * 9) * 0.2, 0.16, lerp(-2.2, 0.9, u)); d.scale.set(1, 0.6, 1.3); });
        S.look([200 + lerp(1.2, -0.6, ease(f)), lerp(6.0, 5.6, f), lerp(6.2, 5.4, f)], [200, 3.4, -1.0], 0.0045);
      },
      (t, f, k) => {                                        // 12 So I check your roof top to bottom. Free.
        forRent.forEach((s) => (s.visible = false));
        ladder.visible = true; ladder.position.set(3.4, 0, 5.4); ladder.rotation.set(-0.22, 0, 0);
        const u = ease(seg(t, k.st(12), k.st(12) + 1.6)); logan.place(3.4, lerp(0.2, 2.6, u), lerp(6.4, 5.7, u), Math.PI); logan.pose({ ...S.moves.walk(t, 1.4), armR: 2.6 + 0.3 * Math.sin(t * 14), armL: 2.6 - 0.3 * Math.sin(t * 14) }); logan.face('determined');
        S.look([lerp(9.5, 8.5, f), lerp(3.4, 4.6, f), 12], [3.4, lerp(2.8, 4.4, f), 5.4], 0.004);
      },
      (t, f, k) => {                                        // 13 Huss huss huss — on the roof, a jump cut per breath
        const i = hussAt(t, k.st(13)), X = [-3.4, 0.4, 3.6][i], RF = [0.28, 0.55, 0.32][i];
        const p = P(dave, RF, X, 0.05); logan.place(p.x, p.y - 0.2, p.z, Math.PI * 0.92); logan.root.rotation.x = 0.0;
        flash.visible = true; logan.pose({ armR: 1.3 + 0.3 * Math.sin(t * 40), armL: 0.9, legL: 0.4, legR: -0.2, headX: -0.35 }); logan.face('determined');
        S.look([p.x + [-2.2, 2.0, -1.8][i], p.y + 3.4, p.z + 5.4], [p.x, p.y + 1.3, p.z], 0.005);
      },
      (t, f, k) => {                                        // 14 It's called a free honest roof health report.
        forRent.forEach((s) => (s.visible = false));
        logan.place(1.1, 0, 7.3, -0.8); logan.pose({ armL: 1.4, armLout: 0.1, armR: 0.1 }); logan.face('smile');
        const ru = seg(t, k.st(14) + 0.2, k.st(14) + 1.2); report.visible = true; report.position.set(lerp(0.75, 0.05, ru), 2.0, 7.75); report.rotation.set(-0.15, 0.1, 0);
        daveC.place(-1.0, 0, 7.0, 0.9); daveC.pose({ armR: lerp(0.2, 1.2, seg(t, k.st(14) + 0.6, k.st(14) + 1.2)) }); daveC.face('happy');
        S.look([lerp(0.6, 0.2, f), 2.9, lerp(12.4, 11.2, f)], [0.05, 2.3, 7.1], 0.006);
      },
      (t, f) => {                                           // 15 Last week I checked a roof off 10th Avenue.
        const p = P(tenth, 0.5, 1.5, 0.05); logan.place(p.x, p.y - 0.2, p.z, 0.2); logan.pose(S.moves.idle(t)); logan.face('neutral'); clip.visible = true;
        onRoof(crit[0], tenth, 0.12, -3.8, t); crit[0].userData.face('neutral');
        S.look([lerp(-33, -35, f), 5.8, 24], [-39, 4.6, 3], 0.0018);
      },
      (t, f, k) => {                                        // 16 Great shape. Twenty good years left.
        const p = P(tenth, 0.5, 1.5, 0.05); logan.place(p.x, p.y - 0.2, p.z, 0.25); logan.pose({ armR: 1.7 + 0.2 * Math.sin(t * 8), armRout: 0.1, armL: 1.0 }); logan.face('happy'); clip.visible = true;
        great.visible = true; great.position.set(p.x + 0.7, p.y + 3.0 + 0.06 * Math.sin(t * 4), p.z + 0.4);
        S.look([p.x + lerp(1.8, 1.2, f), p.y + 2.2, p.z + lerp(6.4, 5.4, f)], [p.x + 0.6, p.y + 1.8, p.z], 0.005);
      },
      (t, f, k) => {                                        // 17 Then the moss handed me its business card.
        const p = P(tenth, 0.5, 1.5, 0.05); logan.place(p.x, p.y - 0.2, p.z, 0.0); logan.pose({ armL: 0.3, armR: 0.3, headX: 0.25 }); logan.face(t > k.st(17) + 0.5 ? 'shock' : 'neutral');
        const c = crit[0]; const cp = P(tenth, 0.32, 2.6, 0.32); c.position.set(cp.x, cp.y + c.userData.hop(t, 0.06, 6), cp.z); c.rotation.set(-0.2, -0.5, 0); c.userData.face('smile');
        card.visible = true; const u = seg(t, k.st(17) + 0.2, k.st(17) + 0.7); card.position.set(cp.x - 0.3, cp.y + lerp(0.4, 1.1, u), cp.z + 0.6); card.rotation.set(-0.2, 0.3, 0.1);
        S.look([cp.x + 1.6, cp.y + 1.5, cp.z + 3.6], [cp.x - 0.4, cp.y + 1.1, cp.z - 0.2], 0.006);
      },
      (t, f, k) => {                                        // 18 It asked if my roof had any vacancies.
        forRent.forEach((s) => (s.visible = false));
        logan.place(40.5, 0, 8.6, 0.3); logan.pose({ armL: 0.4, armR: 0.4, armLout: 0.4, armRout: 0.4 }); logan.face('shock');
        crit.forEach((c, i) => { c.position.set(35.5 + i * 1.25, 0.55 + c.userData.hop(t, 0.2, 9, i * 0.7), 13.2); c.rotation.set(0, 0.25, 0); suitcases[i].visible = true; c.userData.face(i % 2 ? 'happy' : 'smile'); });
        vacancy.visible = true; vacancy.position.set(37.2, 1.9, 14.6); vacancy.rotation.y = 0.3;
        S.look([lerp(47, 45.5, f), 4.2, lerp(25, 23, f)], [39, 2.0, 11], 0.0025);
      },
      (t, f) => {                                           // 19-20 end card covers: Logan at home, moss waiting at the curb
        forRent.forEach((s) => (s.visible = false));
        logan.place(40.5, 0, 8.6, 0); logan.pose({ ...S.moves.crossArms() }); logan.face('smug');
        crit.forEach((c, i) => { c.position.set(35.5 + i * 1.25, 0.55 + c.userData.hop(t, 0.2, 9, i), 13.2); suitcases[i].visible = true; });
        S.look([45.5, 4.2, 23], [39, 2.0, 11], 0.0025);
      },
    ];
    const shotsC = shots.map((fn, i) => (t, f, k) => { fn(t, f, k); if (i !== 1 && i !== 11) crit.forEach((c) => c.position.y > -10 && faceCam(S, c)); });
    return timelineN(S, VO, cast, shotsC, reset);
  },
};
