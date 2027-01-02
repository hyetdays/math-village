/* 화면 위에 뜨는 것들: 메뉴판, 순위, 문제, 말하기, 캐릭터 만들기 */
(() => {
const MV = window.MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const ui = MV.ui = {}; let open = null, back = null;

/* ---------- 수식 ---------- */
const math = s => String(s).split('$').map((t, i) => { if (!(i % 2)) return t; try { return window.katex.renderToString(t, { throwOnError: false, strict: false }); } catch { return `<i>${t.replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2').replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\\[a-z]+|[{}]/g, ' ')}</i>`; } }).join('');

/* ---------- 창 열고 닫기 ---------- */
const show = ui.show = (id, rect) => {
  if (open) $(open).hidden = true; else back = document.activeElement;
  open = id; const n = $(id); n.hidden = false; $('say').hidden = true;
  const b = n.querySelector('.board');
  if (b) { const w = innerWidth, h = innerHeight; b.style.setProperty('--fx', rect ? `${rect.x - w / 2}px` : '0px'); b.style.setProperty('--fy', rect ? `${rect.y - h / 2}px` : '0px'); b.style.setProperty('--fs', rect ? Math.max(.12, Math.min(1, rect.w / b.offsetWidth)) : .6); }
  n.scrollTop = 0; (n.querySelector('[data-first]') || n.querySelector('button'))?.focus({ preventScroll: true }); MV.sfx('pop');
};
ui.close = () => { if (!open) return; $(open).hidden = true; open = null; if (back && back !== document.body && back.isConnected) back.focus?.({ preventScroll: true }); document.activeElement?.blur?.(); quiz = null; };
ui.busy = () => open || (MV.photo?.on ? 'photo' : null); ui.quizState = () => quiz && !quiz.done ? { id: quiz.id, p: quiz.p, from: quiz.from } : null;
document.querySelectorAll('.cover').forEach(c => { c.querySelector('.x').onclick = ui.close; c.addEventListener('pointerdown', e => { if (e.target === c && c.id !== 'quiz') ui.close(); }); });
/* 나중에 만들어지는 창(망원경 등)의 닫기도 잊지 않고 닫히게 합니다. 닫기에 따로 정해 둔 일이 있으면 그것만 합니다 */ document.addEventListener('click', e => { const x = e.target.closest?.('.cover .x'); if (x && !x.onclick) ui.close(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (open) ui.close(); else if (!$('say').hidden) ui.sayPanel(false); } if (e.key === 'Tab' && open) { const f = [...$(open).querySelectorAll('button,input,textarea')].filter(b => !b.disabled && b.offsetParent); if (!f.length) return; const a = document.activeElement; if (e.shiftKey && (a === f[0] || !$(open).contains(a))) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (a === f[f.length - 1] || !$(open).contains(a))) { e.preventDefault(); f[0].focus(); } } });

let tT; ui.toast = (t, ms = 3200) => { const n = $('toast'); n.textContent = t; n.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => n.classList.remove('on'), ms); };

/* ---------- 이야기 창 ---------- */
ui.talk = (name, text, btns = []) => {
  $('npc-n').textContent = name; $('npc-t').textContent = text; const b = $('npc-b'); b.textContent = '';
  [...btns, ['닫기', ui.close, 'plain']].forEach(([t, f, c], i) => { const n = el('button', c || 'main', t); n.onclick = f; if (!i) n.dataset.first = 1; b.append(n); }); show('npc');
};

/* ---------- 메뉴판 ---------- */
const hex = n => '#' + n.toString(16).padStart(6, '0');
const cupSvg = (m, line = '#fffaf0', fill = 'rgba(255,250,240,.12)') => {
  const d = hex(m.drink), s = `fill="none" stroke="${line}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"`, steam = `<path d="M38 20c-4-5 4-7 0-13M50 20c-4-5 4-7 0-13" ${s} opacity=".7"/>`;
  if (m.cup === 'ice') return `<svg viewBox="0 0 100 86" aria-hidden="true"><path d="M31 24h38l-5 54H36z" fill="${fill}"/><path d="M33 38h34l-3.5 38h-27z" fill="${d}" stroke="${line}" stroke-width="1"/><path d="M31 24h38l-5 54H36zM56 22l6-18 9-2" ${s}/><rect x="39" y="32" width="11" height="11" rx="2" transform="rotate(12 44 37)" fill="${fill}" stroke="${line}" stroke-width="2.6"/><rect x="51" y="36" width="10" height="10" rx="2" transform="rotate(-14 56 41)" fill="${fill}" stroke="${line}" stroke-width="2.6"/></svg>`;
  if (m.cup === 'demi') return `<svg viewBox="0 0 100 86" aria-hidden="true">${steam}<path d="M30 36h32c0 20-5 30-16 30S30 56 30 36z" fill="${fill}"/><ellipse cx="46" cy="36" rx="16" ry="4.5" fill="${d}"/><path d="M30 36h32c0 20-5 30-16 30S30 56 30 36zM62 42c12-2 11 13-2 13M22 74h48" ${s}/></svg>`;
  const top = m.cup === 'cocoa' ? `<ellipse cx="46" cy="34" rx="24" ry="6" fill="${d}"/><g stroke="${line === '#17414a' ? line : '#4a2a1a'}" stroke-width="2"><rect x="29" y="23" width="14" height="12" rx="4" fill="#fffaf0" transform="rotate(-10 36 29)"/><rect x="49" y="24" width="14" height="12" rx="4" fill="#ffd3de" transform="rotate(12 56 30)"/><rect x="39" y="17" width="14" height="12" rx="4" fill="#fffaf0" transform="rotate(4 46 23)"/></g>` : m.cup === 'foam' ? `<path d="M22 34c0-9 11-7 13-11 5-6 17-6 21 0 4 2 14 1 14 11z" fill="#fff8ea" stroke="${line}" stroke-width="3"/>` : m.cup === 'cream' ? `<path d="M24 34c-3-9 9-9 11-13 1-6 6-7 11-13 5 6 9 8 10 13 3 4 14 4 11 13z" fill="#fff8ea" stroke="${line}" stroke-width="3"/>` : `<ellipse cx="46" cy="34" rx="24" ry="6" fill="${d}"/>`;
  return `<svg viewBox="0 0 100 86" aria-hidden="true">${m.cup === 'mug' ? steam : ''}<path d="M22 34h48c0 25-8 37-24 37S22 59 22 34z" fill="${d}" opacity="${m.cup === 'mug' ? .25 : .8}"/>${top}<path d="M22 34h48c0 25-8 37-24 37S22 59 22 34zM69 41c16-3 15 18-4 17M14 80h64" ${s}/>${m.id === 'm12' ? `<path d="M46 38c-3-4-9-1-6 2l6 5 6-5c3-3-3-6-6-2z" transform="translate(0 -6) scale(1 .9)" fill="${line}"/>` : ''}</svg>`;
};
MV.MENU.forEach(m => { const b = el('button'); b.innerHTML = cupSvg(m); b.append(el('b', '', m.name), el('span', '', m.grade), el('small', '', `${m.pt}점`)); b.onclick = () => ui.quiz(m.id); $('items').append(b); });
ui.menu = rect => show('menu', rect);

