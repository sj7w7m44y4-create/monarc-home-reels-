
  // ---------------------------------------------------------------- Monarc pieces
  // The Monarc logo, drawn in code: white script "Monarc" between two swashes, HOME IMPROVEMENT under it, on black.
  function logoMat(sub = true) {
    const tex = K.canvasTex(1200, 400, (ctx, W, H) => {
      ctx.fillStyle = '#101114'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round';
      const y = sub ? 205 : 240;
      ctx.save(); ctx.translate(W / 2, y); ctx.rotate(-0.05); ctx.font = SCRIPT.replace('160px', '230px'); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText('Monarc', 0, 0); ctx.restore();
      ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(500, y - 112); ctx.quadraticCurveTo(800, y - 132, 1010, y - 150); ctx.stroke();
      ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(190, y + 62); ctx.quadraticCurveTo(600, y + 18, 1010, y + 22); ctx.stroke();
      if (sub) { ctx.font = '600 58px "Fredoka"'; ctx.letterSpacing = '9px'; ctx.textAlign = 'center'; ctx.fillText('HOME IMPROVEMENT', W / 2, 345); }
    });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 });
  }
  // The owner's pickup: cab in front, an open bed behind, a ladder rack, MONARC on the doors. x is forward.
  function pickup(parent, color) {
    const g = new THREE.Group(), body = new THREE.Group(); parent.add(g); g.add(body);
    put(body, prism([[-0.95, 0.2], [0.95, 0.2], [0.97, 0.5], [0.72, 0.58], [0.48, 0.98], [-0.06, 0.98], [-0.1, 0.62], [-0.95, 0.62]], [0.08, 0.1, 0.1, 0.05, 0.12, 0.08, 0.04, 0.08], 0.86, 0.06), new THREE.MeshStandardMaterial({ color, roughness: 0.42 }));
    const glass = paint('#5d7890', 0.35), n = new THREE.Vector3(0.4, 0.24, 0).normalize();
    const ws = decal(body, 0.62, 0.34, 0.07, glass, [0.6 + n.x * 0.012, 0.78 + n.y * 0.012, 0]); ws.lookAt(ws.position.clone().add(n));
    decal(body, 0.62, 0.22, 0.05, glass, [-0.115, 0.8, 0], [0, -Math.PI / 2, 0]);
    decal(body, 0.8, 0.72, 0.05, '#0c0d10', [-0.52, 0.626, 0], [-Math.PI / 2, 0, 0]);      // rear cab window
    const doorLogo = logoMat(true);
    for (const s of [1, -1]) {
      const rot = [0, s > 0 ? 0 : Math.PI, 0];
      decal(body, 0.36, 0.26, 0.05, glass, [0.22, 0.79, s * 0.432], rot);
      decal(body, 1.7, 0.05, 0.02, TRIM, [0, 0.3, s * 0.432], rot);
      decal(body, 0.66, 0.22, 0.02, doorLogo, [0.18, 0.47, s * 0.434], rot);
    }
    box(body, 0.09, 0.1, 0.82, TRIM, [0.95, 0.27, 0], 0.03); box(body, 0.09, 0.1, 0.82, TRIM, [-0.94, 0.25, 0], 0.03);
    for (const x of [-0.88, -0.14]) { for (const s of [1, -1]) box(body, 0.05, 0.5, 0.05, TRIM, [x, 0.86, s * 0.38], 0.015); box(body, 0.06, 0.05, 0.82, TRIM, [x, 1.1, 0], 0.015); }
    const lamps = lampPaint('#fff3d6', '#fff0c8'); for (const s of [1, -1]) put(body, new THREE.CylinderGeometry(0.065, 0.065, 0.04, 16), lamps, [0.965, 0.42, s * 0.28], [0, 0, Math.PI / 2]);
    const wheels = [];
    for (const [x, z] of [[0.58, 0.37], [0.58, -0.37], [-0.58, 0.37], [-0.58, -0.37]]) {
      const w = new THREE.Group(); w.position.set(x, 0.2, z); g.add(w); wheels.push(w);
      put(w, new THREE.CylinderGeometry(0.2, 0.2, 0.17, 24), PAL.dark, [0, 0, 0], [Math.PI / 2, 0, 0]);
      put(w, new THREE.CylinderGeometry(0.1, 0.1, 0.19, 16), PAL.cream, [0, 0, 0], [Math.PI / 2, 0, 0]);
      put(w, new THREE.CylinderGeometry(0.028, 0.028, 0.2, 8), PAL.dark, [0.055, 0, 0], [Math.PI / 2, 0, 0]);
    }
    return { g, body, wheels, lamps };
  }
  // An aluminium ladder: length along +y from its feet, width along x.
  function ladder(parent, L) {
    const g = new THREE.Group(); parent.add(g);
    for (const s of [1, -1]) box(g, 0.05, L, 0.05, paint(PAL.alu, 0.45), [s * 0.17, L / 2, 0], 0.018);
    for (let y = 0.2; y < L - 0.05; y += 0.24) put(g, new THREE.CylinderGeometry(0.018, 0.018, 0.34, 8), paint(PAL.alu, 0.45), [0, y, 0], [0, 0, Math.PI / 2]);
    return g;
  }
  // a hop between two 3D points, with a squash on landing: [x, y, z, squash]
  const hop3 = (t, t0, len, A, B, h) => { const u = K.clamp((t - t0) / len), e = K.ease.inOut(u), land = t - t0 - len; return [K.lerp(A[0], B[0], e), K.lerp(A[1], B[1], e) + h * Math.sin(Math.PI * u), K.lerp(A[2], B[2], e), land > 0 ? Math.exp(-land * 14) * Math.sin(land * 30) * 0.12 : 0]; };

  // the vertical ad's text: a big hook, a standing offer banner, large captions and an end card that points at the form button
  function adOverlay(ctx, t, W, H) {
    const fade = (w) => K.seg(t, w[0], w[0] + 0.25, K.ease.out) * (1 - K.seg(t, w[1] - 0.25, w[1]));
    const pill = (x, y, w, h, r, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // hook, on screen from the first frame
    let a = t < 0.05 ? 1 : 1 - K.seg(t, AD.hook.t[1] - 0.25, AD.hook.t[1]);
    if (a > 0) {
      ctx.globalAlpha = a; const pop = 1 + 0.04 * (1 - K.seg(t, 0, 0.35, K.ease.out));
      ctx.save(); ctx.translate(W / 2, 470); ctx.scale(pop, pop);
      ctx.font = '600 96px "Fredoka"'; const mw = Math.max(...AD.hook.lines.map((l) => ctx.measureText(l).width));
      pill(-mw / 2 - 48, -170, mw + 96, 3 * 108 + 104, 40, 'rgba(22,26,34,0.86)');
      ctx.fillStyle = '#ffffff'; AD.hook.lines.forEach((l, i) => ctx.fillText(l, 0, -112 + i * 108));
      ctx.font = '600 48px "Fredoka"'; ctx.fillStyle = PAL.accent; ctx.fillText(AD.hook.sub, 0, -112 + 3 * 108 - 8);
      ctx.restore(); ctx.globalAlpha = 1;
    }
    // offer line: sits in clear sky above the scene, no box over the animation
    a = fade(AD.banner.t);
    if (a > 0) {
      ctx.globalAlpha = a; const y = 352 - (1 - K.seg(t, AD.banner.t[0], AD.banner.t[0] + 0.3, K.ease.out)) * 16;
      ctx.font = '600 50px "Fredoka"'; ctx.shadowColor = 'rgba(20,28,40,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#ffffff'; ctx.fillText(AD.banner.text, W / 2, y);
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }
    // captions: outlined text, no box, low in the frame so the scene shows through
    for (const c of AD.captions) {
      a = fade(c.t); if (a <= 0) continue;
      ctx.globalAlpha = a; ctx.font = '600 60px "Fredoka"'; ctx.lineJoin = 'round';
      const y0 = 1420 - c.lines.length * 72 + (1 - K.seg(t, c.t[0], c.t[0] + 0.3, K.ease.out)) * 14;
      c.lines.forEach((l, i) => { const y = y0 + 72 * (i + 0.5); ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(20,24,32,0.9)'; ctx.strokeText(l, W / 2, y); ctx.fillStyle = '#ffffff'; ctx.fillText(l, W / 2, y); });
      ctx.globalAlpha = 1;
    }
    // end card
    a = fade(AD.end.t);
    if (a > 0) {
      const e = AD.end, y = 1120 + (1 - K.seg(t, e.t[0], e.t[0] + 0.35, K.ease.outBack)) * 40;
      ctx.globalAlpha = a; pill(70, y, W - 140, 320, 40, 'rgba(18,20,26,0.92)');
      ctx.font = '600 78px "Fredoka"'; ctx.fillStyle = '#ffffff'; ctx.fillText(e.title, W / 2, y + 70);
      ctx.font = '600 50px "Fredoka"'; ctx.fillStyle = PAL.accent; ctx.fillText(e.l2, W / 2, y + 145);
      ctx.font = '500 44px "Fredoka"'; ctx.fillStyle = '#ffffff'; ctx.fillText(e.l3, W / 2, y + 210);
      ctx.font = '500 32px "Fredoka"'; ctx.fillStyle = '#aab3bd'; ctx.fillText(e.l4, W / 2, y + 272);
      ctx.globalAlpha = 1;
    }
  }

  registerStyle(window.MONARC_STYLE = {
    id: 'monarc-tiny-diorama',
    name: 'Tiny Diorama',
    family: 'Spaces and journeys',
    topic: 'How a free honest roof health report from Monarc works',
    duration: DURATION,
    fonts: [FONT, SCRIPT, '600 58px "Fredoka"', '500 44px "Fredoka"'],
    render: { samples: 72, shutter: 0.5, tone: 'neutral', exposure: 1.0, bloom: 0.3, bloomThreshold: 1.05, vignette: 0.2, grain: 0.01, saturation: 1.08, contrast: 1.03, fov: 20, near: 1, far: 300, background: PAL.backdrop },

    build(S) {
      const { scene, camera } = S;

      // ---- light and backdrop: overcast at the start, the sun breaks through once the roof is checked
      K.env(S, { top: '#c4dcf2', horizon: '#f2e8da', bottom: '#9db39a', intensity: 0.4 });
      const sun = K.sun(S, { pos: [-9, 13, 9], color: '#ffe3c0', power: 3.3, size: 12, soft: 1.3, mapSize: 4096, far: 70 });
      const sky = K.skyLight(S, { color: '#bcd3ff', power: 0.95, size: 11, center: [0, 0, 0], mapSize: 2048 });
      const paper = new THREE.MeshBasicMaterial({ color: PAL.backdrop }); put(scene, new THREE.PlaneGeometry(300, 300), paper, [0, FLOOR, 0], [-Math.PI / 2, 0, 0], false);
      const shade = put(scene, new THREE.PlaneGeometry(TILE.w + 8, TILE.d + 8), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: K.canvasTex(512, 512, (ctx, W) => {
        const sx = W / (TILE.w + 8), sz = W / (TILE.d + 8); ctx.filter = 'blur(26px)'; ctx.fillStyle = 'rgba(38,62,92,0.55)';
        ctx.beginPath(); ctx.roundRect(4 * sx, 4 * sz, TILE.w * sx, TILE.d * sz, 50); ctx.fill();
      }) }), [1.6, FLOOR + 0.02, -1.0], [-Math.PI / 2, 0, 0], false);

      // ---- the tile and its road
      const world = new THREE.Group(); scene.add(world);
      const land = tile(world, TILE);
      const roadTex = K.canvasTex(256, 128, (ctx, W, H) => { ctx.fillStyle = PAL.road; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#f3ead8'; ctx.fillRect(40, H / 2 - 5, 120, 10); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(0, 12, W, 5); ctx.fillRect(0, H - 17, W, 5); }, { repeat: [1, 1] });
      roadTex.wrapS = THREE.RepeatWrapping;
      const road = ribbon(land, ROAD, { width: 1.14, texture: roadTex, period: 0.8 });
      const distAtX = (x, from, to) => { let a = from, b = to; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (road.getPointAt(m / road.len).x < x) a = m; else b = m; } return a; };
      const S0 = distAtX(VAN_START_X, 0, 3), S1 = distAtX(VAN_STOP_X, road.len - 4.5, road.len);

      // ---- stop 1: the Monarc shop. A plain shed with a saw-tooth roof, a roller door and the name on the front.
      const shop = new THREE.Group(); shop.position.set(SHOP.x, 0, SHOP.z); land.add(shop);
      put(shop, loft(ring(SHOP.w + 0.24, SHOP.d + 0.24, 0.16), [...lip(0.05, 0.12), [0, 0, Math.PI / 2]]), PAL.slate);
      box(shop, SHOP.w, SHOP.h, SHOP.d, PAL.cream, [0, SHOP.h / 2 + 0.08, 0], 0.09);
      const shopGlass = lampPaint(PAL.glass, '#ffe2a8');
      for (let i = -1; i <= 1; i++) {
        put(shop, prism([[-0.52, 0], [0.52, 0], [0.52, 0.56]], [0.05, 0.07, 0.08], SHOP.d + 0.12, 0.05), PAL.dark, [i * 1.0, SHOP.h + 0.06, 0]);
        decal(shop, SHOP.d - 0.5, 0.26, 0.05, shopGlass, [i * 1.0 + 0.525, SHOP.h + 0.34, 0], [0, Math.PI / 2, 0]);
      }
      const fx = SHOP.w / 2, dz = DOOR_Z - SHOP.z;
      box(shop, 0.12, 1.3, 1.72, PAL.dark, [fx, 0.73, dz], 0.05);
      decal(shop, 1.44, 1.1, 0.04, PAL.dark, [fx + 0.062, 0.67, dz], [0, Math.PI / 2, 0]);
      const slats = K.canvasTex(64, 64, (ctx) => { ctx.fillStyle = '#e9dcc4'; ctx.fillRect(0, 0, 64, 64); ctx.fillStyle = 'rgba(90,70,50,0.35)'; ctx.fillRect(0, 0, 64, 9); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(0, 9, 64, 6); }, { repeat: [1, 7] });
      const rollGeo = new THREE.PlaneGeometry(1.44, 1.1); rollGeo.translate(0, -0.55, 0);
      const roll = put(shop, rollGeo, new THREE.MeshStandardMaterial({ map: slats, roughness: 0.7 }), [fx + 0.068, 1.22, dz], [0, Math.PI / 2, 0], false);
      box(shop, 0.2, 0.2, 1.76, PAL.dark, [fx + 0.03, 1.32, dz], 0.06);
      const zf = SHOP.d / 2;
      const shopWin = [windowPane(shop, 0.5, 0.42, [-0.95, 0.98, zf + 0.01], 0, PAL.dark)];
      box(shop, 1.62, 0.6, 0.06, '#101114', [0.42, 0.98, zf + 0.03], 0.04);       // the name board: the Monarc logo
      decal(shop, 1.56, 0.52, 0.03, logoMat(true), [0.42, 0.98, zf + 0.062]);
      // shingle bundles stacked by the wall, and the old chimney stack
      const bundleGeo = K.roundedBox(0.62, 0.14, 0.34, 0.03, 3);
      [[-4.55, 0.07, 0.05, 0.2], [-4.6, 0.21, 0.08, 0.1], [-4.58, 0.35, 0.04, 0.25], [-3.8, 0.07, 0.15, -0.3]].forEach(([x, y, z, r]) => put(land, bundleGeo, PAL.shingle, [x, y, z], [0, r, 0]));
      put(shop, new THREE.CylinderGeometry(0.13, 0.15, 0.8, 16), PAL.slate, [-1.25, SHOP.h + 0.6, 1.05]); put(shop, new THREE.CylinderGeometry(0.17, 0.17, 0.07, 16), PAL.cream, [-1.25, SHOP.h + 1.0, 1.05]);
      const STACK = [SHOP.x - 1.25, SHOP.h + 1.08, SHOP.z + 1.05];

      // ---- stops 2 and 3: the house, with a worn patch on its front slope
      const home = new THREE.Group(); home.position.set(HOME.x, 0, HOME.z); land.add(home);
      put(home, loft(ring(HOME.w + 0.22, HOME.d + 0.22, 0.16), [...lip(0.05, 0.1), [0, 0, Math.PI / 2]]), PAL.stone[1]);
      box(home, HOME.w, HOME.h, HOME.d, PAL.cream, [0, HOME.h / 2 + 0.06, 0], 0.09);
      const RISE = 1.0, RUN = (HOME.d + 0.5) / 2, EAVE = HOME.h - 0.02, SL = Math.atan2(RISE, RUN), SLEN = Math.hypot(RISE, RUN), RLEN = HOME.w + 0.34;
      put(home, gable(HOME.d + 0.5, RISE, RLEN), PAL.shingle, [0, EAVE, 0], [0, Math.PI / 2, 0]);
      // a point on the front slope, in house coordinates: x along the ridge, s = distance up from the eave
      const slope = (x, s, lift = 0) => [x, EAVE + s * Math.sin(SL) + lift * Math.cos(SL), RUN - s * Math.cos(SL) + lift * Math.sin(SL)];
      for (let s = 0.2; s < SLEN - 0.1; s += 0.2) { const p = slope(0, s, 0.03); box(home, RLEN - 0.12, 0.02, 0.05, PAL.dark, p, 0.008, [SL, 0, 0]); }   // shingle courses
      const PATCH = { x: 0.42, s: 0.82 }, onRoof = (x, s, lift) => slope(x, s, lift);
      decal(home, 0.56, 0.34, 0.06, paint(PAL.worn, 0.95), onRoof(PATCH.x, PATCH.s, 0.045), [-(Math.PI / 2 - SL), 0, 0]);
      const lifted = box(home, 0.2, 0.02, 0.15, PAL.shingle, onRoof(PATCH.x + 0.12, PATCH.s + 0.04, 0.07), 0.006, [SL - 0.35, 0.25, 0]);
      const flag = new THREE.Group(); { const p = onRoof(PATCH.x - 0.12, PATCH.s, 0.04); flag.position.set(p[0], p[1], p[2]); home.add(flag); }
      put(flag, new THREE.CylinderGeometry(0.012, 0.012, 0.42, 8), PAL.dark, [0, 0.21, 0]);
      put(flag, prism([[0, 0], [0.2, 0.07], [0, 0.14]], 0.01, 0.02, 0.006), PAL.accent, [0.005, 0.27, 0]);
      box(home, 0.3, 0.75, 0.3, PAL.cream, [0.82, HOME.h + 0.45, -0.25], 0.05); box(home, 0.38, 0.09, 0.38, PAL.slate, [0.82, HOME.h + 0.85, -0.25], 0.03);
      const CHIM = [HOME.x + 0.82, HOME.h + 0.93, HOME.z - 0.25];
      const hz = HOME.d / 2, homeWin = [windowPane(home, 0.4, 0.42, [-0.62, 0.8, hz + 0.01], 0, PAL.slate), windowPane(home, 0.4, 0.42, [0.62, 0.8, hz + 0.01], 0, PAL.slate)];
      box(home, 0.7, 1.0, 0.08, PAL.slate, [0, 0.55, hz + 0.01], 0.04);
      decal(home, 0.54, 0.88, 0.04, PAL.dark, [0, 0.52, hz + 0.052]);
      box(home, 0.54, 0.88, 0.05, PAL.mustard, [0, 0.52, hz + 0.085], 0.025); put(home, new THREE.SphereGeometry(0.035, 10, 8), PAL.cream, [0.18, 0.5, hz + 0.12]);
      box(land, 1.05, 0.07, 0.55, PAL.stone[1], [MAT[0] - 0.07, 0.035, MAT[1] - 0.05], 0.03); box(land, 0.84, 0.03, 0.36, PAL.slate, [MAT[0] - 0.08, 0.08, MAT[1]], 0.012);
      const lamp = new THREE.Group(); lamp.position.set(6.0, 0, 1.95); land.add(lamp);
      put(lamp, new THREE.CylinderGeometry(0.04, 0.055, 1.25, 10), PAL.slate, [0, 0.625, 0]); put(lamp, new THREE.CylinderGeometry(0.1, 0.07, 0.07, 12), PAL.slate, [0, 1.27, 0]);
      const bulb = lampPaint('#fff4dd', PAL.lampGlow); put(lamp, new THREE.SphereGeometry(0.13, 16, 12), bulb, [0, 1.42, 0]);
      const lampLight = new THREE.PointLight(PAL.lampGlow, 0, 5, 2); lampLight.position.set(6.0, 1.42, 1.95); land.add(lampLight);
      // the homeowner, under an umbrella until the sun comes out
      const resident = peg(land, PAL.slate, 'hair');
      const umb = new THREE.Group(); resident.add(umb);
      put(umb, new THREE.CylinderGeometry(0.012, 0.012, 0.75, 8), PAL.dark, [0.16, 0.55, 0]);
      const canopy = new THREE.Group(); canopy.position.set(0.16, 0.93, 0); umb.add(canopy);
      put(canopy, new THREE.ConeGeometry(0.42, 0.2, 24, 1, true), paint(PAL.umbrella, 0.8), [0, 0, 0]).material.side = THREE.DoubleSide;

      // ---- the land in between: a hill, trees, bushes, a pond (as on the reference tile)
      const hill = put(land, new THREE.SphereGeometry(1, 40, 20), land.userData.grass, [2.2, -0.75, -3.05]); hill.scale.set(2.3, 1.45, 1.25);
      const hillY = (x, z) => -0.75 + 1.45 * Math.sqrt(Math.max(0, 1 - ((x - 2.2) / 2.3) ** 2 - ((z + 3.05) / 1.25) ** 2));
      for (const [x, z, s, kind] of [[1.9, -3.3, 1.0, 'fir'], [2.8, -3.25, 1.25, 'fir'], [3.7, -2.9, 0.9, 'round'], [5.4, -2.5, 1.0, 'fir'], [5.75, -0.1, 0.7, 'pale'],
        [-5.5, 1.0, 1.1, 'round'], [-4.7, 2.3, 0.95, 'fir'], [-5.3, 3.0, 0.8, 'pale'], [-0.4, 3.2, 0.9, 'round'], [3.0, 0.6, 1.0, 'round'], [0.2, 0.0, 0.8, 'fir'], [5.75, 3.35, 0.7, 'pale'], [-0.6, -0.35, 0.6, 'pale']]) tree(land, x, z, s, kind, Math.max(0, hillY(x, z) - 0.05));
      for (const [x, z, s] of [[5.75, 1.2, 0.26], [-2.9, -0.05, 0.26], [2.6, -0.1, 0.28], [-3.6, 3.3, 0.32], [0.6, 3.55, 0.26], [4.2, 3.6, 0.3]]) put(land, new THREE.SphereGeometry(1, 18, 12), PAL.leaf[x > 3 ? 0 : 2], [x, s * 0.55, z]).scale.set(s * 1.25, s, s * 1.1);
      const pond = new THREE.Group(); pond.position.set(-3.05, 0, 1.95); pond.rotation.y = 0.2; land.add(pond);
      put(pond, loft(ring(2.5, 1.5, 0.74), [...lip(0.04, 0.05), [0, 0, Math.PI / 2]]), PAL.stone[1]);
      put(pond, loft(ring(2.24, 1.24, 0.61), [[0, 0.062, 0]]), new THREE.MeshStandardMaterial({ color: PAL.water, roughness: 0.3 }), [0, 0, 0], null, false);
      for (const [x, z, s] of [[-0.5, 0.2, 0.15], [-0.28, 0.32, 0.1], [0.55, -0.2, 0.13]]) put(pond, new THREE.CylinderGeometry(s, s, 0.02, 14), PAL.leaf[2], [x, 0.07, z]);
      for (const [x, z, s] of [[-1.45, 2.85, 0.16], [-4.45, 1.3, 0.2], [1.7, 3.5, 0.14], [-1.0, -2.75, 0.15]]) put(land, new THREE.SphereGeometry(1, 12, 8), PAL.stone[0], [x, s * 0.4, z]).scale.set(s * 1.3, s * 0.8, s);
      const duck = new THREE.Group(); pond.add(duck); put(duck, new THREE.SphereGeometry(0.1, 14, 10), '#ffffff', [0, 0.12, 0]).scale.set(1.3, 0.8, 1); put(duck, new THREE.SphereGeometry(0.065, 12, 8), '#ffffff', [0.1, 0.23, 0]); box(duck, 0.07, 0.03, 0.05, PAL.mustard, [0.17, 0.22, 0], 0.012);
      const bench = new THREE.Group(); bench.position.set(-3.1, 0, 3.2); bench.rotation.y = 0.15; land.add(bench);
      box(bench, 0.85, 0.06, 0.28, PAL.kraft, [0, 0.24, 0], 0.025); box(bench, 0.85, 0.2, 0.06, PAL.kraft, [0, 0.42, 0.13], 0.025); for (const x of [-0.32, 0.32]) box(bench, 0.07, 0.24, 0.26, PAL.slate, [x, 0.12, 0], 0.02);
      const flowers = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), paint('#ffffff', 0.8), 78), fr = K.rng(21); flowers.castShadow = flowers.receiveShadow = true; land.add(flowers);
      [[-4.2, 3.35], [-1.9, 3.5], [-0.25, 2.1], [2.75, 1.55], [2.6, 3.65], [5.0, 3.55], [-1.7, 0.2], [0.9, -2.9], [4.4, -2.3], [5.95, 0.6], [-5.75, -0.1], [-4.0, 0.95], [0.1, 1.1]].forEach(([x, z], c) => {
        for (let i = 0; i < 6; i++) { const a = fr.range(0, 6.3), d = fr.range(0.05, 0.38), s = fr.range(0.035, 0.055); K.place(flowers, c * 6 + i, [x + Math.cos(a) * d, Math.max(0, hillY(x, z)) + s * 0.7, z + Math.sin(a) * d], null, [s, s * 0.7, s]); flowers.setColorAt(c * 6 + i, new THREE.Color(fr.pick(['#fff7ea', '#fff7ea', '#f7c9c0', '#f7c9c0']))); }
      });
      const walker = peg(land, PAL.leaf[1], 'hair'); walker.position.set(-1.6, 0, 2.55); walker.rotation.y = 0.9;

      // ---- the rain cloud over the house
      const cloud = new THREE.Group(); land.add(cloud);
      const cr = K.rng(5);
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, rr = i === 0 ? 0 : cr.range(0.45, 0.85), s = i === 0 ? 0.62 : cr.range(0.36, 0.5); put(cloud, new THREE.SphereGeometry(1, 20, 14), paint(PAL.cloud, 0.95), [Math.cos(a) * rr * 1.3, cr.range(-0.08, 0.18) + (i === 0 ? 0.12 : 0), Math.sin(a) * rr * 0.7]).scale.set(s * 1.15, s * 0.8, s); }
      const CLOUD = [HOME.x - 0.05, 3.25, HOME.z + 0.7];
      const DROPS = 44, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: PAL.water, roughness: 0.25 }), DROPS); drops.frustumCulled = false; land.add(drops);
      const roofTop = (x, z) => { const lx = x - HOME.x, lz = z - HOME.z; if (Math.abs(lx) > RLEN / 2 || Math.abs(lz) > RUN) return 0.02; return EAVE + (RUN - Math.abs(lz)) * Math.tan(SL) + 0.03; };
      const RAIN_P = 0.62;

      // ---- the traveller: the owner's pickup, the owner, the ladder and the report
      const car = pickup(land, TRUCK), owner = peg(land, PAL.accent, 'cap');
      const truckLadder = ladder(car.body, LADDER.len), yardLadder = ladder(land, LADDER.len);
      truckLadder.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0))); truckLadder.position.set(-0.95, 1.16, 0);
      const report = new THREE.Group(); land.add(report);
      box(report, 0.26, 0.34, 0.025, PAL.kraft, [0, 0, 0], 0.02); decal(report, 0.21, 0.26, 0.015, PAL.cream, [0, -0.02, 0.014]); box(report, 0.12, 0.04, 0.035, PAL.dark, [0, 0.16, 0.01], 0.01);
      for (let i = 0; i < 3; i++) { decal(report, 0.025, 0.025, 0.006, i === 2 ? PAL.accent : PAL.leaf[0], [-0.07, 0.06 - i * 0.07, 0.016]); decal(report, 0.1, 0.014, 0.006, '#9aa3ad', [0.03, 0.06 - i * 0.07, 0.016]); }
      const smoke = puffs(land, 20), EXH = 8, exhaust = Array.from({ length: EXH }, (_, i) => T.go + 0.04 + i * 0.13);

      // ---- the signs
      const signs = SIGNS.map((s, i) => { const o = sign(land, s.word, i + 1); o.g.position.set(s.at[0], Math.max(0, hillY(s.at[0], s.at[1])), s.at[1]); o.setHeight(s.h); o.g.scale.setScalar(0.78); return o; });

      // ---- where things are at time t (pure functions of t)
      const vanDist = (t) => S0 + (S1 - S0) * trap((t - T.go) / (T.arrive - T.go), 0.26, 0.3);
      const vanAt = (t) => { const u = vanDist(t) / road.len, p = road.getPointAt(u), tg = road.getTangentAt(u); return { p, tg, yaw: Math.atan2(-tg.z, tg.x) }; };
      // the ladder: from the truck's rack (truck parked) to leaning on the front eave
      const parked = vanAt(T.arrive + 1), qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), parked.yaw);
      const rackPos = truckLadder.position.clone().applyQuaternion(qYaw).add(new THREE.Vector3(parked.p.x, 0.045, parked.p.z));
      const rackQ = qYaw.clone().multiply(truckLadder.quaternion);
      const eave = [LADDER.base[0], EAVE + 0.02, HOME.z + RUN + 0.02], lean = Math.atan2(LADDER.base[2] - eave[2], eave[1]);
      const leanQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -lean), leanPos = new THREE.Vector3(...LADDER.base);
      const onLadder = (k) => [LADDER.base[0], k * eave[1], LADDER.base[2] + 0.14 - k * (LADDER.base[2] - eave[2])];   // where the owner stands, k = 0 foot .. 1 top
      const ROOF_SPOT = (() => { const p = slope(-0.18, 0.62); return [HOME.x + p[0], p[1] - 0.02, HOME.z + p[2]]; })();
      const TOP = onLadder(1), FOOT3 = [FOOT[0], 0, FOOT[1]];
      const ownerAt = (t) => {
        if (t < T.hop1) return hop3(t, T.out, 0.22, [OUT[0] - 0.15, 0, OUT[1] + 0.05], [OUT[0], 0, OUT[1]], 0.3);
        if (t < T.climb[0]) return hop3(t, T.hop1, T.hopLen, [OUT[0], 0, OUT[1]], FOOT3, 0.38);
        if (t < T.roofHop) { const u = K.seg(t, T.climb[0], T.climb[1]), k = (Math.floor(u * T.rungs) + K.ease.inOut((u * T.rungs) % 1)) / T.rungs; const p = onLadder(Math.min(1, k)); return [p[0], p[1], p[2], 0]; }
        if (t < T.backHop) return hop3(t, T.roofHop, T.roofLen, TOP, ROOF_SPOT, 0.3);
        if (t < T.down[0]) return hop3(t, T.backHop, T.roofLen, ROOF_SPOT, TOP, 0.25);
        if (t < T.hop2) { const u = K.seg(t, T.down[0], T.down[1]), k = 1 - (Math.floor(u * T.rungs) + K.ease.inOut((u * T.rungs) % 1)) / T.rungs; const p = onLadder(Math.max(0, k)); return [p[0], p[1], p[2], 0]; }
        return hop3(t, T.hop2, 0.26, onLadder(0), [HAND[0], 0, HAND[1]], 0.2);
      };
      const turn = (t) => { const u = t / ANIM; return (-14 + 24 * u * (1.3 - 0.3 * u)) * D2R; };
      const toWorld = (p, th) => [p[0] * Math.cos(th) + p[2] * Math.sin(th), p[1], -p[0] * Math.sin(th) + p[2] * Math.cos(th)];
      const V = S.H > S.W;      // vertical (9:16) framing: steeper, wider lens, the tile stacked down the frame
      const camV = {   // opens close on the rainy roof, pulls back to show the town, then follows the story in; leaves clear sky at the top for the offer line
        orbit: K.path([[0, [32, 33, 14]], [1.6, [30, 38, 28]], [3.2, [30, 40, 34]], [5.6, [33, 38, 29]], [ANIM, [36, 37, 26]], [DURATION, [37.3, 37, 25.5]]]),
        aim: K.path([[0, [4.45, 2.3, 0.9]], [1.6, [2.7, 1.8, 1.0]], [3.2, [2.1, 2.1, 1.4]], [5.6, [3.9, 2.4, 1.7]], [ANIM, [4.35, 1.6, 2.1]], [DURATION, [4.4, 1.6, 2.15]]]),
      };
      const cam = V ? camV : {
        orbit: K.path([[0, [-4, 25, 25.5]], [3.2, [-1, 26, 21]], [5.6, [2, 27, 14.8]], [ANIM, [6, 28.5, 13.8]], [DURATION, [7.6, 29.0, 13.3]]]),   // degrees round, degrees up, distance
        aim: K.path([[0, [0.3, 0.5, 0.2]], [3.2, [1.7, 0.7, 0.9]], [5.6, [3.9, 1.25, 1.35]], [ANIM, [4.45, 0.55, 1.75]], [DURATION, [4.55, 0.55, 1.82]]]),  // on the tile, so it turns with it
      };
      const c0 = new THREE.Color(), sunA = new THREE.Color('#dfe6f0'), sunB = new THREE.Color('#ffdcb0'), skyA = new THREE.Color('#c9d6ec'), skyB = new THREE.Color('#b4c6ff'), paperA = new THREE.Color(PAL.overcast), paperB = new THREE.Color(PAL.backdrop);
      const qTmp = new THREE.Quaternion(), vTmp = new THREE.Vector3();

      return {
        update(t) {
          const th = turn(t); world.rotation.y = th;
          const clear = K.seg(t, T.clear[0], T.clear[1], K.ease.inOut);

          // light: grey and flat under the cloud, then the sun breaks through and warms
          sun.position.set(-9, 13 - 1.5 * clear, 9); sun.intensity = 1.55 + 1.85 * clear; sun.color.copy(c0.copy(sunA).lerp(sunB, clear));
          sky.intensity = 1.25 - 0.3 * clear; sky.color.copy(c0.copy(skyA).lerp(skyB, clear)); paper.color.copy(paperA).lerp(paperB, clear);

          // the cloud and its rain
          const go = K.seg(t, T.clear[0], T.clear[1], K.ease.in), bob = Math.sin(t * 1.3) * 0.05;
          cloud.position.set(CLOUD[0] + 0.6 * go, CLOUD[1] + bob + 2.2 * go, CLOUD[2] - 1.4 * go); cloud.scale.setScalar(Math.max(0.001, 1 - go));
          cloud.visible = go < 0.999;
          for (let i = 0; i < DROPS; i++) {
            const x = CLOUD[0] + (K.hash(i, 1) - 0.5) * 2.3, z = CLOUD[2] + (K.hash(i, 2) - 0.5) * 1.5, ph = K.hash(i, 3);
            const n = Math.floor(t / RAIN_P + ph), born = (n - ph) * RAIN_P, age = (t - born) / RAIN_P, y0 = CLOUD[1] - 0.3 + bob, y1 = roofTop(x, z);
            const on = born < T.rainStop;
            K.place(drops, i, [x, K.lerp(y0, y1, age * age), z], null, on ? [0.022, 0.075, 0.022] : 1e-4);
          }
          drops.instanceMatrix.needsUpdate = true;

          // stop 1: lamps on, away it goes, the door rolls down behind it
          const shutAmt = K.seg(t, T.rollDown[0], T.rollDown[1], K.ease.inOut);
          roll.scale.y = Math.max(0.02, 0.04 + 0.96 * shutAmt); slats.repeat.y = 7 * roll.scale.y; slats.offset.y = -slats.repeat.y;
          const v = vanAt(t), w = 0.14, acc = (vanDist(t + w) - 2 * vanDist(t) + vanDist(t - w)) / (w * w), speed = (vanDist(t + 0.02) - vanDist(t - 0.02)) / 0.04;
          const bend = (vanAt(t + 0.08).yaw - vanAt(t - 0.08).yaw) / 0.16;
          const stopRock = t > T.arrive ? Math.exp(-(t - T.arrive) * 7) * Math.sin((t - T.arrive) * 19) * 0.03 : 0;
          const exitBounce = t > T.out ? Math.exp(-(t - T.out) * 10) * Math.sin((t - T.out) * 24) * 0.02 : 0;
          car.g.position.set(v.p.x, 0.045, v.p.z); car.g.rotation.y = v.yaw;
          car.body.position.y = -exitBounce + Math.abs(Math.sin(vanDist(t) * 5.3)) * 0.008 * K.clamp(speed);
          car.body.rotation.set(K.clamp(bend * speed * 0.012, -0.1, 0.1), 0, K.clamp(acc * 0.011, -0.085, 0.085) - stopRock);
          car.wheels.forEach((wh) => { wh.rotation.z = -vanDist(t) / 0.2; });
          car.lamps.emissiveIntensity = 2.6 * K.seg(t, T.lampsOn, T.lampsOn + 0.08);

          // the ladder swings off the rack and leans on the eave
          const lu = K.seg(t, T.lift[0], T.lift[1], K.ease.inOut);
          truckLadder.visible = t < T.lift[0]; yardLadder.visible = t >= T.lift[0];
          yardLadder.position.copy(vTmp.copy(rackPos).lerp(leanPos, lu)); yardLadder.position.y += 0.9 * Math.sin(Math.PI * lu);
          yardLadder.quaternion.copy(qTmp.copy(rackQ).slerp(leanQ, lu));
          const clack = t > T.lift[1] ? Math.exp(-(t - T.lift[1]) * 12) * Math.sin((t - T.lift[1]) * 30) * 0.03 : 0; yardLadder.rotateX(clack);

          // the owner: out of the cab, up the ladder, onto the roof, a close look, down again, the report handed over
          const o = ownerAt(t), os = K.seg(t, T.out, T.out + 0.16, K.ease.outBack);
          owner.visible = t >= T.out; owner.position.set(o[0], o[1], o[2]); owner.scale.set(os * (1 + o[3]), os * (1 - o[3]), os * (1 + o[3]));
          let face = 1.4;                                                   // facing: toward the ladder / roof / homeowner
          if (t >= T.climb[0] && t < T.roofHop) face = Math.PI;             // back to us on the ladder
          else if (t >= T.roofHop && t < T.backHop) face = K.lerp(Math.PI, 1.2, K.seg(t, T.roofHop, T.roofHop + 0.3));
          else if (t >= T.backHop && t < T.hop2) face = Math.PI;
          else if (t >= T.hop2) face = K.lerp(Math.PI, 1.57, K.seg(t, T.hop2, T.hop2 + 0.26));
          const bow = Math.sin(Math.PI * K.seg(t, T.bow[0], T.bow[1])) * 0.55;
          owner.rotation.set(0, face, 0); owner.rotateX(bow);
          const fl = K.seg(t, T.flag, T.flag + 0.3, K.ease.outBack); flag.scale.set(Math.max(1e-3, fl), Math.max(1e-3, fl), Math.max(1e-3, fl)); flag.rotation.z = (1 - K.seg(t, T.flag, T.flag + 0.6)) * Math.sin((t - T.flag) * 22) * 0.2;
          lifted.position.y = onRoof(PATCH.x + 0.12, PATCH.s + 0.04, 0.07)[1] + (t < T.rainStop ? Math.abs(Math.sin(t * 9)) * 0.012 : 0);

          // the homeowner: umbrella up, then down, then a happy hop
          const joy = T.cheer.reduce((a, t0) => a + hop(t, t0, 0.24, [0, 0], [0, 0], 0.2)[1], 0);
          resident.position.set(OWNER_HOME[0], joy, OWNER_HOME[1]); resident.rotation.y = K.lerp(-0.5, -1.35, K.seg(t, T.hop2, T.hop2 + 0.4));
          const fold = K.seg(t, T.umbrella[0], T.umbrella[1], K.ease.in); canopy.scale.set(Math.max(0.01, 1 - 0.85 * fold), 1 + 1.6 * fold, Math.max(0.01, 1 - 0.85 * fold)); umb.visible = fold < 1; umb.position.y = 0;

          // the report: appears in the owner's hand, passes to the homeowner
          const hu = K.seg(t, T.hand[0], T.hand[1], K.ease.inOut), from = [o[0] + 0.24, o[1] + 0.4, o[2] + 0.12], up = K.seg(t, T.hand[1] + 0.05, T.hand[1] + 0.45, K.ease.outBack), to = [OWNER_HOME[0] - 0.05, 0.45 + 0.55 * up + joy, OWNER_HOME[1] + 0.2];
          const rp = mix(from, to, hu), rs = K.seg(t, T.hop2 + 0.2, T.hop2 + 0.4, K.ease.outBack);
          report.visible = t >= T.hop2 + 0.2; report.position.set(rp[0], rp[1] + Math.sin(Math.PI * hu) * 0.18, rp[2]); report.scale.setScalar(Math.max(1e-3, rs * (1.5 + 0.5 * up)));
          report.rotation.set(-0.2, 0.2 - 0.2 * up, 0);

          const blink = (t0) => (t < t0 ? 0 : t < t0 + 0.05 ? 0.7 : t < t0 + 0.1 ? 0.25 : 1);
          homeWin[0].emissiveIntensity = 2.6 * blink(T.lights); homeWin[1].emissiveIntensity = 2.6 * blink(T.lights + 0.12);
          bulb.emissiveIntensity = 5 * blink(T.lamp); lampLight.intensity = 3.5 * blink(T.lamp);
          shopWin.forEach((m) => { m.emissiveIntensity = 1.4; }); shopGlass.emissiveIntensity = 1.0;
          duck.position.set(0.25 + 0.55 * Math.cos(0.5 + t * 0.22), 0, 0.12 * Math.sin(0.5 + t * 0.22)); duck.rotation.y = -(0.5 + t * 0.22) - Math.PI / 2;
          walker.rotation.y = K.lerp(0.9, 2.2, K.seg(t, 2.2, 3.2, K.ease.inOut));

          // smoke: the shop stack and the chimney never stop; exhaust left behind on the road
          for (let i = 0; i < 6; i++) { const age = ((t + 10) / 2.2 + i / 6) % 1; smoke.set(i, CHIM, age, { size: 0.24, rise: 1.3, drift: 0.7, driftZ: -0.15 + 0.1 * K.hash(i, Math.floor((t + 10) / 2.2 + i / 6)) }); }
          for (let i = 0; i < 6; i++) { const age = ((t + 10) / 2.6 + i / 6 + 0.4) % 1; smoke.set(6 + i, STACK, age, { size: 0.22, rise: 1.05, drift: 0.15, driftZ: 0.1 }); }
          exhaust.forEach((t0, i) => { const e = vanAt(t0); smoke.set(12 + i, [e.p.x - e.tg.x * 0.98, 0.25, e.p.z - e.tg.z * 0.98], (t - t0) / 0.75, { size: 0.14 - i * 0.008, rise: 0.4, drift: 0 }); });
          smoke.mesh.instanceMatrix.needsUpdate = true;

          // camera and lens: one drift; the sharp band follows the truck, then the owner, then the report
          const [az, el, dist] = cam.orbit(t), ca = toWorld(cam.aim(t), th), cp = [ca[0] + dist * Math.sin(az * D2R) * Math.cos(el * D2R), ca[1] + dist * Math.sin(el * D2R), ca[2] + dist * Math.cos(az * D2R) * Math.cos(el * D2R)];
          shade.rotation.z = th;
          const truckP = [v.p.x, 0.5, v.p.z];
          const subject = t < T.out ? mix([HOME.x - 0.6, 1.2, HOME.z + 0.8], truckP, K.seg(t, 0.4, 1.4, K.ease.inOut)) : mix(truckP, [o[0], Math.max(0.6, o[1] + 0.4), o[2]], K.seg(t, T.out, T.out + 0.6, K.ease.inOut));
          K.look(camera, cp, ca, V ? 30 : 20); K.focus(camera, toWorld(subject, th), (dist / 25) * (V ? 0.8 : 1) * K.lerp(0.34, 0.24, K.seg(t, 8.2, 9.6, K.ease.inOut)));

          signs.forEach((s, i) => {
            const wp = toWorld([s.g.position.x, 0, s.g.position.z], th), f = t - FLIPS[i];
            s.g.rotation.y = Math.atan2(cp[0] - wp[0], cp[2] - wp[2]) - th;
            s.flip.rotation.x = -0.3 + Math.PI * (f > 0 ? K.spring(f, 2.0, 0.5) : 0);
            s.flip.position.y = SIGNS[i].h + (f > 0 ? Math.exp(-f * 7) * Math.sin(f * 14) * 0.16 : 0);
          });
        },
        // small captions under the picture: what each beat means, and how to reach Monarc at the end
        overlay(ctx, t, W, H) {
          if (H > W) return adOverlay(ctx, t, W, H);
          const vert = H > W, big = vert ? 62 : 66, small = vert ? 40 : 44;
          for (const c of CAPTIONS) {
            const a = K.seg(t, c.t[0], c.t[0] + 0.3, K.ease.out) * (1 - K.seg(t, c.t[1] - 0.3, c.t[1]));
            if (a <= 0) continue;
            ctx.globalAlpha = a; const rise = (1 - K.seg(t, c.t[0], c.t[0] + 0.35, K.ease.out)) * 18;
            let lines = [c.text], subs = c.sub ? [c.sub] : [];
            if (vert) { lines = c.text.split(' · '); if (lines.length === 1 && c.text.length > 24) { const w = c.text.split(' '), h = Math.ceil(w.length / 2); lines = [w.slice(0, h).join(' '), w.slice(h).join(' ')]; } subs = c.sub ? c.sub.split(' · ').reduce((acc, x, i) => (i % 2 ? (acc[acc.length - 1] += ' · ' + x) : acc.push(x), acc), []) : []; }
            ctx.font = `600 ${big}px "Fredoka"`; let mw = Math.max(...lines.map((l) => ctx.measureText(l).width));
            ctx.font = `500 ${small}px "Fredoka"`; if (subs.length) mw = Math.max(mw, ...subs.map((l) => ctx.measureText(l).width));
            const lh = big * 1.18, sh = small * 1.3, bw = mw + 90, bh = 44 + lines.length * lh + subs.length * sh + (subs.length ? 8 : 0);
            const bx = (W - bw) / 2, by = (vert ? 1425 - bh : H - 70 - bh) + rise;
            ctx.fillStyle = 'rgba(28,33,44,0.8)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 30); ctx.fill();
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = `600 ${big}px "Fredoka"`; ctx.fillStyle = '#ffffff'; lines.forEach((l, i) => ctx.fillText(l, W / 2, by + 22 + lh * (i + 0.5) + 2));
            ctx.font = `500 ${small}px "Fredoka"`; ctx.fillStyle = PAL.accent; subs.forEach((l, i) => ctx.fillText(l, W / 2, by + 22 + lines.length * lh + 8 + sh * (i + 0.5)));
            ctx.globalAlpha = 1;
          }
        },
      };
    },

    sound(k) {
      // rain on the roof until the check is done; a quiet room and a soft pad under everything
      k.bed('room', 0, DURATION, { gain: 0.7 });
      k.bed('rain', 0, T.rainStop + 0.4, { gain: 1.1 });
      k.music('pad', 0, DURATION, { bpm: 120, gain: 0.6, chords: [['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['C4', 'E4', 'G4', 'B4'], ['G3', 'B3', 'D4', 'G4'], ['C4', 'E4', 'G4', 'B4'], ['F3', 'A3', 'C4', 'E4']] });
      // the truck: lamps click, engine climbs, cruises and comes down, exhaust puffs; the shop door rolls down
      k.play('click', T.lampsOn, { gain: 0.4, pan: -0.4 });
      const d = T.arrive - T.go;
      for (const [f, g] of [[1, 0.045], [2.02, 0.02]]) k.tone(T.go - 0.1, { f: [[0, 58 * f], [d * 0.3, 118 * f], [d * 0.7, 108 * f], [d + 0.15, 52 * f]], type: 'sawtooth', dur: d + 0.3, a: 0.12, hold: d - 0.2, gain: g, filter: 'lowpass', f2: 520, q: 2 });
      k.noise(T.go, { dur: d, color: 'brown', filter: 'bandpass', f: 300, q: 0.8, gain: 0.06, a: 0.5, hold: d - 1.2 });
      k.withMinor(() => { for (let i = 0; i < 5; i++) k.play('pop', T.go + 0.04 + i * 0.13, { gain: 0.16, f: 240 - i * 12, pan: -0.25 }); });
      k.play('roller', T.rollDown[0], { gain: 0.22, dur: T.rollDown[1] - T.rollDown[0], pan: -0.5 }); k.play('tock', T.rollDown[1], { gain: 0.3, f: 300, pan: -0.5 });
      FLIPS.forEach((t, i) => { const pan = [-0.3, 0.2, 0.45][i]; k.play('swish', t, { gain: 0.45, pan }); k.play('tock', t + 0.2, { gain: 0.5, f: 760, pan }); k.play('ding', t + 0.2, { gain: i === 2 ? 0.75 : 0.5, f: ['C6', 'E6', 'G6'][i], pan }); });
      // the yard: door, ladder (aluminium clank), climbing, roof steps
      k.play('click', T.out, { gain: 0.45, pan: 0.3 }); k.play('pop', T.out + 0.02, { gain: 0.45, pan: 0.3 });
      k.play('whoosh', T.lift[0] + 0.05, { gain: 0.35, dur: 0.55, pan: 0.3 });
      k.play('tock', T.lift[1], { gain: 0.5, f: 1350, pan: 0.35 }); k.play('tick', T.lift[1] + 0.01, { gain: 0.5, f: 5200, pan: 0.35 }); k.play('tock', T.lift[1] + 0.09, { gain: 0.25, f: 1500, pan: 0.35 });
      k.play('tock', T.hop1 + T.hopLen, { gain: 0.3, f: 520, pan: 0.35 });
      for (let i = 1; i <= T.rungs; i++) k.play('tock', T.climb[0] + (T.climb[1] - T.climb[0]) * i / T.rungs, { gain: 0.3, f: 1100 + i * 40, pan: 0.35 });
      k.play('tock', T.roofHop + T.roofLen, { gain: 0.4, f: 380, pan: 0.4 });
      k.play('pop', T.flag, { gain: 0.55, f: 820, pan: 0.45 });
      k.play('tock', T.backHop + T.roofLen, { gain: 0.3, f: 1150, pan: 0.35 });
      for (let i = 1; i <= T.rungs; i++) k.play('tock', T.down[0] + (T.down[1] - T.down[0]) * i / T.rungs, { gain: 0.26, f: 1300 - i * 40, pan: 0.35 });
      k.play('tock', T.hop2 + 0.26, { gain: 0.3, f: 560, pan: 0.4 });
      // the report and the sun
      k.play('paper', T.hand[0], { gain: 0.4, dur: 0.3, pan: 0.45 });
      k.play('sparkle', T.clear[0] + 0.6, { gain: 0.5, n: 7 });
      k.play('swish', T.umbrella[0], { gain: 0.35, pan: 0.5 }); k.play('click', T.umbrella[1], { gain: 0.35, pan: 0.5 });
      k.play('click', T.lamp, { gain: 0.35, pan: 0.6 }); k.play('blip', T.lights, { gain: 0.3, f: 'E6', type: 'sine', pan: 0.45 }); k.play('blip', T.lights + 0.12, { gain: 0.3, f: 'G6', type: 'sine', pan: 0.5 });
      T.cheer.forEach((t) => k.play('tock', t + 0.24, { gain: 0.25, f: 640, pan: 0.5 }));
      k.play('success', FLIPS[2] + 0.42, { gain: 0.5, f: 'C6' });
    },
  });
})();
