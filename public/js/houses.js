/* 여러 가지 모양의 집. 통나무 오두막, 벽돌집, 이층집은 home.js에 있고 나머지는 여기에 있습니다.
 * 가운데가 원점, 문은 +z이고 문 앞면은 z = f 입니다. W·R은 고른 벽 색과 지붕 색, 모두 집 자리(w × d) 안에 들어갑니다. */
(() => {
const MV = window.MV, T = window.THREE, { ball, cone, cyl, caps, torus, rbox } = MV, PI = Math.PI;
const cream = '#fffaf0', wood = '#8a5a3c', dark = '#6d3f27', yel = '#ffc145', ink = '#33424f', leaf = '#4a9d4f', leafT = '#93d665', snow = '#f4faff';
const dome = (a = 32, b = 14) => new T.SphereGeometry(1, a, b, 0, PI * 2, 0, PI / 2);
const lathe = (p, n = 32) => new T.LatheGeometry(p.map(([x, y]) => new T.Vector2(x, y)), n);
const flat = (pts, dep = .12) => new T.ExtrudeGeometry(new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))), { depth: dep, bevelEnabled: false });
/* 둥근 창: 테두리와 유리. ry·rx로 벽의 기울기에 맞춥니다 */
const round = (k, c, x, y, z, r = .4, col = cream, ry = 0, rx = 0) => { k.add(torus(r, .075, 8, 26), col, { x, y, z, ry, rx }); c.pane({ a: r, x, y, z: z + .02, round: 1, ry, rx }); };
/* 둥근 집에 붙는 현관: 몸에서 문까지 이어 주는 작은 상자와 둥근 지붕 */
const porch = (k, c, col, roof, deep = 1) => { k.add(rbox(1.62, 2.3, deep, .1), col, { y: 1.2, z: c.f - deep / 2 }); k.add(cyl(.95, .95, deep + .16, 22), roof, { y: 2.2, z: c.f - deep / 2 + .06, rx: PI / 2, sz: .52, top: c.shade(roof, .18) }); c.door(); };
const candy = (k, x, y, z, h, r = .13, a = '#fff', b = '#e8505b') => { const n = Math.round(h / .22); for (let i = 0; i < n; i++) k.add(cyl(r, r, h / n + .01, 12), i % 2 ? a : b, { x, y: y + (i + .5) * h / n, z }); };

