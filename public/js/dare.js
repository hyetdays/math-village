/* 다른 사람에게 문제 내기.
 * 지나가는 캐릭터를 누르면: 문제 내기 → 상대가 수락 → 문제를 만들어 보내기. 사람 목록에서는: 문제를 먼저 만들어 보내기 → 상대가 풀지 고르기.
 * 맞히면 두 사람 모두 점수를 받습니다. 차례와 채점, 점수는 서버가 정합니다(server.js의 dare, 규칙은 src/dare.js). */
(() => {
const MV = window.MV, T = window.THREE, { net, ui, DARE } = MV, G = MV.game, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }; if (!G || !T) return;
const J = (n, a, b) => n + MV.josa(n, a, b), now = () => Date.now() + (MV.clockGap || 0), lookOf = id => net.peers.find(p => p.by === id)?.d.look || null, face = id => { const l = lookOf(id); return MV.shot('mate' + JSON.stringify(l), () => new MV.Avatar(l || { sp: 0, fur: 0, top: 0, sym: 7, acc: 0 }).root, 150, 150, .12); };
const left = k => Math.max(0, DARE.day - (net.dy[k] || 0)), gain = k => left(k) ? `맞히면 둘 다 ${DARE.pt}점이에요!` : '오늘 점수는 다 받았지만 계속 놀 수 있어요';
const PYONG = [[620, 0, .11, .08, 'sine'], [1240, .07, .13, .07, 'sine'], [740, .24, .11, .08, 'sine'], [1480, .31, .18, .07, 'sine']];

/* ---------- 자판 ---------- 숫자와 기호는 이 자판으로, 글은 기기의 자판으로 씁니다. 칸을 눌러도 기기 자판이 가리지 않게 합니다 */
const STRIP = ['cm', '개', '원', '명', 'π', '°', '%', 'x', 'y', '³', '<', '>', ':', ',', '△', '○', 'm', 'kg', 'L', '분', '초'], MAIN = [['7'], ['8'], ['9'], ['÷', 'op'], ['('], [')'], ['4'], ['5'], ['6'], ['×', 'op'], ['²'], ['√'], ['1'], ['2'], ['3'], ['−', 'op', '-'], ['='], ['?'], ['0'], ['.'], ['/'], ['+', 'op'], ['□'], [',']];
const board = (box, list) => {
  let at = list[0], abc = false; const K = el('div', 'ks'), M = el('div', 'kg');
  const key = (t, c, fn, name) => { const b = el('button', c || '', t); b.type = 'button'; b.tabIndex = -1; if (name) b.setAttribute('aria-label', name); b.onpointerdown = e => e.preventDefault(); b.onclick = () => { fn(); MV.sfx('pop'); }; return b; };
  const put = s => { const a = at.selectionStart ?? at.value.length, b = at.selectionEnd ?? a; if (at.maxLength > 0 && at.value.length - (b - a) + s.length > at.maxLength) return; at.setRangeText(s, a, b, 'end'); at.dispatchEvent(new Event('input')); }, wipe = () => { const a = at.selectionStart ?? at.value.length, b = at.selectionEnd ?? a; if (a === b && !a) return; at.setRangeText('', a === b ? a - 1 : a, b, 'end'); at.dispatchEvent(new Event('input')); };
  const mode = on => { abc = on; box.classList.toggle('abc', on); W.textContent = on ? '숫자 자판 열기' : '가나다'; if (!MV.touch) return; list.forEach(f => { f.inputMode = on ? 'text' : 'none'; }); if (document.activeElement === at) { at.blur(); at.focus({ preventScroll: true }); } else if (on) at.focus({ preventScroll: true }); };
  STRIP.forEach(s => K.append(key(s, '', () => put(s)))); MAIN.forEach(([t, c, v]) => M.append(key(t, c, () => put(v || t)))); const W = key('가나다', 'wd', () => mode(!abc)); if (MV.touch) M.append(W); else M.append(el('span')); if (!MV.touch) M.lastChild.style.gridColumn = 'span 2'; M.append(key('띄어쓰기', 'sp', () => put(' ')), key('지우기', 'bs', wipe)); box.append(K, M);
  list.forEach(f => { f.addEventListener('focus', () => { at = f; }); if (MV.touch) f.inputMode = 'none'; });
  return { open: f => { at = f; if (MV.touch) mode(false); f.focus({ preventScroll: true }); } };
};
const Q = $('as-q'), A = $('as-a'), R = $('dq-a'); Q.maxLength = DARE.q; A.maxLength = R.maxLength = DARE.a; const askPad = board($('as-k'), [Q, A]), solvePad = board($('dq-k'), [R]);

/* ---------- 캐릭터를 눌렀을 때 ---------- */
let P = null; const mate = (id, n) => { P = { id, n }; $('mt-pic').src = face(id); $('mt-h').textContent = n; $('mt-s').textContent = '무엇을 할까요?'; $('mt-p').textContent = `먼저 물어보고, 좋다고 하면 문제를 만들어 보내요. ${gain('qa')}`; $('mt-gift').hidden = !MV.giftTo; $('mt-more').hidden = !MV.person; ui.show('mate'); MV.sfx('pop'); since = performance.now(); };
/* 휴대폰에서는 화면을 누른 손가락이 떨어질 때 막 열린 창의 단추까지 눌릴 수 있어서, 열리자마자 들어온 것은 버립니다 */
let since = 0; $('mate').addEventListener('click', e => { if (performance.now() - since < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
$('mt-ask').onclick = () => { const { id } = P; if (MV.hush?.()) return; ui.close(); if (!net.dare('ask', { to: id })) ui.toast(net.why, 4500); };
$('mt-wave').onclick = () => { ui.close(); const o = [...G.others.values()].find(o => net.peers.some(p => p.by === P.id && p.d === o.d)); G.perform('wave', o ? { x: o.x, z: o.z } : { x: G.me.x, z: G.me.z + 1 }); };
$('mt-gift').onclick = () => MV.giftTo(P.id, P.n); $('mt-more').onclick = () => MV.person(P.id, P.n);
/* 걸어가는 사람도 잘 눌리게 몸 둘레를 넉넉히 봅니다. 화면에서 30픽셀 안이거나, 광선이 몸을 스치면 됩니다 */
const V = new T.Vector3(), W = new T.Vector3(); MV.taps.push(ray => {
  const Z = G.me.zone; if (MV.deco.on || Z.sea || G.mode !== 'play') return false; const big = (1 + MV.over * 1.7) * (Z.scale || 1); let best = null, bd = 1e9;
  net.peers.forEach(p => { if (p.isMe || p.d.s !== Z.id) return; const o = G.others.get(p.key); if (!o || o.zid !== Z.id || !o.avatar.root.parent) return; V.copy(o.avatar.root.position); V.y += (o.d.sit && !o.avatar.ridden ? .8 : .95) * big; if (MV.over > 0) V.y -= MV.bendDrop?.(V, G.cam) || 0;
    const d = ray.ray.distanceToPoint(V) / big; W.copy(V).project(G.cam); const far = V.distanceTo(ray.ray.origin), w = Math.tan(G.cam.fov * Math.PI / 360) * far * 60 / innerHeight / big; if (W.z < 1 && d < Math.max(.52, w) && far < bd) { bd = far; best = p; } });
  if (!best) return false; mate(best.by, best.d.n); return true;
});
/* 사람 목록의 ‘문제’ 단추: 문제부터 만들어 보냅니다 */
MV.mateRow = (li, id, n) => { if (!id || id === net.id || MV.hidden?.(id)) return; const b = el('button', 'togift toask', '문제'); b.type = 'button'; b.setAttribute('aria-label', `${n}에게 문제 내기`); b.onclick = () => { if (!MV.hush?.()) make({ id, n }); }; li.append(b); };

/* ---------- 문제 만들기 ---------- C.k가 있으면 수락받은 문제, 없으면 사람 목록에서 바로 보내는 문제 */
const pick = l => l[Math.floor(Math.random() * l.length)], rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), EX = [() => { const a = rnd(3, 9), b = rnd(3, 9); return [`${a} × ${b} = ?`, a * b]; }, () => { const a = rnd(3, 9), b = rnd(3, 9); return [`${a * b} ÷ ${a} = ?`, b]; }, () => { const a = rnd(12, 60), b = rnd(12, 60); return [`${a} + □ = ${a + b}, □는?`, b]; }, () => { const a = rnd(3, 8), b = rnd(3, 9), w = pick(['귤', '사탕', '붕어빵', '쿠키']); return [`${J(w, '이', '가')} 한 봉지에 ${a}개씩 ${b}봉지 있어요. 모두 몇 개?`, a * b]; }, () => { const a = rnd(3, 15); return [`한 변이 ${a}cm인 정사각형의 둘레는 몇 cm?`, a * 4]; }, () => { const a = rnd(2, 9) * 100, p = pick([10, 20, 25, 50]); return [`${a}의 ${p}%는?`, a * p / 100]; }, () => { const a = rnd(4, 12); return [`${a}² − ${a} = ?`, a * a - a]; }, () => { const a = rnd(2, 9), b = rnd(1, 9), x = rnd(2, 9); return [`${a}x + ${b} = ${a * x + b}일 때 x는?`, x]; }, () => { const a = rnd(20, 80), b = rnd(20, 80); return [`삼각형의 두 각이 ${a}°, ${b}°예요. 나머지 한 각은 몇 도?`, 180 - a - b]; }];
let C = null; const make = c => {
  C = { ...c, wait: false, sure: '' }; Q.value = A.value = ''; $('as-h').textContent = `${c.n}에게 문제 내기`; $('as-s').textContent = `${c.k ? `${J(c.n, '이', '가')} 기다리고 있어요. ` : ''}${gain('qa')}`; ui.show('ask'); draw(); askPad.open(Q); $('ask').scrollTop = 0;
};
const draw = m => { $('as-n').textContent = `${Q.value.length}/${DARE.q}`; $('as-w').textContent = m || ''; $('as-go').disabled = !C || C.wait; $('as-go').textContent = C?.wait ? '보내는 중' : '문제 보내기'; };
Q.oninput = A.oninput = () => { if (C) C.sure = ''; draw(); }; Q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); A.focus(); } };
$('as-ex').onclick = () => { const [q, a] = pick(EX)(); Q.value = q; A.value = String(a); if (C) C.sure = ''; draw('숫자나 글을 바꿔서 나만의 문제로 만들어 보세요'); };
$('as-f').onsubmit = e => {
  e.preventDefault(); if (!C || C.wait) return; const q = Q.value.trim(), a = A.value.trim(); if (!q) { draw('문제를 적어 주세요'); Q.focus(); return; } if (!a) { draw('정답도 적어 주세요'); A.focus(); return; }
  if (/\*\*/.test(MV.veil(`${q} ${a}`))) { draw('고운 말로 적어 주세요'); MV.sfx('no'); return; }
  const v = MV.calc(q); if (v !== null && !MV.sameAnswer(a, String(v)) && C.sure !== q + a) { C.sure = q + a; draw('계산해 보니 답이 달라요. 이대로 보내려면 한 번 더 눌러 주세요'); MV.sfx('no'); return; }
  if (!net.dare(C.k ? 'send' : 'ask', { ...(C.k ? { k: C.k } : { to: C.id }), q, a })) { draw(net.why); return; } C.wait = true; draw(); const c = C; setTimeout(() => { if (C === c && c.wait) { c.wait = false; draw('연결이 느려요. 다시 눌러 주세요'); } }, 8000);
};

