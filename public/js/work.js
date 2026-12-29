/* 다 함께 짓기: 문제를 맞힐 때마다 모두의 벽돌이 쌓여 섬마다 시설이 하나씩 지어집니다. 건물은 js/works.js, 안은 js/workrooms.js, 규칙은 src/work.js에 있습니다. */
(() => {
const MV = window.MV, { net, ui, WORKS, WORK } = MV, G = MV.game, $ = id => document.getElementById(id), T = window.THREE; if (!G || !WORKS) return; const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, V = G.village, N = Object.keys(WORKS).length, KEY = 'math-village-works', J = (w, a, b) => w + MV.josa(w, a, b), num = n => n.toLocaleString(), now = () => net.work, fin = w => now().d.some(([i]) => i === w), left = () => Math.max(0, now().need - now().c);

/* ---------- 건물 ---------- 섬이나 벽돌 수가 바뀔 때만 다시 세웁니다 */
let site = null, key = '', wall = null, wallK = ''; const names = new Map(), free = g => g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); } });
/* 다 지은 시설의 벽돌담: 이름은 섬에 도착할 때마다 새로 받아 와서, 바뀌었을 때만 다시 새깁니다. 내 벽돌은 금빛이고, 자리가 모자라도 내 이름은 꼭 보입니다 */
const bare = () => { if (!wall) return; wall.g.removeFromParent(); free(wall.g); wall.spots.forEach(q => { const i = V.spots.indexOf(q); if (i >= 0) V.spots.splice(i, 1); }); wall.hard.forEach(q => { const i = V.solids.indexOf(q); if (i >= 0) V.solids.splice(i, 1); }); wall = null; wallK = ''; };
const carve = id => { const all = names.get(id) || [], max = MV.wallMax, me = all.findIndex(o => o.id === net.id), l = all.slice(0, max); if (me >= max) l[max - 1] = all[me]; const k = id + '|' + l.map(o => o.n + (o.id === net.id ? '*' : '')).join('|'); if (k === wallK) return; bare(); wallK = k; const [x, z] = WORKS[id].at, Q = MV.wallOf(id), g = MV.workWall(id, l.map(o => ({ n: o.n, me: o.id === net.id }))); g.position.set(x, 0, z); V.scene.add(g);
  litT = 0; wall = { id, g, x, z, Q, hard: Q.at.map(a => ({ x0: x + a - Q.w / 2, x1: x + a + Q.w / 2, z0: z + Q.z - 1, z1: z + Q.z })), spots: Q.at.map(a => ({ x: x + a * 1.06, z: z + Q.z + .75, r: 1.15, label: '벽돌에 새긴 이름 보기', run: () => MV.crewOpen(id) })) }; V.solids.push(...wall.hard); V.spots.push(...wall.spots); };
MV.taps.push(ray => { if (!wall || G.me.zone !== V || ui.busy() || Math.hypot(G.me.x - wall.x, G.me.z - wall.z - wall.Q.z) > 9) return false; const Q = wall.Q; if (!Q.at.some(a => ray.ray.intersectsBox(new T.Box3(new T.Vector3(wall.x + a - Q.w / 2, 0, wall.z + Q.z - .3), new T.Vector3(wall.x + a + Q.w / 2, Q.h + .4, wall.z + Q.z + .02))))) return false; MV.crewOpen(wall.id); return true; });
 const clear = () => { if (!site) return; bare(); V.scene.remove(site.g); site.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); } }); site = null; };
