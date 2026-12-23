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
  const M = MV.HOMES[h.k], { w, d } = M, W = MV.WALLS[h.wl], R = MV.ROOFS[h.rf], k = new Kit(), g = new T.Group(), f = d / 2, panes = []; let rear = 0;
  const door = (y = 0) => { k.add(rbox(1.36, 2.12, .18, .08), cream, { y: y + 1.12, z: f }); k.add(rbox(1.08, 1.9, .2, .06), R, { y: y + 1.03, z: f + .03 }); k.add(torus(.2, .03, 8, 20), yel, { y: y + 1.5, z: f + .14 }); panes.push([.17, 0, y + 1.5, f + .142, 1]); k.add(ball(.055, 8, 6), yel, { x: .38, y: y + .98, z: f + .17 }); k.add(rbox(1.6, .14, .8, .05), '#e2bd95', { y: .09, z: f + .45 }); };
  const win = (x, y, ww = 1, hh = 1) => { k.add(rbox(ww + .24, hh + .24, .14, .05), cream, { x, y, z: f }); panes.push([ww, x, y, f + .08, 0, hh, rear]); k.add(rbox(.07, hh, .1, .02), cream, { x, y, z: f + .06 }); k.add(rbox(ww, .07, .1, .02), cream, { x, y, z: f + .06 }); k.add(rbox(ww + .3, .16, .34, .05), wood, { x, y: y - hh / 2 - .18, z: f + .16 }); for (let i = 0; i < 4; i++) { const q = x + (i - 1.5) * ww / 4; k.add(ball(.11, 7, 5), '#4fa84d', { x: q, y: y - hh / 2 - .06, z: f + .2, top: '#86cf62' }); k.add(ball(.055, 6, 5), ['#ff8fab', '#ffd34f', '#fff', '#ff8fab'][i], { x: q, y: y - hh / 2 + .05, z: f + .24 }); } };
  k.add(rbox(w + .3, .24, d + .3, .08), '#c9ab8a', { y: .1 });
  if (h.k === 0) {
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
  rear = 1; k.at(0, 0, 0, PI, 1, () => { const q = h.k ? 1.6 : 1.3; win(-q, 1.6, h.k ? 1.1 : .8, 1); win(q, 1.6, h.k ? 1.1 : .8, 1); }); rear = 0;
  const body = k.mesh(MV.outdoor(MV.paint().clone(), '', 0, 1)); g.add(body); const gm = new T.MeshBasicMaterial({ color: '#bfe6f2' });
  panes.forEach(([a, x, y, z, round, b, back]) => { const m = new T.Mesh(round ? new T.CircleGeometry(a, 24) : new T.PlaneGeometry(a, b), gm); m.position.set(back ? -x : x, y, back ? -z : z); if (back) m.rotation.y = PI; g.add(m); });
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

MV.buildHome = (plot, opt) => {
  const scene = new T.Scene(); scene.background = new T.Color('#123840'); let home = null, D = 7, W = 8, room = null, items = [];
  const amb = new T.HemisphereLight('#fff6e8', '#c9a684', 2.2), sun = new T.DirectionalLight('#ffeacb', 1.8); sun.position.set(-6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 2, far: 36 }); scene.add(amb, sun, sun.target);
  const things = new T.Group(); scene.add(things); const skyM = new T.MeshBasicMaterial({ color: '#a9defa' });
  const mark = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: '#2ec4a6', transparent: true, opacity: .5, depthWrite: false })); mark.visible = false; scene.add(mark); let ghost = null;
  const Z = {
    id: 'h' + plot, plot, name: '', scene, solids: [], spots: [], seats: [], owner: null, get home() { return home; }, get size() { return [W, D]; },
    spawn: { x: 0, z: 2, ry: PI }, ground: () => 0, bound: p => { p.z = Math.min(p.z, D / 2 - .1); },
    door: p => Math.abs(p.x) < 1 && p.z > D / 2 - .5 ? 'v' : null, doorAt: { x: 0, z: D / 2 },
    light: hour => { const d = MV.daylight(hour); skyM.color.copy(d.top).lerp(d.low, .45); sun.intensity = lerp(1.85, 1.4, d.glow); amb.intensity = lerp(2.2, 1.95, d.glow); }, update() {},
    set(owner, h) {
      Z.owner = owner; Z.name = `${owner.n}네 집`; const key = h => h && [h.k, h.wp, h.fl].join(), old = key(home); home = h; [W, D] = MV.HOMES[h.k].room; Z.spawn = { x: 0, z: D / 2 - 1.5, ry: PI }; Z.spots.length = 0; Z.spots.push({ x: 1.8, z: D / 2 - .7, r: 2.2, act: 'mail', plot });
      if (key(h) !== old) shell(); fill();
    },
    /* 놓을 수 있는 자리인가요? skip은 지금 옮기는 소품의 번호 */
    fits(id, x, z, r, skip = -1) {
      const it = MV.item(id), e = .02; if (it.wall) { if (Math.abs(x) + it.w / 2 > W / 2 + e) return false; return !home.put.some((p, i) => { const o = MV.item(p[0]); return i !== skip && o.wall && Math.abs(o.y - it.y) < .9 && Math.abs(p[1] - x) < (o.w + it.w) / 2 - e; }); }
      const [w, d] = size(it, r); if (Math.abs(x) + w / 2 > W / 2 + e || Math.abs(z) + d / 2 > D / 2 + e) return false; if (it.rug) return true; if (Math.abs(x) - w / 2 < .85 && z + d / 2 > D / 2 - 1.3) return false;
      return !home.put.some((p, i) => { const o = MV.item(p[0]); if (i === skip || o.wall || o.rug) return false; const [a, b] = size(o, p[3]); return Math.abs(p[1] - x) < (a + w) / 2 - e && Math.abs(p[2] - z) < (b + d) / 2 - e; });
    },
    /* 놓기 전 미리 보기 */
    ghost(id, x, z, r, ok, skip = -1) {
      items.forEach((m, i) => { m.visible = i !== skip; }); if (ghost && ghost.userData.id !== id) { scene.remove(ghost); ghost = null; } mark.visible = !!id; if (!id) { if (ghost) { scene.remove(ghost); ghost = null; } return; }
      if (!ghost) { ghost = MV.makeItem(id); ghost.userData.id = id; scene.add(ghost); } const it = MV.item(id); place(ghost, it, x, z, r); if (!it.wall) ghost.position.y = .06; mark.material.color.set(ok ? '#2ec4a6' : '#ff5a4a');
      if (it.wall) { mark.rotation.set(0, 0, 0); mark.scale.set(it.w + .2, 1.5, 1); mark.position.set(x, it.y, -D / 2 + .012); } else { const [w, d] = size(it, r); mark.rotation.set(-PI / 2, 0, 0); mark.scale.set(w, d, 1); mark.position.set(x, .035, z); }
    },
    pick(ray) { let best = -1, bd = 1e9; items.forEach((m, i) => { const h = ray.intersectObject(m, true)[0]; if (h && h.distance < bd - (MV.item(home.put[i][0]).rug ? .5 : 0)) { bd = h.distance; best = i; } }); return best; },
    clampTo(id, x, z, r) { const it = MV.item(id), s = v => Math.round(v * 4) / 4; if (it.wall) { const m = W / 2 - it.w / 2; return [clamp(s(x), -m, m), 0]; } const [w, d] = size(it, r); return [clamp(s(x), -(W - w) / 2, (W - w) / 2), clamp(s(z), -(D - d) / 2, (D - d) / 2)]; },
  };
  const place = (m, it, x, z, r) => { if (it.wall) { m.position.set(x, it.y, -D / 2 + .02); m.rotation.y = 0; } else { m.position.set(x, 0, z); m.rotation.y = r * PI / 2; } };
  const shell = () => {
    if (room) { scene.remove(room); room.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== MV.paint() && o.material !== skyM) { o.material.map?.dispose(); o.material.dispose(); } } }); } room = new T.Group(); scene.add(room);
    const pl = (w, h, m, x, y, z, rx, ry) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); q.receiveShadow = true; room.add(q); };
    pl(W, D, surface(home.fl, W, D), 0, 0, 0, -PI / 2, 0); pl(W, WH, surface(home.wp, W, WH), 0, WH / 2, -D / 2, 0, 0); pl(D, WH, surface(home.wp, D, WH), -W / 2, WH / 2, 0, 0, PI / 2); pl(D, WH, surface(home.wp, D, WH), W / 2, WH / 2, 0, 0, -PI / 2);
    const k = new Kit(), base = (w, x, z, ry) => k.at(x, 0, z, ry, 1, k => { k.add(rbox(w, .3, .1, .03), cream, { y: .15, z: .04 }); k.add(rbox(w, .2, .16, .05), cream, { y: WH, z: .02 }); }); base(W, 0, -D / 2, 0); base(D, -W / 2, 0, PI / 2); base(D, W / 2, 0, -PI / 2);
    k.add(rbox(W + .5, .4, .3, .05), wood, { y: -.2, z: D / 2 + .15 }); [-1, 1].forEach(s => { k.add(rbox(.24, WH + .1, D + .3, .05), '#e9d3ab', { x: s * (W / 2 + .14), y: WH / 2 }); k.at(s * W / 2, 2.3, -.4, -s * PI / 2, 1, k => { k.add(rbox(1.7, 1.5, .1, .05), cream, { z: .02 }); k.add(rbox(1.9, .1, .3, .03), cream, { y: -.8, z: .12 }); [-1, 1].forEach(q => k.add(rbox(.3, 1.7, .12, .05), MV.ROOFS[home.rf], { x: q * .92, z: .1 })); k.add(rbox(.07, 1.3, .06, .02), cream, { z: .08 }); }); const m = new T.Mesh(new T.PlaneGeometry(1.4, 1.22), skyM); m.position.set(s * (W / 2 - .08), 2.3, -.4); m.rotation.y = -s * PI / 2; room.add(m); }); k.add(rbox(W + .5, WH + .1, .2, .05), '#e9d3ab', { y: WH / 2, z: -D / 2 - .13 });
    /* 문 옆의 방명록 책상. 소품을 놓는 바닥 바깥에 있어서 꾸미기를 가리지 않습니다. */
    if (MV.guestbook) k.at(1.8, 0, D / 2 + .62, 0, 1, k => { k.add(rbox(1.3, .4, .8, .08), wood, { y: -.2 }); k.add(cyl(.26, .3, .06, 20), '#8f5a3d', { y: .03 }); k.add(cyl(.06, .08, .72, 10), '#8f5a3d', { y: .4 }); k.add(rbox(.86, .06, .58, .03), '#a9714b', { y: .8, rx: .3 }); k.add(rbox(.72, .035, .48, .02), '#ff6f59', { y: .85, rx: .3 }); [-1, 1].forEach(s => { k.add(rbox(.33, .035, .43, .012), '#fffdf4', { x: s * .165, y: .885, rx: .3, rz: s * .08 }); for (let i = 0; i < 4; i++) k.add(rbox(.22, .006, .014, .002), '#b9c4c6', { x: s * .165, y: .935 - i * .022, z: -.105 + i * .078, rx: .3, rz: s * .08 }); }); k.add(cyl(.014, .014, .3, 6), '#ffc145', { x: .3, y: .96, z: .02, rz: -.9, rx: .3 }); k.add(cyl(.07, .055, .14, 12), '#2c918b', { x: -.53, y: .07, z: .1 }); [0, 1, 2].forEach(i => k.add(ball(.05, 8, 6), ['#ff8fab', '#ffd34f', '#fff'][i], { x: -.53 + Math.cos(i * 2.1) * .05, y: .2, z: .1 + Math.sin(i * 2.1) * .05 })); });
    room.add(k.mesh()); if (MV.guestbook) room.add(MV.panel(MV.canvasTex(240, 84, (g, w, h) => { g.fillStyle = '#fff3d6'; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 18); g.fill(); g.strokeStyle = '#8f5a3d'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#7c4b33'; g.font = `50px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('방명록', w / 2, h / 2 + 2); }), .8, .28, { x: 1.8, y: .56, z: D / 2 + .98, clear: 1 })); room.add(MV.panel(MV.canvasTex(320, 150, (g, w, h) => { g.fillStyle = '#d9543f'; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 24); g.fill(); g.strokeStyle = '#fff3d6'; g.lineWidth = 6; g.beginPath(); g.roundRect(15, 15, w - 30, h - 30, 16); g.stroke(); g.fillStyle = '#fff'; g.font = `48px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('나가는 곳', w / 2, h / 2 + 3); }), 1.7, .8, { y: .03, z: D / 2 - .45, rx: -PI / 2, clear: 1 }));
  };
  const fill = () => {
    items.forEach(m => things.remove(m)); items = []; Z.seats.length = 0; Z.solids.length = 0;
    Z.solids.push({ x0: -20, x1: -W / 2, z0: -20, z1: 20 }, { x0: W / 2, x1: 20, z0: -20, z1: 20 }, { x0: -20, x1: 20, z0: -20, z1: -D / 2 }, { x0: -20, x1: -1.05, z0: D / 2, z1: 20 }, { x0: 1.05, x1: 20, z0: D / 2, z1: 20 });
    home.put.forEach(([id, x, z, r]) => {
      const it = MV.item(id), m = MV.makeItem(id); place(m, it, x, z, r); things.add(m); items.push(m); if (it.wall || it.rug) return;
      const [w, d] = size(it, r), tiny = id === 'cushion'; if (!tiny) Z.solids.push({ x0: x - w / 2 + .06, x1: x + w / 2 - .06, z0: z - d / 2 + .06, z1: z + d / 2 - .06 });
      (it.seat || []).forEach(([a, b, ry, h]) => { const [sx, sz] = turn(a, b, r), dir = ry + r * PI / 2, out = (Math.abs(Math.sin(ry)) > .5 ? it.w / 2 - Math.abs(a) : it.d / 2 - b) + .45; Z.seats.push({ x: x + sx, z: z + sz, h, ry: dir, ox: clamp(x + sx + Math.sin(dir) * out, -W / 2 + .4, W / 2 - .4), oz: clamp(z + sz + Math.cos(dir) * out, -D / 2 + .4, D / 2 - .7) }); });
    });
  };
  return Z;
};

/* ---------- 작은 그림 ---------- 가게와 집 짓기 창에 쓰는 3D 미리 보기 */
let tr = null; const shots = new Map();
MV.shot = (key, make, w = 180, h = 150, up = .36) => {
  if (key && shots.has(key)) return shots.get(key); let url = '';
  try {
    if (!tr) { const r = new T.WebGLRenderer({ antialias: true, alpha: true }), s = new T.Scene(), l = new T.DirectionalLight('#fff5e2', 2.4), c = new T.PerspectiveCamera(24, 1, .1, 200); l.position.set(-3, 6, 5); s.add(l, new T.HemisphereLight('#ffffff', '#d3c2a4', 2.1)); tr = { r, s, c }; }
    const { r, s, c } = tr, o = make(), b = new T.Box3().setFromObject(o), q = b.getCenter(new T.Vector3()), R = b.getBoundingSphere(new T.Sphere()).radius; r.setSize(w, h, false); c.aspect = w / h; c.updateProjectionMatrix(); const dist = R / Math.sin(12 * PI / 180) * .92; c.position.set(q.x + dist * .42, q.y + dist * up, q.z + dist * .83); c.lookAt(q); s.add(o); r.render(s, c); url = r.domElement.toDataURL(); s.remove(o);
  } catch {} if (key) shots.set(key, url); return url;
};
MV.itemShot = id => { const it = MV.item(id); if (it.paper) return MV.shot(id, () => { const m = new T.Mesh(rbox(3, 2.4, .1, .05), surface(id, 1, 1)); const p = new T.Mesh(new T.PlaneGeometry(3, 2.4), surface(id, 3, 2.4)); p.position.z = .06; m.material = new T.MeshLambertMaterial({ color: '#e9d3ab' }); const g = new T.Group(); g.add(m, p); return g; }); return MV.shot(id, () => MV.makeItem(id), 180, 150, it.rug ? .95 : .36); };
})();
