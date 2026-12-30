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
const goTo = (n, k) => { ui.close(); if (G.me.seat) G.stand(); const i = MV.MORE[MV.design(n).id - 1].findIndex(q => q.work); G.sail(n, k || 'q' + i); };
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

/* ---------- 새로 지은 건물 ---------- 지은 지 7일 안이고 이 기기에서 아직 가 보지 않은 시설. 화면 왼쪽 안내, 섬 고르기, 지도, 부엉 점장이 함께 씁니다 */
const SAW = 'math-village-saw', saw = new Set(); try { (JSON.parse(localStorage.getItem(SAW)) || []).forEach(w => saw.add(w)); } catch {}
const isNew = w => !saw.has(w) && now().d.some(([i, t]) => i === w && Date.now() + MV.clockGap - t < 7 * 864e5), newest = () => now().d.reduce((a, [i, t]) => (isNew(i) && t > a[1] ? [i, t] : a), [0, 0])[0]; MV.isNewWork = isNew; MV.newWork = newest;
const see = w => { saw.add(w); try { localStorage.setItem(SAW, JSON.stringify([...saw])); } catch {} tell(); };
const pill = el('button'), pic = el('img'), ps = el('span'), pn = el('b'), pt = el('small', '', '눌러서 보러 가기'); pill.id = 'b-new'; pill.type = 'button'; pill.hidden = true; pic.alt = ''; ps.append(pn, pt); pill.append(pic, ps); $('b-ny').after(pill); let shown = -1;
/* 귤 농장: 밭에 들어가 본 적도, 모종을 심은 적도 없는 사람에게 2주 동안. 농장 앞에 서 있을 때는 잠깐 숨깁니다. 안내는 한 번에 하나만, 귤 농장부터 */
const FARM_TILL = Date.parse('2027-01-13T00:00:00+09:00'), farmAt = () => { const f = V.farmFront; return G.me.zone === V && !!f && MV.design(V.town).id === 8 && Math.hypot(G.me.x - f.x, G.me.z - f.z) < 7; }, farmNew = () => !saw.has('farm') && !(net.fs > 0) && (net.me.pt > 0 || !!net.me.home) && Date.now() + MV.clockGap < FARM_TILL, toFarm = () => { ui.close(); if (G.me.seat) G.stand(); G.sail(8, 'q' + MV.MORE[7].findIndex(q => q.farm)); };
const tell = () => { const ok = net.id && G.mode !== 'intro' && !G.me.zone.sea && !MV.newcomer?.(), w = !ok ? 0 : farmNew() ? (farmAt() ? 0 : 'farm') : newest(); if (w === shown) return; shown = w; pill.hidden = !w; if (!w) return; const f = w === 'farm'; pn.textContent = f ? '귤 농장이 생겼어요!' : `${WORKS[w].n} 완성!`; pt.textContent = f ? '눌러서 가 보기' : '눌러서 보러 가기'; pic.src = f ? MV.farmShot() : MV.workShot(w, { s: 2, u: 1 }); pill.dataset.w = w; pill.classList.remove('hey'); void pill.offsetWidth; pill.classList.add('hey'); };
pill.onclick = () => { if (!shown || shown === -1 || G.mode !== 'play') return; if (shown === 'farm') toFarm(); else goTo(shown); };
/* 건물 앞에 잠시 있거나 안으로 들어가면 가 본 것으로 칩니다 */
let tellT = 0, nearT = 0, farmT = 0; MV.steps.push((dt, Z, mode) => { if ((tellT -= dt) <= 0) { tellT = .5; tell(); } if (mode !== 'play' || !net.id) return; if (Z.field && !saw.has('farm')) see('farm'); if (farmNew() && farmAt() && !ui.busy()) { if ((farmT += dt) > 2 && farmT < 90) { farmT = 99; ui.toast('귤 농장에 왔어요! 문으로 걸어 들어가면 나만의 귤밭이 나와요', 6500); } } else if (farmT < 90) farmT = 0; const b = MV.workAt(Z.id || ''), w = b ? MV.design(b).id : Z === V ? MV.design(V.town).id : 0; if (!w || !isNew(w)) { nearT = 0; return; } if (b) { see(w); return; } const W = WORKS[w]; if (Math.hypot(G.me.x - W.at[0], G.me.z - W.at[1]) > MV.workSize(w).front + 5 || ui.busy()) { nearT = 0; return; } if ((nearT += dt) < 2) return; nearT = 0; see(w); ui.toast(`${W.n}에 왔어요! 문으로 들어가 보세요. ${W.say}`, 7500); MV.sfx('ok'); });
{ const more = MV.bossMore; MV.bossMore = () => { const w = newest(); return [...(w ? [[`${WORKS[w].n} 보러 가기`, () => goTo(w)]] : []), ...(more?.() || [])]; }; }

