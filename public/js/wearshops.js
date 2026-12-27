/* 섬마다 하나씩 있는 옷가게와 미용실. 수학 카페를 둘러싼 자리를 섬마다 다르게 잡았습니다. 파는 것은 서버 프로젝트의 src/wear.js, 옷과 머리 모양은 wear.js, 고르는 창은 client/wear-ui.js에 있습니다.
 * 문 앞의 마네킹은 그 섬에서만 파는 것을 입고 있습니다 */
(() => {
const MV = window.MV, T = window.THREE; if (!T || !MV.WEAR || !MV.MORE) return; const { Kit, ball, cone, cyl, caps, torus, rbox } = MV, { rod } = MV.isleKit, { flat } = MV.rideKit, PI = Math.PI, S = Math.sin;
const wood = '#8f5a3d', cream = '#fff6e2', white = '#fffdf6', gold = '#ffc83d', ink = '#33424f', glass = '#cfeef5';
/* 자리: [옷가게, 미용실], 섬의 색, 마네킹이 되어 줄 동물, 옷가게 간판의 기호 */
const AT = { 1: [[20, 0], [-20, 0]], 2: [[14, -15], [-14, -15]], 3: [[-20, 3], [17, -12]], 4: [[17, 12], [-24, -5]], 5: [[-15, -14], [20, 0]], 6: [[18, 17], [-20, -1]], 7: [[-18, 10], [18, 18]], 8: [[20, -7], [-15, -16]] }, TONE = { 1: '#3f9a6e', 2: '#f0819f', 3: '#e07b3a', 4: '#5aa6d6', 5: '#8f6ad1', 6: '#e5a92c', 7: '#2c918b', 8: '#e2574c' }, WHO = { 1: [3, 0], 2: [1, 2], 3: [4, 11], 4: [13, 2], 5: [16, 1], 6: [0, 15], 7: [9, 3], 8: [7, 4] }, SIGN = { 1: 0, 2: 21, 3: 2, 4: 6, 5: 3, 6: 1, 7: 13, 8: 11 };
const mix = (a, b, t) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString(), only = (k, id) => MV.WEAR.WEAR[k].findIndex(o => o.i === id);
const board = (C, k, t, w, o, bg = wood) => { k.add(rbox(w, .62, .14, .09), bg, o); C.panel(MV.canvasTex(Math.round(w * 200), 124, (g, W, H) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3dc'; g.font = `92px ${MV.TITLE}`; g.fillText(t, W / 2, H * .54, W * .9); }), w - .12, .54, { ...o, z: o.z + .08, clear: 1 }); };
/* 작은 티셔츠: 진열과 간판 */
const tee = (k, c, o) => k.at(o.x, o.y, o.z, o.ry || 0, o.s || 1, q => { q.add(rbox(.42, .5, .1, .05), c, { top: mix(c, '#ffffff', .18) }); [-1, 1].forEach(s => q.add(rbox(.2, .17, .1, .05), c, { x: s * .26, y: .16, rz: s * -.6 })); q.add(torus(.075, .022, 6, 14, PI), mix(c, '#ffffff', .5), { y: .25, z: .03, rz: PI }); });
const mark = (C, i, w, o) => { const d = MV.SYM[i]; C.panel(MV.canvasTex(200, 200, g => { g.setTransform(2, 0, 0, 2, 0, 0); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#fffdf4'; g.lineWidth = (d.w || 13) + 1; if (d.s) g.stroke(new Path2D(d.s)); if (d.f) g.fill(new Path2D(d.f)); }), w, w, { ...o, clear: 1 }); };
/* 벽과 지붕, 문, 차양 */
const shell = (k, id, c, wall, style) => {
  const d = mix(c, '#2b2233', .22), l = mix(c, '#ffffff', .3); k.add(rbox(5.2, .16, 3.8, .06), '#d9cdb8', { y: .08, top: '#efe6d4' }); k.add(rbox(4.6, 2.5, 2.7, .12), wall, { y: 1.38, z: -.45, top: mix(wall, '#ffffff', .3) }); k.add(rbox(4.66, .36, 2.76, .08), mix(wall, c, .45), { y: .32, z: -.45 });
  if (style === 0) { k.add(rbox(4.95, .24, 3.05, .09), c, { y: 2.72, z: -.45, top: l }); k.add(rbox(4.6, .3, .2, .08), c, { y: 2.95, z: .92, top: l }); }
  if (style === 1) { k.add(flat([[-2.6, 0], [2.6, 0], [0, 1.35]], 3.1), c, { y: 2.58, z: -.45, top: l }); k.add(rbox(.5, .75, .5, .06), '#c98f5f', { x: 1.45, y: 3.25, z: -1.05 }); k.add(rbox(.6, .14, .6, .05), cream, { x: 1.45, y: 3.66, z: -1.05 }); }
  if (style === 2) { k.add(cyl(2.42, 2.42, 3.0, 40), c, { y: 2.56, z: -.45, rx: PI / 2, sz: .56, top: l }); k.add(torus(2.42, .1, 8, 40, PI), cream, { y: 2.56, z: 1.06, sy: .56 }); }
  /* 문 */ k.add(rbox(1.12, 1.95, .12, .07), cream, { x: 1.2, y: 1.12, z: .9 }); k.add(rbox(.92, 1.78, .14, .06), d, { x: 1.2, y: 1.04, z: .92, top: c }); k.add(rbox(.62, .95, .16, .05), glass, { x: 1.2, y: 1.36, z: .925, top: '#f1fcff' }); k.add(ball(.05, 10, 8), gold, { x: .86, y: .98, z: 1.02 }); k.add(rbox(1.2, .08, .62, .03), l, { x: 1.2, y: .2, z: 1.35 });
  /* 창 */ k.add(rbox(2.3, 1.5, .12, .09), cream, { x: -.92, y: 1.42, z: .9 }); k.add(rbox(2.08, 1.28, .14, .06), glass, { x: -.92, y: 1.42, z: .91, top: '#f1fcff' }); k.add(rbox(2.4, .12, .34, .04), d, { x: -.92, y: .66, z: 1.0 });
  /* 차양 */ for (let i = 0; i < 9; i++) { const x = -2.12 + i * .53, w = i % 2 ? white : c; k.add(rbox(.53, .06, .82, .02), w, { x, y: 2.3, z: 1.22, rx: .42 }); k.add(ball(1, 12, 8), w, { x, y: 2.1, z: 1.57, sx: .262, sy: .15, sz: .045 }); }
};
const doll = (C, k, id, look, x) => { const c = TONE[id]; k.add(cyl(.5, .56, .18, 28), wood, { x, y: .22, z: 1.42, top: '#b9835a' }); k.add(torus(.5, .03, 7, 28), gold, { x, y: .31, z: 1.42, rx: PI / 2 }); const v = new MV.Avatar(look); v.update(.001, 0, false); v.eyes.scale.y = 1; v.armL.rotation.z = -.5; v.armR.rotation.z = .5; v.root.position.set(C.x + x, .32, C.z + 1.42); v.root.rotation.y = x < 0 ? .16 : -.16; v.root.scale.setScalar(.94); v.root.traverse(o => { if (o.isMesh) o.castShadow = o.name !== 'eyes'; }); C.add(v.root); };
const base = (id, j) => { const sp = WHO[id][j]; return { sp, fur: MV.FUR_OF[sp] ?? [0, 1, 4, 0, 3, 7][sp], top: [6, 5, 0, 3, 4, 2, 1, 9][id - 1], sym: SIGN[id], acc: 0, cl: 0, hr: 0, hc: 0 }; };

const clothes = id => (k, C) => {
  const c = TONE[id]; shell(k, id, c, cream, id % 3); /* 창 안의 옷걸이 */ rod(k, [-1.85, 1.86, 1.0], [0, 1.86, 1.0], .025, ink); ['#ff6f59', '#4f86e8', '#ffc145', '#8f6ad1'].forEach((q, i) => { const x = -1.62 + i * .47; rod(k, [x, 1.86, 1.0], [x, 1.72, 1.0], .014, ink); tee(k, q, { x, y: 1.42, z: 1.0, s: .86 }); });
  board(C, k, '옷가게', 2.3, { y: 2.72, z: 1.16 }); const y = [3.6, 3.65, 3.72][id % 3]; tee(k, mix(c, '#ffffff', .12), { x: 0, y, z: 1.3, s: 2.0 }); mark(C, SIGN[id], .62, { y: y - .04, z: 1.415 }); rod(k, [0, y - .8, 1.24], [0, y - .4, 1.26], .06, wood);
  doll(C, k, id, { ...base(id, 0), cl: only('cl', id) }, -1.75);
};
const salon = id => (k, C) => {
  const c = TONE[id], wall = mix(c, '#ffffff', .72); shell(k, id, c, wall, (id + 1) % 3); /* 창 안의 거울과 의자 */ k.add(cyl(.46, .46, .06, 34), gold, { x: -.5, y: 1.5, z: .97, rx: PI / 2 }); k.add(cyl(.39, .39, .08, 34), '#ffffff', { x: -.5, y: 1.5, z: .975, rx: PI / 2, top: '#dff4fb' }); k.add(rbox(.62, .16, .16, .06), c, { x: -1.42, y: 1.06, z: 1.0 }); k.add(rbox(.5, .6, .1, .08), c, { x: -1.42, y: 1.42, z: .98, top: mix(c, '#ffffff', .3) }); k.add(cyl(.05, .05, .26, 8), ink, { x: -1.42, y: .86, z: 1.0 }); [[-.12, '#f58bb0'], [.06, '#5cc0b2'], [.22, '#ffc145']].forEach(([x, q], i) => { k.add(cyl(.06, .07, .22 + i * .05, 12), q, { x: x + .05, y: .84 + i * .025, z: 1.06 }); });
  board(C, k, '미용실', 2.3, { y: 2.72, z: 1.16 });
  /* 지붕의 커다란 가위와 빗 */ const y = [3.72, 3.78, 3.82][(id + 1) % 3]; k.at(-.15, y, 1.36, 0, 1, q => { [-1, 1].forEach(s => { q.add(rbox(.13, 1.0, .07, .03), '#b9c8d6', { x: s * -.13, y: .32, rz: s * .32, z: s * .03, top: '#ffffff' }); q.add(torus(.17, .055, 8, 22), '#ff6f59', { x: s * .3, y: -.36, z: s * .03 }); rod(q, [s * .2, -.24, s * .03], [s * .02, 0, s * .03], .05, '#ff6f59'); }); q.add(cyl(.055, .055, .2, 12), gold, { rx: PI / 2, y: .02 }); }); rod(k, [-.15, y - 1.0, 1.26], [-.15, y - .1, 1.28], .05, wood);
  k.at(.82, y - .2, 1.36, 0, 1, q => { q.add(rbox(.2, .92, .1, .04), '#ff8fab', { rz: -.25, top: '#ffc0d0' }); for (let i = 0; i < 8; i++) q.add(rbox(.24, .045, .06, .015), '#ff8fab', { x: .2 + (i - 3.5) * .024, y: -.05 + (i - 3.5) * .103, rz: -.25 }); }); rod(k, [.7, 2.9, 1.26], [.72, y - .5, 1.3], .04, wood);
  /* 돌아가는 삼색 기둥 */ const X = 2.12, Z = 1.32; k.add(cyl(.17, .2, .2, 20), gold, { x: X, y: .92, z: Z }); k.add(ball(.17, 14, 10), gold, { x: X, y: 1.98, z: Z }); k.add(cyl(.17, .17, .08, 20), gold, { x: X, y: 1.88, z: Z }); rod(k, [X, .16, Z], [X, .86, Z], .06, ink); k.add(cyl(.2, .24, .08, 18), ink, { x: X, y: .2, z: Z });
  const p = C.part(X, 1.42, Z, q => { q.add(cyl(.125, .125, .88, 20), white, {}); for (let i = 0; i < 6; i++) q.add(torus(.1, .046, 7, 22), i % 2 ? '#e2574c' : '#4f86e8', { y: -.36 + i * .145, rx: PI / 2 + .55, sy: 1.22 }); }, MV.outPaint()); C.tick.push(t => { p.rotation.y = -t * 1.6; });
  doll(C, k, id, { ...base(id, 1), hr: only('hr', id), hc: [2, 4, 5, 10, 7, 4, 3, 6][id - 1] }, -1.75);
};
MV.WEARTONE = TONE; MV.WEARDOLL = base;
/* walls: 부딪히는 네모 [x0, x1, z0, z1](문 앞은 비워 둡니다), hard: 마네킹과 기둥, gate: 문 [x, 문턱의 z] */
for (let id = 1; id <= 8; id++) [['cl', '옷가게', '옷', '#e8703f', clothes], ['hr', '미용실', '빗', '#c0579a', salon]].forEach(([k, n, t, c, make], j) => { const o = MV.WEAR.WEAR[k][only(k, id)]; MV.MORE[id - 1].push({ wear: k, at: AT[id][j], r: 2.9, box: [2.6, 1.9], walls: [[-2.6, 2.6, -1.9, .95]], hard: [[-1.75, 1.42, .5], ...(j ? [[2.12, 1.32, .2]] : [])], gate: [1.2, .95], front: 1.9, n, icon: [t, c], line: `여기서만: ${o.n}`, go: `${n} 들어가기`, say: [n, `점수를 내고 ${k === 'cl' ? '새 옷을 사서 입을' : '머리 모양과 색을 바꿀'} 수 있어요. 이 섬에서만 파는 것은 ‘${o.n}’${MV.josa(o.n, '이에요', '예요')}.`], run: () => MV.game.go((j ? 'm' : 'k') + MV.game.village.town), make: make(id) }); });
/* 새 소식에 쓰는 그림 */
MV.wearShot = () => MV.shot('wear-news', () => { const g = new T.Group(); [[1, 7, 8, 1, -.95, 5], [3, 6, 0, 3, 0, 3], [2, 10, 10, 0, .95, 0]].forEach(([sp, cl, hr, top, x], i) => { const v = new MV.Avatar({ sp, fur: [1, 0, 4][i], top, sym: [0, 3, 1][i], acc: 0, cl, hr, hc: 0 }); v.update(.001, 0, false); v.eyes.scale.y = 1; v.root.position.x = x; v.root.rotation.y = .3; g.add(v.root); }); return g; }, 300, 220, .16);
})();
