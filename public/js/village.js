/* 바깥: 섬, 광장, 공터 8곳. 카페 겉모습은 cafes.js.
 * 섬이 여러 개여도 화면은 하나입니다. setTown으로 섬을 바꾸면 나뭇잎과 땅의 색, 카페, 문패, 지어진 집이 바뀝니다. */
(() => {
const MV = window.MV, T = window.THREE, { Kit, ball, cone, cyl, caps, torus, rbox, clamp, lerp } = MV, PI = Math.PI;

const RING = 18.4, PLAZA = 13.2;   // 순환길과 광장의 반지름. 공터와 해안선은 isles.js
const smooth = (pts, step = .6) => {
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], 0, p[1])), false, 'centripetal');
  return c.getSpacedPoints(Math.max(2, Math.ceil(c.getLength() / step)));
};
/* ---------- 섬 지도 그림 ----------
 * 가로세로 100칸짜리 정사각형에 섬을 위에서 본 모습으로 그립니다. mapX·mapZ는 마을 위치를 0~100으로 바꿉니다. */
MV.mapX = (x, n = 1) => 50 + x * 50 / MV.design(n).span; MV.mapZ = (z, n = 1) => { const D = MV.design(n); return 50 + (z - D.zc) * 50 / D.span; };
MV.drawIsle = (cv, n, homes) => {
  const g = cv.getContext('2d'), D = MV.design(n), k = cv.width / 2 / D.span, shoreR = D.R, S = MV.scape(n), snowy = S.snow > .9, land = snowy ? ['#cfdfee', '#eef5fc'] : S.land, id = p => MV.lotId(n, p.id);
  g.setTransform(k, 0, 0, k, D.span * k, (D.span - D.zc) * k); g.fillStyle = '#86cfe2'; g.fillRect(-90, -90, 180, 180); g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = .5; [[-46, -41], [41, -42], [-47, 40], [43, 44], [30, 49], [-34, 48], [46, -30], [-47, -28]].forEach(([x, z]) => { x *= D.span / 50; z = (z - 3) * D.span / 50 + D.zc; if (Math.hypot(x, z) < shoreR(Math.atan2(z, x)) + 4.5) return; g.beginPath(); g.moveTo(x - 2.4, z); g.quadraticCurveTo(x - 1.2, z - 1.3, x, z); g.quadraticCurveTo(x + 1.2, z - 1.3, x + 2.4, z); g.stroke(); });
  const shape = (d, c) => { g.beginPath(); for (let i = 0; i <= 180; i++) { const th = i / 180 * PI * 2, r = shoreR(th) + d; g.lineTo(Math.cos(th) * r, Math.sin(th) * r); } g.closePath(); g.fillStyle = c; g.fill(); };
  shape(2, '#c6ebf0'); shape(.4, '#f8e3b0'); shape(-2.6, land[0]); shape(-3.2, land[1]);
  g.save(); g.translate(0, D.dz); g.fillStyle = '#b07a4a'; g.fillRect(-1.6, 38, 3.2, 10); g.strokeStyle = '#8a5a34'; g.lineWidth = .3; for (let z = 39.2; z < 48; z += 1.4) { g.beginPath(); g.moveTo(-1.6, z); g.lineTo(1.6, z); g.stroke(); }
  g.beginPath(); g.ellipse(4.2, 46, 1.5, 2.9, 0, 0, 7); g.fillStyle = '#d9472f'; g.fill(); g.beginPath(); g.ellipse(4.2, 46, .9, 2, 0, 0, 7); g.fillStyle = '#fff3da'; g.fill(); g.restore();
  const roads = D.ROADS.map(p => smooth(p, 1.5)); [[snowy ? '#cdbb98' : '#dcb878', 4], [snowy ? '#f3ead6' : '#f6e2b0', 3.2]].forEach(([c, w]) => { g.strokeStyle = c; g.lineWidth = w; roads.forEach(q => { g.beginPath(); q.forEach(p => g.lineTo(p.x, p.z)); g.stroke(); }); g.beginPath(); g.arc(0, 0, RING, 0, 7); g.stroke(); });
  g.beginPath(); g.arc(0, 0, PLAZA, 0, 7); g.fillStyle = '#e8957a'; g.fill(); g.beginPath(); g.arc(0, 0, PLAZA - .9, 0, 7); g.fillStyle = '#f8ebca'; g.fill();
  const leaf = { pine: '#3d9a68', pink: '#f5a5b9', gold: '#efb846' }, dye = t => (S.on && (t.kind === 'pine' ? S.pine : S.all || !leaf[t.kind])) ? (Math.sin(t.x * 1.7 + t.z * 2.3) > 0 ? S.A : S.B) : null; plant(D).trees.forEach(t => { if (t.off) return; const r = (t.kind === 'pine' ? 1.15 : 1.4) * t.s; g.beginPath(); g.arc(t.x + .35, t.z + .45, r, 0, 7); g.fillStyle = 'rgba(30,80,40,.2)'; g.fill(); g.beginPath(); g.arc(t.x, t.z, r, 0, 7); const q = dye(t); g.fillStyle = q ? snowy ? q[0] : q[+(q === S.B)] : leaf[t.kind] || '#5fb552'; g.fill(); g.beginPath(); g.arc(t.x - .25 * r, t.z - .28 * r, r * .56, 0, 7); g.fillStyle = snowy ? 'rgba(255,255,255,.92)' : q ? q[1] : 'rgba(255,255,255,.28)'; g.fill(); });
  const box = (x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); };
  /* 카페 */
  MV.shopIcon(g, n); g.textAlign = 'center'; g.textBaseline = 'middle';
  if (D.look) { g.save(); g.translate(D.mark[0], D.mark[1]); D.look.icon(g); g.restore(); }
  /* 섬마다 더 있는 구조물 */
  (MV.MORE[D.id - 1] || []).forEach(q => { if (q.wear) return; if (q.farm) { MV.farmIcon(g, q); return; } const [t, c] = q.icon, [x, z] = q.at; g.beginPath(); g.arc(x, z, 3, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.beginPath(); g.arc(x, z, 2.55, 0, 7); g.fillStyle = c; g.fill(); g.fillStyle = '#fff'; g.font = `${t.length > 3 ? 1.9 : t.length > 1 ? 2.4 : 3.5}px ${MV.TITLE}`; g.fillText(t, x, z + .14, 4.5); });
  /* 운동 놀이터 */
  { const [x, z, a] = D.gym; g.save(); g.translate(x, z); g.rotate(-a); box(-5.5, -3.2, 11, 6.4, 1.4, '#fff3d6'); box(-5, -2.7, 10, 5.4, 1.1, MV.gymOf(D).bg || '#43aaa0'); g.strokeStyle = '#fff3d6'; g.lineWidth = 1; g.beginPath(); g.moveTo(-2, 0); g.lineTo(2, 0); g.stroke(); [[-2.6, 2.8], [-1.7, 2], [1.7, 2], [2.6, 2.8]].forEach(([q, l]) => { g.beginPath(); g.moveTo(q, -l / 2); g.lineTo(q, l / 2); g.stroke(); }); g.restore(); }
  /* 공터와 집 */
  D.PLOTS.forEach(p => {
    const o = homes.get(id(p)), { x, z } = p; g.beginPath(); g.roundRect(x - p.w / 2, z - p.d / 2, p.w, p.d, 1); g.fillStyle = o ? 'rgba(255,255,255,.35)' : 'rgba(255,253,244,.62)'; g.fill(); g.strokeStyle = o?.me ? '#ffb514' : '#fffdf4'; g.lineWidth = o ? o.me ? 1 : .7 : .6; g.setLineDash(o ? [] : [1.5, 1.2]); g.stroke(); g.setLineDash([]);
    if (!o) { g.fillStyle = '#5c7a4a'; g.font = `4.2px ${MV.TITLE}`; g.fillText('+', x, z + .1); return; }
    MV.homeIcon(g, x, z + 3.2, o.h);
  });
};
/* 지도에 그리는 작은 집. (x, y)는 바닥 가운데 */
MV.homeIcon = (g, x, y, h) => {
  const W = MV.WALLS[h.wl], R = MV.ROOFS[h.rf], box = (a, b, w, d, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x + a, y + b, w, d, r); g.fill(); }, oval = (a, b, rx, ry, c, s = 0, e = 7) => { g.fillStyle = c; g.beginPath(); g.ellipse(x + a, y + b, rx, ry, 0, s, e); g.fill(); }, poly = (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach(([a, b]) => g.lineTo(x + a, y + b)); g.closePath(); g.fill(); g.strokeStyle = c; g.lineWidth = .5; g.stroke(); }, door = (c = '#8a5434') => box(-.7, -1.9, 1.4, 1.9, .5, c), win = (...l) => l.forEach(([a, b, r = .5]) => oval(a, b, r, r, '#8fc7d8')), PI = Math.PI;
  const plain = (w, H, flat) => { box(-w / 2, -H, w, H, .3, W); door(); g.fillStyle = '#8fc7d8'; g.fillRect(x - w / 2 + .7, y - 1.7, 1, 1); g.fillRect(x + w / 2 - 1.7, y - 1.7, 1, 1); if (H > 4) [-1.6, 1.6].forEach(q => g.fillRect(x + q - .5, y - 3.8, 1, 1)); poly([[-w / 2 - .7, -H + .2], [-flat, -H - 2.8], [flat, -H - 2.8], [w / 2 + .7, -H + .2]], R); };
  ({
    0: () => plain(5.4, 3.4, 0), 1: () => plain(6, 3.4, 1.4), 2: () => plain(6, 4.6, 1.4),
    3: () => { poly([[-3, 0], [0, -5], [3, 0]], R); poly([[-1.3, 0], [0, -3], [1.3, 0]], W); }, 4: () => { box(-1.8, -3, 3.6, 3, .8, W); oval(0, -2.6, 3.4, 3.2, R, PI, PI * 2); [[-1.6, -3.8], [.3, -4.7], [1.9, -3.6]].forEach(([a, b]) => oval(a, b, .5, .4, '#fffaf0')); door(); },
    5: () => { box(-2.7, -5.2, 5.4, 5.2, .9, W); [[-1.6, -4], [1.6, -4], [-1.8, -1.3], [1.8, -1.3]].forEach(([a, b]) => oval(a, b, .55, .55, R)); door(); }, 6: () => { poly([[-2.8, -3.6], [-2.5, -6], [-.9, -4.7]], R); poly([[2.8, -3.6], [2.5, -6], [.9, -4.7]], R); oval(0, -2.6, 3.1, 2.6, W); win([-1.3, -3.2, .55], [1.3, -3.2, .55]); door(R); },
    7: () => { for (let i = 0; i < 5; i++) box(-3.2 + i * .62, -1.1 * (i + 1), 6.4 - i * 1.24, 1.15, .1, i % 2 ? R : W); door(); }, 8: () => { oval(-1.7, -5, 2, 1.8, '#4a9d4f'); oval(1.7, -5, 2, 1.8, '#4a9d4f'); oval(0, -6.4, 2.2, 1.7, '#5cb04f'); box(-1.3, -3.6, 2.6, 3.6, .3, '#a06c48'); box(-1.5, -5.4, 3, 1.8, .2, W); poly([[-2, -5.4], [0, -7], [2, -5.4]], R); door('#6d3f27'); },
    9: () => { poly([[-2.4, 0], [-1.4, -2.6], [1.4, -2.6], [2.4, 0]], R); box(-1.6, -5, 3.2, 4.8, 1.2, W); poly([[-1.4, -4.8], [0, -7.4], [1.4, -4.8]], R); win([0, -3.6, .6]); door(R); }, 10: () => { [-2.6, 2.6].forEach(a => { box(a - .8, -4.6, 1.6, 4.6, .1, W); poly([[a - 1.1, -4.6], [a, -6.6], [a + 1.1, -4.6]], R); }); box(-2, -3.6, 4, 3.6, .1, W); box(-1.1, -5.2, 2.2, 2, .1, W); poly([[-1.4, -5.2], [0, -7.2], [1.4, -5.2]], R); door(R); },
    11: () => { oval(0, -2.2, 2.6, 2.3, '#c9dcec'); oval(0, -2.3, 2.4, 2.1, '#fff'); oval(0, -5, 1.7, 1.6, '#c9dcec'); oval(0, -5, 1.5, 1.4, '#fff'); box(-1.5, -4.1, 3, .7, .3, R); box(-1.7, -6.3, 3.4, .4, .1, '#33424f'); box(-1, -7.6, 2, 1.4, .1, '#33424f'); oval(-.5, -5.2, .2, .2, '#33424f'); oval(.5, -5.2, .2, .2, '#33424f'); poly([[0, -4.9], [.9, -4.6], [0, -4.5]], '#ff9340'); door(R); },
    12: () => { box(-2.8, -3.4, 5.6, 3.4, .3, '#c98a4f'); poly([[-3.4, -3.2], [0, -6.2], [3.4, -3.2]], R); for (let i = 0; i < 7; i++) oval(-3 + i, -3.2, .5, .45, '#fff'); win([-1.7, -1.5], [1.7, -1.5]); door(); }, 13: () => { box(-2.9, -3, 5.8, 3, .5, W); box(-1.9, -5, 3.8, 2.2, .4, '#ffe0e6'); for (let i = 0; i < 6; i++) oval(-2.5 + i, -2.9, .5, .55, '#fff'); poly([[-.9, -6.1], [0, -4.9], [.9, -6.1], [0, -6.6]], '#e8404f'); door(R); },
    14: () => { oval(0, -2.4, 3.1, 2.8, '#2f7d46'); oval(0, -2.4, 2.8, 2.5, '#eaf6d2'); oval(0, -2.4, 2.5, 2.2, '#f0505c'); [[-1.5, -3], [1.5, -3], [0, -4], [-1.8, -1.6], [1.8, -1.6]].forEach(([a, b]) => oval(a, b, .16, .28, '#3b2a2a')); door(R); }, 15: () => { [-1.9, 1.9, -1, 1, 0].forEach((a, i) => oval(a, -2.4, 1.3, 2.4, i % 2 ? '#f08a2c' : '#e87a1e')); box(-.3, -5.6, .7, 1.2, .2, '#6f8f3c'); poly([[-1.9, -2.7], [-1.3, -3.6], [-.8, -2.7]], '#7a3d12'); poly([[1.9, -2.7], [1.3, -3.6], [.8, -2.7]], '#7a3d12'); door(R); },
    16: () => { [[5.4, W], [4.9, '#fff3d6'], [5.3, W]].forEach(([w, c], i) => box(-w / 2, -1.15 * (i + 1), w, 1.05, .3, c)); poly([[-3.4, -3.2], [-2.7, -5.6], [2.7, -5.6], [3.4, -3.2]], R); g.fillStyle = '#fffaf0'; g.fillRect(x - 1.7, y - 4.6, 1.3, .4); g.fillRect(x - 1.25, y - 5.05, .4, 1.3); g.fillRect(x + .5, y - 4.6, 1.3, .4); door(R); },
    17: () => { g.strokeStyle = R; g.lineWidth = .7; g.beginPath(); g.ellipse(x - 2.6, y - 2.6, 1.1, 1.3, 0, 0, 7); g.stroke(); poly([[1.6, -1.6], [2.3, -1.9], [3.7, -4], [3, -4.3], [1.8, -3.2]], W); oval(0, -2.3, 2.6, 2.3, W); oval(0, -4.3, 1.5, .9, R, PI, PI * 2); oval(0, -5.4, .4, .4, '#ffc145'); win([-1.3, -3, .45], [1.3, -3, .45]); door(R); },
    18: () => { oval(-.1, -.6, 3.4, .7, W); box(-3.2, -3, 1.1, 2.7, .5, W); oval(-2.7, -3.2, .9, .85, W); [-3.1, -2.3].forEach(a => { box(a - .1, -4.9, .2, 1.4, .1, W); oval(a, -4.9, .28, .28, '#33424f'); }); oval(.8, -2.9, 2.6, 2.6, R); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = .4; g.beginPath(); for (let a = 0; a < 14; a += .3) { const r = 2.2 * Math.exp(-.15 * a); g.lineTo(x + .8 + Math.cos(a) * r, y - 2.9 + Math.sin(a) * r); } g.stroke(); door(); },
    19: () => { poly([[1.6, -3.6], [2.9, -5.9], [3.4, -4.7], [2.6, -3]], W); oval(2.5, -6, .9, .4, W, 0); oval(3.7, -5, .7, .4, W); g.strokeStyle = '#7fd3ee'; g.lineWidth = .4; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(x - .4, y - 4.7); g.quadraticCurveTo(x - .4, y - 6.4, x - .4 + s * 1.1, y - 5.6); g.stroke(); }); oval(0, -2.5, 3.2, 2.5, W); oval(0, -1.4, 2.9, 1.4, '#fffaf0'); oval(-1.7, -3.1, .3, .3, '#33424f'); oval(1.7, -3.1, .3, .3, '#33424f'); door(R); },
    20: () => { poly([[-2.1, 0], [-1.4, -5], [1.4, -5], [2.1, 0]], W); oval(0, -4.9, 1.8, 1.5, R, PI, PI * 2); g.save(); g.translate(x, y - 4.9); g.rotate(.5); for (let i = 0; i < 4; i++) { g.rotate(PI / 2); g.fillStyle = '#8a5a3c'; g.fillRect(-.12, 0, .24, 3); g.fillStyle = '#fffaf0'; g.fillRect(.1, .9, .85, 2); } g.restore(); oval(0, -4.9, .4, .4, '#ffc145'); door(R); },
    21: () => { box(.3, -6.4, 1.9, 6.2, .1, '#fffaf0'); g.fillStyle = R; [-5.6, -3.6].forEach(b => g.fillRect(x + .3, y + b, 1.9, .95)); box(.5, -7.5, 1.5, 1.1, .1, '#ffe08a'); box(0, -6.6, 2.5, .3, .1, '#33424f'); poly([[.1, -7.4], [1.25, -8.7], [2.4, -7.4]], R); box(-2.7, -2.5, 5.4, 2.5, .2, W); poly([[-3.3, -2.4], [-2.4, -4], [2.4, -4], [3.3, -2.4]], R); win([-1.7, -1.4], [1.7, -1.4]); door(); },
    22: () => { [[-2.7, 1.35, 1.9], [2.7, 1.35, 1.9], [0, 2.1, 2.8]].forEach(([a, r, H]) => { oval(a, -H, r, r, '#dff6fb'); box(a - r, -H, r * 2, H, .1, '#dff6fb'); oval(a, -H * .7, r * .55, r * .6, '#6cbf5c'); g.strokeStyle = '#ffffff'; g.lineWidth = .28; g.beginPath(); g.arc(x + a, y - H, r, PI, 0); g.stroke(); [-.5, 0, .5].forEach(u => { g.beginPath(); g.moveTo(x + a + u * r, y); g.lineTo(x + a + u * r, y - H - r * Math.sqrt(1 - u * u)); g.stroke(); }); box(a - r - .1, -.8, r * 2 + .2, .8, .1, W); poly([[a - .25, -H - r], [a, -H - r - 1], [a + .25, -H - r]], '#f2b632'); }); door(R); },
    23: () => { [-1, 1].forEach(s => { box(s * 2.5 - 1.4, -3.4, 2.8, 3.4, .1, W); poly([[s * 2.5 - 1.7, -3.3], [s * 2.5 - .9, -4.9], [s * 2.5 + .9, -4.9], [s * 2.5 + 1.7, -3.3]], R); g.fillStyle = '#8fc7d8'; [-.6, .6].forEach(q => [-2.8, -1.4].forEach(b => g.fillRect(x + s * 2.5 + q - .3, y + b, .6, .9))); }); box(-1.3, -6.6, 2.6, 6.6, .1, '#efe3cf'); poly([[-1.6, -6.5], [0, -9], [1.6, -6.5]], R); oval(0, -5.3, 1.05, 1.05, '#f2b632'); oval(0, -5.3, .82, .82, '#fffdf4'); g.strokeStyle = '#33424f'; g.lineWidth = .22; g.beginPath(); g.moveTo(x, y - 5.9); g.lineTo(x, y - 5.3); g.lineTo(x + .5, y - 5.1); g.stroke(); door(R); },
    24: () => { [-1, 1].forEach(s => { box(s * 2.9 - 1.3, -3.7, 2.6, 3.7, .1, W); poly([[s * 2.9 - 1.5, -3.7], [s * 2.9 - .8, -5], [s * 2.9 + .8, -5], [s * 2.9 + 1.5, -3.7]], R); g.fillStyle = '#8fc7d8'; [-.55, .55].forEach(q => [-3.1, -1.5].forEach(b => g.fillRect(x + s * 2.9 + q - .28, y + b, .56, 1))); }); box(-1.9, -4.8, 3.8, 4.8, .1, '#fffdf6'); poly([[-2.2, -4.7], [0, -5.9], [2.2, -4.7]], '#f2b632'); box(-1.3, -6.5, 2.6, 1, .1, '#fffdf6'); oval(0, -6.3, 1.45, 1.5, R, PI, PI * 2); box(-1.5, -6.5, 3, .28, .1, '#f2b632'); poly([[-.25, -7.7], [0, -8.9], [.25, -7.7]], '#f2b632'); g.fillStyle = '#e9d9b0'; [-1.5, -.95, .7, 1.25].forEach(a => g.fillRect(x + a, y - 3, .28, 3)); door(R); },
    /* 한국식 집. eave: 처마 끝이 올라간 기와지붕 */
    ...(() => {
      const eave = (a, b, w, H, t = .5) => { g.fillStyle = R; g.beginPath(); g.moveTo(x + a - w / 2, y + b - .35); g.quadraticCurveTo(x + a - w * t * .5 - .3, y + b - H * .35, x + a - w * t / 2, y + b - H); g.quadraticCurveTo(x + a, y + b - H + .35, x + a + w * t / 2, y + b - H); g.quadraticCurveTo(x + a + w * t * .5 + .3, y + b - H * .35, x + a + w / 2, y + b - .35); g.quadraticCurveTo(x + a, y + b + .35, x + a - w / 2, y + b - .35); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = .16; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(x + a + i * w * t * .14, y + b - H + .3); g.lineTo(x + a + i * w * .13, y + b - .1); g.stroke(); } };
      const body = (a, w, H, c = W, n = 3) => { box(a - w / 2, -H, w, H, .1, c); g.fillStyle = '#8a5434'; for (let i = 0; i <= n; i++) g.fillRect(x + a - w / 2 + (w - .3) * i / n, y - H, .3, H); }, paper = l => l.forEach(([a, b, w, H]) => { g.fillStyle = '#8a5434'; g.fillRect(x + a - w / 2 - .12, y + b - .12, w + .24, H + .24); g.fillStyle = '#fff3d8'; g.fillRect(x + a - w / 2, y + b, w, H); }), hay = (a, b, w, H) => { oval(a, b, w, H, R, PI, PI * 2); box(a - w, b - .25, w * 2, .6, .3, R); g.strokeStyle = 'rgba(120,80,30,.45)'; g.lineWidth = .16; [-.55, 0, .55].forEach(q => { g.beginPath(); g.moveTo(x + a + q * w, y + b); g.lineTo(x + a + q * w * .8, y + b - H * (1 - Math.abs(q) * .3)); g.stroke(); }); };
      return {
        25: () => { body(0, 5.4, 2.6); paper([[-1.7, -1.9, .9, .9], [1.7, -1.9, .9, .9], [0, -1.9, 1.2, 1.8]]); hay(0, -2.5, 3.4, 2.7); oval(1.3, -4.7, .5, .45, '#eef7d0'); oval(-1.2, -4.8, .42, .4, '#eef7d0'); },
        26: () => { box(-3, -2.6, 3.8, 2.6, .1, W); door('#6b3f29'); paper([[-2, -1.9, .8, .8]]); hay(-1.1, -2.5, 2.5, 2.3); g.strokeStyle = '#8a5434'; g.lineWidth = .32; g.beginPath(); g.arc(x + 2.2, y - 1.9, 1.7, 0, 7); g.stroke(); g.lineWidth = .2; for (let i = 0; i < 4; i++) { const a = i * PI / 4; g.beginPath(); g.moveTo(x + 2.2 - Math.cos(a) * 1.7, y - 1.9 - Math.sin(a) * 1.7); g.lineTo(x + 2.2 + Math.cos(a) * 1.7, y - 1.9 + Math.sin(a) * 1.7); g.stroke(); } },
        27: () => { body(0, 5.6, 2.8); paper([[-1.8, -2, 1.1, 1.1], [1.8, -2, 1.1, 1.1], [0, -2.1, 1.3, 2.1]]); eave(0, -2.6, 7.4, 2.8); }, 28: () => { box(-2.4, -.5, 4.8, .5, .1, '#d8d2c5'); body(0, 4, 2.7, W, 3); g.fillStyle = '#a8382c'; [-2, 1.7].forEach(q => g.fillRect(x + q, y - 2.7, .3, 2.7)); paper([[0, -2.1, 1.1, 1.9]]); eave(0, -2.6, 6.2, 3, .12); oval(0, -5.8, .35, .5, '#f2b632'); },
        29: () => { box(-2.5, -4.9, 5, 2.3, .1, W); g.fillStyle = '#a8382c'; [-2.5, -.95, .65, 2.2].forEach(q => g.fillRect(x + q, y - 4.9, .3, 2.3)); paper([[-1.5, -4.3, .9, 1.3], [0, -4.3, .9, 1.3], [1.5, -4.3, .9, 1.3]]); box(-2.8, -2.7, 5.6, 2.7, .1, '#c9c2b3'); oval(0, -1.2, .85, .85, '#a8382c', PI, PI * 2); box(-.85, -1.3, 1.7, 1.3, 0, '#a8382c'); eave(0, -4.7, 7, 2.5); },
        30: () => { body(0, 5, 3); paper([[0, -2.2, 1.4, 2.2], [-1.6, -2.1, .9, 1.6], [1.6, -2.1, .9, 1.6]]); eave(0, -2.9, 6.6, 2, .6); box(-1.5, -5.7, 3, 1.1, .1, W); eave(0, -5.4, 4.8, 1.8); [-1, 1].forEach(s => { body(s * 3.2, 1.7, 2.2, W, 1); paper([[s * 3.2, -1.6, .8, .9]]); eave(s * 3.2, -2.1, 2.7, 1.7, .1); }); },
        31: () => { box(-4, -.8, 8, .8, .1, '#d8d2c5'); box(-3, -3.2, 6, 2.5, .1, '#c9543f'); paper([[-1.9, -2.6, .9, 1.7], [0, -2.6, 1.1, 1.7], [1.9, -2.6, .9, 1.7]]); box(-3.1, -3.4, 6.2, .5, .1, '#2c8c78'); eave(0, -3.2, 8.8, 2, .62); box(-2, -5.8, 4, 1, .1, '#c9543f'); box(-2.1, -5.9, 4.2, .4, .1, '#2c8c78'); eave(0, -5.6, 6.6, 2.2); [-1, 1].forEach(s => oval(s * 1.7, -7.9, .3, .4, '#f2b632')); },
      };
    })(),
  })[h.k]?.();
};
const BENCH = [[-6.6, 15.4, .4], [6.6, 15.4, -.4], [-15.4, -1, PI / 2], [15.4, -1, -PI / 2], [-4.6, -11.2, 0], [4.6, -11.2, 0]], LAMP = [...Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * PI * 2; return [Math.cos(a) * 16.1, Math.sin(a) * 16.1]; }), [-3.2, 31.5], [3.2, 31.5], [-3.2, 20.9], [3.2, 20.9]];
const benchAt = ([x, z, ry]) => [-.7, 0, .7].map(q => ({ x: x + Math.cos(ry) * q, z: z - Math.sin(ry) * q, r: .36 }));
/* 나무, 덤불, 꽃 심을 자리. 섬마다 한 번만 정해 두고 지도와 3D가 함께 씁니다. */
const planted = new Map(), plant = (D, r = MV.seeded(100 + D.id * 13)) => {
  if (planted.has(D.id)) return planted.get(D.id); const shoreR = D.R, first = D.id === 1, curves = D.ROADS.map(p => smooth(p)), kinds = D.look?.trees || ['round', 'round', 'round', 'fruit', 'pine', 'pink', 'gold'], most = first ? 96 : 80, edge = first ? 52 : 50;
  const solid = [...LAMP.map(([x, z]) => ({ x, z, r: .22 })), ...BENCH.flatMap(benchAt), { x: -3.5, z: 25, r: .5 }, { x: 3.5, z: 25, r: .5 }, ...D.PLOTS.flatMap(({ x, z, w, d }) => [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [-1, 1], [-1, 0]].map(([a, b]) => ({ x: x + a * w / 2, z: z + b * d / 2, r: .14 })))]; if (D.mark) solid.push({ x: D.mark[0], z: D.mark[1], r: D.mark[2] + .3 }, { x: D.mark[0], z: D.mark[1] + D.mark[2] + 3, r: 3.4 }, { x: D.mark[0] + 3, z: D.mark[1] + D.mark[2] + 2.5, r: 3 });   // 구조물 앞은 트이게
  if (!first) solid.push({ x: -10.4, z: 12.2, r: 2.6 }, { x: 10.4, z: 12.2, r: 2.6 }, { x: -13.6, z: 7.5, r: 1.6 }, { x: 13.6, z: 7.5, r: 1.6 });
  const clear = (x, z, m) => {
    const th = Math.atan2(z, x), d = Math.hypot(x, z); if (d > shoreR(th) - 1.6) return false; if (d < PLAZA + m + .4) return false; if (Math.abs(d - RING) < 1.8 + m) return false;
    for (const p of D.PLOTS) if (Math.abs(x - p.x) < p.w / 2 + m + .3 && z > p.z - p.d / 2 - m - .3 && z < p.z + p.d / 2 + m + (m > 1 ? 4.8 : 1.6)) return false;
    for (const c of curves) if (segDist(x, z, c) < 1.4 + m) return false; return !solid.some(s => Math.hypot(x - s.x, z - s.z) < s.r + m + .4);
  };
  const more = MV.MORE[D.id - 1] || [], deckAt = MV.DECKS?.[D.id], atMap = (x, z) => MV.inGym(D, x, z) || !!deckAt && x > deckAt.x0 && x < deckAt.x1 && z > deckAt.z0 && z < deckAt.z1 || more.some(q => Math.hypot(x - q.at[0], z - q.at[1]) < q.r + 1.5 || (Math.abs(x - q.at[0]) < q.r + 1.4 && z > q.at[1] && z < q.at[1] + q.r + 7)) || (Math.abs(x - D.gym[0]) < 6.5 && z > D.gym[1] && z < D.gym[1] + 9.5) || more.some(q => q.farm && Math.abs(x - q.at[0]) < q.box[0] + 1.4 && Math.abs(z - q.at[1]) < q.box[1] + 1.8) || Math.hypot(x - 3.5, z - 15.1) < 2.7 || Math.hypot(Math.abs(x) - 5, z - 28.6) < 3 || (Math.abs(x) < 8 && z > 13 && z < 16);   // 섬 지도와 계절 장식 앞은 비워 둡니다
  const trees = [], bushes = [], flowers = [], FC = ['#ff8fab', '#ffd34f', '#ffffff', '#ff7a5c', '#b795ef'];
  for (let i = 0; i < 5000 && trees.length < most; i++) {
    const th = r() * PI * 2, R = shoreR(th), d = trees.length < edge ? R - 1.7 - r() * 4.4 : r() * R, x = Math.cos(th) * d, z = Math.sin(th) * d; if (!clear(x, z, 1.15) || (z > 24 && Math.abs(x) < 6)) continue;
    const kind = first && z < -26 && r() < .5 ? 'pine' : kinds[Math.floor(r() * 7)], s = .86 + r() * .42, ry = r() * 6, off = atMap(x, z), t = { x, z, s, kind, ry, off, tone: ['pine', 'pink', 'gold'].includes(kind) ? 0 : r() < .5 ? 0 : 1 }; trees.push(t); solid.push({ x, z, r: .5 * s });
  }
  for (let i = 0; i < 1800 && bushes.length < (first ? 56 : 38); i++) { const x = (r() - .5) * (first ? 112 : 84), z = (r() - .5) * (first ? 100 : 80); if (!clear(x, z, .55)) continue; const s = .7 + r() * .4; bushes.push({ x, z, s, ry: r() * 6, off: atMap(x, z) }); solid.push({ x, z, r: .55 * s }); }
  for (let i = 0; i < 1800 && flowers.length < (first ? 64 : 44); i++) { const x = (r() - .5) * (first ? 108 : 82), z = (r() - .5) * (first ? 96 : 78); if (!clear(x, z, .2)) continue; const c = FC[Math.floor(r() * 5)], q = 3 + Math.floor(r() * 4); flowers.push({ x, z, c, off: MV.inGym(D, x, z, .5) || !!deckAt && x > deckAt.x0 && x < deckAt.x1 && z > deckAt.z0 && z < deckAt.z1 || more.some(e => (e.work || e.farm) && Math.abs(x - e.at[0]) < e.box[0] + .7 && z > e.at[1] - e.box[1] - .6 && z < e.at[1] + e.front + .8), s: Array.from({ length: q }, () => .9 + r() * .5) }); }
  const all = { trees, bushes, flowers }; planted.set(D.id, all); return all;
};
MV.plantOf = D => plant(D);
const segDist = (x, z, pts) => { let m = 1e9; for (const p of pts) m = Math.min(m, Math.hypot(x - p.x, z - p.z)); return m; };

