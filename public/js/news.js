/* 새 소식 창: 업데이트 뒤에 처음 들어온 사람에게 아직 못 본 굵직한 소식(b가 있는 것)만 모아 한 번 보여 줍니다. 자잘한 소식까지 모두 보려면 ‘더 보기’의 ‘새 소식’이나 놀이 방법 창의 ‘새 소식 보기’로 언제든 다시 봅니다. */
(() => {
const MV = window.MV, { ui, net } = MV, N = window.NEWS, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, KEY = 'math-village-seen', TOP = Math.max(...N.map(n => n.v)), MAX = 5, POP = 3;
/* 어디까지 봤는지. 이 창이 생기기 전부터 놀던 기기는 그때 본 안내로 짐작합니다. 저장할 수 없는 기기에는 저절로 띄우지 않습니다 */
let seen = TOP; const save = v => { try { localStorage.setItem(KEY, v); return true; } catch { return false; } }; try { const has = k => localStorage.getItem('math-village-' + k) !== null; seen = has('seen') ? +localStorage.getItem(KEY) || 0 : has('looks') ? 28 : has('pets') ? 27 : has('news-26') ? 26 : has('shop') ? 25 : 0; } catch {}
if (!save(seen)) seen = TOP; const mark = () => { seen = TOP; save(TOP); };
/* 이미 앱으로 들어온 사람에게 앱 소식을 빼는 것처럼, 볼 필요가 없는 소식은 뺍니다 */
const fit = l => l.filter(n => !n.hide?.(MV));
/* key가 있는 소식은 버전이 아니라 때가 되어 hide가 풀렸을 때 한 번 뜹니다(미리 올려 두고 정한 날에 여는 것) */ const got = k => { try { return localStorage.getItem(`${KEY}-${k}`) !== null; } catch { return true; } }, late = () => N.filter(n => n.key && n.b && !n.hide?.(MV) && !got(n.key)), told = l => l.forEach(n => { if (n.key) try { localStorage.setItem(`${KEY}-${n.key}`, 1); } catch {} });
const card = (n, short) => {
  const li = el('li'), p = el('div', 'pic'), t = el('div'), h = el('h3', '', n.t), svg = typeof n.pic === 'string' && n.pic.startsWith('<'); if (svg) p.innerHTML = n.pic; else { const i = el('img'); i.alt = ''; i.src = typeof n.pic === 'function' ? n.pic(MV) : n.pic; if (typeof n.pic === 'string') i.className = 'photo'; p.append(i); }
  if (!short) h.append(el('small', '', n.d)); t.append(h, el('p', '', short ? n.b : n.s)); if (n.go && !short) { const b = el('button', 'plain', n.go[0]); b.type = 'button'; b.onclick = () => { ui.close(); n.go[1](MV); }; t.append(b); } li.append(p, t); return li;
};
const open = (l, short) => {
  const u = $('nw'), more = $('nw-more'), n0 = short ? POP : MAX, rest = short ? [] : l.slice(n0); $('nw-tip').hidden = !short; $('news').classList.toggle('short', !!short); u.textContent = ''; l.slice(0, n0).forEach(n => u.append(card(n, short))); more.hidden = !rest.length; more.textContent = `지난 소식 ${rest.length}개 더 보기`; more.onclick = () => { rest.forEach(n => u.append(card(n))); more.hidden = true; u.children[n0].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; ui.show('news'); mark(); told(l);
};
MV.news = () => { $('nw-s').textContent = '최근에 새로 생긴 것들이에요'; open(fit(N)); };
$('nw-ok').onclick = () => ui.close(); $('nw-open').onclick = () => MV.news();
/* 들어온 뒤 다른 창(출석 도장, 놀이 방법)이 닫히고 조용해지면 띄웁니다. 처음 온 사람(점수도 집도 없고, 전에 논 흔적도 없음)에게는 모든 것이 새것이라 띄우지 않습니다 */
let on = false, quiet = 0, lateT = 0, more = 0; MV.steps.push((dt, Z, mode) => {
  if (mode !== 'play') { on = false; quiet = 0; return; } if (!on) { on = true; if (!seen && !net.me.pt && !net.me.home) { mark(); told(late()); } } if ((lateT -= dt) <= 0) { lateT = 1; more = late().length; } if (seen >= TOP && !more) return;
  if (ui.busy() || MV.deco.on || Z.sea || !net.att || net.me.lost) { quiet = 0; return; } if ((quiet += dt) < 1.8) return; const l = fit(N.filter(n => (n.key ? !got(n.key) : n.v > seen) && n.b && !n.quiet)); if (!l.length) { mark(); return; } $('nw-s').textContent = '그동안 이런 것이 새로 생겼어요!'; open(l, true); MV.sfx('ok');
});
})();
