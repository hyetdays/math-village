/* 수달과 보물. 언제 어디에 나타나는지는 서버와 같은 규칙(finds.js)으로 정해지고, 누가 먼저인지는 서버가 정합니다. */
(() => {
const MV = window.MV, T = window.THREE, { net, ui, FIND } = MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, PI = Math.PI;
if (!T || !MV.Kit) return; const { Kit, ball, cone, cyl, caps, torus, rbox, lerp, clamp, angLerp } = MV, now = () => Date.now() + MV.clockGap, last = s => { const c = s.charCodeAt(s.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; }, obj = s => s + (last(s) ? '을' : '를');
const village = () => MV.game.village, place = () => net.town?.v || 1, get = (key, k) => { const f = net.finds.get(key); return f?.k === k ? f : null; };

/* ---------- 수달이 걷는 길 ---------- 순환길을 따라 걷다가 멈춰 서서 퀴즈를 외칩니다 */
const RING = 18.4, SPEED = 1.7, WALK = 7, REST = 5, seed = (s, i) => FIND.mix(s.k, village().town, place(), 10 + i);
const spotAt = (s, t) => { const u = Math.max(0, (t - s.a) / 1000), n = Math.floor(u / (WALK + REST)), q = u - n * (WALK + REST), run = n * WALK + Math.min(q, WALK), dir = seed(s, 0) < .5 ? 1 : -1, a = PI / 2 - dir * (.35 + seed(s, 1) * .7) + dir * run * SPEED / RING; return { a, ry: -a + (dir > 0 ? 0 : PI) }; };
let O = null, tag = null, sayT = 0, met = 0, heard = '', stayT = 0;   // stayT: 바깥에 있은 시간. 들어오자마자는 알리지 않습니다
const make = () => {
  const av = new MV.Avatar({ sp: 91, fur: 0, top: 1, sym: 7, acc: 0 }), g = new T.Group(), k = new Kit(); k.add(cyl(.022, .022, .95, 8), '#c98f5f', { y: .3 }); k.add(rbox(.62, .46, .05, .04), '#fff3d6', { y: .92 }); g.add(k.mesh()); const p = MV.panel(MV.canvasTex(192, 142, (c, w, h) => { c.fillStyle = '#fff3d6'; c.fillRect(0, 0, w, h); c.fillStyle = '#e0503c'; c.font = `92px ${MV.TITLE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', w / 2, 56); c.fillStyle = '#17414a'; c.font = `40px ${MV.TITLE}`; c.fillText('퀴즈', w / 2, 118); }), .56, .41, { y: .92, z: .031 }); g.add(p);
  g.position.set(0, -.36, .1); g.rotation.x = 1.25; av.cup = g; av.armR.add(g); return { av, x: 0, z: 0, k: -1, s: 0, spot: { x: 0, z: 0, r: 2.6, off: true, first: true, label: '수달 퀴즈 풀기', run: () => talk() } };
};
const talk = () => {
  const s = FIND.otterAt(place(), village().town, now()), f = get('o' + village().town, s.k); if (!s.on || f?.ok) return; if (f?.by && f.by !== net.id && f.u > now()) { ui.toast(`지금은 ${f.n}님이 풀고 있어요. 틀리면 기회가 와요!`, 3500); return; }
  if (!net.catch('o', village().town, s.k)) ui.toast(net.why, 4000);
};
MV.taps.push(ray => { if (!O || O.spot.off || MV.game.me.zone !== village()) return false; const c = new T.Vector3(O.x, 1, O.z); if (ray.ray.distanceToPoint(c) > .9 || Math.hypot(O.x - MV.game.me.x, O.z - MV.game.me.z) > 3.4) return false; talk(); return true; });

/* ---------- 보물 ---------- */
const GEMS = {
  winter: [['얼음 보석', k => { [[0, 0, 1], [.17, .06, .62], [-.16, .05, .7], [.03, -.15, .55]].forEach(([x, z, s]) => { k.add(cone(.12 * s, .2 * s, 6), '#8fe3ff', { x, y: .52 * s, z, top: '#e4faff' }); k.add(cyl(.12 * s, .1 * s, .42 * s, 6), '#2f9fe0', { x, y: .21 * s, z, top: '#7fd6ff' }); }); }], ['동백꽃', k => { for (let i = 0; i < 6; i++) k.add(ball(1, 10, 7), i % 2 ? '#e0344c' : '#f0526a', { x: Math.cos(i * PI / 3) * .15, y: .16, z: Math.sin(i * PI / 3) * .15, sx: .15, sy: .08, sz: .15 }); k.add(cyl(.05, .07, .16, 10), '#ffd34f', { y: .22 }); [-1, 1].forEach(s => k.add(ball(1, 8, 5), '#2f7d46', { x: s * .27, y: .07, z: .1, sx: .15, sy: .03, sz: .08, ry: s * .5 })); }]],
  spring: [['네잎클로버', k => { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; [-.28, .28].forEach(d => k.add(ball(1, 10, 6), '#3f9a47', { x: Math.cos(a + d) * .19, y: .2, z: Math.sin(a + d) * .19, sx: .11, sy: .035, sz: .11, top: '#8fd460' })); } k.add(cyl(.02, .025, .2, 6), '#3f9a47', { y: .1 }); }], ['벚꽃 가지', k => { k.add(caps(.03, .6), '#8a5a3c', { y: .12, rz: PI / 2 - .2 }); [[-.24, .12], [-.02, .22], [.2, .22]].forEach(([x, y]) => { for (let i = 0; i < 5; i++) k.add(ball(1, 8, 6), '#ffb7cb', { x: x + Math.cos(i * 1.257) * .075, y: y + .05, z: Math.sin(i * 1.257) * .075, sx: .06, sy: .03, sz: .06, top: '#ffe3ec' }); k.add(ball(.03, 7, 5), '#ffd34f', { x, y: y + .08 }); }); }]],
  summer: [['진주조개', k => { [0, 1].forEach(j => { for (let i = 0; i < 7; i++) k.add(ball(1, 9, 6), j ? '#ffd3c4' : '#f6b9a6', { x: Math.sin((i - 3) * .32) * .2, y: j ? .2 + Math.cos((i - 3) * .32) * .12 : .06, z: j ? -.12 : Math.cos((i - 3) * .32) * .16, sx: .06, sy: j ? .16 : .04, sz: j ? .05 : .16, ry: j ? 0 : (i - 3) * .32 }); }); k.add(ball(.085, 14, 10), '#fffdf8', { y: .15, z: .06 }); }], ['불가사리', k => { for (let i = 0; i < 5; i++) { const a = i * PI * .4 - PI / 2; k.add(ball(1, 10, 7), '#ff8a4c', { x: Math.cos(a) * .17, y: .08, z: Math.sin(a) * .17, sx: .2, sy: .07, sz: .085, ry: -a, top: '#ffb27d' }); } k.add(ball(1, 10, 7), '#ff8a4c', { y: .09, sx: .12, sy: .08, sz: .12, top: '#ffc49a' }); }]],
  autumn: [['도토리', k => { k.add(ball(1, 14, 11), '#c98a45', { y: .2, sx: .14, sy: .19, sz: .14, top: '#e3a963' }); k.add(ball(1, 14, 8), '#7a4a2a', { y: .32, sx: .165, sy: .1, sz: .165 }); k.add(cyl(.02, .025, .12, 7), '#7a4a2a', { y: .45 }); }], ['단풍잎', k => { [0, .75, -.75, 1.5, -1.5].forEach((a, i) => k.add(ball(1, 9, 6), i % 2 ? '#e2552a' : '#f0762f', { x: Math.sin(a) * .16, y: .1, z: -Math.cos(a) * .16, sx: .06, sy: .025, sz: [.2, .17, .17, .13, .13][i], ry: -a })); k.add(caps(.013, .2), '#a83c1c', { y: .09, z: .16, rx: PI / 2 }); }]],
};
const kind = (s, n) => GEMS[MV.season()][Math.floor(FIND.mix(s.k, n, place(), 4) * 2)];
const spotOf = (s, n) => {   // 길 위의 한 자리
  const D = MV.design(n), r = i => FIND.mix(s.k, n, place(), 20 + i), road = r(0) < .3 ? null : D.ROADS[Math.floor(r(1) * D.ROADS.length)]; let p;
  if (!road) { const a = r(2) * PI * 2; p = { x: Math.cos(a) * RING, z: Math.sin(a) * RING }; } else { const len = road.slice(1).map((q, i) => Math.hypot(q[0] - road[i][0], q[1] - road[i][1])); let u = (.18 + r(3) * .64) * len.reduce((a, b) => a + b), i = 0; while (i < len.length - 1 && u > len[i]) u -= len[i++]; const t = Math.min(1, u / len[i]); p = { x: lerp(road[i][0], road[i + 1][0], t), z: lerp(road[i][1], road[i + 1][1], t) }; }
  for (let i = 0; i < 3; i++) MV.collide(p, .45, village().solids); return p;
};
/* 멀리서도 보이게 보물 위로 금빛 기둥을 세웁니다(눈밭이나 안내판 뒤에 있으면 보물만으로는 눈에 안 띕니다). 섬에 있는 동안 보물마다 한 번 알려 주고, 가까이 가면 반짝이는 소리가 납니다 */
let glow = null; const beam = () => { glow ||= new T.MeshBasicMaterial({ map: MV.canvasTex(8, 128, (g, w, h) => { const l = g.createLinearGradient(0, h, 0, 0); l.addColorStop(0, 'rgba(255,205,60,.85)'); l.addColorStop(.35, 'rgba(255,214,90,.5)'); l.addColorStop(1, 'rgba(255,230,140,0)'); g.clearRect(0, 0, w, h); g.fillStyle = l; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }); const m = new T.Mesh(new T.CylinderGeometry(.5, .36, 6.5, 24, 1, true), glow); m.position.y = 3.3; m.castShadow = m.receiveShadow = false; m.renderOrder = 3; return m; };
const toldGem = new Set(); let calm = 0, chime = 0;
let J = null, wait = 0; const lay = () => {
  const n = village().town, s = FIND.gemAt(place(), n, now()), f = get('g' + n, s.k), key = s.on && !f?.ok ? `${n}/${s.k}/${MV.season()}` : ''; if ((J?.key || '') === key) return; if (J) { J.g.removeFromParent(); J.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); const i = village().spots.indexOf(J.spot); if (i >= 0) village().spots.splice(i, 1); J = null; } if (!key) return;
  const [name, fn] = kind(s, n), p = spotOf(s, n), g = new T.Group(), k = new Kit(), body = new T.Group(); fn(k); body.add(k.mesh(MV.paint(), true, false)); body.scale.setScalar(1.75); const ring = new T.Mesh(new T.RingGeometry(.62, .8, 36).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#ffcf4a', transparent: true, opacity: .9, depthWrite: false })); ring.position.y = .07; const sk = new Kit(); for (let i = 0; i < 3; i++) sk.add(new T.OctahedronGeometry(.085), '#ffe27a', { x: Math.cos(i * 2.1) * .62, y: .7 + i * .3, z: Math.sin(i * 2.1) * .62, sy: 1.8 }); const glint = sk.mesh(new T.MeshBasicMaterial({ vertexColors: true }), false, false); g.add(body, ring, glint, beam()); g.position.set(p.x, village().ground(p.x, p.z), p.z); village().scene.add(g);
  const spot = { x: p.x, z: p.z, r: 1.7, first: true, label: `${name} 줍기`, run: () => { if (!net.catch('g', n, s.k)) ui.toast(net.why, 4000); } }; village().spots.push(spot); J = { key, g, body, ring, glint, spot, name, n };
};

/* ---------- 매 프레임 ---------- */
MV.steps.push((dt, Z, mode) => {
  tag ||= MV.game.tag('수달', 'otter'); const V = village(), t = now(), n = V.town, T0 = performance.now() / 1000; if ((wait -= dt) <= 0) { wait = .5; if (net.id) lay(); }
  if (J) { J.body.rotation.y = T0 * 1.1; J.body.position.y = .22 + Math.sin(T0 * 2.4) * .09; J.glint.rotation.y = -T0 * 1.6; J.ring.scale.setScalar(1 + Math.sin(T0 * 3) * .12); glow.opacity = .82 + Math.sin(T0 * 2.2) * .18; }
  if (J && Z === V && mode === 'play') {
    const far = Math.hypot(MV.game.me.x - J.spot.x, MV.game.me.z - J.spot.z); if ((chime -= dt) <= 0) { chime = 2.8; if (far < 13 && !ui.busy()) MV.sfx('gem'); }
    if (!toldGem.has(J.key)) { if (ui.busy() || MV.deco.on || MV.game.me.trip || $('toast').classList.contains('on')) calm = 0; else if ((calm += dt) > 2.5) { calm = 0; toldGem.add(J.key); ui.toast(`이 섬 어딘가에 ${J.name}${MV.josa(J.name, '이', '가')} 떨어져 있어요! 금빛 기둥을 찾아보세요. 먼저 줍는 사람이 5점을 받아요`, 7000); MV.sfx('gem'); } }
  }
  const s = FIND.otterAt(place(), n, t), f = get('o' + n, s.k), over = f?.ok, on = !!net.id && s.on; O ||= make();
  const key = `${n}/${s.k}`; if (O.key !== key) { O.key = key; O.done = over ? -9 : 0; O.fresh = true; } if (over && O.done === 0) { O.done = T0; O.av.emote('jump'); tag.say(f.by === net.id ? '정답이에요!' : `정답! ${f.n}!`); sayT = 9; }
  const show = on && mode !== 'title' && (!over || (O.done > 0 && T0 - O.done < 3.2)), busy = f && !over && f.by && f.u > t, p = spotAt(s, busy || over ? Math.min(t, f.u - FIND.OTTER.solve) : t); O.s = lerp(O.s, show ? 1 : 0, 1 - Math.exp(-dt * 7)); O.spot.off = !show || over;
  if (O.fresh || O.s < .02) { O.a = p.a; O.x = Math.cos(O.a) * RING; O.z = Math.sin(O.a) * RING; O.fresh = false; O.v = 0; } if (O.s < .02) { if (O.av.root.parent) { O.av.root.removeFromParent(); tag.say(''); } MV.game.place(tag, 0, 0, 0, false); const i = V.spots.indexOf(O.spot); if (i >= 0) V.spots.splice(i, 1); return; }
  if (O.av.root.parent !== V.scene) { V.scene.add(O.av.root); V.spots.push(O.spot); } /* 멈춰 있다가 다시 움직일 때는 길을 따라 조금 빨리 걸어서 따라잡습니다 */
  const me = MV.game.me, da = clamp(p.a - O.a, -4.4 / RING * dt, 4.4 / RING * dt); O.a += da; O.x = Math.cos(O.a) * RING; O.z = Math.sin(O.a) * RING; const dx = -Math.sin(O.a) * Math.sign(da), dz = Math.cos(O.a) * Math.sign(da); O.v = lerp(O.v || 0, dt ? Math.abs(da) * RING / dt : 0, .2);
  const walk = O.v > .3, near = Z === V ? Math.hypot(me.x - O.x, me.z - O.z) : 99; O.av.root.rotation.y = angLerp(O.av.root.rotation.y, walk ? Math.atan2(dx, dz) : near < 12 ? Math.atan2(me.x - O.x, me.z - O.z) : p.ry, 1 - Math.exp(-dt * 8)); O.spot.x = O.x; O.spot.z = O.z; O.spot.label = busy && f.by !== net.id ? `${f.n}님이 푸는 중` : '수달 퀴즈 풀기';
  O.av.root.position.set(O.x, V.ground(O.x, O.z), O.z); O.av.root.scale.setScalar(O.s * (1 + MV.over * 1.7) * .92); O.av.update(dt, O.v, false); const here = Z === V && mode === 'play'; MV.game.place(tag, O.x, 1.85 * (1 + MV.over * 1.7), O.z, here); if (!here) return;
  if ((sayT -= dt) <= 0) { const up = tag.p.hidden; sayT = up ? 3.2 : 1.6 + Math.random() * 1.6; tag.say(up ? busy ? `${f.n}님이 풀고 있어요` : ['퀴즈요~ 퀴즈!', '퀴즈요~', '먼저 온 한 명만!'][Math.floor(Math.random() * 3)] : ''); if (up && near < 9 && !busy) { O.av.emote('wave'); MV.sfx('pop'); } }
  if (!ui.busy()) stayT += dt; if (heard !== key && !over && !ui.busy() && stayT > 14) { heard = key; if (met++ < 2) ui.toast(`수달이 퀴즈를 들고 왔어요! 먼저 말을 거는 한 명만 풀 수 있고, 맞히면 ${10 * MV.twice(n)}점이에요`, 6500); MV.sfx('door'); }
});

/* ---------- 퀴즈 창 ---------- */
let Q = null; const DATA = window.OTTER_QUIZ, seeded = s => { const r = MV.seeded(s); return n => Math.floor(r() * n); };
/* 같은 차례에는 모두 같은 문제가 나오고, 누가 틀리면 다음 문제로 넘어갑니다 */
/* 내가 푼 수달 퀴즈는 기기에 적어 두고, 나머지를 거의 다 볼 때까지 다시 내지 않습니다 */
const HAD = 'math-village-otter', had = (() => { try { const v = JSON.parse(localStorage.getItem(HAD)); return Array.isArray(v) ? v.slice(0, Math.floor(DATA.length * .8)) : []; } catch { return []; } })();
const saw = n => { had.unshift(n); had.length = Math.min(had.length, Math.floor(DATA.length * .8)); try { localStorage.setItem(HAD, JSON.stringify(had)); } catch { /* 저장할 수 없으면 이번 접속 동안만 기억합니다 */ } };
const ask = (i, k, m) => { const s = Math.floor(FIND.mix(k, i, place(), 5) * 1e6), r = seeded(s + m * 7919); let n = (s + m * 17) % DATA.length; while (had.includes(n)) n = (n + 1) % DATA.length; const o = DATA[n], [q, a, bad, sol] = typeof o === 'function' ? o(r) : o, l = [a, ...bad].map(String); for (let j = 3; j > 0; j--) { const c = r(j + 1); [l[j], l[c]] = [l[c], l[j]]; } return { q, a: String(a), l, sol, n }; };
MV.otterAsk = ask;
const open = m => {
  const p = ask(m.i, m.k, m.m); saw(p.n); Q = { ...m, p, end: Math.min(m.u - 4000, now() + 45000), st: 'on' }; $('ot-q').textContent = p.q; $('ot-p').textContent = MV.twice(m.i) > 1 ? '오늘의 섬이라 맞히면 20점이에요!' : '맞히면 10점이에요!'; $('ot-pic').src = MV.shot('otter', () => { const a = new MV.Avatar({ sp: 91, fur: 0, top: 1, sym: 7, acc: 0 }); return a.root; }, 160, 160, .12); $('ot-end').hidden = true; MV.luckOff?.(); const u = $('ot-a'); u.textContent = ''; p.l.forEach((t, i) => { const b = el('button'); b.type = 'button'; b.append(el('i', '', i + 1), el('span', '', t)); b.onclick = () => done(t === p.a, b); u.append(b); }); ui.show('otter'); u.firstChild.focus({ preventScroll: true }); clock();
};
const clock = () => { if (!Q || Q.st !== 'on') return; const l = Q.end - now(); $('ot-t').style.width = `${clamp(l / 45000, 0, 1) * 100}%`; if (ui.busy() !== 'otter') { Q.st = 'end'; net.solve(Q.i, Q.k, false); ui.toast('퀴즈를 그만두었어요. 다른 친구가 풀 수 있어요', 4000); return; } if (l <= 0) { done(false, null); return; } setTimeout(clock, 200); };
const done = (ok, b) => {
  if (!Q || Q.st !== 'on') return; Q.st = ok ? 'sent' : 'end'; const { p } = Q; [...$('ot-a').children].forEach((c, i) => { c.disabled = true; if (p.l[i] === p.a) c.classList.add('good'); else if (c === b) c.classList.add('bad'); }); net.solve(Q.i, Q.k, ok); if (!ok) result(b ? '아쉬워요!' : '시간이 다 됐어요', `${p.sol} 이제 다른 친구에게 기회가 넘어갔어요.`, false);
};
const result = (t, s, ok) => { $('ot-r').textContent = t; $('ot-s').textContent = s; const e = $('ot-end'); e.hidden = false; e.classList.toggle('no', !ok); MV.sfx(ok ? 'ok' : 'no'); $('ot-x').focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
$('ot-x').onclick = () => ui.close();
addEventListener('keydown', e => { if (ui.busy() === 'otter' && Q?.st === 'on' && /^[1-4]$/.test(e.key)) $('ot-a').children[+e.key - 1]?.click(); });
MV.findOn = (how, m) => {
  if (how === 'yours') { if (ui.busy()) { net.solve(m.i, m.k, false); return; } open(m); return; }
  if (how === 'found') {
    MV.game.capped(); const full = m.p ? '' : ` 오늘 모을 수 있는 ${MV.capText()}을 다 모아서 점수는 더 오르지 않아요.`; if (m.p) MV.game.plus(`+${m.p}`);
    if (m.w === 'g') { ui.toast(`${obj(J?.name || '보물')} 주웠어요!${m.p ? ` +${m.p}점` : full}`, 5000); MV.sfx('ok'); MV.game.me.avatar.emote('jump'); lay(); return; }
    if (Q) { Q.st = 'end'; result(`정답이에요!${m.p ? ` +${m.p}점` : ''}`, Q.p.sol + full, true); MV.game.me.avatar.emote('jump'); } return;
  }
  if (how === 'late') { const n = m.n || '다른 친구'; if (m.w === 'g') { ui.toast(m.why === 'done' ? `${n}님이 먼저 주웠어요` : '보물이 사라졌어요', 4000); lay(); return; } ui.toast({ busy: `지금은 ${n}님이 풀고 있어요. 틀리면 기회가 와요!`, done: `${n}님이 먼저 맞혔어요. 수달은 조금 있다가 다시 와요`, miss: '한 번 틀린 퀴즈는 다시 풀 수 없어요. 다음 수달을 기다려 주세요', gone: '수달이 막 떠났어요. 곧 다시 올 거예요', slow: '시간이 지나서 다른 친구에게 기회가 넘어갔어요' }[m.why] || '조금 뒤에 다시 해 주세요', 4500); if (Q?.st === 'sent') { Q.st = 'end'; ui.close(); } return; }
  lay();
};
MV.wild = { otter: () => O, gem: () => J, quiz: () => Q };
})();
