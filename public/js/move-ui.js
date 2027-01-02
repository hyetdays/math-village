/* 이사 떡 돌리기: 안내 창과 왼쪽 안내, 이사하기 전에 묻는 말, 이사 축하, 이웃이 받은 시루떡. 기간과 점수는 src/moving.js에 있고 때가 되면 저절로 열리고 닫힙니다.
 * 집이 적은 섬을 먼저 보여 주는 것(wantFolk, 집 짓기 창의 한 줄)은 이벤트가 끝나도 남습니다 */
(() => {
const MV = window.MV, { net, ui, MOVING: M, movingOn } = MV, G = MV.game; if (!G || !M) return; const $ = id => document.getElementById(id), now = () => Date.now() + (MV.clockGap || 0), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, J = (w, a, b) => w + MV.josa(w, a, b), to = n => n + (n.endsWith('섬') ? '으로' : '로'), won = n => n.toLocaleString('ko-KR'), KEY = 'math-village-moving', pic = () => MV.shot('movein-pic', () => MV.makeItem('movein'), 300, 230, .32);
const on = () => movingOn(now()), plot = () => net.me.home?.plot || 0, mine = () => (plot() ? MV.isleOf(plot()) : 0), N = () => MV.openIsles(net.homes.keys()), day = t => { const d = new Date(t + 324e5); return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`; }, when = t => { const d = new Date(t + 324e5), h = d.getUTCHours(), m = d.getUTCMinutes(); return `${day(t)} ${h < 12 ? '오전' : '오후'} ${h % 12 || 12}시${m ? ` ${m}분` : ''}`; };
/* 섬마다의 집과 빈 공터 */
const isles = () => Array.from({ length: N() }, (_, q) => { const i = q + 1, l = MV.design(i).PLOTS.map((_, j) => MV.lotId(i, j + 1)), free = l.filter(p => !net.homes.has(p)); return { i, n: MV.isle(i).n, homes: l.length - free.length, free }; });
/* 지금 나는: lock 다시 이사할 수 없음, yes 축하를 받을 수 있음, wait 집을 지은 지 하루가 안 됨, had 벌써 받음, no 대상 아님 */
const state = () => { const v = net.mvd, t = now(); if (v?.w && t < v.t + M.lock) return 'lock'; if (!on() || !plot()) return 'no'; if (v) return v.w ? 'had' : 'no'; if (mine() !== M.from) return 'no'; return t - (net.me.home.t || 0) < M.age ? 'wait' : 'yes'; };
MV.moveLock = () => net.mvd?.w ? `이사 축하를 받은 지 일주일이 안 됐어요. ${when(net.mvd.t + M.lock)}부터 다시 이사할 수 있어요` : ''; MV.wantFolk = (i, homes) => (i !== M.from && homes < 3 ? '이웃을 기다려요!' : '');
/* ---------- 이사하기 전에 ---------- */
MV.moveAsk = (id, go) => {
  const s = state(), i = MV.isleOf(id), n = MV.isle(i), near = isles().find(q => q.i === i)?.homes || 0, name = `${n.n} ${MV.lotName(id)}`, base = '이 자리로 이사할까요? 집과 소품은 그대로 옮겨지고, 이사는 무료예요.'; if (s === 'lock') { ui.talk(name, MV.moveLock() + '.', []); return; }
  if (s === 'yes' && i !== M.from) { ui.talk(name, `${base} 이사 축하로 ${M.pay}점과 ‘이사 기념 시루떡’을 받고, ${near ? `${n.n}의 이웃 ${near}집에 시루떡을 돌려요` : `${n.n}의 첫 번째 주민이 돼요`}! 대신 축하를 받으면 일주일 동안(${day(now() + M.lock)}까지) 다시 이사할 수 없어요.`, [['이사하고 축하받기', go]]); return; }
  ui.talk(name, `${base} 지금 살던 자리는 다시 빈 공터가 돼요.${s === 'wait' && i !== M.from ? ` 집을 지은 지 하루가 지나면 이사 축하도 받을 수 있어요(${when(net.me.home.t + M.age)}부터).` : s === 'yes' ? ' 이사 축하는 다른 섬으로 이사할 때 받을 수 있어요.' : ''}`, [['이사하기', go]]);
};
const moveNow = q => { const id = q.free[0]; if (!id) return; MV.moveAsk(id, () => { ui.close(); if (!net.move(id)) { ui.toast(net.why, 4000); return; } G.sail(q.i, id); }); };
/* ---------- 안내 창 ---------- */
const draw = () => {
  if (ui.busy() !== 'moving') return; const s = state(), l = isles(), big = l.find(q => q.i === M.from), few = l.filter(q => q.i !== M.from && q.free.length).sort((a, b) => a.homes - b.homes || a.i - b.i); $('mi-pic').src = pic(); $('mi-s').textContent = on() ? `${day(M.close - 1)}(일)까지` : '이벤트가 끝났어요'; $('mi-t').textContent = `${big.homes > 7 ? `${MV.isle(M.from).n}에는 집이 ${big.homes}채나 모여 있어요. ` : ''}다른 섬으로 이사해서 새 이웃을 만나 볼까요?`;
  const r = $('mi-r'); r.textContent = ''; [['이사한 사람', `축하 점수 ${M.pay}점과 ‘이사 기념 시루떡’ 소품을 받아요. 한 사람에 한 번이에요.`], ['새 이웃', `그 섬에 사는 모두에게 시루떡이 배달돼요. 떡을 먹으면 ${M.cake}점을 받아요.`], ['집과 소품', '꾸민 그대로 옮겨져요. 이사는 무료예요.']].forEach(([a, b]) => { const li = el('li'); li.append(el('b', '', a), b); r.append(li); });
  $('mi-w').textContent = s === 'lock' ? MV.moveLock() + '.' : s === 'had' ? '이사 축하를 벌써 받았어요. 새 이웃들과 즐겁게 지내요!' : s === 'wait' ? `집을 지은 지 하루가 지나면 축하를 받을 수 있어요. ${when(net.me.home.t + M.age)}부터예요.` : s === 'yes' ? '이사 축하를 받으면 그때부터 일주일 동안은 다시 이사할 수 없어요. 마음에 드는 섬을 천천히 골라 보세요!' : !plot() ? '아직 집이 없네요! 처음부터 조용한 섬에 집을 지어 보는 건 어때요?' : mine() !== M.from ? `${J(MV.isle(mine()).n, '은', '는')} 새 이웃을 기다리고 있어요. 이웃이 이사 오면 시루떡이 와요!` : '';
  const u = $('mi'); u.textContent = ''; few.forEach(q => { const I = MV.isle(q.i), li = el('li'), dot = el('i'), t = el('div'), b = el('b', '', q.n), w = MV.wantFolk(q.i, q.homes); dot.innerHTML = MV.isleShape(q.i, I.c); if (w) b.append(el('em', '', w)); t.append(b, el('span', '', `${q.homes ? `집 ${q.homes}채` : '아직 집이 없어요'}, 빈 공터 ${q.free.length}곳`)); const g = el('div', 'go'), add = (x, f, c) => { const k = el('button', c, x); k.type = 'button'; k.onclick = f; g.append(k); }; add('구경 가기', () => { ui.close(); G.sail(q.i); }, 'plain'); if (plot() && mine() !== q.i && s !== 'lock') add('이사하기', () => moveNow(q), 'main'); li.append(dot, t, g); u.append(li); });
};
MV.movingOpen = () => { ui.show('moving'); draw(); $('moving').scrollTop = 0; seen = 1; try { localStorage.setItem(KEY, 1); } catch {} }; let seen = 0; try { seen = +localStorage.getItem(KEY) || 0; } catch {}
/* 왼쪽 안내: 이사할 수 있는 사람이 안내 창을 한 번 열어 볼 때까지만 */
const pill = el('button'), pi = el('img'), ps = el('span'); pill.id = 'b-move'; pill.type = 'button'; pill.hidden = true; pi.alt = ''; ps.append(el('b', '', '이사 떡 돌리기'), el('small', '', `축하 점수 ${M.pay}점!`)); pill.append(pi, ps); ($('b-dome') || $('b-ny')).after(pill); pill.onclick = () => MV.movingOpen(); let hub = null, slow = 0;
/* ---------- 이사 축하와 시루떡 ---------- */
let party = null, open = null, asked = 0; const show = (h, t, b, f) => { $('ck-pic').src = pic(); $('ck-h').textContent = h; $('ck-t').textContent = t; $('ck-go').textContent = b; $('ck-go').disabled = false; $('ck-go').onclick = f; ui.show('cake'); }, tune = () => MV.play([[523, 0, .2, .08], [659, .13, .2, .08], [784, .26, .2, .08], [1047, .4, .5, .1]]);
net.onMovein = (how, m) => {
  if (how === 'me') party = m; else if (how === 'who') { if (m.i !== mine()) ui.toast(`${m.n}님이 ${to(MV.isle(m.i).n)} 이사했어요! 축하해 주세요`, 6000); }
  else { open = null; if (ui.busy() === 'cake') ui.close(); G.plus(`+${m.p}점`); MV.sfx('ok'); ui.money?.(); if (!G.me.seat) G.me.avatar.emote('jump'); ui.toast(`시루떡을 냠냠! ${m.p}점을 받았어요. ${m.n}님에게 인사하러 가 볼까요?`, 5500); }
};
let calm = 0; MV.steps.push((dt, Z, mode) => {
  if ((slow -= dt) <= 0) { slow = .6; const go = mode === 'play' && !!net.id && on() && state() === 'yes' && !seen && !Z.sea; if (pill.hidden === go) { if (go) pi.src = pic(); pill.hidden = !go; } if (on() && !hub) hub = MV.hubAdd('<path d="M4 11l8-7 8 7v9H4z" fill="none"/><path d="M9 20v-6h6v6" fill="none"/>', '이사 떡 돌리기', () => MV.movingOpen()); if (hub) hub.hidden = !on() && state() !== 'lock'; }
  if (mode !== 'play' || !net.id || net.me.lost || ui.busy() || MV.deco.on || Z.sea) { calm = 0; return; } if ((calm += dt) < 1.4) return;
  if (party) { const m = party, n = MV.isle(m.i).n; party = null; show('이사 축하해요!', `${n}의 새 주민이 되었어요! 축하 점수 ${m.p}점을 받았고, ‘이사 기념 시루떡’은 선물함으로 보냈어요. ${m.c ? `이웃 ${m.c}집에 시루떡도 돌렸어요.` : '첫 번째 주민이 된 걸 축하해요!'} 다음 이사는 ${when(net.mvd?.t ? net.mvd.t + M.lock : now() + M.lock)}부터 할 수 있어요.`, '새집 구경하기', () => { ui.close(); G.go('h' + plot()); }); G.plus(`+${m.p}점`); tune(); ui.money?.(); if (!G.me.seat) G.me.avatar.emote('jump'); calm = 0; return; }
  const q = net.ck?.[0]; if (q && open !== q.k && performance.now() - asked > 4000) { open = q.k; asked = performance.now(); const same = net.ck.length; show('새 이웃이 이사 왔어요!', `${q.n}님이 ${to(MV.isle(q.i).n)} 이사 와서 이웃에게 시루떡을 돌렸어요. 따끈할 때 먹어 볼까요?${same > 1 ? ` (떡이 ${same}접시 와 있어요)` : ''}`, `맛있게 먹기 +${M.cake}점`, () => { $('ck-go').disabled = true; if (!net.cake(q.k)) { ui.close(); open = null; ui.toast('서버와 연결이 끊겼어요. 잠시 뒤에 떡을 다시 드릴게요', 4000); } }); MV.sfx('door'); calm = 0; }
});
/* ---------- 집 짓기 창의 한 줄 ---------- 수학 마을에 처음 짓는 사람에게 빈 섬을 알려 줍니다 */
const build0 = ui.build; ui.build = id => { build0(id); if (plot() || MV.isleOf(id) !== M.from) return; const l = isles(), big = l.find(q => q.i === M.from), q = l.filter(q => q.i !== M.from && q.free.length).sort((a, b) => a.homes - b.homes)[0]; if (!q || big.homes < 8 || q.homes > 2) return; const t = $('bd-tip'); t.hidden = false; t.dataset.old ||= t.textContent; t.textContent = `${MV.isle(M.from).n}에는 집이 ${big.homes}채 있어요. ${J(q.n, '은', '는')} ${q.homes ? `집이 ${q.homes}채뿐이라` : '아직 집이 없어서'} 이웃을 기다리고 있어요! 배를 타고 가서 지어도 좋아요.`; }; const fix = () => { const t = $('bd-tip'); if (t.dataset.old && plot()) { t.textContent = t.dataset.old; delete t.dataset.old; } }; MV.steps.push(() => { if (ui.busy() === 'build') fix(); });
MV.moveUi = { state, isles, draw };
})();
