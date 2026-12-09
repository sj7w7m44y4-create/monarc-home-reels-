export const duration = (window.VO ? window.VO.total : 48);
export default (k, VO) => {
  const S = (i) => VO.lines[i].start, L = VO.lines;
  for (let i = 1; i < L.length - 1; i++) if (!/^Huss/.test(L[i].text)) k.play('swish', S(i) - 0.12, { gain: 0.28 });
  [0.9, 1.35, 1.8].forEach((d, i) => k.play('pop', S(0) + d, { gain: 0.3 + i * 0.05 }));
  k.play('sparkle', S(1) + 0.3, { gain: 0.3 });
  k.play('tick', S(2) + 1.3, { gain: 0.4, f: 2400 }); k.play('tick', S(3) + 1.1, { gain: 0.4, f: 2200 });
  k.play('jump', S(4) + 0.2, { gain: 0.25 });
  const sp = L[6].end - L[6].start; [0.08, 0.28, 0.48].forEach((d) => k.play('thud', S(6) + sp * d + 0.2, { gain: 0.4 }));
  k.play('paper', S(7) + 1.2, { gain: 0.35 });
  k.play('stamp', S(8) + 1.0, { gain: 0.4 });
  k.play('ding', S(9) + 0.3, { gain: 0.3, f: 'E6' });
  k.play('paper', S(15) + 0.3, { gain: 0.35 });
  k.play('success', S(18) + 0.5, { gain: 0.3, f: 'C6' });
  k.play('pop', S(20) + 0.25, { gain: 0.35 });
  k.play('whoosh', L[L.length - 2].start - 0.15, { gain: 0.4 });
};