/* ---------- 순위 ---------- 이번 주(월요일 0시부터)와 전체. 지난주 1등이 자리를 양보했으면 그 사람은 등수를 세지 않습니다 */
let tab = 'w'; const comma = n => n.toLocaleString('ko-KR'), giver = () => { const c = MV.net.week?.c; return c && c.y ? c.id : ''; }, board = () => tab === 'w' && MV.net.wrows ? { l: MV.net.wrows, v: r => r.wp, y: giver() } : { l: rowsNow, v: r => r.pt, y: '' }, isGiver = (r, y) => !!y && (r.id === y || (r.me && MV.net.id === y));
const drawRows = () => {
  const o = $('rows'), { l: rows, v, y } = board(); o.textContent = ''; if (!rows.length) o.append(el('li', 'none', tab === 'w' ? '이번 주는 아직 아무도 없어요. 첫 문제를 맞혀 보세요!' : '아직 아무도 없어요. 첫 문제를 맞혀 보세요!'));
  let no = 0; const ranked = []; rows.forEach(r => { const g = isGiver(r, y); if (!g) { no++; ranked.push(r); } if (ranked.length > (MV.net.admin ? 200 : MV.TOP) || (g && no >= MV.TOP)) return; const li = el('li', `${r.me ? 'me' : ''}${g ? ' give' : ''}${!g && no < 4 ? ` n${no}` : ''}`), n = el('span', '', r.n); n.append(el('small', '', g ? '양보했어요' : tab === 'w' ? '' : `${r.sv}문제`)); li.append(el('i', '', g ? '♡' : no), n, el('b', '', `${comma(v(r))}점`)); li.lastChild.style.fontWeight = 400; MV.rowExtra?.(li, r.me ? null : r.id); o.append(li); });
  const k = ranked.findIndex(r => r.me), far = (i, t) => { const d = v(ranked[i]) - v(ranked[k]); return d ? `${t}와 ${comma(d)}점 차이예요` : `${t}와 점수가 같아요`; }, me = rows.find(r => r.me); $('rank-me').textContent = me && isGiver(me, y) ? '이번 주는 1등 자리를 양보하고 있어요. 고마워요!' : k < 0 ? '문제를 맞히면 내 이름이 순위에 올라가요' : k >= MV.TOP ? `나는 지금 ${k + 1}위, 모은 점수 ${comma(v(ranked[k]))}점이에요. ${far(MV.TOP - 1, `${MV.TOP}위`)}` : k ? `나는 지금 ${k + 1}위, ${far(k - 1, '바로 위')}` : '지금 1위예요!';
  [['rk-w', 'w'], ['rk-a', 'a']].forEach(([id, t]) => $(id)?.setAttribute('aria-pressed', tab === t)); MV.rankTop?.(tab);
};
let rowsNow = []; ui.setRank = rows => { rowsNow = rows; if (open === 'rank') drawRows(); const y = giver(), W = (MV.net.wrows || rows).filter(r => !isGiver(r, y)), k = W.findIndex(r => r.me), own = (MV.net.wrows || rows).some(r => r.me && isGiver(r, y)); $('m-pt').textContent = `${comma(MV.net.me.pt)}점`; $('m-rank').textContent = own ? '이번 주는 양보 중' : k < 0 ? '이번 주 순위 없음' : `이번 주 ${k + 1}위`; $('m-name').textContent = MV.net.me.n; ui.money?.(); };
ui.rank = rect => { tab = 'w'; drawRows(); if ($('rank-day') && MV.net.left) { const l = MV.net.left(), m = MV.DAY_MAX; $('rank-day').textContent = `오늘 모은 점수 ${comma(m - l)}점 / 하루 ${comma(m)}점까지`; } show('rank', rect); }; [['rk-w', 'w'], ['rk-a', 'a']].forEach(([id, t]) => { if ($(id)) $(id).onclick = () => { tab = t; drawRows(); $('rows').scrollTop = 0; }; });
$('mine').onclick = () => ui.rank();

