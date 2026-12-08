// Pipeline test: Logan walks out, waves, gives a roofing tip. Shots are timed to the voice lines in window.VO.
import { camPath, seg, lerp, ease, easeOut } from '../engine.js';

export default {
  duration: 8.0,
  async setup(S, VO) {
    const L = VO.lines, st = (i) => L[i].start;
    S.street();
    const mine = S.house({ siding: '#efe6d8', roof: '#3b3d45', door: '#2b2b30' });
    const next = S.house({ siding: '#cfe0ea', roof: '#5a4a40', door: '#8a4a2e' }); next.position.x = 13;
    const far = S.house({ siding: '#f0d9c0', roof: '#4a5263' }); far.position.x = -13;
    const lights = [S.lights(mine), S.lights(far)];
    [[-7, 1], [7, 0.5], [19, 1.5], [-19, -1]].forEach(([x, z]) => { const p = S.prop('Pine'); p.position.set(x, 0, z); S.scene.add(p); });
    [[-3.2, 4.4], [3.2, 4.4]].forEach(([x, z]) => { const b = S.prop('Bush'); b.position.set(x, 0, z); S.scene.add(b); });
    const mb = S.prop('Mailbox'); mb.position.set(4.6, 0, 8.4); S.scene.add(mb);

    const logan = S.character({ shirt: '#1d1d22', pants: '#3d5078', hat: 'beanie', hatColor: '#1d1d22', hair: 'hair', hairColor: '#4a3020' });
    const clip = logan.hold(S.prop('Clip'), 'R', [0, -2.0, 0.3], [Math.PI / 2, 0, 0]);
    const nb = S.character({ shirt: '#6fc28a', pants: '#6b4a2b', hat: 'beanie', hatColor: '#d94a4a', scarf: '#f0d24a' });
    nb.hold(S.prop('StapleGun'), 'R', [0, -2.0, 0.2], [Math.PI / 2, 0, 0]);
    const lad = S.prop('Ladder'); lad.position.set(13 + 1.4, 0, 5.7); lad.rotation.x = -0.2; S.scene.add(lad);
    nb.place(13 + 1.4, 2.35, 5.15, Math.PI);

    const cam = camPath([
      [0, [0.6, 2.6, 16], [0, 2.2, 5]],
      [st(1) - 0.2, [0.3, 2.4, 12.5], [0, 2.1, 6.5]],
    ]);
    return (t) => {
      lights.forEach((l) => l.twinkle(t));
      // Logan walks out from the porch, stops, waves
      const walkEnd = 1.3, z = lerp(4.6, 7.0, easeOut(seg(t, 0, walkEnd)));
      logan.place(0, 0, z, 0);
      let pose = t < walkEnd ? S.moves.walk(t) : S.moves.idle(t);
      clip.visible = false;
      if (t >= walkEnd && t < st(1)) pose = { ...pose, ...S.moves.wave(t) };
      logan.face(t < 1.0 ? 'smile' : 'happy');
      // neighbour on the ladder, stapling away
      nb.pose({ ...S.moves.reachUp(t), headY: 0 }); nb.face('happy');

      if (t < st(1) - 0.15) {                                   // "Hey. I'm Logan, with Monarc Home."
        const [p, q] = cam(t); S.look(p, q, 0.0025);
      } else if (t < st(2) - 0.12) {                            // "Quick roofing tip."  close on the face
        const f = seg(t, st(1) - 0.15, st(2) - 0.12);
        pose = { ...S.moves.idle(t), armR: 2.3, armRout: 0.1 }; logan.face('smile');
        S.look([0.15, 2.45, lerp(10.6, 10.2, f)], [0, 2.35, 7], 0.006);
      } else if (t < st(3) - 0.12) {                            // "Don't staple your Christmas lights."  the neighbour
        const f = seg(t, st(2) - 0.12, st(3) - 0.12);
        S.look([13 + 4.2 - f * 0.6, 3.2, 9.6], [13 + 1.2, 4.2, 4.8], 0.004);
      } else {                                                  // "Use clips."  Logan holds up a clip
        const f = seg(t, st(3) - 0.12, 8.0);
        clip.visible = true; pose = { ...S.moves.idle(t), armR: lerp(0.3, 2.4, easeOut(seg(t, st(3) - 0.1, st(3) + 0.35))), armRout: 0.15 }; logan.face('happy');
        S.look([1.4, 2.9, lerp(13.2, 12.4, ease(f))], [0.45, 2.75, 7], 0.004);
      }
      logan.pose(pose);
    };
  },
};
