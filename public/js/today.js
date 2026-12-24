/* 오늘의 섬: 2~8번 섬을 한 주에 한 번씩. 그날 그 섬에서는 가게와 수달 점수가 두 배이고, 열기구와 풍선이 걸립니다. */
(() => {
const MV = window.MV, T = window.THREE, { net, FIND } = MV; if (!FIND || !MV.game) return;
MV.todayIsle = () => FIND.todayIsle(net.today()); MV.twice = n => (n === MV.todayIsle() ? 2 : 1);
if (!T || !MV.Kit) return; const { Kit, ball, cone, cyl, rbox, torus } = MV, PI = Math.PI, C = ['#ff6f59', '#ffc94a', '#4f86e8', '#59b86c', '#f58fb5', '#9b7be0'];

/* 풍선 묶음: 아래의 작은 상자에 줄이 모입니다 */
const bunch = i0 => { const k = new Kit(); k.add(rbox(.46, .34, .46, .06), C[(i0 + 2) % 6], { y: .17 }); k.add(rbox(.1, .36, .48, .02), '#fff6e2', { y: .17 }); [[0, 3.1, 0], [-.42, 2.66, .1], [.44, 2.72, .06], [-.2, 2.3, .36], [.24, 2.28, -.3], [-.3, 2.95, -.34]].forEach(([x, y, z], i) => { const c = C[(i + i0) % 6], l = Math.hypot(x, y - .7, z); k.add(ball(1, 16, 12), c, { x, y, z, sx: .3, sy: .36, sz: .3 }); k.add(cone(.05, .08, 7), c, { x, y: y - .39, z }); k.add(ball(1, 7, 5), '#ffffff', { x: x - .1, y: y + .15, z: z + .23, sx: .045, sy: .075, sz: .02 }); k.add(cyl(.009, .009, l, 4), '#fff6e2', { x: x / 2, y: (y - .4 + .34) / 2, z: z / 2, rz: -Math.atan2(x, y - .7), rx: Math.atan2(z, y - .7) }); }); return k.mesh(MV.outPaint()); };
/* 열기구: 세로줄 풍선과 바구니, 앞에는 글씨판 */
const craft = sign => {
  const g = new T.Group(), k = new Kit(), R = 2.1; for (let i = 0; i < 12; i++) { const s = new T.SphereGeometry(R, 5, 22, i * PI / 6, PI / 6); s.deleteAttribute('uv'); k.add(s, i % 2 ? '#fffaf0' : C[(i / 2) % 6], { y: 5.1, sy: 1.08 }); }
  k.add(cyl(.95, .5, .75, 24, 1), '#ffc94a', { y: 2.75 }); k.add(torus(.95, .05, 8, 26), '#e8a52e', { y: 3.12, rx: PI / 2 }); k.add(ball(.16, 10, 8), '#ffc94a', { y: 7.42 });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => k.add(cyl(.02, .02, 1.42, 5), '#8a5a3c', { x: a * .44, y: 1.75, z: b * .44, rz: -a * .02 })); k.add(rbox(1.16, .86, 1.16, .14), '#c98a4b', { y: .62, top: '#dca562' }); k.add(rbox(1.28, .16, 1.28, .07), '#8a5a3c', { y: 1.06 }); [.42, .7].forEach(y => k.add(rbox(1.19, .05, 1.19, .02), '#a9713a', { y }));
  [-1, 1].forEach(s => { k.add(ball(.15, 9, 7), '#f6e2b0', { x: s * .66, y: .72, z: .3 }); k.add(ball(.15, 9, 7), '#f6e2b0', { x: s * .66, y: .72, z: -.3 }); }); g.add(k.mesh(MV.outPaint())); if (!sign) return g;
  const p = MV.panel(MV.canvasTex(512, 300, (c, w, h) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 44); c.fill(); c.strokeStyle = '#ffc94a'; c.lineWidth = 14; c.stroke(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#17414a'; c.font = `92px ${MV.TITLE}`; c.fillText('오늘의 섬', w / 2, 104); c.fillStyle = '#d9502f'; c.font = `82px ${MV.TITLE}`; c.fillText('점수 2배', w / 2, 212); }), 2.5, 1.465, { y: 5, z: R + .16, clear: 1 }); g.add(p); return g;
};
const wipe = g => { g.parent?.remove(g); g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) { o.material.map.dispose(); o.material.dispose(); } } }); };

let S = null, B = null, wait = 0; MV.steps.push((dt, Z) => {
  const t = performance.now() / 1000; if ((wait -= dt) <= 0) {
    wait = 1; const V = MV.game.village, n = MV.todayIsle(), on = V.town === n; if (S && (!on || S.n !== n)) { wipe(S.g); S = null; }
    if (on && !S) { const g = new T.Group(), z = 36.7 + V.design.dz, fly = craft(true), sways = [[-2.75, z], [2.75, z], [8.35, 13.3], [12.3, 13.3]].map(([x, z], i) => { const m = bunch(i * 2), room = q => V.solids.every(s => s.off || s.r === undefined || Math.hypot(s.x - x, s.z - q) > s.r + .55); m.position.set(x, 0, i < 2 ? [z, z - .9, z + .8, z - 1.8].find(room) ?? z : z); g.add(m); return m; }); fly.position.set(-5.35, 1, z + .3); fly.scale.setScalar(.7); g.add(fly); V.scene.add(g); S = { n, g, fly, sways }; }
    if (Z.sea) { const I = Z.isles.get(n); if (B && B.I !== I) { wipe(B.g); B = null; } if (I && !B) { const g = craft(false); g.scale.setScalar(.36); Z.scene.add(g); B = { g, I }; } }
  }
  if (S && Z === MV.game.village) { S.fly.position.y = .75 + Math.sin(t * .7) * .25; S.fly.rotation.set(Math.sin(t * .5) * .02, Math.sin(t * .4) * .1 + .3, Math.sin(t * .6) * .03); S.sways.forEach((m, i) => { m.rotation.z = Math.sin(t * .9 + i * 1.7) * .05; m.rotation.x = Math.sin(t * .7 + i) * .035; }); }
  if (B && Z.sea) { B.g.position.set(B.I.x + 1.5, 2.5 + Math.sin(t * .8) * .18, B.I.z - .4); B.g.rotation.y = t * .25; }
});
})();
