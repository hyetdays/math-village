/* 섬 여행: 왼쪽 위 ‘다른 섬 가기’에서 섬을 누르면 바로 배를 타고 갑니다. 처음 가 본 섬마다 도장을 찍습니다. */
(() => {
const MV = window.MV, { net, ui, FIND } = MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }; if (!MV.game || !FIND) return;
const KEY = 'math-village-trip', G = MV.game, now = () => Date.now() + MV.clockGap, has = n => n === 1 || (net.vi >> n & 1) === 1, open = () => MV.openIsles(net.homes.keys()), last = s => { const c = s.charCodeAt(s.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; };
let used = false; try { used = localStorage.getItem(KEY) === '1'; } catch {} $('b-trip').classList.toggle('hey', !used);
const here = () => { const z = G.me.zone; return z.sea ? 0 : z.plot ? MV.isleOf(z.plot) : z.hall || (z.id === 'c' ? 0 : G.village.town); }, count = () => { let c = 0; for (let n = 1; n <= MV.START; n++) if (has(n)) c++; return c; };
/* 지금 그 섬에 수달이 있고, 아직 아무도 맞히지 않았으면 참 */
const otter = n => { const s = FIND.otterAt(net.town?.v || 1, n, now()), f = net.finds.get('o' + n); return s.on && s.b - now() > 25000 && !(f?.k === s.k && f.ok); };
const crowd = () => { const c = {}; net.peers.forEach(p => { const n = MV.isleIn(p.d.s); if (n && !MV.hidden?.(p.by)) c[n] = (c[n] || 0) + 1; }); return c; };

/* ---------- 고르는 창 ---------- */
const pics = new Map(), pic = n => { const key = [n, MV.season(), [...net.homes.keys()].filter(p => MV.isleOf(p) === n).join()].join('|'), o = pics.get(n); if (o?.key === key) return o.cv; const cv = el('canvas'); cv.width = cv.height = 260; MV.drawIsle(cv, n, net.homes); pics.set(n, { key, cv }); return cv; };
const draw = () => {
  if (ui.busy() !== 'trip') return; const u = $('tr'), h = here(), c = crowd(), n = open(), k = count(); $('tr-s').textContent = k >= MV.START ? '섬 8곳을 모두 여행했어요! 언제든 또 놀러 가요' : `섬 도장 ${k} / ${MV.START}. 처음 가는 섬마다 10점, 모두 가면 50점 더!`; const keep = document.activeElement?.dataset?.n; u.textContent = '';
  const T = MV.todayIsle(), W = MV.newWork?.() || 0, all = W && W !== T ? [W, T] : [T]; for (let i = 1; i <= n; i++) if (!all.includes(i)) all.push(i);
  for (const i of all) {
    const I = MV.isle(i), D = MV.design(i), li = el('li'), b = el('button'), t = el('div'), tags = el('p'), me = i === h, f = MV.shopOf?.(i); b.type = 'button'; b.dataset.n = i; b.disabled = me; const seal = el('i', has(i) ? 'on' : '', has(i) ? '도장' : '+10'); seal.setAttribute('aria-label', has(i) ? '도장 찍음' : '처음 가면 10점');
    t.append(el('b', '', I.n), el('span', '', D.look ? `${MV.hallOf(i).n}, ${D.look.big.n}, ${MV.gymOf(D).n}` : '모두가 처음 만나는 섬')); if (otter(i)) tags.append(el('em', 'ot', '지금 수달 있음')); if (c[i]) tags.append(el('em', 'pe', `${c[i]}명 있음`)); if (MV.breadTag) tags.append(el('em', 'br', MV.breadTag(i))); const few = MV.wantFolk?.(i, [...net.homes.keys()].filter(p => MV.isleOf(p) === i).length); if (few) tags.append(el('em', 'wt', few)); if (f) tags.append(el('em', '', f.n)); if (me) tags.prepend(el('em', 'me', '지금 여기')); if (i === T) { li.className = 'today'; tags.prepend(el('em', 'td', '오늘의 섬 점수 2배')); } /* 다 함께 지은 시설: 완성되면 저절로 나옵니다 */ const B = MV.WORKS?.[D.id]; if (MV.isNewWork?.(i)) tags.prepend(el('em', 'nw', `${MV.WORKS[i].n} 새로 완성!`)); else if (B && MV.workNow(i).s === 2) tags.prepend(el('em', 'wk', B.n)); t.append(tags); b.append(pic(i), t, seal);
    b.onclick = () => { ui.close(); used = true; $('b-trip').classList.remove('hey'); try { localStorage.setItem(KEY, '1'); } catch {} if (MV.isNewWork?.(i)) MV.goWork(i); else G.sail(i); }; li.append(b); u.append(li);
  }
  if (keep) u.querySelector(`[data-n="${keep}"]`)?.focus({ preventScroll: true });
};
$('b-trip').onclick = () => { if (G.me.zone.sea) return; ui.show('trip'); draw(); }; $('tr-map').onclick = () => ui.isles(); setInterval(draw, 5000);

/* ---------- 도장 ---------- */
const DAY = 'math-village-today'; let heard = 0; try { heard = +localStorage.getItem(DAY) || 0; } catch {} let lab = '', met = 0; const calm = () => !$('toast').classList.contains('on');
let stay = 0, asked = 0, askedAt = 0, was = '', alone = 0, told = 0;
MV.steps.push((dt, Z, mode) => {
  $('b-trip').hidden = !!Z.sea; if (mode !== 'play' || !net.id) return; const n = MV.outside(Z.id); if (Z.id !== was) { was = Z.id; stay = 0; } if (ui.busy()) return; stay += dt;
  if (n > 1 && !has(n) && stay > 1.6 && (askedAt !== n || now() - asked > 15000)) { asked = now(); askedAt = n; net.visit(n); }
  /* 오늘의 섬: 하루에 한 번, 다른 안내가 없을 때 알려 줍니다 */
  const d = net.today(), T = MV.todayIsle();
  if (n === T && met !== d && has(n) && stay > 3 && calm()) { met = d; hear(d); ui.toast('오늘의 섬에 왔어요! 오늘 여기서는 가게와 수달 점수가 두 배예요', 6500); }
  else if (n && n !== T && heard !== d && stay > (MV.newcomer?.() ? 60 : 7) && calm()) { hear(d); alone = 0; ui.toast(`오늘의 섬은 ${MV.isle(T).n}이에요! 가게와 수달 점수가 두 배예요`, 7500); }
  /* 한 섬에만 오래 있으면 가끔 알려 줍니다 */
  if (n && told < 2) { alone += dt; if (alone > (told ? 420 : 75)) { alone = 0; told++; const l = []; for (let i = 1; i <= open(); i++) if (i !== n && !has(i)) l.push(i); const o = l.find(otter) || l[0]; if (o) ui.toast(`${MV.isle(o).n}에 가 본 적 있나요?${otter(o) ? ' 지금 수달이 와 있어요!' : ''} 왼쪽 위 ‘다른 섬 가기’를 눌러 보세요`, 7500); } }
});
const hear = d => { heard = d; try { localStorage.setItem(DAY, d); } catch {} };
const label = () => { const T = MV.todayIsle(), s = here() === T ? '여기가 오늘의 섬!' : `오늘의 섬: ${MV.isle(T).n}`; if (s !== lab) { lab = s; $('b-trip-s').textContent = s; } }; setInterval(label, 1000); label();
MV.tripOn = m => {
  const I = MV.isle(m.i), k = count(); alone = 0; const box = $('seal'); box.querySelector('b').textContent = I.n; box.querySelector('canvas')?.remove(); box.prepend(Object.assign(pic(m.i).cloneNode(), {})); const cv = box.querySelector('canvas'); cv.getContext('2d').drawImage(pic(m.i), 0, 0); box.hidden = false; box.classList.remove('go'); void box.offsetWidth; box.classList.add('go'); setTimeout(() => { box.hidden = true; }, 2600);
  setTimeout(() => MV.sfx('ok'), 250); G.me.avatar.emote('jump'); if (m.p) G.plus(`+${m.p}`); setTimeout(() => ui.toast(m.all ? `섬 8곳을 모두 여행했어요! 보너스까지 ${m.p}점을 받았어요` : `${I.n} 도장을 찍었어요!${m.p ? ` +${m.p}점` : ''}${k < MV.START ? ` (${k} / ${MV.START})` : ''}${m.i === MV.todayIsle() ? '. 오늘은 여기 점수가 두 배예요' : ''}`, 6000), 900); G.capped(); draw();
};
MV.trip = { draw, otter, count };
})();
