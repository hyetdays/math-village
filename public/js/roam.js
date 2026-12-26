/* 집에서 지내는 동물 친구들의 하루: 방 안에 흩어져 돌아다니고, 가끔 제자리(방석, 연못)에서 쉬고, 사람이 다가오면 옆으로 비켜서 바라봅니다.
 * 자리는 이 기기에서만 정합니다(집 자료에는 놓은 자리만 있음). 꾸미는 동안에는 놓은 자리에 가만히 있습니다. 어항·수조·벌집 친구는 제집을 지킵니다. */
(() => {
const MV = window.MV, T = window.THREE, G = MV.game, { angLerp } = MV; if (!T || !G || !MV.Stroll) return; const PI = Math.PI, R = Math.random, hyp = Math.hypot;
let zone = null, list = [], clock = 0, lastMe = null; const seen = new Map();
const wipe = () => { list.forEach(p => { p.s?.drop(); }); list = []; zone = null; }, near = (p, x, z) => hyp(p.x - x, p.z - z);
/* 서 있을 수 있는 곳인가: 벽, 가구, 문과 계단 앞을 피합니다 */
const free = (x, z, r) => { const [W, D] = zone.size, q = { x, z }; if (Math.abs(x) > W / 2 - r - .08 || z < -D / 2 + r + .1 || z > D / 2 - r - .2 || (zone.floor === 1 && Math.abs(x) < 1.1 && z > D / 2 - 1.5) || (zone.bay && x > W / 2 - .95)) return false; MV.collide(q, r, zone.solids); return hyp(q.x - x, q.z - z) < .01; };
const clear = (a, b, r) => { const l = hyp(b.x - a.x, b.z - a.z), n = Math.ceil(l / .22); for (let i = 1; i <= n; i++) if (!free(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n, r * .9)) return false; return true; };
/* 다른 친구들과 고루 떨어진 자리. 카메라가 앞에서 보기 때문에 옆으로 떨어진 것을 더 쳐 줍니다 */
const roomy = (p, from) => { const [W, D] = zone.size; let best = null, bs = -1e9; for (let i = 0; i < 70; i++) { const x = (R() - .5) * W, z = (R() - .5) * D; if (!free(x, z, p.c.r)) continue; const s = Math.min(2.4, ...list.filter(o => o !== p && o.ax !== undefined).map(o => hyp((o.ax - x) * 1.35, o.az - z))) - (from ? .1 * hyp(from.x - x, from.z - z) : 0) - (hyp(G.me.x - x, G.me.z - z) < 1.3 ? 1 : 0); if (s > bs) { bs = s; best = { x, z }; } } return best; };
const start = Z => {
  wipe(); zone = Z; list = Z.pets.map((q, i) => ({ q, id: q.id, key: `${Z.id}:${q.id}:${i}`, look: MV.petLookKey(MV.petLookOf(Z.home, q.id)), c: MV.ROAM[q.id], x: q.x, z: q.z, rest: true, wait: 0, goal: null, look2: 0 }));
  list.forEach((p, i) => { const s = roomy(p, p.q) || { x: p.q.x, z: p.q.z }, was = seen.get(p.key); if (was && free(was.x, was.z, p.c.r)) Object.assign(s, was); p.ax = s.x; p.az = s.z; p.rest = !!p.c.flat && !was && i % 4 === 3; p.x = p.rest ? p.q.x : s.x; p.z = p.rest ? p.q.z : s.z; p.ry = (R() - .5) * 2; p.wait = 1 + R() * 5; });
};
const go = (p, t, v, home) => { p.goal = t; p.sp = v; p.stuck = 0; p.home = !!home; }, wake = p => { p.rest = false; p.x = p.q.x; p.z = p.q.z; p.s?.set(p.x, p.z, p.ry); if (p.s) p.s.poked = clock; };
/* 비켜 줄 자리: 사람에게서 멀고, 사람이 가는 길의 옆이고, 다른 친구와 겹치지 않는 가까운 곳. 카메라가 앞에서 보므로 사람 뒤에 숨지 않게 옆쪽을 먼저 고릅니다 */
const aside = (p, w) => {
  let best = null, bs = -1e9; const v = hyp(w.vx, w.vz); for (let i = 0; i < 16; i++) for (const d of [.7, 1.05, 1.45]) { const a = i * PI / 8, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (!free(x, z, p.c.r) || !clear(p, { x, z }, p.c.r)) continue; const m = hyp(x - w.x, z - w.z), off = v > .3 ? Math.abs((x - w.x) * w.vz - (z - w.z) * w.vx) / v : 1, others = Math.min(1.2, ...list.filter(o => o !== p).map(o => near(o, x, z))), s = Math.min(m, 1.7) * 1.4 + Math.min(off, 1.1) * 1.5 + others * 1.6 - d * .35 + Math.min(.9, Math.abs(x - w.x)) * .9; if (s > bs) { bs = s; best = { x, z }; } } return best;
};
const live = (p, dt, W) => {
  const w = W.reduce((b, o) => { const d = hyp(o.x - p.x, o.z - p.z); return !b || d < b.d ? { ...o, d } : b; }, null), L = .95 + p.c.r * .7, held = p.hold > clock; if (!w || w.d > 3.2 || held || p.flee) p.look2 = 0; if (!p.goal && !held && p.wait > .8 && list.some(o => o !== p && !o.rest && near(o, p.x, p.z) < .8)) p.wait = .8;
  if (w && !w.sit && !held && !p.flee) { const fx = w.x + w.vx * .4, fz = w.z + w.vz * .4; if (w.d < L || (hyp(w.vx, w.vz) > .4 && hyp(fx - p.x, fz - p.z) < L)) { if (p.rest) wake(p); const s = aside(p, w); if (s) { go(p, s, Math.max(1.7, p.c.v * 2)); p.flee = true; p.ax = s.x; p.az = s.z; } else p.goal = null; } }
  if (p.rest) { if ((p.wait -= dt) <= 0) { wake(p); p.wait = .5; } return; }
  let v = 0; if (p.goal && !held) {
    const g = p.goal, dx = g.x - p.x, dz = g.z - p.z, l = hyp(dx, dz), st = Math.min(l, p.sp * dt); if (l < .05) { if (p.home) { p.rest = true; p.wait = 18 + R() * 20; p.goal = null; return; } p.goal = null; p.flee = false; p.wait = 2.5 + R() * 6; } else {
      const q = { x: p.x + dx / l * st, z: p.z + dz / l * st }, crowd = !p.flee && list.some(o => o !== p && near(o, q.x, q.z) < .62 && near(o, q.x, q.z) < near(o, p.x, p.z)); if (!p.home) MV.collide(q, p.c.r * .85, zone.solids); const m = hyp(q.x - p.x, q.z - p.z);
      if (crowd || m < st * .3) { if ((p.stuck += dt) > .35) { p.goal = null; p.flee = false; p.wait = .6 + R() * 2; } } else { p.x = q.x; p.z = q.z; v = p.sp; p.ry = angLerp(p.ry, Math.atan2(dx, dz), 1 - Math.exp(-dt * (p.flee ? 14 : 7))); }
    }
  } else if (w && w.d < 2.7 && (p.look2 += dt) < 7) p.ry = angLerp(p.ry, Math.atan2(w.x - p.x, w.z - p.z), 1 - Math.exp(-dt * 4));   // 가까이 온 사람을 한동안 바라봄
  else if ((p.wait -= dt) <= 0) {
    p.wait = 3 + R() * 7; const k = R(); if (k < .13 && !W.some(o => hyp(o.x - p.q.x, o.z - p.q.z) < 1.6) && clearish(p)) go(p, { x: p.q.x, z: p.q.z }, p.c.v, true); else { if (k > .8) { const s = roomy(p); if (s) { p.ax = s.x; p.az = s.z; } } for (let i = 0; i < 8; i++) { const a = R() * PI * 2, d = .3 + R() * .8, t = { x: p.ax + Math.sin(a) * d, z: p.az + Math.cos(a) * d }; if (free(t.x, t.z, p.c.r) && clear(p, t, p.c.r) && !list.some(o => o !== p && near(o, t.x, t.z) < .95) && !W.some(o => hyp(o.x - t.x, o.z - t.z) < 1.25)) { go(p, t, p.c.v * (.8 + R() * .4)); break; } } }
  }
  p.s.v += (v - p.s.v) * (1 - Math.exp(-dt * 10)); if (p.s.v < .04) p.s.v = 0;
};
const clearish = p => p.c.flat && clear(p, { x: p.q.x, z: p.q.z }, .12);
const bed = (p, on) => { if (p.bed === on) return; p.bed = on; p.q.m.children.forEach(c => { if (c.name) c.visible = on; }); };
MV.homePets = () => (zone && !MV.deco.on ? list : []);   // 이름표를 붙일 때 씁니다
MV.steps.push((dt, Z, mode) => {
  clock += dt; if (mode !== 'play' || !Z.plot || !Z.home || !Z.pets?.length) { if (zone) { list.forEach(p => bed(p, true)); wipe(); seen.clear(); } return; }
  if (Z !== zone || list.length !== Z.pets.length || list.some((p, i) => p.q !== Z.pets[i])) { if (zone === Z) list.forEach(p => { if (!p.rest) seen.set(p.key, { x: p.x, z: p.z }); }); else seen.clear(); start(Z); }
  if (MV.deco.on) { list.forEach(p => { bed(p, true); if (p.s) p.s.root.visible = false; }); lastMe = null; return; }
  const me = G.me, W = [], add = (k, x, z, sit) => { const o = (lastMe ||= new Map()).get(k) || { x, z }; W.push({ x, z, vx: dt ? (x - o.x) / dt : 0, vz: dt ? (z - o.z) / dt : 0, sit }); lastMe.set(k, { x, z }); }; add('me', me.x, me.z, !!me.seat); G.others.forEach((o, k) => { if (o.zid === Z.id) add(k, o.x, o.z, !!o.d?.sit); });
  let made = false; list.forEach(p => {
    if (!p.s) { if (made) { bed(p, true); return; } made = true; p.s = new MV.Stroll(p.id, MV.petLookOf(Z.home, p.id)); p.s.set(p.x, p.z, p.ry); Z.scene.add(p.s.root); }   // 한 번에 하나씩 만들어 멈칫하지 않게
    live(p, Math.min(dt, .1), W); bed(p, p.rest); p.s.root.visible = !p.rest; if (!p.rest) { p.s.x = p.x; p.s.z = p.z; p.s.ry = p.ry; p.s.draw(dt, clock, Z); }
    const s = p.spot && Z.spots.includes(p.spot) ? p.spot : p.spot = Z.spots.find(o => o.item === p.id && !o.pal && near(p.q, o.x, o.z) < .01); if (s && !s.pal) { s.pal = p; const run = s.run; s.run = () => { run(); if (s.pal.s) s.pal.s.poked = clock; s.pal.hold = clock + 4; s.pal.goal = null; s.pal.flee = false; }; s.r = Math.max(1.75, p.c.r + 1.35); } if (s) { s.pal = p; s.x = p.x; s.z = p.z; }
  });
});
/* 돌아다니는 친구를 누르면 쓰다듬습니다 */
MV.taps.push(ray => { if (MV.deco.on || !zone) return false; let best = null, bd = 1e9; list.forEach(p => { if (p.rest || !p.s) return; const c = new T.Vector3(p.x, p.s.h * .42, p.z), d = ray.ray.distanceToPoint(c), l = c.distanceTo(ray.ray.origin); if (d < Math.max(.3, p.s.h * .4) && l < bd) { bd = l; best = p; } }); if (!best?.spot) return false; best.spot.run(); return true; });
})();
