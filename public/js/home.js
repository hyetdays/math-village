/* 공터에 지은 집: 겉모습과 집 안 */
(() => {
const MV = window.MV, T = window.THREE, { Kit, ball, cone, cyl, caps, torus, rbox, clamp, lerp } = MV, PI = Math.PI;
const shade = (c, k) => '#' + new T.Color(c).lerp(new T.Color(k > 0 ? '#ffffff' : '#2b2233'), Math.abs(k)).getHexString();
const cream = '#fffaf0', wood = '#7c4b33', yel = '#ffc145';

/* ---------- 겉모습 ---------- 가운데가 원점, 문은 +z */
const gable = (k, w, d, y, rise, c, over = .45) => {   // 용마루가 x 방향인 지붕
  const half = d / 2 + over, an = Math.atan2(rise, half), L = Math.hypot(rise, half) + .1, n = 5;
  [0, PI].forEach(ry => k.at(0, y + rise, 0, ry, 1, k => { for (let i = 0; i < n; i++) { const s = (i + .5) / n * L; k.add(rbox(w + over * 2, .16, L / n + .12, .06), i % 2 ? c : shade(c, .1), { y: -Math.sin(an) * s + .03, z: Math.cos(an) * s, rx: an + .05 }); } }));
  k.add(caps(.13, w + over * 2 - .2), shade(c, -.2), { y: y + rise + .07, rz: PI / 2 });
};
const tri = (w, h, dep) => new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]), { depth: dep, bevelEnabled: false });
const buildOut = h => {
  const M = MV.HOMES[h.k], { w, d } = M, W = MV.WALLS[h.wl], R = MV.ROOFS[h.rf], k = new Kit(), g = new T.Group(), f = d / 2, panes = [], lives = [], mat = MV.outdoor(MV.paint().clone(), '', 0, 1), gm = new T.MeshBasicMaterial({ color: '#bfe6f2' }), pm = new T.MeshBasicMaterial({ color: '#f5ebd3' }), mats = [mat, gm]; let rear = 0; const shape = MV.SHAPES?.[h.k];
  const door = (y = 0) => { k.add(rbox(1.36, 2.12, .18, .08), cream, { y: y + 1.12, z: f }); k.add(rbox(1.08, 1.9, .2, .06), R, { y: y + 1.03, z: f + .03 }); k.add(torus(.2, .03, 8, 20), yel, { y: y + 1.5, z: f + .14 }); panes.push([.17, 0, y + 1.5, f + .142, 1]); k.add(ball(.055, 8, 6), yel, { x: .38, y: y + .98, z: f + .17 }); k.add(rbox(1.6, .14, .8, .05), '#e2bd95', { y: .09, z: f + .45 }); };
  const win = (x, y, ww = 1, hh = 1) => { k.add(rbox(ww + .24, hh + .24, .14, .05), cream, { x, y, z: f }); panes.push([ww, x, y, f + .08, 0, hh, rear]); k.add(rbox(.07, hh, .1, .02), cream, { x, y, z: f + .06 }); k.add(rbox(ww, .07, .1, .02), cream, { x, y, z: f + .06 }); k.add(rbox(ww + .3, .16, .34, .05), wood, { x, y: y - hh / 2 - .18, z: f + .16 }); for (let i = 0; i < 4; i++) { const q = x + (i - 1.5) * ww / 4; k.add(ball(.11, 7, 5), '#4fa84d', { x: q, y: y - hh / 2 - .06, z: f + .2, top: '#86cf62' }); k.add(ball(.055, 6, 5), ['#ff8fab', '#ffd34f', '#fff', '#ff8fab'][i], { x: q, y: y - hh / 2 + .05, z: f + .24 }); } };
  /* 비치는 재질의 원래 진하기는 userData.see에 적어 둡니다. 집이 흐려질 때(village.js) 곱합니다 */
  const see = (Mat, color, o) => { const m = new Mat({ color, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide }); m.userData.see = o; mats.push(m); return m; }, put = (geo, m, x, y, z) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); g.add(q); return q; }, panesOf = new Map();
  const more = {
    part: (make, x = 0, y = 0, z = 0) => { const q = new Kit(); make(q); const m = q.mesh(mat); m.position.set(x, y, z); g.add(m); return m; }, live: fn => lives.push(fn), lit: (geo, x, y, z) => put(geo, gm, x, y, z), paper: (geo, x, y, z) => { if (!mats.includes(pm)) mats.push(pm); return put(geo, pm, x, y, z); },
    glass: (geo, x, y, z, col = '#cdeef6', o = .3) => { const key = col + o; if (!panesOf.has(key)) panesOf.set(key, see(T.MeshLambertMaterial, col, o)); return put(geo, panesOf.get(key), x, y, z); }, glow: (geo, col, x, y, z) => put(geo, Object.assign(see(T.MeshBasicMaterial, col, .2), { blending: T.AdditiveBlending, toneMapped: false, fog: false }), x, y, z),
  };
  if (shape) shape(k, { ...more, w, d, f, W, R, shade, tri, door, pane: p => panes.push(p), win: (...a) => win(...a), gable }); else k.add(rbox(w + .3, .24, d + .3, .08), '#c9ab8a', { y: .1 });
  if (shape) {} else if (h.k === 0) {
    k.add(new T.BoxGeometry(w - .2, 2.5, d - .2), shade(W, -.12), { y: 1.4 });
    for (let i = 0; i < 6; i++) { const y = .42 + i * .42, c = i % 2 ? W : shade(W, -.07); [-1, 1].forEach(s => { k.add(cyl(.22, .22, w + .5, 10), c, { y, z: s * (f - .12), rz: PI / 2 }); k.add(cyl(.22, .22, d + .5, 10), c, { x: s * (w / 2 - .12), y, rx: PI / 2 }); }); }
    k.add(tri(d, 1.75, w - .1), shade(W, .1), { x: -w / 2 + .05, y: 2.72, ry: PI / 2 }); gable(k, w, d, 2.7, 1.75, R); door(); win(-1.55, 1.5, .8, .85); win(1.55, 1.5, .8, .85);
    k.add(rbox(.62, 1.7, .62, .06), '#b9a38f', { x: 1.5, y: 4.1, z: -.9 }); k.add(rbox(.76, .16, .76, .05), '#8f7a68', { x: 1.5, y: 4.98, z: -.9 });
  } else if (h.k === 1) {
    k.add(rbox(w, 3.1, d, .1), W, { y: 1.7, top: shade(W, .2) }); const r = MV.seeded(7); for (let i = 0; i < 26; i++) k.add(rbox(.44, .17, .05, .03), shade(W, i % 2 ? -.12 : .3), { x: (r() - .5) * (w - .7), y: .5 + Math.floor(r() * 9) * .3, z: f + .005 });
    const hip = new T.ConeGeometry(1, 2.1, 4, 1).rotateY(PI / 4).toNonIndexed(); hip.computeVertexNormals(); k.add(hip, R, { y: 4.28, sx: (w / 2 + .5) * Math.SQRT2, sz: (d / 2 + .5) * Math.SQRT2, top: shade(R, .22) }); k.add(rbox(w + 1, .2, d + 1, .08), shade(R, -.16), { y: 3.26 }); k.add(ball(.2, 12, 9), yel, { y: 5.42 });
    door(); [-1, 1].forEach(s => { win(s * 1.9, 1.75, 1.1, 1.15); [-1, 1].forEach(q => k.add(rbox(.3, 1.3, .1, .04), R, { x: s * 1.9 + q * .82, y: 1.75, z: f + .04 })); });
    k.add(rbox(1.9, .14, 1, .05), R, { y: 2.6, z: f + .4, rx: .22 }); [-.8, .8].forEach(x => k.add(cyl(.06, .06, 2.4, 8), cream, { x, y: 1.3, z: f + .78 }));
    k.add(rbox(.6, 1.5, .6, .05), shade(W, -.2), { x: 1.7, y: 4.4, z: -.8 }); k.add(rbox(.74, .16, .74, .05), cream, { x: 1.7, y: 5.18, z: -.8 });
  } else {
    k.add(rbox(w, 2.8, d, .1), W, { y: 1.55, top: shade(W, .15) }); k.add(rbox(w + .3, .2, d + .3, .07), cream, { y: 2.98 }); k.add(rbox(w - .5, 2.4, d - .4, .1), shade(W, .22), { y: 4.2, z: -.1 }); k.add(tri(w - .5, 1.9, d - .5), shade(W, .3), { y: 5.36, z: -(d - .5) / 2 - .08 });
    const an = Math.atan2(1.9, (w - .5) / 2 + .4), L = Math.hypot(1.9, (w - .5) / 2 + .4) + .1; [0, 1].forEach(s => k.at(0, 7.3, -.1, s ? PI / 2 : -PI / 2, 1, k => { for (let i = 0; i < 6; i++) { const q = (i + .5) / 6 * L; k.add(rbox(d + .5, .17, L / 6 + .12, .06), i % 2 ? R : shade(R, .1), { y: -Math.sin(an) * q, z: Math.cos(an) * q, rx: an + .05 }); } })); k.add(caps(.14, d + .3), shade(R, -.2), { y: 7.36, z: -.1, rx: PI / 2 });
    door(); win(-1.95, 1.65, 1.2, 1.15); win(1.95, 1.65, 1.2, 1.15); const F = f - .3; [-1.45, 1.45].forEach(x => { k.add(rbox(1.2, 1.2, .14, .05), cream, { x, y: 4.35, z: F }); panes.push([.96, x, 4.35, F + .08, 0, .96]); k.add(rbox(.07, .96, .1, .02), cream, { x, y: 4.35, z: F + .06 }); }); k.add(rbox(.95, 1.7, .14, .05), cream, { y: 4.05, z: F }); panes.push([.7, 0, 4.1, F + .08, 0, 1.42]); panes.push([.42, 0, 6.05, F + .09, 1]); k.add(torus(.42, .06, 8, 24), cream, { y: 6.05, z: F + .08 });
    k.add(rbox(2.3, .14, .95, .04), cream, { y: 3.12, z: f + .35 }); for (let i = 0; i < 8; i++) k.add(cyl(.035, .035, .6, 6), cream, { x: -1.05 + i * .3, y: 3.45, z: f + .78 }); k.add(caps(.05, 2.2), cream, { y: 3.76, z: f + .78, rz: PI / 2 }); [-1.1, 1.1].forEach(x => k.add(caps(.05, .8), cream, { x, y: 3.76, z: f + .38, rx: PI / 2 }));
  }
  if (!shape) { rear = 1; k.at(0, 0, 0, PI, 1, () => { const q = h.k ? 1.6 : 1.3; win(-q, 1.6, h.k ? 1.1 : .8, 1); win(q, 1.6, h.k ? 1.1 : .8, 1); }); rear = 0; }
  const body = k.mesh(mat); g.add(body);
  panes.forEach(p => { if (Array.isArray(p)) return; const m = new T.Mesh(p.round ? new T.CircleGeometry(p.a, 24) : p.tri ? new T.ShapeGeometry(new T.Shape([new T.Vector2(-p.tri[0], 0), new T.Vector2(p.tri[0], 0), new T.Vector2(0, p.tri[1])])) : new T.PlaneGeometry(p.a, p.b), gm); m.rotation.set(p.rx || 0, p.ry || 0, 0); m.position.set(p.x, p.y, p.z); g.add(m); });
  panes.filter(Array.isArray).forEach(([a, x, y, z, round, b, back]) => { const m = new T.Mesh(round ? new T.CircleGeometry(a, 24) : new T.PlaneGeometry(a, b), gm); m.position.set(back ? -x : x, y, back ? -z : z); if (back) m.rotation.y = PI; g.add(m); });
  g.userData.mats = mats; g.userData.glass = gm; g.userData.paper = pm; if (lives.length) { g.userData.live = (t, n) => lives.forEach(q => q(t, n)); g.userData.live(8, 0); } return g;
};
MV.buildOut = buildOut;
MV.homeBox = (p, h) => { const { w, d, step } = MV.HOMES[h.k], z = p.z - .8; return { x: p.x, z, w, d, front: z + d / 2, step }; };
/* 초호화 저택의 색: 몰딩, 쇠붙이, 계단, 바깥 벽 */
const LX = {
  1: { trim: '#fffdf6', metal: '#e8b13a', metalT: '#ffe9a6', step: ['#f6fbf8', '#e3f1ea'], tread: '#8fd0be', out: '#dceee7' }, 2: { trim: '#6a4a3a', metal: '#d9a03a', metalT: '#ffdf94', step: ['#9a6d50', '#8a5f45'], tread: '#5a3d30', out: '#7a5644' },
  3: { trim: '#fffdf6', metal: '#f2b632', metalT: '#ffe7a0', step: ['#ffffff', '#f4ecdf'], tread: '#fff4dc', out: '#f1e4c8' },
  4: { trim: '#7c4b33', metal: '#a9714b', metalT: '#d9a87c', step: ['#a9714b', '#9a6444'], tread: '#c98f5f', out: '#7c4b33' }, 5: { trim: '#a8382c', metal: '#f2b632', metalT: '#ffe7a0', step: ['#e6e0d3', '#d8d2c5'], tread: '#f4efe4', out: '#8f2f25' },
};
/* 초호화 저택의 마당: 쇠 울타리와 문기둥, 저택마다 다른 앞뜰 */
const grandYard = (p, h, lux) => {
  const { metal: E, metalT } = LX[lux], bar = lux === 2 ? '#41505a' : E, k = new Kit(), x0 = p.x - p.w / 2 + .1, x1 = p.x + p.w / 2 - .1, z0 = p.z - p.d / 2 + .1, z1 = p.z + p.d / 2 - .05, solids = [], f = MV.homeBox(p, h).front, R = MV.ROOFS[h.rf], white = '#fffdf6', leaf = '#4a9d4f', leafT = '#93d665', C = ['#ff8fab', '#ffd34f', '#fff', '#b795ef'], lives = [];
  const run = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(l / .3)), ry = -Math.atan2(bz - az, bx - ax), o = { x: (ax + bx) / 2, z: (az + bz) / 2, ry }; k.add(rbox(l, .16, .18, .04), white, { ...o, y: .08 }); [.28, .7].forEach(y => k.add(rbox(l, .05, .05, .02), bar, { ...o, y })); for (let i = 1; i < n; i++) { const t = i / n, q = { x: lerp(ax, bx, t), z: lerp(az, bz, t) }; k.add(cyl(.022, .022, .72, 5), bar, { ...q, y: .5 }); k.add(cone(.045, .13, 5), E, { ...q, y: .92, top: metalT }); } solids.push({ x0: Math.min(ax, bx) - .08, x1: Math.max(ax, bx) + .08, z0: Math.min(az, bz) - .08, z1: Math.max(az, bz) + .08 }); };
  run(x0, z1, x0, z0); run(x0, z0, x1, z0); run(x1, z0, x1, z1); run(x0, z1, p.x - 1.4, z1); run(p.x + 1.4, z1, x1, z1);
  [[x0, z0, 0], [x1, z0, 0], [x0, z1, 0], [x1, z1, 0], [p.x - 1.4, z1, 1], [p.x + 1.4, z1, 1]].forEach(([x, z, big]) => { const H = big ? 1.35 : .95, s = big ? .36 : .26; k.add(rbox(s, H, s, .04), white, { x, y: H / 2, z }); k.add(rbox(s + .1, .1, s + .1, .03), E, { x, y: H + .03, z, top: metalT }); k.add(ball(big ? .17 : .11, 12, 9), E, { x, y: H + (big ? .22 : .16), z, top: metalT }); });
  const l = z1 - f - .75, path = f + .78 + l / 2; const box = (x, y, z) => { k.add(cyl(.05, .06, .9, 8), bar, { x, y: .45, z }); k.add(rbox(.36, .32, .5, .12), R, { x, y: 1.02, z }); k.add(rbox(.04, .2, .05, .01), yel, { x: x + .2, y: 1.16, z: z - .08 }); solids.push({ x, z, r: .22 }); }; box(p.x - 1.95, 0, z1 - .42);
  const bed = (x, z, w, d, n) => { k.add(rbox(w, .16, d, .05), '#7a5a40', { x, y: .06, z }); for (let i = 0; i < n; i++) { const u = x + ((i % 7) / 6 - .5) * (w - .22), v = z + (Math.floor(i / 7) - .5) * d * .5; k.add(cyl(.018, .022, .24, 5), leaf, { x: u, y: .24, z: v }); k.add(ball(.09, 8, 6), C[i % 4], { x: u, y: .38, z: v, sy: .7 }); } };
  if (lux === 3) {
    k.add(rbox(1.5, .04, l + .3, .015), white, { x: p.x, y: .02, z: path }); k.add(rbox(1.34, .03, l + .3, .01), E, { x: p.x, y: .035, z: path }); k.add(rbox(1.2, .03, l + .3, .01), '#c8372f', { x: p.x, y: .045, z: path, top: '#e2574a' });
    [-1, 1].forEach(s => { const x = p.x + s * 3.25, z = f + 1.0; k.add(cyl(.78, .86, .34, 32), white, { x, y: .17, z }); k.add(torus(.76, .06, 8, 34), E, { x, y: .35, z, rx: PI / 2, top: metalT }); k.add(cyl(.7, .7, .04, 30), '#7fd3ee', { x, y: .3, z, top: '#c9f3fd' }); k.add(cyl(.1, .16, .5, 12), white, { x, y: .5, z }); k.add(cyl(.38, .16, .14, 22), white, { x, y: .78, z }); k.add(cyl(.33, .33, .03, 20), '#a9e6f7', { x, y: .85, z }); k.add(ball(.09, 10, 8), E, { x, y: .92, z, top: metalT }); solids.push({ x, z, r: .84 }); lives.push([x, z, s]);
      const q = p.x + s * 1.28, v = f + .62; k.add(cyl(.2, .15, .28, 14), white, { x: q, y: .14, z: v }); [[.3, .55], [.23, .95], [.16, 1.27]].forEach(([r, y]) => k.add(ball(r, 14, 10), leaf, { x: q, y, z: v, top: leafT })); solids.push({ x: q, z: v, r: .24 }); });
  } else if (lux === 2) {
    for (let i = 0; i * .52 < l + .2; i++) k.add(rbox(1.5, .05, .46, .03), i % 2 ? '#c9bda9' : '#b9ac97', { x: p.x, y: .025, z: f + .95 + i * .52 }); const x = p.x + 3.1, z = f + 1.0; k.add(cyl(.3, .42, .62, 18), '#d8cbb8', { x, y: .31, z }); k.add(cyl(.56, .52, .1, 34), '#fffaf0', { x, y: .67, z }); k.add(torus(.55, .035, 7, 36), E, { x, y: .72, z, rx: PI / 2 }); for (let i = -6; i <= 6; i++) { const a = Math.atan(Math.sin(37.5 * PI / 180) * Math.tan(clamp(i * 15, -89.9, 89.9) * PI / 180)); k.add(rbox(.025, .014, i % 3 ? .1 : .17, .004), '#41505a', { x: x + Math.sin(a) * .43, y: .727, z: z - Math.cos(a) * .43 + .14, ry: -a }); }
    k.add(new T.ExtrudeGeometry(new T.Shape([new T.Vector2(0, 0), new T.Vector2(.42, 0), new T.Vector2(.42, .322)]), { depth: .035, bevelEnabled: false }), E, { x: x - .017, y: .72, z: z + .14, ry: PI / 2, top: metalT }); solids.push({ x, z, r: .56 }); bed(p.x - 3.2, f + .95, 1.9, .62, 14); [-1, 1].forEach(s => { const q = p.x + s * 1.3, v = f + .72; k.add(rbox(.42, .5, .42, .06), leaf, { x: q, y: .28, z: v, top: leafT }); solids.push({ x: q, z: v, r: .26 }); });
  } else {
    const r = MV.seeded(5); for (let i = 0; i < 46; i++) k.add(ball(.1, 7, 5), ['#ffffff', '#eef3f1', '#dfe9e6'][i % 3], { x: p.x + (r() - .5) * 1.3, y: .015, z: f + .85 + r() * (l + .1), sx: 1 + r() * .8, sy: .35 }); [-1, 1].forEach(s => { bed(p.x + s * 3.2, f + .72, 2.2, .5, 14); bed(p.x + s * 3.2, f + 1.45, 2.2, .5, 14); });
    k.add(torus(1.4, .06, 8, 34, PI), white, { x: p.x, y: 1.5, z: z1 }); for (let i = 0; i < 26; i++) { const a = i / 25 * PI, g = i % 3; k.add(ball(g ? .13 : .17, 9, 6), g ? leaf : C[(i / 3 | 0) % 4], { x: p.x + Math.cos(a) * (1.4 + (g - 1) * .07), y: 1.5 + Math.sin(a) * (1.4 + (g - 1) * .07), z: z1 + (g - 1) * .08, top: g ? leafT : undefined }); }
  }
  const m = k.mesh(MV.outPaint()); if (!lives.length) return { mesh: m, solids };
  const jets = lives.map(([x, z]) => { const q = new Kit(); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; for (let j = 0; j < 7; j++) { const u = j / 6, d = u * .42; q.add(ball(.05 - u * .012, 7, 5), j % 2 ? '#ffffff' : '#a9e6f7', { x: Math.sin(a) * d, y: u * .62 - u * u * .95, z: Math.cos(a) * d }); } } const w = q.mesh(MV.paint(), false); w.position.set(x, .95, z); m.add(w); return w; });
  return { mesh: m, solids, live: t => jets.forEach((w, i) => { w.scale.set(1, 1 + Math.sin(t * 6 + i) * .12, 1); w.rotation.y = t * 1.4 * (i ? 1 : -1); }) };
};
/* 마당: 울타리, 우체통, 꽃 */
MV.buildYard = (p, h) => {
  const lux = MV.HOMES[h.k].lux; if (MV.HAN?.[h.k]) return MV.hanYard(p, h, MV.HAN[h.k].yard); if (lux) return grandYard(p, h, lux);
  const k = new Kit(), x0 = p.x - p.w / 2 + .1, x1 = p.x + p.w / 2 - .1, z0 = p.z - p.d / 2 + .1, z1 = p.z + p.d / 2 - .05, solids = [], c = cream, f = MV.homeBox(p, h).front;
  const run = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), n = Math.round(l / .42), ry = -Math.atan2(bz - az, bx - ax); for (let i = 0; i <= n; i++) { const t = i / n; k.add(rbox(.2, .62, .07, .03), c, { x: lerp(ax, bx, t), y: .34, z: lerp(az, bz, t), ry }); } k.add(rbox(l, .08, .05, .02), c, { x: (ax + bx) / 2, y: .44, z: (az + bz) / 2, ry }); solids.push({ x0: Math.min(ax, bx) - .06, x1: Math.max(ax, bx) + .06, z0: Math.min(az, bz) - .06, z1: Math.max(az, bz) + .06 }); };
  run(x0, z1, x0, z0); run(x0, z0, x1, z0); run(x1, z0, x1, z1); run(x0, z1, p.x - 1.3, z1); run(p.x + 1.3, z1, x1, z1);
  for (let i = 0; f + 1.1 + i * .62 < z1 + .3; i++) k.add(cyl(.36, .38, .07, 14), i % 2 ? '#f0d5a8' : '#e6c592', { x: p.x + (i % 2 ? .12 : -.12), y: .05, z: f + 1.1 + i * .62, sz: .8 });
  k.add(cyl(.05, .06, .9, 8), wood, { x: p.x - 1.75, y: .45, z: z1 - .5 }); k.add(rbox(.36, .32, .5, .12), MV.ROOFS[h.rf], { x: p.x - 1.75, y: 1.02, z: z1 - .5 }); k.add(rbox(.04, .2, .05, .01), yel, { x: p.x - 1.55, y: 1.16, z: z1 - .58 }); solids.push({ x: p.x - 1.75, z: z1 - .5, r: .22 });
  const col = ['#ff8fab', '#ffd34f', '#fff', '#b795ef']; for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, x = p.x + s * (3.1 + (i % 3) * .42), z = f + .7 + Math.floor(i / 2) * .34; k.add(cyl(.018, .022, .28, 5), '#4d9a45', { x, y: .14, z }); for (let j = 0; j < 5; j++) { const a = j * PI * .4; k.add(ball(1, 6, 4), col[i % 4], { x: x + Math.cos(a) * .08, y: .3, z: z + Math.sin(a) * .08, sx: .066, sy: .03, sz: .066 }); } k.add(ball(.04, 6, 5), yel, { x, y: .315, z }); }
  const m = k.mesh(MV.outPaint()); return { mesh: m, solids };
};

