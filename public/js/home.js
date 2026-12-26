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
  const M = MV.HOMES[h.k], { w, d } = M, W = MV.WALLS[h.wl], R = MV.ROOFS[h.rf], k = new Kit(), g = new T.Group(), f = d / 2, panes = []; let rear = 0; const shape = MV.SHAPES?.[h.k];
  const door = (y = 0) => { k.add(rbox(1.36, 2.12, .18, .08), cream, { y: y + 1.12, z: f }); k.add(rbox(1.08, 1.9, .2, .06), R, { y: y + 1.03, z: f + .03 }); k.add(torus(.2, .03, 8, 20), yel, { y: y + 1.5, z: f + .14 }); panes.push([.17, 0, y + 1.5, f + .142, 1]); k.add(ball(.055, 8, 6), yel, { x: .38, y: y + .98, z: f + .17 }); k.add(rbox(1.6, .14, .8, .05), '#e2bd95', { y: .09, z: f + .45 }); };
  const win = (x, y, ww = 1, hh = 1) => { k.add(rbox(ww + .24, hh + .24, .14, .05), cream, { x, y, z: f }); panes.push([ww, x, y, f + .08, 0, hh, rear]); k.add(rbox(.07, hh, .1, .02), cream, { x, y, z: f + .06 }); k.add(rbox(ww, .07, .1, .02), cream, { x, y, z: f + .06 }); k.add(rbox(ww + .3, .16, .34, .05), wood, { x, y: y - hh / 2 - .18, z: f + .16 }); for (let i = 0; i < 4; i++) { const q = x + (i - 1.5) * ww / 4; k.add(ball(.11, 7, 5), '#4fa84d', { x: q, y: y - hh / 2 - .06, z: f + .2, top: '#86cf62' }); k.add(ball(.055, 6, 5), ['#ff8fab', '#ffd34f', '#fff', '#ff8fab'][i], { x: q, y: y - hh / 2 + .05, z: f + .24 }); } };
  if (shape) shape(k, { w, d, f, W, R, shade, tri, door, pane: p => panes.push(p), win: (...a) => win(...a), gable }); else k.add(rbox(w + .3, .24, d + .3, .08), '#c9ab8a', { y: .1 });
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
  const body = k.mesh(MV.outdoor(MV.paint().clone(), '', 0, 1)); g.add(body); const gm = new T.MeshBasicMaterial({ color: '#bfe6f2' });
  panes.forEach(p => { if (Array.isArray(p)) return; const m = new T.Mesh(p.round ? new T.CircleGeometry(p.a, 24) : p.tri ? new T.ShapeGeometry(new T.Shape([new T.Vector2(-p.tri[0], 0), new T.Vector2(p.tri[0], 0), new T.Vector2(0, p.tri[1])])) : new T.PlaneGeometry(p.a, p.b), gm); m.rotation.set(p.rx || 0, p.ry || 0, 0); m.position.set(p.x, p.y, p.z); g.add(m); });
  panes.filter(Array.isArray).forEach(([a, x, y, z, round, b, back]) => { const m = new T.Mesh(round ? new T.CircleGeometry(a, 24) : new T.PlaneGeometry(a, b), gm); m.position.set(back ? -x : x, y, back ? -z : z); if (back) m.rotation.y = PI; g.add(m); });
  g.userData.mats = [body.material, gm]; g.userData.glass = gm; return g;
};
MV.buildOut = buildOut;
MV.homeBox = (p, h) => { const { w, d } = MV.HOMES[h.k], z = p.z - .8; return { x: p.x, z, w, d, front: z + d / 2 }; };
/* 마당: 울타리, 우체통, 꽃 */
MV.buildYard = (p, h) => {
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
const surface = (id, w, h) => { if (!paperMat.has(id)) paperMat.set(id, MV.canvasTex(256, 256, MV.PAPER[id][0], true)); const t = paperMat.get(id).clone(); t.needsUpdate = true; const s = MV.PAPER[id][1]; t.repeat.set(w / s, h / s); return new T.MeshLambertMaterial({ map: t }); };
const turn = (x, z, r) => r === 0 ? [x, z] : r === 1 ? [z, -x] : r === 2 ? [-x, -z] : [-z, x];   // y축으로 90도씩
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
const range = id => { const it = MV.item(id), [a, b] = tall(id); return [Math.min(0, .34 - it.y - a), Math.max(0, WH - .12 - it.y - b)]; };
/* 옆벽 창문의 가운데. 2층집 1층의 오른쪽 창문은 계단을 피해 앞쪽에 있습니다. */
const winAt = (right, two, floor) => right && two && floor === 1 ? zs + 1.25 : -.4;
/* 이 벽의 이 자리에 걸 수 없는 까닭: edge 벽 밖, win 창문, stair 계단. 걸 수 있으면 빈 글자 */
const wallBad = (id, x, z, r, W, D, two, floor) => {
  const it = MV.item(id), q = side(r), [a, b] = tall(id), lo = it.y + z + a, hi = it.y + z + b, w = it.w / 2; if (Math.abs(x) + w > (q ? D : W) / 2 + .02) return 'edge'; if (!q) return '';
  if (Math.abs(x - winAt(q === 3, two, floor)) < w + 1 && lo < 3.1 && hi > 1.5) return 'win';
  if (q === 3 && two && floor === 1 && lo < (x - w > zs ? 0 : UPH * clamp((zs - x + w) / (zs + D / 2 - .9), 0, 1) + .4)) return 'stair'; return '';
};
MV.buildHome = (plot, opt, floor = 1) => {
  const K = floor === 2 ? { put: 'put2', wp: 'wp2', fl: 'fl2' } : { put: 'put', wp: 'wp', fl: 'fl' }; let two = false, X1 = 4, zt = -3, hz = -2.5;
  const scene = new T.Scene(); scene.background = new T.Color('#123840'); let home = null, D = 7, W = 8, room = null, items = [], lives = [];
  const amb = new T.HemisphereLight('#fff6e8', '#c9a684', 2.2), sun = new T.DirectionalLight('#ffeacb', 1.8); sun.position.set(-6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 2, far: 36 }); scene.add(amb, sun, sun.target);
  const things = new T.Group(); scene.add(things); const skyM = new T.MeshBasicMaterial({ color: '#a9defa' });
  const mark = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: '#2ec4a6', transparent: true, opacity: .5, depthWrite: false })); mark.visible = false; scene.add(mark); let ghost = null;
  const Z = {
    id: (floor === 2 ? 'u' : 'h') + plot, plot, floor, K, name: '', get bay() { return two ? BAY : 0; }, get foot() { return { x: W / 2 + BAY / 2, z: zs + .95, ry: 0 }; }, scene, solids: [], spots: [], seats: [], pets: [], owner: null, get home() { return home; }, get size() { return [W, D]; },
    spawn: { x: 0, z: 2, ry: PI }, ground: (x, z) => !two || x < W / 2 ? 0 : floor === 2 ? -UPH * clamp((z - hz) / 4.4, 0, 1) : UPH * clamp((zs - z) / (zs - zt), 0, 1), bound: p => { p.z = Math.min(p.z, D / 2 - .1); },
    door: p => two && p.x > W / 2 + .2 && (floor === 2 ? p.z > hz + 1.1 : p.z < zt + .7) ? (floor === 2 ? 'h' : 'u') + plot : floor === 1 && Math.abs(p.x) < 1 && p.z > D / 2 - .5 ? 'v' : null, doorAt: { x: 0, z: D / 2 },
    light: hour => { const d = MV.daylight(hour); skyM.color.copy(d.top).lerp(d.low, .45); sun.intensity = lerp(1.85, 1.4, d.glow); amb.intensity = lerp(2.2, 1.95, d.glow); },
    /* 저절로 움직이는 소품. 시각은 서버에 맞추어 놀러 온 친구에게도 같은 모습으로 보입니다 */
    update() { const now = (Date.now() + MV.clockGap) / 1000, t = now % 86400; lives.forEach(([it, q, s]) => it.live(q, t, now - s.at)); },
    set(owner, h) {
      Z.owner = owner; Z.name = `${MV.homeName(owner, '')}${floor === 2 ? ' 2층' : ''}`; const key = h => h && [h.k, h.rf, h[K.wp], h[K.fl]].join(), old = key(home), M = MV.HOMES[h.k]; home = h; [W, D] = floor === 2 ? M.up : M.room; two = !!M.up; X1 = W / 2 + (two ? BAY : 0); zt = -D / 2 + .9; hz = -D / 2 + 1.5; Z.spots.length = 0;
      if (floor === 2) { Z.spawn = { x: W / 2 + BAY / 2, z: -D / 2 + .7, ry: -PI / 2 }; Z.spots.push({ x: W / 2 + .2, z: hz - .8, r: 1.5, act: 'down', label: '1층으로 내려가기' }); }
      else { Z.spawn = { x: 0, z: D / 2 - 1.5, ry: PI }; Z.spots.push({ x: 1.8, z: D / 2 - .7, r: 2.2, act: 'mail', plot }); if (two) Z.spots.push({ x: W / 2 + .3, z: zs + .9, r: 1.8, act: 'up', label: '2층으로 올라가기' }); }
      if (key(h) !== old) shell(); fill();
    },
    /* 벽에 걸 수 없는 까닭. wallBad의 까닭에 더해, 다른 장식과 겹치면 on */
    why(id, x, z, r, skip = -1) {
      const bad = wallBad(id, x, z, r, W, D, two, floor); if (bad) return bad; const it = MV.item(id), [a, b] = tall(id), y = it.y + z;
      return home[K.put].some((p, i) => { const o = MV.item(p[0]); if (i === skip || !o.wall || side(p[3]) !== side(r) || Math.abs(p[1] - x) >= (o.w + it.w) / 2 - .02) return false; const [c, d] = tall(p[0]), Y = o.y + p[2]; return y + a < Y + d - .12 && Y + c < y + b - .12; }) ? 'on' : '';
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
      const [w, d] = size(it, r); if (Math.abs(x) + w / 2 > W / 2 + e || Math.abs(z) + d / 2 > D / 2 + e) return false; if (it.rug) return true; if (floor === 1 && Math.abs(x) - w / 2 < .85 && z + d / 2 > D / 2 - 1.3) return false;
      if (two && x + w / 2 > W / 2 - .8 && (floor === 2 ? z - d / 2 < hz : z + d / 2 > zs + .1 && z - d / 2 < zs + 1.3)) return false;   // 계단 앞은 비워 둡니다
      return !home[K.put].some((p, i) => { const o = MV.item(p[0]); if (i === skip || o.wall || o.rug) return false; const [a, b] = size(o, p[3]); return Math.abs(p[1] - x) < (a + w) / 2 - e && Math.abs(p[2] - z) < (b + d) / 2 - e; });
    },
    /* 놓기 전 미리 보기 */
    ghost(id, x, z, r, ok, skip = -1) {
      items.forEach((m, i) => { m.visible = i !== skip; }); if (ghost && ghost.userData.id !== id) { scene.remove(ghost); ghost = null; } mark.visible = !!id; if (!id) { if (ghost) { scene.remove(ghost); ghost = null; } return; }
      if (!ghost) { ghost = MV.makeItem(id, MV.petLookOf(home, id)); ghost.userData.id = id; scene.add(ghost); } const it = MV.item(id); place(ghost, it, x, z, r); if (!it.wall) ghost.position.y = .06; mark.material.color.set(ok ? '#2ec4a6' : '#ff5a4a');
      if (it.wall) { const [a, b] = tall(id), q = side(r); mark.rotation.set(0, ghost.rotation.y, 0); mark.scale.set(it.w + .2, b - a + .2, 1); mark.position.copy(ghost.position); mark.position.y += (a + b) / 2; if (q) mark.position.x += q === 1 ? -.008 : .008; else mark.position.z -= .008; } else { const [w, d] = size(it, r); mark.rotation.set(-PI / 2, 0, 0); mark.scale.set(w, d, 1); mark.position.set(x, .035, z); }
    },
    /* 누른 소품: 번호와 누른 곳. 돌아다니는 동물 친구는 따로 찾으므로(roam.js) 뺍니다. */
    hitItem(ray) { let best = null; items.forEach((m, i) => { if (MV.ROAM?.[home[K.put][i][0]]) return; const h = ray.intersectObject(m, true)[0]; if (h && (!best || h.distance < best.d)) best = { i, d: h.distance, x: h.point.x, z: h.point.z }; }); return best; },
    pick(ray, cam) { let best = -1, bd = 1e9; items.forEach((m, i) => { const h = ray.intersectObject(m, true)[0]; if (h && h.distance < bd - (MV.item(home[K.put][i][0]).rug ? .5 : 0)) { bd = h.distance; best = i; } });
      /* 옆벽에 건 것은 비스듬해서 누르기 어려우니, 아무것도 누르지 못했으면 화면에서 가까운 것을 고릅니다 */
      if (best < 0 && cam) { const p = new T.Vector3().copy(ray.ray.direction).add(ray.ray.origin).project(cam), v = new T.Vector3(); let near = 26; items.forEach((m, i) => { const [id, , , r] = home[K.put][i]; if (!MV.item(id).wall || !side(r)) return; const [a, b] = tall(id); v.copy(m.position); v.y += (a + b) / 2; v.project(cam); const q = Math.hypot((v.x - p.x) * innerWidth / 2, (v.y - p.y) * innerHeight / 2); if (q < near) { near = q; best = i; } }); }
      return best;
    },
    clampTo(id, x, z, r) { const it = MV.item(id), s = v => Math.round(v * 4) / 4; if (it.wall) { const m = (side(r) ? D : W) / 2 - it.w / 2, [a, b] = range(id); return [clamp(s(x), -m, m), clamp(s(z), a, b)]; } const [w, d] = size(it, r); return [clamp(s(x), -(W - w) / 2, (W - w) / 2), clamp(s(z), -(D - d) / 2, (D - d) / 2)]; },
  };
  const place = (m, it, x, z, r) => { if (it.wall) { const q = side(r), [a, b] = range(it.id), y = it.y + clamp(z, a, b); m.position.set(q === 1 ? -W / 2 + .02 : q ? X1 - .02 : x, y, q ? x : -D / 2 + .02); m.rotation.y = q === 1 ? PI / 2 : q ? -PI / 2 : 0; } else { m.position.set(x, 0, z); m.rotation.y = r * PI / 2; } };
  /* 계단. 1층에서는 뒤로 갈수록 올라가고, 2층에서는 뒤쪽 층계참에서 앞으로 내려가는 구멍이 보입니다. */
  const stairs = k => {
    const x = W / 2 + BAY / 2, R = MV.ROOFS[home.rf], n = 9, step = (i, y, z, l, h0) => { const h = y - h0; k.add(rbox(BAY - .06, h, l, .03), i % 2 ? '#e8c79a' : '#dfb985', { x, y: h0 + h / 2, z }); k.add(rbox(BAY, .07, l + .08, .03), '#a9714b', { x, y: y + .015, z: z + .03 }); k.add(rbox(.95, .02, l + .02, .01), R, { x, y: y + .06, z: z + .02 }); };
    const post = (px, y, z, h = .95) => { k.add(cyl(.045, .05, h, 8), cream, { x: px, y: y + h / 2, z }); k.add(ball(.075, 9, 7), yel, { x: px, y: y + h + .03, z }); }, rail = (a, b) => { const v = new T.Vector3().subVectors(b, a), q = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize())); k.add(caps(.055, v.length()), '#a9714b', { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2, rx: q.x, ry: q.y, rz: q.z }); }, V = (a, b, c) => new T.Vector3(a, b, c), px = W / 2 + .02;
    if (floor === 1) {
      const l = (zs - zt) / n; for (let i = 0; i < n; i++) step(i, (i + 1) / n * UPH, zs - (i + .5) * l, l, 0); k.add(rbox(BAY, UPH, zt + D / 2, .03), '#dfb985', { x, y: UPH / 2, z: (zt - D / 2) / 2 }); k.add(rbox(BAY, .08, zt + D / 2 + .06, .03), '#a9714b', { x, y: UPH + .02, z: (zt - D / 2) / 2 + .03 });
      for (let i = 0; i <= 4; i++) { const t = i / 4; post(px, UPH * t, zs + .1 - (zs - zt) * t); } rail(V(px, .92, zs + .1), V(px, UPH + .92, zt + .1));
    } else {
      const N = 7, l = .489, dh = UPH / 9; for (let i = 0; i < N && hz + (i + 1) * l < D / 2 + .1; i++) step(i, -(i + 1) * dh, hz + (i + .5) * l, l, -(i + 1) * dh - .5); k.add(rbox(BAY, .34, .12, .03), '#a9714b', { x, y: -.17, z: hz - .04 }); [W / 2 - .06, X1].forEach(q => k.add(rbox(.12, 2.6, D / 2 - hz, .03), '#c79c6d', { x: q, y: -1.31, z: (D / 2 + hz) / 2 }));
      const m = Math.max(3, Math.round((D / 2 - hz) / 1.1)); for (let i = 0; i <= m; i++) post(px, 0, hz + .08 + (D / 2 - hz - .16) * i / m); rail(V(px, .92, hz + .08), V(px, .92, D / 2 - .08));
    }
    const label = floor === 1 ? '2층 ↑' : '1층 ↓'; room.add(MV.panel(MV.canvasTex(256, 110, (g, w, h) => { g.fillStyle = '#fff3d6'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 24); g.fill(); g.strokeStyle = R; g.lineWidth = 8; g.stroke(); g.fillStyle = '#7c4b33'; g.font = `62px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, w / 2, h / 2 + 4); }), 1.15, .49, floor === 1 ? { x, y: UPH + .95 > WH - .3 ? WH - .55 : UPH + .95, z: -D / 2 + .06, clear: 1 } : { x, y: 3.1, z: -D / 2 + .06, clear: 1 }));
  };
  const shell = () => {
    if (room) { scene.remove(room); room.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== MV.paint() && o.material !== skyM) { o.material.map?.dispose(); o.material.dispose(); } } }); } room = new T.Group(); scene.add(room);
    const pl = (w, h, m, x, y, z, rx, ry) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); q.receiveShadow = true; room.add(q); };
    const wp = home[K.wp], fl = home[K.fl], bw = X1 + W / 2, bx = (X1 - W / 2) / 2; pl(W, D, surface(fl, W, D), 0, 0, 0, -PI / 2, 0); pl(bw, WH, surface(wp, bw, WH), bx, WH / 2, -D / 2, 0, 0); pl(D, WH, surface(wp, D, WH), -W / 2, WH / 2, 0, 0, PI / 2); pl(D, WH, surface(wp, D, WH), X1, WH / 2, 0, 0, -PI / 2);
    if (two) { const l = floor === 2 ? hz + D / 2 : D; pl(BAY, l, surface(fl, BAY, l), W / 2 + BAY / 2, 0, -D / 2 + l / 2, -PI / 2, 0); }
    const k = new Kit(), base = (w, x, z, ry) => k.at(x, 0, z, ry, 1, k => { k.add(rbox(w, .3, .1, .03), cream, { y: .15, z: .04 }); k.add(rbox(w, .2, .16, .05), cream, { y: WH, z: .02 }); }); base(bw, bx, -D / 2, 0); base(D, -W / 2, 0, PI / 2); base(D, X1, 0, -PI / 2); if (two) stairs(k);
    if (floor === 2 && two) { k.add(rbox(W + .3, .4, .3, .05), wood, { x: -.1, y: -.2, z: D / 2 + .15 }); } else k.add(rbox(bw + .5, .4, .3, .05), wood, { x: bx, y: -.2, z: D / 2 + .15 }); [-1, 1].forEach(s => { const wx = s < 0 ? -W / 2 : X1, wz = s > 0 && two && floor === 1 ? zs + 1.25 : -.4; k.add(rbox(.24, WH + .1, D + .3, .05), '#e9d3ab', { x: wx + s * .14, y: WH / 2 }); k.at(wx, 2.3, wz, -s * PI / 2, 1, k => { k.add(rbox(1.7, 1.5, .1, .05), cream, { z: .02 }); k.add(rbox(1.9, .1, .3, .03), cream, { y: -.8, z: .12 }); [-1, 1].forEach(q => k.add(rbox(.3, 1.7, .12, .05), MV.ROOFS[home.rf], { x: q * .92, z: .1 })); k.add(rbox(.07, 1.3, .06, .02), cream, { z: .08 }); }); const m = new T.Mesh(new T.PlaneGeometry(1.4, 1.22), skyM); m.position.set(wx - s * .08, 2.3, wz); m.rotation.y = -s * PI / 2; room.add(m); }); k.add(rbox(bw + .5, WH + .1, .2, .05), '#e9d3ab', { x: bx, y: WH / 2, z: -D / 2 - .13 });
    if (floor === 2) { room.add(k.mesh()); return; }
    /* 문 옆의 방명록 책상. 소품을 놓는 바닥 바깥에 있어서 꾸미기를 가리지 않습니다. */
    if (MV.guestbook) k.at(1.8, 0, D / 2 + .62, 0, 1, k => { k.add(rbox(1.3, .4, .8, .08), wood, { y: -.2 }); k.add(cyl(.26, .3, .06, 20), '#8f5a3d', { y: .03 }); k.add(cyl(.06, .08, .72, 10), '#8f5a3d', { y: .4 }); k.add(rbox(.86, .06, .58, .03), '#a9714b', { y: .8, rx: .3 }); k.add(rbox(.72, .035, .48, .02), '#ff6f59', { y: .85, rx: .3 }); [-1, 1].forEach(s => { k.add(rbox(.33, .035, .43, .012), '#fffdf4', { x: s * .165, y: .885, rx: .3, rz: s * .08 }); for (let i = 0; i < 4; i++) k.add(rbox(.22, .006, .014, .002), '#b9c4c6', { x: s * .165, y: .935 - i * .022, z: -.105 + i * .078, rx: .3, rz: s * .08 }); }); k.add(cyl(.014, .014, .3, 6), '#ffc145', { x: .3, y: .96, z: .02, rz: -.9, rx: .3 }); k.add(cyl(.07, .055, .14, 12), '#2c918b', { x: -.53, y: .07, z: .1 }); [0, 1, 2].forEach(i => k.add(ball(.05, 8, 6), ['#ff8fab', '#ffd34f', '#fff'][i], { x: -.53 + Math.cos(i * 2.1) * .05, y: .2, z: .1 + Math.sin(i * 2.1) * .05 })); });
    room.add(k.mesh()); if (MV.guestbook) room.add(MV.panel(MV.canvasTex(240, 84, (g, w, h) => { g.fillStyle = '#fff3d6'; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 18); g.fill(); g.strokeStyle = '#8f5a3d'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#7c4b33'; g.font = `50px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('방명록', w / 2, h / 2 + 2); }), .8, .28, { x: 1.8, y: .56, z: D / 2 + .98, clear: 1 })); room.add(MV.panel(MV.canvasTex(320, 150, (g, w, h) => { g.fillStyle = '#d9543f'; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 24); g.fill(); g.strokeStyle = '#fff3d6'; g.lineWidth = 6; g.beginPath(); g.roundRect(15, 15, w - 30, h - 30, 16); g.stroke(); g.fillStyle = '#fff'; g.font = `48px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('나가는 곳', w / 2, h / 2 + 3); }), 1.7, .8, { y: .03, z: D / 2 - .45, rx: -PI / 2, clear: 1 }));
  };
  /* 움직이는 소품과 눌러 볼 수 있는 소품. poked: 마지막으로 누른 시각(집을 다시 그려도 이어집니다) */
  const poked = new Map(), alive = (it, m, x, z, r, i) => {
    const key = [it.id, x, z, r].join(), s = poked.get(key) || { at: 0 }; poked.set(key, s);
    if (it.live) { const parts = new Map(); m.traverse(c => { if (c.name) parts.set(c.name, c); }); lives.push([it, n => parts.get(n), s]); }
    if (!it.touch) return; const [w, d] = it.wall ? [it.w, 0] : size(it, r), o = it.touch, q = side(r), far = q === 3 && two;   // 계단 너머의 벽에 건 것은 난간 앞에서 봅니다
    Z.spots.push({ i, nm: it.n, x: !it.wall || !q ? x : q === 1 ? -W / 2 + .5 : W / 2 - .5, z: !it.wall ? z : q ? x : -D / 2 + .5, r: it.wall ? far ? 2 : 1.5 : it.rug ? 1.3 : Math.hypot(w, d) / 2 + .8, label: it.pet ? it.pet.act(MV.petName(home, it.id)) : o.go, item: it.id, run: () => { s.at = (Date.now() + MV.clockGap) / 1000; s.n = (s.n ?? -1) + 1; const t = typeof o.say === 'function' ? o.say(Z) : o.say[s.n % o.say.length], nm = it.pet && home.pets?.[it.id]?.n; MV.ui.toast(nm ? `${nm}: ${t}` : t, 5500); MV.play(o.snd || []); } });
  };
  const fill = () => {
    items.forEach(m => things.remove(m)); items = []; lives = []; Z.seats.length = 0; Z.solids.length = 0; Z.pets = []; Z.boxes = new Map();
    Z.solids.push({ x0: -20, x1: -W / 2, z0: -20, z1: 20 }, { x0: X1, x1: 20, z0: -20, z1: 20 }, { x0: -20, x1: 20, z0: -20, z1: -D / 2 }); if (floor === 1) Z.solids.push({ x0: -20, x1: -1.05, z0: D / 2, z1: 20 }, { x0: 1.05, x1: 20, z0: D / 2, z1: 20 }); if (two) Z.solids.push(floor === 1 ? { x0: W / 2 - .05, x1: W / 2 + .1, z0: -20, z1: zs + .1 } : { x0: W / 2 - .05, x1: W / 2 + .1, z0: hz, z1: 20 });
    home[K.put].forEach(([id, x, z, r], i) => {
      const it = MV.item(id), m = MV.makeItem(id, MV.petLookOf(home, id)); place(m, it, x, z, r); things.add(m); items.push(m); alive(it, m, x, z, r, i); if (!it.wall && !it.pet) { const [w, d] = size(it, r); Z.boxes.set(i, { x, z, w, d }); } if (MV.ROAM?.[id]) { Z.pets.push({ id, x, z, r, m }); if (MV.ROAM[id].flat) return; } if (it.fit !== undefined) Z.seats.push(Object.assign(MV.fitSeat(it, m, x, z, r, (a, b) => turn(a, b, r), (a, b) => [clamp(a, -W / 2 + .4, W / 2 - .4), clamp(b, -D / 2 + .4, D / 2 - .7)]), { i, nm: it.n })); if (it.wall || it.rug) return;
      const [w, d] = size(it, r), tiny = id === 'cushion' || it.soft || (it.fit !== undefined && MV.FITS[it.fit].soft); if (!tiny) Z.solids.push({ x0: x - w / 2 + .06, x1: x + w / 2 - .06, z0: z - d / 2 + .06, z1: z + d / 2 - .06 });
      (it.seat || []).forEach(([a, b, ry, h]) => { const [sx, sz] = turn(a, b, r), dir = ry + r * PI / 2, out = (Math.abs(Math.sin(ry)) > .5 ? it.w / 2 - Math.abs(a) : it.d / 2 - b) + .45, ex = x + sx + Math.sin(dir) * out, ez = z + sz + Math.cos(dir) * out; if (it.seat.length > 3 && (Math.abs(ex) > W / 2 - .15 || ez < -D / 2 + .15)) return; Z.seats.push({ i, nm: it.n, x: x + sx, z: z + sz, h, ry: dir, reach: it.reach, ox: clamp(x + sx + Math.sin(dir) * out, -W / 2 + .4, W / 2 - .4), oz: clamp(z + sz + Math.cos(dir) * out, -D / 2 + .4, D / 2 - .7) }); });
    });
  };
  return Z;
};

/* 다른 모양의 집으로 바꿀 때: 새 방에 들어가는 소품만 남깁니다. 나머지는 놓지 않은 것이 되어 보관함에 들어갑니다. */
MV.refit = (h, k) => {
  const M = MV.HOMES[k], fit = (list, room, floor) => !room ? [] : (list || []).filter(([id, x, z, r]) => { const it = MV.item(id), [W, D] = room, e = .02; if (it.wall) return !wallBad(id, x, z, r, W, D, !!M.up, floor); const [w, d] = size(it, r); if (Math.abs(x) + w / 2 > W / 2 + e || Math.abs(z) + d / 2 > D / 2 + e) return false; return it.rug || !((floor === 1 && Math.abs(x) - w / 2 < .85 && z + d / 2 > D / 2 - 1.3) || (M.up && x + w / 2 > W / 2 - .8 && (floor === 2 ? z - d / 2 < -D / 2 + 1.5 : z + d / 2 > zs + .1 && z - d / 2 < zs + 1.3))); });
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
/* 가게 그림은 하나씩 차례로 그려서 창이 멈칫하지 않게 합니다 */
let wait = [], shotT = 0; const tick = () => { shotT = 0; const end = performance.now() + 12; while (wait.length && performance.now() < end) { const [img, id] = wait.shift(); if (img.isConnected) img.src = MV.itemShot(id); } if (wait.length) shotT = setTimeout(tick, 16); };
MV.lazyShot = (img, id) => { if (shots.has(id)) { img.src = shots.get(id); return; } wait.push([img, id]); shotT ||= setTimeout(tick, 0); };
MV.itemShot = id => { const it = MV.item(id); if (it.paper) return MV.shot(id, () => { const m = new T.Mesh(rbox(3, 2.4, .1, .05), surface(id, 1, 1)); const p = new T.Mesh(new T.PlaneGeometry(3, 2.4), surface(id, 3, 2.4)); p.position.z = .06; m.material = new T.MeshLambertMaterial({ color: '#e9d3ab' }); const g = new T.Group(); g.add(m, p); return g; }); return MV.shot(id, () => MV.makeItem(id), 180, 150, it.rug ? .95 : .36); };
})();