/* ---------- 함께 지은 사람들 ---------- yay: 완성을 처음 알리는 창이면 참 */
let seeing = 0, yay = false; const bits0 = $('cw-yay'); for (let i = 0; i < 26; i++) { const b = el('i'); b.style.cssText = `left:${(i * 37) % 100}%;background:${['#ff8a65', '#ffd257', '#7fd1a8', '#6cc8f2', '#f29bb8'][i % 5]};animation-delay:${(i * 7 % 26) * .06}s;--r:${(i % 2 ? 1 : -1) * (240 + i * 23)}deg;--x:${((i * 53) % 70) - 35}px`; bits0.append(b); } const drawCrew = () => {
  const W = WORKS[seeing], c = crew?.w === seeing ? crew : null, d = now().d.find(([i]) => i === seeing); $('cw-pic').src = MV.workShot(seeing, { s: 2, u: 1 }); $('cw-h').textContent = yay ? `${W.n} 완성!` : W.n; const t = d && new Date(d[1]); $('cw-s').textContent = yay ? `모두 함께 해냈어요! ${MV.isle(seeing).n}에 새로 생겼어요` : t ? `${t.getMonth() + 1}월 ${t.getDate()}일에 완성했어요` : ''; $('crew').classList.toggle('yay', yay); { const s = $('cw-see'), here = MV.design(MV.workAt(G.zoneId()) || 1).id === seeing && MV.workAt(G.zoneId()) > 0 || (G.me.zone === V && MV.design(V.town).id === seeing && Math.hypot(G.me.x - W.at[0], G.me.z - W.at[1]) < 14); s.hidden = !d || here; s.textContent = '지금 보러 가기'; $('cw-go').classList.toggle('plain', !s.hidden); $('cw-go').classList.toggle('main', s.hidden); } $('cw-t').textContent = c ? `벽돌에 이름을 새긴 사람들 ${num(c.n)}명` : '벽돌에 이름을 새긴 사람들';
  $('cw-p').textContent = !c ? '' : c.c ? `벽돌 ${num(c.c)}장을 보태 주어서 고마워요! 덕분에 ${J(W.n, '이', '가')} 완성됐어요.${yay ? ' ' + W.say : ''}` : '이 시설에는 벽돌을 보태지 못했지만 누구나 마음껏 쓸 수 있어요. 다음 시설은 함께 지어요!' + (yay ? ' ' + W.say : ''); const b = $('cw-go'); b.hidden = !c || !c.c || !d; b.disabled = !!c?.g; b.textContent = c?.g ? '축하 선물을 받았어요' : `축하 선물 ${WORK.gift}점 받기`; people($('cw-l'), c?.l || [], 100);
};
$('cw-see').onclick = () => goTo(seeing);
MV.crewOpen = (w, first) => { seeing = w; yay = !!first; if (crew?.w !== w) crew = null; drawCrew(); net.crew(w); ui.show('crew'); }; $('cw-go').onclick = () => { if ($('cw-go').disabled) return; $('cw-go').disabled = true; net.thanks(seeing); };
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
MV.bossSays = long => { const s = now(), f = newest(); if (f) return `${J(WORKS[f].n, '이', '가')} 새로 완성됐어요! ${long ? `${MV.isle(f).n}에 있으니 꼭 구경하러 가 보세요. ` : `${MV.isle(f).n}${MV.isle(f).n.endsWith('섬') ? '으로' : '로'} 구경하러 가 보세요`}`; if (s.w > N) return ''; const n = J(WORKS[s.w].n, '을', '를'); return long ? `지금 모두 함께 ${n} 짓고 있어요. 문제를 하나 맞힐 때마다 벽돌이 한 장씩 쌓이고, ${num(left())}장만 더 모으면 완성돼요. ` : `지금 모두 함께 ${n} 짓고 있어요! 벽돌 ${num(s.c)} / ${num(s.need)}장, 문제를 맞히면 한 장씩 쌓여요`; };
const OWL = 'math-village-owl'; let heard = 0, near = 0; try { heard = +localStorage.getItem(OWL) || 0; } catch {}
MV.steps.push((dt, Z, mode) => {
  const w = now().w; if (heard >= w || w > N) return; if (mode !== 'play' || Z.id !== 'c' || net.state !== 'on' || ui.busy() || $('toast').classList.contains('on')) { near = 0; return; } if ((near += dt) < 2.5) return; heard = w; try { localStorage.setItem(OWL, w); } catch {}
  ui.talk('부엉 점장', `${net.me.n || '친구'}님, 좋은 소식이 있어요! 지금 마을 사람 모두가 힘을 합쳐 ${J(WORKS[w].n, '을', '를')} 짓고 있어요. 누구든 문제를 하나 맞히면 벽돌이 한 장 쌓이고, ${num(left())}장만 더 모으면 완성돼요. 점수는 줄지 않고, 다 지으면 벽돌을 보탠 모두에게 ${WORK.gift}점을 드려요. 같이 지어 볼까요?`, [['문제 풀러 가기', () => ui.menu()], ['얼마나 지어졌는지 보기', () => open(), 'plain']]); MV.game.cafe?.boss.emote('wave'); MV.sfx('door');
});

/* ---------- 완성 알림 ---------- 그때 없었던 사람에게도 다음에 들어올 때 한 번 */
let told = -1; try { const v = localStorage.getItem(KEY); told = v === null ? -1 : +v; } catch {} const keep = n => { told = n; try { localStorage.setItem(KEY, n); } catch {} };
let calm = 0; MV.steps.push((dt, Z, mode) => {
  if (mode !== 'play' || !net.id || net.state !== 'on') { calm = 0; return; } if (ui.busy() || Z.sea || (now().d.length <= told && $('toast').classList.contains('on'))) { calm = 0; return; } calm += dt; if (calm < 2.2) return; const n = now().d.length;
  if (n > told && told >= 0) { const w = now().d[n - 1][0]; keep(n); done.length = 0; MV.crewOpen(w, true); MV.play([[523, 0, .25, .07], [659, .14, .25, .07], [784, .28, .25, .07], [1047, .42, .6, .09]]); if (!G.me.seat) G.me.avatar.emote('jump'); }
});
})();
