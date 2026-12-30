/* 섬마다 하나씩 있는 시설(2~8번 섬). 1번 섬에는 없습니다. 겉모습은 여기에서, 안은 halls2.js에서 만듭니다.
 * 자리 이름은 'f' + 섬 번호입니다(f2 … f8). 문은 +z 쪽이고, 겉모습은 marks.js의 구조물과 같은 방법으로 섬에 세웁니다. */
(() => {
const MV = window.MV, T = window.THREE; if (!T) return; const { Kit, ball, cone, cyl, caps, torus, rbox } = MV, PI = Math.PI, TAU = PI * 2, S = Math.sin, K = Math.cos;
const cream = '#fff6e2', white = '#fffdf6', ink = '#33424f', grey = '#c9d3da', yel = '#ffc145', coral = '#ff6f59', teal = '#2c918b', blue = '#4f86e8', pink = '#ff8fab', vio = '#8f6ad1', wood = '#7c4b33';
const F = 2.6;   // 문이 있는 앞면의 z
const box = (w, h, d) => new T.BoxGeometry(w, h, d).toNonIndexed(), tri = (w, h, dep) => new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]), { depth: dep, bevelEnabled: false });
/* 볼링핀: 바닥이 y 0, 키는 1 */
MV.pinGeo = (seg = 14) => new T.LatheGeometry([[0, 0], [.09, 0], [.12, .06], [.158, .24], [.15, .36], [.1, .52], [.07, .64], [.068, .7], [.085, .8], [.088, .88], [.06, .97], [0, 1]].map(p => new T.Vector2(...p)), seg);
/* 유리문과 앞 계단 */
const door = (k, C, c, z = F, h = 2.3) => {
  k.add(rbox(2.3, h + .3, .22, .08), c, { y: h / 2 + .15, z }); [-1, 1].forEach(s => { k.add(rbox(.9, h - .3, .24, .05), white, { x: s * .48, y: h / 2 + .06, z: z + .02 }); k.add(caps(.035, .5), yel, { x: s * .13, y: 1.1, z: z + .19 }); });
  C.panel(MV.canvasTex(128, 160, (g, w, H) => { const q = g.createLinearGradient(0, 0, w, H); q.addColorStop(0, '#fff3c9'); q.addColorStop(1, '#ffd98a'); g.fillStyle = q; g.fillRect(0, 0, w, H); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(20, H); g.lineTo(70, 0); g.lineTo(96, 0); g.lineTo(46, H); g.fill(); }), 1.6, h - .56, { y: h / 2 + .06, z: z + .15, basic: 1 }); k.add(rbox(.06, h - .3, .1, .02), white, { y: h / 2 + .06, z: z + .14 });
  k.add(rbox(2.8, .14, 1.1, .05), '#e8dcc4', { y: .08, z: z + .5 }); [0, 1].forEach(i => k.add(cyl(.55, .6, .06, 18), '#e2d3b4', { x: i ? .25 : -.2, y: .04, z: z + 1.75 + i * 1.15 }));
};
const sign = (C, t, w, y, z, bg, fg, o = {}) => C.panel(MV.canvasTex(640, 150, (g, W, H) => { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, 44); g.fill(); g.strokeStyle = fg; g.lineWidth = 7; g.beginPath(); g.roundRect(15, 15, W - 30, H - 30, 34); g.stroke(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `82px ${MV.TITLE}`; g.fillText(t, W / 2, H / 2 + 5, W - 70); }), w, w * 150 / 640, { y, z, clear: 1, basic: 1, ...o });
const win = (k, x, y, w, h, c = white, z = F) => { k.add(rbox(w + .22, h + .22, .14, .05), c, { x, y, z }); k.add(rbox(w, h, .16, .04), '#bfe6f2', { x, y, z: z + .012, top: '#e8f8fc' }); k.add(rbox(.06, h, .18, .02), c, { x, y, z: z + .02 }); };

