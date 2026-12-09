export const duration = (window.VO ? window.VO.total : 20);
export default (k, VO) => {
  const S = (i) => VO.lines[i].start;
  k.play('swish', S(1) - 0.15, { gain: 0.45 });
  k.play('tick', S(1) + 0.7, { gain: 0.25, f: 1800 });
  k.play('tick', S(1) + 1.2, { gain: 0.3, f: 2400 });              // the drop
  k.play('swish', S(2) - 0.15, { gain: 0.4 });
  k.play('swish', S(4) - 0.15, { gain: 0.45 });
  k.play('success', S(4) + 1.4, { gain: 0.35, f: 'C6' });
  k.play('whoosh', S(5) - 0.1, { gain: 0.4 });
  for (let t = S(6); t < S(7) - 0.1; t += 0.06) k.play("tick", t, { gain: 0.06, f: 2600 });   // splashing
  k.play('ding', S(7) + 0.4, { gain: 0.35, f: 'E6' });
  k.play('whoosh', VO.lines[8].start - 0.15, { gain: 0.4 });
};
