/* 운동 놀이터: 섬마다 하나. 기구에 올라타면 움직입니다.
 * 박자는 서버 시각으로 맞추므로, 같이 탄 사람 모두에게 똑같은 움직임으로 보입니다. */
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
const HARD = [[-4.85, -2.6, .16], [-4.85, -.9, .16], [-.95, -2.6, .16], [-.95, -.9, .16], [1.35, -1.55, 1.48], ...[-1.7, -.85, 0, .85, 1.7].map(d => [-3 + d, 1.75, .28]), [.55, 1.55, .3], ...[0, 1, 2].map(k => { const a = PI / 2 + k * TAU / 3; return [.55 + Math.cos(a) * .98, 1.55 + Math.sin(a) * .98, .34]; }), [3.15, 1.2, .36], [3.15, 1.95, .36], [4.15, 1.35, .2], [5.15, 1.35, .2], [4.65, 1.75, .25], [4.3, -2.35, .3]];
MV.RIDES = RIDES; MV.GYM = [11, 6.4];
/* 놀이터 안의 자리 → 마을 자리 */
const toWorld = ([gx, gz, ry]) => { const c = Math.cos(ry), s = Math.sin(ry); return (x, z) => ({ x: gx + x * c + z * s, z: gz - x * s + z * c }); };
/* 나무와 덤불을 비울 곳 */
MV.inGym = (D, x, z, m = 1.3) => { if (!D.gym) return false; const [gx, gz, ry] = D.gym, c = Math.cos(ry), s = Math.sin(ry), dx = x - gx, dz = z - gz; return Math.abs(dx * c - dz * s) < 5.5 + m && dx * s + dz * c > -3.2 - m && dx * s + dz * c < 3.2 + m + 1; };

const floor = (g, w, h) => {
  const u = w / 11, X = x => (x + 5.5) * u, Y = z => (z + 3.2) * u; g.fillStyle = '#fff3d6'; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 70); g.fill(); g.fillStyle = '#43aaa0'; g.beginPath(); g.roundRect(20, 20, w - 40, h - 40, 56); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 6; g.setLineDash([26, 18]); g.beginPath(); g.roundRect(46, 46, w - 92, h - 92, 38); g.stroke(); g.setLineDash([]);
  const pad = (x, z, a, b, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(X(x - a / 2), Y(z - b / 2), a * u, b * u, 34); g.fill(); }, disc = (x, z, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(X(x), Y(z), r * u, 0, 7); g.fill(); }; pad(-2.9, -1.75, 3.7, 2.3, '#ffd98a'); disc(1.35, -1.55, 1.62, '#ff9a86'); pad(-3, 1.75, 4.5, 1.3, '#a9d8f0'); disc(.55, 1.55, 1.5, '#ffd98a'); pad(3.15, 1.5, 1.15, 2, '#ffb9a8'); pad(4.65, 1.4, 1.3, 1.9, '#a9d8f0');
};

