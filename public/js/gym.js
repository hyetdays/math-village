/* 운동 놀이터의 틀과 1번 섬의 기구. 2~8번 섬의 기구는 rides.js에 있습니다.
 * 기구에 올라타면 움직입니다. 박자는 서버 시각으로 맞추므로, 같이 탄 사람 모두에게 똑같은 움직임으로 보입니다. */
(() => {
const MV = window.MV, T = window.THREE; if (!T) return; const { Kit, ball, cone, cyl, caps, torus, rbox, clamp, lerp } = MV, PI = Math.PI, TAU = PI * 2;
const teal = '#2c918b', coral = '#ff6f59', yel = '#ffc145', blue = '#4f86e8', cream = '#fff6e2', grey = '#c9d3da', ink = '#33424f';

/* ---------- 기구와 자리 ---------- 놀이터 가운데가 (0, 0), 정면이 +z
 * x·z: 타는 자리, h: 가만히 있을 때 높이, yaw: 보는 방향, out: 내리는 자리, up: 서서 타기, reach: 이만큼 가까우면 올라탐, per: 한 번에 걸리는 시간 */
const SW = Math.sqrt(9.8 / 2.15), swing = x => ({ m: 'swing', n: '그네', x, z: -1.75, h: .35, yaw: 0, out: [x, -.2], per: TAU / SW, say: '그네가 한 번 오가는 시간은 줄의 길이로 정해져요. 세게 타도 거의 똑같아요!', did: n => `그네를 ${n}번 탔어요!` });
const jump = (x, out) => ({ m: 'jump', n: '트램펄린', x, z: -1.55, h: .56, yaw: 0, up: true, reach: 1.75, out, per: .92, say: '뛰어오를 때와 내려올 때 걸리는 시간은 같아요. 높이를 시간에 따라 그리면 포물선이 돼요!', did: n => `트램펄린에서 ${n}번 뛰었어요!` });
const saw = s => ({ m: 'saw', n: '시소', x: -3 + s * 1.85, z: 1.75, h: .35, yaw: -s * PI / 2, out: [-3 + s * 1.85, 2.75], per: PI, say: '시소는 몸무게 × 가운데까지의 거리가 같으면 균형이 맞아요. 맞은편에 친구를 불러 보세요!', did: n => `시소를 ${n}번 오르내렸어요!` });
const twist = k => { const a = PI / 2 + k * TAU / 3, c = Math.cos(a), s = Math.sin(a); return { m: 'twist', n: '허리돌리기', k, x: .55 + c * .98, z: 1.55 + s * .98, h: .14, yaw: Math.atan2(-c, -s), up: true, out: [.55 + c * 1.8, 1.55 + s * 1.8], per: TAU / 2.6, say: '발판 세 개가 120도씩 떨어져 있어요. 120 × 3 = 360, 딱 한 바퀴예요!', did: n => `허리를 ${n}번 돌렸어요!` }; };
const RIDES = [swing(-3.75), swing(-2.05), jump(.73, [3.2, -1.1]), jump(1.97, [3, -.3]), saw(-1), saw(1), twist(0), twist(1), twist(2),
  { m: 'bike', n: '자전거', x: 3.15, z: 1.35, h: .55, yaw: 0, out: [3.15, 2.85], per: TAU / 5.2, say: '바퀴가 한 바퀴 돌면 지름의 약 3.14배만큼 나아가요. 그게 바로 π!', did: n => `바퀴를 ${n}번 돌렸어요!` },
  { m: 'walk', n: '하늘걷기', x: 4.65, z: 1.3, h: .32, yaw: 0, up: true, reach: 1.05, out: [4.65, 2.7], per: PI / 2.5, say: '한쪽 발이 +20도면 다른 쪽 발은 −20도! 둘을 더하면 늘 0이에요', did: n => `하늘에서 ${n}걸음 걸었어요!` }];
/* 부딪히는 곳 [x, z, 반지름] */
const HARD = [[-4.85, -2.6, .16], [-4.85, -.9, .16], [-.95, -2.6, .16], [-.95, -.9, .16], [1.35, -1.55, 1.48], ...[-1.7, -.85, 0, .85, 1.7].map(d => [-3 + d, 1.75, .28]), [.55, 1.55, .3], ...[0, 1, 2].map(k => { const a = PI / 2 + k * TAU / 3; return [.55 + Math.cos(a) * .98, 1.55 + Math.sin(a) * .98, .34]; }), [3.15, 1.2, .36], [3.15, 1.95, .36], [4.15, 1.35, .2], [5.15, 1.35, .2], [4.65, 1.75, .25]];
/* 놀이터 안의 자리 → 마을 자리 */
const toWorld = ([gx, gz, ry]) => { const c = Math.cos(ry), s = Math.sin(ry); return (x, z) => ({ x: gx + x * c + z * s, z: gz - x * s + z * c }); };
/* 나무와 덤불을 비울 곳 */
MV.inGym = (D, x, z, m = 1.3) => { if (!D.gym) return false; const [gx, gz, ry] = D.gym, c = Math.cos(ry), s = Math.sin(ry), dx = x - gx, dz = z - gz; return Math.abs(dx * c - dz * s) < 5.5 + m && dx * s + dz * c > -3.2 - m && dx * s + dz * c < 3.2 + m + 1; };

/* ---------- 놀이터 더하기 ----------
 * set: { n 이름, sub 간판의 작은 글, ink 간판 글자색, bg·rim 바닥색, sign 간판 자리 [x, z], floor(p) 바닥 그림, machines 기구들 }
 * 기구: { at 가운데 [x, z], rides 타는 자리들, hard 부딪히는 곳 [x, z, 반지름], build(C) → 매 프레임 부를 함수(q) }. 자리와 모양은 모두 기구의 가운데에서 잰 값입니다. */
MV.GYMS = []; MV.RIDES = [];
MV.addRides = set => { set.off = MV.RIDES.length; set.rides = []; set.hard = []; set.machines.forEach(m => { const [cx, cz] = m.at || [0, 0]; m.i0 = set.rides.length; set.rides.push(...m.rides.map(r => ({ yaw: 0, ...r, x: r.x + cx, z: r.z + cz, out: [r.out[0] + cx, r.out[1] + cz] }))); set.hard.push(...(m.hard || []).map(([x, z, r]) => [x + cx, z + cz, r])); }); MV.RIDES.push(...set.rides); return set; };
MV.addGym = (isle, set) => { MV.GYMS[isle - 1] = MV.addRides(set); };
MV.gymOf = D => MV.GYMS[D.id - 1] || MV.GYMS[0];

const ground = S => (g, w, h) => {
  const u = w / 11, X = x => (x + 5.5) * u, Y = z => (z + 3.2) * u, box = (d, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(d, d, w - d * 2, h - d * 2, r); g.fill(); }; box(3, 70, S.rim || '#fff3d6'); box(20, 56, S.bg || '#43aaa0');
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 6; g.setLineDash([26, 18]); g.beginPath(); g.roundRect(46, 46, w - 92, h - 92, 38); g.stroke(); g.setLineDash([]); g.lineCap = g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  S.floor({ g, u, X, Y, pad: (x, z, a, b, c, r = 34) => { g.fillStyle = c; g.beginPath(); g.roundRect(X(x - a / 2), Y(z - b / 2), a * u, b * u, r); g.fill(); }, disc: (x, z, r, c, s = 1) => { g.fillStyle = c; g.beginPath(); g.ellipse(X(x), Y(z), r * u, r * u * s, 0, 0, 7); g.fill(); },
    line: (p, c, l, dash = []) => { g.strokeStyle = c; g.lineWidth = l; g.setLineDash(dash); g.beginPath(); p.forEach(([x, z]) => g.lineTo(X(x), Y(z))); g.stroke(); g.setLineDash([]); }, area: (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, z]) => g.lineTo(X(x), Y(z))); g.closePath(); g.fill(); }, text: (t, x, z, l, c) => { g.fillStyle = c; g.font = `${l}px ${MV.TITLE}`; g.fillText(t, X(x), Y(z)); } });
};

