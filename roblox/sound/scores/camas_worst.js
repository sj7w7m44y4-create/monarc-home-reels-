export const duration = (window.VO ? window.VO.total : 38);
export default (k, VO) => {
  const S = (i) => VO.lines[i].start, L = VO.lines;
  for (let i = 1; i < L.length - 1; i++) if (!/^Huss/.test(L[i].text) && i !== 3) k.play('swish', S(i) - 0.12, { gain: 0.26 });
  k.play('stamp', S(1) + 0.1, { gain: 0.3 });
  const tc = L[3].start + (L[3].end - L[3].start) * 0.68; k.play('impact', tc + 0.05, { gain: 0.55 }); k.play('thud', tc + 0.35, { gain: 0.5 });
  k.play('impact', S(4) + 1.2, { gain: 0.5 }); k.play('shutter', S(5) + 0.3, { gain: 0.35 }); k.play('shutter', S(5) + 0.9, { gain: 0.35 });
  k.play('whoosh', S(6) + 0.6, { gain: 0.5 }); k.play('riser', S(6) + 0.7, { gain: 0.25 });
  for (let j = 0; j < 4; j++) k.play('jump', S(7) + 0.1 + j * 0.57, { gain: 0.25 });
  k.play('stamp', S(10) + 0.9, { gain: 0.45 });
  k.play('paper', S(12) + 0.3, { gain: 0.35 });
  k.play('bell', S(13) + 0.6, { gain: 0.25 });
  k.play('thud', S(15) + 0.4, { gain: 0.3 });
  k.play('whoosh', L[L.length - 2].start - 0.15, { gain: 0.4 });
};
