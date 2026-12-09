export const duration = (window.VO ? window.VO.total : 20);
export default (k, VO) => {
  const S = (i) => VO.lines[i].start;
  for (let t = 0.6; t < S(1) - 0.2; t += 0.75) k.play('tock', t, { gain: 0.25, f: 900 });      // drip into the bucket
  k.play('swish', S(1) - 0.15, { gain: 0.45 });
  [0.3, 0.8, 1.3].forEach((d) => k.play('tick', S(1) + d + 0.7, { gain: 0.3, f: 2200 }));     // drops into the hole
  k.play('swish', S(2) - 0.15, { gain: 0.4 });
  k.play('swish', S(4) - 0.15, { gain: 0.45 });
  k.play('thud', S(4) + 0.85, { gain: 0.6 });                                                  // new shingle lands
  k.play('success', S(4) + 1.4, { gain: 0.35, f: 'C6' });
  k.play('whoosh', S(5) - 0.1, { gain: 0.4 });
  for (let t = S(5); t < S(6); t += 0.6) k.play('tock', t, { gain: 0.15, f: 700 });
  for (let t = S(6); t < S(7) - 0.1; t += 0.12) k.play(Math.round(t / 0.12) % 4 === 0 ? 'thud' : 'tock', t, { gain: 0.35, f: 300 + (Math.round(t / 0.12) % 3) * 120 });   // bucket drums
  k.play('ding', S(7) + 0.4, { gain: 0.35, f: 'E6' });
  k.play('whoosh', VO.lines[8].start - 0.15, { gain: 0.4 });
};
