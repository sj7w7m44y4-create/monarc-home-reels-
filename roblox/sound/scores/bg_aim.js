export const duration = (window.VO ? window.VO.total : 35);
export default (k, VO) => {
  const S = (i) => VO.lines[i].start, L = VO.lines;
  for (let i = 1; i < L.length - 1; i++) if (!/^Huss/.test(L[i].text) && ![2, 4, 6].includes(i)) k.play('swish', S(i) - 0.12, { gain: 0.26 });
  k.play('blip', S(1) + 0.2, { gain: 0.25 }); k.play('blip', S(1) + 0.8, { gain: 0.25 });          // the reticle locking on
  k.play('tick', S(2) + 0.85, { gain: 0.45, f: 2400 }); k.play('glitch', S(2) + 0.9, { gain: 0.4 }); k.play('buzz', S(2) + 0.95, { gain: 0.25 });
  k.play('tick', S(4) + 0.7, { gain: 0.45, f: 2300 }); k.play('error', S(4) + 0.75, { gain: 0.35 });
  k.play('tick', S(6) + 1.5, { gain: 0.5, f: 2100 });
  k.play('paper', S(12) + 0.3, { gain: 0.35 });
  k.play('success', S(13) + 1.0, { gain: 0.3, f: 'C6' });
  k.play('whoosh', L[L.length - 2].start - 0.15, { gain: 0.4 });
};
