// Monarc Roblox-style animation engine (three.js). Loads the Blender assets, builds characters with joints and faces,
// and renders deterministic frames: window.render(t) draws the frame for time t, so any frame can be rendered alone.
// Captions are NOT drawn here: Remotion adds them on top of the rendered video.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export { THREE };
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, f) => a + (b - a) * f;
export const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

// smooth camera path through keys [t, [x,y,z], [tx,ty,tz]] (Catmull-Rom style, never stops at middle keys)
export function camPath(keys) {
  const n = keys.length;
  const at = (i, k) => keys[Math.max(0, Math.min(n - 1, i))][k];
  return (t) => {
    if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
    if (t >= keys[n - 1][0]) return [keys[n - 1][1], keys[n - 1][2]];
    let i = 0; while (keys[i + 1][0] < t) i++;
    const u = ease((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]));
    const cr = (k) => at(i, k).map((p1, d) => {
      const p0 = at(i - 1, k)[d], p2 = at(i + 1, k)[d], p3 = at(i + 2, k)[d];
      return 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
    });
    return [cr(1), cr(2)];
  };
}

// ---------------------------------------------------------------- faces (features on a transparent card)
function drawFace(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.translate(256, 236); x.scale(3.0, 3.0); x.translate(-128, -128);
  const ink = '#161210';
  const eye = (cx, cy, rx = 12, ry = 16, lid = 0) => {
    x.fillStyle = ink; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(cx - 4, cy - 6, 4.5, 0, 7); x.fill();
    if (lid) { x.save(); x.globalCompositeOperation = 'destination-out'; x.fillRect(cx - rx - 2, cy - ry - 2, rx * 2 + 4, ry * lid * 2); x.restore(); x.fillStyle = ink; x.fillRect(cx - rx - 2, cy - ry + ry * lid * 2 - 2, rx * 2 + 4, 5); }
  };
  const brow = (x1, y1, x2, y2, w = 7) => { x.strokeStyle = '#3a2616'; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); };
  const arc = (x1, y1, cx, cy, x2, y2, w = 6) => { x.strokeStyle = ink; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(x1, y1); x.quadraticCurveTo(cx, cy, x2, y2); x.stroke(); };
  const L = 96, R = 160, EY = 116;
  switch (kind) {
    case 'smile': eye(L, EY); eye(R, EY); arc(104, 166, 128, 186, 152, 166); break;
    case 'happy': eye(L, EY); eye(R, EY); x.fillStyle = '#3a1a14'; x.beginPath(); x.moveTo(100, 156); x.lineTo(156, 156); x.quadraticCurveTo(152, 194, 128, 194); x.quadraticCurveTo(104, 194, 100, 156); x.fill(); x.fillStyle = '#e07a7a'; x.beginPath(); x.ellipse(128, 186, 14, 6, 0, 0, 7); x.fill(); break;
    case 'smug': eye(L, EY, 12, 15, 0.45); eye(R, EY, 12, 15, 0.45); brow(80, 90, 112, 94); brow(144, 88, 176, 84); arc(104, 168, 134, 182, 158, 158); break;
    case 'determined': eye(L, EY); eye(R, EY); brow(78, 88, 114, 102, 8); brow(178, 88, 142, 102, 8); x.fillStyle = ink; x.fillRect(108, 170, 40, 6); break;
    case 'sad': eye(L, EY + 4, 11, 14); eye(R, EY + 4, 11, 14); brow(80, 94, 112, 84); brow(176, 94, 144, 84); arc(108, 182, 128, 166, 148, 182); break;
    case 'cry': eye(L, EY + 4, 11, 14); eye(R, EY + 4, 11, 14); brow(80, 94, 112, 84); brow(176, 94, 144, 84); arc(108, 182, 128, 166, 148, 182); x.fillStyle = 'rgba(120,190,255,.95)'; x.fillRect(L - 5, EY + 18, 10, 50); x.fillRect(R - 5, EY + 18, 10, 50); break;
    case 'shock': [L, R].forEach((cx) => { x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, EY, 20, 0, 7); x.fill(); x.strokeStyle = ink; x.lineWidth = 4; x.stroke(); x.fillStyle = ink; x.beginPath(); x.arc(cx, EY, 9, 0, 7); x.fill(); }); brow(78, 80, 112, 84); brow(178, 80, 144, 84); x.fillStyle = ink; x.beginPath(); x.ellipse(128, 176, 10, 14, 0, 0, 7); x.fill(); break;
    case 'blink': x.fillStyle = ink; x.fillRect(84, EY - 2, 26, 5); x.fillRect(148, EY - 2, 26, 5); x.fillRect(110, 168, 36, 6); break;
    default: eye(L, EY); eye(R, EY); brow(82, 90, 112, 90, 6); brow(144, 90, 174, 90, 6); x.fillStyle = ink; x.fillRect(110, 168, 36, 6);
  }
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------------------------------------------------------------- stage
export async function createStage({ width = 1080, height = 1920, fov = 38 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(width, height); renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 500);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bokeh = new BokehPass(scene, camera, { focus: 10, aperture: 0.003, maxblur: 0.012 }); composer.addPass(bokeh);
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(width / 2, height / 2), 0.35, 0.5, 0.88));
  composer.addPass(new OutputPass());
  const vig = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, seed: { value: 0 }, dark: { value: 0.5 }, haze: { value: 0.25 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D tDiffuse;uniform float seed,dark,haze;varying vec2 vUv;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}
      void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;vec2 d=vUv-.5;d.x*=.85;float r=length(d);
      c=mix(c,c*vec3(1.02,1.,.98)+.05,haze);c*=1.-dark*smoothstep(.32,.78,r);c+=(h(vUv*vec2(1080.,1920.))-.5)*.03;gl_FragColor=vec4(c,1.);}`,
  });
  composer.addPass(vig);

  // sky + lights
  const skyCv = document.createElement('canvas'); skyCv.width = 4; skyCv.height = 256;
  const skyTex = new THREE.CanvasTexture(skyCv); skyTex.colorSpace = THREE.SRGBColorSpace; scene.background = skyTex;
  const setSky = (top, mid, bot) => { const g = skyCv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.62, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); skyTex.needsUpdate = true; };
  const hemi = new THREE.HemisphereLight(0xe8f0ff, 0x9aa48a, 1.6); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 }); sun.shadow.bias = -0.0004; sun.shadow.radius = 5;
  scene.add(sun, sun.target);
  scene.fog = new THREE.Fog(0xdfe6f0, 45, 140);
  const LOOKS = {
    day: { sky: ['#7fa9e0', '#c6d9f0', '#f3e6dc'], hemi: [0xe8f0ff, 1.6], sun: [0xfff0dc, 2.4, [-25, 40, 30]], fog: 0xdfe6f0, exp: 1.15, dark: 0.5 },
    golden: { sky: ['#f0a070', '#f6cfa0', '#fde8d0'], hemi: [0xffe0c0, 1.3], sun: [0xffb070, 2.3, [-45, 15, 30]], fog: 0xf6cfa0, exp: 1.1, dark: 0.5 },
    storm: { sky: ['#2a3142', '#3d4658', '#556074'], hemi: [0x9aa8c0, 0.8], sun: [0xc0c8d8, 0.35, [-20, 40, 30]], fog: 0x3d4658, exp: 1.0, dark: 0.68 },
    night: { sky: ['#0b1024', '#1a2140', '#2a2f4a'], hemi: [0x6070a0, 0.5], sun: [0x8090c0, 0.3, [-20, 40, 30]], fog: 0x1a2140, exp: 1.1, dark: 0.6 },
    interior: { sky: ['#1a1410', '#1a1410', '#1a1410'], hemi: [0xffe8d0, 0.55], sun: [0xffffff, 0.2, [-20, 40, 30]], fog: 0x1a1410, exp: 1.2, dark: 0.55 },
  };
  const setLook = (name) => { const L = LOOKS[name]; setSky(...L.sky); hemi.color.set(L.hemi[0]); hemi.intensity = L.hemi[1]; sun.color.set(L.sun[0]); sun.intensity = L.sun[1]; sun.position.set(...L.sun[2]); scene.fog.color.set(L.fog); renderer.toneMappingExposure = L.exp; vig.uniforms.dark.value = L.dark; };
  setLook('day');
  const addLook = (name, L) => (LOOKS[name] = L);          // new town looks are ADDED, existing presets never change

  // assets
  const loader = new GLTFLoader();
  const load = (f) => new Promise((res, rej) => loader.load('assets/' + f, (g) => res(g.scene), undefined, rej));
  const [charG, accG, houseG, propsG, atticG] = await Promise.all(['character.glb', 'accessories.glb', 'house.glb', 'props.glb', 'attic.glb'].map(load));
  const shadowAll = (o) => o.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } });
  const findIn = (root, name) => root.getObjectByName(name);
  const cloneDeep = (o) => { const c = o.clone(true); c.traverse((m) => { if (m.isMesh) m.material = m.material.clone(); }); return c; };
  const recolor = (root, matName, color) => root.traverse((m) => { if (m.isMesh && m.material.name === matName) m.material.color.set(color); });

  const prop = (name) => { const p = cloneDeep(findIn(propsG, 'Prop_' + name)); p.position.set(0, 0, 0); shadowAll(p); return p; };
  const house = ({ siding = '#f1ece2', roof = '#3b3d45', door = '#8a4a2e' } = {}) => {
    const h = cloneDeep(findIn(houseG, 'House')); shadowAll(h); recolor(h, 'Siding', siding); recolor(h, 'Roof', roof); h.traverse((m) => { if (m.isMesh && m.material.name === 'Roof2') m.material.color.set(roof).offsetHSL(0, 0, 0.04); }); recolor(h, 'Door', door);
    h.traverse((m) => { if (m.isMesh && m.material.name === 'Glass') { m.material.emissiveIntensity = 0.6; } });
    scene.add(h); return h;
  };
  const attic = () => { const a = cloneDeep(findIn(atticG, 'Attic')); shadowAll(a); scene.add(a); return a; };
  const worldPos = (obj) => obj.getWorldPosition(new THREE.Vector3());

  // light string along a house's eave
  const BULBS = [0xff4d4d, 0x4dff7a, 0x4d9bff, 0xffd84d, 0xff6ad5];
  const lights = (h, { count = 19, width = 9.6 } = {}) => {
    h.updateMatrixWorld(true); const e = worldPos(findIn(h, 'EaveLine'));
    const g = new THREE.Group(); scene.add(g); const bulbs = [];
    const pts = [];
    for (let i = 0; i < count; i++) {
      const x = e.x - width / 2 + (i * width) / (count - 1);
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshStandardMaterial({ color: 0, emissive: BULBS[i % 5], emissiveIntensity: 2.3 }));
      m.scale.y = 1.4; m.position.set(x, e.y - 0.28, e.z); g.add(m); bulbs.push(m);
      pts.push(new THREE.Vector3(x, e.y - 0.05, e.z)); if (i < count - 1) pts.push(new THREE.Vector3(x + width / (count - 1) / 2, e.y - 0.16, e.z));
    }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.018, 6), new THREE.MeshStandardMaterial({ color: 0x1d3a1d })));
    return { g, bulbs, twinkle: (t) => bulbs.forEach((b, i) => (b.material.emissiveIntensity = 1.8 + 0.7 * Math.sin(t * 6 + i))) };
  };

  // ground, street, scatter
  const ground = new THREE.Mesh(new THREE.BoxGeometry(600, 1, 300), new THREE.MeshStandardMaterial({ color: 0x8fb873, roughness: 0.95 })); ground.position.y = -0.5; ground.receiveShadow = true; scene.add(ground);
  const street = ({ z = 14 } = {}) => {
    const road = new THREE.Mesh(new THREE.BoxGeometry(600, 0.05, 8), new THREE.MeshStandardMaterial({ color: 0x6c6f78, roughness: 0.7 })); road.position.set(0, 0.02, z); road.receiveShadow = true; scene.add(road);
    for (let x = -290; x < 300; x += 6) { const d = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.3), new THREE.MeshStandardMaterial({ color: 0xf2f2f2 })); d.position.set(x, 0.05, z); scene.add(d); }
    const walk = new THREE.Mesh(new THREE.BoxGeometry(600, 0.18, 2.2), new THREE.MeshStandardMaterial({ color: 0xdcd6cc, roughness: 0.9 })); walk.position.set(0, 0.09, z - 5); walk.receiveShadow = true; scene.add(walk);
  };

  // ---------------------------------------------------------------- characters
  const FACES = {}; ['neutral', 'smile', 'happy', 'smug', 'determined', 'sad', 'cry', 'shock', 'blink'].forEach((k) => (FACES[k] = drawFace(k)));
  const ACC = { beanie: 'Acc_Beanie', cap: 'Acc_Cap', hair: 'Acc_Hair', hairlong: 'Acc_HairLong', scarf: 'Acc_Scarf' };
  function character({ shirt = '#5aa6d6', pants = '#3a4a6a', skin = '#f3dcbc', hat = null, hatColor = '#d94a4a', hair = 'hair', hairColor = '#5a3a22', scarf = null, scale = 0.5 } = {}) {
    const root = cloneDeep(findIn(charG, 'Character')); shadowAll(root); root.scale.setScalar(scale); scene.add(root);
    recolor(root, 'Shirt', shirt); recolor(root, 'Pants', pants); recolor(root, 'Skin', skin);
    const J = {}; ['Hip_L', 'Hip_R', 'Shoulder_L', 'Shoulder_R', 'Neck', 'HatSocket'].forEach((n) => (J[n] = findIn(root, n)));
    const faceMesh = findIn(root, 'FaceDecal'); faceMesh.castShadow = false;
    faceMesh.material = new THREE.MeshStandardMaterial({ map: FACES.neutral, transparent: true, alphaTest: 0.05, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4 });
    const attach = (key, color, trim) => { const a = cloneDeep(findIn(accG, ACC[key])); shadowAll(a); a.position.set(0, 0, 0); recolor(a, 'Hat', color); recolor(a, 'Hair', color); recolor(a, 'Scarf', color); if (trim) recolor(a, 'HatTrim', trim); (key === 'scarf' ? J.Neck : J.HatSocket).add(a); if (key === 'scarf') a.position.set(0, 0, 0); return a; };
    if (hair) attach(hair, hairColor);
    if (hat) attach(hat, hatColor);
    if (scarf) attach('scarf', scarf);
    const rest = {}; Object.keys(J).forEach((k) => (rest[k] = J[k].rotation.clone()));
    const hands = { L: J.Shoulder_L, R: J.Shoulder_R };
    const held = [];
    const c = {
      root, J,
      face(k) { faceMesh.material.map = FACES[k] || FACES.neutral; faceMesh.material.needsUpdate = true; },
      // pose: angles in radians. arm x>0 raises the arm forward (toward the camera side), z spreads it out sideways
      pose(p = {}) {
        const s = (j, x = 0, y = 0, z = 0) => J[j].rotation.set(rest[j].x + x, rest[j].y + y, rest[j].z + z);
        s('Shoulder_L', -(p.armL || 0), 0, -(p.armLout || 0)); s('Shoulder_R', -(p.armR || 0), 0, p.armRout || 0);
        s('Hip_L', -(p.legL || 0)); s('Hip_R', -(p.legR || 0)); s('Neck', p.headX || 0, p.headY || 0, p.headZ || 0);
      },
      hold(propObj, hand = 'R', offset = [0, -1.95, 0.25], rot = [0, 0, 0]) { propObj.position.set(...offset); propObj.rotation.set(...rot); propObj.scale.setScalar(1 / scale); hands[hand].add(propObj); held.push(propObj); return propObj; },
      place(x, y, z, ry = 0) { root.position.set(x, y, z); root.rotation.set(0, ry, 0); },
      head() { return worldPos(J.Neck).add(new THREE.Vector3(0, 0.7 * scale * 1.0, 0)); },
    };
    return c;
  }
  // canned motions -> pose objects (combine with {...a, ...b})
  const moves = {
    idle: (t) => ({ armL: 0.05 * Math.sin(t * 2), armR: 0.05 * Math.sin(t * 2 + 1), headY: 0.05 * Math.sin(t * 0.9) }),
    walk: (t, speed = 1) => { const s = Math.sin(t * 7 * speed); return { legL: 0.6 * s, legR: -0.6 * s, armL: -0.5 * s, armR: 0.5 * s, headY: 0.03 * s }; },
    run: (t) => { const s = Math.sin(t * 12); return { legL: 0.9 * s, legR: -0.9 * s, armL: -0.9 * s, armR: 0.9 * s }; },
    wave: (t) => ({ armR: 2.8, armRout: 0.35 + 0.35 * Math.sin(t * 10), armL: 0.05 }),
    crossArms: () => ({ armL: 1.35, armR: 1.35, armLout: -0.8, armRout: -0.8 }),
    point: () => ({ armR: 1.55, armRout: 0.1 }),
    cheer: (t) => ({ armL: 2.9, armR: 2.9, armLout: 0.3 + 0.15 * Math.sin(t * 9), armRout: 0.3 + 0.15 * Math.sin(t * 9 + 1) }),
    reachUp: (t, hand = 'R') => (hand === 'R' ? { armR: 2.7 + 0.2 * Math.max(0, Math.sin(t * 14)), armL: 0.3 } : { armL: 2.7 + 0.2 * Math.max(0, Math.sin(t * 14)), armR: 0.3 }),
    sit: () => ({ legL: 1.57, legR: 1.57 }),
    shrug: () => ({ armL: 0.4, armR: 0.4, armLout: 0.5, armRout: 0.5, headZ: 0.12 }),
  };

  const focusOn = (dist, aperture) => { bokeh.uniforms.focus.value = dist; if (aperture != null) bokeh.uniforms.aperture.value = aperture; };
  const look = (pos, target, aperture = 0.003) => { camera.position.set(...pos); camera.lookAt(...target); focusOn(Math.hypot(pos[0] - target[0], pos[1] - target[1], pos[2] - target[2]), aperture); };
  const frame = (t) => { vig.uniforms.seed.value = Math.floor(t * 30) % 97; composer.render(); };

  return { THREE, renderer, scene, camera, composer, bokeh, vig, setLook, addLook, ground, setSky, hemi, sun, house, attic, prop, lights, street, character, moves, look, focusOn, frame, findIn, worldPos, FACES };
}
