// Sound effects for "In this town — Christmas lights". Voice and Logan's huss come from vo.wav; these sit under it.
export const duration = 17.46;
export default (k, VO) => {
  const S = (i) => VO.lines[i].start;
  for (let t = 0.5; t < S(1) - 0.2; t += 0.42) k.play('stamp', t, { gain: 0.32 });               // staple guns up and down the street
  k.play('swish', S(1) - 0.15, { gain: 0.45 });
  k.play('impact', S(1) + 0.45, { gain: 0.8 });                                                  // staple slams in
  k.play('tick', S(1) + 1.2, { gain: 0.3, f: 2400 });                                            // the drop
  k.play('swish', S(2) - 0.15, { gain: 0.4 });
  k.play('swish', S(4) - 0.15, { gain: 0.45 });
  [0, 0.22, 0.44].forEach((d) => k.play('click', S(4) + 0.2 + d, { gain: 0.8, f: 1800 }));      // clips snap on
  k.play('success', S(4) + 1.2, { gain: 0.35, f: 'C6' });
  k.play('thud', S(5) - 0.05, { gain: 0.5 });                                                    // January
  for (let t = S(5); t < S(6) - 0.1; t += 0.05) k.play('tick', t, { gain: 0.05, f: 3000 + (t * 9301 % 1) * 2000 });   // rain
  for (let t = S(6) + 0.1; t < S(7) - 0.1; t += 0.3) k.play('blip', t, { gain: 0.18, f: 900 });  // drips
  k.play('ding', S(7) + 0.45, { gain: 0.35, f: 'E6' });                                          // "dry"
  k.play('whoosh', 14.85, { gain: 0.4 });                                                         // end card
};
