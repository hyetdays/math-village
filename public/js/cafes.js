/* 섬마다 다른 수학 카페의 겉모습 (안은 cafe.js, 모든 섬이 같습니다)
 * 정면은 +z. 어느 카페나 문은 x 0, z 2.2에 있고, 건물은 x -6.9~6.9, z -7.2~2.3 안에 짓습니다.
 * make(k, C)로 짓고, h는 가림 상자의 높이, steam은 김이 나는 곳, hooks는 계절 장식을 거는 곳, solids는 부딪히는 자리입니다. */
(() => {
const MV = window.MV, T = window.THREE, { Kit, ball, cone, cyl, caps, torus, rbox } = MV, PI = Math.PI, CZ = -2.3;
const wood = '#7c4b33', cream = '#fffaf0', teal = '#1f7f7c', coral = '#ff6f59', yel = '#ffc145', ink = '#3b3a44';
const { prism, tube, rod, geo } = MV.isleKit, V = (x, y, z) => new T.Vector3(x, y, z);
/* 네모난 카페의 처마, 뒤뜰의 짐이 막는 자리 */
const EAVES = Array.from({ length: 7 }, (_, i) => [-6.7 + i * 13.4 / 6, 4.32, 3.12]), YARD = [{ x0: 2.9, x1: 5.9, z0: -7.95, z1: -7 }, { x0: -2.9, x1: -1.5, z0: -7.9, z1: -7 }];
/* 유리창에 비치는 안쪽 */
const glassTex = () => MV.canvasTex(256, 160, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe6a3'); gr.addColorStop(1, '#ffc873'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c98146'; c.fillRect(0, 118, w, 42); c.fillStyle = '#8a4f33'; [40, 128, 210].forEach(x => { c.fillRect(x - 1, 0, 3, 30); c.beginPath(); c.arc(x, 40, 13, PI, 0); c.fill(); });
    c.fillStyle = '#fff6d8'; [40, 128, 210].forEach(x => { c.beginPath(); c.arc(x, 43, 7, 0, PI); c.fill(); });
    c.fillStyle = '#2f7f7a'; [70, 170].forEach(x => { c.beginPath(); c.roundRect(x - 20, 96, 40, 9, 4); c.fill(); c.fillRect(x - 3, 100, 6, 40); });
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(20, 0); c.lineTo(70, 0); c.lineTo(20, h); c.lineTo(-30, h); c.fill();
    c.fillStyle = '#fffaf0'; c.fillRect(w / 2 - 4, 0, 8, h);
  });
/* ---------- 1. 수학 마을: 커다란 찻잔을 올린 청록 지붕 ---------- */
const home = () => {
  const g = new T.Group(), k = new Kit(), mats = [];
  const wood = '#7c4b33', cream = '#fffaf0', teal = '#1f7f7c', coral = '#ff6f59', cz = -2.3;
  k.add(rbox(13.8, .36, 10, .12), '#cda27c', { y: .16, z: cz });
  k.add(rbox(12.8, 4.7, 9, .22), '#ffd995', { y: 2.55, z: cz, top: '#fff0c9' });
  k.add(rbox(13, 1.15, 9.2, .1), '#2c918b', { y: .85, z: cz, top: '#3aa59d' });
  k.add(rbox(13.1, .16, 9.3, .06), cream, { y: 1.46, z: cz });
  [-6.35, 6.35].forEach(x => k.add(rbox(.42, 4.5, .42, .1), cream, { x, y: 2.5, z: 2.12 }));
  /* 지붕 */
  const tri = new T.Shape([new T.Vector2(-4.55, 0), new T.Vector2(4.55, 0), new T.Vector2(0, 3)]);
  k.add(new T.ExtrudeGeometry(tri, { depth: 12.5, bevelEnabled: false }), '#ffe4ae', { x: -6.25, y: 4.8, z: cz, ry: PI / 2 });
  const an = Math.atan2(3, 4.55), L = 6.3;
  [1, -1].forEach(s => {
    k.at(0, 7.95, cz, s > 0 ? 0 : PI, 1, k => {
      const rows = 7;
      for (let i = 0; i < rows; i++) { const d = (i + .5) / rows * L; k.add(rbox(14.1, .26, L / rows + .16, .1), i % 2 ? '#1f7f7c' : '#268c87', { y: -Math.sin(an) * d + .05, z: Math.cos(an) * d, rx: an + .05 }); }
    });
  });
  k.add(caps(.24, 13.7), '#186b69', { y: 8.04, z: cz, rz: PI / 2 });
  k.add(rbox(1.1, 2.6, 1.1, .08), '#d98b6a', { x: -4.6, y: 7.6, z: -4.2 }); k.add(rbox(1.35, .3, 1.35, .08), cream, { x: -4.6, y: 8.95, z: -4.2 });
  /* 지붕 위 커다란 잔 */
  k.at(2.9, 7.75, cz, -.2, 1, k => {
    k.add(cyl(1.9, 1.6, .22, 30), cream, { y: .35 }); k.add(cyl(1.32, .9, 1.7, 30), '#f3e6cf', { y: 1.3, top: '#ffffff' });
    k.add(torus(1.3, .09, 8, 36), cream, { y: 2.13, rx: PI / 2 }); k.add(cyl(1.22, 1.22, .1, 26), '#6b3f28', { y: 2.06 }); k.add(torus(.48, .15, 10, 22), cream, { x: 1.38, y: 1.35 });
  });
  /* 문 */
  k.add(rbox(2.7, 3.35, .34, .12), cream, { y: 1.95, z: 2.2 }); k.add(rbox(2.2, 2.95, .3, .06), teal, { y: 1.8, z: 2.27 });
  [-.24, .24].forEach(x => k.add(caps(.045, .4), '#ffc145', { x, y: 1.6, z: 2.5 }));
  k.add(rbox(2.9, .22, 1.2, .08), '#e2bd95', { y: .24, z: 2.85 });
  k.add(rbox(1.9, .04, .9, .02), coral, { y: .37, z: 2.9 });
  /* 차양 */
  const awn = (x, y, w, n) => k.at(x, y, 2.3, 0, 1, k => {
    for (let i = 0; i < n; i++) { const c = i % 2 ? cream : coral, px = (i + .5) / n * w - w / 2; k.add(rbox(w / n, .09, 1.45, .03, 1), c, { x: px, y: -.3, z: .6, rx: .5 }); k.add(cyl(w / n / 2, w / n / 2, .07, 14), c, { x: px, y: -.68, z: 1.24, rx: PI / 2 }); }
  });
  awn(0, 4.15, 3.1, 7); awn(-4.1, 4.15, 3.5, 7); awn(4.1, 4.15, 3.5, 7);
  /* 창틀과 꽃 상자 */
  const win = (x, z, ry, w) => k.at(x, 2.45, z, ry, 1, k => {
    k.add(rbox(w + .4, 1.95, .24, .08), cream); k.add(rbox(w + .5, .2, .6, .06), wood, { y: -1.05, z: .18 });
    for (let i = 0; i < 6; i++) { const fx = (i + .5) / 6 * w - w / 2; k.add(ball(.17, 8, 6), '#4fa84d', { x: fx, y: -.88, z: .24, top: '#86cf62' }); k.add(ball(.075, 7, 5), ['#ff8fab', '#ffd34f', '#fff'][i % 3], { x: fx + .05, y: -.74, z: .33 }); }
  });
  win(-4.1, 2.2, 0, 2.6); win(4.1, 2.2, 0, 2.6); win(-6.4, -2.3, -PI / 2, 3); win(6.4, -2.3, PI / 2, 3);
  /* 뒷면: 벽화, 뒷문, 창문, 커피 자루 */
  const bz = -6.8; k.at(0, 0, bz, PI, 1, k => {   // 이 안에서는 +z가 북쪽, +x가 서쪽
    k.add(rbox(6.9, 3, .16, .06), cream, { x: -2.2, y: 2.95, z: .06 });
    k.add(rbox(1.7, 2.6, .24, .08), cream, { x: 4.1, y: 1.6, z: .02 }); k.add(rbox(1.36, 2.3, .24, .05), coral, { x: 4.1, y: 1.5, z: .07 }); k.add(rbox(.86, .8, .1, .04), '#ffd98a', { x: 4.1, y: 2.06, z: .19 }); k.add(ball(.07, 10, 8), '#ffc145', { x: 3.6, y: 1.42, z: .23 }); k.add(rbox(1.9, .2, 1, .06), '#e2bd95', { x: 4.1, y: .2, z: .5 });
    for (let i = 0; i < 5; i++) { const c = i % 2 ? cream : teal, px = 4.1 + (i - 2) * .42; k.add(rbox(.42, .09, 1.1, .03), c, { x: px, y: 3.1, z: .48, rx: .5 }); k.add(cyl(.21, .21, .07, 14), c, { x: px, y: 2.8, z: .97, rx: PI / 2 }); }
    k.add(cyl(.04, .04, .3, 8), wood, { x: 5.45, y: 2.9, z: .2, rx: PI / 2 }); k.add(ball(.17, 12, 9), '#ffe3a0', { x: 5.45, y: 2.76, z: .36 });
    [[2.5, .34, .55, 0], [1.9, .32, .75, .5], [2.2, .86, .62, .2]].forEach(([x, y, z, ry]) => { k.add(rbox(.66, .56, .5, .2), '#c9a477', { x, y: y + .02, z, ry, top: '#e0c194' }); k.add(cyl(.07, .13, .14, 8), '#b58d5f', { x, y: y + .34, z }); k.add(rbox(.26, .2, .05, .04), '#7c4b33', { x: x + Math.sin(ry) * .24, y: y + .04, z: z + Math.cos(ry) * .24, ry }); });
    [[-4.6, .36], [-5.4, .36], [-5, 1.04]].forEach(([x, y]) => { k.add(rbox(.72, .62, .66, .04), '#b9825a', { x, y, z: .6 }); [-.2, .2].forEach(q => k.add(rbox(.76, .1, .7, .02), '#d3a077', { x, y: y + q, z: .6 })); }); [[-5.2, 1.44, '#ff7a4a'], [-4.9, 1.46, '#ffc145'], [-5, 1.44, '#7cc65a']].forEach(([x, y, c], i) => k.add(ball(.15, 10, 8), c, { x, y, z: .52 + i * .1 }));
    k.add(cyl(.42, .36, .9, 18), '#a56b45', { x: -3.5, y: .5, z: .62 }); [.24, .72].forEach(y => k.add(torus(.42, .035, 6, 22), '#6d5a4c', { x: -3.5, y, z: .62, rx: PI / 2 })); k.add(ball(1, 12, 9), '#3f9a47', { x: -3.5, y: 1.12, z: .62, sx: .46, sy: .34, sz: .46, top: '#93d665' }); for (let i = 0; i < 6; i++) k.add(ball(.08, 8, 6), ['#ff8fab', '#ffd34f', '#fff'][i % 3], { x: -3.5 + Math.cos(i * 1.05) * .32, y: 1.32 + (i % 2) * .08, z: .62 + Math.sin(i * 1.05) * .32 });
  });
  const mural = MV.panel(MV.canvasTex(1280, 544, (c, w, h) => {
    const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#fff1c9'); q.addColorStop(1, '#ffdcae'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.lineJoin = c.lineCap = 'round';
    c.fillStyle = '#ffb48f'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, 400); for (let x = 0; x <= w; x += 8) c.lineTo(x, 416 + Math.sin(x / w * PI * 5) * 44); c.lineTo(w, h); c.fill(); c.fillStyle = '#7cc2ba'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, 470 + Math.sin(x / w * PI * 7 + 1.4) * 30); c.lineTo(w, h); c.fill();
    c.fillStyle = '#ffc145'; c.beginPath(); c.arc(172, 164, 96, 0, 7); c.fill(); c.strokeStyle = '#fffaf0'; c.lineWidth = 9; c.beginPath(); c.moveTo(172, 164); c.lineTo(268, 164); c.stroke(); c.fillStyle = '#7c4b33'; c.font = 'italic 700 46px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('r', 220, 138); c.font = 'italic 700 58px Georgia, serif'; c.fillText('πr²', 160, 206);
    const s = 25, ox = 432, oy = 236; c.lineWidth = 6; c.strokeStyle = '#17414a'; [['#ff9f87', [[ox, oy], [ox + 4 * s, oy], [ox + 4 * s, oy + 4 * s], [ox, oy + 4 * s]]], ['#ffe08a', [[ox - 3 * s, oy - 3 * s], [ox, oy - 3 * s], [ox, oy], [ox - 3 * s, oy]]], ['#9fd3ea', [[ox, oy - 3 * s], [ox + 4 * s, oy], [ox + 7 * s, oy - 4 * s], [ox + 3 * s, oy - 7 * s]]], ['#fffaf0', [[ox, oy - 3 * s], [ox, oy], [ox + 4 * s, oy]]]].forEach(([f, p]) => { c.fillStyle = f; c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); c.stroke(); });
    c.fillStyle = '#23807b'; c.font = `116px ${MV.TITLE}`; c.fillText('수학은', 836, 116); c.fillStyle = '#d9472f'; c.fillText('맛있다', 836, 246);
    c.fillStyle = '#fffaf0'; c.strokeStyle = '#7c4b33'; c.lineWidth = 9; c.beginPath(); c.moveTo(1050, 210); c.lineTo(1210, 210); c.quadraticCurveTo(1208, 350, 1130, 352); c.quadraticCurveTo(1052, 350, 1050, 210); c.fill(); c.stroke(); c.beginPath(); c.arc(1216, 262, 34, -1.3, 1.5); c.stroke(); c.fillStyle = '#7a4a30'; c.beginPath(); c.ellipse(1130, 212, 78, 17, 0, 0, 7); c.fill(); c.strokeStyle = '#d9472f'; c.lineWidth = 8; [1096, 1130, 1164].forEach((x, i) => { c.beginPath(); for (let y = 0; y <= 92; y += 4) c.lineTo(x + Math.sin(y / 14 + i) * 9, 178 - y); c.stroke(); }); c.fillStyle = '#7c4b33'; c.font = `50px ${MV.TITLE}`; c.fillText('1+1', 1130, 282);
    c.fillStyle = '#8f6ad1'; [[640, 352, 30], [716, 330, 22], [960, 344, 26]].forEach(([x, y, r], i) => { c.fillStyle = ['#8f6ad1', '#4f86e8', '#f58bb0'][i]; c.beginPath(); for (let j = 0; j < 5 + i; j++) c.lineTo(x + Math.cos(j / (5 + i) * PI * 2 - PI / 2) * r, y + Math.sin(j / (5 + i) * PI * 2 - PI / 2) * r); c.closePath(); c.fill(); });
  }), 6.6, 2.72, { x: 2.2, y: 2.95, z: bz - .15, ry: PI }); g.add(mural); mats.push(mural.material);
  /* 간판 */
  [-2.3, 2.3].forEach(x => k.add(cyl(.08, .08, 1.2, 8), wood, { x, y: 5.1, z: 2.7 }));
  k.add(rbox(6, 1.5, .28, .16), wood, { y: 5.85, z: 2.75 }); k.add(rbox(6.24, 1.72, .16, .16), '#ffc145', { y: 5.85, z: 2.68 });
  const body = k.mesh(MV.outdoor(MV.paint().clone(), '', 0, 1)); mats.push(body.material); g.add(body);
  const sign = MV.panel(MV.canvasTex(1024, 240, (c, w, h) => {
    c.fillStyle = '#7c4b33'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6df'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `150px ${MV.TITLE}`; c.fillText('수학 카페', w / 2, h / 2 + 8); c.fillStyle = '#ffc966'; c.font = '700 110px Georgia, serif'; c.fillText('π', 105, h / 2); c.fillText('√', w - 105, h / 2);
  }), 5.6, 1.31, { y: 5.85, z: 2.9 }); g.add(sign); mats.push(sign.material);
  /* 창문 유리 */
  const gm = new T.MeshBasicMaterial({ map: glassTex() }); mats.push(gm); g.userData.glass = gm;
  const pane = (w, h, x, y, z, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), gm); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); };
  pane(2.6, 1.6, -4.1, 2.45, 2.34); pane(2.6, 1.6, 4.1, 2.45, 2.34); pane(3, 1.6, -6.54, 2.45, -2.3, -PI / 2); pane(3, 1.6, 6.54, 2.45, -2.3, PI / 2);
  pane(.78, 1.7, -.52, 2.15, 2.44); pane(.78, 1.7, .52, 2.15, 2.44);
  /* 잔의 π */
  const pi = MV.panel(MV.canvasTex(256, 256, c => { c.fillStyle = '#ff6f59'; c.font = '900 230px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('π', 128, 128); }), 1.35, 1.35, { x: 2.67, y: 9.08, z: -1.13, ry: -.2, rx: -.12, clear: 1 });
  g.add(pi); mats.push(pi.material);
  /* 김 */
  const puff = []; const pm = new T.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: .8 });
  for (let i = 0; i < 4; i++) { const p = new T.Mesh(ball(.4, 12, 9), pm.clone()); g.add(p); puff.push(p); }
  Object.assign(g.userData, { puff, mats, tick: [], h: 7.6, steam: () => [2.9, 10.2, -2.3], hooks: EAVES, solids: [{ x0: -6.7, x1: 6.7, z0: -7.1, z1: 2.2 }, ...YARD],
    spot: { label: '벽화 보기', say: ['카페 뒤 벽화', '원의 넓이, 피타고라스 정리, 그리고 커피 한 잔. 수학은 맛있다! 카페 뒤까지 찾아온 사람만 볼 수 있는 그림이에요.'] } });
  return g;
};
/* ==================== 여러 카페가 함께 쓰는 조각 ==================== */
/* 문. frame 문틀, leaf 문짝, mat 발판 */
const door = (k, C, frame, leaf, mat, step = '#e2bd95') => {
  k.add(rbox(2.7, 3.35, .34, .12), frame, { y: 1.95, z: 2.2 }); k.add(rbox(2.2, 2.95, .3, .06), leaf, { y: 1.8, z: 2.27 }); [-.24, .24].forEach(x => k.add(caps(.045, .4), '#ffc145', { x, y: 1.6, z: 2.5 }));
  k.add(rbox(2.9, .22, 1.2, .08), step, { y: .24, z: 2.85 }); k.add(rbox(1.9, .04, .9, .02), mat, { y: .37, z: 2.9 });
  C.pane(new T.PlaneGeometry(.78, 1.7), -.52, 2.15, 2.44); C.pane(new T.PlaneGeometry(.78, 1.7), .52, 2.15, 2.44);
};
const awn = (k, x, y, w, n, a, b, z = 2.3) => k.at(x, y, z, 0, 1, k => { for (let i = 0; i < n; i++) { const c = i % 2 ? b : a, px = (i + .5) / n * w - w / 2; k.add(rbox(w / n, .09, 1.45, .03, 1), c, { x: px, y: -.3, z: .6, rx: .5 }); k.add(cyl(w / n / 2, w / n / 2, .07, 14), c, { x: px, y: -.68, z: 1.24, rx: PI / 2 }); } });
/* 둥근 벽을 따라 두르는 차양. a0~a1은 정면이 0인 각도(도) */
const arcAwn = (k, x, y, z, R, a0, a1, n, a, b, sz = 1) => { for (let i = 0; i < n; i++) { const t = (a0 + (i + .5) / n * (a1 - a0)) * PI / 180, w = (a1 - a0) / n * PI / 180 * (R + .9), c = i % 2 ? b : a; k.at(x + Math.sin(t) * R, y, z + Math.cos(t) * R * sz, t, 1, k => { k.add(rbox(w, .09, 1.2, .03), c, { y: -.26, z: .48, rx: .5 }); k.add(cyl(w / 2, w / 2, .07, 14), c, { y: -.58, z: 1.02, rx: PI / 2 }); }); } };
/* 네모 창과 꽃 상자 */
const win = (k, C, x, z, ry, w, frame, box, fl = ['#ff8fab', '#ffd34f', '#fff'], y = 2.45) => { k.at(x, y, z, ry, 1, k => { k.add(rbox(w + .4, 1.95, .24, .08), frame); k.add(rbox(w + .5, .2, .6, .06), box, { y: -1.05, z: .18 }); for (let i = 0; i < 6; i++) { const fx = (i + .5) / 6 * w - w / 2; k.add(ball(.17, 8, 6), '#4fa84d', { x: fx, y: -.88, z: .24, top: '#86cf62' }); k.add(ball(.075, 7, 5), fl[i % 3], { x: fx + .05, y: -.74, z: .33 }); } }); C.pane(new T.PlaneGeometry(w, 1.6), x + Math.sin(ry) * .14, y, z + Math.cos(ry) * .14, ry); };
/* 동그란 창, 여섯모 창. seg가 6이면 벌집 모양 */
const port = (k, C, x, y, z, ry, r, frame, seg = 30, deep = .5) => { k.at(x, y, z, ry, 1, k => { k.add(seg === 6 ? prism(r + .22, deep, 6) : cyl(r + .2, r + .2, deep, seg), frame, { z: -deep / 2, rx: PI / 2 }); }); const g = new T.CircleGeometry(r, seg, seg === 6 ? PI / 2 : 0); C.pane(g, x + Math.sin(ry) * .02, y, z + Math.cos(ry) * .02, ry); };
/* 커피잔. c 잔, liq 음료 */
const cup = (k, x, y, z, s, ry, c, liq = '#6b3f28', dish = c) => k.at(x, y, z, ry, s, k => { if (dish) k.add(cyl(1.9, 1.6, .22, 30), dish, { y: .12 }); k.add(cyl(1.32, .9, 1.7, 30), c, { y: 1.06 }); k.add(torus(1.3, .09, 8, 36), c, { y: 1.9, rx: PI / 2 }); k.add(cyl(1.22, 1.22, .1, 26), liq, { y: 1.83 }); k.add(torus(.48, .15, 10, 22), c, { x: 1.38, y: 1.12 }); });
/* 간판. 양쪽 끝의 작은 그림은 icon(g, x, y, r)이 그립니다 */
const sign = (k, C, y, z, w, h, o) => {
  if (o.post) [-w * .38, w * .38].forEach(x => k.add(cyl(.08, .08, o.post, 8), o.bg, { x, y: y - h / 2 - o.post / 2 + .1, z: z - .1 }));
  k.add(rbox(w + .4, h + .2, .28, .16), o.bg, { y, z }); k.add(rbox(w + .64, h + .42, .16, .16), o.rim, { y, z: z - .07 });
  C.panel(MV.canvasTex(1024, Math.round(1024 * h / w), (c, W, H) => { c.fillStyle = o.bg; c.fillRect(0, 0, W, H); c.fillStyle = o.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${Math.min(150, H * .63)}px ${MV.TITLE}`; c.fillText('수학 카페', W / 2, H / 2 + 8); c.lineCap = c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = o.dot; [100, W - 100].forEach(x => o.icon(c, x, H / 2, Math.min(56, H * .26))); }), w, h, { y, z: z + .15 });
};
const mark = {
  flower: (c, x, y, r) => { for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + Math.sin(i * PI * .4) * r * .62, y - Math.cos(i * PI * .4) * r * .62, r * .42, 0, 7); c.fill(); } c.save(); c.fillStyle = '#ffd34f'; c.beginPath(); c.arc(x, y, r * .36, 0, 7); c.fill(); c.restore(); },
  tri: (c, x, y, r) => { c.lineWidth = r * .24; c.beginPath(); c.moveTo(x - r * .7, y - r * .9); c.lineTo(x - r * .7, y + r * .75); c.lineTo(x + r * .95, y + r * .75); c.closePath(); c.stroke(); },
  snow: (c, x, y, r) => { c.lineWidth = r * .17; for (let i = 0; i < 6; i++) { c.save(); c.translate(x, y); c.rotate(i * PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); c.moveTo(-r * .28, -r * .88); c.lineTo(0, -r * .58); c.lineTo(r * .28, -r * .88); c.stroke(); c.restore(); } },
  inf: (c, x, y, r) => { c.lineWidth = r * .3; c.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60 * PI * 2, s = 1 + Math.sin(q) ** 2; c.lineTo(x + r * 1.15 * Math.cos(q) / s, y + r * 1.5 * Math.sin(q) * Math.cos(q) / s); } c.stroke(); },
  hex: (c, x, y, r) => { c.lineWidth = r * .24; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + r * .9 * Math.sin(i * PI / 3), y - r * .9 * Math.cos(i * PI / 3)); c.closePath(); c.stroke(); c.beginPath(); c.arc(x, y, r * .26, 0, 7); c.fill(); },
  pi: (c, x, y, r) => { c.font = `700 ${r * 2.1}px Georgia, serif`; c.fillText('π', x, y); },
  dice: (c, x, y, r) => { c.beginPath(); c.roundRect(x - r * .85, y - r * .85, r * 1.7, r * 1.7, r * .4); c.fill(); c.save(); c.fillStyle = '#e0484f'; [[-1, -1], [0, 0], [1, 1]].forEach(([a, b]) => { c.beginPath(); c.arc(x + a * r * .45, y + b * r * .45, r * .19, 0, 7); c.fill(); }); c.restore(); },
};
/* 뒤뜰: 커피 자루, 과일 상자, 화분과 이야기판 */
const yard = (k, C, D, o) => {
  k.at(0, 0, -6.8, PI, 1, k => {
    [[2.5, .34, .55, 0], [1.9, .32, .75, .5], [2.2, .86, .62, .2]].forEach(([x, y, z, ry]) => { k.add(rbox(.66, .56, .5, .2), '#c9a477', { x, y: y + .02, z, ry, top: '#e0c194' }); k.add(cyl(.07, .13, .14, 8), '#b58d5f', { x, y: y + .34, z }); });
    [[-4.6, .36], [-5.4, .36], [-5, 1.04]].forEach(([x, y]) => { k.add(rbox(.72, .62, .66, .04), '#b9825a', { x, y, z: .6 }); [-.2, .2].forEach(q => k.add(rbox(.76, .1, .7, .02), '#d3a077', { x, y: y + q, z: .6 })); }); [[-5.2, 1.44, '#ff7a4a'], [-4.9, 1.46, '#ffc145'], [-5, 1.44, '#7cc65a']].forEach(([x, y, c], i) => k.add(ball(.15, 10, 8), c, { x, y, z: .52 + i * .1 }));
    [-2.05, 2.05].forEach(x => k.add(cyl(.09, .11, 3, 9), wood, { x: x * .82 - .6, y: 1.5, z: .62 })); k.add(rbox(4.5, 2.5, .2, .14), o.ink, { x: -.6, y: 2.3, z: .72 });
  });
  C.panel(MV.canvasTex(1024, 560, (c, w, h) => {
    c.fillStyle = '#fff8e6'; c.fillRect(0, 0, w, h); c.save(); c.translate(205, h / 2); c.scale(44, 44); c.beginPath(); c.arc(0, 0, 3.9, 0, 7); c.fillStyle = '#ffffff'; c.fill(); c.lineCap = c.lineJoin = 'round'; D.look.icon(c); c.restore();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.ink; c.font = `84px ${MV.TITLE}`; c.fillText(o.title, 690, 150); c.fillStyle = '#4a4453'; c.font = `54px ${MV.TITLE}`; o.lines.forEach((t, i) => c.fillText(t, 690, 288 + i * 92));
  }), 4.26, 2.33, { x: .6, y: 2.3, z: -7.63, ry: PI });
};
const BOARD = { x0: -1.7, x1: 2.9, z0: -7.75, z1: -7.25 };
/* 지붕널: 용마루(x축)에서 앞뒤로 내려오는 널 */
const shingle = (k, y, an, L, w, rows, a, b, t = .26) => { for (let i = 0; i < rows; i++) { const d = (i + .5) / rows * L; k.add(rbox(w, t, L / rows + .16, .1), i % 2 ? a : b, { y: y - Math.sin(an) * d, z: Math.cos(an) * d, rx: an + .05 }); } };
const dome = (seg = 30, rows = 12) => geo(`dome${seg},${rows}`, () => new T.SphereGeometry(1, seg, rows, 0, PI * 2, 0, PI / 2));

const SHOPS = [
  null,
  /* ---------- 2. 피보나치 섬: 꽃 지붕. 아래 꽃잎 8장, 위 꽃잎 5장, 가운데는 찻잔 ---------- */
  { h: 7.6, steam: () => [0, 10.1, CZ], solids: [{ x0: -6.6, x1: 6.6, z0: -7, z1: 2.2 }], ink: '#b23f6e', title: '꽃잎은 몇 장?', lines: ['아래 8장, 위 5장', '1, 1, 2, 3, 5, 8, …'],
    say: ['꽃 지붕 카페', '지붕의 꽃잎을 세어 보세요. 아래에 8장, 위에 5장! 5와 8은 나란히 나오는 피보나치 수이고, 둘을 더하면 다음 수인 13이 돼요.'],
    make: (k, C) => {
      k.add(rbox(13.8, .36, 10, .12), '#e3b98f', { y: .16, z: CZ }); k.add(rbox(12.7, 5.8, 8.9, 1, 3), '#fff0e4', { y: 1.95, z: CZ, top: '#ffe0e6' }); k.add(rbox(12.95, 1.1, 9.15, .5, 3), '#8fcf9a', { y: .8, z: CZ, top: '#a9dfae' });
      const petal = (a, tx, tz, y0, y1, w, c, t) => { const x = Math.sin(a) * tx, z = Math.cos(a) * tz, L = Math.hypot(x, z), an = Math.atan2(y0 - y1, L); k.at(x * .54, (y0 + y1) / 2, CZ + z * .54, Math.atan2(x, z), 1, k => { k.add(ball(1, 20, 10), c, { sx: w, sy: .34, sz: L * .53, rx: an, top: t }); k.add(ball(1, 14, 7), t, { y: .16, sx: w * .28, sy: .24, sz: L * .42, rx: an }); }); };
      k.add(dome(), '#f58bb0', { y: 4.6, z: CZ, sx: 5.6, sy: 1.9, sz: 3.9 });
      const tips = [[0, 5.7, 2.75], [6.6, 4.9, 2.2], [7.1, 0, 2.5], [6.6, -4.9, 2.2], [0, -5.4, 2.75], [-6.6, -4.9, 2.2], [-7.1, 0, 2.5], [-6.6, 4.9, 2.2]]; tips.forEach(([x, z, w], i) => { const L = Math.hypot(x, z); petal(Math.atan2(x, z), L, L, 6.7, 4.75, w, i % 2 ? '#ff9ab4' : '#ff86a6', i % 2 ? '#ffc1d1' : '#ffb0c4'); });
      for (let i = 0; i < 5; i++) petal(i / 5 * PI * 2, 4.2, 3.4, 7.75, 6.7, 1.55, '#ffd3de', '#fff0f4');
      cup(k, 0, 7.45, CZ, .92, -.5, '#ffd34f', '#7a4a30', '#ffe38a');
      door(k, C, cream, '#e76f9a', '#ffd34f'); awn(k, 0, 4.15, 3.1, 7, '#ffffff', '#8fcf9a'); [-4.1, 4.1].forEach(x => awn(k, x, 4.15, 3.5, 7, '#ffffff', '#8fcf9a'));
      win(k, C, -4.1, 2.2, 0, 2.6, cream, '#c98f5f'); win(k, C, 4.1, 2.2, 0, 2.6, cream, '#c98f5f'); win(k, C, -6.35, CZ, -PI / 2, 3, cream, '#c98f5f'); win(k, C, 6.35, CZ, PI / 2, 3, cream, '#c98f5f'); [-4.4, 4.6].forEach(x => port(k, C, x, 2.9, -6.98, PI, .8, cream)); for (let i = 0; i < 13; i++) { const x = -5.6 + i * .93, y = 1.6 + (i * 7 % 5) * .55; k.at(x, y, -6.76, PI, .5 + (i % 3) * .12, k => { k.add(ball(1, 8, 6), '#6fb968', { x: .3, y: -.28, sx: .34, sy: .16, sz: .08, rz: .5 }); for (let j = 0; j < 5; j++) k.add(ball(1, 9, 6), ['#ff9ab4', '#ffd34f', '#ffffff'][i % 3], { x: Math.sin(j * PI * .4) * .26, y: Math.cos(j * PI * .4) * .26, sx: .2, sy: .2, sz: .07 }); k.add(ball(.13, 9, 7), i % 3 === 1 ? '#ff8a5c' : '#ffc145', { z: .06 }); }); }
      sign(k, C, 5.95, 3.1, 5.4, 1.26, { bg: '#c94f7c', rim: '#ffe3ec', ink: '#fff', dot: '#ffd0de', icon: mark.flower, post: 1.1 });
    } },
  /* ---------- 3. 피타고라스 섬: 세모 지붕 오두막. 지붕의 반쪽이 3 : 4 : 5 직각삼각형 ---------- */
  { h: 8.6, steam: () => [3.7, 10.6, -4.4], solids: [{ x0: -6.8, x1: 6.8, z0: -7.1, z1: 2.2 }], ink: '#a8481c', title: '세모 지붕의 비밀', lines: ['밑변 3, 높이 4, 빗변 5', '3×3 + 4×4 = 5×5'],
    say: ['세모 지붕 카페', '지붕을 한가운데에서 반으로 나누면 직각삼각형이 돼요. 세 변의 길이의 비는 3 : 4 : 5! 제곱해서 더하면 9 + 16 = 25로 딱 맞아요.'],
    hooks: [[-6.35, 1.2, 3.3], [-5, 3, 3.3], [-3.65, 4.8, 3.3], [-2.3, 6.6, 3.3], [0, 9.55, 3.3], [2.3, 6.6, 3.3], [3.65, 4.8, 3.3], [5, 3, 3.3], [6.35, 1.2, 3.3]],
    make: (k, C) => {
      const W = 6.9, H = 9.2, an = Math.atan2(H, W), wall = geo('aframe', () => { const s = new T.Shape([new T.Vector2(-W + .3, 0), new T.Vector2(W - .3, 0), new T.Vector2(0, H - .4)]), g = new T.ExtrudeGeometry(s, { depth: 8.8, bevelEnabled: false }); return g; });
      k.add(rbox(13.8, .36, 10, .12), '#b98256', { y: .16, z: CZ }); k.add(wall, '#ffdca0', { y: .3, z: -6.65 });
      for (let i = 0; i < 12; i++) { const y = i * .7, w = (W - .3) * 2 * (1 - (y + .66) / (H - .4)); if (w > .5) k.add(rbox(w, .6, .12, .04), i % 2 ? '#e8b873' : '#f0c684', { y: .3 + y + .35, z: 2.16 }); if (w > .5) k.add(rbox(w, .6, .12, .04), i % 2 ? '#e8b873' : '#f0c684', { y: .3 + y + .35, z: -6.66 }); }
      [1, -1].forEach(s => k.at(0, 9.62, CZ - .1, s * PI / 2, 1, k => shingle(k, 0, an, 11.4, 10.7, 12, '#d9642c', '#c4532a', .3)));
      k.add(caps(.24, 10.4), '#8a3d1e', { y: 9.72, z: CZ - .1, rx: PI / 2 });
      [3.12, -7.5].forEach(z => [1, -1].forEach(s => k.add(rbox(.36, 11.6, .3, .1), cream, { x: s * 3.5, y: 5, z, rz: s * (PI / 2 - an) })));
      k.add(ball(.36, 16, 12), yel, { y: 9.75, z: 3.1 });
      /* 정사각형 벽돌 굴뚝과 찻잔 */
      for (let y = 0; y < 5; y++) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) k.add(rbox(.84, .84, .84, .06), (y + a + b) % 2 ? '#3aa59d' : '#2c918b', { x: 3.28 + a * .84, y: 4.6 + y * .84, z: -4.82 + b * .84 });
      k.add(rbox(2, .24, 2, .06), cream, { x: 3.7, y: 8.48, z: -4.4 }); cup(k, 3.7, 8.55, -4.4, .72, -.4, '#ffffff', '#6b3f28', '#ffc145');
      /* 다락 창 */
      [1, -1].forEach(s => { k.at(s * 3.5, 2.75, CZ, s * PI / 2, 1, k => { k.add(rbox(2.2, 1.9, 2.4, .06), '#f0c684', { z: .5 }); [1, -1].forEach(q => k.add(rbox(1.75, .2, 2.75, .06), '#c4532a', { x: q * .66, y: 1.5, z: .55, rz: -q * .82 })); k.add(prism(.98, 2.36, 3), '#f0c684', { y: 1.2, z: .5, rx: PI / 2, ry: PI, sx: 1.25 }); k.add(rbox(1.7, 1.5, .16, .06), cream, { y: .02, z: 1.72 }); }); C.pane(new T.PlaneGeometry(1.34, 1.14), s * 5.31, 2.77, CZ, s * PI / 2); });
      /* 피타고라스 정리를 그린 색유리 */
      k.add(cyl(1.42, 1.42, .2, 36), cream, { y: 6.95, z: 2.22, rx: PI / 2 });
      C.panel(MV.canvasTex(320, 320, (c, w) => { c.fillStyle = '#fff1c9'; c.fillRect(0, 0, w, w); const u = 24, x = 118, y = 176; c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = '#7c4b33'; [['#3aa59d', [[x, y], [x + 4 * u, y], [x + 4 * u, y + 4 * u], [x, y + 4 * u]]], ['#ffc145', [[x, y], [x, y - 3 * u], [x - 3 * u, y - 3 * u], [x - 3 * u, y]]], ['#ff6f59', [[x, y - 3 * u], [x + 4 * u, y], [x + 7 * u, y - 4 * u], [x + 3 * u, y - 7 * u]]], ['#fff', [[x, y - 3 * u], [x, y], [x + 4 * u, y]]]].forEach(([f, p]) => { c.fillStyle = f; c.beginPath(); p.forEach(q => c.lineTo(...q)); c.closePath(); c.fill(); c.stroke(); }); }), 0, 0, { y: 6.95, z: 2.34, geo: new T.CircleGeometry(1.22, 34) });
      door(k, C, cream, '#a8481c', '#3aa59d'); awn(k, 0, 4.05, 2.9, 7, '#ffc145', cream); [-1, 1].forEach(s => { win(k, C, s * 3.3, 2.24, 0, 2, cream, '#8a4a2a', ['#ffb347', '#ff7a4a', '#ffe08a'], 2.1); win(k, C, s * 3.4, -6.75, PI, 1.8, cream, '#8a4a2a', ['#ffb347', '#ff7a4a', '#ffe08a'], 2.1); }); port(k, C, 0, 6.6, -6.95, PI, .95, cream);
      sign(k, C, 4.85, 2.85, 4.7, 1.14, { bg: '#7c4b33', rim: '#ffc145', ink: '#fff6df', dot: '#ffb35c', icon: mark.tri });
    } },
  /* ---------- 4. 프랙탈 섬: 이글루 위에 반만 한 이글루, 그 위에 또 반만 한 것 ---------- */
  { h: 7.4, steam: () => [0, 9.3, CZ], solids: [{ x: 0, z: CZ, r: 4.45 }, { x: 4.75, z: -1.9, r: 2.15 }, { x: -4.75, z: -1.9, r: 2.15 }, { x0: -2.1, x1: 2.1, z0: -.5, z1: 2.2 }], ink: '#2f7fa8', title: '반만 한 이글루', lines: ['1 → ½ → ¼ → …', '작아져도 똑같은 모양!'],
    say: ['이글루 카페', '이글루 위에 반만 한 이글루, 그 위에 또 반만 한 이글루가 있어요. 지름이 반이 되면 부피는 2분의 1을 세 번 곱한 8분의 1이 된답니다.'],
    hooks: [[-6.7, 1.9, -.2], [-4.75, 2.9, .5], [-2.35, 4.35, 2.3], [0, 4.5, 2.6], [2.35, 4.35, 2.3], [4.75, 2.9, .5], [6.7, 1.9, -.2]],
    make: (k, C) => {
      k.add(cyl(6.9, 7.1, .32, 44), '#cfe0ee', { y: .14, z: CZ, sz: .74, top: '#eef6fc' });
      const iglu = (x, y, z, R, h, rows) => { k.add(dome(34, 14), '#dcebf7', { x, y, z, sx: R, sy: h, sz: R, top: '#ffffff' }); const da = PI / 2 / rows; for (let i = 0; i < rows; i++) { const a = i * da, m = a + da / 2, w = .02 + R * .008; if (i) k.add(torus(1, w / R / Math.cos(a), 5, 44), '#a9c9df', { x, y: y + h * Math.sin(a), z, rx: PI / 2, sx: R * Math.cos(a), sy: R * Math.cos(a), sz: R * Math.cos(a) }); if (i === rows - 1) break; const n = Math.max(6, Math.round(18 * Math.cos(m))); for (let j = 0; j < n; j++) k.at(x, y, z, (j + (i % 2) / 2) / n * PI * 2, 1, k => k.add(rbox(w * 2, da * (R + h) / 2, w * 2, .01), '#a9c9df', { y: h * Math.sin(m), z: R * Math.cos(m), rx: -Math.atan2(R * Math.sin(m), h * Math.cos(m)) })); } };
      iglu(0, .2, CZ, 4.45, 5, 5); iglu(0, 4.48, CZ, 2.25, 2.5, 4); [-4.75, 4.75].forEach(x => { iglu(x, .2, -1.9, 2.15, 2.4, 4); iglu(x, 2.25, -1.9, 1.08, 1.2, 3); iglu(x, 3.27, -1.9, .54, .6, 2); port(k, C, x, 1.35, .22, 0, .72, '#8fc3de', 30, .7); });
      cup(k, 0, 6.72, CZ, .74, -.5, '#7cc6e6', '#fff6e8', '#ffffff'); port(k, C, 0, 5.45, -.02, 0, .55, '#8fc3de', 26, .6);
      /* 얼음 벽돌로 두른 문 */
      k.add(cyl(2.12, 2.12, 2.7, 34), '#e3f0f9', { y: 2, z: .8, rx: PI / 2 }); k.add(rbox(4.24, 2.1, 2.7, .06), '#e3f0f9', { y: 1.05, z: .8 });
      for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * PI; k.add(rbox(.72, .5, .5, .1), i % 2 ? '#ffffff' : '#a9d8ee', { x: Math.cos(a) * 2.06, y: 2 + Math.sin(a) * 2.06, z: 2.02, rz: a + PI / 2 }); } [-1, 1].forEach(s => [0, 1, 2].forEach(i => k.add(rbox(.5, .62, .5, .1), i % 2 ? '#a9d8ee' : '#ffffff', { x: s * 2.06, y: .55 + i * .62, z: 2.02 })));
      door(k, C, '#ffffff', '#3f9ac4', '#ff8a7a', '#bcdcee');
      /* 고드름과 펭귄 손님 */
      for (let i = 0; i < 9; i++) k.add(cone(.09, .3 + (i * 5 % 4) * .1, 7), '#bfe4f5', { x: (i - 4) * .6, y: 4.15 - (i * 5 % 4) * .05, z: 2.34, rx: PI });
      k.at(2.95, .3, 1.75, .35, .62, k => { k.add(ball(1, 18, 13), '#3d4a63', { y: .8, sx: .62, sy: .82, sz: .56 }); k.add(ball(1, 16, 12), '#fffdf6', { y: .72, z: .16, sx: .48, sy: .66, sz: .46 }); [-.17, .17].forEach(x => k.add(ball(.07, 9, 7), ink, { x, y: 1.22, z: .47 })); k.add(cone(.1, .26, 10), '#ffb03a', { y: 1.06, z: .62, rx: PI / 2 }); [-1, 1].forEach(s => { k.add(ball(1, 10, 8), '#3d4a63', { x: s * .62, y: .8, sx: .13, sy: .46, sz: .26, rz: s * .35 }); k.add(ball(1, 9, 6), '#ffb03a', { x: s * .24, y: .05, z: .26, sx: .2, sy: .08, sz: .28 }); }); k.add(torus(.47, .11, 8, 24), coral, { y: .98, rx: PI / 2 }); });
      sign(k, C, 5.0, 2.1, 4.7, 1.1, { bg: '#2f7fa8', rim: '#ffffff', ink: '#ffffff', dot: '#bfe9ff', icon: mark.snow });
    } },
  /* ---------- 5. 무한대 섬: 동그란 건물 둘을 이은 모양. 지붕 위의 ∞ 길을 커피잔이 끝없이 돕니다 ---------- */
  { h: 7.4, steam: (t, i) => { const p = lap(t * .045 + (i % 3) / 3); return [p[0], p[1] + 1.25, p[2]]; }, solids: [{ x: -3.15, z: -1.75, r: 3.6 }, { x: 3.15, z: -1.75, r: 3.6 }, { x0: -2.1, x1: 2.1, z0: -4.6, z1: 2.2 }], ink: '#6a4fb0', title: '끝이 없는 길', lines: ['커피잔이 ∞ 모양 길을', '돌고 또 돌아요'],
    say: ['무한대 카페', '지붕 위의 길은 하늘에서 보면 ∞ 모양이에요. 커피잔이 출발한 곳으로 돌아와도 멈추지 않고 끝없이 돌아요. 건물도 동그라미 두 개를 이어 붙인 모양이랍니다.'],
    hooks: [-80, -35, 12].map(a => [-3.15 + Math.sin(a * PI / 180) * 4.5, 4.35, -1.75 + Math.cos(a * PI / 180) * 4.5]).concat([-12, 35, 80].map(a => [3.15 + Math.sin(a * PI / 180) * 4.5, 4.35, -1.75 + Math.cos(a * PI / 180) * 4.5])),
    make: (k, C) => {
      const z0 = -1.75; k.add(rbox(4.6, .36, 8.4, .12), '#cbb7e8', { y: .16, z: -1.2 }); [-3.15, 3.15].forEach(x => k.add(cyl(3.9, 3.95, .36, 44), '#cbb7e8', { x, y: .15, z: z0 }));
      k.add(rbox(4.2, 4.5, 6.9, .1), '#e6d9fb', { y: 2.4, z: -1.3 }); k.add(rbox(4.6, .5, 7.1, .16), '#7a5fc0', { y: 4.75, z: -1.3 });
      [-3.15, 3.15].forEach((x, i) => {
        k.add(cyl(3.55, 3.55, 4.7, 48), '#f3ecff', { x, y: 2.5, z: z0, top: '#fffaff' }); k.add(cyl(3.64, 3.64, 1.15, 48), '#8f6ad1', { x, y: .85, z: z0, top: '#a585e0' }); k.add(cyl(3.68, 3.68, .16, 48), cream, { x, y: 1.46, z: z0 });
        k.add(dome(44, 12), '#8f6ad1', { x, y: 4.8, z: z0, sx: 3.95, sy: 1.55, sz: 3.95, top: '#bfa6f2' }); k.add(torus(3.93, .13, 8, 52), '#ffd34f', { x, y: 4.82, z: z0, rx: PI / 2 });
        for (let j = 0; j < 14; j++) { const a = j * 2.39996, q = .3 + .52 * (j / 14), r = 3.95 * q; MV.shapes.star(k, .2, .07, '#ffe9a0', { x: x + Math.cos(a) * r, y: 4.87 + 1.55 * Math.sqrt(1 - q * q), z: z0 + Math.sin(a) * r, rx: -PI / 2 + Math.sin(a) * q * .5, ry: -Math.cos(a) * q * -.5 }); }
        port(k, C, x + (i ? .35 : -.35), 2.55, z0 + 3.62, 0, .95, '#ffd34f', 32, .4); arcAwn(k, x, 4.2, z0, 3.55, i ? -18 : -42, i ? 42 : 18, 7, '#ffffff', '#b79cf0'); port(k, C, x + (i ? 3.62 : -3.62), 2.55, z0, i ? PI / 2 : -PI / 2, .95, '#ffd34f', 32, .4);
        [[-2.2, 0], [2.2, 0], [0, -1.5], [0, 1.5]].forEach(([a, b]) => { const px = x + a * .8; k.add(cyl(.07, .09, 1.5, 8), '#ffd34f', { x: px, y: 6.55, z: z0 + (b ? Math.sign(b) * near(px) : 0) * .97 }); });
      });
      /* ∞ 길: 두 줄의 레일과 침목 */
      [.94, 1.06].forEach(s => k.add(geo('lap' + s, () => tube(t => { const p = lap(t), q = lap(t + .001), dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz) || 1, o = (s - 1) * 6; return [p[0] - dz / l * o, p[1], p[2] + dx / l * o]; }, .075, 150)), '#ffd34f'));
      for (let i = 0; i < 44; i++) { const p = lap(i / 44), q = lap(i / 44 + .002); k.add(rbox(.13, .06, 1.0, .02), '#7a5fc0', { x: p[0], y: p[1] - .07, z: p[2], ry: Math.atan2(-(q[2] - p[2]), q[0] - p[0]) }); }
      const cups = ['#ff8a7a', '#ffffff', '#6fd3c4'].map((c, i) => { const q = new Kit(); cup(q, 0, 0, 0, .52, 0, c, '#6b3f28', '#ffe08a'); return C.add(q.mesh(MV.paint().clone())); });
      C.tick.push(t => cups.forEach((m, i) => { const u = t * .045 + i / 3, p = lap(u), q = lap(u + .002); m.position.set(...p); m.rotation.y = Math.atan2(-(q[2] - p[2]), q[0] - p[0]); }));
      door(k, C, cream, '#6a4fb0', '#ffd34f', '#d9c8f0'); awn(k, 0, 4.2, 3, 7, '#ffffff', '#8f6ad1');
      sign(k, C, 5.45, 2.35, 4.9, 1.16, { bg: '#5b4399', rim: '#ffd34f', ink: '#fff6df', dot: '#ffd34f', icon: mark.inf, post: .5 });
    } },
  /* ---------- 6. 벌집 섬: 꿀이 흐르는 벌집. 문과 창문이 모두 정육각형 ---------- */
  { h: 7.4, steam: () => [0, 10.4, CZ], solids: [{ x: -1.95, z: CZ, r: 4.5 }, { x: 1.95, z: CZ, r: 4.5 }, { x0: -2, x1: 2, z0: 0, z1: 2.2 }], ink: '#a5691b', title: '왜 육각형일까?', lines: ['둘레가 같으면 정삼각형,', '정사각형보다 넓어요'],
    say: ['벌집 카페', '문도 창문도 모두 정육각형이에요. 한 가지만으로 빈틈없이 이어 붙일 수 있는 정다각형은 정삼각형, 정사각형, 정육각형뿐! 그 가운데 둘레가 같을 때 가장 넓은 것이 정육각형이랍니다.'],
    hooks: [-88, -56, -28, 0, 28, 56, 88].map(a => [Math.sin(a * PI / 180) * 6.9, a ? 3.95 : 4.55, CZ + Math.cos(a * PI / 180) * 5.1]),
    make: (k, C) => {
      const F = [1, 1.03, 1.02, .97, .87, .72, .51, .27], at = (a, y) => { const q = Math.min(7, Math.max(0, (y - .55) / .95)), i = Math.min(6, Math.floor(q)), f = F[i] + (F[i + 1] - F[i]) * (q - i); return [Math.sin(a) * 6.3 * f, CZ + Math.cos(a) * 4.45 * f, Math.atan2(Math.sin(a) / 6.3, Math.cos(a) / 4.45)]; };
      k.add(cyl(6.9, 7.1, .32, 44), '#a5713f', { y: .14, z: CZ, sz: .74, top: '#c08a52' });
      F.forEach((f, i) => k.add(ball(1, 40, 10), i % 2 ? '#f7bb3c' : '#ffcb52', { y: .55 + i * .95, z: CZ, sx: 6.3 * f + .15, sy: .72, sz: 4.45 * f + .12, top: i % 2 ? '#ffce5f' : '#ffdf83' }));
      /* 흘러내리는 꿀 */
      k.add(dome(34, 9), '#ef9a1c', { y: 6.35, z: CZ, sx: 3.75, sy: 1.75, sz: 2.72, top: '#ffbe45' }); for (let i = 0; i < 13; i++) { const a = i / 13 * PI * 2 + .24, L = .45 + (i * 5 % 4) * .28, p = (q, y) => [Math.sin(a) * q, y, CZ + Math.cos(a) * q * .74], A = p(3.35, 6.62), B = p(3.45 + L * .62, 6.62 - L); rod(k, A, B, .34, '#ef9a1c'); [[A, .34], [B, .42]].forEach(([q, r]) => k.add(ball(r, 14, 10), '#ef9a1c', { x: q[0], y: q[1], z: q[2] })); }
      cup(k, 0, 7.75, CZ, .95, -.4, '#fffaf0', '#f3a628', '#e07f4a'); k.at(-.35, 9.7, CZ, 0, 1, k => { k.add(cyl(.07, .07, 2.6, 8), wood, { x: -.45, y: .6, rz: .5 }); });
      /* 육각형 문과 창문, 벌집 칸 */
      k.add(prism(2.45, 1.7, 6), '#a5691b', { y: 1.95, z: 1.25, rx: PI / 2 }); k.add(prism(2.1, 1.72, 6), '#ffe19a', { y: 1.95, z: 1.27, rx: PI / 2 }); door(k, C, '#a5691b', '#e8941c', '#ffd34f', '#c08a52');
      [-42, 42, -92, 92].forEach(a => { const [x, z, ry] = at(a * PI / 180, 2.5); port(k, C, x * 1.05, 2.5, CZ + (z - CZ) * 1.05, ry, 1.05, '#a5691b', 6, .55); });
      [[-68, 4.25], [68, 4.25], [130, 3.4], [-130, 3.4], [146, 4.5], [-146, 4.5], [118, 4.5], [-118, 4.5]].forEach(([a, y], i) => { const [x, z, ry] = at(a * PI / 180, y); k.at(x, y, z, ry, 1, k => { k.add(prism(.5, .5, 6), '#c9801f', { rx: PI / 2 - .25 }); k.add(prism(.36, .54, 6), i % 3 ? '#ffe9a8' : '#e8941c', { rx: PI / 2 - .25 }); }); });
      [0, 1, 2, 3].forEach(i => { const b = C.add(MV.isleKit.bee(), 0); C.tick.push(t => { const a = t * (.42 + i * .06) + i * 1.7, r = 1 + .07 * Math.sin(t + i * 2); b.position.set(Math.cos(a) * 7.2 * r, 6.6 + i * .6 + Math.sin(t * 1.5 + i * 2) * .35, CZ + Math.sin(a) * 5.6 * r); b.rotation.set(0, -a - PI / 2, Math.sin(t * 9 + i) * .12); b.scale.setScalar(1.7); }); });
      sign(k, C, 5.35, 2.25, 4.9, 1.16, { bg: '#8a4f1c', rim: '#ffc83d', ink: '#fff3cf', dot: '#ffc83d', icon: mark.hex, post: 1 });
    } },
  /* ---------- 7. 파이 섬: 건물 전체가 커다란 커피잔. 띠에는 π의 숫자 ---------- */
  { h: 7, steam: (t, i) => [[-1.6, 6.4, -3], [1.3, 6.4, -3.6], [-.2, 6.4, -1.6], [2, 6.4, -1.5]][i], solids: [{ x: 0, z: CZ, r: 4.45 }, { x0: 4, x1: 6.7, z0: -2.85, z1: -1.75 }, { x: -5.6, z: -1.1, r: 1.2 }, { x0: -1.6, x1: 1.6, z0: 1, z1: 2.2 }], ink: '#14706a', title: '둘레 = 지름 × π', lines: ['띠에 적힌 수를 읽어 봐요', '3.14159265358979…'],
    say: ['커피잔 카페', '건물 전체가 커다란 커피잔이에요! 잔을 빙 두른 띠에는 π의 숫자가 적혀 있어요. 잔의 지름이 약 9m이니까 둘레는 9 × 3.14, 약 28m랍니다.'],
    hooks: [-86, -58, -30, 0, 30, 58, 86].map(a => [Math.sin(a * PI / 180) * 4.95, 4.15, CZ + Math.cos(a * PI / 180) * 5.35]),
    make: (k, C) => {
      k.add(cyl(6.95, 5.9, .42, 52), '#dff3ee', { y: .12, z: CZ, sz: .72, top: '#ffffff' }); k.add(torus(6.75, .1, 6, 60), '#3fb5a8', { y: .34, z: CZ, rx: PI / 2, sy: .72 });
      k.add(cyl(4.5, 3.75, 5.85, 56), '#f4fbf8', { y: 3.12, z: CZ, top: '#ffffff' }); k.add(cyl(3.98, 3.82, 1, 56), '#3fb5a8', { y: 1.1, z: CZ, top: '#5cc9bb' }); k.add(torus(4.4, .2, 10, 60), '#ffffff', { y: 6.12, z: CZ, rx: PI / 2 });
      k.add(torus(1.45, .4, 14, 34), '#f4fbf8', { x: 4.72, y: 3.3, z: CZ, sy: 1.12 });
      C.panel(MV.canvasTex(512, 512, (c, w) => { c.fillStyle = '#8a5533'; c.fillRect(0, 0, w, w); c.fillStyle = '#b97a4c'; c.beginPath(); c.arc(256, 256, 236, 0, 7); c.fill(); c.fillStyle = '#a5673d'; c.beginPath(); c.arc(256, 256, 214, 0, 7); c.fill(); c.fillStyle = '#fff3dd'; c.beginPath(); c.ellipse(256, 262, 172, 160, 0, 0, 7); c.fill(); c.fillStyle = '#a5673d'; c.font = '900 270px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('π', 256, 250); }), 0, 0, { y: 6.08, z: CZ, rx: -PI / 2, geo: new T.CircleGeometry(4.32, 48) });
      /* π의 숫자가 적힌 띠 */
      C.panel(MV.canvasTex(2048, 72, (c, w, h) => { c.fillStyle = '#1c958d'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6d8'; c.font = `52px ${MV.TITLE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; [...'3.14159265358979323846264338327950288419716939937510582'].forEach((d, i, a) => c.fillText(d, (i + .5) / a.length * w, h / 2 + 3)); }), 0, 0, { y: 5.35, z: CZ, ry: PI + .55, geo: new T.CylinderGeometry(4.48, 4.38, .82, 56, 1, true) });
      /* 마카롱 탑과 딸기 */
      ['#ff9ab4', '#ffd977', '#8fd9c9'].forEach((c, i) => { const y = .34 + i * .92, r = 1.12 - i * .1; k.add(cyl(r * .94, r, .34, 30), c, { x: -5.6, y: y + .17, z: -1.1 }); k.add(cyl(r * .93, r * .93, .2, 28), '#fff6e6', { x: -5.6, y: y + .43, z: -1.1 }); k.add(ball(1, 26, 10), c, { x: -5.6, y: y + .56, z: -1.1, sx: r, sy: .34, sz: r }); }); k.add(ball(1, 14, 11), '#f0525f', { x: -5.6, y: 3.42, z: -1.1, sx: .34, sy: .42, sz: .34, top: '#ff7f86' }); for (let i = 0; i < 5; i++) k.add(ball(1, 7, 5), '#5cb04f', { x: -5.6 + Math.cos(i * 1.257) * .16, y: 3.78, z: -1.1 + Math.sin(i * 1.257) * .16, sx: .17, sy: .04, sz: .08, ry: -i * 1.257 });
      k.add(rbox(3.3, 3.75, 1.6, .16), '#ffffff', { y: 2.1, z: 1.28 }); door(k, C, '#3fb5a8', '#14706a', coral, '#bfe6de'); awn(k, 0, 4.2, 3.3, 7, '#ffffff', coral);
      [-47, 47, -104].forEach(a => { const t = a * PI / 180, R = 4.2; port(k, C, Math.sin(t) * R, 2.75, CZ + Math.cos(t) * R, t, .95, '#3fb5a8', 32, .5); }); arcAwn(k, 0, 4.3, CZ, 4.15, -66, -28, 5, coral, '#ffffff'); arcAwn(k, 0, 4.3, CZ, 4.15, 28, 66, 5, coral, '#ffffff');
      sign(k, C, 5.35, 2.75, 5, 1.18, { bg: '#14706a', rim: '#ffd34f', ink: '#fff6df', dot: '#ffd34f', icon: mark.pi, post: 1 });
    } },
  /* ---------- 8. 확률 섬: 커다란 뽑기 기계. 유리 안의 공은 60개, 빨간 공은 12개 ---------- */
  { h: 8.6, steam: () => [0, 11.6, CZ], solids: [{ x0: -6.6, x1: 6.6, z0: -7, z1: 2.2 }], ink: '#b8323c', title: '빨간 공이 나올 확률', lines: ['공 60개 가운데 12개', '12/60 = 1/5'],
    say: ['뽑기 기계 카페', '유리 안에 공이 60개 있고, 그중 빨간 공이 12개예요. 하나를 뽑을 때 빨간 공이 나올 확률은 60분의 12, 그러니까 5분의 1이에요!'],
    make: (k, C) => {
      k.add(rbox(13.8, .36, 10, .12), '#d9c2a4', { y: .16, z: CZ }); k.add(rbox(12.8, 5.6, 9, .7, 3), '#f0525f', { y: 2.05, z: CZ, top: '#ff6e78' }); k.add(rbox(13, 1, 9.2, .3, 2), '#c23a46', { y: .78, z: CZ }); k.add(rbox(13.1, .16, 9.3, .06), cream, { y: 1.34, z: CZ }); k.add(rbox(13.2, .5, 9.4, .22, 2), cream, { y: 4.72, z: CZ });
      /* 유리 공 */
      const R = 2.5, cy = 7.2, b = .4, col = ['#f0525f', '#ffd34f', '#4fb7e0', '#7cc65a', '#b795ef'], r = MV.seeded(4), P = [];
      k.add(cyl(2.1, 2.9, .6, 40), '#c23a46', { y: 5.15, z: CZ }); k.add(torus(2.05, .15, 10, 44), '#ffd34f', { y: 5.45, z: CZ, rx: PI / 2 });
      for (let L = 0; P.length < 60; L++) { const y = -R + b + .2 + L * .66, q = Math.sqrt(Math.max(0, (R - b - .06) ** 2 - y * y)), l = []; for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const x = (i + j / 2 + (L % 2) * .5) * .815, z = (j * .866 + (L % 2) * .29) * .815; if (Math.hypot(x, z) <= q) l.push([x, y, z]); } l.sort((A, B) => Math.hypot(A[0], A[2]) - Math.hypot(B[0], B[2])); l.forEach(p => P.length < 60 && P.push(p)); }
      const bag = P.map((_, i) => i % 5); for (let i = 59; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } P.forEach(([x, y, z], i) => { const c = col[bag[i]]; k.add(ball(b, 13, 10), c, { x, y: cy + y, z: CZ + z }); k.add(cyl(b * 1.012, b * 1.012, .07, 16), '#ffffff', { x, y: cy + y, z: CZ + z, rx: r() * 3, rz: r() * 3 }); });
      C.glass(new T.SphereGeometry(R, 40, 26), { y: cy, z: CZ }); k.add(cyl(1.2, 1.55, .42, 36), '#f0525f', { y: 9.6, z: CZ, top: '#ff7a84' }); k.add(torus(1.55, .12, 8, 40), '#ffd34f', { y: 9.4, z: CZ, rx: PI / 2 }); cup(k, 0, 9.75, CZ, .62, -.5, '#ffffff', '#6b3f28', '#ffd34f');
      /* 손잡이와 공 나오는 곳 */
      k.at(4.1, 0, 2.2, 0, 1, k => { k.add(rbox(3.3, 3.1, .24, .2), cream, { y: 2.9 }); k.add(cyl(.98, .98, .16, 34), '#c9ced6', { y: 3.3, z: .16, rx: PI / 2 }); k.add(cyl(.8, .8, .18, 30), '#eef1f5', { y: 3.3, z: .19, rx: PI / 2 }); k.add(rbox(1.5, .34, .36, .14), '#f0525f', { y: 3.3, z: .4, rz: .5 }); k.add(rbox(.5, .5, .1, .06), '#ffd34f', { x: 1.18, y: 4.05, z: .14 }); k.add(rbox(.07, .3, .1, .02), ink, { x: 1.18, y: 4.05, z: .17 }); k.add(rbox(1.7, .86, .5, .16), '#c9ced6', { y: 1.72, z: .16 }); k.add(rbox(1.36, .6, .1, .08), '#4a4453', { y: 1.76, z: .39 }); k.add(ball(.32, 14, 10), '#ffd34f', { x: .2, y: 1.66, z: .5 }); k.add(rbox(1.7, .14, .62, .06), '#c9ced6', { y: 1.32, z: .34 }); });
      door(k, C, cream, '#b8323c', '#ffd34f'); awn(k, 0, 4.15, 3.1, 7, '#ffd34f', cream); awn(k, -4.1, 4.15, 3.5, 7, '#ffd34f', cream);
      win(k, C, -4.1, 2.2, 0, 2.6, cream, wood); win(k, C, -6.4, CZ, -PI / 2, 3, cream, wood); win(k, C, 6.4, CZ, PI / 2, 3, cream, wood); [-4.4, 4.4].forEach(x => win(k, C, x, -6.8, PI, 2.4, cream, wood));
      sign(k, C, 5.75, 2.75, 5.4, 1.26, { bg: '#b8323c', rim: '#ffd34f', ink: '#fff6df', dot: '#ffe9e0', icon: mark.dice, post: 1.1 });
    } },
];
/* 5번 카페의 ∞ 길. near(x)는 그 자리에서 길까지의 z 거리 */
const LAP = 5.45, lap = t => { const q = t * PI * 2, s = 1 + Math.sin(q) ** 2; return [LAP * Math.cos(q) / s, 7.35, -1.75 + 5.9 * Math.sin(q) * Math.cos(q) / s]; };
const near = x => { let b = 0, d = 9; for (let i = 0; i < 90; i++) { const p = lap(i / 90), e = Math.abs(p[0] - x); if (e < d) { d = e; b = Math.abs(p[2] + 1.75); } } return b; };

