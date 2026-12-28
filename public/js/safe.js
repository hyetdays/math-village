/* 불편한 사람 숨기기와 신고하기, 관리자의 신고 목록 */
(() => {
const MV = window.MV, { net, ui } = MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const KEY = 'math-village-hide', WHY = ['나쁜 말을 해요', '자꾸 괴롭혀요', '이름이 이상해요', '사는 곳이나 전화번호를 물어봐요'], KEEP = 300;
let hid = {}; try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); if (o && typeof o === 'object') for (const k of Object.keys(o).slice(-KEEP)) if (/^[0-9a-f]{16}$/.test(k)) hid[k] = String(o[k]).slice(0, 10); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(hid).slice(-KEEP)))); } catch {} };

/* ---------- 숨기기 ---------- 이 기기에만 적어 둡니다. 상대방에게는 알리지 않습니다. */
MV.hidden = id => Object.hasOwn(hid, id);
const hide = (id, n, on) => { if (on) hid[id] = n; else delete hid[id]; save(); MV.game.redoPeers(); MV.guestAgain?.(); MV.wishAgain?.(); MV.logAgain?.(); };

/* ---------- 사람 창 ---------- note: 방명록 글에서 열었으면 그 글 */
let P = null, why = -1, from = null;
MV.person = (id, n, note) => { P = { id, n, note: note || null }; why = -1; from = ui.busy(); ui.show('person'); draw(); hand(); };
MV.moreBtn = (li, id, n) => { if (!id || id === net.id) return; const b = el('button', 'more'); b.type = 'button'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2.1"/><circle cx="12" cy="12" r="2.1"/><circle cx="12" cy="19" r="2.1"/></svg>'; b.setAttribute('aria-label', `${n} 숨기기나 신고하기`); b.onclick = () => MV.person(id, n); li.append(b); if (MV.hidden(id)) { li.classList.add('hid'); li.querySelector('span').append(el('em', '', '숨김')); } };
WHY.forEach((t, i) => { const b = el('button', '', t); b.type = 'button'; b.onclick = () => { why = i; draw(); MV.sfx('pop'); }; $('ps-why').append(b); });
const draw = () => {
  if (!P || ui.busy() !== 'person') return; const h = MV.hidden(P.id); $('ps-h').textContent = P.n; $('ps-q').hidden = !P.note; $('ps-q').textContent = P.note?.msg || ''; $('ps-hide').textContent = h ? '다시 보기' : '숨기기'; $('ps-hp').textContent = h ? '지금은 내 화면에서 보이지 않아요. 다시 보기를 누르면 전처럼 보여요.' : '캐릭터와 하는 말, 방명록 글이 내 화면에서 안 보여요. 상대방에게는 알리지 않아요.';
  [...$('ps-why').children].forEach((b, i) => b.setAttribute('aria-pressed', i === why)); $('ps-go').disabled = why < 0 || P.wait; $('ps-go').textContent = P.wait ? '보내는 중' : '신고 보내기';
};
const done = () => { if (from === 'people') $('b-people').click(); else if (from === 'guest' && MV.guestAgain?.(true)) return; else if (from === 'wish' && MV.wishAgain?.(true)) return; else if (from === 'log' && MV.logAgain?.(true)) return; else ui.close(); };
$('ps-hide').onclick = () => { const { id, n } = P, on = !MV.hidden(id); hide(id, n, on); done(); ui.toast(on ? `${n}의 모습과 말을 숨겼어요. 사람 목록에서 다시 볼 수 있어요` : `이제 ${n}의 모습과 말이 다시 보여요`, 5000); };
$('ps-form').onsubmit = e => { e.preventDefault(); if (!P || why < 0 || P.wait) return; if (!net.report(P.id, why, P.note?.k)) { ui.toast(net.why, 5000); return; } P.wait = true; draw(); const p = P; setTimeout(() => { if (!p.wait) return; p.wait = false; net.forget('report'); if (P === p) draw(); ui.toast('연결이 느려서 신고를 보내지 못했어요. 다시 눌러 주세요', 6000); }, 25000); };

/* ---------- 기록 이어 주기 ---------- 관리자만: 코드를 잊은 친구의 예전 기록을 새 캐릭터로 */
const olds = () => { const m = new Map(), on = new Set(net.peers.map(p => p.by)); net.rows.forEach(r => { if (!r.me) m.set(r.id, { n: r.n, pt: r.pt, plot: 0 }); }); net.homes.forEach((o, plot) => { if (o.me) return; const q = m.get(o.id) || { n: o.n, pt: 0 }; q.plot = plot; m.set(o.id, q); }); return [...m].filter(([id]) => id !== P?.id && id !== net.id && !on.has(id)).sort((x, y) => x[1].n.localeCompare(y[1].n, 'ko')); };
const hand = () => { $('ps-old').hidden = !net.admin; if (!net.admin) return; const s = $('ps-sel'), l = olds(); s.textContent = ''; s.append(new Option(l.length ? '예전 이름 고르기' : '옮길 수 있는 기록이 없어요', '')); l.forEach(([id, o]) => s.append(new Option(`${o.n} (${o.pt.toLocaleString('ko-KR')}점${o.plot ? `, 공터 ${o.plot}의 집` : ''})`, id))); $('ps-hand').textContent = '기록 옮기기'; delete $('ps-hand').dataset.sure; $('ps-hand').disabled = true; };
$('ps-sel').onchange = () => { $('ps-hand').disabled = !$('ps-sel').value; $('ps-hand').textContent = '기록 옮기기'; delete $('ps-hand').dataset.sure; };
$('ps-hand').onclick = () => { const b = $('ps-hand'), v = $('ps-sel').value; if (!v || !P) return; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = `정말 ${P.n}에게 옮기기`; return; } b.disabled = true; b.textContent = '옮기는 중'; net.hand(v, P.id); };