/* ---------- 기구 묶음 세우기 ----------
 * [gx, gz, ry]: 묶음의 가운데와 방향, G: 넣을 곳, k: 움직이지 않는 조각을 모으는 곳 */
const UP = new T.Vector3(0, 1, 0), DOWN = new T.Vector3(0, -1, 0), v1 = new T.Vector3(), v2 = new T.Vector3(), q1 = new T.Quaternion(), soft = u => u * u * (3 - 2 * u);
const ages = new Map();   // 캐릭터 → 탄 지 몇 초
const rig = (S, [gx, gz, ry], G, k) => {
  const world = toWorld([gx, gz, ry]), P = S.rides.map(() => 0), last = S.rides.map(r => ({ x: r.x, y: r.h, z: r.z, yaw: r.yaw }));
  const runs = S.machines.map(m => {
    const [cx, cz] = m.at || [0, 0], seat = j => m.i0 + j; let f, on = null, now = { dt: 0, t: 0 };
    const part = (x, y, z, fn, mat) => { const q = new Kit(), g = new T.Group(); fn(q); g.add(q.mesh(mat || MV.paint())); g.position.set(cx + x, y, cz + z); G.add(g); return g; };
    const bar = (a, b, r, c, kit = k) => { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.normalize())); kit.add(cyl(r, r, l, 10), c, { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2, rx: e.x, ry: e.y, rz: e.z }); };
    /* 똑같은 조각 여러 개. set(번호, x, y, z, 돌리기, 크기) */
    const many = (fn, n, mat) => { const q = new Kit(); fn(q); const im = new T.InstancedMesh(q.geo(), mat || MV.paint(), n), M = new T.Matrix4(), O = new T.Object3D(); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.position.set(cx, 0, cz); G.add(im); return { im, set: (i, x, y, z, rx = 0, ry = 0, rz = 0, s = 1, sy = s, sz = s) => { O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.set(s, sy, sz); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.instanceMatrix.needsUpdate = true; }, span: (i, a, b, w = 1) => { v1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = v1.length() || 1e-4; O.quaternion.setFromUnitVectors(UP, v1.divideScalar(l)); O.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); O.scale.set(w, l, w); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.instanceMatrix.needsUpdate = true; } }; };
    /* 두 점을 잇는 막대: 길이 1짜리 조각을 늘여서 놓습니다 */
    const link = (g, a, b) => { v1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = v1.length() || 1e-4; g.position.set(cx + (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, cz + (a[2] + b[2]) / 2); g.quaternion.setFromUnitVectors(UP, v1.divideScalar(l)); g.scale.set(1, l, 1); };
    const move = (g, x, y, z) => { g.position.set(cx + x, y, cz + z); return g; };
    const at = j => on.get(S.off + seat(j) + 1), age = j => ages.get(at(j)) || 0;
    const q = {
      get dt() { return now.dt; }, get t() { return now.t; }, at, age, P: j => P[seat(j)],
      /* 몸 놓기. 막 탔을 때는 타는 자리에서 부드럽게 옮겨 갑니다. 놓은 자리를 돌려줍니다. */
      put: (j, x, y, z, yaw = 0, pitch = 0, roll = 0) => { const a = at(j), R = S.rides[seat(j)], L = last[seat(j)]; if (!a) return null; const b = soft(clamp(age(j) * 1.9, 0, 1)); L.x = lerp(R.x, x + cx, b); L.y = lerp(R.h, y, b); L.z = lerp(R.z, z + cz, b); const p = world(L.x, L.z); a.root.position.set(p.x, L.y, p.z); a.root.rotation.set(pitch * b, ry + yaw, roll * b, 'YXZ'); return { x: L.x - cx, y: L.y, z: L.z - cz, b }; },
      arms: (j, x, z, r = x, z2 = z) => { const a = at(j); if (!a || a.emo || a.book) return; a.armL.rotation.x = x; a.armL.rotation.z = -z; if (!a.held) { a.armR.rotation.x = r; a.armR.rotation.z = z2; } },
      feet: (j, l, r, lz = 0, rz = lz) => { const a = at(j); if (!a) return; a.legL.rotation.x = l; a.legR.rotation.x = r; a.legL.rotation.z = -lz; a.legR.rotation.z = rz; },
      head: (j, y) => { const a = at(j); if (a) a.head.rotation.y = y; },
      /* 손 뻗기: side는 왼손 -1, 오른손 1. (x, y, z)를 잡도록 팔을 돌리고 조금 늘입니다. */
      hand: (j, side, x, y, z) => { const a = at(j); if (!a || a.emo || a.book) return; if (side > 0 && a.held) return; const p = world(x + cx, z + cz); v2.set(p.x, y, p.z).sub(a.root.position).applyQuaternion(q1.setFromEuler(a.root.rotation).invert()); v2.x -= side * .31; v2.y -= .7 + a.trunk.position.y; const l = v2.length(), arm = side < 0 ? a.armL : a.armR; arm.quaternion.setFromUnitVectors(DOWN, v2.divideScalar(l || 1)); arm.scale.y = clamp(l / .29, .8, 2.4); },
    };
    k.at(cx, 0, cz, 0, 1, () => { f = m.build({ k, G, part, bar, many, link, move, clear: (geo, o, x, y, z) => { const g = new T.Mesh(geo, new T.MeshLambertMaterial({ transparent: true, depthWrite: false, ...o })); g.position.set(cx + x, y, cz + z); g.renderOrder = 4; G.add(g); return g; }, panel: (tex, w, h, o) => { const g = MV.panel(tex, w, h, o); g.position.x += cx; g.position.z += cz; G.add(g); return g; } }); });
    return (dt, t, o) => { now = { dt, t }; on = o; f(q); };
  });
  const seats = S.rides.map((r, i) => { const p = world(r.x, r.z), o = world(...r.out); return { x: +p.x.toFixed(2), z: +p.z.toFixed(2), h: r.h, ry: ry + r.yaw, ox: o.x, oz: o.z, ride: S.off + i + 1, up: !!r.up, reach: r.reach || .95, name: r.n, go: r.go, eye: r.eye }; });
  /* 들고 있던 음료는 내려서는 곳에 두고 탑니다. 느긋하게 앉아 가는 대관람차에서는 든 채로 */
  const run = (dt, t, on) => { S.rides.forEach((r, i) => { const a = on.get(S.off + i + 1), s = seats[i]; if (a?.cup && r.n !== '대관람차') a.down([s.ox + Math.cos(s.ry) * .3, .06, s.oz - Math.sin(s.ry) * .3]); }); S.rides.forEach((_, i) => { const h = on.has(S.off + i + 1); P[i] = lerp(P[i], h ? 1 : 0, 1 - Math.exp(-dt * (h ? 1.7 : 2.6))); }); runs.forEach(f => f(dt, t, on)); };
  return { world, seats, solids: S.hard.map(([x, z, r]) => ({ ...world(x, z), r })), run };
};
MV.rigRides = rig;

