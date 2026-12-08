{
  // ---------------------------------------------------------------- content
  // Same story as reel #1: stapled Christmas lights -> rain -> water through the staple holes -> attic.
  // Then the fix: clips, zero holes, water goes to the gutter. Voiceover (Adam) drives the timing.
  const ACCENT = '#1f7cff';            // the ONE colour: water
  const VO_LINES = (window.VO && window.VO.lines) || [];
  const DUR = (window.VO && window.VO.total) || 24.72;
  const T = {
    rain: 5.25,                       // rain starts on "And this is Vancouver"
    slopeA: [7.0, 8.75],              // water runs down the shingles to the staples
    holeA: [8.75, 10.3],              // through the staple holes into the attic
    puddle: [10.2, 13.0],
    hat: 11.45,                       // "your roof just wanted to look festive"
    swap: 13.35,                      // light change: staples become clips
    slopeB: [13.8, 15.1],             // water runs down the roof, over the clips
    gutter: [15.1, 16.3],
    spout: [16.3, 17.2],
    out: [17.2, 17.7],
    chip: 20.0,
  };
  const STEPS = [
    { key: 'staple', name: 'STAPLE', note: '= 1 new hole', at: 3.0, off: [-300, -250], until: T.swap - 0.25 },
    { key: 'rain', name: 'RAIN', note: 'Vancouver: 9 months a year', at: 6.0, off: [-330, -210], until: T.swap - 0.25 },
    { key: 'holes', name: 'HOLES', note: 'water finds them', at: 8.75, off: [-320, 220], until: T.swap - 0.25 },
    { key: 'attic', name: 'ATTIC', note: 'then it finds this', at: 10.0, off: [-150, 260], until: T.swap - 0.25 },
    { key: 'clips', name: 'CLIPS', note: 'zero holes', at: 14.0, off: [-320, -240], until: DUR + 1 },
    { key: 'gutter', name: 'GUTTER', note: 'water goes where it should', at: 15.6, off: [-470, 200], until: 19.7 },
  ];

  window.MY_STYLE = registerStyle({
    id: 'white-model-staples',
    name: 'White Model',
    duration: DUR,
    fonts: ['700 50px "Inter"', '700 44px "Inter"', '500 38px "Inter"', '600 30px "IBM Plex Mono"', '800 54px "Inter"'],
    render: { samples: 16, shutter: 0.5, tone: 'neutral', exposure: 1.0, bloom: 0.32, bloomThreshold: 1.1, vignette: 0.3, grain: 0.012, contrast: 1.05, fov: 28, background: '#b4b8bd' },

    async build(S) {
      const { THREE, K, scene, camera } = S;
      const accent = new THREE.Color(ACCENT), V = (p) => new THREE.Vector3(p[0], p[1], p[2]);

      // ======================== 1. the kit: whites, daylight, set
      const grain = K.canvasTex(256, 256, (ctx, w, h) => {
        const r = K.rng(3), im = ctx.createImageData(w, h);
        for (let i = 0; i < w * h; i++) { const v = 128 + r.gauss() * 26; im.data.set([v, v, v, 255], i * 4); }
        ctx.putImageData(im, 0, 0);
      }, { data: true, repeat: [3, 3] });
      const white = (color, roughness = 0.92) => new THREE.MeshStandardMaterial({ color, roughness, bumpMap: grain, bumpScale: 0.4 });
      const M = { card: white('#f8f6f0'), foam: white('#eef3f8', 0.8), paper: white('#fcfbf8'), plaster: white('#eeebe6', 1), metal: white('#d9dadc', 0.5) };
      const put = (geo, mat, pos = [0, 0, 0], rot, parent = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); if (rot) m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
      const box = (w, h, d, mat, pos, rot, parent) => put(K.roundedBox(w, h, d, 0.012, 2), mat, pos, rot, parent);
      const cyl = (r, h, mat, pos, parent, rTop = r) => put(new THREE.CylinderGeometry(rTop, r, h, 28), mat, pos, null, parent);
      const cut = (outline, holes = [], depth = 0.08) => {
        const s = new THREE.Shape(outline.map((p) => new THREE.Vector2(p[0], p[1])));
        for (const [x0, x1, y0, y1] of holes) s.holes.push(new THREE.Path([[x0, y0], [x0, y1], [x1, y1], [x1, y0]].map((p) => new THREE.Vector2(p[0], p[1]))));
        return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1, curveSegments: 24 });
      };
      K.env(S, { top: '#ffffff', horizon: '#e6eaef', bottom: '#b8b4ad', intensity: 0.36 });
      K.sun(S, { pos: [-14.5, 19.6, 18], target: [0.5, 1, 0], color: '#fff7ec', power: 2.4, size: 9, soft: 1.6, mapSize: 2048 });
      K.skyLight(S, { color: '#e6eeff', power: 1.35, size: 9, center: [0.5, 1, -1], mapSize: 1024 });

      const BOARD = { x0: -6, x1: 7, z0: -5, z1: 5.5, th: 0.3, ppu: 150 };
      put(new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ color: '#a9adb3', roughness: 1 }), [0, -BOARD.th, 0], [-Math.PI / 2, 0, 0]).castShadow = false;
      const bw = BOARD.x1 - BOARD.x0, bd = BOARD.z1 - BOARD.z0, bcx = (BOARD.x0 + BOARD.x1) / 2, bcz = (BOARD.z0 + BOARD.z1) / 2;
      box(bw, BOARD.th, bd, M.foam, [bcx, -BOARD.th / 2 - 0.002, bcz]);
      const TREES = [[-4.3, -1.8, 0.55, 1.6], [-3.6, -3.4, 0.42, 1.3], [4.6, -2.8, 0.5, 1.5], [5.4, -0.6, 0.42, 1.25]];
      const scored = K.canvasTex(Math.round(bw * BOARD.ppu), Math.round(bd * BOARD.ppu), (ctx, w, h) => {
        const X = (x) => (x - BOARD.x0) * BOARD.ppu, Z = (z) => (z - BOARD.z0) * BOARD.ppu;
        const line = (pts, a = 0.4, lw = 1.7, dash) => { ctx.strokeStyle = `rgba(52,58,66,${a})`; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(X(p[0]), Z(p[1])) : ctx.moveTo(X(p[0]), Z(p[1])))); ctx.stroke(); };
        const rect = (x0, z0, x1, z1, a, lw, dash) => line([[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]], a, lw, dash);
        const ring = (x, z, r, a = 0.3, lw = 1.6) => { ctx.strokeStyle = `rgba(52,58,66,${a})`; ctx.lineWidth = lw; ctx.setLineDash([]); ctx.beginPath(); ctx.arc(X(x), Z(z), r * BOARD.ppu, 0, 7); ctx.stroke(); };
        ctx.fillStyle = '#fbfaf6'; ctx.fillRect(0, 0, w, h);
        for (let x = Math.ceil(BOARD.x0); x < BOARD.x1; x++) line([[x, BOARD.z0], [x, BOARD.z1]], 0.1, 1.2);
        for (let z = Math.ceil(BOARD.z0); z < BOARD.z1; z++) line([[BOARD.x0, z], [BOARD.x1, z]], 0.1, 1.2);
        rect(-3.2, -2.9, 3.6, 3.9, 0.34, 2.2); rect(-3.1, -2.8, 3.5, 3.8, 0.16, 1.2);
        rect(-2.35, -1.65, 2.35, 1.65, 0.3, 1.5, [10, 7]);
        line([[-0.21, 1.4], [-0.21, 3.9]], 0.3); line([[0.21, 1.4], [0.21, 3.9]], 0.3);
        for (const [x, z, r] of TREES) { ring(x, z, r + 0.12, 0.26); ring(x, z, 0.03, 0.4, 3); }
      });
      put(new THREE.PlaneGeometry(bw, bd), new THREE.MeshStandardMaterial({ map: scored, roughness: 0.94 }), [bcx, 0, bcz], [-Math.PI / 2, 0, 0]).castShadow = false;
      for (const [x, z, r, h] of TREES) { cyl(0.03, h, M.paper, [x, h / 2, z]); put(new THREE.SphereGeometry(r, 32, 20), M.plaster, [x, h, z]); }

      // ======================== 2. the accent rule
      const runs = [];
      let laid = 0;
      const run = (curve, t0, t1, set, radius = 0.028) => {
        const len = curve.getLength(), u = { uHead: { value: 0 }, uTime: { value: 0 }, uLen: { value: len }, uOff: { value: laid }, uAccent: { value: accent } };
        const mat = new THREE.MeshStandardMaterial({ color: '#f1efea', roughness: 0.75, transparent: true, opacity: 1 });
        mat.onBeforeCompile = (sh) => {
          Object.assign(sh.uniforms, u);
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vAlong;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlong = uv.x;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uHead, uTime, uLen, uOff; uniform vec3 uAccent; varying float vAlong;')
            .replace('#include <color_fragment>', '#include <color_fragment>\nfloat on = step(vAlong, uHead - 0.0001);\ndiffuseColor.rgb = mix(diffuseColor.rgb, uAccent, on);\ndiffuseColor.a *= on;')
            .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
              float d = fract((uOff + vAlong * uLen - uTime * 2.2) / 0.6);
              totalEmissiveRadiance += uAccent * on * (0.4 + 0.9 * smoothstep(0.0, 0.1, d) * smoothstep(0.42, 0.3, d));`);
        };
        const mesh = put(new THREE.TubeGeometry(curve, Math.ceil(len * 36), radius, 10), mat); mesh.castShadow = false;
        runs.push({ curve, t0, t1, u, mesh, set }); laid += len;
        return curve;
      };
      const conduit = (pts, r = 0.07) => {
        const P = pts.map(V), path = new THREE.CurvePath(); let prev = P[0];
        for (let i = 1; i < P.length - 1; i++) {
          const a = P[i].clone().add(P[i - 1].clone().sub(P[i]).setLength(Math.min(r, P[i].distanceTo(P[i - 1]) * 0.45)));
          const b = P[i].clone().add(P[i + 1].clone().sub(P[i]).setLength(Math.min(r, P[i].distanceTo(P[i + 1]) * 0.45)));
          path.add(new THREE.LineCurve3(prev, a)); path.add(new THREE.QuadraticBezierCurve3(a, P[i], b)); prev = b;
        }
        path.add(new THREE.LineCurve3(prev, P[P.length - 1]));
        return path;
      };
      const beads = [0, 1, 2].map(() => { const b = put(new THREE.SphereGeometry(0.06, 20, 12), new THREE.MeshBasicMaterial({ color: accent.clone().multiplyScalar(2.0) })); b.castShadow = b.receiveShadow = false; const l = new THREE.PointLight(accent, 0, 2.6, 2); scene.add(l); return { b, l }; });

      // ======================== 3. the model: a house cut open on the right gable, lights on the front eave
      const HW = 4.2, HD = 2.8, EAVE = 2.3, PITCH = 32 * Math.PI / 180, WT = 0.09, RIDGE = EAVE + HD / 2 * Math.tan(PITCH), ROOF_T = 0.08, FZ = HD / 2;
      const SLOPE = HD / 2 / Math.cos(PITCH) + 0.22;
      const roofPt = (x, s, h = 0) => [x, RIDGE - s * Math.sin(PITCH) + (ROOF_T + h) * Math.cos(PITCH), s * Math.cos(PITCH) + (ROOF_T + h) * Math.sin(PITCH)];
      const rectPts = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      const WIN = { living: [-1.6, -0.5, 0.35, 1.05], door: [-0.2, 0.25, 0.03, 0.95], kit: [0.7, 1.6, 0.35, 1.05], up: [[-1.5, -0.8, 1.45, 2.0], [0.8, 1.5, 1.45, 2.0]] };
      const gable = [[-FZ, 0], [FZ, 0], [FZ, EAVE], [0, RIDGE], [-FZ, EAVE]];
      put(cut(rectPts(-HW / 2, HW / 2, 0, EAVE), [WIN.living, WIN.door, WIN.kit, ...WIN.up], WT), M.card, [0, 0, FZ - WT]);
      put(cut(rectPts(-HW / 2, HW / 2, 0, EAVE), [], WT), M.card, [0, 0, -FZ]);
      put(cut(gable, [[-0.5, 0.35, 0.4, 1.0]], WT), M.plaster, [-HW / 2 + WT, 0, 0], [0, -Math.PI / 2, 0]);
      // right gable: only the lower storey wall, so the attic is open to view (a section model)
      put(cut([[-FZ, 0], [FZ, 0], [FZ, EAVE], [-FZ, EAVE]], [[-0.4, 0.4, 0.4, 1.0]], WT), M.plaster, [HW / 2, 0, 0], [0, -Math.PI / 2, 0]);
      box(HW - 0.1, 0.08, HD - 0.1, M.paper, [0, 1.18, 0]);
      const ceiling = box(HW - 0.02, 0.06, HD - 0.02, M.paper, [0, EAVE + 0.03, 0]);
      box(HW - 0.1, 0.02, HD - 0.1, M.paper, [0, 0.012, 0]);
      for (let x = -1.9; x <= 1.95; x += 0.55) for (const sgn of [1, -1]) {            // rafters inside the attic
        const sc = (SLOPE - 0.3) / 2;
        box(0.05, 0.09, SLOPE - 0.3, M.plaster, [x, RIDGE - sc * Math.sin(PITCH) - 0.05, sgn * (sc * Math.cos(PITCH))], [sgn * PITCH, 0, 0]);
      }
      for (const [x0, x1, y0, y1] of [WIN.living, WIN.kit, ...WIN.up]) {
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        box(0.024, y1 - y0, 0.03, M.paper, [cx, cy, FZ - WT / 2]);
        box(x1 - x0, 0.024, 0.03, M.paper, [cx, y0 + (y1 - y0) * 0.6, FZ - WT / 2]);
        box(x1 - x0 + 0.12, 0.035, 0.08, M.paper, [cx, y0 - 0.018, FZ + 0.03]);
      }
      box(0.42, 0.9, 0.03, M.foam, [0.02, 0.49, FZ - 0.05]);
      // roof slabs with scored shingle courses
      const shingle = K.canvasTex(1024, 512, (ctx, w, h) => {
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(40,48,58,0.16)'; ctx.lineWidth = 3;
        for (let r = 0; r < 10; r++) { const y = r * h / 10; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); for (let x = (r % 2) * 32; x < w; x += 64) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h / 10); ctx.stroke(); } }
      });
      for (const sgn of [1, -1]) {
        const sc = (SLOPE - 0.04) / 2;
        const slab = box(HW + 0.5, ROOF_T, SLOPE + 0.04, new THREE.MeshStandardMaterial({ color: '#eef3f8', roughness: 0.8, map: shingle, bumpMap: grain, bumpScale: 0.4 }), [0, RIDGE - sc * Math.sin(PITCH) + ROOF_T / 2 * Math.cos(PITCH), sgn * (sc * Math.cos(PITCH) + ROOF_T / 2 * Math.sin(PITCH))], [sgn * PITCH, 0, 0]);
      }
      box(HW + 0.52, 0.05, 0.14, M.paper, [0, RIDGE + ROOF_T + 0.03, 0]);
      box(0.36, 0.95, 0.36, M.plaster, [-1.25, RIDGE - 0.1, -0.62]); box(0.44, 0.05, 0.44, M.paper, [-1.25, RIDGE + 0.39, -0.62]);

      // gutter and downspout on the front eave
      const edge = roofPt(0, SLOPE, 0);                       // front edge of the roof
      const GY = edge[1] - 0.12, GZ = edge[2] + 0.12, SX = HW / 2 + 0.12;
      box(HW + 0.4, 0.1, 0.16, M.card, [0, GY, GZ]);
      box(0.12, GY - 0.05, 0.12, M.card, [SX, (GY - 0.05) / 2, GZ]);
      box(0.3, 0.04, 0.5, M.plaster, [SX, 0.02, GZ + 0.25]);   // splash block

      // light string: bulbs hanging from the eave
      const bulbs = [];
      const NB = 15;
      for (let i = 0; i < NB; i++) {
        const x = -2.1 + i * (4.2 / (NB - 1));
        const p = [x, GY - 0.17, GZ + 0.1];
        const b = put(new THREE.SphereGeometry(0.055, 20, 14), M.paper, p); b.scale.y = 1.35;
        cyl(0.02, 0.05, M.plaster, [x, GY - 0.09, GZ + 0.1]);
        bulbs.push(p);
      }
      put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 2 * NB - 1 }, (_, i) => { const u = i / (2 * NB - 2), x = -2.1 + u * 4.2; return V([x, GY - 0.04 - (i % 2 ? 0.07 : 0), GZ + 0.1]); })), 120, 0.008, 6), M.plaster);

      // staples (before) and clips (after), between the bulbs, through/over the roof edge
      const stapleG = new THREE.Group(), clipG = new THREE.Group(); scene.add(stapleG, clipG);
      const SX_LIST = [-1.8, -1.2, -0.6, 0.0, 0.6, 1.2, 1.8];
      const stapleAt = (x) => roofPt(x, SLOPE - 0.14, 0.0);
      for (const x of SX_LIST) {
        const g = new THREE.Group(); g.position.set(...stapleAt(x)); g.rotation.x = PITCH; stapleG.add(g);
        box(0.16, 0.025, 0.025, M.metal, [0, 0.03, 0], null, g);
        for (const dx of [-0.07, 0.07]) box(0.025, 0.06, 0.025, M.metal, [dx, 0.0, 0], null, g);
        // the hole each staple leaves: a dark dot beside it
        const hole = put(new THREE.CircleGeometry(0.022, 16), new THREE.MeshBasicMaterial({ color: '#555b63' }), [0.07, 0.017, 0.03], [-Math.PI / 2, 0, 0], g); hole.castShadow = false;
      }
      for (const x of [-1.8, -1.2, -0.6, 0.0, 0.6, 1.2, 1.8, -2.1, 2.1]) {
        // a clip hooks over the drip edge: no fastener through the shingle
        const g = new THREE.Group(); g.position.set(x, GY + 0.07, GZ - 0.02); clipG.add(g);
        box(0.08, 0.13, 0.025, M.foam, [0, 0, 0.06], null, g); box(0.08, 0.025, 0.1, M.foam, [0, 0.06, 0.02], null, g);
      }
      clipG.visible = false;

      // festive: a white card Santa hat on the ridge
      const hat = new THREE.Group(); hat.position.set(0.9, RIDGE + 0.12, 0); scene.add(hat);
      { const c = put(new THREE.ConeGeometry(0.3, 0.75, 32), M.card, [0.08, 0.38, 0], [0, 0, -0.3], hat);
        put(new THREE.TorusGeometry(0.3, 0.07, 14, 32), M.foam, [0, 0.04, 0], [Math.PI / 2, 0, 0], hat);
        put(new THREE.SphereGeometry(0.09, 20, 14), M.foam, [0.3, 0.72, 0], null, hat); }

      // puddle on the attic floor
      const PUD = [1.35, EAVE + 0.065, 0.05];
      const puddle = put(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ color: accent, roughness: 0.25, emissive: accent, emissiveIntensity: 0.35 }), PUD, [-Math.PI / 2, 0, 0]); puddle.castShadow = false;
      const pudLight = new THREE.PointLight(accent, 0, 2.2, 2); pudLight.position.set(PUD[0], PUD[1] + 0.35, PUD[2]); scene.add(pudLight);

      // ======================== 4. the path
      // rain: dashes falling onto the roof and the board
      const r = K.rng(21), cols = [];
      for (let i = 0; i < 26; i++) {
        const x = r.range(-3.0, 3.4), z = r.range(-1.8, 3.0);
        const onRoof = Math.abs(x) < HW / 2 + 0.25 && Math.abs(z) < SLOPE * Math.cos(PITCH) + 0.05;
        const land = onRoof ? RIDGE - Math.abs(z) * Math.tan(PITCH) + ROOF_T : 0.0;
        cols.push({ x, z, land, top: 7.5 + r.range(0, 1.5), ph: r.range(0, 1) });
      }
      const GAP = 0.75, SPEED = 7.0, per = 12;
      const drops = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), new THREE.MeshBasicMaterial({ color: accent.clone().multiplyScalar(1.4) }), cols.length * per);
      drops.frustumCulled = false; drops.castShadow = false; scene.add(drops);
      // before: down the shingles to three staples, through the holes, onto the attic floor
      const STREAMS = [-1.2, 0.0, 1.2];
      STREAMS.forEach((x) => {
        run(conduit([roofPt(x, 0.35, 0.012), roofPt(x, SLOPE - 0.14, 0.012)]), ...T.slopeA, 'A');
        run(conduit([roofPt(x + 0.07, SLOPE - 0.14, 0.0), roofPt(x + 0.07, SLOPE - 0.14, -0.2), [x * 0.6 + 0.07, EAVE + 0.22, 0.95], [PUD[0] - 0.35 + x * 0.15, EAVE + 0.075, PUD[2] + 0.3]], 0.15), ...T.holeA, 'A');
      });
      // after: down the shingles, over the clips into the gutter, along the gutter, down the spout
      STREAMS.forEach((x) => run(conduit([roofPt(x, 0.35, 0.012), roofPt(x, SLOPE, 0.012), [x, GY + 0.03, GZ]]), ...T.slopeB, 'B'));
      run(conduit([[-1.2, GY + 0.03, GZ], [SX - 0.02, GY + 0.03, GZ]]), ...T.gutter, 'B', 0.034);
      run(conduit([[SX, GY - 0.02, GZ + 0.07], [SX, 0.12, GZ + 0.07]]), ...T.spout, 'B', 0.034);
      run(conduit([[SX, 0.08, GZ + 0.1], [SX, 0.06, GZ + 0.55]]), ...T.out, 'B', 0.03);

      // ======================== 5. labels and captions (overlay)
      const anchors = { staple: [0.6, stapleAt(0.6)[1] + 0.03, stapleAt(0.6)[2]], rain: [-0.6, 4.6, 0.6], holes: stapleAt(-1.2), attic: [PUD[0] - 0.2, PUD[1] + 0.02, PUD[2]], clips: [0.6, GY + 0.1, GZ + 0.06], gutter: [SX, GY - 0.3, GZ + 0.06] };
      const INK = '#1b1e22', pv = new THREE.Vector3();
      const px = (p, W, H) => { pv.set(p[0], p[1], p[2]).project(camera); return [(pv.x * 0.5 + 0.5) * W, (-pv.y * 0.5 + 0.5) * H]; };
      const halo = (ctx, text, x, y) => { ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.strokeText(text, x, y); ctx.fillStyle = INK; ctx.fillText(text, x, y); };
      function label(ctx, step, i, t, W, H) {
        let p = K.seg(t, step.at, step.at + 0.6); if (p <= 0) return;
        const fade = 1 - K.seg(t, step.until, step.until + 0.3); if (fade <= 0) return;
        ctx.save(); ctx.globalAlpha = fade;
        ctx.font = '700 50px "Inter"'; ctx.letterSpacing = '3px'; const wName = ctx.measureText(step.name).width;
        ctx.font = '500 38px "Inter"'; ctx.letterSpacing = '0px'; const wText = Math.max(wName, ctx.measureText(step.note).width), R = 25;
        const a = px(anchors[step.key], W, H), c = [K.clamp(a[0] + step.off[0], 70 + R, 850 - R - 18 - wText), K.clamp(a[1] + step.off[1], 280, 1260)];
        const d = Math.hypot(a[0] - c[0], a[1] - c[1]), ux = (a[0] - c[0]) / d, uy = (a[1] - c[1]) / d;
        const grow = K.ease.out(K.clamp(p / 0.45)), ex = a[0] - ux * (d - R) * grow, ey = a[1] - uy * (d - R) * grow;
        ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(a[0], a[1], 6, 0, 7); ctx.fill();
        const pop = K.ease.outBack(K.clamp((p - 0.35) / 0.4)); if (pop <= 0) { ctx.restore(); return; }
        ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.arc(c[0], c[1], R * pop, 0, 7); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
        ctx.globalAlpha = fade * K.clamp((p - 0.45) / 0.3); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '600 30px "IBM Plex Mono"'; ctx.fillStyle = INK; ctx.fillText(String(i + 1), c[0], c[1] + 2);
        const tx = c[0] + R + 18 - (1 - K.ease.out(K.clamp((p - 0.4) / 0.5))) * 14;
        ctx.textAlign = 'left'; ctx.font = '700 50px "Inter"'; ctx.letterSpacing = '3px'; halo(ctx, step.name, tx, c[1] + 2);
        ctx.font = '500 38px "Inter"'; ctx.letterSpacing = '0px'; halo(ctx, step.note, tx, c[1] + 50);
        ctx.restore();
      }
      // captions from the voiceover, a few words at a time
      const chunks = [];
      VO_LINES.forEach((Ln) => {
        const words = Ln.text.split(' '), w = words.map((x) => x.length + 1.5), tot = w.reduce((a, b) => a + b, 0), dur = Ln.end - Ln.start;
        let t = Ln.start, cur = [];
        words.forEach((wd, i) => { const s = t; t += dur * w[i] / tot; cur.push({ wd, s, e: t }); const nx = words[i + 1] || '', len = cur.map((c) => c.wd).join(' ').length;
          if (cur.length === 3 || len + nx.length + 1 > 18 || /[.,?]$/.test(wd) || i === words.length - 1) { chunks.push(cur); cur = []; } });
      });
      const logo = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'logo.png'; });

      // ======================== 6. camera: one slow crane, low and close on the staples -> the whole house
      // keys: [azimuth deg, elevation deg, distance, aim x, y, z, aperture]
      const cam = K.path([
        [0, [22, 9, 6.8, 0.4, 2.2, 1.45, 0.05]],
        [4.8, [26, 15, 10.5, 0.3, 2.3, 1.0, 0.04]],
        [8.6, [36, 22, 16, 0.2, 2.1, 0.5, 0.03]],
        [12.8, [80, 18, 13.5, 1.2, 2.45, 0.2, 0.03]],
        [17.5, [32, 16, 20, 0.6, 1.7, 0.7, 0.02]],
        [DUR + 1, [26, 19, 21, 0.4, 1.8, 0.5, 0.02]],
      ]);
      const m4 = new THREE.Matrix4(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), q0 = new THREE.Quaternion();

      return {
        update(t) {
          const after = t >= T.swap;
          stapleG.visible = !after; clipG.visible = after;
          // the change of light between before and after: the model washes out to white and back
          S.R.exposure = 1 + 1.6 * K.smooth(T.swap - 0.45, T.swap, t) * (1 - K.smooth(T.swap, T.swap + 0.5, t));
          // rain
          const front = (t - T.rain) * SPEED;
          cols.forEach((c, k) => {
            const span = c.top - c.land;
            for (let j = 0; j < per; j++) {
              const s = (((j + c.ph) * GAP + t * SPEED) % (per * GAP));           // distance fallen
              const y = c.top - s, vis = s < front && y > c.land ? K.smooth(0, 0.4, s) * K.smooth(c.land, c.land + 0.3, y) : 0;
              drops.setMatrixAt(k * per + j, m4.compose(ps.set(c.x, y, c.z), q0, sc.set(vis, 0.2, vis)));
            }
          });
          drops.instanceMatrix.needsUpdate = true;
          // conduits
          const live = [];
          for (const rn of runs) {
            const show = rn.set === 'A' ? !after : after;
            rn.mesh.visible = show;
            const u = show ? K.seg(t, rn.t0, rn.t1) : 0; rn.u.uHead.value = u * 1.001; rn.u.uTime.value = t;
            if (show && t >= rn.t0 && t < rn.t1) live.push([rn, u]);
          }
          beads.forEach((bd, i) => { const L = live[i]; bd.b.visible = !!L; bd.l.intensity = L ? 0.4 : 0; if (L) { bd.b.position.copy(L[0].curve.getPointAt(L[1])); bd.l.position.copy(bd.b.position); bd.l.position.y += 0.3; } });
          // puddle grows, then is gone after the change
          const pk = after ? 0 : K.seg(t, ...T.puddle, K.ease.out);
          puddle.visible = pk > 0.001; puddle.scale.setScalar(Math.max(0.001, 0.48 * pk)); pudLight.intensity = 3 * pk;
          // hat pops on
          const hk = K.clamp(K.spring(t - T.hat, 2.2, 0.5), 0, 1.3); hat.visible = hk > 0.001; hat.scale.setScalar(Math.max(hk, 0.001));
          // camera
          const c = cam(t), a = c[0] * Math.PI / 180, e = c[1] * Math.PI / 180, aim = [c[3], c[4], c[5]];
          K.look(camera, [aim[0] + c[2] * Math.sin(a) * Math.cos(e), aim[1] + c[2] * Math.sin(e), aim[2] + c[2] * Math.cos(a) * Math.cos(e)], aim);
          K.focus(camera, aim, c[6]);
        },
        overlay(ctx, t, W, H) {
          camera.updateMatrixWorld();
          STEPS.forEach((s, i) => label(ctx, s, i, t, W, H));
          // title block, top left
          const ta = 1 - K.seg(t, 2.6, 3.0);
          if (ta > 0) {
            ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = INK; ctx.globalAlpha = 0.7 * ta;
            ctx.font = '600 30px "IBM Plex Mono"'; ctx.letterSpacing = '5px'; ctx.fillText('CHRISTMAS LIGHTS', 72, 300);
            ctx.globalAlpha = ta; ctx.font = '700 60px "Inter"'; ctx.letterSpacing = '0px'; ctx.fillText('Stop stapling them', 70, 370); ctx.fillText('into your shingles', 70, 440); ctx.globalAlpha = 1;
          }
          // captions
          const ch = chunks.find((c) => t >= c[0].s - 0.02 && t < c[c.length - 1].e + 0.12);
          if (ch && t < T.chip) {
            ctx.font = '800 54px "Inter"'; ctx.letterSpacing = '0px'; ctx.textBaseline = 'middle';
            const parts = ch.map((w, i) => (i ? ' ' : '') + w.wd), widths = parts.map((s) => ctx.measureText(s).width), tw = widths.reduce((a, b) => a + b, 0);
            let x = 455 - tw / 2; const y = 1370;
            ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.beginPath(); ctx.roundRect(x - 30, y - 46, tw + 60, 92, 46); ctx.fill();
            ch.forEach((w, i) => { ctx.fillStyle = t >= w.s && t < w.e + 0.05 ? INK : '#7b8088'; ctx.textAlign = 'left'; ctx.fillText(parts[i], x, y + 2); x += widths[i]; });
          }
          // the offer, over the held result
          const k = K.ease.outBack(K.seg(t, T.chip, T.chip + 0.5));
          if (k > 0 && logo) {
            ctx.save(); ctx.translate(455, 1230); ctx.scale(k, k);
            ctx.fillStyle = '#000'; ctx.beginPath(); ctx.roundRect(-330, -170, 660, 340, 34); ctx.fill();
            ctx.drawImage(logo, -300, -200, 600, 400);
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#F5C542'; ctx.font = '800 44px "Inter"'; ctx.fillText('FREE ROOF INSPECTION', 0, 110);
            ctx.fillStyle = '#ffffff'; ctx.font = '500 32px "Inter"'; ctx.fillText('link in bio · monarchome.com', 0, 152);
            ctx.restore();
          }
        },
      };
    },

    sound(k) {
      k.bed('room', 0, DUR, { gain: 0.8 });
      k.bed('rain', T.rain, DUR, { gain: 0.7 });
      // the staples: three crisp staple-gun hits on the opening line
      k.withMinor(() => [0.55, 1.05, 1.55].forEach((t, i) => k.play('stamp', t, { gain: 0.5, pan: -0.2 + i * 0.2 })));
      k.play('pop', 3.35, { gain: 0.35, f: 560 });
      // water down the shingles, then in through the holes: drips into the attic
      k.play('whoosh', T.slopeA[0], { gain: 0.35, dur: T.slopeA[1] - T.slopeA[0], top: 1800, pan: -0.1 });
      k.withMinor(() => { for (let i = 0; i < 9; i++) k.play('tock', T.holeA[0] + 0.25 + i * 0.42, { gain: 0.35, f: 900 + (i % 3) * 120, pan: (i % 3 - 1) * 0.3 }); });
      k.play('error', T.holeA[1] - 0.1, { gain: 0.35, f: 'A3' });
      k.play('pop', T.hat + 0.05, { gain: 0.5, f: 700 });
      // the change of light
      k.play('riser', T.swap - 0.6, { gain: 0.35, dur: 0.6 });
      k.play('paper', T.swap, { gain: 0.6, dur: 0.4 });
      // clips snap on, water to the gutter and away
      k.withMinor(() => [0, 1, 2, 3, 4].forEach((i) => k.play('click', T.swap + 0.25 + i * 0.07, { gain: 0.5, f: 1800 + i * 120, pan: -0.4 + i * 0.2 })));
      k.play('whoosh', T.gutter[0], { gain: 0.35, dur: T.gutter[1] - T.gutter[0], top: 2600, pan: 0.4 });
      k.play('whoosh', T.spout[0], { gain: 0.3, dur: 0.9, top: 1400, pan: 0.6 });
      k.play('success', T.out[1], { gain: 0.38, f: 'D6', pan: 0.3 });
      k.withMinor(() => STEPS.forEach((s, i) => k.play('pop', s.at + 0.35, { gain: 0.3, f: 520 + i * 40 })));
      k.play('ding', T.chip + 0.1, { gain: 0.4, f: 'G6' });
    },
  });
}
