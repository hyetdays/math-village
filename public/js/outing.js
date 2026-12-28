/* 산책하는 동물 친구: 집에도 없고 데리고 다니지도 않는 친구는 섬을 혼자 돌아다닙니다.
 * 어느 섬에서 산책하는지(pets[id].w = [섬, 떠난 때(초), x, z])만 서버에 남고, 걷는 길은 주인·동물·날짜로 정해지는 난수로 각자 계산합니다.
 * 그래서 서버에 아무것도 더 보내지 않아도 모두에게 같은 자리에서 보입니다. w가 없으면 자기 집이 있는 섬의 집 앞에서 시작합니다. */
(() => {
const MV = window.MV, T = window.THREE, G = MV.game, { net, ui, angLerp } = MV; if (!T || !G || !MV.Stroll) return;
const V = G.village, hyp = Math.hypot, TAU = Math.PI * 2, J = (w, a, b) => w + MV.josa(w, a, b), now = () => (Date.now() + (MV.clockGap || 0)) / 1000, SHOW = 14, FAR = 34, LEGS = 22;
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h | 0; }, traits = id => MV.ROAM[id] || { r: .3, v: .7 };
/* 지금 있는 곳을 적은 산책 기록. 바깥이면 내 옆에서, 다른 사람 집이면 그 섬에서, 가게나 카페 안이면 그 섬의 카페 앞에서 시작합니다 */
MV.outHere = () => { const Z = G.me.zone, t = Math.floor(now()); if (Z === V) return [V.town, t, Math.round(G.me.x * 10) / 10, Math.round(G.me.z * 10) / 10]; if (Z.sea) return [MV.isleOf(net.me.home?.plot || 1), t]; return [Z.hall || (Z.plot ? MV.isleOf(Z.plot) : V.town), t]; };
MV.outAt = (h, id) => { const w = h?.pets?.[id]?.w; return Array.isArray(w) && w[0] ? w[0] : MV.isleOf(h?.plot || 1); };
const isOut = (h, id) => h.pal !== id && MV.stock(h, id) > 0;

/* ---------- 걷는 길 ---------- */
const Q = { x: 0, z: 0 }, free = (x, z, r) => { for (const s of V.solids) { if (s.off) continue; if (s.r ? (x - s.x) ** 2 + (z - s.z) ** 2 < (s.r + r) ** 2 : x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r) return false; } const d = hyp(x, z); if (d > V.design.R(Math.atan2(z, x)) + .6) return false; Q.x = x; Q.z = z; return !V.door(Q); };
const clear = (a, x, z, r) => { const n = Math.ceil(hyp(x - a.x, z - a.z) / .3); for (let i = 1; i <= n; i++) if (!free(a.x + (x - a.x) * i / n, a.z + (z - a.z) * i / n, r)) return false; return true; };
const nearFree = (x, z, r) => { for (let d = 0; d < 14; d += .5) for (let i = 0, n = d ? Math.ceil(d * 5) : 1; i < n; i++) { const a = i / n * TAU, u = x + Math.sin(a) * d, v = z + Math.cos(a) * d; if (free(u, v, r)) return { x: u, z: v }; } return null; };
/* 갈 곳을 차례로 정해 멀리까지 갔다가 같은 길로 돌아오는 한 바퀴. 곳마다 잠깐씩 쉽니다. 하루에 한 번 새 길이 됩니다 */
const plan = (o, id, w, day) => {
  const c = traits(id), r = c.r + .12, R = MV.seeded(hash(`${o.id}/${id}/${w[0]}/${w[1] || 0}/${day}`)), f = w.length > 3 ? { x: w[2], z: w[3] } : (o.h.plot && V.front(o.h.plot)) || { x: 2.5 + R() * 3, z: 7 }, s = nearFree(f.x + (w.length > 3 ? 0 : (R() - .5) * 2.4), f.z + (w.length > 3 ? .5 : R() * 1.5), r); if (!s) return null;
  const P = [s]; let dir = R() * TAU; for (let i = 0; i < LEGS; i++) { const a = P[P.length - 1]; let ok = false; for (let k = 0; k < 26 && !ok; k++) { const q = dir + (R() - .5) * (1.3 + k * .24), d = (2.6 + R() * 5) * (k > 14 ? .4 : 1), x = a.x + Math.sin(q) * d, z = a.z + Math.cos(q) * d; if (free(x, z, r + .1) && clear(a, x, z, r)) { P.push({ x, z }); dir = q; ok = true; } } if (!ok) dir += Math.PI; }
  const all = [...P, ...P.slice(1, -1).reverse()], v = c.v * 1.1, L = []; let t = 0; all.forEach((a, i) => { const b = all[(i + 1) % all.length], rest = 1.5 + R() * R() * 11, l = hyp(b.x - a.x, b.z - a.z); L.push({ a, b, t, rest, go: l / v, ry: Math.atan2(b.x - a.x, b.z - a.z) }); t += rest + l / v; }); return { L, T: t };
};
const at = (p, t) => { const u = ((t % p.T) + p.T) % p.T; let i = 0, j = p.L.length - 1; while (i < j) { const m = (i + j + 1) >> 1; if (p.L[m].t <= u) i = m; else j = m - 1; } const l = p.L[i], k = u - l.t - l.rest; if (k <= 0) return { x: l.a.x, z: l.a.z, ry: null, i }; const f = l.go ? k / l.go : 1; return { x: l.a.x + (l.b.x - l.a.x) * f, z: l.a.z + (l.b.z - l.a.z) * f, ry: l.ry, i }; };

/* ---------- 섬에 나와 있는 친구들 ---------- */
const pets = new Map(); let town = 0, still = 0, listT = 0, clock = 0, count = -1, seek = null, spot = null; const wipe = () => { pets.forEach(p => p.s?.drop()); pets.clear(); };
const drop = p => { p.s?.drop(); p.s = null; };
const list = () => {
  const have = new Set(); net.homes.forEach(o => { const h = o.h; if (!h?.pets || (!o.me && MV.hidden?.(o.id))) return; for (const id in h.pets) if (MV.PETS[id] && h.own[id] && isOut(h, id) && MV.outAt(h, id) === town) {
    const w = Array.isArray(h.pets[id].w) && h.pets[id].w[0] ? h.pets[id].w : [town, 0], key = `${o.id}:${id}`, way = `${w.join()}/${Math.floor((now() - (w[1] || 0)) / 86400)}/${o.h.plot}/${count}`; have.add(key); let p = pets.get(key); if (!p) pets.set(key, p = { key, id, lag: 0, held: 0, look: 0 }); const look = MV.petLookKey(h.pets[id].l); if (p.lk !== look) { drop(p); p.lk = look; } Object.assign(p, { o, me: o.me, name: h.pets[id].n || '', l: h.pets[id].l, w }); if (p.way !== way) { p.way = way; p.path = undefined; } }
  }); pets.forEach((p, k) => { if (!have.has(k)) { drop(p); pets.delete(k); } });
};
MV.outPets = () => (G.me.zone === V ? [...pets.values()].filter(p => p.s?.root.visible) : []);
const ask = p => { const n = p.name || MV.item(p.id).n, home = () => net.me.home; MV.petPoke(p); p.s.poked = clock; ui.talk(n, `${J(n, '이', '가')} ${MV.isle(town).n}에서 신나게 산책하고 있어요!`, [['데리고 다니기', () => { if (MV.petWalk(p.id)) { ui.toast(`${J(n, '이', '가')} 뒤를 졸졸 따라와요!`, 4000); MV.sfx('ok'); } }], ['집으로 부르기', () => { if (home() && MV.petHome(home(), p.id)) { ui.toast(`${J(n, '이', '가')} 집에 갔어요`, 3500); MV.sfx('ok'); } }, 'plain']]); };
/* ‘보러 가기’: 그 섬으로 가서 친구 앞까지 걸어갑니다 */
MV.outSeek = id => { const h = net.me.home; if (!h) return; const n = MV.outAt(h, id); seek = { id, n, t: 0 }; if (G.me.zone === V && V.town === n) return; G.sail(n, 'c'); };
MV.steps.push((dt, Z, mode) => {
  clock += dt; if (spot) spot.off = true; if (mode !== 'play' || Z !== V) { if (Z !== V) { still = 0; if (pets.size) wipe(); town = 0; } return; }
  if (town !== V.town) { wipe(); town = V.town; still = 0; listT = 0; } if ((still += dt) < .7) return; if ((listT -= dt) < 0) { listT = .8; count = V.solids.length; list(); }
  const me = G.me, t = now(), big = 1 + MV.over * 1.7, who = [{ x: me.x, z: me.z }]; G.others.forEach(o => { if (o.zid === Z.id) who.push({ x: o.x, z: o.z }); });
  /* 길 계산과 모습 만들기는 한 번에 하나씩만 해서 멈칫하지 않게 합니다 */ let busy = false; const L = [];
  pets.forEach(p => {
    if (p.path === undefined) { if (busy) return; busy = true; p.path = plan(p.o, p.id, p.w, Math.floor((t - (p.w[1] || 0)) / 86400)); } if (!p.path) return;
    const u = t - (p.w[1] || 0), q = at(p.path, u - p.lag), w = who.reduce((b, o) => { const d = hyp(o.x - q.x, o.z - q.z); return !b || d < b.d ? { ...o, d } : b; }, null), c = traits(p.id);
    /* 가까이 온 사람을 만나면 멈춰서 바라보다가, 조금 빨리 걸어서 제자리를 따라잡습니다 */
    if (w.d > 3) p.look = 0; const meet = p.held > clock || (w.d < 1.5 + c.r && p.look < (p.me ? 15 : 7) && p.lag < 60); if (w.d < 2.4 + c.r) p.look += dt; p.lag = meet ? p.lag + dt : Math.max(0, p.lag - dt * .8);
    const n = meet ? at(p.path, u - p.lag) : q; p.nx = n.x; p.nz = n.z; p.d = hyp(n.x - me.x, n.z - me.z); p.face = meet || (n.ry === null && w.d < 2.6 && p.look < 7) ? Math.atan2(w.x - n.x, w.z - n.z) : n.ry; L.push(p);
  });
  L.sort((a, b) => a.d - b.d); L.forEach((p, i) => {
    const on = i < SHOW && p.d < FAR + MV.over * 70 && !MV.deco.on; if (!on) { if (p.s) { p.s.root.visible = false; if (i > SHOW * 2) drop(p); } return; }
    if (!p.s) { if (busy) return; busy = true; p.s = new MV.Stroll(p.id, p.l); p.s.set(p.nx, p.nz, p.face ?? 0); Z.scene.add(p.s.root); } const s = p.s; s.root.visible = true; if (hyp(s.x - p.nx, s.z - p.nz) > 2.5) s.set(p.nx, p.nz, p.face ?? 0);
    const v = dt ? hyp(p.nx - s.x, p.nz - s.z) / dt : 0; s.v += (v - s.v) * (1 - Math.exp(-dt * 10)); if (s.v < .04) s.v = 0; s.x = p.nx; s.z = p.nz; if (p.face !== null) s.ry = angLerp(s.ry, p.face, 1 - Math.exp(-dt * 6)); s.draw(dt, clock, Z); s.pal.m.forEach(m => m.g.scale.setScalar(big)); p.x = s.x; p.z = s.z; p.y = Z.ground(s.x, s.z); p.h = s.h * big;
  });
  /* 내 친구 옆에서는 단추가 나옵니다 */
  const mine = L.find(p => p.me && p.s?.root.visible && p.d < 1.7); if (mine && !me.seat) { spot ||= { r: 1.7, label: '', run: null }; if (!V.spots.includes(spot)) V.spots.push(spot); const n = mine.name || MV.item(mine.id).n; Object.assign(spot, { off: false, x: mine.x, z: mine.z, label: `${J(n, '과', '와')} 이야기하기`, run: () => ask(mine) }); }
  if (seek && ((seek.t += dt) > 40 || seek.n !== town && seek.t > 30)) seek = null; if (seek?.n === town && !ui.busy()) { const p = L.find(p => p.me && p.id === seek.id); if (p) { const n = p.name || MV.item(p.id).n; seek = null; if (me.seat) G.stand(); me.goal = G.route(p.nx, p.nz); ui.toast(`저기 ${J(n, '이', '가')} 산책하고 있어요!`, 4500); } }
});
/* 누르면 인사합니다. 내 친구에게는 무엇을 할지 고를 수 있습니다 */
MV.taps.push(ray => {
  if (MV.deco.on || G.me.zone !== V || MV.over > .3) return false; let best = null, bd = 1e9; pets.forEach(p => { if (!p.s?.root.visible) return; const c = new T.Vector3(p.x, p.y + p.h * .42, p.z), d = ray.ray.distanceToPoint(c), l = c.distanceTo(ray.ray.origin); if (d < Math.max(.34, p.h * .4) && l < bd && l < 40) { bd = l; best = p; } }); if (!best) return false;
  best.held = clock + 4; best.look = 0; MV.petPoke(best); best.s.poked = clock; const n = best.name || MV.item(best.id).n; if (!best.me) ui.toast(`${best.o.n}네 ${J(n, '이', '가')} 산책하고 있어요`, 3500); else if (best.d < 6) setTimeout(() => { if (pets.has(best.key) && !ui.busy()) ask(best); }, 900); return true;
});
})();
