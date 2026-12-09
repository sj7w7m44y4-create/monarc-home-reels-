export const duration = (window.VO ? window.VO.total : 20);
export default (k, VO) => {
  const S = (i) => VO.lines[i].start;
  for (let t = 0.4; t < S(1) - 0.2; t += 0.33) k.play('tock', t, { gain: 0.12, f: 500 });   // the flapping shingle
  k.play('swish', S(1) - 0.15, { gain: 0.45 });
  k.play('riser', S(1) + 0.3, { gain: 0.25 });                                              // the crack growing
  k.play('swish', S(2) - 0.15, { gain: 0.4 });
  k.play('click', S(3) - 0.05, { gain: 0.6, f: 1400 });                                     // flashlight on
  k.play('swish', S(4) - 0.15, { gain: 0.45 });
  k.play('thud', S(4) + 1.55, { gain: 0.55 });
  k.play('success', S(4) + 1.9, { gain: 0.35, f: 'C6' });
  k.play('pop', S(5) + 0.3, { gain: 0.5, f: 600 });                                        // raccoon pops out
  k.play('coin', S(6) + 1.3, { gain: 0.4 });                                                // rent paid
  k.play('ding', S(7) + 0.4, { gain: 0.35, f: 'E6' });
  k.play('whoosh', VO.lines[8].start - 0.15, { gain: 0.4 });
};