const put = () => { const t = V.town, id = MV.design(t).id, W = WORKS[id], s = MV.workNow(t), k = [t, s.s, s.s === 1 ? Math.floor(s.u * 50) + '/' + Math.floor(now().c / 5) : 0].join(); if (k === key) return; key = k; clear(); if (!W) return; site = MV.workOut(id, { ...s, c: now().c, need: now().need }); site.g.position.set(W.at[0], 0, W.at[1]); V.scene.add(site.g); if (s.s === 2) { carve(id); net.crew(id); } const q = V.spots.find(q => q.work); if (q) q.label = s.s === 2 ? `${W.n} 들어가기` : '공사 현황 보기'; };
let litT = 0; MV.steps.push((dt, Z, mode) => { put(); if (wall && Z === V && (litT -= dt) < 0) { litT = 1; const e = .2 + .5 * MV.daylight(G.hour()).glow; wall.g.userData.lit.forEach(m => { m.emissiveIntensity = e; }); } if (site && Z === V) { const t = (Date.now() + MV.clockGap) / 1000 % 86400; site.tick.forEach(f => f(t)); const q = V.spots.find(q => q.work), W = WORKS[MV.design(V.town).id]; if (q && W) { const n = MV.workNow(V.town).s === 2 ? `${W.n} 들어가기` : '공사 현황 보기'; if (q.label !== n) q.label = n; } } });
MV.workUse = () => { const n = V.town; if (MV.workNow(n).s === 2) G.go('b' + n); else open(); };

/* ---------- 현황 창 ---------- */
let crew = null, want = 0; const people = (u, l, max) => { u.textContent = ''; if (!l.length) u.append(el('li', 'none', '아직 아무도 없어요. 첫 번째 벽돌을 놓아 보세요!')); l.slice(0, max).forEach(o => { const li = el('li', o.id === net.id ? 'mine' : ''); li.append(el('b', '', o.id === net.id ? `${o.n} (나)` : o.n), el('span', '', `${num(o.c)}장`)); u.append(li); }); };
const goTo = (n, k) => { ui.close(); const i = MV.MORE[MV.design(n).id - 1].findIndex(q => q.work), p = V.more(i); if (V.town === n && G.me.zone === V && p) { ui.toast(`${WORKS[n].n} 쪽으로 가 보세요! 지도에도 나와 있어요`, 4500); } G.sail(n, k || 'q' + i); };
  MV.goWork = goTo;
const draw = () => {
  const s = now(), all = s.w > N, id = Math.min(s.w, N), W = WORKS[id], u = all ? 1 : Math.min(1, s.c / s.need); $('wk-s').textContent = all ? '여덟 섬의 시설을 모두 지었어요!' : '문제를 하나 맞히면 벽돌이 한 장 쌓여요';
  $('wk-pic').src = MV.workShot(id, { s: 2, u: 1 }); $('wk-n').textContent = W.n; $('wk-i').textContent = `${MV.isle(id).n} ${id}번째 시설`.replace(/ \d번째 시설/, all ? '에 있어요' : '에 짓고 있어요'); $('wk-b').style.width = `${u * 100}%`; $('wk-c').textContent = all ? '모두 완성!' : `벽돌 ${num(s.c)} / ${num(s.need)}장 (${Math.floor(u * 100)}%)`;
  const c = crew?.w === id ? crew : null; $('wk-me').textContent = all ? '함께 문제를 풀어 준 모두 덕분이에요. 고마워요!' : `${c ? c.c ? `내가 보탠 벽돌은 ${num(c.c)}장이에요. ` : '아직 내 벽돌이 없어요. ' : ''}${num(left())}장만 더 모으면 완성돼요. 내 점수는 줄지 않고, 오늘 점수를 다 모은 뒤에도 벽돌은 쌓여요. 다 지으면 벽돌을 보탠 모두의 이름이 건물 앞 벽돌에 새겨지고 ${WORK.gift}점도 받아요. 이 점수는 하루 ${MV.capText()}을 넘어도 받을 수 있어요!`;
  $('wk-go').hidden = $('wk-see').hidden = all; $('wk-th').hidden = $('wk-top').hidden = all; if (c) people($('wk-top'), c.l, 6);
  const L = $('wk-l'); L.textContent = ''; for (let i = 1; i <= N; i++) { const Q = WORKS[i], st = fin(i) ? 'done' : i === s.w ? 'now' : '', li = el('li', st), ic = el('i', '', Q.icon[0]), t = el('div'); ic.style.background = Q.icon[1]; t.append(el('b', '', Q.n), el('span', '', MV.isle(i).n)); li.append(ic, t); if (st === 'done') { const b = el('button', '', '가 보기'); b.type = 'button'; b.onclick = () => goTo(i); li.append(b); } else li.append(el('em', '', st ? '짓는 중' : `${num(WORK.goal[i - 1])}장`)); L.append(li); }
};
const open = () => { want = Math.min(now().w, N); if (crew?.w !== want) crew = null; draw(); if (!crew) people($('wk-top'), [], 0); net.crew(want); ui.show('works'); }; MV.worksOpen = open;
$('wk-go').onclick = () => { ui.close(); if (G.zoneId() === 'c') ui.menu(); else G.sail(V.town, 'c'); }; $('wk-see').onclick = () => goTo(Math.min(now().w, N));

