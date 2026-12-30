/* 음료와 간식을 테이블 위에 내려놓기. 자리에 앉아 있으면 아래에 단추가 나오고, 서 있을 때는 내 캐릭터를 누르면 나옵니다. 놓은 잔을 누르면 다시 듭니다.
 * 테이블은 방마다 tops에 있습니다(카페 cafe.js, 카페 앞 village.js, 집과 마을 시설 table.js의 deckTops). { x, z, y 높이, r 둥근 상 | w·d 네모난 상, in 가운데 비울 반지름, no 이미 놓인 것 }
 * 놓은 자리(cp)는 자리 소식에 실어 보내서 친구에게도 보이고, 방을 나가면 저절로 다시 듭니다. 잔의 모습은 avatar.js의 serve */
(() => {
const MV = window.MV, T = window.THREE, { net, ui } = MV, G = MV.game; if (!G?.cupAt) return; const S = Math.sin, K = Math.cos, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), REACH = 1.05, EDGE = .2, ROOM = .27;
const what = () => { const id = G.me.cup, c = id && (MV.MENU.find(m => m.id === id) || MV.snack?.(id)); return c ? c.name || c.n : ''; }, tops = () => (MV.deco.on || G.me.zone.sea ? [] : G.me.zone.tops || []);
const gap = (t, x, z) => t.r ? Math.max(0, Math.hypot(x - t.x, z - t.z) - t.r) : Math.hypot(Math.max(0, Math.abs(x - t.x) - t.w / 2), Math.max(0, Math.abs(z - t.z) - t.d / 2));
/* 손이 닿는 상에서, 내 앞 오른쪽에 가장 가까운 빈자리 */
const find = () => {
  const me = G.me; if (!me.cup) return null; let t = null, best = REACH; for (const q of tops()) { const d = gap(q, me.x, me.z); if (d < best) { best = d; t = q; } } if (!t) return null;
  const a = me.seat ? me.seat.ry + (me.seat.face || 0) : Math.atan2(t.x - me.x, t.z - me.z), px = me.x + S(a) * .8 + K(a) * .24, pz = me.z + K(a) * .8 - S(a) * .24, cups = [...G.others.values()].filter(o => o.d?.s === me.zone.id && o.d.cp).map(o => o.d.cp), L = [];
  if (t.r) { const l = Math.hypot(px - t.x, pz - t.z), R = clamp(l, Math.min(t.in || 0, t.r - EDGE), t.r - EDGE), b = Math.atan2(px - t.x, pz - t.z); [0, .4, -.4, .8, -.8, 1.2, -1.2].forEach(q => L.push([t.x + S(b + q) * R, t.z + K(b + q) * R])); }
  else { const mx = Math.max(0, t.w / 2 - EDGE), mz = Math.max(0, t.d / 2 - EDGE), cx = t.x + clamp(px - t.x, -mx, mx), cz = t.z + clamp(pz - t.z, -mz, mz), side = Math.abs(S(a)) > .7; [[0, 0], [1, 0], [-1, 0], [0, 1], [2, 0], [-2, 0], [1, 1], [-1, 1]].forEach(([i, j]) => { const u = i * .28, v = j * .28, x = cx + (side ? S(a) * v : u), z = cz + (side ? u : K(a) * v); if (Math.abs(x - t.x) <= mx + .01 && Math.abs(z - t.z) <= mz + .01) L.push([x, z]); }); }
  const ok = L.find(([x, z]) => (t.no || []).every(q => Math.hypot(q.x - x, q.z - z) > q.r + .11) && cups.every(c => Math.hypot(c[0] - x, c[2] - z) > ROOM)); return ok ? [+ok[0].toFixed(2), t.y, +ok[1].toFixed(2)] : null;
};
let told = 0; const put = () => { const p = find(), n = what(); if (!p) { ui.toast('테이블에 빈자리가 없어요', 2500); return; } G.cupAt(p); MV.sfx('pop'); if (!told++) ui.toast(`${n}${MV.josa(n, '을', '를')} 테이블에 올려놓았어요. 누르면 다시 들어요`, 4000); }, pick = () => { G.cupAt(null); MV.sfx('pop'); };
/* 앉아 있을 때 아래에 나오는 단추 */
MV.cupMore = () => { const me = G.me; if (!me.seat || !me.cup) return []; const n = what(); if (!n) return []; if (me.cp) return Math.hypot(me.cp[0] - me.x, me.cp[2] - me.z) < 2 ? [{ label: `${n} 다시 들기`, run: pick }] : []; return find() ? [{ label: `${n} 내려놓기`, run: put }] : []; };
/* 테이블 위의 내 잔 누르기 */
const v = new T.Vector3(); MV.taps.push(ray => { const me = G.me, p = me.cp; if (!p || G.mode !== 'play' || ui.busy() || MV.deco.on) return false; v.set(p[0], p[1] + .1, p[2]); if (ray.ray.distanceToPoint(v) > .22 || Math.hypot(p[0] - me.x, p[2] - me.z) > 2.6) return false; pick(); return true; });
/* 방을 나가거나, 다 먹었거나, 상이 치워지면 다시 들기 */
let zone = null, t = 0; MV.steps.push((dt, Z) => { const me = G.me; if (Z !== zone) { zone = Z; if (me.cp) G.cupAt(null); return; } if (!me.cp || (t -= dt) > 0) return; t = .5; if (!me.cup || !(Z.tops || []).some(q => Math.abs(q.y - me.cp[1]) < .02 && gap(q, me.cp[0], me.cp[2]) === 0)) G.cupAt(null); });
MV.cupUi = { find, put, pick };
})();
