/* 도서관의 수학자 이야기 책장. 만화는 아래로 내려 읽습니다. 그림 도구(tale-art.js)와 이야기(tales-data.js)는 처음 펼칠 때만 불러옵니다.
 * 읽은 이야기는 기기에만 기억합니다. 점수는 없습니다 */
(() => {
const MV = window.MV, { ui } = MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const KEY = 'math-village-tales', FACT = { ok: '확실한 사실', old: '전해 오는 이야기', no: '아직 몰라요' }; let load = null, now = 0; const seen = new Set(); try { JSON.parse(localStorage.getItem(KEY) || '[]').forEach(v => seen.add(String(v))); } catch {}
const file = n => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `js/${n}.js?v=${MV.net?.ver || ''}`; s.onload = ok; s.onerror = () => { s.remove(); no(); }; document.head.append(s); });
const ready = () => MV.TALES ? Promise.resolve() : (load ||= file('tale-art').then(() => file('tales-data')).catch(e => { load = null; throw e; }));
const svg = (h, box = '0 0 360 270', name = '') => `<svg viewBox="${box}" ${name ? `role="img" aria-label="${name}"` : 'aria-hidden="true"'} preserveAspectRatio="xMidYMid slice">${h}</svg>`;
/* 닫는 부호 뒤의 조사나 식의 한가운데에서 줄이 바뀌지 않게 */ const tie = t => t.replace(/([》’”)…])(?=[가-힣])/g, '$1\u2060').replace(/ ([×÷+=]) /g, '\u00a0$1\u00a0'), cover = q => { const K = MV.TALE_KIT; return svg(`<rect width="200" height="200" fill="rgba(255,255,255,.4)"/>` + K.C(100, 104, 78, '#fffdf4', 0) + K.man(100, 306, 1.9, { ...q.face, look: 0, eye: 'dot', mouth: 'smile' }), '0 0 200 200'); };
MV.talesOpen = () => { ui.show('tales'); $('tl-s').textContent = '책을 펼치는 중이에요'; ready().then(shelf).catch(() => { $('tl-s').textContent = '책을 가져오지 못했어요. 창을 닫고 다시 열어 주세요'; }); };
const shelf = () => { if (ui.busy() !== 'tales') return; const L = MV.TALES, n = L.filter(q => seen.has(q.id)).length; $('tl-s').textContent = n === L.length ? `${L.length}편을 모두 읽었어요! 정말 대단해요` : `만화로 읽는 수학자 ${L.length}명의 이야기예요.${n ? ` ${n}편을 읽었어요` : ' 마음에 드는 책을 꺼내 보세요'}`; const u = $('tl'); u.textContent = ''; L.forEach((q, i) => { const li = el('li'), b = el('button'); b.type = 'button'; b.style.setProperty('--c', q.c); b.innerHTML = cover(q); b.append(el('b', '', q.n), el('span', '', q.t)); if (seen.has(q.id)) b.append(el('em', '', '읽음')); b.onclick = () => MV.taleOpen(i); li.append(b); u.append(li); }); };
MV.taleOpen = i => {
  const q = MV.TALES[i]; if (!q) return; now = i; ui.show('tale'); $('ta-k').textContent = `${q.n} · ${q.y} · ${q.p}`; $('ta-h').textContent = q.t; const u = $('ta'); u.textContent = '';
  q.cuts.forEach(c => { const s = el('section', 'cut'), f = el('figure'); if (c.old) s.append(el('i', 'leg', FACT.old)); s.append(el('p', '', tie(c.c))); f.innerHTML = svg(c.a()); c.b.forEach(([x, y, w, t, tail, k]) => { const b = el('div', `say ${tail || 'no'}${k ? ` ${k}` : ''}`, tie(t)); b.style.cssText = `left:${x}%;top:${y}%;max-width:${w}%`; f.append(b); }); s.append(f); u.append(s); });
  const m = el('div', 'box did'), d = el('ul'); m.append(el('h3', '', `${q.n}, 이런 일을 했어요`)); q.did.forEach(t => d.append(el('li', '', tie(t)))); m.append(d); u.append(m); if (q.why) { const y = el('div', 'box'); y.append(el('h3', '', q.why[0]), el('p', '', tie(q.why[1]))); u.append(y); }
  const b = el('div', 'box fact'), l = el('ul'); b.append(el('h3', '', '진짜일까?'), el('p', '', '만화 속 대사는 재미있게 꾸민 말이에요. 무엇이 사실인지 확인해 보세요.')); q.fact.forEach(([k, t]) => { const li = el('li', k); li.append(el('i', '', FACT[k]), tie(t)); l.append(li); }); b.append(l); u.append(b);
  const r = el('p', 'src'); r.append(el('b', '', '살펴본 자료 '), q.src.join(' / ')); u.append(r); const nx = MV.TALES[(i + 1) % MV.TALES.length]; $('ta-next').textContent = `다음 이야기: ${nx.n}`; const t = $('tale'); t.scrollTop = 0; t.firstElementChild.scrollTop = 0; MV.sfx('pop');
};
/* 끝까지 내려 보면 읽은 것으로 칩니다 */
new IntersectionObserver(l => { if (!l.some(e => e.isIntersecting) || ui.busy() !== 'tale') return; const id = MV.TALES?.[now]?.id; if (!id || seen.has(id)) return; seen.add(id); try { localStorage.setItem(KEY, JSON.stringify([...seen])); } catch {} }).observe($('ta-b'));
/* ---------- 비버 사서 ---------- 도서관(시설 1)의 책상 뒤에 있습니다. 들어오면 인사하고, 아직 안 읽은 이야기를 권합니다 */
const G = MV.game, NAME = '비버 사서', PICK = [['pythagoras', '콩을 그렇게 싫어했다는 피타고라스 이야기 어때요?'], ['euclid', '왕에게 “지름길은 없다”고 말했다는 유클리드 이야기를 추천해요!'], ['archimedes', '목욕하다가 뛰어나갔다는 아르키메데스 이야기, 정말 재미있어요!'], ['eratosthenes', '막대기 하나로 지구를 잰 사람이 있다는 거 알아요? 에라토스테네스예요!'], ['fibonacci', '토끼가 377쌍으로 늘어나는 피보나치 이야기를 읽어 봐요!'], ['descartes', '늦잠 자는 걸 좋아한다면 데카르트 이야기가 딱이에요!'], ['hong', '청나라 학자가 조선의 셈 막대에 반했대요. 홍정하 이야기를 꼭 읽어 봐요!'], ['euler', '다리 일곱 개를 한 번씩만 건널 수 있을까요? 오일러 이야기에 답이 있어요!'], ['gauss', '1부터 100까지 금세 더하는 방법, 가우스 이야기에서 알려 줘요!'], ['germain', '남의 이름으로 편지를 쓴 소피 제르맹 이야기를 추천해요!']];
let tag = null, sayT = 0, was = null, turn = 0; const host = () => G.me.zone.work === 1 ? G.me.zone.host : null, say = (t, s) => { tag?.say(t); sayT = s; };
const pick = () => { const l = PICK.filter(([id]) => !seen.has(id)); return (l.length ? l : PICK)[Math.floor(Math.random() * (l.length || PICK.length))]; }, go = id => ready().then(() => MV.taleOpen(MV.TALES.findIndex(q => q.id === id))).catch(() => ui.toast('책을 가져오지 못했어요. 잠시 뒤 다시 해 주세요', 4500));
MV.beaverTalk = () => { const q = host(); if (!q) return; const [id, t] = pick(); q.avatar.emote('wave'); MV.sfx('pop'); ui.talk(NAME, `${seen.size >= PICK.length ? '벌써 모두 읽었군요! 대단해요. 다시 읽어도 재미있을 거예요.' : '도서관에 온 걸 환영해요!'} ${t}`, [['이 이야기 읽기', () => go(id)], ['다른 이야기 고르기', () => MV.talesOpen(), 'plain'], ['개념 책 읽기', () => ui.books(), 'plain']]); };
MV.steps.push((dt, Z, m) => {
  const q = host(); if (sayT > 0 && (sayT -= dt) <= 0) tag?.say(''); if (Z !== was) { was = Z; if (q) { tag ||= G.tag('', 'boss'); tag.b.textContent = NAME; turn = 0; setTimeout(() => { if (G.me.zone !== Z) return; q.avatar.emote('wave'); say(`어서 와요, ${MV.net?.me.n || '친구'}님! 수학자 이야기가 새로 들어왔어요`, 7); }, 700); } }
  if (tag) G.place(tag, q ? q.x : 0, q ? MV.headTop(q.avatar.look) + .16 : 0, q ? q.z : 0, !!q && m === 'play'); if (!q) return;
  const dx = G.me.x - q.x, dz = G.me.z - q.z, near = Math.hypot(dx, dz) < 5.5; turn = MV.angLerp(turn, near ? Math.max(-1.1, Math.min(1.1, Math.atan2(dx, dz))) : 0, 1 - Math.exp(-dt * 5)); q.avatar.root.rotation.y = turn; q.avatar.update(dt, 0, false);
});
$('ta-next').onclick = () => MV.taleOpen((now + 1) % MV.TALES.length); $('ta-list').onclick = () => MV.talesOpen();
})();