/* ---------- 함께 지은 사람들 ---------- */
let seeing = 0; const drawCrew = () => {
  const W = WORKS[seeing], c = crew?.w === seeing ? crew : null, d = now().d.find(([i]) => i === seeing); $('cw-pic').src = MV.workShot(seeing, { s: 2, u: 1 }); $('cw-h').textContent = W.n; const t = d && new Date(d[1]); $('cw-s').textContent = t ? `${t.getMonth() + 1}월 ${t.getDate()}일에 완성했어요` : ''; $('cw-t').textContent = c ? `벽돌에 이름을 새긴 사람들 ${num(c.n)}명` : '벽돌에 이름을 새긴 사람들';
  $('cw-p').textContent = !c ? '' : c.c ? `벽돌 ${num(c.c)}장을 보태 주어서 고마워요! 덕분에 ${J(W.n, '이', '가')} 완성됐어요.` : '이 시설에는 벽돌을 보태지 못했지만 누구나 마음껏 쓸 수 있어요. 다음 시설은 함께 지어요!'; const b = $('cw-go'); b.hidden = !c || !c.c || !d; b.disabled = !!c?.g; b.textContent = c?.g ? '축하 선물을 받았어요' : `축하 선물 ${WORK.gift}점 받기`; people($('cw-l'), c?.l || [], 100);
};
MV.crewOpen = w => { seeing = w; if (crew?.w !== w) crew = null; drawCrew(); net.crew(w); ui.show('crew'); }; $('cw-go').onclick = () => { if ($('cw-go').disabled) return; $('cw-go').disabled = true; net.thanks(seeing); };
net.onCrew = m => { names.set(m.w, m.l); if (site && key && wall?.id === m.w) carve(m.w); const b = ui.busy(); if (b === 'works' ? m.w === want : b === 'crew' ? m.w === seeing : !crew || crew.w === m.w) crew = m; if (m.p) { G.plus(`+${m.p}점`); MV.sfx('ok'); ui.money?.(); ui.toast(`축하 선물 ${m.p}점을 받았어요!`, 4000); } if (ui.busy() === 'works' && m.w === want) draw(); if (ui.busy() === 'crew' && m.w === seeing) drawCrew(); };

/* ---------- 문제를 푸는 동안 ---------- 정답을 맞히면 막대가 한 장만큼 차오릅니다 */
const line = up => { const q = $('q-work'), s = now(); q.hidden = s.w > N; if (q.hidden) return; $('qw-t').textContent = up ? '벽돌 한 장을 쌓았어요!' : `${WORKS[s.w].n} 짓기`; $('qw-n').textContent = `${num(s.c)} / ${num(s.need)}`; $('qw-b').style.width = `${Math.min(100, s.c / s.need * 100)}%`; q.classList.toggle('up', !!up); };
let upT = 0; const done = []; let bits = -1;
net.onWork = (made, mine) => {
  if (told < 0) keep(now().d.length - (made ? 1 : 0));   // 처음 온 기기: 이미 지어진 것은 알리지 않습니다
  if (made) done.push(made); line(mine && !made); if (mine) { clearTimeout(upT); upT = setTimeout(() => line(), 3200); } if (ui.busy() === 'works') { draw(); net.crew(Math.min(now().w, N)); want = Math.min(now().w, N); }
  /* 다 같이 십분의 일을 쌓을 때마다 한 번씩 알립니다 */ const s = now(), b = s.w * 10 + Math.floor(s.c / s.need * 10); if (bits >= 0 && b > bits && !made && s.w <= N && s.c) ui.toast(`${WORKS[s.w].n} 공사가 ${Math.floor(s.c / s.need * 10) * 10}% 진행됐어요! 벽돌 ${num(left())}장이면 완성돼요`, 5000); bits = b;
};
line();