MV.houseKit = { dome, lathe, flat, round, porch };   // houses2.js도 씁니다
MV.SHAPES = {
  /* 캠핑 텐트 */
  3: (k, c) => {
    const { w, d, f, W, R, shade } = c, H = 3.7, half = w / 2, an = Math.atan2(H, half), L = Math.hypot(H, half) + .3; k.add(flat([[-half + .12, 0], [half - .12, 0], [0, H - .1]], d - .3), W, { y: .12, z: -d / 2 + .1, top: shade(W, .25) });
    [0, 1].forEach(s => k.at(0, H + .14, 0, s ? PI / 2 : -PI / 2, 1, k => { for (let i = 0; i < 7; i++) { const q = (i + .5) / 7 * L; k.add(rbox(d + .3, .09, L / 7 + .03, .03), i % 2 ? cream : R, { y: -Math.sin(an) * q, z: Math.cos(an) * q, rx: an }); } }));
    [-d / 2 - .1, f + .1].forEach(z => [1, -1].forEach(s => k.add(cyl(.05, .07, Math.hypot(half + .3, H + .75), 8), wood, { x: s * (half - .3) / 2, y: (H + .75) / 2, z, rz: s * Math.atan2(half + .3, H + .75) }))); k.add(caps(.07, d + .5), wood, { y: H + .22, rx: PI / 2 });
    k.add(flat([[-.98, 0], [.98, 0], [0, 2.75]], .1), '#6b5140', { y: .14, z: f - .2 }); c.pane({ a: 1, x: 0, y: .16, z: f - .08, tri: [.9, 2.45] }); [1, -1].forEach(s => { k.add(flat([[0, 0], [s * .8, 0], [s * .1, 2.2]], .06), R, { x: s * .5, y: .14, z: f - .02 }); k.add(caps(.09, .3), yel, { x: s * .86, y: 1.05, z: f + .06, rz: PI / 2 }); });
    k.add(rbox(1.7, .1, .8, .04), '#e2bd95', { y: .08, z: f + .42 }); const col = ['#ff8fab', '#ffd34f', '#7fd0c4', '#fff']; for (let i = 0; i < 9; i++) { const t = (i + .5) / 9, q = Math.abs(t - .5) * 2, x = (t - .5) * w * .92; k.add(cone(.13, .26, 3), col[i % 4], { x, y: H * (1 - q * .92) - .32 + .1, z: f + .16, rx: PI, sz: .3 }); }
    k.add(cyl(.02, .02, .5, 5), wood, { x: 1.9, y: 1.2, z: f + .3 }); k.add(ball(.17, 12, 9), '#ffe08a', { x: 1.9, y: .9, z: f + .3 }); k.add(cyl(.05, .06, 1.4, 7), wood, { x: 2.05, y: .7, z: f + .3 });
  },
  /* 버섯집 */
  4: (k, c) => {
    const { f, W, R, shade } = c; k.add(lathe([[2.2, 0], [2.14, .5], [1.9, 1.5], [1.86, 2.6]]), W, { y: .12, top: shade(W, .4) }); k.add(cyl(2.9, 1.85, .5, 34), shade(W, .45), { y: 2.65, sz: .92 }); k.add(dome(), R, { y: 2.8, sx: 3.1, sy: 2.35, sz: 2.8, top: shade(R, .16) }); k.add(torus(1, .055, 8, 40), shade(R, -.12), { y: 2.84, rx: PI / 2, sx: 3.06, sy: 2.76, sz: 2.4 });
    [[0, 80, .5], [.9, 45, .44], [2.2, 38, .5], [3.5, 50, .4], [4.6, 34, .5], [5.6, 52, .42], [.3, 18, .34], [1.55, 14, .3], [2.9, 15, .36], [4.1, 12, .3], [5.2, 16, .34]].forEach(([a, e, r]) => { const q = e * PI / 180, x = Math.cos(q) * Math.sin(a), y = Math.sin(q), z = Math.cos(q) * Math.cos(a), n = new T.Vector3(x / 3.1, y / 2.35, z / 2.8).normalize(), E = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), n)); k.add(ball(1, 14, 8), cream, { x: x * 3.1, y: 2.8 + y * 2.35, z: z * 2.8, sx: r, sy: .1, sz: r, rx: E.x, ry: E.y, rz: E.z }); });
    porch(k, c, W, R, .7); [-1, 1].forEach(s => round(k, c, s * 1.32, 1.65, 1.5, .34, cream, s * .72)); k.add(cyl(.22, .26, 1, 12), shade(W, -.15), { x: 1.5, y: 5, z: -.7, rz: -.12 }); k.add(cyl(.3, .3, .14, 12), R, { x: 1.56, y: 5.5, z: -.7, rz: -.12 });
    [[-2.35, 1.5, .5], [2.4, 1.2, .38]].forEach(([x, z, s]) => k.at(x, 0, z, 0, s, k => { k.add(cyl(.26, .34, .9, 12), cream, { y: .45 }); k.add(dome(18, 9), R, { y: .8, sx: .75, sy: .6, sz: .75 }); [0, 2, 4].forEach(a => k.add(ball(.11, 8, 6), cream, { x: Math.sin(a) * .5, y: 1.18, z: Math.cos(a) * .5, sy: .6 })); }));
  },
  /* 주사위집: 마주 보는 눈의 합은 7 (앞 4 - 뒤 3, 왼쪽 5 - 오른쪽 2, 위 6) */
  5: (k, c) => {
    const { f, W, R, shade } = c, S = 4.7, m = S / 2 + .12; k.add(rbox(S, S, S, .6), W, { y: m, top: shade(W, .2) }); const pip = (x, y, z, o) => k.add(cyl(.36, .36, .07, 24), R, { x, y, z, ...o });
    [[-1.45, 3.75], [1.45, 3.75], [-1.5, 1.1], [1.5, 1.1]].forEach(([x, y]) => round(k, c, x, y, f - .02, .42, R)); [[-1.3, -1.3], [0, 0], [1.3, 1.3]].forEach(([x, y]) => pip(x, m + y, -S / 2 - .01, { rx: PI / 2 })); [[-1.3, -1.3], [1.3, -1.3], [0, 0], [-1.3, 1.3], [1.3, 1.3]].forEach(([z, y]) => pip(-S / 2 - .01, m + y, z, { rz: PI / 2 })); [[-1.2, -1.2], [1.2, 1.2]].forEach(([z, y]) => pip(S / 2 + .01, m + y, z, { rz: PI / 2 }));
    [-1.1, 1.1].forEach(x => [-1.4, 0, 1.4].forEach(z => pip(x, S + .13, z))); c.door(); k.add(rbox(1.7, .16, .7, .06), R, { y: 2.42, z: f + .3, rx: .2 });
  },
  /* 고양이집 */
  6: (k, c) => {
    const { f, W, R, shade } = c, at = (x, y) => 2.3 * Math.sqrt(Math.max(0, 1 - (x / 2.8) ** 2 - ((y - 2.2) / 2.3) ** 2)); k.add(ball(1, 34, 24), W, { y: 2.2, sx: 2.8, sy: 2.3, sz: 2.3, top: shade(W, .25) });
    [-1, 1].forEach(s => { k.add(cone(.95, 1.5, 4), R, { x: s * 1.62, y: 4.35, z: 0, rz: -s * .34, ry: 0, sz: .62 }); k.add(cone(.55, .95, 4), '#ffb9c6', { x: s * 1.6, y: 4.22, z: .24, rz: -s * .34, sz: .4 }); round(k, c, s * 1.12, 3.02, at(1.12, 3.02) + .06, .44, R, s * .42, -.2); [0, 1, 2].forEach(i => k.add(caps(.03, 1.05), ink, { x: s * 2.12, y: 2.5 - i * .24, z: 1.62, rz: PI / 2 + s * (.18 - i * .18), ry: s * .75 })); k.add(ball(.42, 14, 10), shade(W, .35), { x: s * 1.55, y: .32, z: f - .1, sy: .72, sz: 1.2 }); [-.16, 0, .16].forEach(q => k.add(caps(.022, .14), ink, { x: s * 1.55 + q, y: .3, z: f + .38 })); });
    [-.42, 0, .42].forEach((x, i) => k.add(rbox(.2, i === 1 ? .95 : .7, .1, .05), shade(R, -.05), { x, y: 4.2 - Math.abs(x) * .3, z: at(x, 4.1) + .06, rx: -.95 })); porch(k, c, shade(W, .1), R, .9); k.add(ball(.2, 14, 9), '#ff8fab', { y: 2.88, z: 2.26, sx: 1.3, sy: .8 });
    for (let i = 0; i < 9; i++) { const a = i / 8 * 3.9; k.add(ball(.24 - i * .004, 10, 8), i % 3 === 1 ? R : W, { x: 2.35 + Math.sin(a) * .55, y: .5 + i * .26, z: -1.7 - Math.cos(a) * .2 }); }
  },
  /* 피라미드집: 여덟 층 */
  7: (k, c) => {
    const { w, d, f, W, R, shade } = c, n = 8, hh = .56; for (let i = 0; i < n; i++) { const s = 1 - i / (n + .35); k.add(rbox(w * s, hh + .02, d * s, .05), i % 2 ? W : shade(W, -.08), { y: .12 + (i + .5) * hh, top: shade(W, .18) }); } k.add(new T.ConeGeometry(1, 1, 4, 1).rotateY(PI / 4).toNonIndexed(), R, { y: .12 + n * hh - .2, sx: .82, sy: 1.1, sz: .7 }); k.add(ball(.16, 12, 9), yel, { y: .12 + n * hh + .42 });
    k.add(rbox(2.3, 2.5, 1.5, .08), shade(W, .12), { y: 1.35, z: f - .75 }); k.add(rbox(2.6, .24, 1.7, .06), R, { y: 2.68, z: f - .7 }); [-.96, .96].forEach(x => { k.add(cyl(.15, .17, 2.3, 12), cream, { x, y: 1.25, z: f + .04 }); k.add(rbox(.42, .16, .42, .04), yel, { x, y: 2.46, z: f + .04 }); }); c.door();
    [-1, 1].forEach(s => { k.add(flat([[-.48, 0], [.48, 0], [0, .8]], .1), cream, { x: s * 2, y: 1.28, z: 1.88 }); c.pane({ x: s * 2, y: 1.36, z: 2, tri: [.34, .54] }); }); [-1, 1].forEach(s => { k.add(cyl(.09, .12, .7, 8), '#4a9d4f', { x: s * 2.75, y: .4, z: f - .1 }); k.add(ball(.2, 10, 8), '#4a9d4f', { x: s * 2.75, y: .8, z: f - .1, top: leafT }); k.add(ball(.07, 8, 6), '#ff8fab', { x: s * 2.75, y: 1.02, z: f - .1 }); });
  },
  /* 나무집: 줄기 안이 1층, 나뭇가지 위 오두막이 2층 */
  8: (k, c) => {
    const { f, W, R, shade } = c; k.add(lathe([[2.35, 0], [1.95, .5], [1.7, 1.6], [1.6, 3.2], [1.85, 4.1]]), '#a06c48', { y: .1, top: '#c08a5e' }); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + .45; k.add(caps(.2, 1.1), '#96633f', { x: Math.sin(a) * 2, y: .22, z: Math.cos(a) * 1.8, rx: PI / 2 - .25, ry: a, rz: 0 }); }
    [[-1.9, 4.6, -.9, 1.5], [1.95, 4.5, -.8, 1.5], [0, 5.2, -1.5, 1.9], [-2.1, 5.9, -.6, 1.25], [2.15, 5.8, -.6, 1.25], [0, 7.4, -1, 1.55], [-1.3, 7, -.9, 1.3], [1.3, 7, -.9, 1.3]].forEach(([x, y, z, r], i) => k.add(ball(1, 16, 12), i % 2 ? leaf : '#55aa50', { x, y, z, sx: r, sy: r * .84, sz: r * .9, top: leafT }));
    k.add(rbox(5, .2, 3.6, .08), '#c08a5e', { y: 4.2, z: .1 }); k.add(rbox(3.2, 1.9, 2.4, .08), W, { y: 5.2, z: 0, top: shade(W, .15) }); k.at(0, 0, 0, 0, 1, k => c.gable(k, 3.2, 2.4, 6.1, 1.2, R, .35)); k.add(c.tri(2.4, 1.2, 3.1), shade(W, .15), { x: -1.55, y: 6.1, ry: PI / 2 });
    [-.85, .85].forEach(x => { k.add(rbox(.9, .95, .1, .05), cream, { x, y: 5.3, z: 1.22 }); c.pane({ a: .68, b: .74, x, y: 5.3, z: 1.29 }); k.add(rbox(.06, .74, .08, .02), cream, { x, y: 5.3, z: 1.28 }); });
    for (let i = 0; i < 9; i++) k.add(cyl(.04, .04, .6, 6), cream, { x: -2.35 + i * .5875, y: 4.6, z: 1.8 }); k.add(caps(.05, 4.7), cream, { y: 4.9, z: 1.8, rz: PI / 2 });
    [-.24, .24].forEach(x => k.add(cyl(.05, .05, 4.1, 7), wood, { x: 1.95 + x, y: 2.15, z: 1.95, rx: -.04 })); for (let i = 0; i < 9; i++) k.add(cyl(.035, .035, .5, 6), yel, { x: 1.95, y: .4 + i * .44, z: 1.98, rz: PI / 2 });
    porch(k, c, '#b67c52', R, .9); round(k, c, 0, 3.1, 1.66, .3, cream); k.add(cyl(.02, .02, 2.4, 5), cream, { x: -2.05, y: 3, z: 1.3 }); k.add(cyl(.02, .02, 2.4, 5), cream, { x: -1.5, y: 3, z: 1.3 }); k.add(rbox(.8, .1, .34, .04), R, { x: -1.78, y: 1.8, z: 1.3 });
  },
  /* 로켓집 */
  9: (k, c) => {
    const { f, W, R, shade } = c; k.add(cyl(1.15, 1.5, .7, 26), ink, { y: .45 }); k.add(lathe([[1.35, .7], [1.75, 1.5], [1.92, 2.8], [1.82, 4.2], [1.4, 5.6]]), W, { top: shade(W, .3) }); k.add(lathe([[1.42, 5.5], [1.12, 6.3], [.62, 7.2], [.16, 7.9], [0, 8]]), R, { top: shade(R, .25) }); k.add(ball(.14, 10, 8), yel, { y: 8.1 }); [[1.42, 5.55], [1.9, 3.35]].forEach(([r, y]) => k.add(torus(r, .09, 8, 36), R, { y, rx: PI / 2 }));
    [PI / 4, 3 * PI / 4, 5 * PI / 4, 7 * PI / 4].forEach(a => k.at(0, 0, 0, a, 1, k => k.add(flat([[1.3, 2.6], [2.55, 1.1], [2.7, .05], [2.1, .25], [1.3, 1.1]], .2), R, { z: -.1, top: shade(R, .15) }))); [[-1, 1], [1, 1]].forEach(([s]) => round(k, c, s * .62, 4.55, 1.62, .34, R, s * .36)); round(k, c, 0, 3.42 + .3, 1.88, .3, yel);
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.add(ball(.05, 6, 5), shade(W, -.3), { x: Math.sin(a) * 1.93, y: 2.7, z: Math.cos(a) * 1.93 }); } porch(k, c, W, R, .8); [-1, 1].forEach(s => { k.add(cyl(.2, .26, 1.5, 12), shade(W, -.12), { x: s * 1.95, y: 1.5, z: -.2 }); k.add(cone(.2, .5, 12), R, { x: s * 1.95, y: 2.5, z: -.2 }); });
  },
  /* 성 */
  10: (k, c) => {
    const { f, W, R, shade } = c, D = shade(W, -.07), top = (x0, x1, z, y, n, turn) => { for (let i = 0; i < n; i++) { const q = x0 + (x1 - x0) * i / (n - 1); k.add(rbox(.36, .42, .32, .05), W, turn ? { x: z, y, z: q } : { x: q, y, z }); } };
    k.add(rbox(4.6, 3.5, 3.7, .08), W, { y: 1.85, z: -.1, top: shade(W, .15) }); top(-1.5, 1.5, 1.62, 3.78, 5); top(-1.3, 1.1, 2.15, 3.78, 4, 1); top(-1.3, 1.1, -2.15, 3.78, 4, 1); k.add(rbox(2.7, 2.6, 2.2, .08), D, { y: 4.7, z: -.6, top: W }); [-1.15, -.4, .4, 1.15].forEach(x => k.add(rbox(.34, .36, .3, .05), W, { x, y: 6.15, z: .36 }));
    k.add(new T.ConeGeometry(1, 1.7, 4, 1).rotateY(PI / 4).toNonIndexed(), R, { y: 6.9, z: -.6, sx: 1.7, sz: 1.35 }); const flag = (x, y, z, col) => { k.add(cyl(.03, .03, .9, 6), wood, { x, y: y + .4, z }); k.add(flat([[0, 0], [.62, .2], [0, .42]], .04), col, { x, y: y + .4, z }); }; flag(0, 7.7, -.6, yel);
    [[-2.35, 1.35, 4.5], [2.35, 1.35, 4.5], [-2.35, -1.6, 5.4], [2.35, -1.6, 5.4]].forEach(([x, z, h], i) => { k.add(cyl(.74, .82, h, 22), D, { x, y: h / 2 + .1, z, top: shade(W, .2) }); k.add(cyl(.9, .74, .34, 22), W, { x, y: h + .2, z }); k.add(cone(1, 1.6, 22), R, { x, y: h + 1.15, z, top: shade(R, .25) }); flag(x, h + 1.85, z, i % 2 ? '#ff8fab' : '#7fd0c4'); if (z > 0) { round(k, c, x, 3.2, z + .78, .26, cream); round(k, c, x, 1.7, z + .8, .24, cream); } });
    [-1.35, 1.35].forEach(x => { k.add(rbox(.62, 1.15, .1, .05), cream, { x, y: 1.75, z: 1.76 }); c.pane({ a: .44, b: .95, x, y: 1.75, z: 1.83 }); }); [-.65, .65].forEach(x => { k.add(rbox(.6, 1, .1, .05), cream, { x, y: 5, z: .5 }); c.pane({ a: .42, b: .8, x, y: 5, z: .57 }); }); round(k, c, 0, 3.02, 1.8, .28, yel);
    k.add(rbox(1.9, 2.5, .8, .08), D, { y: 1.3, z: f - .4 }); k.add(cyl(1, 1, .84, 24), R, { y: 2.45, z: f - .4, rx: PI / 2, sz: .5 }); c.door();
  },
  /* 눈사람집 */
  11: (k, c) => {
    const { f, W, R, shade } = c, face = (x, y) => 1.72 * Math.sqrt(Math.max(0, 1 - (x / 1.8) ** 2 - ((y - 4.95) / 1.65) ** 2)); k.add(ball(1, 34, 24), '#e9f3fb', { y: 2.05, sx: 2.7, sy: 2.2, sz: 2.2, top: '#ffffff' }); k.add(ball(1, 30, 22), '#e9f3fb', { y: 4.95, sx: 1.8, sy: 1.65, sz: 1.72, top: '#ffffff' });
    [-1, 1].forEach(s => round(k, c, s * .62, 5.3, face(.62, 5.3) + .04, .3, ink, s * .4, -.18)); k.add(cone(.2, 1.15, 14), '#ff9340', { y: 4.92, z: 2.2, rx: PI / 2, top: '#ffb56b' }); [-.62, -.32, 0, .32, .62].forEach(x => k.add(ball(.085, 8, 6), ink, { x, y: 4.24 + x * x * .55, z: face(x, 4.24 + x * x * .55) + .02 })); [-1.05, 1.05].forEach(x => k.add(ball(.24, 12, 8), '#ffb9c6', { x, y: 4.72, z: face(1.05, 4.72) - .02, sz: .4 }));
    k.add(torus(1.42, .3, 12, 40), R, { y: 3.72, rx: PI / 2, sy: .98, sz: .85, top: shade(R, .2) }); k.add(rbox(.62, 1.35, .26, .1), R, { x: 1.05, y: 3.1, z: 1.75, rz: .12, rx: -.12 }); [-.18, 0, .18].forEach(q => k.add(rbox(.12, .3, .1, .03), W, { x: 1.13 + q, y: 2.36, z: 1.86 })); [.18, -.18].forEach(q => k.add(rbox(.64, .13, .28, .04), W, { x: 1.06, y: 3.1 + q, z: 1.755, rz: .12, rx: -.12 }));
    k.add(cyl(1.5, 1.5, .16, 30), ink, { y: 6.32 }); k.add(cyl(1, 1.05, 1.35, 28), ink, { y: 7.02, top: '#51636f' }); k.add(cyl(1.08, 1.09, .32, 28), R, { y: 6.55 }); k.add(ball(.2, 12, 8), yel, { x: .5, y: 6.56, z: .98 });
    [-1, 1].forEach(s => { k.add(cyl(.07, .1, 1.6, 8), wood, { x: s * 2.75, y: 3.15, z: .2, rz: -s * .95 }); k.add(cyl(.045, .06, .5, 6), wood, { x: s * 3.12, y: 3.72, z: .2, rz: -s * .2 }); k.add(cyl(.045, .06, .45, 6), wood, { x: s * 3.35, y: 3.4, z: .2, rz: -s * 1.5 }); }); round(k, c, 0, 3.02, 2.06, .24, ink, 0, -.35);
    k.add(rbox(1.7, 2.3, 1, .1), snow, { y: 1.2, z: f - .5 }); for (let i = 0; i < 7; i++) { const a = (i + .5) / 7 * PI; k.add(rbox(.5, .36, 1.1, .1), i % 2 ? '#d9eaf6' : '#ffffff', { x: Math.cos(a) * 1.02, y: 1.55 + Math.sin(a) * 1.0, z: f - .48, rz: a + PI / 2 }); } [.35, .72, 1.08].forEach(y => [-1, 1].forEach(s => k.add(rbox(.34, .34, 1.1, .1), y === .72 ? '#d9eaf6' : '#ffffff', { x: s * 1.02, y, z: f - .48 }))); c.door();
    [[-2.5, 1.7, .42], [2.45, 1.6, .5], [2.95, 1.1, .3]].forEach(([x, z, r]) => k.add(ball(r, 14, 10), '#eaf4fc', { x, y: r * .6, z, top: '#fff' }));
  },
  /* 과자집 */
  12: (k, c) => {
    const { w, d, f, W, R, shade } = c, ging = '#c98a4f'; k.add(rbox(w, 2.9, d, .12), ging, { y: 1.55, top: '#dba466' }); k.add(c.tri(d, 1.9, w - .1), ging, { x: -w / 2 + .05, y: 2.95, ry: PI / 2 }); c.gable(k, w, d, 2.95, 1.9, R, .42); const col = ['#ff8fab', '#ffd34f', '#7fd0c4', '#fff', '#9a7ae0', '#ff9340'];
    const an = Math.atan2(1.9, d / 2 + .42), L = Math.hypot(1.9, d / 2 + .42); for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const q = (r + .75) / 3.4 * L; k.add(ball(.17, 10, 7), col[(i * 2 + r) % 6], { x: (i - 3 + (r % 2) * .5) * .82, y: 4.85 - Math.sin(an) * q + .14, z: Math.cos(an) * q + .05, sy: .8 }); }
    for (let i = 0; i < 17; i++) { const x = (i - 8) * (w + .7) / 17; k.add(ball(.2, 10, 7), '#fff', { x, y: 2.95 - (i % 3 === 1 ? .16 : 0), z: f + .42, sy: i % 3 === 1 ? 1.5 : 1 }); } [[-1, f + .02], [1, f + .02]].forEach(([s, z]) => candy(k, s * (w / 2 - .12), .1, z, 2.8, .16)); [-1, 1].forEach(s => candy(k, s * .92, .1, f + .16, 2.3, .11));
    c.win(-1.72, 1.6, .85, .85, 1); c.win(1.72, 1.6, .85, .85, 1); [-1.72, 1.72].forEach(x => { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.add(ball(.08, 7, 5), '#fff', { x: x + Math.cos(a) * .66, y: 1.6 + Math.sin(a) * .66, z: f + .1 }); } }); c.door(); k.add(torus(.72, .12, 10, 24, PI), '#fff', { y: 2.12, z: f + .12 }); k.add(ball(.2, 12, 9), '#e8505b', { y: 2.92, z: f + .16 });
    k.add(cyl(.1, .1, 1, 10), '#fff', { x: 1.5, y: 4.9, z: -.8 }); candy(k, 1.5, 4.2, -.8, 1.3, .3); k.add(ball(.36, 12, 8), '#fff', { x: 1.5, y: 5.55, z: -.8, sy: .5 }); [[-2.55, '#7fd0c4'], [-2.1, '#ff8fab'], [2.55, '#ffd34f'], [2.1, '#9a7ae0']].forEach(([x, q], i) => k.add(dome(16, 8), q, { x, y: .12, z: f + .35, sx: .24, sy: .34, sz: .24, top: '#ffffff' }));
  },
  /* 딸기 케이크집 */
  13: (k, c) => {
    const { f, W, R, shade } = c, drip = (r, y, n, col, sz) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2, h = [.42, .26, .52, .32][i % 4]; k.add(ball(1, 8, 8), col, { x: Math.sin(a) * r, y: y - h / 2, z: Math.cos(a) * r * sz, sx: .2, sy: h, sz: .2 }); } };
    const berry = (x, y, z, s = 1) => { k.add(ball(1, 11, 8), '#e8404f', { x, y, z, sx: .27 * s, sy: .32 * s, sz: .27 * s, top: '#ff6b70' }); for (let i = 0; i < 5; i++) { const a = i * PI * .4; k.add(ball(1, 6, 4), leaf, { x: x + Math.sin(a) * .13 * s, y: y + .3 * s, z: z + Math.cos(a) * .13 * s, sx: .12 * s, sy: .035 * s, sz: .12 * s }); } };
    k.add(cyl(2.7, 2.8, .22, 40), '#fff', { y: .2, sz: .84 }); k.add(cyl(2.55, 2.55, 2.7, 40), W, { y: 1.55, sz: .84, top: shade(W, .25) }); k.add(cyl(2.57, 2.57, .22, 40), R, { y: 1.45, sz: .84 }); k.add(cyl(2.62, 2.58, .34, 40), '#fff', { y: 2.98, sz: .84 }); drip(2.5, 2.95, 26, '#fff', .84); k.add(cyl(1.72, 1.72, 1.9, 34), shade(W, .3), { y: 4.05, sz: .9, top: '#fff' }); k.add(cyl(1.78, 1.74, .3, 34), shade(R, .55), { y: 5.06, sz: .9 }); drip(1.68, 5.05, 18, shade(R, .55), .9);
    for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * PI * 2; if (i % 2) berry(Math.sin(a) * 2.15, 3.4, Math.cos(a) * 2.15 * .84); else { k.add(ball(.25, 12, 8), '#fff', { x: Math.sin(a) * 2.15, y: 3.28, z: Math.cos(a) * 1.8, sy: .8 }); k.add(ball(.13, 10, 7), '#fff', { x: Math.sin(a) * 2.15, y: 3.52, z: Math.cos(a) * 1.8 }); } } berry(0, 6.15, 0, 3.1); [[-1, .2], [1, .2], [0, -1.05]].forEach(([x, z], i) => { candy(k, x, 5.2, z, .95, .08, '#fff', ['#7fd0c4', '#ffd34f', '#9a7ae0'][i]); k.add(ball(.11, 8, 7), '#ffb52e', { x, y: 6.32, z, sy: 1.6 }); });
    porch(k, c, '#fff', R, .7); [-1, 1].forEach(s => { round(k, c, s * 1.55, 1.95, 1.78, .36, '#fff', s * .6); round(k, c, s * .7, 4.1, 1.46, .3, R, s * .4); });
  },
  /* 수박집: 반으로 자른 면이 앞 */
  14: (k, c) => {
    const { f, W, R, shade } = c, n = 14, back = (a, col) => k.add(new T.SphereGeometry(1, 3, 22, PI + a * PI / n, PI / n + .004, 0, PI), col, { y: 1.75, z: f - .35, sx: 2.85, sy: 2.6, sz: 4.1 }); for (let i = 0; i < n; i++) back(i, i % 2 ? '#2f7d46' : '#7cc46a');
    const disc = (r, z, col, top) => k.add(cyl(1, 1, .1, 48), col, { y: 1.75, z, rx: PI / 2, sx: r * 2.85 / 2.6, sz: r, top }); disc(2.62, f - .33, '#2f7d46'); disc(2.46, f - .28, '#eaf6d2'); disc(2.24, f - .23, '#f0505c', '#ff7a7e');
    [[-1.5, 1.2], [1.5, 1.2], [-1.75, 2.1], [1.75, 2.1], [-.75, 3.35], [.75, 3.35], [0, 3.62], [-1.25, 3.0], [1.25, 3.0], [-1.15, .7], [1.2, .7]].forEach(([x, y]) => k.add(ball(1, 9, 7), '#3b2a2a', { x, y, z: f - .16, sx: .07, sy: .13, sz: .05, rz: Math.atan2(x, y - 1.2) * -.7 })); c.door(); [-1, 1].forEach(s => round(k, c, s * 1.18, 2.15, f - .12, .34, W)); round(k, c, 0, 2.9, f - .12, .3, W);
    k.add(caps(.1, .4), leaf, { y: 4.42, z: 1.3, rx: .3 }); k.add(torus(.26, .05, 7, 22, 4.6), leaf, { x: .32, y: 4.6, z: 1.3, ry: .6 }); k.add(ball(1, 10, 7), leaf, { x: -.42, y: 4.42, z: 1.2, sx: .5, sy: .08, sz: .3, rz: .3, top: leafT }); k.add(rbox(1.9, .12, .9, .05), R, { y: 2.42, z: f + .28, rx: .24 }); for (let i = 0; i < 6; i++) k.add(ball(.13, 9, 7), i % 2 ? '#fff' : R, { x: (i - 2.5) * .34, y: 2.24, z: f + .72, sy: 1.1 });
  },
  /* 호박집 */
  15: (k, c) => {
    const { f, W, R, shade } = c, n = 12; for (let i = 0; i < n; i++) { const a = i / n * PI * 2; k.add(ball(1, 16, 18), i % 2 ? '#f08a2c' : '#e87a1e', { x: Math.sin(a) * 1.55, y: 2.05, z: Math.cos(a) * 1.3, ry: a, sx: .8, sy: 2.05, sz: 1.05, top: '#ffb055' }); }
    k.add(cyl(.22, .42, .9, 9), '#6f8f3c', { y: 4.25, rz: .16, top: '#9fbf5a' }); k.add(cyl(.2, .24, .5, 9), '#6f8f3c', { x: -.2, y: 4.8, rz: .7 }); [[.8, .3, .5], [-.75, -.2, -.6]].forEach(([x, z, r]) => k.add(ball(1, 10, 7), leaf, { x, y: 4.08, z, sx: .6, sy: .1, sz: .42, rz: -r * .5, ry: r, top: leafT })); [0, 1].forEach(i => k.add(torus(.26, .045, 7, 20, 4.9), leaf, { x: i ? -1 : 1.15, y: 4.05, z: .55, ry: i ? .8 : -.5 }));
    [-1, 1].forEach(s => { k.add(flat([[-.52, 0], [.52, 0], [0, .78]], .16), '#7a3d12', { x: s * 1.02, y: 2.6, z: 2.02, ry: s * .34, rx: -.12 }); c.pane({ x: s * 1.06, y: 2.67, z: 2.2, tri: [.4, .58], ry: s * .34, rx: -.12 }); }); porch(k, c, '#f6a24a', R, .8);
    [-1, 1].forEach(s => { k.add(ball(1, 12, 9), '#f0862a', { x: s * 2.35, y: .3, z: f - .1, sx: .4, sy: .32, sz: .4, top: '#ffb055' }); k.add(cyl(.05, .07, .2, 6), '#6f8f3c', { x: s * 2.35, y: .66, z: f - .1 }); });
  },
};
})();
