export const duration = (window.VO ? window.VO.total : 20);
export default (k, VO) => {
  const S = (i) => VO.lines[i].start;
  for (let t = 0.3; t < S(1) - 0.2; t += 0.25) k.play('tock', t, { gain: 0.1, f: 520 });     // flapping shingles
  k.play('swish', S(1) - 0.15, { gain: 0.45 });
  [0.7, 0.98, 1.26, 1.54].forEach((d) => k.play('whoosh', S(1) + d, { gain: 0.3 }));         // tabs ripping off
  k.play('swish', S(2) - 0.15, { gain: 0.4 });
  k.play('swish', S(4) - 0.15, { gain: 0.45 });
  [1.1, 1.28, 1.46, 1.64].forEach((d) => k.play('tock', S(4) + d, { gain: 0.5, f: 1100 }));  // nails
  k.play('success', S(4) + 2.0, { gain: 0.35, f: 'C6' });
  k.play('whoosh', S(5) - 0.1, { gain: 0.5 });
  for (let t = S(6); t < S(7) - 0.2; t += 0.4) k.play('whoosh', t, { gain: 0.25 });
  k.play('ding', S(7) + 0.4, { gain: 0.35, f: 'E6' });
  k.play('whoosh', VO.lines[8].start - 0.15, { gain: 0.4 });
};