/* ---------- 부엉 점장의 소식 ---------- 카페에 들어오면 인사 다음에 지금 짓는 시설을 알려 줍니다. 시설이 바뀔 때마다 기기에서 한 번은 창으로 자세히 말해 줍니다 */
MV.bossSays = long => { const s = now(); if (s.w > N) return ''; const n = J(WORKS[s.w].n, '을', '를'); return long ? `지금 모두 함께 ${n} 짓고 있어요. 문제를 하나 맞힐 때마다 벽돌이 한 장씩 쌓이고, ${num(left())}장만 더 모으면 완성돼요. ` : `지금 모두 함께 ${n} 짓고 있어요! 벽돌 ${num(s.c)} / ${num(s.need)}장, 문제를 맞히면 한 장씩 쌓여요`; };
const OWL = 'math-village-owl'; let heard = 0, near = 0; try { heard = +localStorage.getItem(OWL) || 0; } catch {}
MV.steps.push((dt, Z, mode) => {
  const w = now().w; if (heard >= w || w > N) return; if (mode !== 'play' || Z.id !== 'c' || net.state !== 'on' || ui.busy() || $('toast').classList.contains('on')) { near = 0; return; } if ((near += dt) < 2.5) return; heard = w; try { localStorage.setItem(OWL, w); } catch {}
  ui.talk('부엉 점장', `${net.me.n || '친구'}님, 좋은 소식이 있어요! 지금 마을 사람 모두가 힘을 합쳐 ${J(WORKS[w].n, '을', '를')} 짓고 있어요. 누구든 문제를 하나 맞히면 벽돌이 한 장 쌓이고, ${num(left())}장만 더 모으면 완성돼요. 점수는 줄지 않고, 다 지으면 벽돌을 보탠 모두에게 ${WORK.gift}점을 드려요. 같이 지어 볼까요?`, [['문제 풀러 가기', () => ui.menu()], ['얼마나 지어졌는지 보기', () => open(), 'plain']]); MV.game.cafe?.boss.emote('wave'); MV.sfx('door');
});

/* ---------- 완성 알림 ---------- 그때 없었던 사람에게도 다음에 들어올 때 한 번 */
let told = -1; try { const v = localStorage.getItem(KEY); told = v === null ? -1 : +v; } catch {} const keep = n => { told = n; try { localStorage.setItem(KEY, n); } catch {} };
let calm = 0; MV.steps.push((dt, Z, mode) => {
  if (mode !== 'play' || !net.id || net.state !== 'on') { calm = 0; return; } if (ui.busy() || (now().d.length <= told && $('toast').classList.contains('on'))) { calm = 0; return; } calm += dt; if (calm < 2.2) return; const n = now().d.length;
  if (n > told && told >= 0) { const w = now().d[n - 1][0]; keep(n); done.length = 0; MV.crewOpen(w); $('cw-s').textContent = '방금 완성됐어요! 모두 함께 해냈어요'; MV.play([[523, 0, .25, .07], [659, .14, .25, .07], [784, .28, .25, .07], [1047, .42, .6, .09]]); if (!G.me.seat) G.me.avatar.emote('jump'); const b = $('cw-go'); if (Z.id !== 'b' + w) { b.hidden = false; b.dataset.w = w; } }
});
})();