/* ---------- 집 안 ---------- */
const WH = 4.4, paperMat = new Map();
/* 세 번째 값은 그림을 몇 배로 또렷하게 그릴지입니다(rooms.js) */
const surface = (id, w, h) => { const [draw, , big = 1] = MV.PAPER[id]; if (!paperMat.has(id)) paperMat.set(id, MV.canvasTex(256 * big, 256 * big, g => { g.save(); g.scale(big, big); draw(g, 256, 256); g.restore(); }, true)); const t = paperMat.get(id).clone(); t.needsUpdate = true; const s = MV.PAPER[id][1]; t.repeat.set(w / s, h / s); return new T.MeshLambertMaterial({ map: t }); };
MV.surfaceOf = surface; const turn = (x, z, r) => r === 0 ? [x, z] : r === 1 ? [z, -x] : r === 2 ? [-x, -z] : [-z, x];   // y축으로 90도씩
const size = (it, r) => r % 2 ? [it.d, it.w] : [it.w, it.d];

/* floor가 2이면 2층입니다. 2층집은 방 오른쪽에 계단 칸(BAY)이 붙습니다. 소품을 놓는 바닥은 그대로여서, 계단이 소품과 겹치지 않습니다.
 * zs: 1층 계단이 시작하는 z, zt: 1층 계단 꼭대기의 z, hz: 2층에서 계단 구멍이 시작하는 z */
