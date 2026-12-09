export const duration = (window.VO ? window.VO.total : 45);
export default (k, VO) => {
  const S = (i) => VO.lines[i].start;
  for (let i = 1; i < VO.lines.length - 1; i++) if (!/^Huss/.test(VO.lines[i].text)) k.play('swish', S(i) - 0.12, { gain: 0.28 });
  k.play('coin', S(1) + 0.3, { gain: 0.3 }); k.play('coin', S(1) + 0.5, { gain: 0.25 });
  k.play('coin', S(3) + 0.5, { gain: 0.28 }); k.play('coin', S(3) + 1.0, { gain: 0.28 });
  k.play('stamp', S(6) + 0.45, { gain: 0.4 }); k.play('jump', S(6) + 1.4, { gain: 0.25 });
  k.play('pop', S(8) + 1.1, { gain: 0.35 });
  k.play('paper', S(14) + 0.3, { gain: 0.35 });
  k.play('ding', S(16) + 0.2, { gain: 0.3, f: 'E6' });
  k.play('pop', S(17) + 0.3, { gain: 0.35 });
  k.play('whoosh', VO.lines[VO.lines.length - 2].start - 0.15, { gain: 0.4 });
};