/* 하늘빛: 실제 시각에 따라 바뀝니다 */
const K = (h, top, low, amb, gnd, ai, sun, si, sea, glow) => ({ h, top, low, amb, gnd, ai, sun, si, sea, glow });
const DAY = [
  K(0, '#14224a', '#3f5c94', '#93a9e8', '#48606a', 1.75, '#a9c0ff', 1.15, '#2c5490', 1),
  K(5, '#1d3164', '#5b77ad', '#9db0ea', '#4e666c', 1.8, '#b4c6ff', 1.2, '#33609c', 1),
  K(6.8, '#6fa9e0', '#ffd8b4', '#ffe6d2', '#b9ad8a', 1.95, '#ffd0a0', 2.1, '#5aa9cf', .35),
  K(9, '#49a8ec', '#cdeefb', '#eaf7ff', '#d3c9a2', 2.05, '#fff5e2', 2.5, '#3fb7d3', 0),
  K(16, '#49a8ec', '#cdeefb', '#eaf7ff', '#d3c9a2', 2.05, '#fff0d4', 2.5, '#3fb7d3', 0),
  K(18, '#5d79c6', '#ffbd93', '#ffe3d6', '#b9aa92', 1.95, '#ffc596', 2.1, '#5c90bf', .5),
  K(19.8, '#223469', '#7284ba', '#a3b0ea', '#51666c', 1.8, '#b4c4ff', 1.25, '#34609c', 1),
  K(24, '#14224a', '#3f5c94', '#93a9e8', '#48606a', 1.75, '#a9c0ff', 1.15, '#2c5490', 1),
];
const cA = new T.Color(), cB = new T.Color();
MV.daylight = hour => {
  let i = 0; while (i < DAY.length - 2 && hour >= DAY[i + 1].h) i++;
  const a = DAY[i], b = DAY[i + 1], t = clamp((hour - a.h) / (b.h - a.h), 0, 1), o = {};
  for (const k in a) o[k] = typeof a[k] === 'string' ? cA.set(a[k]).lerp(cB.set(b[k]), t).clone() : lerp(a[k], b[k], t);
  return o;
};

