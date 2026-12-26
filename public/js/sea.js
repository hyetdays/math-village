/* 바다: 섬 사이를 배로 오가는 곳. 섬은 실제의 10분의 1 크기이고, 배와 사람도 작게 그립니다.
 * 섬의 자리는 해바라기 씨앗과 같은 방법으로 정합니다: 한 섬마다 황금각(약 137.5도)씩 돌면서 조금씩 멀어집니다. */
(() => {
const MV = window.MV, T = window.THREE, { Kit, ball, cone, cyl, caps, torus, rbox, clamp, lerp } = MV, PI = Math.PI, IS = .1, SMALL = .42, GOLD = PI * (3 - Math.sqrt(5));
MV.seaAt = n => { if (n <= 1) return [0, 0]; const r = 10.4 * Math.sqrt(n - .1), a = (n - 1) * GOLD + .55; return [+(Math.cos(a) * r).toFixed(2), +(Math.sin(a) * r).toFixed(2)]; };
/* 열린 섬이 모두 들어오는 네모의 가운데와 크기 */
MV.seaBox = n => { const p = Array.from({ length: n }, (_, i) => MV.seaAt(i + 1)), f = (j, g) => g(...p.map(q => q[j])), x0 = f(0, Math.min), x1 = f(0, Math.max), z0 = f(1, Math.min), z1 = f(1, Math.max); return { xc: (x0 + x1) / 2, zc: (z0 + z1) / 2 + 1.6, span: Math.max(x1 - x0, z1 - z0) / 2 + 8.4 }; };

/* ---------- 배 ---------- lift: 사람이 앉을 수 있게 돛을 올리는 높이 */
MV.makeBoat = (mat, lift = 0) => {
  const k = new Kit(), half = new T.SphereGeometry(1, 28, 9, 0, PI * 2, PI / 2, PI / 2), tri = (a, h) => new T.ExtrudeGeometry(new T.Shape([new T.Vector2(0, 0), new T.Vector2(a, 0), new T.Vector2(0, h)]), { depth: .05, bevelEnabled: false });
  k.add(half, '#b06d43', { y: .72, sx: 1.02, sy: .95, sz: 2.3, top: '#d8955f' }); k.add(cyl(1, 1, .08, 28), '#f0dcb6', { y: .56, sx: .98, sz: 2.2 }); k.add(torus(1, .055, 8, 36), '#fff6df', { y: .73, rx: PI / 2, sx: 1.03, sy: 2.3, sz: 1 }); [.95, -1.15].forEach(z => k.add(rbox(1.5, .1, .38, .04), '#c48f62', { y: .76, z })); k.add(cyl(.06, .08, 3.5 + lift, 10), '#8a5a3c', { y: 2.3 + lift / 2, z: -.25 });
  k.add(tri(1.75, 2.6), '#fffaf0', { y: 1.15 + lift, z: -.1, x: .025, ry: -PI / 2 }); k.add(tri(-1.15, 2.1), '#ff8f7a', { y: 1.15 + lift, z: -.42, x: .025, ry: -PI / 2 }); k.add(rbox(.05, .34, .6, .02), '#ffc145', { y: 3.95 + lift, z: .06 });
  const boat = k.mesh(mat || MV.paint()); [-.045, .045].slice(0, lift ? 2 : 1).forEach(x => boat.add(MV.panel(MV.canvasTex(128, 128, g => { g.fillStyle = '#23807b'; g.font = 'italic 900 118px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('π', 64, 62); }), .8, .8, { x, y: 1.95 + lift, z: .42, ry: x < 0 ? -PI / 2 : PI / 2, clear: 1 }))); return boat;
};

/* ---------- 작은 집 ---------- 바다에서 보이는 만큼만 간단하게 */
const tiny = (k, h) => {
  const W = MV.WALLS[h.wl], R = MV.ROOFS[h.rf], b = (r, c, o) => k.add(ball(1, 10, 7), c, { ...o, sx: r[0], sy: r[1], sz: r[2] }), box = (w, H, d, c, o) => k.add(new T.BoxGeometry(w, H, d), c, o), roof = (w, H, d, c, o) => k.add(new T.ConeGeometry(1, 1, 4, 1).rotateY(PI / 4).toNonIndexed(), c, { ...o, sx: w * .71, sy: H, sz: d * .71 }), door = () => box(1.1, 1.9, .2, '#8a5434', { y: 1, z: MV.HOMES[h.k].d / 2 });
  const plain = H => { box(5.4, H, 4.2, W, { y: H / 2 }); roof(6.4, 2.2, 5.2, R, { y: H + 1.1 }); };
  ({ 0: () => plain(2.7), 1: () => plain(3), 2: () => plain(5), 3: () => roof(5.2, 4, 4.4, R, { y: 2 }), 4: () => { k.add(cyl(1.8, 2.1, 2.8, 12), W, { y: 1.4 }); b([3, 2.2, 2.6], R, { y: 2.9 }); [[0, 4.9, .8], [1.6, 4, 1.4], [-1.6, 4, 1.4]].forEach(([x, y, z]) => b([.5, .3, .5], '#fff', { x, y, z })); }, 5: () => { box(4.7, 4.7, 4.7, W, { y: 2.4 }); [[-1.2, 3.6], [1.2, 3.6], [-1.4, 1.2], [1.4, 1.2]].forEach(([x, y]) => box(.8, .8, .1, R, { x, y, z: 2.4 })); }, 6: () => { b([2.8, 2.3, 2.3], W, { y: 2.2 }); [-1.5, 1.5].forEach(x => k.add(cone(.8, 1.6, 6), R, { x, y: 4.5 })); }, 7: () => roof(6.4, 5, 5, W, { y: 2.5 }),
    8: () => { k.add(cyl(1.4, 2, 4, 9), '#a06c48', { y: 2 }); b([3, 2.4, 2.4], '#4a9d4f', { y: 6, top: '#93d665' }); box(3, 1.8, 2.4, W, { y: 5, z: .8 }); roof(3.6, 1.4, 3, R, { y: 6.6, z: .8 }); }, 9: () => { k.add(cyl(1.3, 1.8, 5.2, 12), W, { y: 3 }); k.add(cone(1.4, 2.6, 12), R, { y: 6.9 }); [-1, 1].forEach(s => box(.9, 1.8, .3, R, { x: s * 1.9, y: 1.1 })); }, 10: () => { box(4.2, 3.6, 3, W, { y: 1.8 }); [[-2.3, 1.2], [2.3, 1.2], [-2.3, -1.4], [2.3, -1.4]].forEach(([x, z]) => { k.add(cyl(.8, .8, 5, 9), W, { x, y: 2.5, z }); k.add(cone(1.1, 1.8, 9), R, { x, y: 5.9, z }); }); roof(2.8, 2, 2.4, R, { y: 5.6 }); box(2.2, 1.6, 2, W, { y: 4.2 }); },
    11: () => { b([2.7, 2.2, 2.2], '#f4faff', { y: 2 }); b([1.8, 1.65, 1.7], '#fff', { y: 5 }); k.add(torus(1.4, .35, 6, 16), R, { y: 3.7, rx: PI / 2 }); k.add(cyl(1.6, 1.6, .2, 12), '#33424f', { y: 6.3 }); k.add(cyl(1, 1, 1.4, 12), '#33424f', { y: 7 }); k.add(cone(.25, 1.4, 6), '#ff9340', { y: 5, z: 2.2, rx: PI / 2 }); }, 12: () => { box(5.4, 2.9, 4.2, '#c98a4f', { y: 1.5 }); roof(6.4, 2.2, 5.2, R, { y: 4 }); for (let i = 0; i < 6; i++) b([.35, .3, .3], '#fff', { x: i - 2.5, y: 2.9, z: 2.4 }); }, 13: () => { k.add(cyl(2.6, 2.6, 2.8, 16), W, { y: 1.4 }); k.add(cyl(2.7, 2.7, .4, 16), '#fff', { y: 2.9 }); k.add(cyl(1.7, 1.7, 2, 14), '#ffe6ea', { y: 4 }); b([.9, 1.1, .9], '#e8404f', { y: 5.9 }); },
    14: () => { b([2.8, 2.5, 2.2], '#3f8f4f', { y: 1.8 }); k.add(cyl(1, 1, .3, 20), '#f0505c', { y: 1.8, z: 1.9, rx: PI / 2, sx: 2.5, sz: 2.2 }); }, 15: () => { [0, 1, 2, 3, 4, 5].forEach(i => b([1.2, 2.1, 1.2], i % 2 ? '#f08a2c' : '#e87a1e', { x: Math.sin(i * PI / 3) * 1.4, y: 2, z: Math.cos(i * PI / 3) * 1.2 })); k.add(cyl(.3, .4, 1, 6), '#6f8f3c', { y: 4.3 }); } })[h.k]?.(); door();
};

/* ---------- 바다 장면 ---------- */
MV.buildSea = opt => {
  const scene = new T.Scene(); scene.background = new T.Color('#cdeefb'); scene.fog = new T.Fog('#cdeefb', 45, 108);
  const amb = new T.HemisphereLight(), sun = new T.DirectionalLight(); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0008; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 2, far: 80 }); scene.add(amb, sun, sun.target);
  const wave = MV.canvasTex(512, 512, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); const q = MV.seeded(9); g.strokeStyle = 'rgba(110,190,215,.42)'; g.lineWidth = 6; g.lineCap = 'round'; for (let i = 0; i < 40; i++) { const x = q() * w, y = q() * w, s = 20 + q() * 30; [-w, 0, w].forEach(o => { g.beginPath(); g.moveTo(x + o, y); g.quadraticCurveTo(x + o + s / 2, y - 11, x + o + s, y); g.stroke(); }); } }, true); wave.repeat.set(26, 26);
  const water = new T.Mesh(new T.PlaneGeometry(320, 320, 110, 110).rotateX(-PI / 2), new T.MeshLambertMaterial({ map: wave })); water.receiveShadow = true; water.frustumCulled = false; scene.add(water);
  const foamM = new T.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: .6, depthWrite: false }), solids = [], lampM = new T.MeshBasicMaterial({ color: '#fff3d6' }), isles = new Map(); let open = 1;

  /* 섬 하나: 모래밭, 땅, 나무, 카페, 부두, 대표 구조물, 지어진 집 */
  const outline = (D, plus, n = 96) => new T.Shape(Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2, r = (D.R(a) + plus) * IS; return new T.Vector2(Math.cos(a) * r, -Math.sin(a) * r); }));
  const slab = (D, plus, h, bevel) => new T.ExtrudeGeometry(outline(D, plus), { depth: h, bevelEnabled: !!bevel, bevelThickness: bevel, bevelSize: bevel * 1.6, bevelSegments: 2, curveSegments: 1 });
  const makeIsle = (n, homes) => {
    const D = MV.design(n), S = MV.scape(n), snowy = S.snow > .5, G = new T.Group(), k = new Kit(), lamp = new Kit(), [x, z] = MV.seaAt(n), land = snowy ? ['#dfeaf3', '#fbfdff'] : S.land, mix = i => S.on ? i % 2 ? S.B : S.A : ['#3f9a47', '#93d665'];
    const foam = new T.Mesh(new T.ShapeGeometry(outline(D, 6.5)).rotateX(-PI / 2), foamM); foam.position.y = .012; G.add(foam);
    k.add(slab(D, .5, .04, .09), '#f0d59c', { rx: -PI / 2, y: -.02, top: '#fbe9bf' }); k.add(slab(D, -2.6, .1, .05), land[0], { rx: -PI / 2, y: .12, top: land[1] }); k.add(cyl(1.32, 1.32, .03, 30), '#f3ddb0', { y: .285 }); k.add(torus(1.86, .11, 4, 36), '#f0d9a6', { y: .262, rx: PI / 2, sz: .25 });
    const edge = D.R(PI / 2) * IS; k.add(rbox(.34, .03, edge - 1.2, .01), '#f0d9a6', { y: .275, z: (edge + 1.2) / 2 }); k.add(rbox(.32, .05, 1.1, .015), '#b98256', { y: .22, z: edge + .5 }); [-.15, .15].forEach(q => [.35, .95].forEach(w => k.add(cyl(.02, .02, .4, 6), '#8a5a3c', { x: q, y: .12, z: edge + w })));
    /* 카페 */
    MV.tinyShop(k, lamp, n);
    /* 나무 */
    MV.plantOf(D).trees.forEach((t, i) => { if (t.off || i % 2) return; const s = t.s * .2, [a, b] = mix(i); k.add(cyl(.12, .16, .7, 5), '#8a5a3c', { x: t.x * IS, y: .28 + .3 * s, z: t.z * IS, s }); if (t.kind === 'pine') [0, 1].forEach(j => k.add(cone(1.1 - j * .35, 1.5, 8), snowy ? '#5f9d86' : S.pine ? a : '#379865', { x: t.x * IS, y: .28 + (1.2 + j) * s, z: t.z * IS, s, top: snowy ? '#fff' : S.pine ? b : '#6cc58d' })); else k.add(ball(1, 9, 7), S.on ? a : { pink: '#f5a5b9', gold: '#efb846' }[t.kind] || a, { x: t.x * IS, y: .28 + 1.5 * s, z: t.z * IS, s, top: snowy ? '#fff' : S.on ? b : { pink: '#ffd6e0', gold: '#ffe08a' }[t.kind] || b }); });
    D.PLOTS.forEach(p => { const o = homes.get(MV.lotId(n, p.id)); k.at(p.x * IS, .27, p.z * IS, 0, .15, k => { if (o) { tiny(k, o.h); lamp.at(p.x * IS, .27, p.z * IS, 0, .15, q => q.add(ball(.42, 8, 6), '#fff', { x: 1.9, y: 1.5, z: MV.HOMES[o.h.k].d / 2 + .5 })); k.add(cyl(.09, .11, 1.3, 5), '#8a5a3c', { x: 1.9, y: .65, z: MV.HOMES[o.h.k].d / 2 + .5 }); } else { k.add(new T.BoxGeometry(5, .12, 4), snowy ? '#e9dcc0' : '#d8c17e', { y: .04 }); k.add(cyl(.12, .12, 1.6, 5), '#8a5a3c', { y: .8 }); k.add(new T.BoxGeometry(2, 1.1, .2), '#f3d3a2', { y: 1.7 }); } }); });
    if (!D.look) { k.at(-.84, .28, .9, .3, .13, k => { k.add(rbox(3.9, .3, .5, .08), '#7c4b33', { y: .3 }); k.add(rbox(3.9, .3, .5, .08), '#7c4b33', { y: 2.75 }); [-1.9, 1.9].forEach(x => k.add(rbox(.3, 2.9, .5, .08), '#7c4b33', { x, y: 1.45 })); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) k.add(ball(.3, 7, 5), i % 2 ? '#ffc145' : '#3aa59d', { x: (i - 2) * .7, y: .8 + j * .6, sy: .7 }); }); }
    G.add(k.mesh(MV.paint())); { const m = lamp.mesh(lampM, false, false); G.add(m); } const ticks = [];
    if (D.look) { const big = new T.Group(), bk = new Kit(), lk = new Kit(); D.look.big.make(bk, { x: 0, z: 0, lit: lk, tick: ticks, add: m => { big.add(m); return m; } }); if (bk.pos.length) big.add(bk.mesh(MV.paint())); if (lk.pos.length) big.add(lk.mesh(new T.MeshBasicMaterial({ vertexColors: true }), false, false)); big.scale.setScalar(.17); big.position.set(D.mark[0] * IS, .28, D.mark[1] * IS); G.add(big); }
    G.position.set(x, 0, z); scene.add(G); let rad = 0; for (let i = 0; i < 90; i++) rad = Math.max(rad, D.R(i * 4 * PI / 180)); return { n, G, ticks, foam, x, z, r: rad * IS, edge };
  };
  const drop = I => { scene.remove(I.G); I.G.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); };
  const setHomes = homes => {
    open = MV.openIsles(homes.keys()); const se = MV.season(), part = n => { let s = se + n; for (let i = 1; i <= MV.design(n).PLOTS.length; i++) { const o = homes.get(MV.lotId(n, i)); if (o) s += `|${i},${o.h.k},${o.h.wl},${o.h.rf}`; } return s; };
    for (let n = 1; n <= open; n++) { const s = part(n), old = isles.get(n); if (old?.sig === s) continue; if (old) drop(old); isles.set(n, Object.assign(makeIsle(n, homes), { sig: s })); } isles.forEach((I, n) => { if (n > open) { drop(I); isles.delete(n); } }); solids.length = 0; isles.forEach(I => solids.push({ x: I.x, z: I.z, r: I.r + .55 }));
  };

  /* ---------- 배와 물살 ---------- */
  const boats = new Map(), ride = key => { let b = boats.get(key); if (!b) { b = MV.makeBoat(MV.paint(), 1.2); b.scale.setScalar(SMALL); scene.add(b); boats.set(key, b); } return b; };
  const N = 90, ringG = new T.RingGeometry(.72, 1, 22).rotateX(-PI / 2), ringM = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55, depthWrite: false }), wake = new T.InstancedMesh(ringG, ringM, N), drops = []; wake.frustumCulled = false; scene.add(wake); let next = 0, time = 0, wakeT = 0; for (let i = 0; i < N; i++) drops.push({ x: 0, z: 0, t: 9 }); const mt = new T.Matrix4();
  const splash = (x, z) => { drops[next = (next + 1) % N] = { x, z, t: 0 }; };
  /* 돌고래는 포물선을 그리며 뛰어오르고, 갈매기는 둥글게 돕니다 */
  const dolK = new Kit(); dolK.add(ball(1, 14, 10), '#5f8fc0', { sx: .3, sy: .34, sz: 1, top: '#4a78aa' }); dolK.add(ball(1, 12, 8), '#e9f3fa', { y: -.12, sx: .25, sy: .24, sz: .82 }); dolK.add(cone(.12, .42, 8), '#5f8fc0', { y: -.04, z: 1.08, rx: PI / 2 }); dolK.add(cone(.2, .5, 4), '#4a78aa', { y: .42, z: -.08, rx: -.5, sx: .35 }); [-1, 1].forEach(s => { dolK.add(ball(1, 8, 5), '#4a78aa', { x: s * .26, y: .02, z: -1.02, sx: .32, sy: .05, sz: .17, ry: s * .5 }); dolK.add(ball(1, 8, 5), '#4a78aa', { x: s * .34, y: -.14, z: .36, sx: .26, sy: .05, sz: .13, ry: s * .5, rz: s * -.4 }); dolK.add(ball(.035, 6, 5), '#22303c', { x: s * .22, y: .07, z: .78 }); });
  const dolphins = [dolK.mesh(MV.paint())]; dolphins.push(dolphins[0].clone(), dolphins[0].clone()); dolphins.forEach((m, i) => { m.scale.setScalar([.5, .42, .36][i]); scene.add(m); }); let pod = { t: 9, x: 0, z: 0, a: 0 };
  const gulls = Array.from({ length: 4 }, (_, i) => { const g = new T.Group(), bk = new Kit(); bk.add(ball(1, 10, 7), '#ffffff', { sx: .1, sy: .09, sz: .3 }); bk.add(cone(.03, .12, 6), '#ffb52e', { z: .34, rx: PI / 2 }); g.add(bk.mesh(MV.paint(), true, false)); const w = [-1, 1].map(s => { const p = new T.Group(), wk = new Kit(); wk.add(rbox(.5, .02, .17, .01), '#f4f7fa', { x: s * .25 }); wk.add(rbox(.12, .022, .12, .01), '#6b7a86', { x: s * .5 }); p.add(wk.mesh(MV.paint(), true, false)); g.add(p); return p; }); g.scale.setScalar(.8); scene.add(g); return { g, w, a: i * 1.7, r: 3 + i * 1.3, h: 3.2 + i * .5 }; });

  const Z = {
    id: 's', name: '바다', sea: true, scale: SMALL, scene, solids, spots: [], seats: [], spawn: { x: 0, z: 7, ry: 0 }, setHomes, isles, get open() { return open; }, get design() { return MV.seaBox(open); },
    ground: (x, z) => .29 + Math.sin(time * 1.6 + x * .7 + z * .4) * .025, door: () => null, bound: p => { const d = Math.hypot(p.x, p.z), m = Math.min(58.5, Math.max(...[...isles.values()].map(I => Math.hypot(I.x, I.z))) + 13); if (d > m) { p.x *= m / d; p.z *= m / d; } },
    /* 섬의 부두 앞바다 */
    dock: n => { const I = isles.get(n) || isles.get(1); return { x: I.x + .75, z: I.z + I.edge + 1.35, ry: PI / 2 }; },
    /* 가까이 있는 섬 */
    close: p => { let best = null, bd = 2.7; isles.forEach(I => { const d = Math.hypot(p.x - I.x, p.z - I.z) - I.r; if (d < bd) { bd = d; best = I; } }); return best; },
    /* 섬을 피해서 가는 길: 가로막는 섬이 있으면 가까운 옆으로 돌아갑니다 */
    route: (x, z, tx, tz) => {
      const seg = (a, b, deep, skip) => { if (deep > 6) return [b]; let hit = null, ht = 2; const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1; isles.forEach(I => { const m = I.r + 1.15, t = clamp(((I.x - a[0]) * dx + (I.z - a[1]) * dz) / L, 0, 1), d = Math.hypot(a[0] + dx * t - I.x, a[1] + dz * t - I.z); if (d < m - .02 && t > .001 && t < .999 && t < ht && skip !== I.n) { ht = t; hit = { I, t, d }; } }); if (!hit) return [b]; const { I, t } = hit, cx = a[0] + dx * t, cz = a[1] + dz * t; let nx = cx - I.x, nz = cz - I.z, l = Math.hypot(nx, nz); if (l < .05) { nx = -dz; nz = dx; l = Math.hypot(nx, nz); } const q = [I.x + nx / l * (I.r + 2.1), I.z + nz / l * (I.r + 2.1)]; return [...seg(a, q, deep + 1, I.n), ...seg(q, b, deep + 1, I.n)]; };
      return seg([x, z], [tx, tz], 0);
    },
    light: hour => { const d = MV.daylight(hour); scene.background.copy(d.low); scene.fog.color.copy(d.low); amb.color.copy(d.amb); amb.groundColor.copy(d.gnd); amb.intensity = d.ai; sun.color.copy(d.sun); sun.intensity = d.si; water.material.color.copy(d.sea).lerp(new T.Color('#ffffff'), .12); lampM.color.set('#dcefF2').lerp(new T.Color('#ffd35c'), d.glow); },
    update(dt, me, cam, others) {
      time += dt; const far0 = Math.max(0, cam.position.y - 12); MV.fogNear = scene.fog.near = 45 + far0 * 4; scene.fog.far = 108 + far0 * 7; wave.offset.set(time * .004, time * .009); const w = Math.sin(time * .9), wide = Math.round(clamp(16 + far0 * .8, 16, 60)), S = sun.shadow.camera; isles.forEach(I => { I.foam.scale.setScalar(1 + w * .012); I.ticks.forEach(f => f(time, dt)); }); foamM.opacity = .5 + w * .14;
      if (S.right !== wide) { S.left = -wide; S.right = wide; S.top = wide; S.bottom = -wide; S.updateProjectionMatrix(); } const o = MV.seaBox(open), t = clamp(far0 / 40, 0, 1), sx = lerp(me.x, o.xc, t), sz = lerp(me.z, o.zc, t); sun.target.position.set(sx, 0, sz); sun.position.set(sx - 14, 30, sz + 20);
      const on = new Set(), put = (key, x, z, ry, v) => { on.add(key); const b = ride(key); b.visible = true; b.position.set(x, Z.ground(x, z) - .24, z); b.rotation.set(Math.sin(time * 1.3 + x) * .03, ry, Math.sin(time * 1.7 + z) * .05 * (1 + v * .1)); return v; }; put('me', me.x, me.z, me.ry, me.v); others.forEach((q, key) => { if (q.zid === 's') put(key, q.x, q.z, q.ry, q.v); }); boats.forEach((b, key) => { if (!on.has(key)) { scene.remove(b); boats.delete(key); } });
      wakeT -= dt; if (wakeT < 0) { wakeT = .11; const trail = (x, z, ry, v) => { if (v > .6) splash(x - Math.sin(ry) * .85, z - Math.cos(ry) * .85); }; trail(me.x, me.z, me.ry, me.v); others.forEach(q => { if (q.zid === 's') trail(q.x, q.z, q.ry, q.v); }); } drops.forEach((d, i) => { d.t += dt; const u = d.t / 1.7, s = u < 1 ? .16 + u * .62 : 0; mt.makeScale(s, 1, s); mt.setPosition(d.x, .02 + (1 - Math.min(1, u)) * .012, d.z); wake.setMatrixAt(i, mt); }); wake.instanceMatrix.needsUpdate = true;
      pod.t += dt; if (pod.t > 9) { let x, z, i = 0; do { const a = Math.random() * PI * 2, r = 5 + Math.random() * 4; x = me.x + Math.cos(a) * r; z = me.z + Math.sin(a) * r * .8 - 2; } while (++i < 20 && [...isles.values()].some(I => Math.hypot(x - I.x, z - I.z) < I.r + 3)); pod = { t: i < 20 ? 0 : 6, x, z, a: Math.random() * PI * 2, no: i >= 20 }; }
      dolphins.forEach((m, i) => { const u = (pod.t - i * .35) / 1.25, k = u % 1, hop = Math.floor(u); m.visible = !pod.no && u > 0 && hop < 3; if (!m.visible) return; const l = (hop + k - 1.5) * 2.6, side = (i - 1) * .7; m.position.set(pod.x + Math.sin(pod.a) * l + Math.cos(pod.a) * side, -.35 + 5.4 * k * (1 - k), pod.z + Math.cos(pod.a) * l - Math.sin(pod.a) * side); m.rotation.set(-Math.atan2(5.4 * (1 - 2 * k), 2.6 * 1.3), pod.a, 0, 'YXZ'); if (m.userData.hop !== hop) { m.userData.hop = hop; splash(m.position.x, m.position.z); } });
      gulls.forEach(({ g, w, a, r, h }, i) => { const q = time * .35 + a; g.position.set(me.x + Math.cos(q) * r - 1, h, me.z + Math.sin(q) * r * .7 - 3); g.rotation.y = -q; const f = Math.sin(time * (5 + i * .6) + a) * .5; w[0].rotation.z = -f; w[1].rotation.z = f; });
    },
  };
  return Z;
};