MV.hallKit = { door, sign, win, F };   // works.js도 씁니다
const HALLS = {
  2: { n: '피보나치 노래방', s: '노래방', icon: ['♬', '#a45fd0'], at: [24, -6.5], say: '마이크를 잡고 노래해 보세요! 노래 세 곡의 멜로디에 수학이 숨어 있어요.', act: '노래를 한 곡 부르면', make: (k, C) => {
    k.add(rbox(7.2, 3.5, 4.8, .16), '#9a6fd8', { y: 1.85, z: .1, top: '#b892ea' }); k.add(rbox(7.6, .3, 5.2, .1), '#6d47a8', { y: .16, z: .1 }); k.add(rbox(7.5, .26, 5.1, .1), '#ffd34f', { y: 3.68, z: .1 });
    /* 처마를 두른 피아노 건반: 흰건반 13개, 그 위에 검은건반 */
    for (let i = 0; i < 13; i++) { k.add(rbox(.52, .72, .3, .05), white, { x: -3.36 + i * .56, y: 3.2, z: F + .06 }); if (![2, 6, 9].includes(i) && i < 12) k.add(rbox(.3, .42, .38, .05), ink, { x: -3.08 + i * .56, y: 3.36, z: F + .1 }); }
    door(k, C, '#ffd34f'); [-1, 1].forEach(s => { k.add(torus(.62, .1, 10, 30), '#ffd34f', { x: s * 2.35, y: 1.55, z: F }); k.add(cyl(.6, .6, .12, 30), pink, { x: s * 2.35, y: 1.55, z: F - .02, rx: PI / 2, top: '#ffc4d4' }); k.add(ball(1, 12, 9), white, { x: s * 2.35 - .13, y: 1.4, z: F + .08, sx: .14, sy: .1, sz: .03, rz: .4 }); k.add(box(.05, .5, .04), white, { x: s * 2.35 - .01, y: 1.64, z: F + .08 }); k.add(box(.2, .1, .04), white, { x: s * 2.35 + .08, y: 1.84, z: F + .08, rz: -.4 }); });
    sign(C, '피보나치 노래방', 4.4, 4.36, F - .1, '#4b2f86', '#ffe17a'); [-1.7, 1.7].forEach(x => k.add(cyl(.05, .05, .5, 8), '#6d47a8', { x, y: 3.95, z: F - .2 }));
    /* 지붕 위의 커다란 마이크 */
    C.part(1.4, 4.1, -.8, q => { q.add(cone(.62, 2.5, 20), '#4a5663', { y: .9, rx: PI }); q.add(cyl(.62, .55, .3, 22), yel, { y: 2.1 }); q.add(ball(.86, 22, 16), '#aebac4', { y: 2.78, top: '#f2f6f8' }); for (let i = 0; i < 5; i++) q.add(torus(K((i - 2) * .5) * .87, .028, 6, 34), '#75828d', { y: 2.78 + S((i - 2) * .5) * .87, rx: PI / 2 }); for (let i = 0; i < 4; i++) q.add(torus(.87, .026, 6, 34), '#75828d', { y: 2.78, ry: i * PI / 4 }); }).rotation.z = -.42;
    const N = [0, 1, 2].map(i => C.part(-2.4 + i * .95, 5, -.4, q => { q.add(ball(1, 12, 9), [pink, yel, '#8dffd6'][i], { sx: .3, sy: .22, sz: .16, rz: .35 }); q.add(box(.09, .95, .09), [pink, yel, '#8dffd6'][i], { x: .25, y: .5 }); q.add(rbox(.42, .2, .09, .04), [pink, yel, '#8dffd6'][i], { x: .42, y: .9, rz: -.45 }); })); C.tick.push(t => N.forEach((m, i) => { m.position.y = 5.1 + S(t * 2.2 + i * 1.6) * .3; m.rotation.z = S(t * 1.7 + i) * .16; }));
  } },
  3: { n: '피타고라스 헬스장', s: '헬스장', icon: ['⊿', '#1f8a7d'], at: [-24.5, 29], say: '러닝머신, 벤치프레스, 샌드백까지! 하고 싶은 운동 앞에 가 보세요.', act: '운동을 한 번 하면', make: (k, C) => {
    k.add(rbox(7.2, 3, 4.8, .12), '#35a093', { y: 1.6, z: .1, top: '#6cc7b9' }); k.add(rbox(7.5, .3, 5.1, .1), '#1f6e66', { y: .16, z: .1 }); k.add(tri(7.6, 2.5, 5), '#fff3d6', { y: 3.1, z: -2.4 });
    [-1, 1].forEach(s => k.at(s * 1.98, 4.36, .1, 0, 1, q => { for (let i = 0; i < 5; i++) q.add(rbox(.98, .2, 5.5, .07), i % 2 ? '#ff8a6b' : coral, { x: s * (-1.62 + i * .82), y: -(-1.62 + i * .82) * .658 + .1, rz: -s * .582 }); }));
    door(k, C, coral); [-1, 1].forEach(s => { win(k, s * 2.35, 1.6, 1.35, 1.5, cream); }); sign(C, '피타고라스 헬스장', 4.2, 3.2, F + .16, '#17544e', '#ffe9a8');
    /* 앞면의 직각삼각형: 세 변에 3칸, 4칸, 5칸 */
    C.panel(MV.canvasTex(300, 200, (g, w, h) => { g.lineJoin = 'round'; g.beginPath(); g.moveTo(66, 160); g.lineTo(234, 160); g.lineTo(234, 34); g.closePath(); g.fillStyle = yel; g.fill(); g.strokeStyle = ink; g.lineWidth = 7; g.stroke(); g.strokeRect(210, 136, 24, 24); g.fillStyle = ink; g.font = `38px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('4', 150, 183); g.fillText('3', 254, 98); g.fillText('5', 130, 82); }), 1.95, 1.3, { y: 4.42, z: F + .06, clear: 1 });
    /* 지붕 위의 커다란 아령 */
    k.add(cyl(.16, .16, 3.4, 14), grey, { y: 6.15, z: .1, rz: PI / 2 }); [-1, 1].forEach(s => { [[.75, .3, ink], [1.12, .34, '#4d6270'], [1.5, .24, coral]].forEach(([x, w, c], i) => k.add(cyl([.72, .86, .6][i], [.72, .86, .6][i], w, 8), c, { x: s * x, y: 6.15, z: .1, rz: PI / 2 })); });
  } },
  4: { n: '눈송이 스케이트장', s: '스케이트장', icon: ['❄', '#3f9fdc'], at: [-34, 14], say: '얼음 위를 씽씽 달려 보세요. 네 명까지 함께 탈 수 있어요!', act: '스케이트를 한 번 타면', make: (k, C) => {
    k.add(new T.CylinderGeometry(2.6, 2.6, 7.2, 34, 1, false, 0, PI).rotateZ(PI / 2).toNonIndexed(), '#8fd0ef', { y: 1.5, sy: 1.02, top: '#f4fcff' }); k.add(rbox(7.2, 1.6, 5.1, .08), '#d9f0fa', { y: .8, z: 0 }); k.add(rbox(7.5, .3, 5.4, .1), '#4aa3d8', { y: .16 }); [-1.3, 0, 1.3].forEach((x, i) => { if (i !== 1) k.add(torus(2.62, .1, 8, 40, PI), white, { x: x * 2, y: 1.5, ry: PI / 2 }); });
    k.add(rbox(3.4, 3.3, 1, .14), white, { y: 1.65, z: F - .32, top: '#e6f7ff' }); k.add(tri(3.9, 1.3, 1.2), '#4aa3d8', { y: 3.28, z: F - .92 }); door(k, C, '#4aa3d8', F + .16); sign(C, '눈송이 스케이트장', 3.5, 3.05, F + .32, '#235f8f', '#ffffff');
    for (let i = 0; i < 13; i++) { const x = -3.4 + i * .567; if (Math.abs(x) < 1.8) continue; k.add(cone(.09, .3 + (i % 3) * .16, 7), '#f2fbff', { x, y: 1.5 - (.15 + (i % 3) * .08), z: F - .02, rx: PI }); }
    [-1, 1].forEach(s => { k.add(cyl(.46, .46, .14, 26), white, { x: s * 2.7, y: .92, z: F - .02, rx: PI / 2 }); k.add(cyl(.36, .36, .16, 26), '#bfe6f2', { x: s * 2.7, y: .92, z: F - .02, rx: PI / 2 }); });
    /* 지붕 위의 커다란 눈송이. 빙글빙글 돕니다 */
    const f = C.part(0, 5.75, .3, q => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6; q.add(rbox(.2, 1.5, .18, .06), '#5cb6e6', { x: S(a) * .75, y: K(a) * .75, rz: -a, top: '#e6f7ff' }); [-1, 1].forEach(s => [[.72, .5], [1.12, .36]].forEach(([r, l]) => { const b = a + s * .9; q.add(rbox(.14, l, .14, .05), '#e6f7ff', { x: S(a) * r + S(b) * l / 2, y: K(a) * r + K(b) * l / 2, rz: -b }); })); } q.add(new T.CylinderGeometry(.3, .3, .26, 6), '#2f86c2', { rx: PI / 2 }); }); C.tick.push(t => { f.rotation.z = t * .35; });
    k.add(cyl(.09, .12, 1.1, 10), '#4aa3d8', { y: 4.4, z: .3 });
  } },
  5: { n: '무한 거울 댄스실', s: '댄스실', icon: ['∞', '#5b4bd6'], at: [21.5, -30.5], say: '커다란 거울을 보면서 춤을 춰요. 다섯 명까지 똑같은 춤을 함께 출 수 있어요!', act: '춤을 한 번 추면', make: (k, C) => {
    k.add(rbox(7.2, 4, 4.8, .1), '#3a3476', { y: 2.1, z: .1, top: '#5a52a8' }); k.add(rbox(7.5, .3, 5.1, .1), '#25204f', { y: .16, z: .1 }); k.add(rbox(7.4, .22, 5, .08), '#ff6fb5', { y: 4.12, z: .1 });
    /* 앞면의 거울 조각 */
    const r = MV.seeded(5); for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) { const x = -3.22 + i * .586, y = .62 + j * .58; if (Math.abs(x) < 1.35 && y < 2.7) continue; k.add(rbox(.53, .53, .07, .02), ['#cfe3f5', '#9fb6e6', '#e8d5f7', '#bcd2f0', '#f6e6ff'][Math.floor(r() * 5)], { x, y, z: F - .06, top: '#ffffff' }); }
    door(k, C, '#ff6fb5'); sign(C, '무한 거울 댄스실', 3.9, 3.4, F + .14, '#201b45', '#8dffd6');
    /* 지붕 위의 무한대 네온과 미러볼 */
    const n = 46, at = i => { const a = i / n * TAU; return [K(a) * 1.9, S(a * 2) * .78]; }; for (let i = 0; i < n; i++) { const [a, b] = at(i), [c, d] = at(i + 1), l = Math.hypot(c - a, d - b); k.add(caps(.13, l), i % 2 ? '#ff6fb5' : '#ff9ccd', { x: (a + c) / 2, y: 5.55 + (b + d) / 2, z: .6, rz: Math.atan2(d - b, c - a) + PI / 2 }); } [-1.35, 1.35].forEach(x => k.add(cyl(.07, .09, .7, 8), '#25204f', { x, y: 4.55, z: .6 }));
    const b = C.part(-2.9, 5, 1.6, q => { q.add(ball(.62, 20, 14), '#b9c6d2'); for (let i = 0; i < 8; i++) { const f = (i + .5) / 8 * PI, R = S(f) * .625, m = Math.max(4, Math.round(R * 24)); for (let j = 0; j < m; j++) { const a = j * TAU / m; q.add(rbox(.13, .14, .03, .008), ['#fff', '#ffd0ea', '#cfe9ff', '#fff3c4'][(i + j) % 4], { x: K(a) * R, y: K(f) * .625, z: S(a) * R, ry: PI / 2 - a }); } } }); k.add(cyl(.05, .06, .9, 8), '#25204f', { x: -2.9, y: 4.4, z: 1.6 }); C.tick.push(t => { b.rotation.y = t * .9; });
  } },
  6: { n: '벌집 클라이밍장', s: '클라이밍장', icon: ['⬢', '#d98a12'], at: [17.5, -18], w: 7, say: '벌집 모양 손잡이를 잡고 꼭대기까지 올라가 종을 울려 보세요!', act: '벽을 한 번 오르면', make: (k, C) => {
    const hex = (r, h) => new T.CylinderGeometry(r, r, h, 6), big = g => g.rotateY(PI / 6);   // 큰 육각기둥은 모서리가 아니라 평평한 면이 앞에 오게 돌립니다. 간판이 그 면 앞에 걸립니다
    k.add(big(hex(3.1, 5.4)), '#ffc857', { y: 2.75, z: -.1, top: '#ffe29a' }); k.add(big(hex(3.3, .34)), '#c9801f', { y: .18, z: -.1 }); k.add(big(hex(3.35, .3)), '#c9801f', { y: 5.5, z: -.1 }); k.add(big(new T.ConeGeometry(3.3, 1.5, 6)), '#e8941c', { y: 6.35, z: -.1, top: '#ffc857' }); k.add(ball(.26, 14, 10), white, { y: 7.2, z: -.1 });
    k.add(rbox(3.7, 2.9, .9, .1), '#fff3d6', { y: 1.45, z: 2.2 }); k.add(rbox(4, .24, 1.2, .08), '#c9801f', { y: 2.98, z: 2.2 }); door(k, C, '#c9801f', F + .08); sign(C, '벌집 클라이밍장', 3.7, 3.52, F + .1, '#7a4a12', '#ffe9a8');
    /* 바깥벽의 벌집 손잡이와 줄 */
    const HC = [coral, blue, '#5cb04f', pink, white, vio]; [-1, 1].forEach(s => { for (let i = 0; i < 9; i++) { const y = .8 + i * .52, u = (i % 2 ? .42 : -.3) + S(i * 2.2) * .22; k.at(s * 2.28, y, 1.28, s * .5236 * 2, 1, q => q.add(hex(.19, .16), HC[(i + (s > 0 ? 2 : 0)) % 6], { x: u, z: .16, rx: PI / 2, top: '#ffffff' })); } });
    for (let i = 0; i < 7; i++) k.add(hex(.3, .1), i % 2 ? '#e8941c' : '#ffdf8f', { x: -1.2 + i * .4, y: 4.55 + (i % 2) * .24, z: 2.6, rx: PI / 2, s: .76 });
    const bell = C.part(2.35, 5.25, 2.1, q => { q.add(cone(.34, .5, 18), yel, { y: -.32, top: '#ffe9a8' }); q.add(ball(.08, 10, 8), ink, { y: -.6 }); q.add(cyl(.03, .03, .16, 6), ink, { y: 0 }); }); C.tick.push(t => { bell.rotation.z = S(t * 2.4) * .22; });
  } },
  7: { n: '파이 수영장', s: '수영장', icon: ['≈', '#1fa3c4'], at: [-17.5, -18], say: '동그란 수영장이에요! 한 바퀴 헤엄치거나 튜브를 타고 둥둥 떠 보세요.', act: '수영을 한 번 하면', make: (k, C) => {
    k.add(cyl(3.3, 3.4, 2.7, 48), '#f4fbfd', { y: 1.4, z: -.4, sz: .88 }); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, w = S(i * TAU / 8) * .16; k.add(ball(1, 8, 6), i % 2 ? '#2fb3d6' : '#58cbe6', { x: K(a) * 3.34, y: .7 + w, z: -.4 + S(a) * 2.95, sx: .32, sy: .34, sz: .3 }); } k.add(torus(3.32, .13, 10, 56), '#ff8a6b', { y: 2.75, z: -.4, rx: PI / 2, sy: .88 });
    C.clear(new T.SphereGeometry(3.2, 34, 12, 0, TAU, 0, PI / 2), { color: '#a9e6f5', opacity: .42, side: T.DoubleSide }, 0, 2.76, -.4).scale.set(1, .62, .88); for (let i = 0; i < 6; i++) k.add(torus(3.2, .045, 6, 34, PI), white, { y: 2.76, z: -.4, ry: i * PI / 6, sy: .62, sz: 1 });
    k.add(rbox(3.7, 2.9, 1.1, .12), white, { y: 1.45, z: 2.05 }); k.add(rbox(4, .24, 1.4, .08), '#ff8a6b', { y: 2.98, z: 2.05 }); door(k, C, '#1fa3c4', F + .08); sign(C, '파이 수영장', 3.4, 3.5, F + .12, '#0f6f8c', '#ffffff');
    /* 벽에 기대어 놓은 커다란 튜브 */
    k.at(-3.35, 1.02, 2.1, .5, 1, q => { for (let i = 0; i < 12; i++) q.add(torus(.72, .27, 12, 6, TAU / 12), i % 2 ? white : '#f0525f', { rz: i * TAU / 12, rx: -.2 }); }); k.at(3.15, .3, 2.3, 0, 1, q => { q.add(ball(.55, 22, 16), '#fffdf6', { y: .28 }); for (let i = 0; i < 6; i += 2) q.add(new T.SphereGeometry(.556, 8, 14, i * TAU / 6, TAU / 6), [coral, 0, yel, 0, blue][i], { y: .28, rz: .3 }); });
  } },
  8: { n: '행운 볼링장', s: '볼링장', icon: ['●', '#e8505b'], at: [26.5, -38.5], say: '공을 굴려 핀 10개를 쓰러뜨려 보세요. 스트라이크가 나올 확률은 5분의 1이에요!', act: '공을 두 번 굴리면', make: (k, C) => {
    k.add(rbox(7.2, 3.2, 4.8, .12), '#e8505b', { y: 1.7, z: .1, top: '#f98088' }); k.add(rbox(7.5, .3, 5.1, .1), '#8f2734', { y: .16, z: .1 }); k.add(rbox(7.6, .5, 5.2, .1), cream, { y: 3.35, z: .1 }); for (let i = 0; i < 12; i++) k.add(ball(.14, 10, 8), i % 2 ? yel : '#8dffd6', { x: -3.3 + i * .6, y: 3.36, z: F + .12 });
    for (let i = 0; i < 7; i++) if (Math.abs(i - 3) > 1) k.add(rbox(.36, 2.2, .1, .04), cream, { x: (i - 3) * 1.06, y: 1.6, z: F - .06 }); door(k, C, yel); [-1, 1].forEach(s => { k.add(cyl(.5, .5, .1, 28), ink, { x: s * 2.65, y: 1.7, z: F + .02, rx: PI / 2, top: '#5b6b7a' }); [[0, .16], [-.14, -.06], [.14, -.06]].forEach(([a, b]) => k.add(cyl(.07, .07, .12, 12), '#10181f', { x: s * 2.65 + a, y: 1.7 + b, z: F + .03, rx: PI / 2 })); });
    sign(C, '행운 볼링장', 3.4, 4.05, F - .1, '#7a1f2c', '#ffe17a');
    /* 지붕 위의 커다란 핀과 공 */
    const p = MV.pinGeo(20).toNonIndexed(); [[-1.9, -.4, 2.9, .1], [-.7, -1, 3.3, 0]].forEach(([x, z, h, a]) => k.at(x, 3.55, z, 0, h, q => { q.add(p, white, { rz: a }); q.add(cyl(.076, .072, .05, 20), '#e8505b', { y: .665, rz: a, x: -a * .66 }); q.add(cyl(.07, .073, .05, 20), '#e8505b', { y: .59, rz: a, x: -a * .59 }); }));
    const b = C.part(1.7, 4.55, -.2, q => { q.add(ball(1, 28, 20), '#3f6fd8', { top: '#7ba6f2' }); [[0, .2], [-.18, -.08], [.18, -.08]].forEach(([x, y]) => q.add(cyl(.09, .09, .06, 12), '#1d2f5e', { x, y: y + .1, z: .965, rx: PI / 2 })); }); C.tick.push(t => { b.rotation.x = S(t * .9) * .5; b.position.z = -.2 + S(t * .9) * .5; });
  } },
};
MV.hallOf = n => HALLS[MV.design(n).id] || null;
/* 새 소식 그림에 쓰는 겉모습 */
MV.hallOut = id => { const g = new T.Group(), k = new Kit(), put = (m, x, y, z) => { m.position.set(x, y, z); g.add(m); return m; }; HALLS[id].make(k, { tick: [], panel: (t, w, h, o) => { const m = MV.panel(t, w, h, o); g.add(m); return m; }, part: (x, y, z, fn) => { const q = new Kit(), p = new T.Group(); fn(q); p.add(q.mesh()); return put(p, x, y, z); }, clear: (geo, o, x, y, z) => put(new T.Mesh(geo, new T.MeshLambertMaterial({ transparent: true, depthWrite: false, ...o })), x, y, z) }); g.add(k.mesh()); return g; };
/* 섬에 세우기. box: 지나갈 수 없는 네모(가로, 세로) */
Object.entries(HALLS).forEach(([id, h]) => MV.MORE[id - 1].push({ hall: +id, at: h.at, r: 4, box: [(h.w || 7.6) / 2, 2.6], front: 3.4, n: h.n, s: h.s, icon: h.icon, go: `${h.n} 들어가기`, run: () => MV.game.go('f' + MV.game.village.town), make: h.make }));
})();
