/* 지난 대화: 내가 들어와 있을 때 같은 곳에서 나눈 말을 다시 봅니다. 말풍선이 뜬 것만 이 기기(localStorage)에 캐릭터별로 적어 두고, 서버에는 남기지 않습니다.
 * 그래서 내가 없을 때 한 말이나 다른 곳에서 한 말은 볼 수 없고, 다른 기기로 옮겨 가도 따라오지 않습니다. */
(() => {
const MV = window.MV, { net, ui } = MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const MAX = 500, DAYS = 30, LK = ['sp', 'fur', 'top', 'sym', 'acc', 'cl', 'hr', 'hc'], now = () => Date.now() + (MV.clockGap || 0), KEY = () => `math-village-log:${net.id}`; let own = null, l = [], late = 0;
const where = () => { const Z = MV.game.me.zone; return Z.id === 'c' ? '수학 카페' : Z.sea ? '바다 위' : Z.name || '수학 마을'; };
/* 한 줄: i 누구, n 이름, a 모습, m 한 말, p 어디서, t 언제. 읽은 것은 믿지 않고 모양을 맞춥니다 */
const load = () => { if (own === net.id || !net.id) return; own = net.id; l = []; try { const s = JSON.parse(localStorage.getItem(KEY()) || '[]'), old = now() - DAYS * 864e5; if (Array.isArray(s)) l = s.filter(o => o && typeof o.m === 'string' && +o.t > old).slice(-MAX).map(o => ({ i: String(o.i), n: MV.cleanName(o.n), a: Array.isArray(o.a) ? o.a.map(Number) : [], m: MV.veil(o.m.slice(0, 40)), p: String(o.p || '').slice(0, 30), t: +o.t })); } catch {} };
const save = () => { clearTimeout(late); late = 0; if (own) try { if (l.length) localStorage.setItem(`math-village-log:${own}`, JSON.stringify(l)); else localStorage.removeItem(`math-village-log:${own}`); } catch {} };
addEventListener('pagehide', () => { if (late) save(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && late) save(); });
/* 말풍선이 뜰 때마다(main.js) */
MV.heard = (id, n, look, t) => { t = String(t || '').trim(); if (!t || !net.id) return; load(); const at = now(), z = l[l.length - 1]; if (z && z.i === id && z.m === t && at - z.t < 3000) return; l.push({ i: id, n, a: LK.map(k => look?.[k] || 0), m: t, p: where(), t: at }); if (l.length > MAX) l.splice(0, l.length - MAX); if (!late) late = setTimeout(save, 1500); if (ui.busy() === 'log') { const u = $('lg'), end = u.scrollHeight - u.scrollTop - u.clientHeight < 90 || id === net.id, y = u.scrollTop; /* 새 말은 맨 아래에 한 줄만 더합니다. 처음부터 다시 그리면 얼굴이 자꾸 늦어집니다 */ if (z && !MV.hidden(id)) row(l[l.length - 1]); else if (!z) draw(); u.scrollTop = end ? u.scrollHeight : y; } };

const lookOf = o => MV.cleanLook(Object.fromEntries(LK.map((k, i) => [k, o.a[i] || 0])));
const K = t => new Date(t + 324e5), day = t => Math.floor((t + 324e5) / 864e5), clock = t => { const d = K(t), h = d.getUTCHours(); return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')}`; }, date = t => { const n = day(now()) - day(t), d = K(t); return n < 1 ? '오늘' : n < 2 ? '어제' : `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`; };
/* 한 줄 그리기. z: 바로 앞의 말 */
let z = null; const row = o => {
  const u = $('lg'), mine = o.i === net.id, cut = !z || z.p !== o.p || day(z.t) !== day(o.t) || o.t - z.t > 36e5, first = cut || z.i !== o.i || o.t - z.t > 3e5; if (cut) u.append(el('li', 'at', `${date(o.t)} · ${o.p}`));
  const li = el('li', `m${mine ? ' me' : ''}${first ? ' first' : ''}`), b = el('p', 'b', o.m), t = el('time', '', clock(o.t)); u.append(li); z = o;
  if (mine) li.append(t, b); else {
    const pf = el('span', 'pf'); if (first) { /* 얼굴을 그리는 동안에는 이름의 첫 글자 */ const im = el('img'), c = el('i', '', [...o.n][0] || ''), w = el('div', 'who'), x = el('button'); im.alt = ''; im.onload = () => c.remove(); pf.append(c, im); x.type = 'button'; x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2.1"/><circle cx="12" cy="12" r="2.1"/><circle cx="19" cy="12" r="2.1"/></svg>'; x.setAttribute('aria-label', `${o.n} 숨기기나 신고하기`); x.onclick = () => MV.person(o.i, o.n, { msg: o.m }); w.append(el('span', '', o.n), x); li.append(pf, w); MV.face(im, lookOf(o)); } else { pf.style.cssText = 'height:0;background:none'; li.append(pf); }
    li.append(b, t);
  }
};
const draw = () => {
  if (ui.busy() !== 'log') return; load(); const u = $('lg'), seen = l.filter(o => !MV.hidden(o.i)); u.textContent = ''; z = null; $('lg-del').hidden = !l.length;
  if (!seen.length) { u.append(el('li', 'none', '아직 나눈 대화가 없어요. 친구와 이야기하면 여기에 남아요!')); return; } seen.forEach(row);
};
const calm = () => { const b = $('lg-del'); delete b.dataset.sure; b.textContent = '모두 지우기'; };
MV.logOpen = () => { ui.sayPanel(false); ui.show('log'); calm(); draw(); const u = $('lg'); u.scrollTop = u.scrollHeight; requestAnimationFrame(() => { u.scrollTop = u.scrollHeight; }); };
MV.logAgain = back => { if (back) { ui.show('log'); const y = $('lg').scrollTop; draw(); $('lg').scrollTop = y; return true; } draw(); return false; };
$('log').querySelector('.x').onclick = ui.close;
$('lg-f').onsubmit = e => { e.preventDefault(); const t = $('lg-in').value.trim(); if (!t) return; MV.game.speak(t, null); $('lg-in').value = ''; };
$('lg-del').onclick = () => { const b = $('lg-del'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '정말 모두 지우기'; setTimeout(calm, 4000); return; } l = []; save(); calm(); draw(); ui.toast('이 기기에 남은 대화를 모두 지웠어요', 3500); };

/* 말하기 창을 열 때, 최근에 말한 사람들의 얼굴을 미리 그려 둡니다 */
$('b-say')?.addEventListener('click', () => { load(); const got = new Set(); for (let i = l.length - 1; i >= 0 && got.size < 8; i--) { const o = l[i]; if (o.i === net.id || got.has(o.i)) continue; got.add(o.i); } l.filter(o => got.has(o.i)).slice(-24).forEach(o => MV.face(null, lookOf(o))); });

/* 여는 곳: 말하기 창 맨 위와 ‘더 보기’ */
const icon = '<path d="M4 5h16v11H10l-5 4v-4H4z" fill="none"/><path d="M8 9h8M8 12.500h5" fill="none"/>'.replace(/00/g, ''), b = el('button'); b.type = 'button'; b.id = 'say-log'; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>`; b.append(el('span', '', '지난 대화 보기')); b.onclick = MV.logOpen; $('say').prepend(b); MV.hubAdd(icon, '지난 대화', () => MV.logOpen());
})();