/* ---------- 바다 지도 그림 ---------- */
/* 오늘의 섬에 뜨는 열기구(today.js)를 지도에도 작게 그립니다. (x, z)는 바구니의 자리 */
const balloon = (g, x, z) => {
  g.save(); g.translate(x, z); g.scale(1.15, 1.15); g.strokeStyle = '#8a5a3c'; g.lineWidth = .1; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * .3, -.5); g.lineTo(s * .62, -1.35); g.stroke(); });
  const body = () => { g.beginPath(); g.arc(0, -2.4, 1.35, PI * .86, PI * .14); g.quadraticCurveTo(.95, -1.5, .5, -1.1); g.lineTo(-.5, -1.1); g.quadraticCurveTo(-.95, -1.5, -1.23, -1.83); g.closePath(); }; body(); g.fillStyle = '#fffaf0'; g.fill(); g.save(); body(); g.clip(); g.fillStyle = '#e8604c'; [-1.35, -.32, .71].forEach((u, i) => { g.beginPath(); g.ellipse(u + .32, -2.4, i === 1 ? .32 : .36, 1.6, 0, 0, 7); g.fill(); }); g.restore(); body(); g.strokeStyle = '#17414a'; g.lineWidth = .13; g.stroke();
  g.fillStyle = '#b8763c'; g.beginPath(); g.roundRect(-.42, -.6, .84, .66, .16); g.fill(); g.stroke(); g.restore();
};
MV.seaX = (x, n) => { const o = MV.seaBox(n); return 50 + (x - o.xc) * 50 / o.span; }; MV.seaZ = (z, n) => { const o = MV.seaBox(n); return 50 + (z - o.zc) * 50 / o.span; };
MV.drawSea = (cv, n, homes, here) => {
  const g = cv.getContext('2d'), o = MV.seaBox(n), k = cv.width / 2 / o.span; g.setTransform(1, 0, 0, 1, 0, 0); const bg = g.createRadialGradient(cv.width / 2, cv.width / 2, 0, cv.width / 2, cv.width / 2, cv.width * .75); bg.addColorStop(0, '#9adcec'); bg.addColorStop(1, '#6fbfd8'); g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.width); g.setTransform(k, 0, 0, k, (o.span - o.xc) * k, (o.span - o.zc) * k); g.lineCap = g.lineJoin = 'round';
  const q = MV.seeded(5); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = .16; for (let i = 0; i < 46; i++) { const x = o.xc + (q() - .5) * 2 * o.span, z = o.zc + (q() - .5) * 2 * o.span; g.beginPath(); g.moveTo(x - .7, z); g.quadraticCurveTo(x - .35, z - .4, x, z); g.quadraticCurveTo(x + .35, z - .4, x + .7, z); g.stroke(); }
  /* 섬이 놓인 순서를 잇는 나선 */
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .22; g.setLineDash([.1, .75]); g.beginPath(); for (let t = 1; t <= n; t += .02) { const r = 10.4 * Math.sqrt(Math.max(0, t - 1 + .9 * Math.min(1, t - 1))), a = (t - 1) * GOLD + .55; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); g.setLineDash([]);
  for (let i = 1; i <= n; i++) {
    const D = MV.design(i), [x, z] = MV.seaAt(i), S = MV.scape(i), snowy = S.snow > .9, land = snowy ? '#eef5fc' : S.land[1], ring = (d, c, dy = 0) => { g.beginPath(); for (let j = 0; j <= 90; j++) { const a = j * 4 * PI / 180, r = (D.R(a) + d) * IS; g.lineTo(x + Math.cos(a) * r, z + dy + Math.sin(a) * r); } g.closePath(); g.fillStyle = c; g.fill(); }; const hot = i === MV.todayIsle?.(); if (hot) ring(i === here ? 24 : 18, 'rgba(226,82,60,.75)'); if (i === here) ring(hot ? 13 : 16, 'rgba(255,201,77,.75)'); ring(7, 'rgba(255,255,255,.5)'); ring(1, '#d9b877', .22); ring(1, '#f8e3b0'); ring(-3.4, land); ring(-9, MV.isle(i).c + (i === 1 ? '55' : '66'));
    g.strokeStyle = '#f6e2b0'; g.lineWidth = .3; g.beginPath(); g.arc(x, z, 1.84, 0, 7); g.stroke(); g.fillStyle = '#f8ebca'; g.beginPath(); g.arc(x, z, 1.3, 0, 7); g.fill(); g.fillStyle = '#b07a4a'; g.fillRect(x - .16, z + D.R(PI / 2) * IS - .1, .32, 1.1); g.save(); g.translate(x, z + .25); g.scale(.115, .115); MV.shopIcon(g, i); g.restore();
    if (D.look) { g.save(); g.translate(x + D.mark[0] * IS, z + D.mark[1] * IS); g.scale(.16, .16); D.look.icon(g); g.restore(); }
    D.PLOTS.forEach(p => { const h = homes.get(MV.lotId(i, p.id)); g.save(); g.translate(x + p.x * IS, z + p.z * IS + .35); g.scale(.17, .17); if (h) MV.homeIcon(g, 0, 0, h.h); else { g.fillStyle = 'rgba(255,253,244,.75)'; g.beginPath(); g.roundRect(-2.6, -3.4, 5.2, 4, .8); g.fill(); } g.restore(); });
    if (hot) balloon(g, x + D.R(0) * IS * .78, z - D.R(-PI / 2) * IS * .62);
  }
};
})();