/* 나무 */
const tree = (k, tone, kind) => {
  if (kind === 'pine') {
    k.add(cyl(.2, .28, 1, 8), '#8a5a3c', { y: .5 });
    [[1.35, 1.5, 1.4], [1.1, 1.4, 2.25], [.78, 1.3, 3.05]].forEach(([w, h, y], i) => k.add(cone(w, h, 12), ['#2f8a5c', '#379865', '#43a870'][i], { y, top: ['#4bb07a', '#58bd85', '#74cf97'][i] }));
    return;
  }
  const c = kind === 'pink' ? ['#e887a4', '#ffc3d0'] : kind === 'gold' ? ['#e2a02f', '#ffd76b'] : [['#3f9a47', '#8fd460'], ['#4aa548', '#a2dd68']][tone]; if (MV.oddTree(k, kind, c)) return;
  k.add(cyl(.2, .32, 1.5, 9), '#7d5138', { y: .75, top: '#96684a' });
  k.add(ball(1, 14, 10), c[0], { y: 2.35, s: 1.28, top: c[1] });
  k.add(ball(1, 12, 9), c[0], { x: .72, y: 2.0, z: .25, s: .82, top: c[1] });
  k.add(ball(1, 12, 9), c[0], { x: -.74, y: 2.12, z: .1, s: .86, top: c[1] });
  k.add(ball(1, 12, 9), c[0], { x: .1, y: 3.1, z: -.1, s: .82, top: c[1] });
  if (kind === 'fruit') [[.35, 2.2, 1.22], [-.5, 2.6, 1.05], [.95, 2.35, .75], [-.95, 1.95, .8], [.15, 3.2, .75]].forEach(([x, y, z]) => k.add(ball(.16, 10, 8), '#ff6b4a', { x, y, z, top: '#ff9a5c' }));
};
const flower = (k, x, z, c, s = 1) => k.at(x, 0, z, x * 7, s, k => {
  k.add(cyl(.018, .022, .3, 5), '#4d9a45', { y: .15 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; k.add(ball(1, 6, 4), c, { x: Math.cos(a) * .085, y: .32, z: Math.sin(a) * .085, sx: .07, sy: .032, sz: .07 }); }
  k.add(ball(.045, 6, 5), c === '#ffd34f' ? '#d98324' : '#ffd34f', { y: .335 });
});

MV.buildVillage = opt => {
  const scene = new T.Scene(), r = MV.seeded(20), solids = [], spots = [], seats = []; let fade = 1;   // fade: 카페가 비치는 정도
  const L = MV.daylight(12); let town = 1, homesNow = new Map();
  let season = '', decor = null; const outdoor = MV.outdoor, fallen = MV.buildFall(); scene.add(fallen.mesh);   // 계절 색과 눈, 꽃잎은 season.js
  scene.fog = new T.Fog(L.low, MV.fogNear, 104);

  /* ---------- 빛과 하늘 ---------- */
  const amb = new T.HemisphereLight(L.amb, L.gnd, 2), sun = new T.DirectionalLight(L.sun, 2.7);
  sun.castShadow = true; sun.shadow.mapSize.set(opt.shadow, opt.shadow); sun.shadow.bias = -.0006; sun.shadow.normalBias = .035;
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 24, bottom: -24, near: 5, far: 95 }); scene.add(amb, sun, sun.target);
  const sky = new T.Mesh(new T.SphereGeometry(180, 24, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, uniforms: { a: { value: L.top }, b: { value: L.low } },
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 a; uniform vec3 b; varying float h; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-0.02, 0.42, h)), 1.0); \n#include <colorspace_fragment>\n }',
  })); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  const cloudMat = new T.MeshLambertMaterial({ color: '#ffffff', fog: false, emissive: '#ffffff', emissiveIntensity: .25 }), clouds = new T.Group();
  for (let i = 0; i < 14; i++) {
    const k = new Kit(), n = 4 + Math.floor(r() * 3); for (let j = 0; j < n; j++) k.add(ball(1, 14, 10), '#fff', { x: (j - n / 2) * 2.1, y: r() * .9, z: r() * 1.4, sx: 2 + r(), sy: 1.3 + r() * .7, sz: 1.5 });
    const m = k.mesh(cloudMat, false, false); const a = i / 14 * PI * 2, d = 92 + r() * 26; m.position.set(Math.sin(a) * d, 17 + r() * 15, Math.cos(a) * d); m.rotation.y = a; clouds.add(m);
  } scene.add(clouds);

  /* ==================== 모든 섬이 함께 쓰는 것 ==================== */
  /* ---------- 땅과 바다의 재질 ---------- */
  const grassTex = MV.canvasTex(512, 512, (g, w) => {
    g.fillStyle = '#83cb5b'; g.fillRect(0, 0, w, w); const q = MV.seeded(5);
    for (let i = 0; i < 150; i++) {
      const x = q() * w, y = q() * w, s = 9 + q() * 9, a = q() * 6.3; g.fillStyle = q() < .5 ? '#79c252' : '#8fd467';
      [-w, 0, w].forEach(ox => [-w, 0, w].forEach(oy => { g.save(); g.translate(x + ox, y + oy); g.rotate(a); g.beginPath(); if (i % 3 === 0) g.arc(0, 0, s * .5, 0, 7); else if (i % 3 === 1) g.roundRect(-s / 2, -s / 2, s, s, 3); else { g.moveTo(0, -s * .6); g.lineTo(s * .6, s * .45); g.lineTo(-s * .6, s * .45); } g.fill(); g.restore(); }));
    }
  }, true);
  const polar = (shoreR, rings, seg, uvS) => {
    const P = [], U = [], I = [], N = [];
    rings.forEach((f, i) => { for (let j = 0; j <= seg; j++) { const th = j / seg * PI * 2, [rad, y] = f(shoreR(th), th), x = Math.cos(th) * rad, z = Math.sin(th) * rad; P.push(x, y, z); N.push(0, 1, 0); U.push(x / uvS, z / uvS); if (i && j < seg) { const a = (i - 1) * (seg + 1) + j, b = a + 1, c = a + seg + 1, d = c + 1; I.push(a, b, c, b, d, c); } } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
  };
  const flat = (geo, mat, y = 0, to = scene) => { const m = new T.Mesh(geo, mat); m.position.y = y; m.receiveShadow = true; m.frustumCulled = false; to.add(m); return m; };
  const up = { side: T.DoubleSide };
  const landM = outdoor(new T.MeshLambertMaterial({ map: grassTex, ...up }), 'land'), rimM = outdoor(new T.MeshLambertMaterial({ color: '#5ea544', ...up }), 'land'), sandM = outdoor(new T.MeshLambertMaterial({ color: '#f6e0ae', ...up }), '', .5), foamM = new T.MeshLambertMaterial({ color: '#fff', transparent: true, opacity: .75, ...up });
  const seaTex = MV.canvasTex(512, 512, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); const q = MV.seeded(9); g.strokeStyle = 'rgba(110,190,215,.42)'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 34; i++) { const x = q() * w, y = q() * w, s = 24 + q() * 34; [-w, 0, w].forEach(o => { g.beginPath(); g.moveTo(x + o, y); g.quadraticCurveTo(x + o + s / 2, y - 12, x + o + s, y); g.stroke(); }); } }, true);
  seaTex.repeat.set(26, 26);
  const sg = new T.PlaneGeometry(300, 300, 90, 90); sg.rotateX(-PI / 2);
  const sea = flat(sg, new T.MeshLambertMaterial({ map: seaTex, color: L.sea }), -.66);

  /* ---------- 길 ---------- */
  const pathTex = MV.canvasTex(256, 256, (g, w) => { g.fillStyle = '#ecd3a1'; g.fillRect(0, 0, w, w); const q = MV.seeded(8); for (let i = 0; i < 46; i++) { g.fillStyle = q() < .5 ? '#e2c48c' : '#f4dfb4'; g.beginPath(); g.ellipse(q() * w, q() * w, 4 + q() * 9, 3 + q() * 5, q() * 3, 0, 7); g.fill(); } }, true);
  const pathM = outdoor(new T.MeshLambertMaterial({ map: pathTex, ...up }), '', .62), edgeM = outdoor(new T.MeshLambertMaterial({ color: '#cfae74', ...up }), '', .85);
  const ribbon = (pts, w, loop) => {
    const P = [], U = [], N = [], I = [], n = pts.length, cols = 4;
    pts.forEach((p, i) => { const a = pts[loop ? (i - 1 + n) % n : Math.max(0, i - 1)], b = pts[loop ? (i + 1) % n : Math.min(n - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1; for (let j = 0; j <= cols; j++) { const o = (j / cols - .5) * w, x = p.x - dz / l * o, z = p.z + dx / l * o; P.push(x, 0, z); N.push(0, 1, 0); U.push(x / 5, z / 5); } if (i < n - 1 || loop) for (let j = 0; j < cols; j++) { const A = i * (cols + 1) + j, B = ((i + 1) % n) * (cols + 1) + j; I.push(A, A + 1, B, A + 1, B + 1, B); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
  };
  const ring = Array.from({ length: 130 }, (_, i) => new T.Vector3(Math.cos(i / 130 * PI * 2) * RING, 0, Math.sin(i / 130 * PI * 2) * RING));
  const disc = (rad, seg = 48, rg = 10) => { const P = [], U = [], N = [], I = []; for (let i = 0; i <= rg; i++) for (let j = 0; j <= seg; j++) { const a = j / seg * PI * 2, q = rad * i / rg, x = Math.cos(a) * q, z = Math.sin(a) * q; P.push(x, 0, z); N.push(0, 1, 0); U.push(.5 + x / rad / 2, .5 - z / rad / 2); if (i && j < seg) { const A = (i - 1) * (seg + 1) + j, C = A + seg + 1; I.push(A, A + 1, C, A + 1, C + 1, C); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; };
  flat(ribbon(ring, 3.5, true), edgeM, .018); flat(ribbon(ring, 3, true), pathM, .03);
  /* 광장: 동심원 돌바닥과 피보나치 나선 */
  const plazaTex = MV.canvasTex(1536, 1536, (g, w) => {
    const c = w / 2, q = MV.seeded(4); g.fillStyle = '#d9b98f'; g.fillRect(0, 0, w, w);
    const rows = 14; for (let i = rows; i > 0; i--) { const R = c * i / rows, r0 = c * (i - 1) / rows, n = Math.max(6, Math.round(i * 5.6)), off = q() * 6; for (let j = 0; j < n; j++) { const a = off + j / n * PI * 2, b = off + (j + 1) / n * PI * 2, gp = 3.2 / R; g.fillStyle = i === rows ? '#e58e6f' : ['#f5dfb8', '#f0d5a8', '#f8e7c8', '#ecd0a4'][Math.floor(q() * 4)]; g.beginPath(); g.arc(c, c, R - 3, a + gp, b - gp); g.arc(c, c, r0 + 3, b - gp * 1.1, a + gp * 1.1, true); g.closePath(); g.fill(); } }
  });
  flat(disc(PLAZA + .35, 72, 12), edgeM, .036); flat(disc(PLAZA, 72, 12), outdoor(new T.MeshLambertMaterial({ map: plazaTex, ...up }), '', .5), .045);
  const spiralFloor = (g, w) => {
    const c = w / 2; g.fillStyle = '#2c918b'; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill(); g.fillStyle = '#fff3d3'; g.beginPath(); g.arc(c, c, c - 26, 0, 7); g.fill();
    /* 한 변이 1,1,2,3,5,8인 정사각형들 */
    const sq = [[0, 0, 1, 0], [1, 0, 1, 1], [0, 1, 2, 2], [-3, 0, 3, 3], [-3, -5, 5, 0], [2, -5, 8, 1]], cols = ['#ffd98a', '#ffc3a0', '#bfe5d8', '#ffe3a6', '#ffcdb0', '#cdeadf'], u = 56; g.save(); g.translate(c - 3.5 * u, c + 1 * u); g.lineWidth = 7; g.strokeStyle = '#b5764f';
    sq.forEach(([x, y, s], i) => { g.fillStyle = cols[i]; g.fillRect(x * u, y * u, s * u, s * u); g.strokeRect(x * u, y * u, s * u, s * u); });
    g.fillStyle = '#7c4b33'; g.textAlign = 'center'; g.textBaseline = 'middle'; sq.forEach(([x, y, s]) => { g.font = `${26 + s * 9}px ${MV.TITLE}`; g.fillText(s, (x + s / 2) * u, (y + s / 2) * u); });
    /* 이어지는 사분원: [중심x, 중심y, 반지름, 시작각, 끝각] */
    g.strokeStyle = '#ff6f59'; g.lineWidth = 15; g.lineCap = 'round';
    [[1, 1, 1, PI, PI * 1.5], [1, 1, 1, PI * 1.5, PI * 2], [0, 1, 2, 0, PI / 2], [0, 0, 3, PI / 2, PI], [2, 0, 5, PI, PI * 1.5], [2, 3, 8, PI * 1.5, PI * 2]].forEach(([x, y, s, a, b]) => { g.beginPath(); g.arc(x * u, y * u, s * u, a, b); g.stroke(); }); g.restore();
  };
  const floorTex = MV.canvasTex(1024, 1024, spiralFloor);
  const fib = flat(disc(3.3, 48, 6), new T.MeshLambertMaterial({ map: floorTex, transparent: true, ...up }), .055); fib.position.z = 9;

  const k = new Kit();   // 움직이지 않는 것들
  const lotTex = MV.canvasTex(256, 256, (g, w) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#a9dd74' : '#b6e583'; g.fillRect(i * w / 8, 0, w / 8, w); } g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5; g.setLineDash([14, 11]); g.strokeRect(12, 12, w - 24, w - 24); });
  const lotM = outdoor(new T.MeshLambertMaterial({ map: lotTex, ...up }), 'lot');

  /* ---------- 카페 ---------- */
  let cafe = null, shop = null, shopNo = 0; const cafeBox = new T.Box3(new T.Vector3(-6.9, 0, -7.2), new T.Vector3(6.9, 7.6, 2.5));
  const swap = (all, old, now) => { old.forEach(q => { const i = all.indexOf(q); if (i >= 0) all.splice(i, 1); }); all.push(...now); };
  const openShop = n => { const no = MV.design(n).id; if (no === shopNo) return false; const old = shop, was = cafe; shopNo = no; cafe = MV.buildShop(n); shop = cafe.userData; shop.spot = { x: 1.6, z: -9.3, r: 2.6, ...shop.spot }; swap(solids, old?.solids || [], shop.solids); swap(spots, old ? [old.spot] : [], [shop.spot]); if (was) { scene.remove(was); MV.dropShop(was); } scene.add(cafe); cafeBox.max.y = shop.h; fade = 1; return true; };

  /* ---------- 광장 소품 ---------- */
  const tops = [], table = (x, z, c) => {
    tops.push({ x, z, y: .9, r: .62, in: .26 }); k.add(cyl(.62, .62, .08, 24), '#fffaf0', { x, y: .86, z }); k.add(cyl(.06, .06, 2.9, 8), '#8a5a3c', { x, y: 1.45, z }); k.add(cyl(.32, .38, .1, 16), '#8a5a3c', { x, y: .06, z });
    for (let i = 0; i < 8; i++) k.add(new T.ConeGeometry(1.55, .7, 4, 1, true, i / 8 * PI * 2, PI / 4), i % 2 ? '#fffaf0' : c, { x, y: 2.8, z });
    k.add(ball(.09, 10, 8), '#ffc145', { x, y: 3.18, z }); solids.push({ x, z, r: .6 });
    [[-1.05, 1], [1.05, -1]].forEach(([dx, s]) => { k.add(cyl(.3, .3, .08, 18), c, { x: x + dx, y: .46, z }); k.add(cyl(.05, .05, .44, 8), '#8a5a3c', { x: x + dx, y: .22, z }); k.add(cyl(.2, .22, .05, 14), '#8a5a3c', { x: x + dx, y: .03, z }); seats.push({ x: x + dx, z, h: .22, ry: s * PI / 2, ox: x + dx, oz: z + .95 }); });
  };
  table(-4.6, 5.6, '#ff6f59'); table(4.6, 5.6, '#2c918b');
  /* 입간판 */
  k.add(rbox(1, 1.35, .1, .04), '#7c4b33', { x: 2.25, y: .72, z: 3.75, rx: -.16 }); k.add(rbox(1, 1.35, .1, .04), '#7c4b33', { x: 2.25, y: .72, z: 3.45, rx: .16 }); solids.push({ x: 2.25, z: 3.6, r: .45 });
  const easel = MV.canvasTex(256, 344, (g, w, h) => { MV.chalkBg(g, w, h); g.fillStyle = '#fff6df'; g.textAlign = 'center'; g.font = `700 50px ${MV.CHALK}`; g.fillText('오늘의 문제', w / 2, 72); g.fillStyle = '#ffd98a'; g.font = `700 40px ${MV.CHALK}`; ['맞히면', '음료 한 잔!'].forEach((t, i) => g.fillText(t, w / 2, 148 + i * 50)); g.strokeStyle = '#ffb3a0'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(90, 250); g.lineTo(98, 306); g.lineTo(150, 306); g.lineTo(158, 250); g.closePath(); g.moveTo(158, 264); g.bezierCurveTo(190, 262, 186, 296, 153, 292); g.stroke(); }); scene.add(MV.panel(easel, .86, 1.18, { x: 2.25, y: .73, z: 3.81, rx: -.16 }));
  /* 분수대의 물과 정십이면체 (1번 섬) */
  const fount = new T.Group(); scene.add(fount);
  const water = new T.Mesh(new T.CircleGeometry(1.6, 36), new T.MeshLambertMaterial({ color: '#7fd8ea' })); water.rotation.x = -PI / 2; water.position.set(8.4, .5, 8.6); fount.add(water);
  const dode = new T.Mesh(new T.DodecahedronGeometry(.56), new T.MeshLambertMaterial({ color: '#ffc145', flatShading: true })); dode.position.set(8.4, 2.25, 8.6); dode.castShadow = true; fount.add(dode);
  const drops = new T.InstancedMesh(ball(.07, 8, 6), new T.MeshLambertMaterial({ color: '#c9f2fb' }), 40); drops.frustumCulled = false; fount.add(drops);

  /* ---------- 가로등, 벤치 ---------- */
  const bulbM = new T.MeshLambertMaterial({ color: '#fff3c8', emissive: '#ffd76b', emissiveIntensity: 0 }), glowPos = [];
  const bulbs = new Kit();
  const lamp = (x, z) => { k.add(cyl(.18, .24, .3, 12), '#24666a', { x, y: .15, z }); k.add(cyl(.065, .08, 2.9, 10), '#24666a', { x, y: 1.6, z }); k.add(cyl(.12, .3, .16, 14), '#24666a', { x, y: 3.55, z }); bulbs.add(ball(.25, 16, 12), '#fff', { x, y: 3.28, z }); solids.push({ x, z, r: .22 }); glowPos.push([x, z]); };
  LAMP.forEach(q => lamp(...q));
  const bm = bulbs.mesh(bulbM, false, false); scene.add(bm);
  const glowTex = MV.canvasTex(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,214,120,.75)'); q.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  const gg = new T.PlaneGeometry(7.5, 7.5, 6, 6); gg.rotateX(-PI / 2); const glow = new T.InstancedMesh(gg, new T.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }), glowPos.length + 1);
  const mt = new T.Matrix4(); glowPos.forEach(([x, z], i) => glow.setMatrixAt(i, mt.makeTranslation(x, .075, z))); glow.setMatrixAt(glowPos.length, mt.makeScale(1.7, 1, .9).setPosition(0, .08, 4.6)); glow.frustumCulled = false; scene.add(glow);
  const bench = (x, z, ry) => { k.at(x, 0, z, ry, 1, k => { [0, .24].forEach(d => k.add(rbox(3.1, .09, .2, .03, 1), '#c48f62', { y: .47, z: d - .08 })); [0, .24].forEach(d => k.add(rbox(3.1, .18, .07, .03, 1), '#c48f62', { y: .72 + d, z: -.26 - d * .12 })); [-1.25, 1.25].forEach(q => { k.add(rbox(.1, .46, .5, .03, 1), '#24666a', { x: q, y: .23 }); k.add(rbox(.1, .7, .07, .03, 1), '#24666a', { x: q, y: .72, z: -.31 }); }); }); const c = Math.cos(ry), s = Math.sin(ry); [-1.2, -.6, 0, .6, 1.2].forEach(q => solids.push({ x: x + c * q, z: z - s * q, r: .36 })); [-1, 0, 1].forEach(q => seats.push({ x: x + c * q + s * .06, z: z - s * q + c * .06, h: .24, ry, ox: x + c * q + s * 1, oz: z - s * q + c * 1 })); };
  BENCH.forEach(b => bench(...b));

  /* 나를 가리는 나무·소품은 화면에서 내 둘레만 촘촘한 점무늬로 비워 냅니다 */
  const hole = { value: new T.Vector3(0, 0, -20) }, see = () => { const m = MV.paint().clone(); m.onBeforeCompile = s => {
    s.uniforms.uHole = hole; s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform vec3 uHole;
      float mvDot(vec2 p) { vec2 q = mod(floor(p), 4.0); float a = mod(q.x, 2.0) * 2.0 + mod(q.x + q.y, 2.0); vec2 h = floor(q * 0.5); float b = mod(h.x, 2.0) * 2.0 + mod(h.x + h.y, 2.0); return (a * 4.0 + b + 0.5) / 16.0; }
      void main() {
        vec3 mvP = -vViewPosition; if (mvP.z > uHole.z + 0.35) { float d = distance(mvP.xy / -mvP.z, uHole.xy / -uHole.z); if (smoothstep(0.066, 0.108, d) < mvDot(gl_FragCoord.xy)) discard; }`);
  }; return m; }, decorM = outdoor(see());
  /* 섬 지도 (광장 앞)와 배 (부두 끝) */
  k.at(3.5, 0, 15.1, -.3, 1, k => { [-.85, .85].forEach(x => k.add(cyl(.08, .1, 2.2, 8), '#8a5a3c', { x, y: 1.1, z: -.1 })); k.add(rbox(2.15, 1.5, .14, .08), '#a9714b', { y: 1.5 }); k.at(0, 2.36, 0, 0, 1, k => { k.add(rbox(1.3, .12, .5, .05), '#ff6f59', { x: -.58, rz: .3 }); k.add(rbox(1.3, .12, .5, .05), '#ff6f59', { x: .58, rz: -.3 }); }); });
  scene.add(MV.panel(MV.canvasTex(512, 344, (g, w, h) => {
    g.fillStyle = '#8fd6e8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = 40 + (i * 157) % 430, y = 110 + (i * 83) % 210; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 9, x + 28, y); g.stroke(); }
    Array.from({ length: 8 }, (_, i) => { const [a, b] = MV.seaAt(i + 1); return [250 + a * 6.8, 219 + b * 3.9, i ? 31 : 42, i + 1]; }).forEach(([x, y, r, n]) => { const D = MV.design(n); [[4, '#f6e0ae', 5], [0, MV.isle(n).c, 0]].forEach(([d, c, o]) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 90; i++) { const a = i * 4 * PI / 180, q = (D.R(a) + d) * r / D.span; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q + o * .3); } g.fill(); }); });
    g.fillStyle = '#7c4b33'; g.beginPath(); g.moveTo(232, 220); g.lineTo(250, 200); g.lineTo(268, 220); g.fill(); g.fillStyle = '#ffd995'; g.fillRect(237, 220, 26, 16);
    g.fillStyle = '#17414a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `62px ${MV.TITLE}`; g.fillText('섬 지도', w / 2, 52);
  }), 1.95, 1.31, { x: 3.5 - Math.sin(.3) * .085, y: 1.5, z: 15.1 + Math.cos(.3) * .085, ry: -.3 }));
  [-.85, 0, .85].forEach(q => solids.push({ x: 3.5 + Math.cos(.3) * q, z: 15.1 + Math.sin(.3) * q, r: .34 })); spots.push({ x: 3.1, z: 16.2, r: 1.8, label: '섬 지도 보기', act: 'map' });
  const boat = MV.makeBoat(MV.outPaint()); boat.position.set(2.85, -.5, 46.3); boat.rotation.y = .08; scene.add(boat);
  scene.add(k.mesh(outdoor(see(), 'leaf')));

  /* ==================== 섬마다 다시 짓는 것 ==================== */
  const ruler = (g, w, h) => { g.fillStyle = '#ffe9a8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7c4b33'; g.fillStyle = '#7c4b33'; for (let i = 0; i <= 80; i++) { const x = 40 + i * (w - 80) / 80; g.lineWidth = i % 10 ? 3 : 5; g.beginPath(); g.moveTo(x, h); g.lineTo(x, h - (i % 10 ? i % 5 ? 20 : 32 : 46)); g.stroke(); } g.font = `118px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(MV.isle(town).n, w / 2, 84); };
  const plain = (g, w, h) => { const I = MV.isle(town); g.fillStyle = '#fff8e6'; g.fillRect(0, 0, w, h); g.strokeStyle = D.look.ink; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.fillStyle = D.look.ink; g.font = `128px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(I.n, w / 2, h / 2 + 4); };
  const nameTex = MV.canvasTex(1376, 200, ruler), nameA = MV.panel(nameTex, 8.4, 1.2, {}), nameB = MV.panel(nameTex, 8.4, 1.2, { ry: PI }); scene.add(nameA, nameB);
  const lots = {}, signs = {}; let D = null, isle = null;
  const treeM = outdoor(see(), 'tree'), potM = outdoor(see(), 'leaf'), bigM = outdoor(see(), '', 0, 1), warmM = see(), gateM = outdoor(MV.paint().clone(), '', 0, 1), flowerM = MV.paint().clone(), litM = new T.MeshBasicMaterial({ vertexColors: true }); let flowers = null, gateG = null;
  const raise = (n, r) => {
    if (D === MV.design(n)) return;
    if (isle) { for (const id in lots) dropHome(lots[id]); scene.remove(isle.G); isle.G.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); [[solids, isle.put], [spots, isle.see2], [seats, isle.sit]].forEach(([all, mine]) => { const s = new Set(mine); for (let i = all.length - 1; i >= 0; i--) if (s.has(all[i])) all.splice(i, 1); }); }
    D = MV.design(n); const G = new T.Group(), put = [], see2 = [], ticks = [], dk = new Kit(), k = new Kit(), fk = new Kit(), bk = new Kit(), wk = new Kit(), gk = new Kit(), lk = new Kit(), look = D.look; isle = { G, put, see2, ticks, sit: [], rigs: [] };
    /* 땅, 모래밭, 길 */
    flat(polar(D.R, Array.from({ length: 27 }, (_, i) => R => [R * i / 26, 0]), 240, 9), landM, 0, G); flat(polar(D.R, [R => [R, 0], R => [R + .35, -.12], R => [R + .5, -.4]], 240, 9), rimM, 0, G);
    flat(polar(D.R, [R => [R + .3, -.36], R => [R + 2, -.42], R => [R + 3.6, -.62], R => [R + 6, -1.3]], 240, 9), sandM, 0, G); isle.foam = flat(polar(D.R, [R => [R + 3.4, 0], R => [R + 4.5, 0]], 240, 9), foamM, -.64, G);
    const curves = D.ROADS.map(p => smooth(p)); curves.forEach((c, i) => { flat(ribbon(c, i ? 2.7 : 4.3), edgeM, .018, G); flat(ribbon(c, i ? 2.2 : 3.8), pathM, .03, G); });
    curves.slice(1).forEach(c => { [[1.35, edgeM, .018], [1.1, pathM, .03]].forEach(([q, m, y]) => { const d = flat(disc(q, 24, 2), m, y, G); d.position.x = c[0].x; d.position.z = c[0].z; }); });
    /* 공터 */
    D.PLOTS.forEach(p => {
      const g = new T.PlaneGeometry(p.w, p.d, 8, 8); g.rotateX(-PI / 2); const m = flat(g, lotM, .02, G); m.position.x = p.x; m.position.z = p.z;
      const pk = new Kit(), mine = [], x0 = p.x - p.w / 2, x1 = p.x + p.w / 2, z0 = p.z - p.d / 2, z1 = p.z + p.d / 2;
      const posts = [[x0, z0], [p.x, z0], [x1, z0], [x1, p.z], [x1, z1], [x0, z1], [x0, p.z]];
      posts.forEach(([x, z]) => { pk.add(cyl(.1, .12, .8, 8), '#a06c48', { x, y: .4, z }); pk.add(ball(.13, 10, 7), '#ffc145', { x, y: .83, z }); mine.push({ x, z, r: .14 }); });
      const rope = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); for (let i = 0; i < 5; i++) { const t = (i + .5) / 5, sag = -.2 * Math.sin(t * PI); pk.add(cyl(.032, .032, l / 5 + .02, 6), '#fff3d6', { x: a[0] + dx * t, y: .72 + sag, z: a[1] + dz * t, rz: PI / 2, ry: -Math.atan2(dz, dx) }); } };
      rope(posts[5], posts[6]); rope(posts[6], posts[0]); rope(posts[0], posts[1]); rope(posts[1], posts[2]); rope(posts[2], posts[3]); rope(posts[3], posts[4]); put.push(...mine);
      const fence = pk.mesh(MV.outPaint()); G.add(fence);
      const sx = p.x + 2.7, sz = z1 + .15;
      k.add(cyl(.09, .11, 1.3, 8), '#8a5a3c', { x: sx, y: .65, z: sz - .06 }); k.add(rbox(1.75, 1.05, .14, .07), '#a9714b', { x: sx, y: 1.45, z: sz }); put.push({ x: sx, z: sz, r: .3 });
      const word = (a, b) => (g, w, h) => { g.fillStyle = '#fff3d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c4b33'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `62px ${MV.TITLE}`; const wide = g.measureText(a).width; if (wide > w - 20) g.font = `${Math.max(32, Math.floor(62 * (w - 20) / wide))}px ${MV.TITLE}`; g.fillText(a, w / 2, 58, w - 20); g.font = `27px ${MV.TITLE}`; g.fillStyle = '#c0604a'; g.fillText(b, w / 2, 112); };
      const tx = signs[p.id] ||= MV.canvasTex(256, 144, word(`공터 ${p.id}`, '집 지을 자리')); G.add(MV.panel(tx, 1.55, .87, { x: sx, y: 1.45, z: sz + .08 }));
      see2.push({ x: sx, z: sz + .9, r: 1.5, act: 'plot', get plot() { return MV.lotId(town, p.id); } }); see2.push({ x: p.x - 1.75, z: p.z + p.d / 2 + .5, r: 1.4, act: 'mail', get plot() { return MV.lotId(town, p.id); } }); lots[p.id] = { p, fence, mine, tx, word, home: null, sig: '' };
    });
    if (!look) {   // 1번 섬: 주판, 분수대, 정다면체 나무, 해바라기, 연필과 자로 만든 문
    /* 커다란 주판: 3141592 */
    const DIG = [3, 1, 4, 1, 5, 9, 2];
    k.at(-8.3, 0, 8.4, .42, 1, k => {
      k.add(rbox(3.9, .2, .5, .08), '#7c4b33', { y: .3 }); k.add(rbox(3.9, .2, .5, .08), '#7c4b33', { y: 2.75 }); k.add(rbox(3.7, .12, .4, .05), '#8f5a3d', { y: 2.03 });
      [-1.9, 1.9].forEach(x => { k.add(rbox(.22, 2.9, .5, .08), '#7c4b33', { x, y: 1.45 }); k.add(rbox(.5, .16, 1.1, .07), '#8f5a3d', { x, y: .08 }); });
      DIG.forEach((d, i) => { const x = -1.5 + i * .5; k.add(cyl(.025, .025, 2.4, 6), '#e8d2a8', { x, y: 1.5 }); const b = (y, c) => { k.add(cone(.2, .13, 14), c, { x, y: y + .065 }); k.add(cone(.2, .13, 14), c, { x, y: y - .065, rx: PI }); }; b(d >= 5 ? 2.24 : 2.5, '#ff6f59'); const n = d % 5; for (let j = 0; j < 4; j++) b(j < n ? 1.82 - j * .27 : .56 + (3 - j) * .27, i % 2 ? '#ffc145' : '#3aa59d'); });
    });
    put.push({ x: -9.2, z: 8.8, r: .7 }, { x: -8.3, z: 8.4, r: .6 }, { x: -7.4, z: 8, r: .7 });
    see2.push({ x: -8, z: 9.9, r: 1.7, label: '주판 보기', say: ['커다란 주판', '윗알은 하나에 5, 아랫알은 하나에 1이에요. 가름대에 붙은 알을 읽으면 3141592, 어디서 본 수죠?'] });
    /* 분수대와 정십이면체 */
    k.at(8.4, 0, 8.6, 0, 1, k => { k.add(cyl(1.75, 1.85, .55, 36), '#f0e2c8', { y: .27, top: '#fffaf0' }); k.add(torus(1.68, .13, 10, 44), '#fffaf0', { y: .56, rx: PI / 2 }); k.add(cyl(.3, .42, 1.25, 18), '#f0e2c8', { y: .8, top: '#fffaf0' }); k.add(cyl(.72, .34, .24, 26), '#fffaf0', { y: 1.5 }); });
    put.push({ x: 8.4, z: 8.6, r: 1.85 });
    see2.push({ x: 8.4, z: 11.2, r: 1.7, label: '분수대 보기', say: ['정십이면체 분수대', '꼭대기의 도형은 정오각형 12개로 이루어진 정십이면체예요. 정다면체는 모두 다섯 가지뿐이랍니다.'] });
    /* 정다면체 나무 */
    [[-10.9, 4.2, new T.TetrahedronGeometry(.95), '정사면체', 4, 6, 4, .78], [10.9, 4.2, new T.BoxGeometry(1.15, 1.15, 1.15), '정육면체', 8, 12, 6, 1.0], [-10.9, -.6, new T.OctahedronGeometry(.88), '정팔면체', 6, 12, 8, 1.2], [10.9, -.6, new T.IcosahedronGeometry(.82), '정이십면체', 12, 30, 20, 1.18]].forEach(([x, z, geo, name, v, e, f, y]) => {
      k.add(cyl(.6, .46, .55, 20), '#d9785a', { x, y: .28, z, top: '#f09a78' }); k.add(torus(.58, .06, 8, 24), '#fffaf0', { x, y: .55, z, rx: PI / 2 });
      const g2 = geo.index ? geo.toNonIndexed() : geo; if (name === '정사면체') { g2.rotateY(PI / 4); g2.rotateZ(Math.atan(Math.SQRT2)); } g2.computeVertexNormals(); g2.deleteAttribute('uv');
      k.add(g2, '#3f9a47', { x, y: .55 + y * .72, z, ry: .5, top: '#93d665' }); put.push({ x, z, r: .72 });
      see2.push({ x, z: z + 1.25, r: 1.35, label: `${name} 나무 보기`, say: [`${name} 나무`, `꼭짓점 ${v}개, 모서리 ${e}개, 면 ${f}개. ${v} − ${e} + ${f} = 2! 다른 도형 나무도 계산해 보세요.`] });
    });
    /* 해바라기 (씨앗이 황금각 나선) */
    [-7.6, 7.6].forEach(x => { for (let i = 0; i < 3; i++) k.at(x + (i - 1) * .62 * (x < 0 ? 1 : 1), 0, 3.1 + (i % 2) * .3, 0, 1 + (i === 1 ? .16 : 0), k => {
      k.add(cyl(.04, .05, 1.35, 7), '#4d9a45', { y: .68 }); k.add(ball(1, 8, 5), '#5cb04f', { x: .16, y: .6, sx: .17, sy: .04, sz: .09, rz: .5 }); k.add(ball(1, 8, 5), '#5cb04f', { x: -.16, y: .42, sx: .17, sy: .04, sz: .09, rz: -.5 });
      k.at(0, 1.42, .06, 0, 1, k => { for (let j = 0; j < 14; j++) { const a = j / 14 * PI * 2; k.add(ball(1, 7, 5), j % 2 ? '#ffcf3f' : '#ffb92e', { x: Math.cos(a) * .3, y: Math.sin(a) * .3, sx: .15, sy: .07, sz: .03, rz: a }); } k.add(cyl(.22, .22, .06, 20), '#7a4a2a', { rx: PI / 2 }); for (let j = 1; j < 34; j++) { const a = j * 2.39996, q = .036 * Math.sqrt(j); k.add(ball(.017, 5, 4), '#c98a45', { x: Math.cos(a) * q, y: Math.sin(a) * q, z: .035 }); } });
    }); });
    /* 연필과 자로 만든 마을 문 */
    [-3.5, 3.5].forEach(x => { gk.add(cyl(.42, .42, 3.7, 6), '#ffc145', { x, y: 2.4, z: 25 }); gk.add(cyl(.44, .44, .35, 18), '#c9d3da', { x, y: .5, z: 25 }); gk.add(cyl(.42, .42, .36, 18), '#ff8f9c', { x, y: .18, z: 25 }); gk.add(cone(.42, .95, 6), '#f6d7a8', { x, y: 4.72, z: 25 }); gk.add(cone(.15, .34, 6), '#33424f', { x, y: 5.04, z: 25 }); put.push({ x, z: 25, r: .5 }); });
    gk.add(rbox(8.6, 1.25, .2, .08), '#ffe08a', { y: 3.5, z: 25.45 });
    } else {
      const at = (x, z, f, kit = bk) => { const C = { x, z, mat: bigM, lit: lk, tick: ticks, add: m => { G.add(m); return m; } }; let q; kit.at(x, 0, z, 0, 1, b => { q = f(b, C); }); return q; }, [mx, mz, mr] = D.mark, B = look.board;
      (at(mx, mz, look.big.make) || [[0, 0, mr]]).forEach(([a, b, q]) => put.push({ x: mx + a, z: mz + b, r: q })); see2.push({ x: mx, z: mz, r: mr + 2.3, by: [mx, mz, mr, mr], label: `${look.big.n} 보기`, say: look.big.say });
      [[look.left, -8.3, 8.4], [look.right, 8.4, 8.6]].forEach(([q, x, z]) => { at(x, z, q.make); put.push({ x, z, r: q.r }); see2.push({ x, z: z + q.r + .75, r: 1.65, by: [x, z, q.r, q.r], label: q.label, say: q.say }); });
      at(0, 25, look.gate, gk); const gx = look.gateAt || 3.6; [-gx, gx].forEach(x => put.push({ x, z: 25, r: .55 })); [.42, -.42].forEach(z => gk.add(rbox(B.w + .3, B.w / 7 + .26, .14, .06), look.ink, { y: B.y, z: 25 + z }));
      [[-10.9, 4.2], [10.9, 4.2], [-10.9, -.6], [10.9, -.6]].forEach(([x, z], i) => { k.at(x, 0, z, 0, 1, q => look.pot(q, i)); put.push({ x, z, r: .72 }); see2.push({ x, z: z + 1.25, r: 1.35, label: look.potLabel, say: look.potSay(i) }); });
    }
    /* 섬마다 더 있는 구조물 (marks.js) */
    (MV.MORE[D.id - 1] || []).forEach(q => {
      const [x, z] = q.at, C = { x, z, mat: q.warm ? warmM : bigM, tick: ticks, add: m => { G.add(m); return m; } }; C.part = (a, b, c, fn, mat) => { const e = new Kit(), g = new T.Group(); fn(e); g.add(e.mesh(mat || C.mat)); g.position.set(x + a, b, z + c); G.add(g); return g; }; C.panel = (t, w, h, o = {}) => { const m = MV.panel(t, w, h, o); m.position.x += x; m.position.z += z; G.add(m); return m; }; C.clear = (geo, o, a, b, c) => { const m = new T.Mesh(geo, new T.MeshLambertMaterial({ transparent: true, depthWrite: false, ...o })); m.position.set(x + a, b, z + c); m.renderOrder = 4; G.add(m); return m; };
      C.many = (fn, n, mat) => { const e = new Kit(), O = new T.Object3D(); fn(e); const im = new T.InstancedMesh(e.geo(), mat || MV.outPaint(), n); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.position.set(x, 0, z); G.add(im); return { im, set: (i, a, b, c, rx = 0, ry = 0, rz = 0, s = 1, sy = s, sz = s) => { O.position.set(a, b, c); O.rotation.set(rx, ry, rz); O.scale.set(s, sy, sz); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.instanceMatrix.needsUpdate = true; } }; };
      let hard; (q.warm ? wk : bk).at(x, 0, z, 0, 1, b => { hard = q.make(b, C); });   // warm: 눈이 쌓이지 않는 것
      /* 부딪히는 곳: box가 있으면 네모, 없으면 make가 돌려준 동그라미들. 이 줄이 위의 설명에 붙으면 모두 통과되므로 test/check.mjs가 지켜봅니다 */
      if (q.walls) { q.walls.forEach(([a, b, c, d]) => put.push({ x0: x + a, x1: x + b, z0: z + c, z1: z + d })); q.hard.forEach(([a, b, r]) => put.push({ x: x + a, z: z + b, r })); } else if (q.box) put.push({ x0: x - q.box[0], x1: x + q.box[0], z0: z - q.box[1], z1: z + q.box[1] }); else (hard || [[0, 0, q.r]]).forEach(([a, b, r]) => put.push({ x: x + a, z: z + b, r }));
      let n = 0; see2.push({ x: x + (q.gate?.[0] || 0), z: z + (q.stand ?? (q.front ?? q.r) + .8), r: q.near || 1.75, by: [x, z, ...(q.box || [q.r, q.r])], label: q.go || `${q.n} 보기`, ...(q.work ? { work: q.work } : {}), ...(q.play ? { run: () => { C.hit = time; MV.play(q.play.snd); if (n++ % 3) MV.ui.toast(q.play.say[n % q.play.say.length], 5000); else MV.ui.talk(...q.say); } } : q.run ? { run: q.run } : { say: q.say }) });
      (q.seats || []).forEach(([a, b, h, ry, ox, oz]) => isle.sit.push({ x: +(x + a).toFixed(2), z: +(z + b).toFixed(2), h, ry, ox: x + ox, oz: z + oz }));
    });
    if (look?.big.rides) { const g = MV.rigRides(look.big.rides(), [D.mark[0], D.mark[1], 0], G, k); isle.rigs.push(g); isle.sit.push(...g.seats); }
    fount.visible = !look; const B = look?.board, w = B ? B.w / 8.4 : 1; [[nameA, 1], [nameB, -1]].forEach(([m, s]) => { m.position.set(0, B ? B.y : 3.5, B ? 25 + s * .5 : s > 0 ? 25.56 : 25.34); m.scale.set(w, w, 1); }); nameTex.userData.redraw(look ? plain : ruler); floorTex.userData.redraw(look ? look.floor : spiralFloor);
    /* 부두와 배 */
    dk.at(0, 0, D.dz, 0, 1, dk => { for (let i = 0; i < 15; i++) dk.add(rbox(2.9, .12, .56, .04, 1), i % 2 ? '#c48f62' : '#b98256', { y: -.02, z: 39.6 + i * .6 }); [[-1.35, 41], [1.35, 41], [-1.35, 45], [1.35, 45], [-1.35, 48], [1.35, 48]].forEach(([x, z]) => dk.add(cyl(.14, .16, 1.9, 9), '#8a5a3c', { x, y: -.3, z })); }); boat.position.z = 46.3 + D.dz; see2.push({ x: 0, z: 46.4 + D.dz, r: 2.4, label: '배 타기', act: 'boat' });
    /* 나무, 덤불, 꽃 */
    const tk = new Kit(), P = plant(D, r); P.trees.forEach(t => { if (!t.off) tk.at(t.x, 0, t.z, t.ry, t.s, q => tree(q, t.tone, t.kind)); put.push({ x: t.x, z: t.z, r: .5 * t.s, off: t.off }); });
    P.bushes.forEach((b, m) => { if (!b.off) tk.at(b.x, 0, b.z, b.ry, b.s, q => { q.add(ball(1, 11, 8), '#3f9a47', { y: .3, sx: .72, sy: .52, sz: .62, top: '#8fd460' }); q.add(ball(1, 10, 7), '#3f9a47', { x: .5, y: .22, sx: .42, sy: .36, sz: .42, top: '#8fd460' }); if (m % 2) for (let j = 0; j < 5; j++) q.add(ball(.075, 6, 5), '#ff8fab', { x: Math.cos(j * 2.4) * .45, y: .56 + (j % 2) * .1, z: .22 + Math.sin(j * 2.4) * .3 }); }); put.push({ x: b.x, z: b.z, r: .55 * b.s, off: b.off }); });
    P.flowers.filter(f => !f.off).forEach(f => f.s.forEach((s, j) => flower(fk, f.x + Math.cos(j * 2.4) * .34 * Math.sqrt(j), f.z + Math.sin(j * 2.4) * .34 * Math.sqrt(j), f.c, s)));
    flowers = fk.mesh(flowerM, false); G.add(tk.mesh(treeM), k.mesh(potM), dk.mesh(MV.outPaint()), flowers); if (bk.pos.length) G.add(bk.mesh(bigM)); gateG = gk.pos.length ? gk.mesh(look ? gateM : potM) : null; if (gateG) G.add(gateG); if (wk.pos.length) G.add(wk.mesh(warmM)); if (lk.pos.length) G.add(lk.mesh(litM, false, false));
    /* 운동 놀이터 */
    isle.gym = MV.buildGym(D, flat); G.add(isle.gym.G); put.push(...isle.gym.solids); see2.push(...isle.gym.spots); isle.rigs.push(isle.gym); isle.sit.push(...isle.gym.seats); seats.push(...isle.sit);
    scene.add(G); solids.push(...put); spots.push(...see2);
  };

  /* ---------- 매 프레임 ---------- */
  const F = new T.Vector3(), DR = new T.Vector3(), HP = new T.Vector3(), RY = new T.Ray();
  let clearWas = false; let time = 0, gateFade = 1; const dm = new T.Matrix4(); let glow01 = 0;
  /* 공터에 집 세우기·고치기·치우기. homes: 공터 번호 → { n: 이름, h: 집 } */
  const dropHome = L => { if (L.home) { L.home.objs.forEach(m => { scene.remove(m); m.traverse(q => { if (q.isMesh) q.geometry.dispose(); }); }); L.home.solids.forEach(q => { const i = solids.indexOf(q); if (i >= 0) solids.splice(i, 1); }); L.home = null; } };
  const setHomes = (homes, pop) => {
    homesNow = homes; for (const p of D.PLOTS) {
      const id = MV.lotId(town, p.id), L = lots[p.id], o = homes.get(id), sig = o ? [id, o.n, o.h.nm, o.h.k, o.h.wl, o.h.rf].join() : `공터 ${id}`; if (sig === L.sig) continue; L.sig = sig;
      dropHome(L);
      L.fence.visible = !o; L.mine.forEach(q => { q.off = !!o; });
      const say = o ? o.h.nm ? [o.h.nm, `${o.n}네 집`] : [`${o.n}네`, '집'] : [MV.lotName(id), '집 지을 자리'], d = L.word(...say); L.tx.userData.redraw(d); document.fonts?.load('40px Jua', say.join('')).then(() => { if (lots[p.id] === L && L.sig === sig) L.tx.userData.redraw(d); }).catch(() => {});   // 표지판 그림은 모든 섬이 함께 씁니다. 글꼴을 기다리는 사이에 섬이 바뀌었으면 그리지 않습니다
      if (!o) continue; const B = MV.homeBox(p, o.h), g = MV.buildOut(o.h), y = MV.buildYard(p, o.h), box = { x0: B.x - B.w / 2 - .1, x1: B.x + B.w / 2 + .1, z0: B.z - B.d / 2 - .1, z1: B.front }; g.position.set(B.x, 0, B.z); scene.add(g, y.mesh);
      const sd = [box, ...y.solids]; solids.push(...sd); L.home = { g, yard: y.live, objs: [g, y.mesh], solids: sd, B, fade: 1, pop: pop === id ? 0 : 1, hit: new T.Box3(new T.Vector3(box.x0, 0, box.z0), new T.Vector3(box.x1, MV.HOMES[o.h.k].h, box.z1 + .6)) };
    }
    tint();
  };
  const tint = () => { for (const id in lots) { const u = lots[id].home?.g.userData; if (!u) continue; u.glass.color.set('#bfe6f2').lerp(new T.Color('#ffd98a'), glow01); u.paper.color.set('#f5ebd3').lerp(new T.Color('#ffd486'), glow01); } };
  /* 다른 섬으로 바꾸기 */
  const setTown = n => { if (n === town) return; town = n; raise(n); if (openShop(n)) { adorn(); shine(); } dress(); nameTex.userData.redraw(); setHomes(homesNow); };
  /* 계절과 섬에 맞는 색 입히기, 계절이 바뀌면 장식도 바꾸기 */
  const dress = () => { const q = MV.scape(town, season); MV.setScape(q); fallen.set(q.fall); if (flowers) flowers.visible = q.snow < .9; water.material.color.set(season === 'winter' && !MV.isle(town).warm ? '#c4e8f4' : '#7fd8ea'); };
  const setSeason = se => {
    if (se === season) return; season = se; adorn(); dress();
  };
  /* 계절 장식. 처마의 줄은 카페마다 다르게 걸려서, 카페가 바뀌어도 다시 겁니다 */
  const adorn = () => {
    if (decor) { scene.remove(decor.group); decor.group.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); [[solids, decor.solids], [spots, decor.spots]].forEach(([all, mine]) => mine.forEach(q => { const i = all.indexOf(q); if (i >= 0) all.splice(i, 1); })); }
    decor = MV.buildDecor(season, glowPos, decorM, shop.hooks, MV.isle(town).warm); scene.add(decor.group); solids.push(...decor.solids); spots.push(...decor.spots);
  };
  const shine = () => shop.glass.color.set('#ffffff').lerp(new T.Color('#9fc4d6'), (1 - glow01) * .3);   // 카페 창문의 불빛
  const own = id => MV.isleOf(id) === town ? lots[MV.lotNo(id)] : null;
  const hallBoxes = {}, hallBox = () => { const q = (MV.MORE[D.id - 1] || []).find(q => q.hall); return q ? hallBoxes[D.id] ||= { n: q.n, s: q.s, x: q.at[0], z: q.at[1], f: q.at[1] + 2.6, hit: new T.Box3(new T.Vector3(q.at[0] - q.box[0], 0, q.at[1] - 2.6), new T.Vector3(q.at[0] + q.box[0], 6, q.at[1] + 3)) } : null; };
  const light = hour => {
    setSeason(MV.season()); const d = MV.daylight(hour); sky.material.uniforms.a.value = d.top; sky.material.uniforms.b.value = d.low; scene.fog.color.copy(d.low); amb.color.copy(d.amb); amb.groundColor.copy(d.gnd); amb.intensity = d.ai; sun.color.copy(d.sun); sun.intensity = d.si;
    sea.material.color.copy(d.sea).lerp(new T.Color('#ffffff'), .12); bulbM.emissiveIntensity = d.glow * 1.6; glow.material.opacity = d.glow * .8; glow.visible = d.glow > .02; cloudMat.emissiveIntensity = .25 * (1 - d.glow * .8); glow01 = d.glow; shine(); tint();
  };
  raise(1, r); openShop(1);
  return {
    easel, tops, /* 섬에 새 구조물이 생겼을 때 다시 짓기 */ redo: () => { const n = town; town = 0; setTown(n); }, get id() { return MV.isleZone(town); }, get name() { return MV.isle(town).n; }, get town() { return town; }, setTown, get dock() { return { x: 0, z: 38.2 + D.dz, ry: PI }; }, get design() { return D; },
    /* 대표 구조물과 그 옆에 서는 자리 */
    get mark() { return D.look ? { n: D.look.big.n, x: D.mark[0], z: D.mark[1], r: D.mark[2] } : null; }, get markAt() { return D.look ? { x: D.mark[0] + D.mark[2] + .9, z: D.mark[1] + .6, ry: -PI / 2 } : null; }, get gym() { return isle.gym; },
    /* 지도와 하늘에서 이름이 보이는 다른 곳 (지금은 동물 친구 쉼터) */
    get rest() { const q = (MV.MORE[D.id - 1] || []).find(q => q.named); return q ? { n: q.n, x: q.at[0], z: q.at[1], f: q.front } : null; }, get restAt() { const q = this.rest; return q ? { x: q.x, z: q.z + q.f + 1.1, ry: PI } : null; }, ride: (dt, t, on) => MV.runRides(isle.rigs, dt, t, on), get gymAt() { return isle.gym.front; }, scene, solids, spots, seats, light, setHomes,
    /* 집에서 나왔을 때 서는 자리 */
    front: id => { const H = own(id)?.home; return H ? { x: H.B.x, z: H.B.front + 1.75, ry: 0 } : null; },
    hitCafe: ray => { const q = ray.intersectBox(cafeBox, new T.Vector3()); return q && q.distanceTo(ray.origin) < 60 + MV.over * 400; },
    /* 공터 표지판 앞 */
    sign: id => { const p = D.PLOTS[MV.lotNo(id) - 1]; return { x: p.x + 2.7, z: p.z + p.d / 2 + 1.7, ry: PI }; },
    /* i번째 구조물(marks.js) 앞에 서는 자리 */
    more: i => { const q = (MV.MORE[D.id - 1] || [])[i]; return q ? { n: q.n, x: q.at[0] + (q.gate?.[0] || 0), z: q.at[1] + (q.front ?? q.r) + 1.1, ry: PI } : null; },
    /* 이 섬의 시설(halls.js)과 그 앞에 서는 자리. 1번 섬에는 없습니다 */
    get site() { const q = hallBox(); return q && { n: q.n, s: q.s, x: q.x, z: q.z, f: q.f }; }, get siteFront() { const q = hallBox(); return q ? { x: q.x, z: q.f + 1.75, ry: 0 } : null; },
    hitSite: ray => { const q = hallBox(), v = new T.Vector3(); return q && ray.intersectBox(q.hit, v) && v.distanceTo(ray.origin) < 45 + MV.over * 400 ? { x: q.x, z: q.f } : null; },
    /* 옷가게(cl)나 미용실(hr)에서 나와 서는 자리, 화면에서 누른 가게의 문 */
    /* 쉼터에서 나와 서는 마당 */ get shelterFront() { const q = (MV.MORE[D.id - 1] || []).find(q => q.pets); return q ? { x: q.at[0] + q.gate[0], z: q.at[1] + q.gate[1] + 1.7, ry: 0 } : null; },
    wearFront: w => { const q = (MV.MORE[D.id - 1] || []).find(q => q.wear === w); return q ? { x: q.at[0] + q.gate[0], z: q.at[1] + q.gate[1] + 1.9, ry: 0 } : null; },
    hitWear: ray => { for (const q of MV.MORE[D.id - 1] || []) if (q.gate) { const [bx, bz, by, bf] = q.farm ? [q.box[0], q.box[1], 2.6, q.box[1]] : [2.5, 1.8, 4, 1.4], v = new T.Vector3(), b = new T.Box3(new T.Vector3(q.at[0] - bx, 0, q.at[1] - bz), new T.Vector3(q.at[0] + bx, by, q.at[1] + bf)); if (ray.intersectBox(b, v) && v.distanceTo(ray.origin) < 45 + MV.over * 400) return { x: q.at[0] + q.gate[0], z: q.at[1] + q.gate[1] + .2 }; } return null; },
    /* 화면에서 누른 집 */
    hitHome: ray => { let best = null, bd = 1e9; for (const id in lots) { const H = lots[id].home, q = H && ray.intersectBox(H.hit, new T.Vector3()); if (q) { const l = q.distanceTo(ray.origin); if (l < bd && l < 45 + MV.over * 400) { bd = l; best = { x: H.B.x, z: H.B.front }; } } } return best; },
    spawn: { x: 0, z: 13.4, ry: PI }, out: { x: 0, z: 4.5, ry: 0 },
    door: p => { if (Math.abs(p.x) < 1.05 && p.z < 3.05 && p.z > 1.5) return 'c'; for (const id in lots) { const H = lots[id].home; if (H && Math.abs(p.x - H.B.x) < .8 && p.z < H.B.front + .62 && p.z > H.B.front - .4) return 'h' + MV.lotId(town, +id); } const s = (MV.MORE[D.id - 1] || []).find(q => q.gate && Math.abs(p.x - q.at[0] - q.gate[0]) < .7 && p.z < q.at[1] + q.gate[1] + .75 && p.z > q.at[1] + q.gate[1] - .3); if (s) return s.pets ? 'a' + town : s.farm ? MV.farmDoor() : (s.wear === 'cl' ? 'k' : 'm') + town; const Q = hallBox(); return Q && Math.abs(p.x - Q.x) < .95 && p.z < Q.f + .62 && p.z > Q.f - .4 ? 'f' + town : (B => B && Math.abs(p.x - B.x) < B.w && p.z < B.f + .62 && p.z > B.f - .5 ? 'b' + town : null)(MV.workDoor?.(D.id, town)); },
    get workFront() { const q = MV.WORKS?.[D.id]; return q ? { x: q.at[0], z: q.at[1] + MV.workSize(D.id).front + 1.1, ry: 0 } : null; },
    /* 귤 농장에서 나와 서는 자리 */ get farmFront() { const q = (MV.MORE[D.id - 1] || []).find(q => q.farm); return q ? { x: q.at[0] + q.gate[0], z: q.at[1] + q.gate[1] + 1.9, ry: 0 } : null; },
    doorAt: { x: 0, z: 2.6 },
    ground: (x, z) => { const q = MV.deckY?.(D.id, x, z); if (q) return q; const o = Math.hypot(x, z) - D.R(Math.atan2(z, x)); if (Math.abs(x) < 1.5 && z > 39.2 + D.dz) return .04; if (Math.abs(x) < 1.5 && z > 2.2 && z < 3.5) return .3 * clamp((3.6 - z) * 4, 0, 1); for (const id in lots) { const B = lots[id].home?.B, s = B?.step; if (s && Math.abs(x - B.x) < s[0] / 2 && z > B.front - .5 && z < B.front + s[2]) return s[1] * clamp((B.front + s[2] - z) / (s[2] * .85), 0, 1); } return o < 0 ? 0 : -.4 * clamp(o / .5, 0, 1) - .1 * clamp((o - 1) / 2, 0, 1); },
    bound: p => { if (Math.abs(p.x) < 1.35 && p.z > 34 + D.dz) { p.z = Math.min(p.z, 47.6 + D.dz); if (p.z > 41 + D.dz) p.x = clamp(p.x, -1.05, 1.05); return; } const th = Math.atan2(p.z, p.x), R = D.R(th) + 2.6, d = Math.hypot(p.x, p.z); if (d > R) { p.x *= R / d; p.z *= R / d; } },
    update(dt, focus, cam) {
      time += dt; sky.position.copy(cam.position);
      /* 하늘에서 볼수록 안개를 밀어내고, 그림자를 섬 전체로 넓힙니다 */
      const far0 = Math.max(0, cam.position.y - 18), ov = MV.over, sx = focus.x * (1 - ov), sz = focus.z * (1 - ov) + 3 * ov, sd = 1 + ov * 1.1; MV.fogNear = scene.fog.near = 46 + far0 * 4; scene.fog.far = 104 + far0 * 7;
      const S = sun.shadow.camera, wide = Math.round(26 + ov * Math.max(30, D.span - 22)); if (S.right !== wide) { S.left = -wide; S.right = wide; S.top = wide - 2; S.bottom = 2 - wide; S.far = 95 + ov * 70; S.updateProjectionMatrix(); }
      sun.target.position.set(sx, 0, sz); sun.position.set(sx - 17 * sd, 34 * sd, sz + 27 * sd);
      fallen.update(dt, focus, glow01); /* 천문대 데크에서 별을 볼 때는 눈과 구름이 별을 가리지 않게 */ if (MV.clearSky) fallen.mesh.visible = false; else if (clearWas) fallen.mesh.visible = true; clouds.visible = !(clearWas = !!MV.clearSky); isle.ticks.forEach(f => f(time, dt)); seaTex.offset.set(time * .006, time * .012); const w = Math.sin(time * .8); isle.foam.scale.set(1 + w * .008, 1, 1 + w * .008); foamM.opacity = .55 + w * .2;
      clouds.rotation.y = time * .0035; boat.position.y = -.5 + Math.sin(time * 1.1) * .06; boat.rotation.z = Math.sin(time * .9) * .035; dode.rotation.y = time * .5; dode.position.y = 2.25 + Math.sin(time * 1.4) * .06;
      for (let i = 0; i < 40; i++) { const u = (time * .75 + i * .173) % 1, a = i * 2.4; dm.makeTranslation(8.4 + Math.cos(a) * (.6 + u * .75), 1.62 + u * .5 - u * u * 1.65, 8.6 + Math.sin(a) * (.6 + u * .75)); drops.setMatrixAt(i, dm); } drops.instanceMatrix.needsUpdate = true;
      shop.tick.forEach(f => f(time)); shop.puff.forEach((p, i) => { const u = (time * .16 + i / 4) % 1, q = shop.steam(time, i); p.position.set(q[0] + Math.sin(u * 5 + i) * .35, q[1] + u * 2.9, q[2]); p.scale.setScalar(.35 + u * 1.05); p.material.opacity = .75 * Math.sin(u * PI) * fade; });
      /* 카메라와 나 사이를 가리는 건물은 비치게, 나무와 소품은 내 둘레만 뚫어 보이게 */
      F.set(focus.x, 1, focus.z); DR.copy(F).sub(cam.position); const far = DR.length(); RY.set(cam.position, DR.divideScalar(far)); const hides = b => b.containsPoint(cam.position) || (RY.intersectBox(b, HP) && HP.distanceTo(cam.position) < far - .7);
      hole.value.copy(F).applyMatrix4(cam.matrixWorldInverse);
      const clock = (Date.now() + MV.clockGap) / 1000 % 86400; for (const id in lots) { const H = lots[id].home; if (!H) continue; if (H.pop < 1) { H.pop = Math.min(1, H.pop + dt * 1.15); const u = H.pop, s = u < 1 ? 1 - Math.pow(2, -9 * u) * Math.cos(u * 11) : 1; H.g.scale.set(1 + (1 - s) * .35, Math.max(.02, s), 1 + (1 - s) * .35); } const b = hides(H.hit) ? .07 : 1; H.fade = lerp(H.fade, b, 1 - Math.exp(-dt * 7)); const c = H.fade < .985; H.g.userData.live?.(clock, glow01); H.yard?.(clock); H.g.userData.mats.forEach(m => { const see = m.userData.see ?? 1, q = c || see < 1; if (m.transparent !== q) { m.transparent = q; m.needsUpdate = true; } m.opacity = (c ? H.fade : 1) * see; }); }
      /* 마을 문이 나와 카메라 사이에 있으면 비치게 (1번 섬의 문은 낮아서 그대로) */
      const upw = (MV.gaze || 0) > .02 && cam.position.z > 25 && focus.z < 32, veil = upw ? 0 : D.look && cam.position.z > 24 && focus.z < 24.6 && MV.over < .1 ? .1 : 1;   // 불꽃놀이를 볼 때는 마을 문이 하늘을 가리지 않게 숨깁니다
      gateFade = lerp(gateFade, veil, 1 - Math.exp(-dt * 7)); [gateM, nameA.material, nameB.material].forEach(m => { const c = gateFade < .985; if (m.transparent !== c) { m.transparent = c; m.needsUpdate = true; } m.opacity = c ? gateFade : 1; }); { const on = !(upw && gateFade < .06); if (gateG) gateG.visible = on; nameA.visible = nameB.visible = on; }
      const behind = hides(cafeBox) ? .1 : 1; fade = lerp(fade, behind, 1 - Math.exp(-dt * 7));
      shop.mats.forEach(m => { const t = fade < .985; if (m.transparent !== (t || m.userData.clear)) { m.transparent = t || m.userData.clear; m.needsUpdate = true; } m.opacity = (t ? fade : 1) * (m.userData.thin || 1); });
    },
  };
};
})();