/* ---------- 문제 ---------- */
let quiz = null; const OK = ['정답이에요!', '완벽해요!', '바로 그거예요!', '멋지게 풀었어요!'];
const num = v => String(v).replace('-', '−');
const lead = c => math(c.startsWith('T:') ? c.slice(2) : `$${c}$`);
/* 오늘 모을 수 있는 점수를 다 모았으면 문제를 풀기 전에도 알려 줍니다 */
const doneToday = () => !!MV.net.left && !MV.net.left(), fullToday = () => { const f = $('q-full'); if (f) f.hidden = !doneToday(); };
/* from: 개념 책에서 넘어온 문제면 { units, page } */
/* 힌트: 누를 때마다 개념 → 첫걸음 → 접기. 점수는 깎이지 않습니다. */
const NAME = ['개념', '첫걸음'], tips = () => {
  const { id, p } = quiz, all = MV.hint(id, p), n = quiz.hint || 0, b = $('q-hint'), t = $('q-tip'), L = MV.lesson(id, p); b.hidden = quiz.done || !all.length; b.textContent = !n ? '힌트 보기' : n < all.length ? '힌트 하나 더' : '힌트 접기'; b.setAttribute('aria-expanded', n > 0);
  t.textContent = ''; t.hidden = !n; all.slice(0, n).forEach((s, i) => { const d = el('p'); d.append(el('b', '', NAME[i])); d.insertAdjacentHTML('beforeend', math(s)); t.append(d); });
  $('q-note').hidden = !L || !!quiz.from; if (L) $('q-note').textContent = `스터디룸 『${L.grade}』 책의 ‘${L.t}’에서 더 공부할 수 있어요`;
};
$('q-hint').onclick = () => { if (!quiz || quiz.done) return; quiz.hint = ((quiz.hint || 0) + 1) % (MV.hint(quiz.id, quiz.p).length + 1); tips(); if (quiz.hint) $('q-tip').lastChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
ui.quiz = (id, saved, from = null) => {
  const m = MV.MENU.find(v => v.id === id); if (!m) return; const p = saved || MV.makeProblem(id, undefined, from?.units); quiz = { id, m, p, from, done: false };
  $('q-cup').innerHTML = cupSvg(m, '#17414a', '#e6f1ea'); $('q-name').textContent = m.name; $('q-grade').textContent = `${m.grade} (${m.pt}점)`; $('q-unit').textContent = p.u; $('q-text').innerHTML = math(p.q); $('q-fig').innerHTML = p.fig || ''; tips(); $('q-end').hidden = true; MV.luckOff?.(); fullToday();
  const a = $('q-ans'); a.textContent = ''; a.hidden = false;
  if (p.choices) {
    const g = el('div', 'opts'); p.choices.forEach((c, i) => { const b = el('button'); b.type = 'button'; b.innerHTML = `<i>${i + 1}</i><span>${lead(c)}</span>`; b.onclick = () => finish(i === p.correct, i); g.append(b); }); g.firstChild.dataset.first = 1; a.append(g);
  } else {
    const g = el('div', 'num'), L = el('div'), f = el('div', 'field'), inp = el('input'); Object.assign(inp, { id: 'ans', type: 'text', inputMode: 'none', autocomplete: 'off', maxLength: 10 }); inp.setAttribute('aria-label', '정답 입력'); inp.dataset.first = 1; inp.placeholder = '정답';
    inp.oninput = () => { inp.value = inp.value.replace(/[−–]/g, '-').replace(/[^0-9.\-]/g, '').replace(/(?!^)-/g, '').replace(/(\..*)\./g, '$1'); go.disabled = !/\d/.test(inp.value); };
    f.append(inp); if (p.unit) f.append(el('span', '', p.unit)); const go = el('button', 'main', '정답 확인'); go.type = 'submit'; go.disabled = true; L.append(f, go);
    const k = el('div', id === 'e12' ? 'keys easy' : 'keys');(id === 'e12' ? ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0'] : ['7', '8', '9', '4', '5', '6', '1', '2', '3', '−', '0', '.']).forEach(c => { const b = el('button', '', c); b.type = 'button'; b.style.setProperty('--o', '1234567890−.'.indexOf(c)); b.onclick = () => { if (c === '−') inp.value = inp.value.startsWith('-') ? inp.value.slice(1) : '-' + inp.value; else if (inp.value.length < 10) inp.value += c; inp.oninput(); }; if (c === '−') b.setAttribute('aria-label', '음수 부호'); k.append(b); });
    const del = el('button', '', '지우기'); del.type = 'button'; del.className = 'del'; del.onclick = () => { inp.value = inp.value.slice(0, -1); inp.oninput(); }; k.append(del); g.append(L, k); a.append(g);
  }
  const s = el('button', '', '다른 문제로 바꾸기'); s.type = 'button'; s.id = 'skip'; s.onclick = () => ui.quiz(id, null, from); a.append(s); $('q-menu').textContent = from ? '책으로' : '메뉴판으로'; show('quiz');
};
$('q-form').onsubmit = e => { e.preventDefault(); if (!quiz || quiz.done || quiz.p.choices) return; const v = $('ans').value; if (!/\d/.test(v)) return; finish(Math.abs(Number(v) - quiz.p.a) < 1e-9); };
const finish = (ok, i) => {
  if (!quiz || quiz.done) return; quiz.done = true; tips(); const { p, m } = quiz, was = MV.net.myRank();
  if (p.choices) { [...document.querySelectorAll('.opts button')].forEach((b, k) => { b.disabled = true; if (k === p.correct) b.classList.add('good'); else if (k === i) b.classList.add('bad'); }); $('skip').remove(); } else $('q-ans').hidden = true;
  const end = $('q-end'); end.hidden = false; end.classList.toggle('no', !ok); let sol = p.choices ? '' : `정답은 ${num(p.a)}${p.unit || ''}입니다. `;
  if (ok) { const got = MV.game.reward(m), now = MV.net.myRank(); $('q-res').textContent = `${OK[Math.floor(Math.random() * OK.length)]}${got ? ` +${got}점` : ''}`; fullToday(); sol = `모은 점수는 모두 ${MV.net.me.pt.toLocaleString('ko-KR')}점이에요. ` + (got < m.pt ? `오늘 모을 수 있는 ${MV.capText()}을 다 채웠어요! 밤 12시가 지나면 점수가 다시 올라가요. ` : '') + (was && now < was ? `${was}위에서 ${now}위로 올라갔어요! ` : ''); confetti(); MV.sfx('ok'); }
  else { $('q-res').textContent = '아쉬워요, 다시 도전해요'; MV.sfx('no'); }
  $('q-sol').innerHTML = ''; if (sol) $('q-sol').append(sol); $('q-sol').insertAdjacentHTML('beforeend', math(p.sol));
  $('q-more').textContent = ok ? '한 잔 더' : '다시 도전'; $('q-more').focus({ preventScroll: true }); end.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
};
$('q-more').onclick = () => quiz && ui.quiz(quiz.id, null, quiz.from); $('q-menu').onclick = () => { const q = quiz; if (q?.from) ui.openBook(q.id, q.from.page); else ui.menu(); };
const confetti = () => { const c = ['#ffc94d', '#23807b', '#ff6f59', '#4f86e8', '#8f6ad1'], s = ['+', '−', '×', '÷', 'π', '=', '√']; for (let i = 0; i < 20; i++) { const n = el('span', 'fly', s[i % 7]), a = i / 20 * 6.283, r = 170 + Math.random() * 190; n.style.cssText = `left:50%;top:44%;color:${c[i % 5]};--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r - 70}px;--a:${Math.random() * 400 - 200}deg;z-index:9`; $('quiz').append(n); setTimeout(() => n.remove(), 1400); } };

/* ---------- 개념 책장 ---------- */
let read = null; const marks = {}; ui.readState = () => open === 'book' ? read : null;
MV.BOOKS.forEach(b => { const n = el('button', 'vol'); n.style.setProperty('--c', b.color); n.append(el('i', '', b.mark), el('b', '', b.grade.replace(' ', '\n')), el('span', '', `개념 ${b.list.length}개`)); n.onclick = () => { MV.game.takeBook(b.id); ui.openBook(b.id, marks[b.id] ?? 0); }; n.dataset.id = b.id; $('vols').append(n); });
ui.books = () => { const h = MV.game.book(); [...$('vols').children].forEach(n => { n.classList.toggle('held', n.dataset.id === h); n.lastChild.textContent = n.dataset.id === h ? '들고 있음' : `개념 ${MV.book(n.dataset.id).list.length}개`; }); $('putback').hidden = !h; show('books'); };
$('putback').onclick = () => { MV.game.takeBook(null); ui.close(); ui.toast('책을 책장에 꽂았어요'); };
ui.carrying = id => { const b = $('b-book'), k = id && MV.book(id); b.hidden = !k; if (k) { b.style.setProperty('--c', k.color); b.setAttribute('aria-label', `${k.grade} 개념 책 펼치기`); } };
$('b-book').onclick = () => { const id = MV.game.book(); if (id) ui.openBook(id, marks[id] ?? 0); };

/* ---------- 펼친 책 ---------- page 0은 차례, 1부터 개념 */
const leaf = (...n) => { const d = el('div', 'leaf'); d.append(...n); return d; }, rich = (t, c, s) => { const n = el(t, c); n.innerHTML = math(s); return n; };
ui.openBook = (id, page = 0) => {
  const b = MV.book(id); if (!b) return; const n = b.list.length, was = open === 'book' && read?.id === id ? read.page : null; page = Math.max(0, Math.min(n, page | 0)); read = { id, page }; marks[id] = page;
  $('book').style.setProperty('--c', b.color); $('bk-name').textContent = b.grade; $('bk-no').textContent = page ? `${page} / ${n}` : '차례'; $('bk-prev').disabled = !page; $('bk-next').disabled = page === n; $('bk-toc').hidden = !page; const P = $('bk-pages');
  if (!page) {
    const half = Math.ceil(n / 2), part = (from, to) => { const o = el('ol'); o.start = from + 1; b.list.slice(from, to).forEach((c, i) => { const l = el('li'), x = el('button'); x.append(el('b', '', c.t), el('span', '', c.g)); x.onclick = () => ui.openBook(id, from + i + 1); l.append(x); o.append(l); }); return o; };
    P.replaceChildren(leaf(el('h2', '', '차례'), part(0, half)), leaf(part(half, n))); P.className = 'pages toc';
  } else {
    const c = b.list[page - 1], L = leaf(el('span', 'when', c.g), el('h2', '', c.t), rich('p', '', c.s)), R = leaf(el('h3', '', '꼭 기억하기')), u = el('ul'); if (c.fig) { const f = el('div', 'fig'); f.innerHTML = c.fig; L.append(f); }
    c.f.forEach(t => u.append(rich('li', '', t))); R.append(u, el('h3', '', '예제'), rich('p', 'ex', c.q), rich('p', 'an', c.a));
    if (c.u) { const g = el('button', 'main', '이 개념 문제 풀기'); g.onclick = () => ui.quiz(id, null, { units: c.u, page }); R.append(g); } P.replaceChildren(L, R); P.className = 'pages';
  }
  P.scrollTop = 0; if (was !== null && was !== page) { const f = el('div', page > was ? 'turn fwd' : 'turn back'); P.append(f); f.onanimationend = () => f.remove(); setTimeout(() => f.remove(), 700); MV.sfx('page'); $((page === n || page < was) && page ? 'bk-prev' : 'bk-next').focus({ preventScroll: true }); } else if (was === null) show('book');
};
$('bk-prev').onclick = () => ui.openBook(read.id, read.page - 1); $('bk-next').onclick = () => ui.openBook(read.id, read.page + 1); $('bk-toc').onclick = () => ui.openBook(read.id, 0); $('bk-case').onclick = () => ui.books();
addEventListener('keydown', e => { if (open !== 'book') return; if (e.key === 'ArrowRight') { e.preventDefault(); if (!$('bk-next').disabled) $('bk-next').click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); if (!$('bk-prev').disabled) $('bk-prev').click(); } });

/* ---------- 함께 있는 사람 ---------- */
ui.people = list => { $('count').textContent = list.length + 1; if (open === 'people') fillPeople(list); };
const fillPeople = list => {
  const u = $('pp'); u.textContent = ''; const add = (n, look, s, me, id) => { const li = el('li'), i = el('i'); i.style.background = MV.LOOK.fur[look.fur]; li.append(i, el('b', '', me ? `${n} (나)` : n), el('span', '', s === 'c' ? '수학 카페' : MV.hallAt(s) ? MV.hallOf(MV.hallAt(s)).n : MV.farmOf(s) ? `귤 농장(${MV.farmName(MV.farmOf(s))})` : MV.workAt?.(s) ? MV.workOf(MV.workAt(s)).n : MV.shelterAt?.(s) ? '동물 친구 쉼터' : MV.obsAt?.(s) ? '별빛 천문대 2층' : MV.wearAt?.(s) ? `${MV.isle(MV.wearAt(s)).n} ${s[0] === 'k' ? '옷가게' : '미용실'}` : MV.outside(s) ? MV.isle(MV.outside(s)).n : MV.homeAt(s) ? `${MV.homeName(MV.net.homes.get(MV.homeAt(s)))}${s[0] === 'u' ? ' 2층' : ''}` : s === 's' ? '바다 위' : '마을')); li.children[1].style.fontWeight = 400; if (!me) { MV.mateRow?.(li, id, n); MV.giftBtn?.(li, id, n); } MV.rowExtra?.(li, id); if (!me) MV.moreBtn?.(li, id, n); u.append(li); };
  add(MV.net.me.n, MV.net.me.look, MV.game.zoneId(), true); list.forEach(p => add(p.d.n, p.d.look, p.d.s, false, p.by));
  $('pp-s').textContent = MV.net.state === 'on' ? `지금 ${list.length + 1}명이 ${MV.net.town?.n > 1 ? `${MV.net.town.v}번 ` : ''}마을에 있어요` : MV.net.state === 'solo' ? '지금은 혼자 둘러보는 중이에요. 초대받은 계정으로 로그인하면 함께 있을 수 있어요' : '다른 사람들과 연결하는 중이에요';
};
$('b-people').onclick = () => { fillPeople(MV.net.peers); show('people'); };

/* ---------- 섬 지도 ---------- */
/* 위에는 고른 섬의 그림과 집 이름, 아래에는 고른 곳에서 할 수 있는 일, 그다음은 섬 목록입니다. */
let seeIsle = 1, pick = 0, dotT = 0; const hereNow = () => MV.isleIn(MV.game.zoneId());
let lastIsle = 1; ui.isles = () => { show('isles'); seeIsle = hereNow() || (MV.game.zoneId() === 's' ? 0 : MV.game.village.town); lastIsle = seeIsle || MV.game.village.town; pick = 0; ui.isleList(); clearInterval(dotT); dotT = setInterval(() => { if (open === 'isles') mapDots(); else clearInterval(dotT); }, 400); }; $('b-map').onclick = () => ui.isles();
const crowdOf = () => { const c = {}; [...MV.net.peers.map(p => p.d.s), MV.game.zoneId()].forEach(s => { const i = s === 'c' || s === 's' ? s : MV.isleIn(s); if (i) c[i] = (c[i] || 0) + 1; }); return c; };
/* 지금 그 섬 바깥에 나와 있는 사람들의 점 */
const dots = new Map(), mapDots = () => {
  const { net, game } = MV, on = new Set(), put = (k, x, z, look, me) => { on.add(k); let d = dots.get(k); if (!d) { d = el('i', me ? 'me' : '', me ? '나' : ''); dots.set(k, d); $('il-map').append(d); } const n = MV.openIsles(net.homes.keys()); d.style.left = `${seeIsle ? MV.mapX(x, seeIsle) : MV.seaX(x, n)}%`; d.style.top = `${seeIsle ? MV.mapZ(z, seeIsle) : MV.seaZ(z, n)}%`; if (!me) d.style.background = MV.LOOK.fur[look.fur]; };
  /* 바다 지도에서는 섬에 있는 사람도 그 섬 위에 보입니다 */
  const spot = (s, x, z) => { if (seeIsle) return MV.outside(s) === seeIsle ? [x, z] : null; if (s === 's') return [x, z]; const n = MV.isleIn(s); if (!n) return null; const [a, b] = MV.seaAt(n), h = MV.hallAt(s) ? MV.hallOf(n) : MV.farmOf(s) ? MV.MORE[7].find(q => q.farm) : MV.shelterAt?.(s) ? MV.MORE[0].find(q => q.pets) : MV.wearAt?.(s) ? MV.MORE[MV.design(n).id - 1].find(q => q.wear === (s[0] === 'k' ? 'cl' : 'hr')) : null, P = MV.homeAt(s) ? MV.design(n).PLOTS[MV.lotNo(MV.homeAt(s)) - 1] : h ? { x: h.at[0], z: h.at[1] } : { x, z }; return [a + P.x * .1, b + P.z * .1]; };
  net.peers.forEach(p => { const q = spot(p.d.s, p.d.x, p.d.z); if (q) put(p.key, ...q, p.d.look); }); { const s = game.zoneId(), q = spot(s === 'c' && !seeIsle ? MV.isleZone(game.village.town) : s, s === 'c' ? 0 : game.me.x, s === 'c' ? 0 : game.me.z); if (q) put('me', ...q, net.me.look, true); }
  dots.forEach((d, k) => { if (!on.has(k)) { d.remove(); dots.delete(k); } });
};
const mapInfo = () => {
  const T = MV.todayIsle?.(), twice = '. 오늘의 섬이라 가게와 수달 점수가 두 배예요!';
  const { net, game } = MV, box = $('il-i'), here = hereNow(), out = MV.outside(game.zoneId()), I = MV.isle(seeIsle), o = +pick ? net.homes.get(pick) : null, look = MV.design(seeIsle).look, mine = net.me.home?.plot, c = crowdOf(), t = el('div'), b = el('div', 'go'); box.textContent = '';
  const say = (h, p) => t.append(el('b', '', h), el('span', '', p)), btn = (x, f, k = 'main') => { const n = el('button', k, x); n.type = 'button'; n.onclick = f; b.append(n); return n; }, sail = (n, p) => () => { ui.close(); game.sail(n, p); };
  if (!seeIsle) {
    const n = +pick; if (n) { const J = MV.isle(n), D = MV.design(n), k = c[n] || 0; let lived = 0; for (let i = 1; i <= D.PLOTS.length; i++) if (net.homes.has(MV.lotId(n, i))) lived++; const who = D.look?.big.n; say(J.n, `${n === here ? '지금 여기예요. ' : ''}${who ? `${who}${(who.charCodeAt(who.length - 1) - 0xac00) % 28 ? '이' : '가'} 있는 섬, ` : '모두가 처음 만나는 섬, '}집 ${lived}채${k ? `, 지금 ${k}명` : ''}${n === T ? twice : ''}`); if (MV.workNow?.(n)?.s === 2) btn(`${MV.WORKS[MV.design(n).id].n} 보러 가기`, () => MV.goWork(n)); const H = MV.hallOf(n); if (H) btn(`${H.s} 가기`, sail(n, 'f'), n === here ? 'main' : 'plain'); if (n !== here) btn('배 타고 가기', sail(n)); btn('섬 자세히 보기', () => seeIt(n), n === here ? 'main' : 'plain'); }
    else { const up = T <= MV.openIsles(net.homes.keys()); say('섬을 눌러 보세요', `${up ? `열기구가 뜬 ${MV.isle(T).n}이 오늘의 섬이에요. 가게와 수달 점수가 두 배예요! ` : ''}섬들은 해바라기 씨앗처럼 약 137.5도씩 돌아가며 놓여 있어요.${c.s ? ` 지금 바다에 ${c.s}명이 있어요.` : ''}`); if (game.zoneId() !== 's') btn('배 타러 나가기', () => { ui.close(); game.board(); }, 'plain'); }
    if (mine && !n) btn('내 집으로 가기', sail(MV.isleOf(mine), mine), 'plain').id = 'il-home'; box.append(t, b); guide(); return;
  }
  if (pick === 'c') { say('수학 카페', c.c ? `지금 ${c.c}명이 안에 있어요` : '지금은 안에 아무도 없어요'); btn('카페 앞으로 가기', sail(seeIsle, 'c')); }
  else if (pick === 'g') { const M = MV.gymOf(MV.design(seeIsle)), k = [...new Set(M.rides.map(r => r.n))]; say(M.n, `${k.join(', ')}${MV.josa(k[k.length - 1], '이', '가')} 있어요`); btn('운동하러 가기', sail(seeIsle, 'g')); }
  else if (pick === 'm') { say(look.big.n, look.big.say[1].split(/(?<=[.!?]) /)[0]); btn('보러 가기', sail(seeIsle, 'm')); }
  else if (pick === 'p') { say(restOf().n, '가족을 기다리는 동물 친구들이 지내는 곳이에요. 여기에서 입양할 수 있어요'); btn('만나러 가기', sail(seeIsle, 'p')); }
  else if (pick === 'f') { const H = MV.hallOf(seeIsle), k = [...MV.net.peers.map(p => p.d.s), game.zoneId()].filter(s => s === 'f' + seeIsle).length; say(H.n, `${H.say}${doneAt(seeIsle) ? ` ${H.act} ${MV.DAILY.pt}점이에요(오늘 ${MV.net.dy.f[seeIsle] || 0}/${MV.DAILY.fun}번).` : ''}${k ? ` 지금 ${k}명이 안에 있어요` : ''}`); btn('놀러 가기', sail(seeIsle, 'f')); }
  else if (pick === 't') { const f = MV.shopOf(seeIsle); say(f.shop, `놀이 12가지 가운데 하나가 나와요. 맞히면 ${5 * MV.twice(seeIsle)}점과 함께 ${f.n}${MV.josa(f.n, '을', '를')} 받아요`); btn('가게 앞으로 가기', sail(seeIsle, 't')); }
  else if (/^q/.test(pick)) { const q = MV.MORE[MV.design(seeIsle).id - 1][+pick[1]]; say(q.n, q.work ? MV.workLine(q.work) : first(q)); btn('보러 가기', sail(seeIsle, pick)); }
  else if (o) { say(MV.homeName(o), `${o.h.nm ? o.me ? '내 집, ' : `${o.n}네 집, ` : ''}${MV.HOMES[o.h.k].n}`); if (o.me && MV.nameHouse) btn('집 이름 바꾸기', () => MV.nameHouse(), 'plain'); btn('집 앞으로 가기', sail(seeIsle, pick)); if (!o.me && MV.giftTo) btn('선물 주기', () => MV.giftTo(o.id, o.n), 'plain'); if (MV.guestbook) btn(o.me ? '방명록 보기' : '방명록 쓰기', () => MV.guestbook(o.id, o.n), 'plain'); }
  else if (pick) { say(MV.lotName(pick), mine ? '비어 있는 자리예요. 이사 올 수도 있어요' : '비어 있는 자리예요. 여기에 집을 지을 수 있어요'); btn('이 자리로 가기', sail(seeIsle, pick)); }
  else if (seeIsle === here) { say('지금 여기에 있어요', `집이나 빈 공터(＋)를 누르면 바로 갈 수 있어요${seeIsle === T ? twice : ''}`); if (out) btn('하늘에서 보기', () => { ui.close(); game.sky(); }, 'plain'); }
  else { say(I.n, (c[seeIsle] ? `지금 ${c[seeIsle]}명이 있어요` : '지금은 아무도 없어요') + (seeIsle === T ? twice : '')); btn('배 타고 가기', sail(seeIsle)); }
  if (mine && !pick) btn('내 집으로 가기', sail(MV.isleOf(mine), mine), seeIsle === here ? 'main' : 'plain').id = 'il-home';
  box.append(t, b); guide();
};
/* 섬에 있는 곳 안내. id는 지도와 배 타기(main.js의 arrive)에서 쓰는 이름, t·c: 동그라미의 글자와 색, s: 짧은 설명 */
const first = q => q.say[1].split(/(?<=[.!?]) /)[0];
const doneAt = i => { const L = MV.DAILY, n = MV.net.dy?.f?.[i] || 0; return !L ? '' : n >= L.fun ? '오늘 점수를 다 받았어요' : n ? `${L.pt}점, 오늘 ${n}/${L.fun}번` : `${L.pt}점, 하루 ${L.fun}번까지`; };
const placesOf = i => {
  const D = MV.design(i), M = MV.MORE[D.id - 1] || [], H = MV.hallOf(i), G = MV.gymOf(D), rest = M.find(q => q.named), shop = MV.shopOf?.(i), l = [];
  if (H) l.push({ id: 'f', n: H.n, t: H.icon[0], c: H.icon[1], s: doneAt(i) || '안에서 놀 수 있어요' }); if (rest) l.push({ id: 'p', n: rest.n, t: rest.icon[0], c: rest.icon[1], s: '동물 친구 입양하기' });
  l.push({ id: 'g', n: G.n, t: '↻', c: '#2c918b', s: `기구 ${new Set(G.rides.map(r => r.n)).size}가지` }); if (shop) l.push({ id: 't', n: shop.shop, t: '%', c: '#c96a3a', s: `놀이 맞히면 ${5 * (MV.twice?.(i) || 1)}점` }); l.push({ id: 'c', n: '수학 카페', t: 'π', c: '#7c4b33', s: '문제 풀기, 오늘의 빵' });
  if (D.look) l.push({ id: 'm', n: D.look.big.n, t: '★', c: '#d99a12', s: '이 섬의 대표 구조물' }); M.forEach((q, k) => { if (q.work) { const s = MV.workNow(i); l.splice(H ? 1 : 0, 0, { id: 'q' + k, n: q.n, t: q.icon[0], c: q.icon[1], s: s.s === 2 ? '함께 지은 시설' : s.s ? `짓는 중 ${Math.floor(s.u * 100)}%` : '차례를 기다려요' }); } else if (q.wear) l.splice(H ? 1 : 0, 0, { id: 'q' + k, n: q.n, t: q.icon[0], c: q.icon[1], s: q.line }); else if (q.farm) l.unshift({ id: 'q' + k, n: q.n, t: q.icon[0], c: q.icon[1], s: '모종을 섞어 새 귤 찾기' }); else if (!q.hall && !q.named) l.push({ id: 'q' + k, n: q.n, t: q.icon[0], c: q.icon[1], s: '숨은 수학 이야기' }); }); return l;
};
const guide = () => {
  const u = document.querySelector('#il-g ul'), n = MV.openIsles(MV.net.homes.keys()), l = seeIsle ? placesOf(seeIsle) : Array.from({ length: n }, (_, i) => { const p = placesOf(i + 1).find(p => p.id === 'f' || p.id === 'p'), H = MV.hallOf(i + 1); return p && { ...p, id: i + 1, n: H?.s || p.n, s: MV.isle(i + 1).n }; }).filter(Boolean); $('il-gh').textContent = seeIsle ? `${MV.isle(seeIsle).n}에 있는 곳` : '어느 섬에 무엇이 있을까요?'; u.textContent = '';
  l.forEach(p => { const li = el('li'), b = el('button'), c = el('i', '', p.t), t = el('div'); b.type = 'button'; b.dataset.g = p.id; c.style.background = p.c; if (p.t.length > 2) c.style.fontSize = '13px'; t.append(el('b', '', p.n), el('span', '', p.s)); b.append(c, t); b.setAttribute('aria-pressed', pick === p.id); b.onclick = () => { pick = pick === p.id ? 0 : p.id; mapNames(); mapInfo(); MV.sfx('pop'); u.querySelector(`[data-g="${p.id}"]`)?.focus({ preventScroll: true }); if (pick) $('il-i').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; li.append(b); u.append(li); });
};
/* 지도에 이름을 적는 다른 곳 (동물 친구 쉼터) */
const restOf = () => (MV.MORE[MV.design(seeIsle || 1).id - 1] || []).find(q => q.named);
const mapNames = () => {
  const { net } = MV, D = MV.design(seeIsle || 1), box = $('il-n'); box.textContent = ''; box.classList.toggle('far', !seeIsle);
  if (!seeIsle) { const n = MV.openIsles(net.homes.keys()), o = MV.seaBox(n); for (let i = 1; i <= n; i++) { const [x, z] = MV.seaAt(i), b = el('button', (i === hereNow() ? 'mine' : '') + (pick === i ? ' on' : '')); b.type = 'button'; b.dataset.id = i; b.style.left = `${MV.seaX(x, n)}%`; b.style.top = `${MV.seaZ(z + 4.4, n)}%`; b.style.setProperty('--h', `${50 * 9 / o.span}%`); b.setAttribute('aria-pressed', pick === i); { const s = el('span', '', MV.isle(i).n), H = MV.hallOf(i); if (H) s.append(el('i', '', H.s)); b.append(s); } if (i === MV.todayIsle?.()) { b.dataset.today = MV.seaZ(z + 4.4, n) > 86 ? 'low' : 'on'; b.append(el('em', '', '오늘의 섬')); } else if (MV.isNewWork?.(MV.design(i).id) && MV.workNow(i).s === 2) { b.dataset.today = MV.seaZ(z + 4.4, n) > 86 ? 'low' : 'on'; b.append(el('em', 'justnow', '새 건물')); } b.onclick = () => choose(i); box.append(b); } return; } box.style.setProperty('--h', `${460 / D.span}%`); const add = (id, x, z, name, c, label) => { const b = el('button', c + (pick === id ? ' on' : '')); b.type = 'button'; b.dataset.id = id; b.style.left = `${MV.mapX(x, seeIsle)}%`; b.style.top = `${MV.mapZ(z, seeIsle)}%`; b.setAttribute('aria-label', label); b.setAttribute('aria-pressed', pick === id); b.append(el('span', '', name)); b.onclick = () => choose(id); box.append(b); };
  /* 작은 구조물은 동그라미만 있고, 누르면 이름이 보입니다 */
  (MV.MORE[D.id - 1] || []).forEach((q, k) => { if (q.hall || q.named || q.wear || q.farm || q.snow || q.work) return; const id = 'q' + k, b = el('button', 'dot'); b.type = 'button'; b.setAttribute('aria-label', q.n); b.style.left = `${MV.mapX(q.at[0], seeIsle)}%`; b.style.top = `${MV.mapZ(q.at[1], seeIsle)}%`; b.dataset.id = id; b.setAttribute('aria-pressed', pick === id); if (pick === id) b.classList.add('on'); b.onclick = () => choose(id); box.append(b); });
  add('c', 0, -4.2, '수학 카페', 'cafe', '수학 카페');
  if (D.look) add('m', D.mark[0], D.mark[1] - 4.4, D.look.big.n, 'cafe', D.look.big.n);
  add('g', D.gym[0], D.gym[1] - 4.6, MV.gymOf(D).n, 'cafe', MV.gymOf(D).n);
  D.PLOTS.forEach(p => { const id = MV.lotId(seeIsle, p.id), o = net.homes.get(id); add(id, p.x + (D.id === 1 && Math.abs(p.x) < 12 ? Math.sign(p.x) * .9 : 0), p.z + (p.up ? 4.4 : -4), o ? o.h.nm || (o.me ? '내 집' : o.n) : MV.lotName(id), (o ? o.me ? 'mine' : '' : 'lot') + (p.up ? ' up' : ''), o ? MV.homeName(o) : MV.lotName(id)); });
  (MV.MORE[D.id - 1] || []).forEach((q, k) => { if (q.wear) add('q' + k, q.at[0], q.at[1], q.n, 'cafe tight shop ' + (q.wear === 'cl' ? 'cloth' : 'hair'), q.n); else if (q.farm) add('q' + k, q.at[0], q.at[1] + 3.4, q.n, 'cafe farm', q.n); else if (q.snow) add('q' + k, q.at[0], q.at[1] - 3.6, q.n, 'cafe farm', q.n); else if (q.work) { const t = MV.workTag(q, seeIsle), up = MV.MORE[D.id - 1].some(r => r.icon && Math.abs(r.at[0] - q.at[0]) < 8 && r.at[1] > q.at[1] && r.at[1] - q.at[1] < 16); add('q' + k, q.at[0], q.at[1] + (up ? 3.6 : -3.2), t, (up ? 'up ' : '') + 'cafe work' + (MV.workNow(seeIsle).s === 2 ? (MV.isNewWork?.(D.id) ? ' justnow' : '') : ' yet'), t); } });
  const H = MV.hallOf(seeIsle); if (H) add('f', H.at[0], H.at[1] - (D.farm ? 12.4 : 4.4), H.s, 'cafe', H.n); const q = restOf(); if (q) add('p', q.at[0] - 3.4, q.at[1] + 2.4, q.n, 'cafe tight', q.n); const w = /^q/.test(pick) && MV.MORE[D.id - 1][+pick[1]], sp = pick === 't' && MV.stallAt; if (w && !w.wear && !w.farm && !w.snow && !w.work) add(pick, w.at[0], w.at[1] - 4.2, w.n, 'cafe', w.n); if (sp) add('t', sp.x, sp.z - 3.6, MV.shopOf(seeIsle).shop, 'cafe', MV.shopOf(seeIsle).shop); spread(box);
};
/* 보고 있는 섬의 지도에 그려진 그림들: [id, 가운데 x%, y%, 가로 절반, 세로 절반, 먼 정도에 곱할 수] */
const drawn = () => { const D = MV.design(seeIsle), L = [], at = (id, x, z, w, d) => L.push([id, MV.mapX(x, seeIsle), MV.mapZ(z, seeIsle), w, d, 1]); at('c', 0, 0, 5.5, 5.5); if (D.look) { const r = Math.max(3, D.mark[2]); at('m', D.mark[0], D.mark[1], r, r); } at('g', D.gym[0], D.gym[1], 5, 3.8); (MV.MORE[D.id - 1] || []).forEach((q, i) => { const [w, d] = q.farm ? q.box : [3, 3]; at(q.hall ? 'f' : q.named ? 'p' : 'q' + i, q.at[0], q.at[1], w, d); }); return L; };
/* 지도에서 고르기. 이름을 누르면 그 이름이, 그림을 누르면 손가락에서 가장 가까운 그림이 골라집니다.
 * 이름 단추는 글씨 부분만 눌리고(css), 나머지는 여기서 자리로 정합니다. 안 보이는 공터 이름이 옆 건물을 가리지 않게 하려고 이렇게 합니다 */
const choose = id => { pick = pick === id ? 0 : id; mapNames(); mapInfo(); $('il-n').querySelector(`[data-id="${id}"]`)?.focus({ preventScroll: true }); if (pick) $('il-i').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); MV.sfx('pop'); };
$('il-map').addEventListener('click', e => {
  if (e.target.closest('button')) return; const M = $('il-map').getBoundingClientRect(), px = (e.clientX - M.left) / M.width * 100, py = (e.clientY - M.top) / M.height * 100, L = []; let k;
  if (!seeIsle) { const n = MV.openIsles(MV.net.homes.keys()); k = 50 / MV.seaBox(n).span; for (let i = 1; i <= n; i++) { const [x, z] = MV.seaAt(i); L.push([i, MV.seaX(x, n), MV.seaZ(z, n), 8, 8, 1]); } }
  else { const D = MV.design(seeIsle); k = 50 / D.span; L.push(...drawn()); D.PLOTS.forEach(p => { const id = MV.lotId(seeIsle, p.id); L.push([id, MV.mapX(p.x, seeIsle), MV.mapZ(p.z, seeIsle), 4.75, 4, MV.net.homes.has(id) ? 1.05 : 1.25]); }); }
  let best = 0, bs = 1e9; const near = 15 / M.width * 100 / k; L.forEach(([id, x, y, w, d, m]) => { const a = Math.abs(px - x) / k, b = Math.abs(py - y) / k, s = Math.max(a / w, b / d) <= 1 ? Math.max(a / w, b / d) * m : 2 + Math.hypot(Math.max(0, a - w), Math.max(0, b - d)); if (s < bs && s < 2 + near) { bs = s; best = id; } }); if (best) choose(best);
});
/* 이름이 서로 겹치면 조금씩 비켜 섭니다. 가게와 집의 이름은 되도록 제자리 가까이에 둡니다. 빈 공터는 ＋ 표시만 있고, 누르면 이름이 나옵니다. 겹치는 넓이와 옮긴 거리가 가장 작은 곳을 고릅니다 */
const spread = box => {
  const M = box.parentNode.getBoundingClientRect(); if (!M.width) return; const of = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, dx: 0, dy: 0 }; }, names = [...box.querySelectorAll('button:not(.dot):not(.lot),button.lot.on')].map(b => ({ ...of(b.firstElementChild), b, up: b.dataset.id === 'c', cost: b.classList.contains('shop') || !b.classList.contains('cafe') ? 5 : 2.2 })), stay = [...box.querySelectorAll('.dot')].map(d => { const r = of(d); r.x += r.w * .14; r.y += r.h * .14; r.w *= .72; r.h *= .72; r.soft = .6; return r; }); if (seeIsle) { const u = M.width / 2 / MV.design(seeIsle).span; drawn().forEach(([id, x, y, w, d]) => { if (id !== 'c' && !box.querySelector(`.dot[data-id="${id}"]`)) stay.push({ x: M.left + M.width * x / 100 - w * u, y: M.top + M.height * y / 100 - d * u, w: w * u * 2, h: d * u * 2, soft: .6 }); }); } if (dots.has('me')) stay.push(of(dots.get('me')));
  MV.spread(names, stay, M); names.forEach(a => { if (a.dx || a.dy) a.b.style.transform = `translate(${a.dx}px, ${a.dy}px)`; });
};
/* 섬 목록에 넣는 작은 섬 모양 */
const shapeOf = MV.isleShape = (n, c) => { const D = MV.design(n), p = Array.from({ length: 91 }, (_, i) => { const a = i * 4 * Math.PI / 180, r = D.R(a); return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r - D.zc).toFixed(1)}`; }).join('L'); return `<svg viewBox="-62 -62 124 124" aria-hidden="true"><path d="M${p}Z" fill="${c}" stroke="#f6e0ae" stroke-width="9" stroke-linejoin="round"/></svg>`; };
const drawMap = () => { const cv = $('il-c'), w = Math.round(Math.max(240, cv.clientWidth) * Math.min(2, devicePixelRatio || 1)); if (cv.width !== w) cv.width = cv.height = w; if (seeIsle) MV.drawIsle(cv, seeIsle, MV.net.homes); else MV.drawSea(cv, MV.openIsles(MV.net.homes.keys()), MV.net.homes, hereNow()); $('il-t').textContent = seeIsle ? MV.isle(seeIsle).n : '바다 전체'; [['il-one', !!seeIsle], ['il-all', !seeIsle]].forEach(([k, on]) => $(k).setAttribute('aria-pressed', on)); mapDots(); mapNames(); mapInfo(); };
const seeIt = i => { seeIsle = i; if (i) lastIsle = i; pick = 0; dots.forEach(d => d.remove()); dots.clear(); ui.isleList(); $('isles').scrollTo({ top: 0, behavior: 'smooth' }); MV.sfx('pop'); };
ui.isleList = () => {
  if (open !== 'isles') return; const { net } = MV, u = $('il'), n = MV.openIsles(net.homes.keys()), here = hereNow(), crowd = crowdOf(); if (seeIsle > n) { seeIsle = n; pick = 0; } u.textContent = '';
  for (let i = 1; n > 1 && i <= n; i++) {
    const I = MV.isle(i), who = [], lots = MV.design(i).PLOTS.length; for (let j = 1; j <= lots; j++) { const o = net.homes.get(MV.lotId(i, j)); if (o) who.push(o.h.nm ? `${o.h.nm}(${o.me ? '내 집' : `${o.n}네`})` : o.me ? '내 집' : `${o.n}네`); } const left = lots - who.length;
    const li = el('li'), b = el('button'), dot = el('i'), t = el('div'); b.type = 'button'; dot.innerHTML = shapeOf(i, I.c); { const h = el('b', '', I.n), p = MV.hallOf(i)?.s || (MV.MORE[MV.design(i).id - 1] || []).find(q => q.named)?.n; if (p) h.append(el('i', '', p)); t.append(h); } if (MV.wantFolk?.(i, who.length)) b.classList.add('want'); t.append(el('span', '', `${left ? `빈 공터 ${left}곳` : '공터가 다 찼어요'}${crowd[i] ? `, 지금 ${crowd[i]}명` : ''}`), el('small', '', who.join(', ') || '아직 집이 없어요')); b.append(dot, t, el('em', '', [MV.wantFolk?.(i, who.length), i === MV.todayIsle?.() && '오늘의 섬', i === here && '지금 여기'].filter(Boolean).join('\n')));
    b.setAttribute('aria-pressed', i === seeIsle); b.onclick = () => seeIt(i); li.append(b); u.append(li);
  }
  const free = MV.lotsTo(n) - net.homes.size; $('il-b').hidden = n < 2; $('il-s').textContent = `섬 ${n}개, 빈 공터 ${free}곳`; ['il-p', 'il-x'].forEach((k, q) => { const b = $(k), to = seeIsle + (q ? 1 : -1); b.style.visibility = seeIsle ? '' : 'hidden'; b.disabled = to < 1 || to > n; b.onclick = () => seeIt(to); }); drawMap();
};
$('il-one').onclick = () => { if (!seeIsle) seeIt(lastIsle); }; $('il-all').onclick = () => { if (seeIsle) seeIt(0); };
addEventListener('resize', () => { if (open === 'isles') drawMap(); });

/* ---------- 말하기 ---------- */
const QUICK = [['안녕!', 'wave'], ['같이 풀자!', 'jump'], ['정답!', 'jump'], ['음…', 'think'], ['힌트 줘!', 'think'], ['최고야!', 'jump'], ['고마워!', 'wave'], ['잘 가!', 'wave'], ['반가워!', 'wave'], ['축하해!', 'jump'], ['좋아!', 'jump'], ['ㅋㅋㅋㅋㅋ', 'laugh'], ['하하하!', 'laugh'], ['히히', 'laugh'], ['새해 복 많이 받아!', 'bow', 1]];
/* 셋째 값이 있으면 새해 잔치 동안(12월 31일 ~ 1월 3일)에만 보입니다 */
QUICK.forEach(([t, e, ny]) => { const b = el('button', '', t); if (ny) { b.className = 'ny'; b.hidden = true; } b.type = 'button'; b.onclick = () => { MV.game.speak(t, e); ui.sayPanel(false); }; $('quick').append(b); });
ui.sayPanel = v => { const s = $('say'); s.hidden = v === undefined ? !s.hidden : !v; if (!s.hidden) { MV.wakeAudio(); const t = Date.now() + (MV.clockGap || 0), N = MV.NEWYEAR; $('quick').querySelector('.ny').hidden = !(N && t >= N.NY.tree && t < N.NY.close); } if (!s.hidden && !MV.touch) $('talk').focus(); else if (s.hidden) document.activeElement?.blur?.(); };
$('b-say').onclick = () => ui.sayPanel(); $('say').onsubmit = e => { e.preventDefault(); const t = $('talk').value.trim(); if (t) MV.game.speak(t, null); $('talk').value = ''; ui.sayPanel(false); };

/* 소리 창은 bgm.js에 있습니다 */

/* ---------- 캐릭터 만들기 ---------- */
ui.maker = (look, onChange) => {
  ui.look = { ...look };
  const KEYS = ['sp', 'fur', 'top', 'sym', 'acc'], TAB = { sp: '동물', fur: '털 색', top: '옷 색', sym: '기호', acc: '꾸미기' }, SAY = { 5: '엑스 제곱', 12: '각', 13: '세타', 14: '적분', 15: '동그라미', 16: '네모', 17: '빼기', 18: '같지 않다', 19: '크거나 같다', 20: '그러므로', 21: '피', 22: '교집합', 23: '2분의 1' };
  const NAMES = MV.COLORS = { fur: ['갈색', '크림색', '밤색', '주황색', '하얀색', '하늘빛 회색', '진회색', '노란색', '분홍색', '연두색', '진한 남색', '적갈색', '황금색', '민트색', '하늘색', '연보라색'], top: ['산호색', '청록색', '노란색', '파란색', '보라색', '분홍색', '초록색', '남색', '하얀색', '빨간색', '하늘색', '갈색'] };
  const mark = () => KEYS.forEach(k => [...$('p-' + k).children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === ui.look[k])));
  const tab = k => { KEYS.forEach(q => { $('p-' + q).hidden = q !== k; }); [...$('mk-tabs').children].forEach((b, i) => b.setAttribute('aria-selected', KEYS[i] === k)); };
  let dyed = false;   // 털 색을 직접 고른 뒤에는 동물을 바꿔도 그 색을 그대로 둡니다
  if (!$('p-sp').children.length) KEYS.forEach(k => {
    const t = el('button', '', TAB[k]); t.type = 'button'; t.setAttribute('role', 'tab'); t.onclick = () => tab(k); $('mk-tabs').append(t);
    (MV.LOOK_ORDER[k] || MV.LOOK[k].map((v, i) => i)).forEach(i => {
      const v = MV.LOOK[k][i], b = el('button'); b.type = 'button'; b.dataset.i = i;
      if (NAMES[k]) { b.style.setProperty('--c', v); b.setAttribute('aria-label', NAMES[k][i]); } else if (k === 'sym' && MV.SYM[i]) { b.innerHTML = MV.symSvg(i); b.setAttribute('aria-label', SAY[i] || v); } else b.textContent = v;
      b.onclick = () => { ui.look[k] = i; if (k === 'fur') dyed = true; if (k === 'sp' && !dyed && MV.FUR_OF[i] !== undefined) ui.look.fur = MV.FUR_OF[i]; ui.picked = true; mark(); onChange(ui.look); }; $('p-' + k).append(b);
    });
  });
  tab('sp');
  $('dice').onclick = () => { ui.look = { ...ui.look, ...MV.randomLook() }; dyed = false; ui.picked = true; mark(); onChange(ui.look); }; mark();
};
})();
