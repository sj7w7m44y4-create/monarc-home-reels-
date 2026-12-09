import { loadKit2, THREE } from '../towns.js';
export default { duration: 3, async setup(S) {
  const K = await loadKit2(S); S.setLook('day');
  const r = K.get('M_Ranch', { Siding: '#c9b48f' }); r.position.set(0, 0, 0);
  const c = K.get('M_Craftsman', { Siding: '#4d6b4f' }); c.position.set(20, 0, -2);
  const b = K.get('M_Barn'); b.position.set(-18, 0, -6);
  const room = K.get('M_Room'); room.position.set(-200, 0, 0);
  const couch = K.get('M_Couch'); couch.position.set(-200, 0, -1.5); const tv = K.get('M_TV'); tv.position.set(-200, 1.2, 2.5); tv.rotation.y = Math.PI; const st = K.get('M_TVStand'); st.position.set(-200, 0, 2.5);
  const bed = K.get('M_Bed'); bed.position.set(-196, 0, 1); const tree = K.get('M_XmasTree'); tree.position.set(-204, 0, 2);
  const tr = K.get('M_Trampoline'); tr.position.set(10, 0, 12); const cam = K.get('M_CameraTripod'); cam.position.set(6, 0, 12);
  const tb = K.get('M_DiningTable'); tb.position.set(-200, 0, 12); const tk = K.get('M_Turkey'); tk.position.set(-200, 1.68, 12);
  const lap = K.get('M_Desk'); lap.position.set(-194, 0, 12); const l2 = K.get('M_Laptop'); l2.position.set(-194, 1.82, 12);
  return (t) => {
    if (t < 1) S.look([4, 9, 34], [4, 4, 0], 0.001);
    else if (t < 2) { S.setLook('interior'); S.look([-199, 4.5, -9], [-200, 2, 2], 0.001); }
    else { S.setLook('interior'); S.look([-197, 5, 20], [-197, 1.5, 12], 0.001); }
  };
} };