/* ---------- 문제 풀기 ---------- */
let D = null; const solve = o => { D = { ...o, on: true, wait: false }; $('dq-pic').src = face(o.id); $('dq-h').textContent = `${o.n}의 퀴즈`; $('dq-q').textContent = o.q; R.value = ''; $('dq-f').hidden = false; $('dq-end').hidden = true; $('dq-no').hidden = !MV.person; tell(''); ui.show('dq'); solvePad.open(R); $('dq').scrollTop = 0; };
const tell = m => { $('dq-w').textContent = m; $('dq-s').textContent = `기회가 ${D.left}번 남았어요. ${gain('qs')}`; $('dq-go').disabled = D.wait; };
$('dq-f').onsubmit = e => { e.preventDefault(); if (!D?.on || D.wait) return; const a = R.value.trim(); if (!a) { tell('답을 적어 주세요'); return; } if (!net.dare('try', { k: D.k, a })) { tell(net.why); return; } D.wait = true; tell(''); const d = D; setTimeout(() => { if (D === d && d.wait) { d.wait = false; tell('연결이 느려요. 다시 눌러 주세요'); } }, 8000); };
const result = (ok, t, s) => { D.on = false; $('dq-f').hidden = true; const e = $('dq-end'); e.hidden = false; e.classList.toggle('no', !ok); $('dq-r').textContent = t; $('dq-t').textContent = s; $('dq-s').textContent = ''; MV.sfx(ok ? 'ok' : 'no'); $('dq-x').focus({ preventScroll: true }); };
$('dq-x').onclick = () => ui.close(); $('dq-re').onclick = () => { const { id, n } = D; if (!MV.hush?.()) make({ id, n }); }; $('dq-no').onclick = () => MV.person(D.id, D.n);