const BAY = 1.7, UPH = 3.2, zs = 1.4;
/* 벽에 거는 소품도 [번호, x, z, r]로 저장하지만 뜻이 다릅니다.
 * x: 벽 가운데에서 벽을 따라간 거리, z: 원래 높이(it.y)에서 위아래로 옮긴 만큼, r: 벽(0 뒷벽, 1 왼쪽 벽, 3 오른쪽 벽).
 * 예전에 건 것은 모두 z와 r이 0이라 그대로 뒷벽의 원래 높이에 있습니다. */
const side = r => r === 1 || r === 3 ? r : 0, tallOf = new Map();
/* 소품의 위 끝과 아래 끝(it.y에서 잰 길이) */
const tall = id => { let b = tallOf.get(id); if (!b) { const m = MV.makeItem(id), q = new T.Box3().setFromObject(m); b = [q.min.y, q.max.y]; m.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); tallOf.set(id, b); } return b; };
/* 위아래로 옮길 수 있는 만큼: 걸레받이 위에서 천장 띠 아래까지 */
const range = id => { const it = MV.item(id), [a, b] = tall(id); if (it.fix) return [0, 0]; return [Math.min(0, .34 - it.y - a), Math.max(0, WH - .12 - it.y - b)]; };
/* 옆벽 창문의 가운데. 2층집 1층의 오른쪽 창문은 계단을 피해 앞쪽에 있습니다. */
const winAt = (right, two, floor) => right && two && floor === 1 ? zs + 1.25 : -.4;
/* 이 벽의 이 자리에 걸 수 없는 까닭: edge 벽 밖, win 창문, stair 계단. 걸 수 있으면 빈 글자 */
const wallBad = (id, x, z, r, W, D, two, floor) => {
  const it = MV.item(id), q = side(r), [a, b] = tall(id), lo = it.y + z + a, hi = it.y + z + b, w = it.w / 2; if (Math.abs(x) + w > (q ? D : W) / 2 + .02) return 'edge'; if (!q) return ''; if (it.room && q === 3 && two) return 'stair';
  if (Math.abs(x - winAt(q === 3, two, floor)) < w + 1 && lo < 3.1 && hi > 1.5) return 'win';
  if (q === 3 && two && floor === 1 && lo < (x - w > zs ? 0 : UPH * clamp((zs - x + w) / (zs + D / 2 - .9), 0, 1) + .4)) return 'stair'; return '';
};
/* pub: 집이 아닌 곳(함께 지은 시설, workrooms.js). { M: { room }, look: 집 안의 모습, name, make(k): 더 세울 것, solids: 막힌 곳, spots: 할 일 } */
/* 벽에 단 문(화장실) 앞의 비워 두는 자리: [가운데 x, z, 너비, 깊이] */
const gate = (x, r, w, W, D) => { const q = side(r), g = .95; return q ? [q === 1 ? -W / 2 + g / 2 : W / 2 - g / 2, x, g, w - .1] : [x, -D / 2 + g / 2, w - .1, g]; };
const meets = ([x, z, w, d], a, b, c, e) => Math.abs(a - x) < (c + w) / 2 - .02 && Math.abs(b - z) < (e + d) / 2 - .02;
/* floor: 1층, 2층, 3은 화장실(bath.js) */
MV.buildHome = (plot, opt, floor = 1, pub = null) => {
  /* 벽에 단 화장실 문으로 걸어 들어가는지: 문 바로 앞에서 벽 쪽으로 움직일 때만. 벽을 따라 지나가는 사람은 들어가지 않습니다 */
  const into = p => { const b = !bath && !pub && Z.bathAt; if (!b) return false; const nx = -Math.sin(b.ry), nz = -Math.cos(b.ry), x = p.x - b.x, z = p.z - b.z; return x * nx + z * nz > .36 && Math.abs(x * nz - z * nx) < .58 && (p.dx || 0) * nx + (p.dz || 0) * nz > .35; };
  const bath = floor === 3, K = bath ? { put: 'put3', wp: 'wp3', fl: 'fl3' } : floor === 2 ? { put: 'put2', wp: 'wp2', fl: 'fl2' } : { put: 'put', wp: 'wp', fl: 'fl' }; let L = null, look = null, lux = 0, two = false, X1 = 4, zt = -3, hz = -2.5; const WH = pub?.wh || 4.4;
  const scene = new T.Scene(); scene.background = new T.Color('#123840'); let home = null, D = 7, W = 8, room = null, hang = null, items = [], lives = [];
  const amb = new T.HemisphereLight('#fff6e8', '#c9a684', 2.2), sun = new T.DirectionalLight('#ffeacb', 1.8); sun.position.set(-6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 2, far: 36 }); scene.add(amb, sun, sun.target);
  const things = new T.Group(); scene.add(things); const skyM = new T.MeshBasicMaterial({ color: '#a9defa' });
  const mark = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: '#2ec4a6', transparent: true, opacity: .5, depthWrite: false })); mark.visible = false; scene.add(mark); let ghost = null;
  const Z = {
    id: (bath ? 't' : floor === 2 ? 'u' : 'h') + plot, plot, floor, get bathAt() { const p = home?.[K.put].find(p => MV.item(p[0]).room); if (!p) return null; const q = side(p[3]); return q ? { x: q === 1 ? -W / 2 + 1 : W / 2 - 1, z: p[1], ry: q === 1 ? PI / 2 : -PI / 2 } : { x: p[1], z: -D / 2 + 1, ry: 0 }; }, K, name: '', get bay() { return two ? BAY : 0; }, get foot() { return { x: W / 2 + BAY / 2, z: zs + .95, ry: 0 }; }, scene, solids: [], spots: [], seats: [], pets: [], owner: null, get home() { return home; }, get size() { return [W, D]; },
    spawn: { x: 0, z: 2, ry: PI }, ground: (x, z) => !two || x < W / 2 ? 0 : floor === 2 ? -UPH * clamp((z - hz) / 4.4, 0, 1) : UPH * clamp((zs - z) / (zs - zt), 0, 1), bound: p => { p.z = Math.min(p.z, D / 2 - .1); },
    door: p => two && p.x > W / 2 + .2 && (floor === 2 ? p.z > hz + 1.1 : p.z < zt + .7) ? (floor === 2 ? 'h' : 'u') + plot : floor !== 2 && Math.abs(p.x) < 1 && p.z > D / 2 - .5 ? bath ? (MV.bathDoor(home)?.put === 'put2' ? 'u' : 'h') + plot : 'v' : into(p) ? 't' + plot : null, doorAt: { x: 0, z: D / 2 },
    light: hour => { const d = MV.daylight(hour); skyM.color.copy(d.top).lerp(d.low, .45); sun.intensity = lerp(1.85, 1.4, d.glow); amb.intensity = lerp(2.2, 1.95, d.glow); },
    /* 저절로 움직이는 소품. 시각은 서버에 맞추어 놀러 온 친구에게도 같은 모습으로 보입니다 */
    update() { const now = (Date.now() + MV.clockGap) / 1000, t = now % 86400; lives.forEach(([it, q, s]) => it.live(q, t, now - s.at)); if (hang) { hang.visible = !MV.deco.on && MV.game.cam.position.y < 11.5; hang.rotation.y = Math.sin(t * .5) * .02; } },
    set(owner, h) {
      Z.owner = owner; Z.name = `${MV.homeName(owner, '')}${bath ? ' 화장실' : floor === 2 ? ' 2층' : ''}`; const key = h => h && [h.k, h.rf, h.wl, h.st, h[K.wp], h[K.fl]].join(), old = key(home), M = pub ? pub.M : bath ? { room: MV.BATH.size } : MV.HOMES[h.k]; home = h; look = pub ? pub.look : bath ? MV.BATH.look : MV.roomLook?.(h) || null; L = LX[M.lux]; lux = M.lux; [W, D] = floor === 2 ? M.up : M.room; two = !!M.up; X1 = W / 2 + (two ? BAY : 0); zt = -D / 2 + .9; hz = -D / 2 + 1.5; Z.spots.length = 0; { const q = Math.max(9, X1 + 2.2), s = sun.shadow.camera; if (s.right !== q) { s.left = -q; s.right = s.top = q; s.bottom = -q; s.updateProjectionMatrix(); } }
      if (floor === 2) { Z.spawn = { x: W / 2 + BAY / 2, z: -D / 2 + .7, ry: -PI / 2 }; Z.spots.push({ x: W / 2 + .2, z: hz - .8, r: 1.5, act: 'down', label: '1층으로 내려가기' }); }
      else { Z.spawn = { x: 0, z: D / 2 - 1.5, ry: PI }; if (pub) (pub.spots || []).forEach(q => Z.spots.push(q)); else if (!bath) Z.spots.push({ x: 1.8, z: D / 2 - .7, r: 2.2, act: 'mail', plot }); if (two) Z.spots.push({ x: W / 2 + .3, z: zs + .9, r: 1.8, act: 'up', label: '2층으로 올라가기' }); }
      if (key(h) !== old) shell(); fill();
    },
    /* 벽에 걸 수 없는 까닭. wallBad의 까닭에 더해, 다른 장식과 겹치면 on */
    why(id, x, z, r, skip = -1) {
      const bad = wallBad(id, x, z, r, W, D, two, floor); if (bad) return bad; const it = MV.item(id), [a, b] = tall(id), y = it.y + z;
      return home[K.put].some((p, i) => { const o = MV.item(p[0]); if (i === skip || !o.wall || side(p[3]) !== side(r) || Math.abs(p[1] - x) >= (o.w + it.w) / 2 - .02) return false; const [c, d] = tall(p[0]), Y = o.y + p[2]; return y + a < Y + d - .12 && Y + c < y + b - .12; }) ? 'on' : it.room && home[K.put].some(p => { const o = MV.item(p[0]); if (o.wall || o.rug) return false; const [c, d] = size(o, p[3]); return meets(gate(x, r, it.w, W, D), p[1], p[2], c, d); }) ? 'front' : '';
    },
    /* 화면에서 가리키는 벽과 그 자리. 방 안을 지나 가장 먼저 닿는 벽입니다. */
    hang(id, ray) {
      const { origin: o, direction: d } = ray.ray, it = MV.item(id), [a, b] = tall(id); let t = Infinity, r = 0; const see = (v, k) => { if (v > 0 && v < t) { t = v; r = k; } };
      if (d.z < 0) see((-D / 2 - o.z) / d.z, 0); if (d.x < 0) see((-W / 2 - o.x) / d.x, 1); if (d.x > 0) see((X1 - o.x) / d.x, 3); return t < Infinity ? [r ? o.z + d.z * t : o.x + d.x * t, o.y + d.y * t - it.y - (a + b) / 2, r] : null;
    },
    /* 벽 r에 처음 걸 때 찾아보기 시작하는 곳. 옆벽은 잘 보이는 안쪽(창문과 뒷벽 사이)부터 봅니다. */
    wallMid: r => !r || (r === 3 && two && floor === 1) ? 0 : (winAt(r === 3, two, floor) - 1 - D / 2) / 2,
    /* 벽 r에서 (x, z)에 가장 가까운 빈자리 */
    wallSpot(id, x, z, r, skip = -1) {
      const L = r ? D : W, [a, b] = range(id), c = []; for (let u = -Math.floor(L * 2) / 4; u <= L / 2; u += .25) for (let v = Math.ceil(a * 4) / 4; v <= b; v += .25) c.push([u, v, Math.hypot(u - x, (v - z) * 1.4)]);
      c.sort((p, q) => p[2] - q[2]); const f = c.find(([u, v]) => !Z.why(id, u, v, r, skip)); return f ? [f[0], f[1]] : null;
    },
    /* 놓을 수 있는 자리인가요? skip은 지금 옮기는 소품의 번호 */
    fits(id, x, z, r, skip = -1) {
      const it = MV.item(id), e = .02; if (it.wall) return !Z.why(id, x, z, r, skip);
      const [w, d] = size(it, r), L0 = home[K.put], R = MV.deckAt(L0, id, x, z, skip); if (R) return MV.deckFits(R, id, x, z, r) && !MV.deckHit(L0, R, id, x, z, r, skip); const mine = MV.riders(L0, skip);
      if (Math.abs(x) + w / 2 > W / 2 + e || Math.abs(z) + d / 2 > D / 2 + e) return false; if (it.rug) return true; if (L0.some(p => MV.item(p[0]).room && meets(gate(p[1], p[3], MV.item(p[0]).w, W, D), x, z, w, d))) return false; if (floor !== 2 && Math.abs(x) - w / 2 < .85 && z + d / 2 > D / 2 - 1.3) return false;
      if (two && x + w / 2 > W / 2 - .8 && (floor === 2 ? z - d / 2 < hz : z + d / 2 > zs + .1 && z - d / 2 < zs + 1.3)) return false;   // 계단 앞은 비워 둡니다
      return !L0.some((p, i) => { const o = MV.item(p[0]); if (i === skip || o.wall || o.rug || mine.includes(i)) return false; const [a, b] = size(o, p[3]); return Math.abs(p[1] - x) < (a + w) / 2 - e && Math.abs(p[2] - z) < (b + d) / 2 - e; });
    },
    /* 놓기 전 미리 보기 */
    ghost(id, x, z, r, ok, skip = -1) {
      const L0 = home[K.put], up = id ? MV.riders(L0, skip) : [], R = id ? MV.deckAt(L0, id, x, z, skip) : null, has = new Set(L0.flatMap((p, i) => { const q = i !== skip && MV.deckAt(L0, p[0], p[1], p[2], i); return q ? [q.i] : []; })); if (R) has.add(R.i); tidy(has);
      items.forEach((m, i) => { m.visible = i !== skip && !up.includes(i); }); if (ghost && ghost.userData.id !== id) { scene.remove(ghost); ghost = null; } mark.visible = !!id; if (!id) { if (ghost) { scene.remove(ghost); ghost = null; } return; }
      if (!ghost) { ghost = MV.makeItem(id, MV.petLookOf(home, id)); ghost.userData.id = id; scene.add(ghost); if (up.length) { const q = ghost.getObjectByName('deck'), [, a, b, c] = L0[skip], y = MV.item(id).deck.y; if (q) q.visible = false; up.forEach(j => { const [u, v, w, r] = L0[j], m = MV.makeItem(u), [p, s] = turn(v - a, w - b, (4 - c) % 4); m.position.set(p, y, s); m.rotation.y = (r - c) * PI / 2; ghost.add(m); }); } } const it = MV.item(id); place(ghost, it, x, z, r); if (!it.wall) ghost.position.y = R ? R.y + .035 : .06; mark.material.color.set(ok ? '#2ec4a6' : '#ff5a4a');
      if (it.wall) { const [a, b] = tall(id), q = side(r); mark.rotation.set(0, ghost.rotation.y, 0); mark.scale.set(it.w + .2, b - a + .2, 1); mark.position.copy(ghost.position); mark.position.y += (a + b) / 2; if (q) mark.position.x += q === 1 ? -.008 : .008; else mark.position.z -= .008; } else { const [w, d] = size(it, r); mark.rotation.set(-PI / 2, 0, 0); mark.scale.set(w, d, 1); mark.position.set(x, R ? R.y + .02 : .035, z); }
    },
    /* 누른 소품: 번호와 누른 곳. 돌아다니는 동물 친구는 따로 찾으므로(roam.js) 뺍니다. */
    hitItem(ray) { let best = null; items.forEach((m, i) => { if (MV.ROAM?.[home[K.put][i][0]]) return; const h = ray.intersectObject(m, true)[0]; if (h && (!best || h.distance < best.d)) best = { i, d: h.distance, x: h.point.x, z: h.point.z }; }); return best; },
    pick(ray, cam) { let best = -1, bd = 1e9; items.forEach((m, i) => { const h = ray.intersectObject(m, true)[0]; if (h && h.distance < bd - (MV.item(home[K.put][i][0]).rug ? .5 : 0)) { bd = h.distance; best = i; } });
      /* 옆벽에 건 것은 비스듬해서 누르기 어려우니, 아무것도 누르지 못했으면 화면에서 가까운 것을 고릅니다 */
      if (best < 0 && cam) { const p = new T.Vector3().copy(ray.ray.direction).add(ray.ray.origin).project(cam), v = new T.Vector3(); let near = 26; items.forEach((m, i) => { const [id, , , r] = home[K.put][i]; if (!MV.item(id).wall || !side(r)) return; const [a, b] = tall(id); v.copy(m.position); v.y += (a + b) / 2; v.project(cam); const q = Math.hypot((v.x - p.x) * innerWidth / 2, (v.y - p.y) * innerHeight / 2); if (q < near) { near = q; best = i; } }); }
      return best;
    },
    /* 작은 소품으로 가리킨 상 위의 자리. 상마다 높이가 달라서 상판과 만나는 곳을 봅니다 */
    deckHit(id, ray, r, skip = -1) { const { origin: o, direction: d } = ray.ray, L0 = home[K.put]; let best = null, bt = Infinity; if (!MV.item(id).mini) return null; L0.forEach((p, i) => { const k = MV.item(p[0]).deck; if (!k || i === skip) return; const t = (k.y - o.y) / d.y; if (t < 0 || t > bt) return; const x = o.x + d.x * t, z = o.z + d.z * t, R = MV.deckAt([p], id, x, z); if (R) { bt = t; best = MV.deckSnap(R, id, x, z, r); } }); return best; },
    clampTo(id, x, z, r) { const it = MV.item(id), f = it.mini ? 8 : 4, s = v => Math.round(v * f) / f; if (it.wall) { const m = (side(r) ? D : W) / 2 - it.w / 2, [a, b] = range(id); return [clamp(s(x), -m, m), clamp(s(z), a, b)]; } const [w, d] = size(it, r); return [clamp(s(x), -(W - w) / 2, (W - w) / 2), clamp(s(z), -(D - d) / 2, (D - d) / 2)]; },
  };
  const place = (m, it, x, z, r, y = 0) => { if (it.wall) { const q = side(r), [a, b] = range(it.id), y = it.y + clamp(z, a, b); m.position.set(q === 1 ? -W / 2 + .02 : q ? X1 - .02 : x, y, q ? x : -D / 2 + .02); m.rotation.y = q === 1 ? PI / 2 : q ? -PI / 2 : 0; } else { m.position.set(x, y, z); m.rotation.y = r * PI / 2; } };
  /* 상에 원래 있던 장식은 무언가를 올리면 치웁니다. has: 위에 놓인 것이 있는 상의 번호들 */
  const tidy = has => items.forEach((m, i) => { const q = MV.item(home[K.put][i][0]).deck && m.getObjectByName('deck'); if (q) q.visible = !has.has(i); });
  /* 계단. 1층에서는 뒤로 갈수록 올라가고, 2층에서는 뒤쪽 층계참에서 앞으로 내려가는 구멍이 보입니다. */
  const stairs = k => {
    const x = W / 2 + BAY / 2, R = MV.ROOFS[home.rf], n = 9, Q = look, tread = L ? L.tread : Q?.tread || '#a9714b', post0 = L ? L.metal : Q?.rail || cream, railC = L ? L.metal : Q?.rail || '#a9714b', steps = L?.step || Q?.step, step = (i, y, z, l, h0) => { const h = y - h0; k.add(rbox(BAY - .06, h, l, .03), steps ? steps[i % 2] : i % 2 ? '#e8c79a' : '#dfb985', { x, y: h0 + h / 2, z }); k.add(rbox(BAY, .07, l + .08, .03), tread, { x, y: y + .015, z: z + .03 }); if (L) k.add(rbox(1.09, .02, l + .02, .01), L.metal, { x, y: y + .055, z: z + .02 }); k.add(rbox(.95, .02, l + .02, .01), L ? lux === 3 ? '#c8372f' : R : R, { x, y: y + .062, z: z + .02 }); };
    const post = (px, y, z, h = .95) => { k.add(cyl(.045, .05, h, 8), post0, { x: px, y: y + h / 2, z }); k.add(ball(.075, 9, 7), yel, { x: px, y: y + h + .03, z }); }, rail = (a, b) => { const v = new T.Vector3().subVectors(b, a), q = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize())); k.add(caps(.055, v.length()), railC, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2, rx: q.x, ry: q.y, rz: q.z }); }, V = (a, b, c) => new T.Vector3(a, b, c), px = W / 2 + .02;
    if (floor === 1) {
      const l = (zs - zt) / n; for (let i = 0; i < n; i++) step(i, (i + 1) / n * UPH, zs - (i + .5) * l, l, 0); k.add(rbox(BAY, UPH, zt + D / 2, .03), steps ? steps[1] : '#dfb985', { x, y: UPH / 2, z: (zt - D / 2) / 2 }); k.add(rbox(BAY, .08, zt + D / 2 + .06, .03), tread, { x, y: UPH + .02, z: (zt - D / 2) / 2 + .03 });
      for (let i = 0; i <= 4; i++) { const t = i / 4; post(px, UPH * t, zs + .1 - (zs - zt) * t); } rail(V(px, .92, zs + .1), V(px, UPH + .92, zt + .1));
    } else {
      const N = 7, l = .489, dh = UPH / 9; for (let i = 0; i < N && hz + (i + 1) * l < D / 2 + .1; i++) step(i, -(i + 1) * dh, hz + (i + .5) * l, l, -(i + 1) * dh - .5); k.add(rbox(BAY, .34, .12, .03), tread, { x, y: -.17, z: hz - .04 }); [W / 2 - .06, X1].forEach(q => k.add(rbox(.12, 2.6, D / 2 - hz, .03), '#c79c6d', { x: q, y: -1.31, z: (D / 2 + hz) / 2 }));
      const m = Math.max(3, Math.round((D / 2 - hz) / 1.1)); for (let i = 0; i <= m; i++) post(px, 0, hz + .08 + (D / 2 - hz - .16) * i / m); rail(V(px, .92, hz + .08), V(px, .92, D / 2 - .08));
    }
    const label = floor === 1 ? '2층 ↑' : '1층 ↓'; room.add(MV.panel(MV.canvasTex(256, 110, (g, w, h) => { g.fillStyle = '#fff3d6'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 24); g.fill(); g.strokeStyle = R; g.lineWidth = 8; g.stroke(); g.fillStyle = '#7c4b33'; g.font = `62px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, w / 2, h / 2 + 4); }), 1.15, .49, floor === 1 ? { x, y: UPH + .95 > WH - .3 ? WH - .55 : UPH + .95, z: -D / 2 + .06, clear: 1 } : { x, y: 3.1, z: -D / 2 + .06, clear: 1 }));
  };
  /* 초호화 저택의 집 안: 바닥의 금빛 테두리, 문에서 이어지는 양탄자, 앞쪽 두 기둥, 샹들리에. 소품을 놓는 자리는 가리지 않습니다. */
  const grand = k => {
    const { metal: E, metalT, trim } = L, R = MV.ROOFS[home.rf], line = (q, t) => { [-1, 1].forEach(s => { k.add(rbox(W - q * 2 + t, .012, t, .004), E, { y: .004, z: s * (D / 2 - q) }); k.add(rbox(t, .012, D - q * 2 + t, .004), E, { x: s * (W / 2 - q), y: .004 }); }); }; line(.36, .09); line(.52, .035);
    if (floor === 1) { const l = Math.min(3.6, D * .36), z = D / 2 - l / 2; k.add(rbox(1.84, .012, l, .004), E, { y: .005, z }); k.add(rbox(1.66, .014, l - .16, .004), lux === 3 ? '#c8372f' : R, { y: .007, z: z + .02 }); }
    [-W / 2 + .02, X1 - .02].forEach(x => { const z = D / 2 + .16; k.add(rbox(.62, .3, .62, .05), trim, { x, y: .15, z }); k.add(cyl(.2, .24, WH - .7, 18), trim, { x, y: WH / 2, z }); k.add(torus(.23, .05, 8, 22), E, { x, y: .36, z, rx: PI / 2 }); k.add(rbox(.6, .16, .6, .04), E, { x, y: WH - .3, z, top: metalT }); k.add(rbox(.7, .16, .7, .05), trim, { x, y: WH - .12, z }); });
    const lit = new T.MeshBasicMaterial({ color: '#fff0bd' }); hang = new T.Group(); room.add(hang); const h = new Kit(), b = new Kit(), gem = new T.OctahedronGeometry(1, 0), one = (x, z, s) => { const at = (q, f) => q.at(x, 3.95, z, 0, s, f), n = lux === 3 ? 8 : 6;
      at(h, h => { h.add(cyl(.02, .02, 1.4, 6), E, { y: .9 }); if (lux === 1) { h.add(ball(.52, 18, 12), '#4a9d4f', { y: .05, sy: .62, top: '#93d665' }); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .3 + (i % 3) * .1; h.add(ball(.1, 8, 6), ['#ff8fab', '#ffd34f', '#ffffff', '#b795ef'][i % 4], { x: Math.sin(a) * r, y: .05 - Math.sqrt(Math.max(0, .27 - r * r)) * .62, z: Math.cos(a) * r }); } } else { h.add(ball(.13, 12, 9), E, { y: .22, top: metalT }); if (lux === 2) h.add(cyl(.2, .2, .1, 12), E, { y: .02 }); }
        h.add(torus(.72, .035, 7, 38), E, { rx: PI / 2, top: metalT }); if (lux === 3) h.add(torus(.4, .03, 7, 30), E, { y: .32, rx: PI / 2, top: metalT }); for (let i = 0; i < n; i++) { const a = i / n * PI * 2, u = Math.sin(a), v = Math.cos(a); h.add(cyl(.018, .018, .74, 5), E, { x: u * .36, y: .1, z: v * .36, rx: PI / 2, ry: a }); h.add(cyl(.05, .035, .1, 9), E, { x: u * .72, y: .05, z: v * .72 }); if (lux === 3) { h.add(gem, '#e8f8ff', { x: u * .72, y: -.17, z: v * .72, sx: .045, sy: .11, sz: .045, top: '#ffffff' }); h.add(gem, '#e8f8ff', { x: u * .4, y: .14, z: v * .4, sx: .04, sy: .1, sz: .04, top: '#ffffff' }); } } if (lux === 3) h.add(gem, '#e8f8ff', { y: -.25, sx: .1, sy: .22, sz: .1, top: '#ffffff' }); });
      at(b, b => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2; b.add(ball(.07, 10, 8), '#ffffff', { x: Math.sin(a) * .72, y: .16, z: Math.cos(a) * .72, sy: 1.35 }); } }); };
    one(0, -.5, 1); if (lux === 3) [-1, 1].forEach(s => one(s * W * .32, -.5, .78)); hang.add(h.mesh(MV.paint(), false, false), b.mesh(lit, false, false)); hang.children[1].geometry.deleteAttribute('color');
  };
  /* 한옥의 집 안: 나무 기둥과 대들보, 서까래, 창호지 창, 청사초롱. 궁궐은 붉은 기둥에 단청을 둘렀습니다 */
  const hanRoom = k => {
    const lv = MV.HAN[home.k].yard, royal = lv === 4, P = royal ? '#a8382c' : '#7c4b33', B = royal ? '#2c8c78' : '#8a5434', T1 = royal ? '#c9543f' : '#a9714b', y = WH - .34, hole = { x: X1, z: two && floor === 1 ? zs + 1.25 : -.4 };
    [-W / 2 + .1, X1 - .1].forEach(x => { k.add(cyl(.13, .14, WH, 14), P, { x, y: WH / 2, z: -D / 2 + .1, top: T1 }); k.add(cyl(.2, .23, .14, 12), '#d8d2c5', { x, y: .07, z: -D / 2 + .1 }); }); const n = Math.max(2, Math.round((X1 + W / 2) / 3)); for (let i = 1; i < n; i++) k.add(rbox(.2, WH - .5, .05, .02), P, { x: -W / 2 + (X1 + W / 2) * i / n, y: WH / 2 + .1, z: -D / 2 + .02, top: T1 });
    const bw = X1 + W / 2, bx = (X1 - W / 2) / 2; k.add(rbox(bw, .26, .2, .03), B, { x: bx, y, z: -D / 2 + .1, top: royal ? '#48b39c' : '#a9714b' }); [-W / 2 + .1, X1 - .1].forEach(x => k.add(rbox(.2, .26, D, .03), B, { x, y, top: royal ? '#48b39c' : '#a9714b' })); for (let i = 0, m = Math.round(bw / .5); i <= m; i++) k.add(cyl(.055, .055, .5, 8), royal ? '#2f63b0' : '#a9714b', { x: -W / 2 + bw * i / m, y: WH - .06, z: -D / 2 + .25, rx: PI / 2 });
    if (royal) { for (let i = 0, m = Math.round(bw / .36); i < m; i++) k.add(ball(.05, 7, 5), ['#ffcf4a', '#ffffff', '#ff8f6f', '#ffffff'][i % 4], { x: -W / 2 + bw * (i + .5) / m, y, z: -D / 2 + .2 }); k.add(rbox(bw, .07, .06, .02), '#f2b632', { x: bx, y: y - .17, z: -D / 2 + .2, top: '#ffe7a0' }); if (floor === 1) { const l = Math.min(3.6, D * .36), z = D / 2 - l / 2; k.add(rbox(1.84, .012, l, .004), '#f2b632', { y: .005, z }); k.add(rbox(1.66, .014, l - .16, .004), '#a8382c', { y: .007, z: z + .02 }); } }
    /* 머름: 벽 아래쪽의 나무 널 */ const pan = (w, x, z, ry) => k.at(x, 0, z, ry, 1, k => { k.add(rbox(w, .5, .05, .01), T1, { y: .5, z: .02 }); k.add(rbox(w, .07, .08, .02), P, { y: .78, z: .035 }); const m = Math.max(2, Math.round(w / 1.1)); for (let i = 0; i <= m; i++) k.add(rbox(.07, .5, .075, .015), P, { x: -w / 2 + w * i / m, y: .52, z: .03 }); }); pan(bw, bx, -D / 2, 0); pan(D, -W / 2, 0, PI / 2); if (!two || floor === 2) pan(D, X1, 0, -PI / 2);
    /* 옆 창문을 창호지로 */ const paper = new T.MeshBasicMaterial({ color: '#fbf1d8' }); [-1, 1].forEach(s => { const x = s < 0 ? -W / 2 : X1, z = s > 0 && two && floor === 1 ? zs + 1.25 : -.4; const q = new T.Mesh(new T.PlaneGeometry(1.5, 1.3), paper); q.position.set(x - s * .1, 2.3, z); q.rotation.y = -s * PI / 2; room.add(q); k.at(x, 2.3, z, -s * PI / 2, 1, k => { k.add(rbox(1.76, .12, .16, .02), P, { y: .7, z: .08 }); k.add(rbox(1.76, .12, .16, .02), P, { y: -.7, z: .08 }); [-.82, .82, 0].forEach(u => k.add(rbox(u ? .12 : .08, 1.5, .16, .02), P, { x: u, z: .08 })); for (let i = 1; i < 10; i++) if (i !== 5) k.add(new T.BoxGeometry(.028, 1.3, .03), T1, { x: -.75 + i * .15, z: .13 }); [-.52, -.42, -.06, .06, .42, .52].forEach(u => k.add(new T.BoxGeometry(1.5, .028, .03), T1, { y: u, z: .13 })); }); });
    /* 앞쪽 두 귀퉁이의 청사초롱. 꾸미거나 멀리서 볼 때는 숨깁니다 */ hang = new T.Group(); room.add(hang); const h = new Kit(), g = new Kit(); (lv > 2 ? [-.3, 0, .3] : [0]).forEach(u => { const x = u * W, z = -D / 2 + .85, e = lv > 2 ? .85 : .75; h.add(cyl(.015, .015, .6, 6), '#6b3f29', { x, y: 4.4, z }); [[.72, .05, '#6b3f29', .3], [.42, .3, '#d9403f', .27], [.1, .3, '#3a63b8', .27], [-.1, .05, '#6b3f29', .3]].forEach(([Y, H, c, r]) => h.add(cyl(r * e, r * e, H * e, 8), c, { x, y: 3.52 + Y * e, z })); g.add(cyl(.262 * e, .262 * e, .1, 8), '#fff', { x, y: 3.52 + .26 * e, z }); h.add(cone(.05, .3, 8), '#d9403f', { x, y: 3.52 - .3 * e, z, rx: PI }); }); hang.add(h.mesh(MV.paint(), false, false), g.mesh(new T.MeshBasicMaterial({ color: '#fff0bd' }), false, false)); hang.children[1].geometry.deleteAttribute('color');
  };
  const shell = () => { hang = null;
    if (room) { scene.remove(room); room.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== MV.paint() && o.material !== skyM && o.material !== MV.starSky?.()) { o.material.map?.dispose(); o.material.dispose(); } } }); } room = new T.Group(); scene.add(room);
    const pl = (w, h, m, x, y, z, rx, ry) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); q.receiveShadow = true; room.add(q); };
    const han = !pub && !bath && MV.HAN?.[home.k], Q = look, wp = han ? MV.hanPaper(home[K.wp], home.k) : Q && home[K.wp] === 'w0' ? `room/wall/${Q.key}` : home[K.wp], fl = han ? MV.hanPaper(home[K.fl], home.k) : Q && home[K.fl] === 'f0' ? `room/floor/${Q.key}` : home[K.fl], edge = L ? L.trim : han ? '#7c4b33' : cream, bw = X1 + W / 2, bx = (X1 - W / 2) / 2; pl(W, D, surface(fl, W, D), 0, 0, 0, -PI / 2, 0); pl(bw, WH, surface(wp, bw, WH), bx, WH / 2, -D / 2, 0, 0); pl(D, WH, surface(wp, D, WH), -W / 2, WH / 2, 0, 0, PI / 2); pl(D, WH, surface(wp, D, WH), X1, WH / 2, 0, 0, -PI / 2);
    if (two) { const l = floor === 2 ? hz + D / 2 : D; pl(BAY, l, surface(fl, BAY, l), W / 2 + BAY / 2, 0, -D / 2 + l / 2, -PI / 2, 0); }
    const k = new Kit(), base = (w, x, z, ry) => k.at(x, 0, z, ry, 1, k => { if (Q?.line) Q.line(k, w); if (Q?.line && !L) return; k.add(rbox(w, .3, .1, .03), edge, { y: .15, z: .04 }); k.add(rbox(w, .2, .16, .05), edge, { y: WH, z: .02 }); if (L) { k.add(rbox(w, .045, .12, .015), L.metal, { y: .315, z: .045, top: L.metalT }); k.add(rbox(w, .06, .14, .02), L.metal, { y: WH - .13, z: .03, top: L.metalT }); } }); base(bw, bx, -D / 2, 0); base(D, -W / 2, 0, PI / 2); base(D, X1, 0, -PI / 2); if (Q?.post) [-W / 2 + .1, X1 - .1].forEach(x => k.at(x, 0, -D / 2, 0, 1, Q.post)); if (two) stairs(k);
    if (floor === 2 && two) { k.add(rbox(W + .3, .4, .3, .05), Q?.front || wood, { x: -.1, y: -.2, z: D / 2 + .15 }); } else k.add(rbox(bw + .5, .4, .3, .05), Q?.front || wood, { x: bx, y: -.2, z: D / 2 + .15 }); [-1, 1].forEach(s => { const wx = s < 0 ? -W / 2 : X1, wz = s > 0 && two && floor === 1 ? zs + 1.25 : -.4; k.add(rbox(.24, WH + .1, D + .3, .05), L ? L.out : han ? '#8a5434' : Q?.out || '#e9d3ab', { x: wx + s * .14, y: WH / 2 }); if (Q?.glass) return; if (Q && !L) { k.at(wx, 2.3, wz, -s * PI / 2, 1, k => MV.roomWindow(k, (geo, m, z, y = 0) => { const q = new T.Mesh(geo, m); q.position.set(wx - s * z, 2.3 + y, wz); q.rotation.y = -s * PI / 2; room.add(q); }, Q, skyM)); return; } k.at(wx, 2.3, wz, -s * PI / 2, 1, k => { k.add(rbox(1.7, 1.5, .1, .05), cream, { z: .02 }); k.add(rbox(1.9, .1, .3, .03), cream, { y: -.8, z: .12 }); if (L && !han) { k.add(rbox(1.78, 1.58, .08, .05), L.metal, { z: .02, top: L.metalT }); k.add(rbox(2.14, .13, .22, .04), L.metal, { y: .84, z: .12, top: L.metalT }); [-1, 1].forEach(q => { for (let i = 0; i < 3; i++) k.add(cyl(.075, .1, 1.62, 9), i % 2 ? shade(MV.ROOFS[home.rf], .14) : MV.ROOFS[home.rf], { x: q * (.8 + i * .12), y: -.02, z: .12 }); k.add(torus(.17, .03, 6, 14), L.metal, { x: q * .92, y: -.3, z: .12, rx: PI / 2, sy: .7 }); }); } else if (!han) [-1, 1].forEach(q => k.add(rbox(.3, 1.7, .12, .05), MV.ROOFS[home.rf], { x: q * .92, z: .1 })); k.add(rbox(.07, 1.3, .06, .02), cream, { z: .08 }); }); const m = new T.Mesh(new T.PlaneGeometry(1.4, 1.22), skyM); m.position.set(wx - s * .08, 2.3, wz); m.rotation.y = -s * PI / 2; room.add(m); }); k.add(rbox(bw + .5, WH + .1, .2, .05), L ? L.out : han ? '#8a5434' : Q?.out || '#e9d3ab', { x: bx, y: WH / 2, z: -D / 2 - .13 });
    if (pub) pub.make?.(k, room); else if (bath); else if (MV.HAN?.[home.k]) hanRoom(k); else if (L) grand(k); if (floor === 2) { room.add(k.mesh()); return; }
    /* 문 옆의 방명록 책상. 소품을 놓는 바닥 바깥에 있어서 꾸미기를 가리지 않습니다. */
    if (MV.guestbook && !pub && !bath) k.at(1.8, 0, D / 2 + .62, 0, 1, k => { k.add(rbox(1.3, .4, .8, .08), wood, { y: -.2 }); k.add(cyl(.26, .3, .06, 20), '#8f5a3d', { y: .03 }); k.add(cyl(.06, .08, .72, 10), '#8f5a3d', { y: .4 }); k.add(rbox(.86, .06, .58, .03), '#a9714b', { y: .8, rx: .3 }); k.add(rbox(.72, .035, .48, .02), '#ff6f59', { y: .85, rx: .3 }); [-1, 1].forEach(s => { k.add(rbox(.33, .035, .43, .012), '#fffdf4', { x: s * .165, y: .885, rx: .3, rz: s * .08 }); for (let i = 0; i < 4; i++) k.add(rbox(.22, .006, .014, .002), '#b9c4c6', { x: s * .165, y: .935 - i * .022, z: -.105 + i * .078, rx: .3, rz: s * .08 }); }); k.add(cyl(.014, .014, .3, 6), '#ffc145', { x: .3, y: .96, z: .02, rz: -.9, rx: .3 }); k.add(cyl(.07, .055, .14, 12), '#2c918b', { x: -.53, y: .07, z: .1 }); [0, 1, 2].forEach(i => k.add(ball(.05, 8, 6), ['#ff8fab', '#ffd34f', '#fff'][i], { x: -.53 + Math.cos(i * 2.1) * .05, y: .2, z: .1 + Math.sin(i * 2.1) * .05 })); });
    room.add(k.mesh()); if (MV.guestbook && !pub && !bath) room.add(MV.panel(MV.canvasTex(240, 84, (g, w, h) => { g.fillStyle = '#fff3d6'; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 18); g.fill(); g.strokeStyle = '#8f5a3d'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#7c4b33'; g.font = `50px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('방명록', w / 2, h / 2 + 2); }), .8, .28, { x: 1.8, y: .56, z: D / 2 + .98, clear: 1 })); room.add(MV.panel(MV.canvasTex(320, 150, (g, w, h) => { g.fillStyle = '#d9543f'; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 24); g.fill(); g.strokeStyle = '#fff3d6'; g.lineWidth = 6; g.beginPath(); g.roundRect(15, 15, w - 30, h - 30, 16); g.stroke(); g.fillStyle = '#fff'; g.font = `48px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(pub?.way || '나가는 곳', w / 2, h / 2 + 3); }), 1.7, .8, { y: .03, z: D / 2 - .45, rx: -PI / 2, clear: 1 }));
  };
  /* 움직이는 소품과 눌러 볼 수 있는 소품. poked: 마지막으로 누른 시각(집을 다시 그려도 이어집니다) */
  /* 여러 장으로 된 설명 창. look: 가까이 비추는 카메라(박물관) */
  const near = m => { const w = innerWidth > innerHeight; Z.peekAt = { x: m.position.x, y: w ? .3 : .85, z: m.position.z + .2, w: 3.6, h: w ? 5.6 : 3.8, up: .42, low: .17, till: performance.now() + 2600 }; }, tell = (it, m, l, n) => { MV.ui.talk(l[n][0], l[n][1], [n + 1 < l.length ? ['더 알아보기', () => tell(it, m, l, n + 1)] : ['신기해요!', () => MV.ui.close()]]); };
  const poked = new Map(), alive = (it, m, x, z, r, i) => {
    const key = [it.id, x, z, r].join(), s = poked.get(key) || { at: 0 }; poked.set(key, s);
    if (it.live) { const parts = new Map(); m.traverse(c => { if (c.name) parts.set(c.name, c); }); lives.push([it, n => parts.get(n), s]); }
    if (!it.touch) return; const [w, d] = it.wall ? [it.w, 0] : size(it, r), o = it.touch, q = side(r), far = q === 3 && two;   // 계단 너머의 벽에 건 것은 난간 앞에서 봅니다
    const glass = it.mirror; Z.spots.push({ i, nm: it.n, x: !it.wall || !q ? x : q === 1 ? -W / 2 + .5 : W / 2 - .5, z: !it.wall ? z : q ? x : -D / 2 + .5, r: it.wall ? far ? 2 : 1.5 : it.rug ? 1.3 : Math.hypot(w, d) / 2 + .8, label: it.pet ? it.pet.act(MV.petName(home, it.id)) : o.go, item: it.id, run: () => { s.at = (Date.now() + MV.clockGap) / 1000; s.n = (s.n ?? -1) + 1; if (glass) { if (MV.mirrorOpen(Z, m, glass)) { MV.ui.toast(o.say[s.n % o.say.length], 5500); MV.play(o.snd || []); } return; } if (o.talk) { near(m); MV.play(o.snd || []); if (o.act) MV.game.perform(o.act, m.position); setTimeout(() => { if (MV.game.me.zone === Z && !MV.ui.busy()) tell(it, m, o.talk, 0); }, 1500); return; } const t = typeof o.say === 'function' ? o.say(Z) : o.say[s.n % o.say.length], nm = it.pet && home.pets?.[it.id]?.n; MV.ui.toast(nm ? `${nm}: ${t}` : t, 5500); MV.play(o.snd || []); if (o.act) MV.game.perform(typeof o.act === 'function' ? o.act() : o.act, m.position); } });
  };
  const fill = () => {
    items.forEach(m => things.remove(m)); items = []; lives = []; Z.seats.length = 0; Z.solids.length = 0; Z.pets = []; Z.boxes = new Map(); if (pub?.solids) Z.solids.push(...pub.solids);
    Z.solids.push({ x0: -20, x1: -W / 2, z0: -20, z1: 20 }, { x0: X1, x1: 20, z0: -20, z1: 20 }, { x0: -20, x1: 20, z0: -20, z1: -D / 2 }); if (floor !== 2) Z.solids.push({ x0: -20, x1: -1.05, z0: D / 2, z1: 20 }, { x0: 1.05, x1: 20, z0: D / 2, z1: 20 }); if (two) Z.solids.push(floor === 1 ? { x0: W / 2 - .05, x1: W / 2 + .1, z0: -20, z1: zs + .1 } : { x0: W / 2 - .05, x1: W / 2 + .1, z0: hz, z1: 20 });
    const L0 = home[K.put], on = new Map(); L0.forEach((p, i) => { const R = MV.deckAt(L0, p[0], p[1], p[2], i); if (R) on.set(i, R); }); Z.tops = MV.deckTops(L0);   // 상 위에 놓인 것 → 그 상
    L0.forEach(([id, x, z, r], i) => {
      const it = MV.item(id), m = MV.makeItem(id, MV.petLookOf(home, id)), R = on.get(i); if (it.flakes) MV.hangFlakes(m, home.sn); place(m, it, x, z, r, R?.y); things.add(m); items.push(m); alive(it, m, x, z, r, i); if (!it.wall && !it.pet) { const p = R ? L0[R.i] : L0[i], [w, d] = size(MV.item(p[0]), p[3]); Z.boxes.set(i, { x: p[1], z: p[2], w, d }); } if (R) { if (it.touch) Z.spots[Z.spots.length - 1].r = 1.1 + Math.max(R.w, R.d) / 2; return; } if (MV.ROAM?.[id]) { Z.pets.push({ id, x, z, r, m }); if (MV.ROAM[id].flat) return; } const wq = it.wall ? side(r) : r, wx = it.wall && wq ? wq === 1 ? -W / 2 : W / 2 : x, wz = !it.wall ? z : wq ? x : -D / 2;   // 벽에 거는 기구(클라이밍 벽)는 그 벽 앞에서 올라갑니다. 계단 너머의 벽이면 쓸 수 없습니다
      if (it.fit !== undefined && !(it.wall && wq === 3 && two)) Z.seats.push(Object.assign(MV.fitSeat(it, m, wx, wz, wq, (a, b) => turn(a, b, wq), (a, b) => [clamp(a, -W / 2 + .4, W / 2 - .4), clamp(b, -D / 2 + .4, D / 2 - .7)]), { i, nm: it.n })); (it.ways || []).forEach(w => Z.seats.push(Object.assign(MV.fitSeat({ fit: w }, m, x, z, r, (a, b) => turn(a, b, r), (a, b) => [clamp(a, -W / 2 + .4, W / 2 - .4), clamp(b, -D / 2 + .4, D / 2 - .7)]), { i, nm: it.n }))); if (it.room) { const p = Z.bathAt; if (p) Z.spots.push({ i, nm: it.n, x: p.x, z: p.z, r: 1.2, act: 'bath', label: '화장실 들어가기' }); } if (it.wall || it.rug) return;
      const [w, d] = size(it, r), tiny = id === 'cushion' || it.soft || (it.fit !== undefined && MV.FITS[it.fit].soft); if (!tiny) Z.solids.push({ x0: x - w / 2 + .06, x1: x + w / 2 - .06, z0: z - d / 2 + .06, z1: z + d / 2 - .06 });
      (it.seat || []).forEach(([a, b, ry, h]) => { const [sx, sz] = turn(a, b, r), dir = ry + r * PI / 2, out = (Math.abs(Math.sin(ry)) > .5 ? it.w / 2 - Math.abs(a) : it.d / 2 - b) + .45, ex = x + sx + Math.sin(dir) * out, ez = z + sz + Math.cos(dir) * out; if (it.seat.length > 3 && (Math.abs(ex) > W / 2 - .15 || ez < -D / 2 + .15)) return; Z.seats.push({ i, nm: it.n, x: x + sx, z: z + sz, h, ry: dir, reach: it.reach, ox: clamp(x + sx + Math.sin(dir) * out, -W / 2 + .4, W / 2 - .4), oz: clamp(z + sz + Math.cos(dir) * out, -D / 2 + .4, D / 2 - .7) }); });
    });
    /* 음식을 먹는 자리: 벽이나 다른 소품에 막힌 쪽은 뺍니다. 모두 막혔으면 가장 덜 막힌 한 곳만 남깁니다 */
    const off = new Map(Z.seats.filter(s => s.side).map(s => { const x = s.px ?? s.x, z = s.pz ?? s.z, q = MV.collide({ x, z }, .24, Z.solids); return [s, Math.hypot(clamp(q.x, -W / 2 + .3, W / 2 - .3) - x, clamp(q.z, -D / 2 + .3, D / 2 - .25) - z)]; })), low = new Map(); off.forEach((d, s) => low.set(s.i, Math.min(low.get(s.i) ?? 9, d)));
    /* 먹는 모습이 보이게: 앞이나 옆을 보고 앉을 자리가 있으면, 화면에 등을 돌리는 자리는 뺍니다 */
    const seen = s => Math.cos(s.ry + s.face), shown = new Set(Z.seats.filter(s => s.side && off.get(s) < .06 && seen(s) > -.2).map(s => s.i)); off.forEach((d, s) => { if (s.floor || s.stay) s.dim = seen(s) < -.5; else if (shown.has(s.i) && seen(s) < -.5) off.set(s, 9); });
    for (let k = Z.seats.length - 1; k >= 0; k--) { const s = Z.seats[k]; if (!s.side || off.get(s) < .06) continue; if (low.get(s.i) < .06 || off.get(s) > low.get(s.i)) Z.seats.splice(k, 1); else low.set(s.i, -1); }
    tidy(new Set([...on.values()].map(R => R.i))); MV.tableSeats(Z, L0, items, on);
  };
  return Z;
};

/* 다른 모양의 집으로 바꿀 때: 새 방에 들어가는 소품만 남깁니다. 나머지는 놓지 않은 것이 되어 보관함에 들어갑니다. */
MV.refit = (h, k) => {
  const M = MV.HOMES[k], fit = (list, room, floor) => !room ? [] : (list || []).slice(0, MV.maxPut(k)).filter(([id, x, z, r]) => { const it = MV.item(id), [W, D] = room, e = .02; if (it.wall) return !wallBad(id, x, z, r, W, D, !!M.up, floor); const [w, d] = size(it, r); if (Math.abs(x) + w / 2 > W / 2 + e || Math.abs(z) + d / 2 > D / 2 + e) return false; return it.rug || !((floor === 1 && Math.abs(x) - w / 2 < .85 && z + d / 2 > D / 2 - 1.3) || (M.up && x + w / 2 > W / 2 - .8 && (floor === 2 ? z - d / 2 < -D / 2 + 1.5 : z + d / 2 > zs + .1 && z - d / 2 < zs + 1.3))); });
  const put = fit(h.put, M.room, 1), put2 = fit(h.put2, M.up, 2); return { put, put2, lost: h.put.length + (h.put2 || []).length - put.length - put2.length };
};

/* 방에 들어가 보지 않고 빈 자리 찾기(바닥에 놓는 것만). 가운데에서 가까운 곳부터 봅니다. */
MV.freeSpot = (h, floor, id, rank = p => Math.hypot(...p)) => {
  const M = MV.HOMES[h.k], room = floor === 2 ? M.up : M.room, list = (floor === 2 ? h.put2 : h.put) || [], it = MV.item(id); if (!room) return null; const [W, D] = room, e = .02, w = it.w, d = it.d, c = [];
  for (let x = -Math.floor(W / 2 * 4) / 4; x <= W / 2; x += .25) for (let z = -Math.floor(D / 2 * 4) / 4; z <= D / 2; z += .25) { if (Math.abs(x) + w / 2 > W / 2 + e || Math.abs(z) + d / 2 > D / 2 + e || (floor === 1 && Math.abs(x) - w / 2 < .85 && z + d / 2 > D / 2 - 1.3) || (M.up && x + w / 2 > W / 2 - .8 && (floor === 2 ? z - d / 2 < -D / 2 + 1.5 : z + d / 2 > zs + .1 && z - d / 2 < zs + 1.3))) continue; c.push([x, z]); }
  return c.map(p => [p, rank(p, W, D)]).sort((a, b) => a[1] - b[1]).map(e => e[0]).find(([x, z]) => !list.some(p => { const o = MV.item(p[0]); if (o.wall || o.rug) return false; const [a, b] = size(o, p[3]); return Math.abs(p[1] - x) < (a + w) / 2 - e && Math.abs(p[2] - z) < (b + d) / 2 - e; })) || null;
};

/* ---------- 작은 그림 ---------- 가게와 집 짓기 창에 쓰는 3D 미리 보기 */
let tr = null, trT = 0; const shots = new Map();
/* 그리기 장치를 하나 더 쓰는 것이라, 한동안 쓰지 않으면 돌려줍니다 */
const rest = () => { clearTimeout(trT); trT = setTimeout(() => { if (!tr) return; const { r } = tr; tr = null; r.dispose(); r.forceContextLoss(); }, 40000); };
MV.shot = (key, make, w = 180, h = 150, up = .36) => {
  if (key && shots.has(key)) return shots.get(key); let url = '';
  try {
    if (!tr) { const r = new T.WebGLRenderer({ antialias: true, alpha: true }), s = new T.Scene(), l = new T.DirectionalLight('#fff5e2', 2.4), c = new T.PerspectiveCamera(24, 1, .1, 200); l.position.set(-3, 6, 5); s.add(l, new T.HemisphereLight('#ffffff', '#d3c2a4', 2.1)); tr = { r, s, c }; }
    const { r, s, c } = tr, o = make(), b = new T.Box3().setFromObject(o), q = b.getCenter(new T.Vector3()), R = b.getBoundingSphere(new T.Sphere()).radius; r.setSize(w, h, false); c.aspect = w / h; c.updateProjectionMatrix(); const tall = b.max.y - b.min.y > 1.5 * Math.max(b.max.x - b.min.x, b.max.z - b.min.z), dist = R / Math.sin(12 * PI / 180) * (tall ? 1.05 : .92); c.position.set(q.x + dist * .42, q.y + dist * up, q.z + dist * .83); c.lookAt(q); s.add(o); r.render(s, c); url = r.domElement.toDataURL(); s.remove(o); rest();
  } catch {} if (key) shots.set(key, url); return url;
};
/* 얼굴 그림: 지난 대화와 방명록에서 씁니다. 같은 모습은 한 번만 그려서 기기에 기억해 두고, 지금 화면에 보이는 것부터, 그다음은 나중에 부탁한 것부터 그립니다.
 * 모습의 생김새가 바뀌는 판이 나오면 FV를 올려서 예전 그림을 버립니다 */
const FV = 1, FK = 'math-village-faces', FMAX = 48, faces = new Map(), hope = new Map(); let faceT = 0, dirty = false; try { const s = JSON.parse(localStorage.getItem(FK) || '0'); if (s && s.v === FV && Array.isArray(s.f)) s.f.forEach(([k, u]) => { if (/^[\d.]+$/.test(k) && /^data:image\/(webp|png);base64,/.test(u)) faces.set(k, u); }); } catch {}
const faceKey = a => ['sp', 'fur', 'top', 'sym', 'acc', 'cl', 'hr', 'hc'].map(k => a[k] || 0).join('.'), draw1 = a => { const u = MV.shot('', () => new MV.Avatar(a).root, 200, 200, .16); if (!u) return ''; try { const w = tr.r.domElement.toDataURL('image/webp', .86); return w.startsWith('data:image/webp') ? w : u; } catch { return u; } };
const faceKeep = () => { if (!dirty) return; dirty = false; for (let n = FMAX; n > 4; n = n >> 1) try { localStorage.setItem(FK, JSON.stringify({ v: FV, f: [...faces].slice(-n) })); return; } catch {} };
const faceTick = () => { faceT = 0; const seen = i => { if (!i.isConnected) return false; const b = i.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; }, ks = [...hope.keys()], k = ks.find(k => hope.get(k).imgs.some(seen)) ?? ks.pop(); if (k === undefined) { faceKeep(); return; } const q = hope.get(k); hope.delete(k); const on = q.imgs.filter(i => i.isConnected); if (on.length || q.warm) { const u = draw1(q.look); if (u) { faces.set(k, u); dirty = true; on.forEach(i => { i.src = u; }); } } faceT = setTimeout(faceTick, 12); };
/* img가 없으면 미리 그려 두기만 합니다 */
MV.face = (img, look) => { const k = faceKey(look), u = faces.get(k); if (u) { if (img) img.src = u; faces.delete(k); faces.set(k, u); return; } const q = hope.get(k) || { look, imgs: [], warm: false }; if (img) q.imgs.push(img); else q.warm = true; hope.delete(k); hope.set(k, q); faceT ||= setTimeout(faceTick, 0); };
/* 가게 그림은 하나씩 차례로 그려서 창이 멈칫하지 않게 합니다 */
let wait = [], shotT = 0; const tick = () => { shotT = 0; const end = performance.now() + 12; while (wait.length && performance.now() < end) { const [img, id] = wait.shift(); if (img.isConnected) img.src = MV.itemShot(id); } if (wait.length) shotT = setTimeout(tick, 16); };
MV.lazyShot = (img, id) => { if (shots.has(id)) { img.src = shots.get(id); return; } wait.push([img, id]); shotT ||= setTimeout(tick, 0); };
MV.itemShot = id => { const it = MV.item(id); if (it.paper) return MV.shot(id, () => { const m = new T.Mesh(rbox(3, 2.4, .1, .05), surface(id, 1, 1)); const p = new T.Mesh(new T.PlaneGeometry(3, 2.4), surface(id, 3, 2.4)); p.position.z = .06; m.material = new T.MeshLambertMaterial({ color: '#e9d3ab' }); const g = new T.Group(); g.add(m, p); return g; }); return MV.shot(id, () => MV.makeItem(id), 180, 150, it.rug ? .95 : .36); };
})();
