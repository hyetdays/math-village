/* 우다다 달리기: 발밑에서 이는 먼지. 나와 친구 모두, 빠르기가 FAST를 넘으면 달리는 것으로 봅니다(avatar.js의 달리는 몸짓도 같은 기준) */
(() => {
'use strict';
const MV = window.MV, T = THREE, N = 150, FAST = 7.6, bits = Array.from({ length: N }, () => ({ t: 9 })); let mesh = null, next = 0; const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), state = new WeakMap();
const make = () => { const g = new T.IcosahedronGeometry(1, 2), m = new T.MeshLambertMaterial({ color: '#fffaf0', emissive: '#8b8474', transparent: true, opacity: .78, depthWrite: false }); mesh = new T.InstancedMesh(g, m, N); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = false; mesh.count = 0; };
const rnd = k => (Math.random() - .5) * k;
const puff = (x, y, z, vx, vz, s) => { const b = bits[next = (next + 1) % N]; Object.assign(b, { t: 0, d: .4 + Math.random() * .3, x, y, z, vx, vz, s: s * (.8 + Math.random() * .5), up: .5 + Math.random() * .5 }); };
MV.FAST = FAST;
/* l: [{ x, y, z, ry, v, big, key }]. 달리는 동안 뒤꿈치에서 폴폴, 멈출 때 앞으로 한 번 크게 */
MV.dust = (dt, scene, l) => {
  let any = false; l.forEach(o => {
    const q = state.get(o.key) || { w: 0, on: false, side: 1 }; state.set(o.key, q); const on = o.v > FAST, sx = Math.sin(o.ry), sz = Math.cos(o.ry);
    /* 발을 디딜 때마다(거리 기준이라 느린 기기에서도 고르게) 작은 뭉치 셋 */
    if (on) for (q.w += Math.min(1.2, o.v * dt); q.w > .42; q.w -= .42) { q.side = -q.side; const a = q.side * .15 * o.big, b = .25 + q.w; for (let i = 0; i < 3; i++) puff(o.x - sx * b * o.big + sz * a + rnd(.2), o.y + .05 + i * .035, o.z - sz * b * o.big - sx * a + rnd(.2), -sx * 1.1 + rnd(1.1), -sz * 1.1 + rnd(1.1), (.105 - i * .014) * o.big); }
    if (q.on && !on) for (let i = 0; i < 12; i++) { const a = (i - 5.5) * .24; puff(o.x + sx * .35 + rnd(.15), o.y + .05 + (i % 3) * .04, o.z + sz * .35 + rnd(.15), Math.sin(o.ry + a) * 2.4, Math.cos(o.ry + a) * 2.4, .11 * o.big); } q.on = on;
  });
  if (bits.every(b => b.t > 1)) { if (mesh) mesh.visible = false; return any; }
  if (!mesh) make(); if (mesh.parent !== scene) { bits.forEach(b => { if (mesh.parent) b.t = 9; }); scene.add(mesh); } let n = 0;
  bits.forEach(b => { if ((b.t += dt / (b.d || 1)) > 1) return; const u = b.t, drag = 1 - Math.exp(-u * 2.6), s = b.s * Math.sin(Math.min(1, u * 1.35 + .28) * Math.PI) ** .8 * (1 + u * .9); P.set(b.x + b.vx * drag * .5, b.y + b.up * u * .5, b.z + b.vz * drag * .5); S.setScalar(Math.max(.001, s)); mesh.setMatrixAt(n++, M.compose(P, Q, S)); });
  mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = true; return true;
};
})();
