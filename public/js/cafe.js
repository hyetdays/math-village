/* 수학 카페 (안): 넓은 홀, 카운터와 칠판, 스터디룸 */
(() => {
const MV = window.MV, T = window.THREE, { Kit, ball, cone, cyl, caps, torus, rbox, clamp, lerp } = MV, PI = Math.PI;
const X0 = -14, X1 = 17, Z0 = -8.5, Z1 = 8.5, RX = 8.5, RZ = 2, DX = -3.5, H = 10.5;

/* 칠판 왼쪽: 메뉴 */
const drawMenu = (g, w, h) => {
  MV.chalkBg(g, w, h, 3); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffe08a'; g.font = `96px ${MV.TITLE}`; g.fillText('메뉴판', w / 2, 82);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; g.setLineDash([2, 13]); g.lineCap = 'round'; g.beginPath(); g.moveTo(90, 148); g.lineTo(w - 90, 148); g.stroke(); g.setLineDash([]);
  MV.MENU.forEach((m, i) => {
    const x = i ? w * (i % 2 ? .25 : .75) : w / 2, y = 199 + Math.ceil(i / 2) * 126;   // 맨 위 가운데에 핫초코, 그 아래로 두 칸씩
    g.fillStyle = '#fffaf0'; g.font = `68px ${MV.TITLE}`; g.fillText(m.name, x, y); g.font = `700 42px ${MV.CHALK}`; const a = g.measureText(m.grade).width, b = g.measureText(`${m.pt}점`).width, l = x - (a + 20 + b) / 2; g.textAlign = 'left'; g.fillStyle = '#ffc3ae'; g.fillText(m.grade, l, y + 54); g.fillStyle = '#ffe08a'; g.fillText(`${m.pt}점`, l + a + 20, y + 54); g.textAlign = 'center';
  });
};
/* 칠판 오른쪽: 맨 위에 지난주 1등(명예의 전당), 그 아래에 이번 주 순위 */
const drawRank = (rows, c) => (g, w, h) => {
  MV.chalkBg(g, w, h, 11); g.textBaseline = 'middle'; let top = 18; const row = (y, r, i, gap) => {
    const c = ['#ffd34f', '#e4eef2', '#ffb27d'][i]; if (c) { g.fillStyle = c; g.beginPath(); g.arc(112, y, Math.min(39, gap * .42), 0, 7); g.fill(); g.fillStyle = '#234539'; } else g.fillStyle = '#fffaf0';
    g.textAlign = 'center'; g.font = `${Math.min(56, gap * .6)}px ${MV.TITLE}`; g.fillText(i + 1, 112, y + 4); g.textAlign = 'left'; g.fillStyle = r.me ? '#ffe08a' : '#fffaf0'; g.font = `${Math.min(70, gap * .74)}px ${MV.TITLE}`; g.fillText(r.n, 184, y + 3, w - 184 - 350); g.textAlign = 'right'; g.fillStyle = r.me ? '#ffe08a' : '#ffc3ae'; g.font = `${Math.min(64, gap * .68)}px ${MV.TITLE}`; g.fillText(`${r.wp.toLocaleString('ko-KR')}점`, w - 84, y + 3); };
  if (c) { g.fillStyle = 'rgba(255,211,79,.17)'; g.beginPath(); g.roundRect(46, 24, w - 92, 148, 34); g.fill(); g.textAlign = 'left'; g.fillStyle = '#ffd34f'; g.font = `42px ${MV.TITLE}`; g.fillText(`명예의 전당  ${MV.WEEK ? MV.WEEK.weekName(c.w) : ''} 1등`, 88, 64); g.fillStyle = '#fff6cf'; g.font = `70px ${MV.TITLE}`; g.fillText(c.n, 88, 126, w - 88 - 380); g.textAlign = 'right'; g.fillText(`${c.pt.toLocaleString('ko-KR')}점`, w - 88, 126); top = 178; }
  g.textAlign = 'center'; g.fillStyle = '#ffe08a'; g.font = `${c ? 62 : 86}px ${MV.TITLE}`; const ty = top + (c ? 46 : 62); g.fillText('이번 주 순위', w / 2, ty); const ly = ty + (c ? 42 : 62); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; g.setLineDash([2, 13]); g.lineCap = 'round'; g.beginPath(); g.moveTo(90, ly); g.lineTo(w - 90, ly); g.stroke(); g.setLineDash([]);
  if (!rows.length) { const y = (ly + h) / 2; g.fillStyle = '#fffaf0'; g.font = `62px ${MV.TITLE}`; g.fillText('첫 번째 자리가 비어 있어요', w / 2, y - 40); g.fillStyle = '#ffc3ae'; g.font = `700 52px ${MV.CHALK}`; g.fillText('문제를 맞히면 이름이 올라가요', w / 2, y + 42); return; }
  const n = MV.TOP, gap = (h - ly - 22) / n; rows.slice(0, n).forEach((r, i) => row(ly + 8 + gap * (i + .5), r, i, gap));
};
/* 스터디룸 화이트보드 */
const drawWhite = (g, w, h) => {
  g.fillStyle = '#fbfdfb'; g.fillRect(0, 0, w, h); g.lineWidth = 7; g.lineJoin = 'round'; g.strokeStyle = '#1f5f8f'; const s = 38, ox = 205, oy = 300;
  g.fillStyle = '#ffe0a3'; g.fillRect(ox, oy, 4 * s, 4 * s); g.strokeRect(ox, oy, 4 * s, 4 * s); g.fillStyle = '#ffc3b3'; g.fillRect(ox - 3 * s, oy - 3 * s, 3 * s, 3 * s); g.strokeRect(ox - 3 * s, oy - 3 * s, 3 * s, 3 * s);
  g.fillStyle = '#bfe5dc'; g.beginPath(); g.moveTo(ox, oy - 3 * s); g.lineTo(ox + 4 * s, oy); g.lineTo(ox + 7 * s, oy - 4 * s); g.lineTo(ox + 3 * s, oy - 7 * s); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(ox, oy - 3 * s); g.lineTo(ox, oy); g.lineTo(ox + 4 * s, oy); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#17414a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'italic 700 46px Georgia, serif'; g.fillText('a²', ox - 1.5 * s, oy - 1.5 * s); g.fillText('b²', ox + 2 * s, oy + 2 * s); g.fillText('c²', ox + 3.5 * s, oy - 3.6 * s);
  g.textAlign = 'left'; g.fillStyle = '#e0503c'; g.font = 'italic 700 78px Georgia, serif'; g.fillText('a² + b² = c²', 540, 130); g.fillStyle = '#1f5f8f'; g.font = 'italic 700 66px Georgia, serif'; g.fillText('1 + 2 + … + n', 540, 262);
  g.fillText('= n(n+1) / 2', 580, 344); g.fillStyle = '#2c918b'; g.font = `48px ${MV.TITLE}`; g.fillText('오늘도 한 걸음!', 545, 446);
};

MV.buildCafeIn = opt => {
  const scene = new T.Scene(), r = MV.seeded(77), solids = [], spots = [], seats = [], clicks = [], k = new Kit(); scene.background = new T.Color('#123840');
  const wood = '#7c4b33', honey = '#c98f5f', cream = '#fffaf0', teal = '#2c918b', coral = '#ff6f59', yel = '#ffc145';
  const box = (w, h, d) => MV.rbox(w, h, d, .06, 1);

  const amb = new T.HemisphereLight('#fff4e2', '#c79f7c', 2.15), sun = new T.DirectionalLight('#ffe9c9', 1.9);
  sun.position.set(-8, 19, 13); sun.target.position.set(1.5, 0, 0); sun.castShadow = true; sun.shadow.mapSize.set(opt.shadow, opt.shadow); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 15, bottom: -15, near: 2, far: 50 }); scene.add(amb, sun, sun.target);
  const warm = new T.PointLight('#ffc27a', 26, 13, 1.7); warm.position.set(-4, 4.4, -4.4); scene.add(warm);

  /* ---------- 바닥 ---------- */
  const floorTex = MV.canvasTex(512, 512, (g, w) => { const q = MV.seeded(6), c = ['#d6a06c', '#cd9561', '#dcaa78', '#c98f5b']; for (let i = 0; i < 8; i++) { let x = -q() * 200; while (x < w) { const l = 150 + q() * 130; g.fillStyle = c[Math.floor(q() * 4)]; g.fillRect(x, i * 64, l, 64); g.fillStyle = 'rgba(95,52,26,.38)'; g.fillRect(x, i * 64, 2.5, 64); x += l; } g.fillStyle = 'rgba(95,52,26,.38)'; g.fillRect(0, i * 64, w, 2.5); } }, true);
  floorTex.repeat.set((X1 - X0) / 6, (Z1 - Z0) / 6);
  const plane = (w, d, mat, x, z, y = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), mat); m.rotation.x = -PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  plane(X1 - X0, Z1 - Z0, new T.MeshLambertMaterial({ map: floorTex }), (X0 + X1) / 2, 0);
  const tile = MV.canvasTex(128, 128, (g) => { g.fillStyle = '#fff6e2'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#7cc2ba'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }, true); tile.repeat.set(13 / 1.4, 4.6 / 1.4); plane(12.6, 4.4, new T.MeshLambertMaterial({ map: tile }), -4, -6.2, .01);
  const carpet = MV.canvasTex(512, 640, (g, w, h) => { g.fillStyle = '#2f7f86'; g.fillRect(0, 0, w, h); const s = 64; for (let y = 0; y * s * .866 < h + s; y++) for (let x = -1; x * s < w + s; x++) { const px = x * s + (y % 2 ? s / 2 : 0), py = y * s * .866; g.fillStyle = (x + y) % 3 ? '#34898f' : '#3c979a'; g.beginPath(); g.moveTo(px, py); g.lineTo(px + s / 2, py - s * .866); g.lineTo(px + s, py); g.fill(); } g.strokeStyle = '#ffd98a'; g.lineWidth = 9; g.strokeRect(22, 22, w - 44, h - 44); });
  plane(X1 - RX - .3, RZ - Z0 - .3, new T.MeshLambertMaterial({ map: carpet }), (RX + X1) / 2, (Z0 + RZ) / 2, .012);
  const rug = MV.canvasTex(768, 768, (g, w) => { const c = w / 2, N = 12; g.fillStyle = coral; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill(); g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(c, c, c * .93, 0, 7); g.fill(); for (let q = 4; q > 0; q--) for (let i = 0; i < N; i++) { const a = i / N * PI * 2 + (q % 2) * PI / N, b = a + PI * 2 / N, R = c * .9 * q / 4, m = (a + b) / 2, R0 = c * .9 * (q - 1) / 4; g.fillStyle = [teal, yel, '#ff9f87', '#8fd0c6'][q - 1]; g.beginPath(); g.moveTo(c + Math.cos(a) * R0, c + Math.sin(a) * R0); g.lineTo(c + Math.cos(m) * R, c + Math.sin(m) * R); g.lineTo(c + Math.cos(b) * R0, c + Math.sin(b) * R0); g.fill(); } });
  const rm = new T.Mesh(new T.CircleGeometry(2.7, 48), new T.MeshLambertMaterial({ map: rug })); rm.rotation.x = -PI / 2; rm.position.set(DX, .012, 1.9); rm.receiveShadow = true; scene.add(rm);
  k.add(box(X1 - X0 + .6, .5, .35), '#8f5a3d', { x: (X0 + X1) / 2, y: -.26, z: Z1 + .16 });

  /* ---------- 벽 ---------- */
  const wall = (w, x, z, ry) => k.at(x, 0, z, ry, 1, k => { k.add(new T.BoxGeometry(w, H, .3), '#ffd998', { y: H / 2, z: -.15, top: '#ffeec4' }); k.add(box(w, 1.5, .14), '#2c8a86', { y: .75, z: .02, top: '#3aa59d' }); k.add(box(w, .14, .22), cream, { y: 1.54, z: .05 }); k.add(box(w, .22, .2), '#1f6e6d', { y: .11, z: .06 }); k.add(box(w, .3, .3), cream, { y: H - .1, z: .02 }); for (let i = 1; i < w / 1.1; i++) k.add(new T.BoxGeometry(.045, 1.2, .03), '#227571', { x: i * 1.1 - w / 2, y: .85, z: .1 }); });
  wall(X1 - X0 + .6, (X0 + X1) / 2, Z0, 0); wall(Z1 - Z0, X0, 0, PI / 2); wall(Z1 - Z0, X1, 0, -PI / 2);
  solids.push({ x0: X0 - 2, x1: X0, z0: -20, z1: 20 }, { x0: X1, x1: X1 + 2, z0: -20, z1: 20 }, { x0: -30, x1: 30, z0: Z0 - 2, z1: Z0 }, { x0: -30, x1: DX - 1.3, z0: Z1, z1: Z1 + 2 }, { x0: DX + 1.3, x1: 30, z0: Z1, z1: Z1 + 2 });

  /* ---------- 칠판 ---------- */
  const bw = 6.35, bh = 4.3, by = 4.35, bx = -4;
  k.add(MV.rbox(bw * 2 + .9, bh + .6, .24, .1), '#8a5434', { x: bx, y: by, z: Z0 + .16 }); k.add(MV.rbox(bw * 2 + .55, bh + .26, .1, .05), '#6d3f27', { x: bx, y: by, z: Z0 + .27 });
  k.add(box(bw * 2 + .9, .1, .5), '#a56b45', { x: bx, y: by - bh / 2 - .32, z: Z0 + .45 }); [[-6, '#fff'], [-5.6, '#ffc3ae'], [-1.4, '#ffe08a']].forEach(([x, c]) => k.add(caps(.045, .2), c, { x, y: by - bh / 2 - .22, z: Z0 + .48, rz: PI / 2 })); k.add(box(.55, .16, .22), '#33424f', { x: 1.2, y: by - bh / 2 - .19, z: Z0 + .46 });
  const menuT = MV.canvasTex(1024, 694, drawMenu), rankT = MV.canvasTex(1024, 694, drawRank([], null));
  const mb = MV.panel(menuT, bw, bh, { x: bx - bw / 2 - .06, y: by, z: Z0 + .34, basic: 1 }), rb = MV.panel(rankT, bw, bh, { x: bx + bw / 2 + .06, y: by, z: Z0 + .34, basic: 1 });
  scene.add(mb, rb); clicks.push({ mesh: mb, act: 'menu' }, { mesh: rb, act: 'rank' });
  k.add(box(.12, bh, .06), '#8a5434', { x: bx, y: by, z: Z0 + .35 });

  /* ---------- 카운터 ---------- */
  k.add(MV.rbox(12.4, 1.1, 1.3, .1), '#b5714b', { x: -4, y: .55, z: -4.6, top: '#c98359' }); k.add(MV.rbox(12.8, .14, 1.6, .06), '#fff3dc', { x: -4, y: 1.17, z: -4.6 });
  for (let i = 0; i < 12; i++) k.add(box(.9, .74, .06), i % 2 ? '#ff8f78' : coral, { x: -9.5 + i, y: .56, z: -3.93 });
  k.add(MV.rbox(12, .95, .8, .06), '#a56b45', { x: -4, y: .48, z: -8 }); k.add(box(12.2, .08, .9), '#fff3dc', { x: -4, y: .98, z: -8 });
  solids.push({ x0: -10.3, x1: 2.3, z0: Z0, z1: -3.85 });
  k.at(-8.3, 1.24, -4.75, 0, 1, k => { k.add(MV.rbox(1.9, .85, .85, .1), '#d8493c', { y: .5, top: '#f3695a' }); k.add(MV.rbox(1.96, .12, .92, .05), '#e9eef0', { y: .97 }); k.add(MV.rbox(1.96, .1, .95, .04), '#33424f', { y: .06 }); [-.5, .5].forEach(x => { k.add(cyl(.12, .1, .2, 14), '#dfe6e9', { x, y: .5, z: .46 }); k.add(caps(.035, .3), '#33424f', { x, y: .42, z: .66, rx: PI / 2 }); k.add(cyl(.09, .065, .13, 14), '#fff', { x, y: .18, z: .46 }); }); k.add(cyl(.1, .1, .04, 18), '#fff', { y: .68, z: .43, rx: PI / 2 }); for (let i = 0; i < 6; i++) k.add(cyl(.1, .075, .14, 12), i % 2 ? yel : '#fff', { x: -.7 + i * .28, y: 1.1 }); });
  k.at(-5.9, 1.24, -4.7, 0, 1, k => { k.add(cyl(.2, .24, .5, 16), '#33424f', { y: .28 }); k.add(cyl(.24, .16, .36, 16), '#c9a27c', { y: .7 }); k.add(cyl(.25, .25, .06, 16), '#33424f', { y: .9 }); });
  k.at(-3, 1.24, -4.55, 0, 1, k => { k.add(MV.rbox(.8, .3, .6, .06), '#33424f', { y: .15 }); k.add(MV.rbox(.7, .5, .08, .04), '#33424f', { y: .52, z: -.08, rx: -.3 }); k.add(box(.58, .38, .03), '#9be0d6', { y: .54, z: -.02, rx: -.3 }); });
  k.at(-.1, 1.24, -4.6, 0, 1, k => { k.add(MV.rbox(2.7, .12, 1, .04), wood, { y: .06 }); k.add(MV.rbox(2.7, .1, .95, .04), wood, { y: .98 }); if (!MV.BREADS) [[-1, '#f4b36b'], [-.5, '#f58bb0'], [0, '#8d5a3a'], [.5, '#ffd34f'], [1, '#f4b36b']].forEach(([x, c], i) => { k.add(cyl(.2, .2, .03, 18), '#fff', { x, y: .15, z: .15 }); if (i % 2) k.add(torus(.11, .06, 8, 18), c, { x, y: .22, z: .15, rx: PI / 2 }); else k.add(cone(.17, .24, 3), c, { x, y: .28, z: .15 }); k.add(cyl(.15, .15, .1, 16), ['#ffe3bd', '#c98f5f', '#ff9f87', '#fff6e2', '#9b6a45'][i], { x, y: .66, z: .1 }); k.add(ball(.05, 8, 6), coral, { x, y: .74, z: .1 }); }); k.add(box(2.6, .03, .8), '#eef7f8', { y: .56 }); });
  const gl = new T.Mesh(new T.BoxGeometry(2.62, .84, .94), new T.MeshLambertMaterial({ color: '#d8f3f8', transparent: true, opacity: .2, depthWrite: false })); gl.position.set(-.1, 1.76, -4.6); scene.add(gl);
  for (let i = 0; i < 9; i++) k.add(cyl(.13, .1, .17, 12), [cream, coral, teal, yel][i % 4], { x: -9 + i * .42, y: 1.1, z: -7.95 }); [-3.8, -3.2, -2.6, -2].forEach((x, i) => { k.add(cyl(.17, .17, .45, 14), ['#6b3f28', '#8f5a3d', '#c98f5f', '#4a2a1a'][i], { x, y: 1.25, z: -7.95 }); k.add(cyl(.18, .18, .07, 14), yel, { x, y: 1.5, z: -7.95 }); });

  /* ---------- 창문 ---------- */
  const skyM = new T.MeshBasicMaterial({ color: '#a9defa' });
  const win = (x, y, z, ry, w, h) => { k.at(x, y, z, ry, 1, k => { k.add(MV.rbox(w + .4, h + .4, .2, .08), cream, { z: -.02 }); k.add(box(w + .7, .12, .5), cream, { y: -h / 2 - .2, z: .2 }); k.add(box(.1, h, .1), cream, { z: .12 }); k.add(box(w, .1, .1), cream, { z: .12 }); [-1, 1].forEach(s => k.add(MV.rbox(.42, h + .5, .16, .08), coral, { x: s * (w / 2 + .12), y: .05, z: .2, top: '#ff9a86' })); k.add(cyl(.05, .05, w + 1.2, 8), wood, { y: h / 2 + .36, z: .2, rz: PI / 2 }); }); const p = new T.Mesh(new T.PlaneGeometry(w, h), skyM); p.position.set(x + Math.sin(ry) * .09, y, z + Math.cos(ry) * .09); p.rotation.y = ry; scene.add(p); };
  win(5.6, 4.2, Z0 + .06, 0, 2.7, 2.5); win(X0 + .06, 4, -3.4, PI / 2, 2.8, 2.3); win(X0 + .06, 4, 3.6, PI / 2, 2.8, 2.3);

  /* ---------- 책장, 화분 ---------- */
  const BC = [coral, teal, yel, '#4f86e8', '#8f6ad1', '#f58bb0', '#6fbf4b', cream, '#33424f'];
  const shelf = (x, z, ry, w, rows) => { k.at(x, 0, z, ry, 1, k => { const h = rows * .82 + .15; k.add(box(w, h, .12), '#8f5a3d', { y: h / 2, z: -.3 }); [-1, 1].forEach(s => k.add(box(.12, h, .7), wood, { x: s * w / 2, y: h / 2 })); for (let i = 0; i <= rows; i++) { const y = i * .82 + .08; k.add(box(w, .1, .7), wood, { y }); if (i === rows) break; let px = -w / 2 + .14; while (px < w / 2 - .25) { if (r() < .1) { px += .22; continue; } const bwid = .09 + r() * .08, bhei = .42 + r() * .22; k.add(new T.BoxGeometry(bwid, bhei, .42), BC[Math.floor(r() * 9)], { x: px + bwid / 2, y: y + .05 + bhei / 2, z: .06 }); px += bwid + .012; } } }); const c = Math.abs(Math.cos(ry)) > .5; solids.push({ x0: x - (c ? w / 2 : .45), x1: x + (c ? w / 2 : .45), z0: z - (c ? .45 : w / 2), z1: z + (c ? .45 : w / 2) }); };
  shelf(5.6, Z0 + .5, 0, 4.2, 2); shelf(X0 + .5, .2, PI / 2, 2.6, 5); shelf(X1 - .5, -3.2, -PI / 2, 5, 4);
  /* 스터디룸 책장: 학년별 개념 책 7권과 팻말 */
  k.at(X1 - .5, 0, -3.2, -PI / 2, 1, k => { MV.BOOKS.forEach((b, i) => { const x = -2.04 + i * .68, y = 1.77 + .31; k.add(MV.rbox(.56, .62, .16, .03), b.color, { x, y, z: .36 }); k.add(MV.rbox(.52, .09, .17, .01), '#ffe9a8', { x, y: y + .17, z: .362 }); k.add(MV.rbox(.24, .24, .17, .04), '#ffe9a8', { x, y: y - .07, z: .364 }); }); });
  k.at(X1 - 1, 3.44, -1.7, -PI / 4, 1, k => { [-.7, .7].forEach(x => k.add(cyl(.05, .05, .3, 8), wood, { x, y: .12 })); k.add(MV.rbox(2.2, .72, .16, .1), wood, { y: .6 }); });
  scene.add(MV.panel(MV.canvasTex(512, 160, (g, w, h) => { g.fillStyle = '#ffe9a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c4b33'; g.font = `96px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('개념 책장', w / 2, h / 2 + 5); }), 1.98, .56, { x: X1 - 1 - Math.sin(PI / 4) * .09, y: 4.04, z: -1.7 + Math.cos(PI / 4) * .09, ry: -PI / 4 }));
  const sb = new T.Mesh(new T.BoxGeometry(1.1, 3.6, 5.1), new T.MeshBasicMaterial()); sb.position.set(X1 - .5, 1.8, -3.2); sb.visible = false; scene.add(sb); clicks.push({ mesh: sb, act: 'books' });
  [-1.2, -3.2, -5.2].forEach(z => spots.push({ x: X1 - 1.35, z, r: 1.9, label: '책 꺼내기', act: 'books' }));
  const pots = [], plant = (x, z, s = 1) => { pots.push({ x, z, s }); k.at(x, 0, z, r() * 6, s, k => { k.add(cyl(.36, .27, .6, 16), cream, { y: .3 }); k.add(torus(.35, .05, 8, 20), coral, { y: .58, rx: PI / 2 }); k.add(cyl(.31, .31, .04, 14), '#6b4a35', { y: .57 }); for (let i = 0; i < 11; i++) { const a = i * 2.39996, t = .35 + (i % 4) * .2; k.at(0, .62, 0, a, 1, k => k.add(ball(1, 10, 7), '#3b9350', { x: .32 * t + .1, y: .3 + (1.1 - t) * .62, sx: .36, sy: .05, sz: .15, rz: .95 - t * .75, top: '#83cf74' })); } }); solids.push({ x, z, r: .42 * s }); };
  plant(-13.2, 7.4, 1.25); plant(-12.9, -7.4, 1.3); plant(3, -7.6, 1.1); plant(7.6, -7.6, 1.1); plant(16.2, 7.6, 1.3); plant(9.4, -7.6, 1.15); plant(-13.2, -1.7, .95);

  /* ---------- 탁자와 의자 ---------- */
  const chair = (x, z, ry, c) => { k.at(x, 0, z, ry, 1, k => { k.add(cyl(.34, .32, .1, 18), c, { y: .47 }); [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach(([a, b]) => k.add(cyl(.035, .03, .44, 7), wood, { x: a, y: .22, z: b })); k.add(MV.rbox(.6, .42, .08, .04), c, { y: .92, z: -.31 }); [-.2, .2].forEach(a => k.add(cyl(.03, .03, .5, 7), wood, { x: a, y: .68, z: -.31 })); }); };
  const seat = (x, z, ry, back = .95) => { const s = Math.sin(ry), c = Math.cos(ry); seats.push({ x: x + s * .04, z: z + c * .04, h: .23, ry, ox: x + c * .8 - s * .1, oz: z - s * .8 - c * .1 }); solids.push({ x: x - s * .1, z: z - c * .1, r: .3 }); };
  const tops = [], round = (x, z, c, angs) => { tops.push({ x, z, y: .932, r: .85, in: .36 }); k.add(cyl(.85, .85, .1, 30), '#f3d3a2', { x, y: .88, z }); k.add(torus(.84, .05, 8, 34), honey, { x, y: .88, z, rx: PI / 2 }); k.add(cyl(.08, .1, .84, 10), wood, { x, y: .44, z }); k.add(cyl(.42, .48, .08, 20), wood, { x, y: .05, z }); solids.push({ x, z, r: .84 }); k.add(cyl(.07, .05, .16, 10), '#9be0d6', { x, y: 1.01, z }); k.add(ball(.09, 8, 6), coral, { x, y: 1.16, z }); k.add(ball(.07, 8, 6), yel, { x: x + .08, y: 1.13, z: z + .05 }); angs.forEach(a => { const px = x + Math.sin(a) * 1.32, pz = z + Math.cos(a) * 1.32; chair(px, pz, a + PI, c); seat(px, pz, a + PI); }); };
  round(-10.6, .9, coral, [-PI / 2, PI / 2]); round(-8.6, 5.7, teal, [-PI * .6, PI * .6, PI]); round(1.6, 1.1, yel, [-PI * .62, PI * .62, PI]); round(4.4, 5.6, coral, [-PI / 2, PI / 2]); round(9.4, 5.9, teal, [-PI / 2, PI / 2]); round(14.8, 5.4, yel, [-PI * .62, PI * .62]);
  round(5.4, -3.8, teal, [-PI / 2, PI / 2]);

  /* 창가의 긴 의자: 세 명이 나란히 앉습니다 */
  k.at(-13.2, 0, 4.25, PI / 2, 1, k => { k.add(MV.rbox(3.5, .14, .7, .05), honey, { y: .42 }); [-1.17, 0, 1.17].forEach((x, i) => { k.add(MV.rbox(1.1, .12, .62, .06), [coral, yel, teal][i], { x, y: .52, z: .02 }); k.add(MV.rbox(1.08, .5, .16, .07), [coral, yel, teal][i], { x, y: .86, z: -.3, rx: -.12 }); }); [-1.55, 1.55].forEach(x => k.add(box(.14, .4, .6), wood, { x, y: .2 })); }); [-1.17, 0, 1.17].forEach(q => { seats.push({ x: -13.14, z: 4.25 - q, h: .29, ry: PI / 2, ox: -12.2, oz: 4.25 - q }); }); solids.push({ x0: -13.6, x1: -12.85, z0: 2.5, z1: 6 });

  /* ---------- 스터디룸 ---------- */
  const glassM = new T.MeshLambertMaterial({ color: '#cdeff2', transparent: true, opacity: .2, depthWrite: false, side: T.DoubleSide });
  const part = (x, z, w, ry) => { k.at(x, 0, z, ry, 1, k => { k.add(MV.rbox(w, 1, .24, .06), teal, { y: .5, top: '#3aa59d' }); k.add(box(w, .1, .32), cream, { y: 1.04 }); k.add(box(w, .12, .2), wood, { y: 2.2 }); const n = Math.max(1, Math.round(w / 2.2)); for (let i = 0; i <= n; i++) k.add(box(.12, 1.2, .16), wood, { x: (i / n - .5) * (w - .1), y: 1.62 }); }); const m = new T.Mesh(new T.PlaneGeometry(w, 1.1), glassM); m.position.set(x, 1.62, z); m.rotation.y = ry; scene.add(m); const a = Math.abs(Math.sin(ry)) > .5; solids.push({ x0: x - (a ? .14 : w / 2), x1: x + (a ? .14 : w / 2), z0: z - (a ? w / 2 : .14), z1: z + (a ? w / 2 : .14) }); };
  const d0 = 11.5, d1 = 13.9, rcx = (RX + X1) / 2;
  part(RX, (Z0 + RZ) / 2, RZ - Z0, PI / 2); part((RX + d0) / 2, RZ, d0 - RX, 0); part((d1 + X1) / 2, RZ, X1 - d1, 0);
  [d0, d1].forEach(x => { k.add(box(.2, 2.35, .34), wood, { x, y: 1.17, z: RZ }); k.add(ball(.15, 12, 9), yel, { x, y: 2.45, z: RZ }); }); k.add(MV.rbox(2.5, .72, .2, .1), wood, { x: 10, y: 2.62, z: RZ + .04 });
  scene.add(MV.panel(MV.canvasTex(640, 160, (g, w, h) => { g.fillStyle = '#ffe9a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c4b33'; g.font = `104px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('스터디룸', w / 2, h / 2 + 5); }), 2.28, .55, { x: 10, y: 2.62, z: RZ + .15 }));
  k.add(MV.rbox(4.9, .14, 1.9, .06), '#f3d3a2', { x: rcx, y: .9, z: -2.7 }); [[-2.1, -.65], [2.1, -.65], [-2.1, .65], [2.1, .65]].forEach(([a, b]) => k.add(cyl(.09, .07, .85, 10), wood, { x: rcx + a, y: .43, z: -2.7 + b })); solids.push({ x0: rcx - 2.45, x1: rcx + 2.45, z0: -3.65, z1: -1.75 }); tops.push({ x: rcx, z: -2.7, y: .97, w: 4.9, d: 1.9, no: [[-1.5, -.4, .4], [.2, .3, .4], [1.5, -.2, .4], [.75, .4, .16]].map(([a, b, r]) => ({ x: rcx + a, z: -2.7 + b, r })) });
  [-1.6, 0, 1.6].forEach((a, i) => { chair(rcx + a, -4.25, 0, [coral, yel, coral][i]); seat(rcx + a, -4.25, 0); chair(rcx + a, -1.15, PI, [yel, coral, yel][i]); seat(rcx + a, -1.15, PI); });
  [[-1.5, -.4, .2, '#4f86e8'], [.2, .3, -.3, coral], [1.5, -.2, .5, teal]].forEach(([a, b, q, c]) => { k.add(new T.BoxGeometry(.5, .05, .64), c, { x: rcx + a, y: 1, z: -2.7 + b, ry: q }); k.add(new T.BoxGeometry(.46, .05, .6), '#fff', { x: rcx + a, y: 1.03, z: -2.7 + b, ry: q }); }); k.add(caps(.03, .34), yel, { x: rcx + .75, y: 1.01, z: -2.3, rz: PI / 2, ry: .6 });
  k.add(MV.rbox(5.4, 2.95, .14, .06), '#dfe6e9', { x: rcx, y: 3.4, z: Z0 + .14 }); const wb = MV.panel(MV.canvasTex(1024, 540, drawWhite), 5.1, 2.69, { x: rcx, y: 3.4, z: Z0 + .23 }); scene.add(wb);
  spots.push({ x: rcx, z: -6.9, r: 2, label: '화이트보드 보기', say: ['화이트보드', '피타고라스 정리가 그려져 있어요. 작은 두 정사각형의 넓이를 더하면 큰 정사각형의 넓이와 같아요.'] });

  /* ---------- 나가는 곳 ---------- */
  const mat = MV.panel(MV.canvasTex(512, 240, (g, w, h) => { g.fillStyle = coral; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 34); g.fill(); g.strokeStyle = '#fff3d6'; g.lineWidth = 8; g.beginPath(); g.roundRect(22, 22, w - 44, h - 44, 24); g.stroke(); g.fillStyle = '#fff'; g.font = `74px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('나가는 곳', w / 2, 96); g.beginPath(); g.moveTo(w / 2 - 34, 152); g.lineTo(w / 2 + 34, 152); g.lineTo(w / 2, 196); g.fill(); }), 2.5, 1.17, { x: DX, y: .02, z: 7.75, rx: -PI / 2, clear: 1 }); scene.add(mat);

  scene.add(k.mesh());

  /* ---------- 점장 ---------- */
  const boss = new MV.Avatar({ sp: 90, fur: 0, top: 1, sym: 7, acc: 0 }); boss.root.position.set(-4.7, .5, -6.25); boss.root.scale.setScalar(1.12); scene.add(boss.root);
  spots.push({ x: -7.7, z: -3, r: 2.3, label: '메뉴판 보기', act: 'menu' }, { x: -4.55, z: -3, r: 1.5, label: '점장에게 말 걸기', act: 'boss' }, { x: -2, z: -3, r: MV.BREADS ? 1.5 : 2.6, label: '순위 보기', act: 'rank' });

  let sig = '', dressed = '', trim = null;
  return {
    id: 'c', name: '수학 카페', scene, solids, spots, seats, tops, clicks, boss, pots, boards: { menu: mb, rank: rb },
    spawn: { x: DX, z: 5.6, ry: PI }, out: { x: DX, z: 5.6, ry: PI },
    door: p => Math.abs(p.x - DX) < 1.3 && p.z > 7.95 ? 'v' : null, doorAt: { x: DX, z: 8.1 },
    ground: () => 0, bound: p => { p.z = Math.min(p.z, 8.4); },
    light: hour => { const se = MV.season(); if (se !== dressed) { if (trim) { scene.remove(trim); } dressed = se; scene.add(trim = MV.dressCafe(se)); } const d = MV.daylight(hour); skyM.color.copy(d.top).lerp(d.low, .45); sun.intensity = lerp(1.95, 1.45, d.glow); amb.intensity = lerp(2.15, 1.85, d.glow); warm.intensity = lerp(16, 40, d.glow); },
    setRank(all) { const N = MV.net || {}, c = N.week?.c || null, me = N.id, rows = (N.wrows || all.map(r => ({ ...r, wp: r.pt }))).filter(r => !(c?.y && (r.id === c.id || (r.me && me === c.id)))).slice(0, MV.TOP), s = JSON.stringify([rows.map(r => [r.n, r.wp, r.me]), c && [c.w, c.n, c.pt]]); if (s === sig) return; sig = s; const d = drawRank(rows, c); rankT.userData.redraw(d); document.fonts?.load('40px Jua', rows.map(r => r.n).join('') + (c?.n || '') + '이번주순위명예의전당첫둘셋넷다섯째월등점0123456789').then(() => { if (sig === s) rankT.userData.redraw(d); }).catch(() => {}); },
    update(dt, focus) { const dx = focus.x - boss.root.position.x, dz = focus.z - boss.root.position.z, near = Math.hypot(dx, dz) < 6.5; boss.root.rotation.y = MV.angLerp(boss.root.rotation.y, near ? clamp(Math.atan2(dx, dz), -.9, .9) : Math.sin(boss.t * .3) * .4, 1 - Math.exp(-dt * 5)); boss.update(dt, 0, false); },
  };
};
})();