/* ---------- 뿅뿅 알림 ---------- 물어보기(in), 수락받음(make), 문제가 왔음(solve), 기다리는 중(wait). 다른 창을 보는 동안에는 기다렸다가 보여 줍니다 */
let L = [], shown = null; const KEY = 'math-village-noquiz', add = c => { L = [...L.filter(x => x.k !== c.k), c]; }, drop = k => { L = L.filter(x => x.k !== k); }; let quiet = 0; try { quiet = +localStorage.getItem(KEY) || 0; } catch {}
const CARD = {
  in: c => [`뿅뿅! ${c.n}의 퀴즈 풀어 볼래?`, gain('qs'), '풀어 볼래!', '나중에'], make: c => [`${J(c.n, '이', '가')} 좋대요!`, '이제 문제를 만들어 보내요', '문제 만들기', '그만두기'], solve: c => [`${c.n}의 문제가 왔어요!`, gain('qs'), '문제 풀기', '그만두기'], wait: c => [c.say, '', '', '그만'],
};
const yes = c => { drop(c.k); if (c.w === 'in') { if (!net.dare('yes', { k: c.k })) ui.toast(net.why, 4500); } else if (c.w === 'make') make(c); else if (c.w === 'solve') solve(c); }, no = c => { drop(c.k); net.dare(c.w === 'in' ? 'no' : c.w === 'make' || c.mine ? 'drop' : 'stop', { k: c.k }); };
$('dr-y').onclick = () => shown && yes(shown); $('dr-n').onclick = () => { if (shown) { no(shown); MV.sfx('pop'); } }; $('dr-off').onclick = () => { quiet = net.today(); try { localStorage.setItem(KEY, quiet); } catch {} L.filter(c => c.w === 'in').forEach(c => { drop(c.k); net.dare('no', { k: c.k, why: 'off' }); }); ui.toast('오늘은 다른 사람이 내는 문제를 받지 않을게요. 내일부터 다시 받아요', 5500); };
let beat = 0; MV.steps.push((dt, Z, mode) => {
  if ((beat -= dt) > 0) return; beat = .15; const t = now(); L.filter(c => c.u + 1500 < t).forEach(c => { drop(c.k); if (c.w === 'in') net.dare('no', { k: c.k, why: 'late' }); });
  /* 문제를 만들거나 푸는 창을 닫으면 그만둔 것입니다. 신고 창으로 간 동안에는 기다립니다 */
  const b = ui.busy(); if (C && b !== 'ask') { if (C.k && !C.wait) net.dare('drop', { k: C.k }); C = null; } if (D && b !== 'dq' && b !== 'person') { if (D.on) { net.dare('stop', { k: D.k }); ui.toast('문제 풀기를 그만두었어요', 3000); } D = null; }
  const free = mode === 'play' && !b && !MV.deco.on; let c = free ? L.find(c => c.w !== 'wait') : null; if (c && c.auto && (c.w === 'make' || c.w === 'solve')) { yes(c); return; } c ||= free ? L.find(c => c.w === 'wait') : null; const key = c && `${c.k}${c.w}${c.say || ''}`;
  if (key === (shown && `${shown.k}${shown.w}${shown.say || ''}`)) return; shown = c || null; const box = $('dare'); box.hidden = !c; if (!c) return; const [t1, t2, y, n] = CARD[c.w](c); box.classList.toggle('wait', c.w === 'wait'); $('dr-pic').src = face(c.id); $('dr-t').textContent = t1; $('dr-s').textContent = t2; $('dr-y').textContent = y; $('dr-n').textContent = n; $('dr-off').hidden = c.w !== 'in'; box.style.animation = 'none'; void box.offsetWidth; box.style.animation = ''; if (c.w === 'wait') return; MV.play(PYONG); navigator.vibrate?.([60, 60, 60]);
});

