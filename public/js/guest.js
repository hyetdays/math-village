/* 방명록: 집마다 하나씩. 놀러 온 친구가 글과 도장을 남기고, 집주인은 답글을 쓸 수 있습니다. */
(() => {
const MV = window.MV, { net, ui } = MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const svg = (n, d, c) => `<svg viewBox="0 0 40 40" role="img" aria-label="${n}" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
const flower = Array.from({ length: 5 }, (_, i) => { const a = i / 5 * Math.PI * 2 - Math.PI / 2; return `<circle cx="${(20 + 9 * Math.cos(a)).toFixed(1)}" cy="${(20 + 9 * Math.sin(a)).toFixed(1)}" r="5.5" stroke="none"/>`; }).join('') + '<circle cx="20" cy="20" r="4.5" fill="#fff" stroke="none"/>'.replace('00', ''), star = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 6.6 : 15; return `${(20 + r * Math.cos(a)).toFixed(1)} ${(21 + r * Math.sin(a)).toFixed(1)}`; }).join('L');
const STAMP = [['하트', '<path d="M20 33C8 24 6 17 8.5 12.5 11 8 17 8 20 14c3-6 9-6 11.5-1.5C34 17 32 24 20 33z"/>'.replace(/00/g, ''), '#e8505b'], ['별', `<path d="M${star}Z"/>`, '#e8a100'], ['꽃', flower, '#e76f9a'], ['파이', '<path d="M8 14c2-3 4-3.500 7-3.500h17M15.500 11c0 9-1 15-4.5 20M25 11c-.500 9-.500 14 .500 17.500.700 2.500 3.500 2.500 5 0" fill="none" stroke-width="4"/>'.replace(/00/g, ''), '#2c918b'], ['웃는 얼굴', '<circle cx="20" cy="20" r="14" fill="none"/><circle cx="15" cy="17" r="1.200"/><circle cx="25" cy="17" r="1.200"/><path d="M13.500 23.500c3 5 10 5 13 0" fill="none"/>'.replace(/00/g, ''), '#4f86e8'], ['네잎클로버', '<path d="M20 20c-5-1-9-4-7-8s7-1 7 8c0-9 5-12 7-8s-2 7-7 8c5 1 9 4 7 8s-7 1-7-8c0 9-5 12-7 8s2-7 7-8" transform="rotate(45 20 20)"/><path d="M22 22c2 4 2 8 0 12" fill="none"/>', '#4a9d4f']];
const SAY = ['집이 정말 예뻐요!', '놀러 왔다 가요!', '같이 문제 풀어요!'];
let G = null, stamp = 0, told = false;

const ago = t => { const d = Date.now() + MV.clockGap - t, m = Math.floor(d / 6e4), K = v => new Date(v + 324e5), day = v => Math.floor((v + 324e5) / 864e5), n = day(Date.now() + MV.clockGap) - day(t), q = K(t); return m < 1 ? '방금' : m < 60 ? `${m}분 전` : n < 1 ? `${Math.floor(m / 60)}시간 전` : n < 2 ? '어제' : `${q.getUTCFullYear() !== K(Date.now()).getUTCFullYear() ? `${q.getUTCFullYear()}년 ` : ''}${q.getUTCMonth() + 1}월 ${q.getUTCDate()}일`; };
/* 쓴 사람의 얼굴 그림. 한 번에 하나씩 그려서 화면이 멈추지 않게 합니다. */
const faces = []; let faceT = 0; const face = (img, look) => { faces.push([img, look]); if (!faceT) faceT = setTimeout(paint, 60); }, paint = () => { const f = faces.shift(); faceT = 0; if (!f) return; if (f[0].isConnected) f[0].src = MV.shot('face' + JSON.stringify(f[1]), () => new MV.Avatar(f[1]).root, 200, 200, .16); if (faces.length) faceT = setTimeout(paint, 20); };

MV.guestbook = (id, n) => { G = { id, n, me: id === net.id, l: null, more: false, all: 0, wait: false }; $('gb-in').value = ''; ui.show('guest'); draw(); if (!net.notes(id)) { G.off = true; draw(); } };
STAMP.forEach(([n, d, c], i) => { const b = el('button'); b.type = 'button'; b.innerHTML = svg(n, d, c); b.setAttribute('aria-label', `${n} 도장`); b.onclick = () => { stamp = i; draw(true); MV.sfx('pop'); }; $('gb-st').append(b); });
SAY.forEach(t => { const b = el('button', '', t); b.type = 'button'; b.onclick = () => { $('gb-in').value = t; count(); }; $('gb-say').append(b); });
const count = () => { $('gb-c').textContent = `${$('gb-in').value.length}/80`; $('gb-go').disabled = !G || G.wait || !$('gb-in').value.trim(); }; $('gb-in').oninput = count;
$('gb-in').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('gb-form').requestSubmit(); } };
const draw = form => {
  if (!G || ui.busy() !== 'guest') return; $('gb-h').textContent = G.me ? '내 방명록' : `${G.n}네 방명록`; $('gb-s').textContent = G.off ? '서버와 다시 연결하고 있어요. 잠깐만 기다려 주세요' : !G.l ? '불러오는 중이에요' : G.all ? `글 ${G.all}개` : G.me ? '아직 글이 없어요' : '첫 번째 글을 남겨 보세요!'; $('gb-l').textContent = G.me ? '친구들에게 답글이나 인사를 남겨 보세요' : '하고 싶은 말을 남겨 보세요'; $('gb-say').hidden = G.me;
  [...$('gb-st').children].forEach((b, i) => b.setAttribute('aria-pressed', i === stamp)); $('gb-go').textContent = G.wait ? '남기는 중' : '남기기'; count(); if (form) return;
  const u = $('gb'), l = G.l || [], seen = l.filter(o => !MV.hidden(o.src)), gone = l.length - seen.length; u.textContent = ''; faces.length = 0; $('gb-hid').hidden = !gone; $('gb-hid').textContent = `숨긴 사람의 글 ${gone}개는 보이지 않아요`; seen.forEach(o => {
    const li = el('li'), pf = el('span', 'pf'), pic = el('img'), side = el('div', 'side'), t = el('div'), top = el('div', 'who'), s = STAMP[o.st], st = el('i'), host = o.src === G.id; pic.alt = ''; face(pic, o.look); top.append(el('b', '', o.n)); if (host) top.append(el('em', '', '집주인')); top.append(el('time', '', ago(o.t))); t.append(top, el('p', '', o.msg)); st.innerHTML = svg(`${s[0]} 도장`, s[1], s[2]); pf.append(pic); side.append(st); li.append(pf, t, side); if (host) li.className = 'host';
    if (o.src === net.id || G.me || net.admin) { const b = el('button', '', '지우기'); b.type = 'button'; b.setAttribute('aria-label', `${o.n}의 글 지우기`); b.onclick = () => { if (b.dataset.sure) net.erase(o.k); else { b.dataset.sure = 1; b.textContent = '정말 지우기'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = '지우기'; } }, 4000); } }; side.append(b); }
    if (o.src !== net.id) { const b = el('button', '', '신고'); b.type = 'button'; b.setAttribute('aria-label', `${o.n}의 글 신고하기`); b.onclick = () => MV.person(o.src, o.n, o); side.append(b); } u.append(li);
  });
  $('gb-m').hidden = !G.more;
};
/* 사람 창에서 돌아오거나 숨긴 사람이 바뀌었을 때 */
MV.guestAgain = back => { if (!G) return false; if (back) ui.show('guest'); draw(); return true; };
$('gb-m').onclick = () => { if (G?.l?.length) net.notes(G.id, G.l[G.l.length - 1].k); };
$('gb-form').onsubmit = e => { e.preventDefault(); const v = $('gb-in').value.replace(/\s+/g, ' ').trim(); if (!G || G.wait || !v) return; if (!net.write(G.id, v, stamp)) { ui.toast(net.why || '서버와 연결이 끊겼어요. 잠시 뒤 다시 해 주세요', 5000); return; } G.wait = true; draw(true); const g = G, turn = g.turn = (g.turn || 0) + 1; setTimeout(() => { if (!g.wait || g.turn !== turn) return; g.wait = false; net.forget('write'); if (G === g) draw(true); ui.toast('연결이 느려서 글을 남기지 못했어요. 다시 남기기를 눌러 주세요', 6000); }, 25000); };

/* ---------- 새 글 알림 ---------- */
const badge = () => { $('b-note').hidden = !net.un; $('note-n').textContent = net.un; $('b-note').setAttribute('aria-label', `방명록 새 글 ${net.un}개 보기`); };
$('b-note').onclick = () => MV.guestbook(net.id, net.me.n);
MV.noteHello = () => { if (told || !net.un) return; told = true; ui.toast(`방명록에 새 글이 ${net.un}개 있어요!`, 5000); MV.sfx('ok'); };
MV.noteOn = (how, m) => {
  if (how === 'list') { if (!G || m.to !== G.id) return; G.l = m.b ? [...(G.l || []), ...m.l] : m.l; G.more = m.more; G.all = m.all; G.off = false; if (m.ok) { G.wait = false; $('gb-in').value = ''; ui.toast(G.me ? '답글을 남겼어요' : m.p ? `방명록에 남겼어요! +${m.p}점` : '방명록에 남겼어요!', 3500); if (m.p) MV.game.plus(`+${m.p}점`); MV.sfx('ok'); MV.game.me.avatar.emote('wave'); $('gb-in').blur(); } draw(); return; }
  if (how === 'gone') { if (G?.l && m.to === G.id) { G.l = G.l.filter(o => o.k !== m.k); G.all = Math.max(0, G.all - 1); draw(); } return; }
  if (how === 'no') { if (G) G.wait = false; draw(true); ui.toast({ soon: '글을 너무 빨리 쓰고 있어요. 20초쯤 뒤에 다시 남겨 주세요', day: '이 집에는 하루에 5개까지 남길 수 있어요. 내일 또 남겨 주세요', who: '지금은 이 집에 남길 수 없어요', empty: '글을 적어 주세요', mute: '신고가 들어와서 지금은 글쓰기를 쉬고 있어요' }[m.why] || '남기지 못했어요. 다시 해 주세요', 5000); MV.sfx('no'); return; }
  if (how === 'new' && m.n) { told = true; if (G?.me && ui.busy() === 'guest') net.notes(G.id); else { ui.toast(`${m.n}의 글이 방명록에 새로 올라왔어요!`, 5000); MV.sfx('ok'); } } badge();
};
badge();
})();