/* 탄 사람을 모두 움직입니다. t: 서버 시각(초), on: 기구 번호 → 탄 캐릭터. 캐릭터의 update가 끝난 뒤에 부릅니다. */
let was = new Set();
const calm = a => { a.head.rotation.y = a.legL.rotation.z = a.legR.rotation.z = a.armL.rotation.y = a.armR.rotation.y = 0; a.armL.scale.y = a.armR.scale.y = 1; };
MV.runRides = (rigs, dt, t, on) => { const now = new Set(on.values()); was.forEach(a => { if (!now.has(a)) { calm(a); a.root.rotation.set(0, a.root.rotation.y, 0); a.ridden = false; ages.delete(a); } }); was = now; now.forEach(a => { calm(a); a.ridden = true; ages.set(a, (ages.get(a) || 0) + dt); }); rigs.forEach(r => r.run(dt, t, on)); };

MV.buildGym = (D, flat) => {
  const S = MV.gymOf(D), [gx, gz, ry] = D.gym, G = new T.Group(), k = new Kit(); G.position.set(gx, 0, gz); G.rotation.y = ry;
  const pad = flat(new T.PlaneGeometry(11, 6.4, 18, 11).rotateX(-PI / 2), new T.MeshLambertMaterial({ map: MV.canvasTex(1100, 640, ground(S)), transparent: true, side: T.DoubleSide }), .052, G), R = rig(S, D.gym, G, k), [sx, sz] = S.sign || [4.3, -2.35];
  /* 팻말 */
  [-.62, .62].forEach(d => k.add(cyl(.05, .06, 1.7, 8), '#8a5a3c', { x: sx + d, y: .85, z: sz - .03 })); k.add(rbox(1.75, .82, .12, .07), '#a9714b', { x: sx, y: 1.45, z: sz }); G.add(k.mesh(MV.outPaint()));
  G.add(MV.panel(MV.canvasTex(420, 180, (g, w, h) => { g.fillStyle = '#fff3d6'; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 24); g.fill(); g.fillStyle = S.ink || teal; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${S.n.length > 7 ? 56 : 68}px ${MV.TITLE}`; g.fillText(S.n, w / 2, 66, w - 24); g.fillStyle = '#c8452c'; g.font = `38px ${MV.TITLE}`; g.fillText(S.sub, w / 2, 134, w - 24); }), 1.6, .686, { x: sx, y: 1.45, z: sz + .07, clear: 1 }));
  const kinds = [...new Set(S.rides.map(r => r.n))], two = [...new Set(S.rides.filter((r, i) => S.rides.some((q, j) => j !== i && q.n === r.n)).map(r => r.n))], sg = R.world(sx, sz + .9);
  const spots = [{ x: sg.x, z: sg.z, r: 1.3, label: `${S.n} 안내 보기`, say: [S.n, `${kinds.join(', ')}${MV.josa(kinds[kinds.length - 1], '이', '가')} 있어요. 기구를 누르거나 앞에서 단추를 누르면 올라타고, 걷거나 내리기를 누르면 내려요.${two.length ? ` ${two.join(', ')}${MV.josa(two[two.length - 1], '은', '는')} 친구와 함께 탈 수 있어요!` : ''}`] }];
  const front = R.world(0, 4.1); return { G, pad, name: S.n, seats: R.seats, solids: [...R.solids, ...[-.62, 0, .62].map(d => ({ ...R.world(sx + d, sz), r: .22 }))], spots, run: R.run, front: { ...front, ry: ry + PI }, x: gx, z: gz };
};

/* ---------- 1번 섬: 하나 둘 놀이터 ---------- */
MV.addGym(1, { n: '운동 놀이터', sub: '하나, 둘, 셋, 넷!', floor: ({ pad, disc }) => { pad(-2.9, -1.75, 3.7, 2.3, '#ffd98a'); disc(1.35, -1.55, 1.62, '#ff9a86'); pad(-3, 1.75, 4.5, 1.3, '#a9d8f0'); disc(.55, 1.55, 1.5, '#ffd98a'); pad(3.15, 1.5, 1.15, 2, '#ffb9a8'); pad(4.65, 1.4, 1.3, 1.9, '#a9d8f0'); }, machines: [{ rides: RIDES, hard: HARD, build: ({ k, part, bar }) => {
  /* 그네 */
  bar([-4.95, 2.75, -1.75], [-.85, 2.75, -1.75], .075, coral); [-4.85, -.95].forEach(x => { bar([x, 2.8, -1.75], [x, 0, -2.6], .075, coral); bar([x, 2.8, -1.75], [x, 0, -.9], .075, coral); bar([x, 1.1, -2.27], [x, 1.1, -1.23], .05, coral); k.add(ball(.13, 12, 9), yel, { x, y: 2.78, z: -1.75 }); [-2.6, -.9].forEach(z => k.add(cyl(.13, .15, .08, 12), ink, { x, y: .09, z })); });
  const swings = [-3.75, -2.05].map((x, i) => part(x, 2.75, -1.75, q => { [-.36, .36].forEach(d => { q.add(cyl(.018, .018, 2.1, 6), grey, { x: d, y: -1.07 }); q.add(torus(.06, .02, 6, 12), grey, { x: d, y: -.03, ry: PI / 2 }); }); q.add(rbox(.86, .09, .4, .04), i ? blue : teal, { y: -2.15 }); }));
  /* 트램펄린 */
  k.add(torus(1.36, .1, 10, 44), blue, { x: 1.35, y: .54, z: -1.55, rx: PI / 2 }); for (let i = 0; i < 6; i++) { const a = i * PI / 3; k.add(cyl(.05, .06, .5, 8), grey, { x: 1.35 + Math.cos(a) * 1.34, y: .28, z: -1.55 + Math.sin(a) * 1.34 }); }
  const mat = part(1.35, .53, -1.55, q => { q.add(cyl(1.28, 1.28, .03, 40), '#3d4f5c'); q.add(cyl(.98, .98, .034, 36), '#4d6270'); q.add(torus(.55, .02, 6, 34), '#fff3d6', { y: .02, rx: PI / 2 }); [-.62, .62].forEach(x => q.add(cyl(.2, .2, .04, 20), yel, { x })); });
  /* 시소 */
  k.add(cone(.42, .72, 4), coral, { x: -3, y: .4, z: 1.75, ry: PI / 4 }); k.add(cyl(.09, .09, .62, 14), ink, { x: -3, y: .72, z: 1.75, rx: PI / 2 });
  const beam = part(-3, .74, 1.75, q => { q.add(rbox(4.5, .11, .36, .05), yel, { y: .03 }); [-1, 1].forEach(s => { q.add(rbox(.62, .07, .46, .03), s < 0 ? teal : blue, { x: s * 1.86, y: .11 }); q.add(cyl(.03, .03, .42, 8), ink, { x: s * 1.36, y: .28 }); q.add(caps(.036, .34), cream, { x: s * 1.36, y: .49, rx: PI / 2 }); }); for (let i = -3; i < 4; i++) q.add(rbox(.03, .012, .34, .004), '#c98a1c', { x: i * .4, y: .09 }); });
  /* 허리돌리기 */
  k.add(cyl(.62, .7, .08, 28), ink, { x: .55, y: .09, z: 1.55 }); k.add(cyl(.09, .11, 1.3, 14), teal, { x: .55, y: .7, z: 1.55 }); k.add(torus(.36, .04, 9, 28), yel, { x: .55, y: 1.16, z: 1.55, rx: PI / 2 }); k.add(ball(.14, 14, 10), yel, { x: .55, y: 1.4, z: 1.55 }); [0, 1, 2].forEach(i => { const a = PI / 2 + i * TAU / 3; k.add(caps(.028, .3), teal, { x: .55 + Math.cos(a) * .18, y: 1.16, z: 1.55 + Math.sin(a) * .18, rz: PI / 2, ry: -a }); bar([.55, .09, 1.55], [.55 + Math.cos(a) * .98, .09, 1.55 + Math.sin(a) * .98], .06, ink); });
  const discs = [0, 1, 2].map(i => { const r = RIDES[6 + i]; return part(r.x, .1, r.z, q => { q.add(cyl(.42, .44, .07, 28), [coral, blue, teal][i]); q.add(cyl(.33, .33, .08, 26), cream); q.add(rbox(.1, .012, .5, .004), [coral, blue, teal][i], { y: .042 }); }); });
  /* 자전거: 바퀴와 발판이 돕니다 */
  k.add(rbox(.7, .08, .22, .03), ink, { x: 3.15, y: .1, z: .82 }); k.add(rbox(.7, .08, .22, .03), ink, { x: 3.15, y: .1, z: 2.18 }); bar([3.15, .12, .82], [3.15, .12, 2.18], .05, ink); bar([3.15, .12, 1.1], [3.15, .8, 1.12], .055, coral); bar([3.15, .4, 1.4], [3.15, .7, 1.12], .045, coral); bar([3.15, .4, 1.4], [3.15, 1.02, 1.86], .05, coral); [-.17, .17].forEach(d => bar([3.15 + d, .52, 2], [3.15 + d * .6, 1, 1.86], .03, coral)); bar([3.15, 1, 1.86], [3.15, 1.2, 1.78], .04, ink); k.add(caps(.036, .6), ink, { x: 3.15, y: 1.2, z: 1.76, rz: PI / 2 }); [-.36, .36].forEach(d => k.add(caps(.048, .1), yel, { x: 3.15 + d, y: 1.2, z: 1.76, rz: PI / 2 })); k.add(ball(1, 14, 9), ink, { x: 3.15, y: .84, z: 1.14, sx: .2, sy: .06, sz: .24 });
  const wheel = part(3.15, .52, 2, q => { q.add(torus(.36, .055, 9, 32), ink, { ry: PI / 2 }); for (let i = 0; i < 5; i++) q.add(cyl(.014, .014, .68, 5), grey, { rx: i * PI / 5 }); q.add(cyl(.07, .07, .14, 12), yel, { rz: PI / 2 }); q.add(ball(.05, 8, 6), coral, { y: .24 }); }), crank = part(3.15, .42, 1.4, q => { q.add(cyl(.1, .1, .05, 18), yel, { rz: PI / 2 }); [-1, 1].forEach(s => { q.add(rbox(.03, .18, .04, .01), grey, { x: s * .09, y: s * .07 }); q.add(rbox(.13, .035, .1, .012), ink, { x: s * .17, y: s * .15 }); }); });
  /* 하늘걷기 */
  [-.5, .5].forEach(d => { bar([4.65 + d, 1.6, 1.3], [4.65 + d, .05, .86], .055, teal); bar([4.65 + d, 1.6, 1.3], [4.65 + d, .05, 1.74], .055, teal); k.add(ball(.1, 12, 9), yel, { x: 4.65 + d, y: 1.62, z: 1.3 }); }); bar([4.15, 1.05, 1.62], [5.15, 1.05, 1.62], .04, yel); bar([4.15, .1, .86], [5.15, .1, .86], .045, teal);
  const legs = [-1, 1].map(s => part(4.65 + s * .42, 1.6, 1.3, q => { q.add(cyl(.028, .028, 1.32, 8), grey, { y: -.66 }); q.add(rbox(.34, .05, .38, .02), s < 0 ? coral : blue, { x: -s * .24, y: -1.31, z: .03 }); }));
  let psi = .2, spin = 0;
  return q => {
    const { t, dt, at, put, arms, feet } = q, P = RIDES.map((_, i) => q.P(i));
    [0, 1].forEach(i => { const w = SW * t + i * 1.2, f = -Math.sin(w) * (.62 * P[i] + .03), a = at(i), R = RIDES[i]; swings[i].rotation.x = f; if (a) { put(i, R.x, 2.75 - 2.4 * Math.cos(f), R.z - 2.4 * Math.sin(f), 0, f); arms(i, -2.35, .1); const c = Math.cos(w) * .42 * P[i]; feet(i, -1.35 + c, -1.35 + c); } });
    let dip = 0; [2, 3].forEach(i => { const a = at(i), R = RIDES[i], n = t / R.per + (i - 2) * .5, u = n - Math.floor(n), h = 4 * u * (1 - u) * 1.08 * P[i], d = .15 * P[i] * Math.max(0, 1 - h / .22); if (!a) return; dip = Math.max(dip, d); const turn = Math.floor(n) % 4 === 3 ? TAU * u * u * (3 - 2 * u) * (P[i] > .8 ? 1 : 0) : 0; put(i, R.x, R.h + h - d, R.z, turn); arms(i, -.25, .45 + 1.95 * h); feet(i, -.45 * h, .4 * h); }); mat.position.y = .53 - dip * .8;
    { const L = at(4), Q = at(5), hop = Math.max(0, Math.sin(t * 2)), to = L && Q ? .23 * Math.sin(t * 2) : L ? .23 - .21 * hop : Q ? .21 * hop - .23 : .2; psi = lerp(psi, to, 1 - Math.exp(-dt * 8)); beam.rotation.z = psi; [[L, -1, 4], [Q, 1, 5]].forEach(([a, s, i]) => { if (!a) return; put(i, -3 + s * 1.85 * Math.cos(psi), .58 + s * 1.85 * Math.sin(psi), 1.75, -s * PI / 2, s * psi); arms(i, -1.12, .08); feet(i, -1.15, -1.15); }); }
    [6, 7, 8].forEach((i, j) => { const a = at(i), R = RIDES[i], w = Math.sin(t * 2.6 + j * 2.1) * .85 * P[i]; discs[j].rotation.y = w; if (a) { put(i, R.x, R.h, R.z, R.yaw + w); a.head.rotation.y = -w * .75; arms(i, -1.1, .12); } });
    spin += dt * 5.2 * P[9]; { const a = at(9), R = RIDES[9], w = a ? t * 5.2 % TAU : spin; wheel.rotation.x = w; crank.rotation.x = w; if (a) { put(9, R.x, R.h + Math.sin(w * 2) * .012, R.z - .16, 0, .1); arms(9, -1.35, .06); feet(9, -.95 + Math.sin(w) * .5 * P[9], -.95 - Math.sin(w) * .5 * P[9]); } }
    { const a = at(10), R = RIDES[10], w = Math.sin(t * 2.5) * P[10]; legs[0].rotation.x = w * .2; legs[1].rotation.x = -w * .2; if (a) { put(10, R.x, R.h + Math.abs(w) * .05, R.z, 0); arms(10, -1.2 - w * .22, .1, -1.2 + w * .22); feet(10, w * .95, -w * .95); } }
  };
} }] });
})();
