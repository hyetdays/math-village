/* 음료와 간식을 테이블 위에 내려놓기. 자리에 앉아 있으면 아래에 단추가 나오고, 서 있을 때는 내 캐릭터를 누르면 나옵니다. 놓은 잔을 누르면 다시 듭니다.
 * 테이블은 방마다 tops에 있습니다(카페 cafe.js, 카페 앞 village.js, 집과 마을 시설 table.js의 deckTops). { x, z, y 높이, r 둥근 상 | w·d 네모난 상, in 가운데 비울 반지름, no 이미 놓인 것 }
 * 놓은 자리(오른손 것 cp, 왼손 것 cq)는 자리 소식에 실어 보내서 친구에게도 보이고, 방을 나가면 저절로 다시 듭니다. 잔의 모습은 avatar.js의 serve */
(() => {
const MV = window.MV, T = window.THREE, { net, ui } = MV, G = MV.game; if (!G?.lay) return; const S = Math.sin, K = Math.cos, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), REACH = 1.05, EDGE = .2, ROOM = .27, WIDE = .31, NEAR = 2.6;
const nameOf = id => { const c = id && (MV.MENU.find(m => m.id === id) || MV.snack?.(id)); return c ? c.name || c.n : ''; }, tops = () => (MV.deco.on || G.me.zone.sea ? [] : G.me.zone.tops || []);
/* 손에 든 것과 테이블에 놓은 것. 귤은 빼고 셉니다. at: 놓은 자리, i: 0 오른손, 1 왼손 */
const mine = () => [[G.me.cup, G.me.cp, 0], [G.second, G.me.cq, 1]].filter(([id]) => id && nameOf(id)).map(([id, at, i]) => ({ id, i, n: nameOf(id), at: at || null, near: !at || Math.hypot(at[0] - G.me.x, at[2] - G.me.z) < NEAR }));
const gap = (t, x, z) => t.r ? Math.max(0, Math.hypot(x - t.x, z - t.z) - t.r) : Math.hypot(Math.max(0, Math.abs(x - t.x) - t.w / 2), Math.max(0, Math.abs(z - t.z) - t.d / 2));
/* 손이 닿는 상에서 내 앞의 빈자리. 첫째는 오른쪽, 두 개를 놓을 때 둘째는 그 왼쪽. 자리가 모자라면 놓을 수 있는 만큼만 */
const find = (n = mine().filter(o => !o.at).length) => {
  const me = G.me; if (!n) return null; let t = null, best = REACH; for (const q of tops()) { const d = gap(q, me.x, me.z); if (d < best) { best = d; t = q; } } if (!t) return null;
  const a = me.seat ? me.seat.ry + (me.seat.face || 0) : Math.atan2(t.x - me.x, t.z - me.z), px = me.x + S(a) * .8 + K(a) * .24, pz = me.z + K(a) * .8 - S(a) * .24, cups = [...[...G.others.values()].filter(o => o.d?.s === me.zone.id).flatMap(o => [o.d.cp, o.d.cq]), me.cp, me.cq].filter(Boolean), L = [], mx = Math.max(0, t.w / 2 - EDGE), mz = Math.max(0, t.d / 2 - EDGE);
  /* 상 안쪽으로 밀어 넣기 */ const keep = (x, z) => { if (!t.r) return [t.x + clamp(x - t.x, -mx, mx), t.z + clamp(z - t.z, -mz, mz)]; const R = clamp(Math.hypot(x - t.x, z - t.z), Math.min(t.in || 0, t.r - EDGE), t.r - EDGE), b = Math.atan2(x - t.x, z - t.z); return [t.x + S(b) * R, t.z + K(b) * R]; };
  if (t.r) { const l = Math.hypot(px - t.x, pz - t.z), R = clamp(l, Math.min(t.in || 0, t.r - EDGE), t.r - EDGE), b = Math.atan2(px - t.x, pz - t.z); [0, .4, -.4, .8, -.8, 1.2, -1.2].forEach(q => L.push([t.x + S(b + q) * R, t.z + K(b + q) * R])); }
  else { const [cx, cz] = keep(px, pz), side = Math.abs(S(a)) > .7; [[0, 0], [1, 0], [-1, 0], [0, 1], [2, 0], [-2, 0], [1, 1], [-1, 1]].forEach(([i, j]) => { const u = i * .28, v = j * .28, x = cx + (side ? S(a) * v : u), z = cz + (side ? u : K(a) * v); if (Math.abs(x - t.x) <= mx + .01 && Math.abs(z - t.z) <= mz + .01) L.push([x, z]); }); [[0, -.25], [-.48, -.25], [0, .2], [-.48, .2]].forEach(([u, v]) => L.push(keep(px + K(a) * u + S(a) * v, pz - S(a) * u + K(a) * v))); }
  const free = ([x, z]) => (t.no || []).every(q => Math.hypot(q.x - x, q.z - z) > q.r + .11) && cups.every(c => Math.hypot(c[0] - x, c[2] - z) > ROOM), put = ([x, z]) => [+x.toFixed(2), t.y, +z.toFixed(2)], ones = L.filter(free); if (!ones.length) return null; if (n > 1) for (const one of ones) {
    const two = [...[[-.36, 0], [.36, 0], [-.5, 0], [.5, 0], [-.3, .25], [.3, .25], [0, .38], [0, -.38], [-.8, 0], [.8, 0]].map(([u, v]) => keep(one[0] + K(a) * u + S(a) * v, one[1] - S(a) * u + K(a) * v)), ...L].find(p => free(p) && Math.hypot(p[0] - one[0], p[1] - one[1]) > WIDE); if (two) return [put(one), put(two)];
  } return [put(ones[0])];
};
let told = 0; const put = () => {
  const l = mine().filter(o => !o.at), p = find(l.length); if (!l.length) return; if (!p) { ui.toast('테이블에 빈자리가 없어요', 2500); return; } const at = [G.me.cp, G.me.cq], done = l.slice(0, p.length); done.forEach((o, k) => { at[o.i] = p[k]; }); G.lay(...at); MV.sfx('pop');
  if (done.length < l.length) ui.toast(`자리가 좁아서 ${done[0].n}만 내려놓았어요`, 4000); else if (!told++) { const n = all(done); ui.toast(`${n}${MV.josa(n, '을', '를')} 테이블에 올려놓았어요. 누르면 다시 들어요`, 4000); }
}, /* i를 주면 그것만 다시 들기 */ pick = i => { G.lay(i === 0 ? null : i === 1 ? G.me.cp : null, i === 0 ? G.me.cq : null); MV.sfx('pop'); }, all = l => l.map((o, k) => (k < l.length - 1 ? o.n + MV.josa(o.n, '과', '와') : o.n)).join(' ');
/* 앉아 있을 때 아래에 나오는 단추 */
MV.cupMore = () => { const me = G.me; if (!me.seat || !(me.cup || me.cp)) return []; const l = mine(), up = l.filter(o => !o.at), on = l.filter(o => o.at && Math.hypot(o.at[0] - me.x, o.at[2] - me.z) < 2); return [...(up.length && find(up.length) ? [{ label: up.length > 1 ? '모두 내려놓기' : `${up[0].n} 내려놓기`, run: put }] : []), ...(on.length ? [{ label: on.length > 1 ? '모두 다시 들기' : `${on[0].n} 다시 들기`, run: () => pick() }] : [])]; };
/* 테이블 위의 내 것 누르기 */
const v = new T.Vector3(); MV.taps.push(ray => { const me = G.me; if (!(me.cp || me.cq) || G.mode !== 'play' || ui.busy() || MV.deco.on) return false; const l = mine().filter(o => o.at && o.near).map(o => ({ o, d: ray.ray.distanceToPoint(v.set(o.at[0], o.at[1] + .1, o.at[2])) })).filter(q => q.d <= .22).sort((a, b) => a.d - b.d); if (!l.length) return false; pick(l[0].o.i); return true; });
/* 방을 나가거나, 다 먹었거나, 상이 치워지면 다시 들기 */
let zone = null, t = 0; MV.steps.push((dt, Z) => { const me = G.me; if (Z !== zone) { zone = Z; G.lay(null, null); return; } if (!(me.cp || me.cq) || (t -= dt) > 0) return; t = .5; const ok = p => !!p && (Z.tops || []).some(q => Math.abs(q.y - p[1]) < .02 && gap(q, p[0], p[2]) === 0); G.lay(me.cup && ok(me.cp) ? me.cp : null, G.second && ok(me.cq) ? me.cq : null); });
MV.cupUi = { find, put, pick, mine, all };
})();