/* ---------- 서버 소식 ---------- */
net.onDare = (how, m) => {
  const o = { k: m.k, id: m.id, n: m.n, u: m.u, left: m.left };
  if (how === 'in') {
    if (m.st === 0 || m.st === 2) { if (MV.hidden?.(m.id)) { net.dare('no', { k: m.k }); return; } if (quiet === net.today()) { net.dare('no', { k: m.k, why: 'off' }); return; } add({ ...o, w: 'in' }); }
    else if (m.st === 1) add({ ...o, w: 'wait', say: `${J(m.n, '이', '가')} 문제를 만들고 있어요` }); else if (D?.k === m.k && D.on) D.left = m.left; else add({ ...o, w: 'solve', q: m.q, auto: 1 }); return;
  }
  if (how === 'dropped') { drop(m.k); ui.toast(`${J(m.n, '이', '가')} 문제 내기를 그만두었어요`, 4000); return; }
  if (how === 'out') {
    if (m.how === 'sent') { if (m.st === 2 && C && !C.k) { C = null; ui.close(); ui.toast(`${m.n}에게 문제를 보냈어요! 풀면 알려 줄게요`, 4500); MV.sfx('ok'); } if (m.st === 0) add({ ...o, w: 'wait', mine: 1, say: `${m.n}에게 물어봤어요` }); return; }
    if (m.how === 'yes') { if (C?.k === m.k) return; add({ ...o, w: 'make', auto: 1 }); MV.play(PYONG); return; }
    drop(m.k); if (m.how === 'go') { if (C?.k === m.k) { C = null; ui.close(); MV.sfx('ok'); ui.toast(`문제를 보냈어요! ${J(m.n, '이', '가')} 풀고 있어요`, 4500); } else ui.toast(`${J(m.n, '이', '가')} 문제를 풀기 시작했어요!`, 4000); return; }
    if (m.how === 'right') { if (m.p) G.plus(`+${m.p}점`); MV.sfx('ok'); if (!ui.busy() && !G.me.seat) G.me.avatar.emote('jump'); ui.toast(`딩동댕! ${J(m.n, '이', '가')} 맞혔어요!${m.p ? ` 둘 다 +${m.p}점` : m.c >= DARE.day ? ' 오늘 문제 내기 점수는 다 받았어요' : ''}`, 6000); G.capped(); return; }
    if (C?.k === m.k) { C = null; ui.close(); } ui.toast({ wrong: `${J(m.n, '이', '가')} ${DARE.tries}번 모두 틀렸어요. 어려운 문제였나 봐요!`, stop: `${J(m.n, '이', '가')} 풀기를 그만두었어요`, no: { off: `${J(m.n, '은', '는')} 오늘 문제를 받지 않고 있어요`, late: `${J(m.n, '이', '가')} 지금은 대답이 없어요` }[m.why] || `${J(m.n, '이', '가')} 나중에 풀고 싶대요` }[m.how] || '', 5000); return;
  }
  if (how === 'tried') {
    if (D?.k !== m.k) return; D.wait = false; if (m.ok) { result(true, `딩동댕! 정답이에요${m.p ? ` +${m.p}점` : ''}`, `${m.p ? '' : '오늘 푸는 점수는 다 받았어요. '}${m.b ? `문제를 낸 ${D.n}도 +${m.b}점을 받았어요!` : m.p ? '이번에는 내가 문제를 내 볼까요?' : '내일 또 받을 수 있어요'}`); if (m.p) G.plus(`+${m.p}점`); G.capped(); return; }
    D.left = m.left; if (m.a !== undefined) { result(false, '아쉬워요!', `정답: ${m.a}. 다음에는 꼭 맞혀 보세요!`); return; } tell('아쉬워요, 다시 생각해 볼까요?'); MV.sfx('no'); R.select(); const s = $('dq'); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); return;
  }
  if (how === 'refused') {
    const n = m.n || '그 사람', t = { off: `${J(n, '이', '가')} 지금 접속해 있지 않아요`, wait: '먼저 낸 문제가 아직 끝나지 않았어요', busy: `${n}에게 온 문제가 많아요. 조금 뒤에 내 보세요`, soon: '조금 천천히 내 주세요. 잠시 뒤 다시 할 수 있어요', empty: '문제와 답을 모두 적어 주세요', bad: '고운 말로 적어 주세요', gone: '시간이 지나서 이 문제는 끝났어요' }[m.why]; if (m.why === 'mute') { MV.hush?.(); if (C) { C.wait = false; draw(); } return; }
    if (C && (m.w === 'send' || m.w === 'ask')) { C.wait = false; if (m.why === 'gone' || (m.w === 'send' && m.why === 'off')) { C = null; ui.close(); ui.toast(t, 5000); } else draw(t); return; } if (D && m.k === D.k) { D.on = false; D = null; ui.close(); } drop(m.k); ui.toast(t || '조금 뒤에 다시 해 주세요', 5000);
  }
};
MV.dareNow = () => ({ L, C, D, shown });
})();
