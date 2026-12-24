/* 계절 가게: 섬마다 하나씩, 계절에 맞는 간식 가게가 열립니다. 놀이를 맞히면 5점과 손에 드는 간식을 받습니다. */
(() => {
const MV = window.MV, T = window.THREE, { net, ui } = MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, PI = Math.PI;
if (!T || !MV.Kit) return; const { Kit, ball, cone, cyl, caps, torus, rbox, lerp, clamp } = MV, rnd = n => Math.floor(Math.random() * n), pick = l => l[rnd(l.length)], mixIt = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = rnd(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const last = s => { const c = s.charCodeAt(s.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; }, obj = s => s + (last(s) ? '을' : '를');

/* ---------- 간식 ---------- make: 손에 드는 크기(높이 .35쯤)의 3D 모양. game: bake 분수만큼 굽기 / wind 각도만큼 감기 / weigh 무게 맞추기 */
const paper = (k, c = '#fff6e2') => k.add(cyl(.105, .065, .17, 14), c, { y: .085, top: '#ffffff' });
let fishG = null; const fish = () => { if (fishG) return fishG; const s = new T.Shape(); s.moveTo(0, .185); s.bezierCurveTo(.1, .15, .125, 0, .035, -.105); s.lineTo(.085, -.2); s.quadraticCurveTo(0, -.165, -.085, -.2); s.lineTo(-.035, -.105); s.bezierCurveTo(-.125, 0, -.1, .15, 0, .185); fishG = new T.ExtrudeGeometry(s, { depth: .035, bevelEnabled: true, bevelThickness: .028, bevelSize: .022, bevelSegments: 3, curveSegments: 10 }); fishG.translate(0, 0, -.0175); fishG.deleteAttribute('uv'); return fishG; };
const FOOD = {
  bung: { n: '붕어빵', c: '#e8604c', game: 'bake', call: ['따끈한 붕어빵 사세요!', '팥이 가득한 붕어빵이에요!', '머리부터? 꼬리부터?'], who: { sp: 0, fur: 2, top: 0, sym: 6, acc: 4 }, ask: '만큼 익었을 때 꺼내 주세요', did: '꺼내기',
    make: k => { k.add(fish(), '#c9813a', { y: .27, top: '#efbd70' }); [-1, 1].forEach(s => { k.add(ball(.016, 8, 6), '#4a2a18', { x: -.03, y: .4, z: s * .05 }); k.add(torus(.05, .007, 6, 12, 2), '#9a5d26', { x: 0, y: .365, z: s * .05, rz: .57 + PI }); [[.27, [-.045, .03]], [.225, [-.008, .062]], [.18, [-.03, .03]]].forEach(([y, l]) => l.forEach(x => k.add(torus(.021, .0055, 5, 8, PI), '#9a5d26', { x: x - .01, y, z: s * .048, rz: PI }))); }); k.add(cyl(.085, .05, .1, 14), '#fff6e2', { y: .06, top: '#ffffff', sz: .75 }); } },
  goguma: { n: '군고구마', c: '#b5603a', game: 'weigh', call: ['달콤한 군고구마 왔어요!', '속이 노란 군고구마예요!'], who: { sp: 3, fur: 0, top: 3, sym: 1, acc: 1 }, ask: '이 되게 봉투에 담아 주세요', units: [80, 100, 120, 150, 170, 200, 230, 250],
    make: k => { k.add(ball(1, 16, 12), '#7d3447', { y: .24, sx: .078, sy: .17, sz: .075, rz: .1, top: '#a04a5c' }); k.add(ball(1, 14, 10), '#ffc94a', { x: -.012, y: .345, sx: .062, sy: .085, sz: .06, rz: .1, top: '#ffe58c' }); for (let i = 0; i < 6; i++) k.add(cone(.03, .07, 5), '#8f4153', { x: -.008 + Math.cos(i * 1.047) * .064, y: .335, z: Math.sin(i * 1.047) * .06, rz: -Math.cos(i * 1.047) * .75, rx: Math.sin(i * 1.047) * .75 }); k.add(cyl(.098, .062, .17, 14), '#d9b98a', { y: .1, top: '#ecd3a8' }); },
    one: k => { k.add(ball(1, 16, 12), '#7d3447', { y: .12, sx: .24, sy: .11, sz: .11, top: '#b0596b' }); [[-.25, .5], [.25, -.5]].forEach(([x, r]) => k.add(cone(.05, .12, 10), '#7d3447', { x, y: .115, rz: x < 0 ? PI / 2 : -PI / 2 })); [[-.1, .06], [.05, .08], [.13, -.02]].forEach(([x, z]) => k.add(ball(.012, 6, 5), '#5c2333', { x, y: .2, z })); } },
  cotton: { n: '솜사탕', c: '#f59ac0', game: 'wind', call: ['솜사탕이 왔어요, 솜사탕!', '구름처럼 폭신해요!'], who: { sp: 2, fur: 8, top: 5, sym: 3, acc: 2 }, ask: '만큼 감아 주세요',
    make: k => { k.add(cyl(.012, .012, .34, 8), '#f3e2c0', { y: .12 }); [[0, .33, 0, .13], [-.08, .3, .02, .09], [.08, .3, -.01, .09], [-.04, .42, .01, .09], [.05, .41, 0, .085], [0, .27, .05, .085], [0, .48, 0, .055]].forEach(([x, y, z, r], i) => k.add(ball(1, 12, 9), ['#ffb7d5', '#ffc9e0', '#c9defb'][i % 3], { x, y, z, s: r, top: '#ffeaf4' })); } },
  mochi: { n: '딸기 찹쌀떡', c: '#e8505b', game: 'weigh', call: ['말랑말랑 딸기 찹쌀떡!', '봄 딸기가 통째로 들었어요!'], who: { sp: 1, fur: 4, top: 4, sym: 2, acc: 0 }, ask: '이 되게 상자에 담아 주세요', units: [30, 40, 50, 60, 70, 80, 90, 110],
    make: k => { k.add(cyl(.13, .09, .08, 18), '#ffd3dc', { y: .06, top: '#fff' }); k.add(ball(1, 16, 12), '#fffaf5', { y: .17, sx: .12, sy: .1, sz: .12 }); k.add(cone(.055, .11, 12), '#e8404f', { y: .27, z: .02, rx: PI }); k.add(ball(1, 12, 8), '#e8404f', { y: .315, z: .02, sx: .055, sy: .03, sz: .055 }); [0, 1, 2, 3].forEach(i => k.add(ball(1, 6, 5), '#5cb04f', { x: Math.cos(i * 1.57) * .03, y: .34, z: .02 + Math.sin(i * 1.57) * .03, sx: .03, sy: .008, sz: .014, ry: -i * 1.57 })); } },
  melon: { n: '수박 주스', c: '#4caf6a', game: 'bake', call: ['시원한 수박 주스 한 잔!', '얼음 동동 수박 주스예요!'], who: { sp: 5, fur: 7, top: 6, sym: 0, acc: 5 }, ask: '만큼 찼을 때 멈춰 주세요', did: '멈추기',
    make: k => { k.add(cyl(.1, .08, .28, 18), '#f0596a', { y: .14, top: '#ff8d95' }); k.add(cyl(.106, .1, .04, 18), '#ffffff', { y: .29 }); k.add(cyl(.011, .011, .26, 6), '#3f9a47', { x: .04, y: .38, rz: -.2 }); k.add(cyl(.1, .1, .03, 18, 1), '#3f9a47', { x: -.08, y: .33, rx: PI / 2, sx: .75, sz: .75 }); k.add(cyl(.085, .085, .034, 18), '#ff6b78', { x: -.08, y: .33, rx: PI / 2, sx: .75, sz: .75 }); [-.03, .02].forEach(d => k.add(ball(.008, 6, 5), '#33251f', { x: -.08 + d, y: .34 + d * .5, z: .02 })); } },
  icec: { n: '아이스크림', c: '#4fb7e0', game: 'wind', call: ['돌돌 감은 아이스크림이에요!', '녹기 전에 드세요!'], who: { sp: 1, fur: 7, top: 3, sym: 4, acc: 3 }, ask: '만큼 돌려 담아 주세요',
    make: k => { k.add(cone(.085, .2, 16), '#e0a558', { y: .1, rx: PI }); k.add(torus(.082, .014, 8, 18), '#c98a45', { y: .2, rx: PI / 2 }); [[.1, .235], [.085, .285], [.064, .33], [.04, .37]].forEach(([r, y], i) => k.add(torus(r * .6, r * .52, 9, 18), i % 2 ? '#fffdf6' : '#fff3dc', { y, rx: PI / 2 + .12 })); k.add(cone(.032, .08, 10), '#fffdf6', { y: .43 }); } },
  bam: { n: '군밤', c: '#a9713a', game: 'weigh', call: ['고소한 군밤 사세요!', '톡톡 까먹는 군밤이에요!'], who: { sp: 4, fur: 3, top: 7, sym: 5, acc: 4 }, ask: '이 되게 봉투에 담아 주세요', units: [20, 30, 40, 50, 60, 70, 80, 90],
    make: k => { k.add(cone(.13, .3, 14), '#f4e2bd', { y: .15, rx: PI, top: '#fffaf0' }); [[0, 0], [.055, .02], [-.055, .02], [0, .06], [0, -.055]].forEach(([x, z], i) => { k.add(ball(1, 10, 8), '#7a4424', { x, y: .31 + (i ? 0 : .045), z, sx: .05, sy: .042, sz: .042, top: '#a5662f' }); k.add(ball(1, 7, 5), '#f6d98f', { x, y: .33 + (i ? 0 : .045), z: z + .02, sx: .022, sy: .022, sz: .024 }); }); },
    one: k => { k.add(ball(1, 16, 12), '#6b3a1f', { y: .13, sx: .16, sy: .135, sz: .11, top: '#9a5a2c' }); k.add(cone(.05, .09, 10), '#6b3a1f', { y: .28 }); k.add(ball(1, 12, 8), '#d9b98a', { y: .05, sx: .12, sy: .05, sz: .095 }); [-.05, .05].forEach(r => k.add(caps(.011, .11), '#f6d98f', { y: .15, z: .1, rz: r > 0 ? .8 : -.8 })); } },
  hotteok: { n: '호떡', c: '#d8832f', game: 'bake', call: ['꿀이 흐르는 호떡이에요!', '방금 구운 호떡 있어요!'], who: { sp: 0, fur: 3, top: 2, sym: 0, acc: 0 }, ask: '만큼 익었을 때 뒤집어 주세요', did: '뒤집기',
    make: k => { k.add(rbox(.24, .2, .07, .03), '#fff6e2', { y: .1 }); k.add(cyl(.125, .125, .045, 22), '#d08a3e', { y: .22, rx: PI / 2 }); k.add(cyl(.09, .09, .052, 20), '#edb768', { y: .22, rx: PI / 2 }); k.add(ball(1, 9, 7), '#8a4a1a', { x: .03, y: .24, z: .026, sx: .03, sy: .018, sz: .006 }); } },
};
Object.entries(FOOD).forEach(([id, f]) => { f.id = id; f.shop = `${f.n} 가게`; }); MV.FOOD = FOOD; MV.snack = id => (Object.hasOwn(FOOD, id) ? FOOD[id] : null);
MV.makeSnack = (id, one) => { const g = new T.Group(), k = new Kit(); (one && FOOD[id].one || FOOD[id].make)(k); g.add(k.mesh()); return g; };
/* 계절마다 두 가지. 홀수 섬에는 앞의 것, 짝수 섬에는 뒤의 것 */
const SHOPS = { winter: ['bung', 'goguma'], spring: ['cotton', 'mochi'], summer: ['icec', 'melon'], autumn: ['bam', 'hotteok'] };
const shopOf = n => FOOD[SHOPS[MV.season()][(n - 1) % 2]]; MV.shopOf = shopOf;

/* ---------- 광장 오른쪽 앞의 가게 ---------- */
const X = 10.3, Z = 12.5; let S = null, tag = null, sayT = 0, k0 = 0;
const build = (V, f) => {
  const g = new T.Group(), k = new Kit(), lit = new Kit(), cream = '#fffaf0'; k.at(X, 0, Z, 0, 1, k => {
    k.add(rbox(2.9, .16, 1.7, .05), '#8a5a3c', { y: .2 }); k.add(rbox(2.8, .82, .16, .05), f.c, { y: .66, z: .72 }); k.add(rbox(3.04, .12, .74, .05), cream, { y: 1.1, z: .55 }); [-1.38, 1.38].forEach(x => { k.add(rbox(.12, .82, 1.5, .04), '#c98f5f', { x, y: .66 }); [-.72, .72].forEach(z => k.add(cyl(.06, .06, 2.7, 8), '#8a5a3c', { x, y: 1.45, z })); });
    [-1.12, 1.12].forEach(x => { k.add(torus(.3, .07, 9, 22), '#7c4b33', { x, y: .33, z: .86 }); for (let i = 0; i < 4; i++) k.add(cyl(.025, .025, .56, 6), '#c98f5f', { x, y: .33, z: .86, rz: i * PI / 4 }); k.add(ball(.07, 9, 7), '#ffc145', { x, y: .33, z: .9 }); });
    for (let i = 0; i < 8; i++) { const x = -1.54 + i * .44, c = i % 2 ? cream : f.c; k.add(rbox(.44, .09, 2.25, .03), c, { x, y: 2.86, z: .12, rx: .2 }); k.add(ball(1, 10, 6), c, { x, y: 2.62, z: 1.21, sx: .215, sy: .14, sz: .05 }); }
    k.add(rbox(1.9, .16, .16, .05), '#8a5a3c', { y: 3.08, z: -.3 });
    for (let i = 0; i < 4; i++) k.at(-1.05 + i * .36, 1.16, .62, (i - 1.5) * .3, 1.35, q => f.make(q)); k.add(rbox(.95, .1, .56, .03), '#33424f', { x: .86, y: 1.2, z: .5 }); [-.22, .06, .34].forEach((x, i) => k.add(ball(1, 10, 7), ['#e8ad5f', '#ffd98a', '#d99440'][i], { x: .8 + x, y: 1.27, z: .5, sx: .12, sy: .04, sz: .1 }));
    [-1.32, 1.32].forEach(x => { k.add(cyl(.015, .015, .26, 6), '#7c4b33', { x, y: 2.5, z: 1.08 }); k.add(cyl(.1, .1, .04, 12), '#7c4b33', { x, y: 2.37, z: 1.08 }); lit.at(X, 0, Z, 0, 1, q => q.add(ball(1, 12, 9), '#ffdf8f', { x, y: 2.22, z: 1.08, sx: .15, sy: .17, sz: .15 })); });
  });
  const big = new T.Group(), bk = new Kit(); f.make(bk); big.add(bk.mesh(MV.outPaint())); big.position.set(X, 3.12, Z - .3); big.scale.setScalar(3.6);
  const sign = MV.panel(MV.canvasTex(512, 116, (c, w, h) => { c.fillStyle = '#fff3d6'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 26); c.fill(); c.strokeStyle = f.c; c.lineWidth = 9; c.stroke(); c.fillStyle = '#7c4b33'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${f.n.length > 6 ? 58 : 72}px ${MV.TITLE}`; c.fillText(f.n, w / 2, h / 2 + 5); }), 2.1, .475, { x: X, y: .7, z: Z + .815, clear: 1 });
  const who = new MV.Avatar(f.who); who.root.position.set(X + .1, .28, Z - .15); g.add(k.mesh(MV.outPaint()), lit.mesh(new T.MeshBasicMaterial({ vertexColors: true }), false, false), big, sign, who.root); V.scene.add(g);
  const solids = [{ x0: X - 1.5, x1: X + 1.5, z0: Z - .85, z1: Z + .9 }], spot = { x: X, z: Z + 1.75, r: 2.4, label: `${f.n} 놀이 하기`, run: () => play(f) }; V.solids.push(...solids); V.spots.push(spot);
  return { f, g, big, who, solids, spot, V };
};
const drop = () => { if (!S) return; const { g, solids, spot, V } = S; V.scene.remove(g); g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) { o.material.map.dispose(); o.material.dispose(); } } }); [[V.solids, solids], [V.spots, [spot]]].forEach(([all, l]) => l.forEach(q => { const i = all.indexOf(q); if (i >= 0) all.splice(i, 1); })); S = null; MV.stallAt = null; };
let told = ''; MV.steps.push((dt, Zn, mode) => {
  const V = MV.game.village; if ((k0 -= dt) <= 0) { k0 = 1; const f = shopOf(V.town); if (S?.f !== f) { drop(); S = build(V, f); MV.stallAt = { x: X, z: Z, shop: f.shop }; } }
  tag ||= MV.game.tag('', 'shop'); if (!S) return; const on = Zn === V && mode === 'play', me = MV.game.me, d = Math.hypot(me.x - X, me.z - Z), t = performance.now() / 1000; MV.game.place(tag, X + .1, 2.1, Z - .1, on && d < 16 && MV.over < .3); if (!on) return;
  S.big.rotation.y = Math.sin(t * .7) * .5; S.who.root.rotation.y = d < 9 ? clamp(Math.atan2(me.x - X, me.z - Z), -.8, .8) : Math.sin(t * .4) * .3; S.who.update(dt, 0, false); if (tag.b.textContent !== `${S.f.n} 사장님`) tag.b.textContent = `${S.f.n} 사장님`;
  if (d < 15 && (sayT -= dt) <= 0) { const show = tag.p.hidden; sayT = show ? 4 : 5 + Math.random() * 4; tag.say(show ? pick(S.f.call) : ''); if (show && d < 7) S.who.emote('wave'); }
  const key = `${V.town}${S.f.id}${net.today?.()}`; if (told !== key && !ui.busy() && MV.game.mode === 'play' && !document.body.classList.contains('title')) { const first = !told; told = key; if (first && !MV.newcomer?.()) setTimeout(() => { if (!ui.busy() && MV.game.me.zone === MV.game.village) ui.toast(`광장 오른쪽에 ${f0()} 가게가 열렸어요! 놀이를 맞히면 간식을 들고 다닐 수 있어요`, 6500); }, 15000); }
});
const f0 = () => shopOf(MV.game.village.town).n, gain = () => 5 * MV.twice(MV.game.village.town);

/* ---------- 놀이 ---------- 세 번 가운데 두 번 맞히면 성공 */
const cv = $('fr-c'), g = cv.getContext('2d'), W = 640, H = 330, INK = '#17414a', FT = s => `${s}px ${MV.TITLE}`; let G = null, raf = 0;
const FR = [[1, 2], [1, 4], [3, 4], [1, 3], [2, 3], [2, 5], [3, 5], [4, 5]], frac = ([a, b]) => `<span class="fr"><i>${a}</i><i>${b}</i></span>`;
const play = f => { G = { f, r: 0, win: 0, log: [], t: 0 }; $('fr-h').textContent = f.shop; $('fr-s').textContent = `세 번 가운데 두 번 맞히면 ${gain()}점과 ${obj(f.n)} 드려요${gain() > 5 ? '. 오늘의 섬이라 점수가 두 배!' : ''}`; $('fr-end').hidden = true; $('fr-play').hidden = false; ui.show('fair'); size(); next(); cancelAnimationFrame(raf); lastT = performance.now(); raf = requestAnimationFrame(tick); };
MV.fair = { play: id => play(FOOD[id]), state: () => G };
const size = () => { const q = Math.min(2.5, devicePixelRatio || 1), w = Math.round(cv.clientWidth * q) || W; if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * H / W); } };
const dots = () => { const d = $('fr-d'); d.textContent = ''; for (let i = 0; i < 3; i++) d.append(el('i', G.log[i] === undefined ? i === G.r ? 'now' : '' : G.log[i] ? 'ok' : 'no')); d.setAttribute('aria-label', `${G.r + 1}번째, ${G.win}번 맞힘`); };
const btn = (t, down, up) => { const b = $('fr-go'); b.hidden = false; b.disabled = false; b.textContent = t; b.onclick = up ? null : e => { e.preventDefault(); down(); }; b.onpointerdown = up ? e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} down(); } : null; b.onpointerup = b.onpointercancel = up || null; b.oncontextmenu = e => e.preventDefault(); G.key = { down, up }; };
const next = () => {
  const { f, r } = G; G.st = 'on'; G.t = 0; G.hint = ''; $('fr-m').textContent = ''; $('fr-items').hidden = f.game !== 'weigh'; cv.hidden = f.game === 'weigh'; dots();
  if (f.game === 'bake') { G.a = pick(r ? FR.filter(q => q[1] > 2 && q[0] !== G.a?.[0]) : FR.slice(0, 3)); G.v = 0; G.sp = [.34, .42, .5][r]; $('fr-q').innerHTML = `${frac(G.a)}${f.ask}`; btn(f.did, () => judge(Math.abs(G.v - G.a[0] / G.a[1]) < .075)); }
  if (f.game === 'wind') { G.a = pick([[90, 180, 270], [120, 240, 60, 300], [135, 225, 315, 210, 150]][r]); G.v = 0; G.hold = false; $('fr-q').textContent = `${G.a}도${f.ask}`; btn('누르고 있으면 감겨요', () => { if (G.st === 'on') G.hold = true; }, () => { if (G.st !== 'on' || !G.hold) return; G.hold = false; judge(Math.abs(G.v - G.a) < 15); }); }
  if (f.game === 'weigh') { const n = [4, 5, 6][r], m = [2, 2, 3][r], l = mixIt(f.units).slice(0, n); G.l = l; G.on = l.map(() => false); G.a = l.slice(0, m).reduce((a, b) => a + b); G.l = mixIt(l); G.v = 0; G.left = [25, 25, 30][r]; $('fr-q').textContent = `모두 ${G.a}g${f.ask}`; $('fr-go').hidden = true; G.key = null; goods(); }
};
const goods = () => {
  const u = $('fr-items'), src = MV.shot('one' + G.f.id, () => MV.makeSnack(G.f.id, true), 150, 150, .45); u.textContent = ''; const s = el('p', '', ''); s.innerHTML = `지금 <b>${G.v}g</b>`; const bar = el('div', 'time'); bar.append(el('i')); u.append(bar, s); const box = el('div', `bag n${G.l.length}`);
  G.l.forEach((w, i) => { const b = el('button'), p = el('img'); p.src = src; p.alt = ''; p.style.width = `${44 + (w - Math.min(...G.l)) / (Math.max(...G.l) - Math.min(...G.l) || 1) * 22}px`; b.type = 'button'; b.setAttribute('aria-pressed', G.on[i]); b.append(p, el('span', '', `${w}g`)); b.onclick = () => { if (G.st !== 'on') return; G.on[i] = !G.on[i]; G.v = G.l.reduce((a, q, j) => a + (G.on[j] ? q : 0), 0); MV.sfx('pop'); goods(); if (G.v === G.a) judge(true); }; box.append(b); }); u.append(box);
};
const judge = ok => {
  if (!G || G.st !== 'on') return; G.st = 'shown'; G.t = 0; G.log[G.r] = ok; if (ok) G.win++; dots(); MV.sfx(ok ? 'buy' : 'no'); $('fr-go').disabled = true; const { f } = G; $('fr-m').textContent = ok ? pick(['딱 맞았어요!', '정확해요!', '솜씨가 대단해요!']) : f.game === 'weigh' ? '시간이 다 됐어요' : f.game === 'wind' ? `${Math.round(G.v)}도였어요` : G.v < G.a[0] / G.a[1] ? '조금 일렀어요' : '조금 늦었어요';
  const g0 = G; setTimeout(() => { if (G !== g0 || ui.busy() !== 'fair') return; G.r++; if (G.win === 2 || G.r === 3 || G.r - G.win === 2) end(); else next(); }, 1500);
};
const end = () => {
  const { f, win } = G, ok = win > 1; G.st = 'end'; $('fr-play').hidden = true; $('fr-end').hidden = false; $('fr-pic').src = MV.shot('snack' + f.id, () => MV.makeSnack(f.id), 150, 150, .3); $('fr-pic').classList.toggle('dim', !ok);
  if (ok) { const got = net.earn(gain(), 'stall', MV.game.village.town); MV.game.treat(f.id); MV.game.me.avatar.emote('jump'); $('fr-r').textContent = `${obj(f.n)} 받았어요!${got ? ` +${got}점` : ''}`; $('fr-rs').textContent = got ? '이제 손에 들고 다닐 수 있어요' : '오늘 모을 수 있는 2,000점을 다 모아서 점수는 더 오르지 않아요'; MV.sfx('ok'); MV.game.capped(); if (S) S.who.emote('jump'); } else { $('fr-r').textContent = '아쉬워요, 한 번 더 해 볼까요?'; $('fr-rs').textContent = `${win}번 맞혔어요`; MV.sfx('no'); }
  $('fr-more').focus({ preventScroll: true });
};
$('fr-more').onclick = () => play(G.f); $('fr-x').onclick = () => ui.close();
addEventListener('keydown', e => { if (ui.busy() !== 'fair' || !G?.key || e.repeat || (e.code !== 'Space' && e.key !== 'Enter') || (document.activeElement?.tagName === 'BUTTON' && document.activeElement.id !== 'fr-go')) return; e.preventDefault(); G.key.down(); }); addEventListener('keyup', e => { if (ui.busy() === 'fair' && G?.key?.up && (e.code === 'Space' || e.key === 'Enter')) { e.preventDefault(); G.key.up(); } });

/* ---------- 놀이 그림 ---------- */
let lastT = 0; const tick = now => {
  if (!G || ui.busy() !== 'fair' || G.st === 'end') return; raf = requestAnimationFrame(tick); const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; move(dt);
};
const move = dt => {
  G.t += dt; const { f } = G; if (G.st === 'on') { if (f.game === 'bake') { const u = (G.t * G.sp) % 2; G.v = u < 1 ? u : 2 - u; } if (f.game === 'wind' && G.hold) { G.v += dt * [105, 125, 145][G.r]; if (G.v >= 360) { G.v = 360; G.hold = false; judge(false); } } if (f.game === 'weigh') { const left = G.left - G.t, b = $('fr-items').querySelector('.time i'); if (b) b.style.width = `${Math.max(0, left / G.left * 100)}%`; if (left <= 0) judge(false); } }
  if (f.game !== 'weigh') paint();
};
MV.fair.step = move;
const C1 = new T.Color(), mixC = (a, b, t) => '#' + C1.set(a).lerp(new T.Color(b), clamp(t, 0, 1)).getHexString(), oval = (x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
const SKIN = {
  /* 철판 위의 붕어빵: v가 커질수록 노릇해집니다 */
  bung(v) { g.fillStyle = '#4a555e'; g.beginPath(); g.roundRect(150, 14, 340, 176, 30); g.fill(); g.fillStyle = '#5d6a74'; g.beginPath(); g.roundRect(162, 24, 316, 156, 24); g.fill(); const c = v < .75 ? mixC('#fbeecb', '#d9933f', v / .75) : mixC('#d9933f', '#8a5426', (v - .75) / .25), d = mixC(c, '#5a3320', .32); g.save(); g.translate(312, 102); g.fillStyle = c; g.beginPath(); g.moveTo(104, 0); g.bezierCurveTo(80, -62, -20, -72, -74, -16); g.lineTo(-128, -46); g.quadraticCurveTo(-112, 0, -128, 46); g.lineTo(-74, 16); g.bezierCurveTo(-20, 72, 80, 62, 104, 0); g.fill(); g.strokeStyle = d; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 3; i++) for (let j = -1; j < 2; j++) { if (Math.abs(j) + i > 2) continue; g.beginPath(); g.arc(20 - i * 30 + (j ? 10 : 0), j * 25, 13, -1.2, 1.2); g.stroke(); } g.beginPath(); g.arc(24, 0, 38, -.95, .95); g.stroke(); [-24, 0, 24].forEach(y => { g.beginPath(); g.moveTo(-92, y * .5); g.lineTo(-114, y); g.stroke(); }); oval(74, -14, 6, 7, '#3b2418'); g.beginPath(); g.arc(90, 8, 9, .4, 2.2); g.stroke(); g.restore(); steam(312, v); },
  hotteok(v) { oval(320, 122, 190, 66, '#4a555e'); oval(320, 114, 176, 58, '#5d6a74'); const c = v < .75 ? mixC('#fff3d8', '#dc9a45', v / .75) : mixC('#dc9a45', '#8a5426', (v - .75) / .25); oval(320, 104, 112, 42, mixC(c, '#5a3320', .3)); oval(320, 98, 112, 41, c); oval(290, 92, 20, 7, mixC(c, '#5a3320', .2)); oval(352, 104, 26, 8, mixC(c, '#5a3320', .2)); steam(320, v); },
  /* 컵에 차오르는 주스 */
  melon(v) { const w = y => 62 + (190 - y) * .12, x = 320, top = 26, bot = 186, y = lerp(bot, top, v); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(x - w(top), top); g.lineTo(x + w(top), top); g.lineTo(x + w(bot), bot); g.lineTo(x - w(bot), bot); g.fill(); g.fillStyle = '#f0596a'; g.beginPath(); g.moveTo(x - w(y), y); g.lineTo(x + w(y), y); g.lineTo(x + w(bot), bot); g.lineTo(x - w(bot), bot); g.fill(); oval(x, y, w(y), 7, '#ff8d95'); g.strokeStyle = '#a9cfd8'; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - w(top), top); g.lineTo(x - w(bot), bot); g.lineTo(x + w(bot), bot); g.lineTo(x + w(top), top); g.stroke(); if (G.st === 'on' && (G.t * G.sp) % 2 < 1) { g.fillStyle = '#ff8d95'; g.fillRect(x - 7, 0, 14, y); } },
};
const steam = (x, v) => { g.strokeStyle = `rgba(255,255,255,${.25 + v * .5})`; g.lineWidth = 7; g.lineCap = 'round'; [-50, 0, 50].forEach((d, i) => { const y = 34 + Math.sin(G.t * 2 + i) * 6; g.beginPath(); g.moveTo(x + d, y); g.bezierCurveTo(x + d + 14, y - 12, x + d - 14, y - 20, x + d, y - 34); g.stroke(); }); };
const paint = () => {
  const q = cv.width / W; g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); const { f, v, a, st } = G, shown = st === 'shown';
  if (f.game === 'bake') {
    SKIN[f.id](v); const x0 = 60, x1 = 580, y = 246, X = t => lerp(x0, x1, t), n = G.r === 0 ? a[1] : G.r === 1 ? 2 : 1; g.lineCap = 'round'; g.strokeStyle = '#dfe9da'; g.lineWidth = 20; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.strokeStyle = f.c; g.lineWidth = 14; g.beginPath(); g.moveTo(x0, y); g.lineTo(X(v), y); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 4; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(X(i / n), y + 16); g.lineTo(X(i / n), y + 28); g.stroke(); } g.fillStyle = INK; g.font = FT(26); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('0', x0, y + 48); g.fillText('1', x1, y + 48);
    if (shown) { const t = a[0] / a[1]; g.fillStyle = '#23807b'; g.beginPath(); g.moveTo(X(t), y - 15); g.lineTo(X(t) - 13, y - 36); g.lineTo(X(t) + 13, y - 36); g.fill(); g.font = FT(24); g.fillText(`${a[0]}/${a[1]}`, X(t), y + 48); }
    oval(X(v), y, 17, 17, '#fff'); oval(X(v), y, 11, 11, INK); return;
  }
  /* 감기: 위쪽에서 시작해서 시계 방향으로 */
  const cx = 320, cy = 166, R = 128, th = d => (d - 90) * PI / 180; g.lineWidth = 16; g.lineCap = 'round'; g.strokeStyle = '#dfe9da'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); if (v > 0) { g.strokeStyle = f.c; g.beginPath(); g.arc(cx, cy, R, th(0), th(v)); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 4; const n = G.r === 0 ? 4 : G.r === 1 ? 2 : 1; for (let i = 0; i < n; i++) { const t = th(i * 360 / n); g.beginPath(); g.moveTo(cx + Math.cos(t) * (R + 15), cy + Math.sin(t) * (R + 15)); g.lineTo(cx + Math.cos(t) * (R + 27), cy + Math.sin(t) * (R + 27)); g.stroke(); }
  if (shown) { const t = th(a); g.fillStyle = '#23807b'; g.save(); g.translate(cx + Math.cos(t) * (R + 14), cy + Math.sin(t) * (R + 14)); g.rotate(t); g.beginPath(); g.moveTo(0, 0); g.lineTo(22, -12); g.lineTo(22, 12); g.fill(); g.restore(); }
  const s = .42 + v / 360 * .78, t = th(v); if (f.id === 'cotton') { g.fillStyle = '#e2c795'; g.fillRect(cx - 5, cy, 10, 92); [[0, 0, 50], [-34, 12, 34], [34, 12, 34], [-20, -30, 34], [22, -28, 32], [0, -44, 24]].forEach(([x, y, r], i) => oval(cx + x * s, cy + y * s, r * s, r * s, ['#ffb7d5', '#ffc9e0', '#c9defb'][i % 3])); } else { g.fillStyle = '#e0a558'; g.beginPath(); g.moveTo(cx - 40, cy + 8); g.lineTo(cx + 40, cy + 8); g.lineTo(cx, cy + 92); g.fill(); const m = Math.max(1, Math.round(s * 5)); for (let i = 0; i < m; i++) oval(cx + (i % 2 ? 3 : -3), cy + 2 - i * 17, 46 - i * 8, 15, i % 2 ? '#fffdf6' : '#fff0d0'); }
  oval(cx + Math.cos(t) * R, cy + Math.sin(t) * R, 17, 17, '#fff'); oval(cx + Math.cos(t) * R, cy + Math.sin(t) * R, 11, 11, INK); g.fillStyle = INK; g.font = FT(24); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('0도', cx, cy - R + 30);
};
})();