/* ---------- 신고 목록 ---------- 관리자 코드를 넣은 사람에게만 옵니다 */
const DAY = t => { const d = new Date(t + 324e5); return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 ${d.getUTCHours()}시`; };
const cases = () => {
  $('cs-open').hidden = !net.admin; $('cs-open').textContent = net.cases.length ? `신고 ${net.cases.length}건 보기` : '들어온 신고가 없어요'; $('cs-open').disabled = !net.cases.length; if (ui.busy() !== 'cases') return; const u = $('cs'); u.textContent = ''; $('cs-s').textContent = net.cases.length ? `${net.cases.length}명에 대한 신고가 있어요` : '남은 신고가 없어요'; const now = Date.now() + MV.clockGap;
  net.cases.forEach(c => {
    const li = el('li'), top = el('div', 'who'), q = el('ul'), b = el('div', 'btns'), act = (t, a, sure) => { const x = el('button', 'plain', t); x.type = 'button'; x.onclick = () => { if (sure && !x.dataset.sure) { x.dataset.sure = 1; x.textContent = `정말 ${t}`; return; } if (a === 'del') net.remove(c.who); else net.judge(c.who, a); }; b.append(x); };
    top.append(el('b', '', c.n), el('span', '', `${c.v}번 마을, ${c.c}명이 신고했어요`)); if (c.mu > now) top.append(el('em', '', `${DAY(c.mu)}까지 쉬는 중`));
    c.l.forEach(r => { const i = el('li'); i.append(el('span', '', `${WHY[r.why] || ''}. ${DAY(r.t)}, ${r.sn}`)); if (r.msg) i.append(el('q', '', r.msg)); q.append(i); });
    if (c.mu > now) act('쉬기 풀기', 'free'); else act('7일 동안 쉬게 하기', 'mute'); act('이름 지우기', 'name', true); act('기록 지우기', 'del', true); act('확인했어요', 'ok'); li.append(top, q, b); u.append(li);
  });
};
$('cs-open').onclick = () => { ui.show('cases'); cases(); };

/* ---------- 서버 소식 ---------- */
let rest = 0; const until = () => { const d = new Date(net.mute), n = new Date(), h = d.getHours(), same = d.toDateString() === n.toDateString(); return `${same ? '오늘' : `${d.getMonth() + 1}월 ${d.getDate()}일`} ${h < 12 ? '오전' : '오후'} ${h % 12 || 12}시 ${d.getMinutes()}분`; };
const sorry = () => ui.toast(`신고가 여러 번 들어와서 ${until()}까지 말하기와 방명록 쓰기를 쉬어요. 문제 풀기와 집 꾸미기는 할 수 있어요`, 8000);
MV.hush = () => { if (!(net.mute > Date.now() + MV.clockGap)) return false; sorry(); MV.sfx('no'); return true; };
MV.safeOn = (how, m) => {
  if (how === 'told') { if (P?.wait && P.id === m.id) { const { n } = P; P.wait = false; hide(P.id, n, true); done(); ui.toast(`신고를 보냈어요. 알려 줘서 고마워요! ${n}의 모습과 말은 숨겨 둘게요`, 7000); MV.sfx('ok'); } return; }
  if (how === 'back') { ui.toast('관리자가 예전 기록을 이어 줬어요! ‘더 보기’의 ‘캐릭터 바꾸기’를 누르면 새 이어하기 코드가 보여요. 이번에는 꼭 적어 두세요', 14000); MV.sfx('ok'); MV.game.me.avatar.emote('jump'); return; }
  if (how === 'handed') { if (ui.busy() === 'person') ui.close(); ui.toast(`${m.o}의 기록을 ${m.n}에게 옮겼어요`, 6000); MV.sfx('ok'); return; }
  if (how === 'nohand') { hand(); ui.toast({ on: '그 기록으로 지금 접속한 사람이 있어요. 잃어버린 기록이 아니라서 옮기지 않았어요', home: '새 캐릭터에 벌써 집이 있어서 옮길 수 없어요. 집을 짓지 않은 새 캐릭터로 해 주세요' }[m.why] || '기록을 찾지 못했어요', 7000); return; }
  if (how === 'cases') { cases(); return; }
  if (how === 'mute') { if (net.mute > Date.now() + MV.clockGap) { if (rest !== net.mute && !document.body.classList.contains('title')) { rest = net.mute; sorry(); } } else if (rest) { rest = 0; ui.toast('이제 다시 말하고 방명록을 쓸 수 있어요', 5000); } }
};
cases();
})();
