import { loadKit2, screenTex } from '../towns.js';
export default { duration: 1, async setup(S) {
  const K = await loadKit2(S); S.setLook('day');
  const tv = K.get('M_TV'); tv.position.set(0, 0, 0); const lap = K.get('M_Laptop'); lap.position.set(4, 0, 0);
  const d = (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#c00'; c.font = '900 80px Arial'; c.fillText('ABC', 20, 100); c.fillStyle = '#00c'; c.fillRect(0, h - 40, 80, 40); };
  screenTex(tv, 'Screen', d).update(0); screenTex(lap, 'LaptopScreen', d).update(0);
  return (t) => { S.look([2, 1.4, 12], [2, 1.0, 0], 0.0005); };
} };
