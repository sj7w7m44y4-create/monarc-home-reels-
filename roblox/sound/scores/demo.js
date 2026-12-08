export const duration = 8.0;
export default (k, VO) => {
  const S = (i) => VO.lines[i].start;
  k.bed('room', 0, 8, { gain: 0.6 });
  for (let t = 0.1; t < 1.3; t += 0.3) k.play('tock', t, { gain: 0.35, f: 240 });          // footsteps off the porch
  k.play('pop', 1.45, { gain: 0.4, f: 700 });                                               // the wave
  k.play('swish', S(1) - 0.2, { gain: 0.5 });
  k.play('ding', S(1) + 0.2, { gain: 0.35, f: 'E6' });                                       // "tip"
  k.play('swish', S(2) - 0.2, { gain: 0.5 });
  [0, 0.42, 0.84, 1.26].forEach((d) => k.play('stamp', S(2) + 0.1 + d, { gain: 0.7 }));       // staple gun
  k.play('swish', S(3) - 0.2, { gain: 0.5 });
  k.play('click', S(3) + 0.3, { gain: 0.9, f: 1800 });                                        // clip
  k.play('success', S(3) + 0.55, { gain: 0.4, f: 'C6' });
};
