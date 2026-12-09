// Monarc Home Improvement: "Tiny Diorama" explainer. How a free honest roof health report works.
// Load after three.js (window.THREE) and lib/stage.js. Registers the style and sets window.MONARC_STYLE.
(function () {
  const THREE = window.THREE, K = window.K;
  // ---------------------------------------------------------------- content
  // Three stops: the shop the owner drives out of, the roof he checks, and the honest report he hands over.
  const SIGNS = [
    { word: 'ON THE WAY', at: [-3.2, -2.9], h: 2.85 },      // on the shop roof
    { word: 'ROOF CHECKED', at: [2.45, -1.75], h: 2.05 },   // behind the road bend, left of the house
    { word: 'REPORT', at: [1.95, 1.45], h: 1.55 },          // on the lawn inside the last bend, left of the house
  ];
  const TILE = { w: 12.6, d: 8.2, r: 1.0 }, FLOOR = -3.5;
  const ROAD = [[-2.4, -1.7], [-1.2, -1.7], [0.0, -1.7], [1.0, -1.55], [1.75, -0.85], [1.8, 0.1], [1.15, 0.9], [0.75, 1.75], [1.25, 2.5], [2.3, 2.7], [3.6, 2.7], [5.0, 2.7], [6.38, 2.7]];
  const VAN_START_X = -1.0, VAN_STOP_X = 1.85;
  const SHOP = { x: -3.9, z: -1.8, w: 3.0, d: 3.0, h: 1.45 }, DOOR_Z = -1.7;
  const HOME = { x: 4.6, z: 0.5, w: 2.0, d: 1.9, h: 1.35 };
  const MAT = [4.6, 1.86];
  const LADDER = { base: [3.95, 0, 2.07], len: 1.78 };       // where the ladder stands against the front eave
  const OUT = [2.45, 2.2], FOOT = [3.95, 2.27], HAND = [4.85, 2.3], OWNER_HOME = [5.32, 2.25];

  // paints: neutrals, greens, earth, and ONE accent (Monarc gold) for the owner, his truck and the finished signs
  const PAL = {
    backdrop: '#b4d2de', overcast: '#a4b3c0', grass: '#9fc47c', leaf: ['#5fa574', '#3f866c', '#84ba6b'], trunk: '#8b5b3e',
    earth: ['#5c4135', '#8f6248', '#c9955f', '#7c7f8e'], stone: ['#a9a9b0', '#d9cdb8', '#8d8f9c'],
    cream: '#f6ebd8', slate: '#44718a', mustard: '#d9825a', accent: '#f2b33d', glass: '#2c4658', dark: '#272b36',
    road: '#6e7080', kraft: '#cb9c68', skin: '#f2c8a2', smoke: '#ffffff', water: '#8fd0e0', lampGlow: '#ffc56e',
    shingle: '#4d5361', worn: '#2a2d35', cloud: '#e4e8ee', alu: '#c6cad2', umbrella: '#d9825a',
  };
  const FONT = '600 160px "Fredoka"', SCRIPT = '400 160px "Kaushan Script"';
  const TRUCK = '#17191d', TRIM = '#8f96a1';

  // ---------------------------------------------------------------- one schedule for picture and sound
  const T = {
    lampsOn: 0.55, go: 0.85, arrive: 3.85,
    rollDown: [1.15, 1.85],
    out: 4.0, lift: [4.05, 4.7],
    hop1: 4.28, hopLen: 0.36,
    climb: [4.72, 5.3], rungs: 5,
    roofHop: 5.34, roofLen: 0.3,
    bow: [5.72, 6.25], flag: 6.02,
    backHop: 6.55, down: [6.9, 7.4],
    hop2: 7.45, hand: [7.82, 8.12],
    rainStop: 6.9, clear: [7.0, 8.8],
    umbrella: [8.3, 8.55], lamp: 8.45, lights: 8.6,
    cheer: [8.7, 9.0],
  };
  const FLIPS = [1.5, 6.3, 8.2];
  const ANIM = 10.5, DURATION = 13.5;   // the motion is timed on ANIM; the last 1.5 s holds the picture while the tile keeps turning
  // vertical ad layout (9:16, safe inside a 4:5 centre crop: y 285..1635, and clear of the Reels buttons below 1440)
  const AD = {
    hook: { t: [0.0, 3.2], lines: ['How many years', 'does your roof', 'have left?'], sub: 'Clark County, WA' },
    banner: { t: [3.0, DURATION + 1], text: 'FREE Roof Health Report · Clark County' },
    captions: [
      { t: [3.9, 6.85], lines: ['The owner comes out himself.', 'No salespeople.'] },
      { t: [7.05, 10.55], lines: ['Free, honest roof health report', "even if nothing's wrong"] },
    ],
    end: { t: [10.6, DURATION + 1], title: 'Tap \u201cGet Quote\u201d below', l2: '30 seconds · No salespeople', l3: 'or call 360-889-2532', l4: 'Owner-operated · WA Lic. MONARH*753Q4' },
  };
  const CAPTIONS = [
    { t: [0.15, 3.7], text: 'How long will your roof last? · Clark County, WA' },
    { t: [3.9, 6.85], text: 'The owner comes out. No salespeople.' },
    { t: [7.05, DURATION + 1], text: 'Free honest roof health report', sub: 'Owner-operated · Monarc Home · 360-889-2532' },
  ];
