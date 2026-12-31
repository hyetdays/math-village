/* 놀면서 받는 점수: 섬의 시설에서 운동하거나 노래하기(시설마다 하루 3번), 다른 사람 집에 놀러 가기(하루 10곳).
 * 점수는 서버가 정합니다. 방명록 점수는 guest.js에서 알려 줍니다. 횟수는 서버의 FUN_DAY·CALL_DAY와 같아야 합니다. */
(() => {
const MV = window.MV, { net, ui } = MV, G = MV.game, $ = id => document.getElementById(id); if (!G) return; MV.DAILY = { pt: 5, fun: 3, call: 10, pen: 10 }; const L = MV.DAILY, on = () => net.state === 'on', did = n => net.dy.f[n] || 0;

/* ---------- 시설 ---------- */
let seat = null, base = 0, live = false, key = '', pct = -1;
const show = (t, s) => { const k = t + '|' + s; if (k === key) return; key = k; $('fun').hidden = !t; if (t) { $('fun-t').textContent = t; $('fun-s').textContent = s; } };
const bar = p => { const q = Math.round(p * 100); if (q !== pct) { pct = q; $('fun-b').style.width = `${q}%`; } };
const step = (Z, mode) => {
  const s = mode === 'play' && Z.hall && !Z.work && G.me.seat?.ride && MV.rideOf(G.me.seat.ride)?.set ? G.me.seat : null; /* 정수기처럼 쉬는 자리에는 set이 없어서 세지 않음 */ if (!s) { seat = null; show('', ''); return; } const f = MV.rideOf(s.ride), t = G.rideT;
  const o = on(); if (s !== seat || (o && !live)) { seat = s; base = t; if (o) net.fun(Z.hall, 1); } live = o;   // 연결이 끊겼다 이어지면 처음부터 다시 셉니다
  const n = did(Z.hall), left = L.fun - n, u = t - base; if (u >= f.set) { base = t; if (left > 0 && o) net.fun(Z.hall); }
  show(f.song === undefined ? f.go : MV.SONGS[f.song].n, left > 0 ? `끝까지 하면 +${L.pt}점 (오늘 ${n}/${L.fun})` : '오늘 점수는 다 받았어요! 더 놀아도 돼요'); bar(Math.min(1, (t - base) / f.set));
};
/* 들어왔을 때의 인사 */
MV.cameIn = Z => { if (Z.wear) return MV.wearHello?.(Z); if (!Z.hall || Z.shelter) return; if (Z.work) { if (!Z.host) setTimeout(() => { if (G.me.zone === Z) ui.toast(`${Z.name}이에요! ${MV.WORKS[Z.work].say}`, 6000); }, 500); return; } const n = did(Z.hall); setTimeout(() => { if (G.me.zone === Z) ui.toast(n >= L.fun ? `${Z.name}이에요! 오늘 점수는 다 받았지만 얼마든지 놀 수 있어요` : `${Z.name}이에요! ${Z.info.act} ${L.pt}점, 하루에 ${L.fun}번까지 받을 수 있어요`, 4800); }, 500); };

/* ---------- 놀러 가기 ---------- */
let stay = 0, asked = 0, full = 0;
const call = (dt, Z, mode) => {
  const o = mode === 'play' && Z.plot && net.homes.get(Z.plot); if (!o || o.me || !on() || !net.id) { stay = 0; asked = 0; return; } if (net.dy.c.includes(o.id)) return;
  if (net.dy.c.length >= L.call) { if (full !== net.today()) { full = net.today(); ui.toast(`놀러 가기 점수는 하루에 ${L.call}곳까지 받을 수 있어요. 구경은 얼마든지 해도 돼요!`, 6000); } return; }
  stay += dt; if (stay > 1.4 && (!asked || stay - asked > 12)) { asked = stay; net.call(Z.plot); }
};
net.onDaily = (how, m) => {
  if (how === 'fun') { if (m.p) { G.plus(`+${m.p}점`); MV.sfx('ok'); } G.capped(); const l = L.fun - m.n, z = MV.hallOf(m.i); ui.toast(m.p < L.pt ? '끝까지 해냈어요!' : l > 0 ? `${m.p}점을 받았어요! 오늘 ${z.n}에서 ${l}번 더 받을 수 있어요` : `${m.p}점을 받았어요! ${z.n}의 오늘 점수를 모두 모았어요`, 5000); }
  if (how === 'call' && m.p) { const o = net.homes.get(m.plot); G.plus(`+${m.p}점`); MV.sfx('ok'); ui.toast(`${o ? `${MV.homeName(o)}에 놀러 왔어요! ` : ''}+${m.p}점`, 4500); G.capped(); }
};
MV.steps.push((dt, Z, mode) => { step(Z, mode); call(dt, Z, mode); });
})();
