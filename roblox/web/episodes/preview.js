// Asset check: every model in one frame.
export default {
  duration: 1,
  async setup(S) {
    S.street();
    const h = S.house({ siding: '#e9d9c6' }); h.position.set(0, 0, 0);
    const L = S.lights(h);
    const a = S.character({ shirt: '#1d1d22', pants: '#3d5078', hat: 'beanie', hatColor: '#1d1d22', hatTrim: '#ffffff' }); a.place(-1.5, 0, 6.5);
    const b = S.character({ shirt: '#e8935a', hat: 'cap', hatColor: '#2f6fb0', hair: 'hair' }); b.place(1.2, 0, 6.8, -0.3);
    const c = S.character({ shirt: '#6fc28a', hair: 'hairlong', hairColor: '#a8642e', scarf: '#f0d24a' }); c.place(3.6, 0, 6.2, -0.5);
    const lad = S.prop('Ladder'); lad.position.set(-4, 0, 4.6); lad.rotation.x = -0.18; S.scene.add(lad);
    const t1 = S.prop('Pine'); t1.position.set(-8, 0, 3); S.scene.add(t1);
    const t2 = S.prop('Pine'); t2.position.set(8, 0, 2); t2.scale.setScalar(1.2); S.scene.add(t2);
    const bush = S.prop('Bush'); bush.position.set(-3, 0, 4.6); S.scene.add(bush);
    const mb = S.prop('Mailbox'); mb.position.set(5.5, 0, 8.2); S.scene.add(mb);
    b.hold(S.prop('StapleGun'), 'R');
    return (t) => {
      L.twinkle(t);
      a.face('smug'); a.pose(S.moves.crossArms()); b.face('happy'); b.pose(S.moves.wave(t)); c.face('smile'); c.pose(S.moves.idle(t));
      S.look([2, 4.5, 21], [0.5, 3.2, 3], 0.0015);
    };
  },
};