let was = new Set(); const tidy = a => { a.root.rotation.set(0, a.root.rotation.y, 0); a.head.rotation.y = 0; a.ridden = false; };
MV.buildGym = (D, flat) => {
  const [gx, gz, ry] = D.gym, world = toWorld(D.gym), G = new T.Group(), k = new Kit(), paint = MV.outPaint(); G.position.set(gx, 0, gz); G.rotation.y = ry;
  const pad = flat(new T.PlaneGeometry(11, 6.4, 18, 11).rotateX(-PI / 2), new T.MeshLambertMaterial({ map: MV.canvasTex(1100, 640, floor), transparent: true, side: T.DoubleSide }), .052, G);
  const part = (x, y, z, fn, mat) => { const q = new Kit(), g = new T.Group(); fn(q); g.add(q.mesh(mat || MV.paint())); g.position.set(x, y, z); G.add(g); return g; }, bar = (a, b, r, c) => { const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = v.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())); k.add(cyl(r, r, l, 10), c, { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2, rx: e.x, ry: e.y, rz: e.z }); };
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
  /* 팻말 */
  [-.62, .62].forEach(d => k.add(cyl(.05, .06, 1.7, 8), '#8a5a3c', { x: 4.3 + d, y: .85, z: -2.38 })); k.add(rbox(1.75, .82, .12, .07), '#a9714b', { x: 4.3, y: 1.45, z: -2.35 }); G.add(k.mesh(paint));
  G.add(MV.panel(MV.canvasTex(420, 180, (g, w, h) => { g.fillStyle = '#fff3d6'; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 24); g.fill(); g.fillStyle = teal; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `72px ${MV.TITLE}`; g.fillText('운동 놀이터', w / 2, 66, w - 24); g.fillStyle = '#c8452c'; g.font = `38px ${MV.TITLE}`; g.fillText('하나, 둘, 셋, 넷!', w / 2, 134); }), 1.6, .686, { x: 4.3, y: 1.45, z: -2.28, clear: 1 }));

  const seats = RIDES.map((r, i) => { const p = world(r.x, r.z), o = world(...r.out); return { x: +p.x.toFixed(2), z: +p.z.toFixed(2), h: r.h, ry: ry + r.yaw, ox: o.x, oz: o.z, ride: i + 1, up: !!r.up, reach: r.reach || .95, name: r.n }; });
  const solids = HARD.map(([x, z, r]) => ({ ...world(x, z), r })), sg = world(4.3, -1.45), spots = [{ x: sg.x, z: sg.z, r: 1.3, label: '운동 놀이터 안내 보기', say: ['운동 놀이터', '기구를 누르거나 앞에서 단추를 누르면 올라타요. 내릴 때는 걷거나 내리기를 누르면 돼요. 그네와 시소, 트램펄린, 허리돌리기는 친구와 함께 탈 수 있어요!'] }];
  const P = RIDES.map(() => 0); let psi = .2, spin = 0;
  const put = (a, x, y, z, yaw, pitch = 0) => { const p = world(x, z); a.root.position.set(p.x, y, p.z); a.root.rotation.set(pitch, ry + yaw, 0, 'YXZ'); }, arms = (a, x, z, r = x) => { if (a.emo || a.book) return; a.armL.rotation.x = x; a.armL.rotation.z = -z; if (!a.cup) { a.armR.rotation.x = r; a.armR.rotation.z = z; } }, feet = (a, l, r) => { a.legL.rotation.x = l; a.legR.rotation.x = r; };
  /* t: 서버 시각(초), on: 기구 번호 → 탄 캐릭터. 캐릭터의 update가 끝난 뒤에 부릅니다. */
  const run = (dt, t, on) => {
    const now = new Set(on.values()); was.forEach(a => { if (!now.has(a)) tidy(a); }); was = now; now.forEach(a => { a.ridden = true; }); RIDES.forEach((_, i) => { P[i] = lerp(P[i], on.has(i + 1) ? 1 : 0, 1 - Math.exp(-dt * (on.has(i + 1) ? 1.7 : 2.6))); }); const at = i => on.get(i + 1);
    [0, 1].forEach(i => { const w = SW * t + i * 1.2, f = -Math.sin(w) * (.62 * P[i] + .03), a = at(i), R = RIDES[i]; swings[i].rotation.x = f; if (a) { put(a, R.x, 2.75 - 2.4 * Math.cos(f), R.z - 2.4 * Math.sin(f), 0, f); arms(a, -2.35, .1); const q = Math.cos(w) * .42 * P[i]; feet(a, -1.35 + q, -1.35 + q); } });
    let dip = 0; [2, 3].forEach(i => { const a = at(i), R = RIDES[i], n = t / R.per + (i - 2) * .5, u = n - Math.floor(n), h = 4 * u * (1 - u) * 1.08 * P[i], d = .15 * P[i] * Math.max(0, 1 - h / .22); if (!a) return; dip = Math.max(dip, d); const turn = Math.floor(n) % 4 === 3 ? TAU * u * u * (3 - 2 * u) * (P[i] > .8 ? 1 : 0) : 0; put(a, R.x, R.h + h - d, R.z, turn); arms(a, -.25, .45 + 1.95 * h); feet(a, -.45 * h, .4 * h); }); mat.position.y = .53 - dip * .8;
    { const L = at(4), Q = at(5), hop = Math.max(0, Math.sin(t * 2)), to = L && Q ? .23 * Math.sin(t * 2) : L ? .23 - .21 * hop : Q ? .21 * hop - .23 : .2; psi = lerp(psi, to, 1 - Math.exp(-dt * 8)); beam.rotation.z = psi; [[L, -1], [Q, 1]].forEach(([a, s]) => { if (!a) return; put(a, -3 + s * 1.85 * Math.cos(psi), .58 + s * 1.85 * Math.sin(psi), 1.75, -s * PI / 2, s * psi); arms(a, -1.12, .08); feet(a, -1.15, -1.15); }); }
    [6, 7, 8].forEach((i, j) => { const a = at(i), R = RIDES[i], w = Math.sin(t * 2.6 + j * 2.1) * .85 * P[i]; discs[j].rotation.y = w; if (a) { put(a, R.x, R.h, R.z, R.yaw + w); a.head.rotation.y = -w * .75; arms(a, -1.1, .12); } });
    spin += dt * 5.2 * P[9]; { const a = at(9), R = RIDES[9], w = a ? t * 5.2 % TAU : spin; wheel.rotation.x = w; crank.rotation.x = w; if (a) { put(a, R.x, R.h + Math.sin(w * 2) * .012, R.z - .16, 0, .1); arms(a, -1.35, .06); feet(a, -.95 + Math.sin(w) * .5 * P[9], -.95 - Math.sin(w) * .5 * P[9]); } }
    { const a = at(10), R = RIDES[10], w = Math.sin(t * 2.5) * P[10]; legs[0].rotation.x = w * .2; legs[1].rotation.x = -w * .2; if (a) { put(a, R.x, R.h + Math.abs(w) * .05, R.z, 0); arms(a, -1.2 - w * .22, .1, -1.2 + w * .22); feet(a, w * .95, -w * .95); } }
  };
  const front = world(0, 4.1); return { G, pad, seats, solids, spots, run, front: { ...front, ry: ry + PI }, x: gx, z: gz };
};
})();