const build = (S, D) => {
  const g = new T.Group(), k = new Kit(), mats = [], tick = [], gm = new T.MeshBasicMaterial({ map: glassTex() }); mats.push(gm);
  const C = { tick, add: (m, fade = 1) => { g.add(m); if (fade) mats.push(m.material); return m; },
    pane: (geo, x, y, z, ry = 0) => { const m = new T.Mesh(geo, gm); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); },
    panel: (tex, w, h, o) => { const m = MV.panel(tex, w || 1, h || 1, o); if (o.geo) { m.geometry.dispose(); m.geometry = o.geo; } m.rotation.order = 'YXZ'; return C.add(m); },
    glass: (geo, o) => { const m = new T.Mesh(geo, new T.MeshLambertMaterial({ color: '#e8f8ff', transparent: true, opacity: .2, depthWrite: false })); m.material.userData.thin = .2; m.position.set(o.x || 0, o.y, o.z); m.renderOrder = 3; return C.add(m); } };
  S.make(k, C); yard(k, C, D, S); C.add(k.mesh(MV.outdoor(MV.paint().clone(), '', 0, 1)));
  const pm = new T.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: .8 }), puff = Array.from({ length: 4 }, () => { const p = new T.Mesh(ball(.4, 12, 9), pm.clone()); g.add(p); return p; });
  Object.assign(g.userData, { glass: gm, mats, puff, tick, h: S.h, steam: S.steam, hooks: S.hooks || EAVES, solids: [...S.solids, ...YARD, BOARD], spot: { label: '카페 이야기 보기', say: S.say } });
  return g;
};
/* 바다에서 보이는 작은 섬 위의 카페. 바닥 높이 .27, 정면은 +z. lamp에는 불빛을 넣습니다 */
MV.tinyShop = (k, lamp, n) => {
  const id = MV.design(n).id, mug = (x, y, z, s, c, c2 = '#7a4a30') => { k.add(cyl(.24, .17, .3, 14), c, { x, y: y + .15 * s, z, s }); k.add(cyl(.2, .2, .02, 12), c2, { x, y: y + .3 * s, z, s }); k.add(torus(.1, .03, 6, 12), c, { x: x + .27 * s, y: y + .16 * s, z, s }); };
  const box = (c, lo) => { k.add(rbox(1.35, .62, .72, .05), c, { y: .58, z: -.25 }); k.add(rbox(1.4, .12, .77, .03), lo, { y: .34, z: -.25 }); }, front = (z, c, x = .45, y = .53, w = .3, back = 0, ry = 0) => { [-1, 1].forEach(s => lamp.add(rbox(w, .22, .06, .005), '#fff', { x: s * x, y, z: z - .02 - back, ry: s * ry })); k.add(rbox(.2, .36, .03, .005), c, { y: .46, z }); }, awns = (a, b) => { for (let i = 0; i < 7; i++) k.add(rbox(.19, .05, .26, .01), i % 2 ? a : b, { x: (i - 3) * .195, y: .74, z: .2, rx: .4 }); };
  const D = [null,
    () => { box('#fff3da', '#fff3da'); k.add(rbox(1.5, .16, .86, .05), '#23807b', { y: .94, z: -.25 }); awns(cream, '#e8604c'); mug(0, 1.01, -.25, 1, cream); front(.115, '#23807b'); },
    () => { box('#ffe9e4', '#8fcf9a'); awns('#ffffff', '#8fcf9a'); [[8, .43, .27, .95, '#ff86a6', '#ffc1d1'], [5, .25, .19, 1.08, '#ffd3de', '#fff4f7']].forEach(([m, r, w, y, c, t]) => { for (let i = 0; i < m; i++) { const a = i / m * PI * 2; k.at(Math.sin(a) * r * 1.25, y, -.25 + Math.cos(a) * r, a, 1, k => k.add(ball(1, 12, 7), c, { sx: w, sy: .045, sz: r * .95, rx: .3, top: t })); } }); mug(0, 1.13, -.25, .75, '#ffd34f'); front(.115, '#e76f9a'); },
    () => { k.add(new T.CylinderGeometry(.64, .64, .8, 3), '#f0c684', { y: .59, z: -.25, rx: PI / 2, ry: PI, sx: .96 }); [1, -1].forEach(s => k.add(rbox(1.26, .07, .98, .02), '#d9642c', { x: s * .37, y: .76, z: -.25, rz: -s * .99 })); k.add(rbox(.18, .56, .18, .02), '#2c918b', { x: .42, y: 1.0, z: -.42 }); mug(.42, 1.28, -.42, .75, cream); front(.165, '#a8481c', .3, .42, .22); },
    () => { const dome2 = (x, y, z, r) => k.add(dome(18, 8), '#cfe2f0', { x, y, z, s: r, top: '#ffffff' }); dome2(0, .27, -.25, .54); dome2(0, .74, -.25, .27); [-.5, .5].forEach(x => { dome2(x, .27, -.18, .27); dome2(x, .5, -.18, .135); }); k.add(cyl(.22, .22, .5, 16), '#a9d8ee', { y: .46, z: 0, rx: PI / 2 }); k.add(rbox(.44, .2, .5, .01), '#a9d8ee', { y: .36 }); mug(0, .98, -.25, .62, '#7cc6e6'); front(.255, '#3f9ac4', .5, .4, .17, .18); },
    () => { [-.36, .36].forEach(x => { k.add(cyl(.41, .41, .56, 22), '#f3ecff', { x, y: .55, z: -.2 }); k.add(cyl(.42, .42, .13, 22), '#8f6ad1', { x, y: .34, z: -.2 }); k.add(dome(20, 7), '#8f6ad1', { x, y: .83, z: -.2, sx: .46, sy: .2, sz: .46, top: '#bfa6f2' }); k.add(torus(.3, .035, 6, 22), '#ffd34f', { x: x * .86, y: 1.12, z: -.2, rx: PI / 2 }); }); mug(-.6, 1.12, -.2, .5, '#ff8a7a'); mug(.42, 1.12, .08, .5, '#ffffff'); front(.225, '#6a4fb0', .4); },
    () => { [1, 1.02, .97, .82, .58, .3].forEach((f, i) => k.add(ball(1, 22, 7), i % 2 ? '#f7bb3c' : '#ffcf5c', { y: .36 + i * .14, z: -.22, sx: .68 * f, sy: .1, sz: .48 * f })); k.add(dome(18, 6), '#ef9a1c', { y: .92, z: -.22, sx: .42, sy: .2, sz: .32 }); mug(0, 1.1, -.22, .75, cream, '#f3a628'); k.add(prism(.25, .3, 6), '#a5691b', { y: .47, z: .14, rx: PI / 2 }); front(.295, '#e8941c', .43, .5, .22, .13, .5); },
    () => { k.add(cyl(.72, .6, .05, 28), '#ffffff', { y: .3, z: -.22, sz: .74 }); k.add(cyl(.48, .4, .66, 28), '#f4fbf8', { y: .64, z: -.22 }); k.add(cyl(.472, .455, .1, 28), '#1c958d', { y: .84, z: -.22 }); k.add(cyl(.43, .43, .02, 24), '#8a5533', { y: .975, z: -.22 }); k.add(cyl(.3, .3, .02, 20), '#fff3dd', { y: .985, z: -.22 }); k.add(torus(.17, .05, 8, 18), '#f4fbf8', { x: .53, y: .66, z: -.22 }); [['#ff9ab4', .36], ['#ffd977', .46], ['#8fd9c9', .56]].forEach(([c, y]) => k.add(cyl(.12, .12, .09, 14), c, { x: -.6, y, z: -.05 })); front(.225, '#14706a', .28, .58, .2, .06, .6); },
    () => { box('#f0525f', '#c23a46'); k.add(rbox(1.42, .07, .8, .02), cream, { y: .9, z: -.25 }); k.add(cyl(.23, .3, .08, 18), '#c23a46', { y: .97, z: -.25 }); for (let i = 0; i < 26; i++) { const u = 1 - 2 * (i + .5) / 26, q = Math.sqrt(1 - u * u), a = i * 2.39996; k.add(ball(.075, 8, 6), ['#f0525f', '#ffd34f', '#4fb7e0', '#7cc65a', '#b795ef'][i % 5], { x: Math.cos(a) * q * .2, y: 1.2 + u * .2, z: -.25 + Math.sin(a) * q * .2 }); } k.add(cyl(.12, .17, .08, 16), '#f0525f', { y: 1.47, z: -.25 }); mug(0, 1.51, -.25, .55, cream); awns(cream, '#ffd34f'); front(.115, '#b8323c'); },
  ];
  D[id]();
};
/* 지도에 그리는 카페. 가운데가 0, 0이고 가로 14, 세로 11쯤 됩니다 */
MV.shopIcon = (g, n) => {
  const box = (x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); }, oval = (x, y, a, b, c, r = 0, p = 0, q = 7) => { g.beginPath(); g.ellipse(x, y, a, b, r, p, Math.min(q, PI * 2 + p)); g.fillStyle = c; g.fill(); }, half = (x, y, a, b, c) => { g.beginPath(); g.ellipse(x, y, a, b, 0, PI, PI * 2); g.closePath(); g.fillStyle = c; g.fill(); }, path = (c, ...p) => { g.beginPath(); p.forEach(q => g.lineTo(...q)); g.closePath(); g.fillStyle = c; g.fill(); };
  const door = (c, y = -.4) => box(-1.1, y, 2.2, 2.6 - y, .3, c), panes = (c = '#a9dbe8') => [-4.6, 2.8].forEach(x => box(x, -.2, 1.8, 1.5, .2, c)), awns = (a, b, y = -3.2) => { for (let i = 0; i < 9; i++) box(-7.2 + i * 1.6, y, 1.6, 1.5, [0, 0, .7, .7], i % 2 ? a : b); }, mug = (x, y, s, c) => { g.beginPath(); g.arc(x + 1.5 * s, y + 1 * s, .75 * s, 0, 7); g.strokeStyle = c; g.lineWidth = .5 * s; g.stroke(); box(x - 1.5 * s, y, 3 * s, 2.4 * s, [.2, .2, 1 * s, 1 * s], c); }, letter = (t, y, s, c) => { g.fillStyle = c; g.font = `${s}px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, y); };
  [null,
    () => { box(-6.4, -3.4, 12.8, 6, .5, '#fff3da'); door('#23807b'); [-4.4, 3].forEach(x => box(x, -.2, 1.8, 1.5, .2, '#a9dbe8')); box(-7.2, -8, 14.4, 5, .8, '#23807b'); awns('#fffaf0', '#e8604c'); letter('π', -5.5, 4, '#fffaf0'); },
    () => { mug(0, -9.6, .85, '#ffc93d'); box(-6, -3.4, 12, 6, .8, '#fff0ec'); box(-6.2, 1.6, 12.4, 1, .4, '#8fcf9a'); door('#e76f9a'); panes(); [[-4.6, 2.6, -.5], [4.6, 2.6, .5], [-1.7, 2.4, -.15], [1.7, 2.4, .15]].forEach(([x, w, r], i) => oval(x, -4.3, w, 2, i < 2 ? '#ff86a6' : '#ff9ab4', r)); [[-2.2, -.4], [2.2, .4], [0, 0]].forEach(([x, r]) => oval(x, -6.4, 1.7, 1.4, '#ffd9e3', r)); },
    () => { box(3, -8.4, 1.9, 5, .2, '#2c918b'); path('#d9642c', [0, -9.6], [7.4, 2.6], [-7.4, 2.6]); path('#ffdca0', [0, -6.9], [5.6, 2.6], [-5.6, 2.6]); door('#a8481c'); [-3.5, 1.9].forEach(x => box(x, .1, 1.6, 1.4, .2, '#a9dbe8')); oval(0, -3, 1.2, 1.2, '#3aa59d'); },
    () => { [-5, 5].forEach(x => { half(x, 2.6, 2.5, 3, '#d5e8f5'); half(x, .2, 1.3, 1.5, '#e9f4fb'); }); half(0, 2.6, 5.2, 6.6, '#e6f2fb'); half(0, -3.2, 2.6, 3.4, '#f7fcff'); g.strokeStyle = '#a9c9df'; g.lineWidth = .3; [[5.2, 6.6, .55], [5.2, 6.6, .22]].forEach(([a, b, u]) => { g.beginPath(); g.ellipse(0, 2.6, a, b, 0, PI + u, PI * 2 - u); }); g.beginPath(); g.moveTo(-4.4, -.8); g.lineTo(4.4, -.8); g.moveTo(-2.7, -3.1); g.lineTo(2.7, -3.1); g.stroke(); mug(0, -8.4, .75, '#5bb4da'); g.beginPath(); g.arc(0, .6, 1.7, PI, 0); g.lineTo(1.7, 2.6); g.lineTo(-1.7, 2.6); g.fillStyle = '#8fc9e6'; g.fill(); door('#3f9ac4', .2); },
    () => { [-3.4, 3.4].forEach(x => { box(x - 3.2, -3, 6.4, 5.6, .5, '#f3ecff'); box(x - 3.3, 1.3, 6.6, 1.3, .4, '#8f6ad1'); half(x, -2.6, 3.7, 3.1, '#8f6ad1'); oval(x * 1.02, -1, 0, 0, '#fff'); oval(x * 1.1, -.4, 1.1, 1.1, '#a9dbe8'); }); g.strokeStyle = '#ffd34f'; g.lineWidth = .8; g.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60 * PI * 2, s = 1 + Math.sin(q) ** 2; g.lineTo(5.6 * Math.cos(q) / s, -7.2 + 5 * Math.sin(q) * Math.cos(q) / s); } g.stroke(); door('#6a4fb0'); },
    () => { mug(0, -9.6, .8, '#fffaf0'); [[6.3, 1.3], [6.5, -.5], [6, -2.3], [4.9, -4.1]].forEach(([a, y], i) => oval(0, y, a, 1.5, i % 2 ? '#f7bb3c' : '#ffcb52')); half(0, -4.2, 4, 3.4, '#ef9a1c'); [-2.7, -.4, 2].forEach((x, i) => box(x - .5, -4.6, 1.1, 1.6 + i % 2, .5, '#ef9a1c')); path('#a5691b', [0, -2.4], [2.6, -.9], [2.6, 2.6], [-2.6, 2.6], [-2.6, -.9]); door('#ffd98a', -.3); },
    () => { oval(0, 2.2, 7.2, 1.2, '#dff3ee'); g.beginPath(); g.arc(5.2, -2, 2, 0, 7); g.strokeStyle = '#e9f5f1'; g.lineWidth = 1.1; g.stroke(); g.beginPath(); g.moveTo(-5.4, -6); g.lineTo(5.4, -6); g.quadraticCurveTo(4.8, 2.6, 3.4, 2.6); g.lineTo(-3.4, 2.6); g.quadraticCurveTo(-4.8, 2.6, -5.4, -6); g.fillStyle = '#ffffff'; g.fill(); oval(0, -6, 5.4, 1.5, '#e4f3ee'); oval(0, -5.9, 4.7, 1.1, '#8a5533'); box(-5.1, -4, 10.2, 1.3, .2, '#1c958d'); [-3.4, 3.4].forEach(x => oval(x, -.4, .95, .95, '#a9dbe8')); door('#14706a', -1.2); [['#ff9ab4', 1.4], ['#ffd977', .3], ['#8fd9c9', -.8]].forEach(([c, y]) => box(-7.4, y, 2.4, 1, .45, c)); },
    () => { oval(0, -6.9, 2.9, 2.9, '#bfe3f3'); [[-1.5, -5.6, 0], [0, -5.2, 1], [1.5, -5.6, 2], [-.8, -6.7, 3], [.8, -6.7, 4], [-2, -6.7, 2], [2, -6.8, 0]].forEach(([x, y, i]) => oval(x, y, .8, .8, ['#f0525f', '#ffd34f', '#4fb7e0', '#7cc65a', '#b795ef'][i])); box(-1.7, -10.4, 3.4, 1.1, .4, '#f0525f'); box(-6.4, -3.6, 12.8, 6.2, .8, '#f0525f'); box(-6.8, -4.3, 13.6, 1.4, .6, '#fffaf0'); box(-6.4, 1.6, 12.8, 1, .4, '#c23a46'); door('#b8323c'); box(-4.8, -.4, 2.2, 1.6, .2, '#a9dbe8'); box(2.5, -1.9, 2.9, 3.4, .4, '#fffaf0'); oval(3.95, -.7, .9, .9, '#c9ced6'); },
  ][MV.design(n).id]();
};
/* 새 소식에 쓰는 그림: 카페 네 곳 */
MV.shopPic = () => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 300; [[2, '#ffe3ea'], [4, '#cfe8f7'], [6, '#fff0bd'], [7, '#cdeee6']].forEach(([n, b], i) => { const x = i % 2 * 150, y = (i > 1) * 150; g.setTransform(1, 0, 0, 1, x, y); g.fillStyle = b; g.fillRect(0, 0, 150, 150); g.setTransform(8.4, 0, 0, 8.4, x + 75, y + 103); MV.shopIcon(g, n); }); return c.toDataURL(); };
/* 섬 번호 → 그 섬의 카페. 다 쓰면 MV.dropShop으로 치웁니다 */
MV.buildShop = n => { const D = MV.design(n), S = SHOPS[D.id - 1], g = S ? build(S, D) : home(); g.userData.mats.forEach(m => { m.userData.clear = m.transparent; }); return g; };
MV.dropShop = g => g.traverse(m => { if (!m.isMesh) return; m.geometry.dispose(); if (m.material !== MV.paint()) { m.material.map?.dispose(); m.material.dispose(); } });
})();
