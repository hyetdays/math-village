/* 눈송이: 접은 종이에 오린 자국(src/flake.js의 글자)을 그림으로 바꾸고, 프랙탈 섬의 눈송이 공방과 눈송이 나무를 만듭니다. 오리는 화면은 client/snow-ui.js */
(() => {
const MV = window.MV, T = window.THREE; if (!T || !MV.FLAKE) return; const PI = Math.PI, TAU = PI * 2, S = Math.sin, K = Math.cos, C64 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', H = PI / 12, OUT = K(PI / 6);
/* ---------- 글자 ↔ 자리 ---------- x는 -0.4~0.4, y는 -0.1~1.1 */
const en = v => { const n = Math.max(0, Math.min(4095, Math.round(v * 4095))); return C64[n >> 6] + C64[n & 63]; }, de = s => (C64.indexOf(s[0]) * 64 + C64.indexOf(s[1])) / 4095, pt = (x, y) => en((x + .4) / .8) + en((y + .1) / 1.2), at = s => [de(s) * .8 - .4, de(s.slice(2)) * 1.2 - .1];
const parse = code => ({ paper: +code[0], cuts: code.slice(1).split('.').filter(Boolean).map(c => c[0] === '~' ? { p: c.slice(1).match(/.{4}/g).map(at) } : { k: c[0], at: at(c.slice(1, 5)), s: +c[5] }) });
const write = o => o.paper + o.cuts.map(c => '.' + (c.p ? '~' + c.p.map(p => pt(...p)).join('') : c.k + pt(...c.at) + c.s)).join('');
/* ---------- 모양 ---------- g: 한 칸이 종이의 반지름인 캔버스 좌표(위가 바깥) */
const SIZE = [.028, .045, .068], stamp = (g, k, x, y, r) => {
  if (k === 'a') g.arc(x, -y, r, 0, TAU);
  else if (k === 'b') { g.moveTo(x, -y - r * 1.15); g.lineTo(x + r, -y + r * .75); g.lineTo(x - r, -y + r * .75); g.closePath(); }
  else if (k === 'c') { g.moveTo(x, -y - r * 1.7); g.bezierCurveTo(x + r * .35, -y - r * .8, x + r, -y - r * .3, x + r, -y + r * .2); g.arc(x, -y + r * .2, r, 0, PI); g.bezierCurveTo(x - r, -y - r * .3, x - r * .35, -y - r * .8, x, -y - r * 1.7); g.closePath(); }
  else if (k === 'd') { g.moveTo(x, -y + r * 1.2); g.bezierCurveTo(x - r * 1.7, -y - r * .1, x - r * .95, -y - r * 1.35, x, -y - r * .5); g.bezierCurveTo(x + r * .95, -y - r * 1.35, x + r * 1.7, -y - r * .1, x, -y + r * 1.2); g.closePath(); }
  else { g.moveTo(x, -y - r * 1.5); g.lineTo(x + r * .8, -y); g.lineTo(x, -y + r * 1.5); g.lineTo(x - r * .8, -y); g.closePath(); }
}, trace = (g, c) => { if (c.p) { c.p.forEach(([x, y], i) => (i ? g.lineTo(x, -y) : g.moveTo(x, -y))); g.closePath(); } else stamp(g, c.k, c.at[0], c.at[1], SIZE[c.s]); };
/* 접은 종이의 가장자리: 왼쪽 접은 선은 1, 오른쪽 접은 선은 cos 30°라서 펼치면 정육각형입니다. e는 틈이 보이지 않게 살짝 넓히는 각 */
const wedge = (g, e = 0) => { g.moveTo(0, 0); g.lineTo(-S(H + e), -K(H + e)); g.lineTo(S(H + e) * OUT, -K(H + e) * OUT); g.closePath(); };
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), pool = new Map();
/* 접은 종이 한 장을 오린 그림 */
const piece = (o, R) => { const c = canvas(Math.ceil(R * .62), Math.ceil(R * 1.06)), g = c.getContext('2d'); g.translate(c.width / 2, R * 1.03); g.scale(R, R); g.fillStyle = MV.FLAKE.paper[o.paper]; g.beginPath(); wedge(g, .006); g.fill(); g.globalCompositeOperation = 'destination-out'; o.cuts.forEach(q => { g.beginPath(); trace(g, q); g.fill(); }); return c; };
/* 떨어져 나간 조각 지우기: 가장 큰 덩어리만 남깁니다 */
const loose = (c, R) => { const n = 180, m = canvas(n, n), g = m.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data, lab = new Int32Array(n * n), st = []; let k = 0, best = 0, big = 0; for (let i = 0; i < n * n; i++) { if (lab[i] || d[i * 4 + 3] < 110) continue; k++; let s = 0; st.push(i); lab[i] = k; while (st.length) { const j = st.pop(), x = j % n; s++; [[x > 0, j - 1], [x < n - 1, j + 1], [j >= n, j - n], [j < n * n - n, j + n]].forEach(([q, t]) => { if (q && !lab[t] && d[t * 4 + 3] >= 110) { lab[t] = k; st.push(t); } }); } if (s > big) { big = s; best = k; } } if (k < 2) return 0; const q = c.getContext('2d'), u = c.width / n; q.save(); q.setTransform(1, 0, 0, 1, 0, 0); let lost = 0; for (let i = 0; i < n * n; i++) if (lab[i] && lab[i] !== best) { lost++; q.clearRect((i % n - .6) * u, (Math.floor(i / n) - .6) * u, u * 2.2, u * 2.2); } q.restore(); return lost; };
/* 펼친 눈송이. n: 지금까지 펼친 겹의 수(1~12, 소수면 펼치는 중) */
const open = (code, size, n = 12, soft = 1) => {
  const o = typeof code === 'string' ? parse(code) : code, R = size / 2 * .97, p = piece(o, R), c = canvas(size, size), g = c.getContext('2d'), w = p.width, h = R * 1.03; g.translate(size / 2, size / 2); g.rotate(H * Math.min(1, n / 12)); /* 다 펼치면 접은 선이 똑바로 섭니다 */
  for (let i = 0; i < 12; i++) { const u = Math.max(0, Math.min(1, n - i)); if (i && !u) break; g.save(); g.rotate((i - 1 + u) * TAU / 12); if (i % 2) g.scale(-1, 1); g.drawImage(p, -w / 2, -h); g.restore(); }
  if (n >= 12) loose(c, R); if (soft) { /* 접었던 자국: 한 칸 걸러 조금 어둡게 */ g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 12 && i < n; i++) { g.save(); g.rotate(i * TAU / 12); g.beginPath(); g.moveTo(0, 0); g.lineTo(-S(H) * R * 1.1, -K(H) * R * 1.1); g.lineTo(S(H) * R * 1.1, -K(H) * R * 1.1); g.closePath(); g.fillStyle = i % 2 ? 'rgba(70,120,170,.13)' : 'rgba(255,255,255,.10)'; g.fill(); g.restore(); } } return c;
};
const pic = (code, size = 160) => { const k = size + code; let u = pool.get(k); if (!u) { u = open(code, size).toDataURL(); if (pool.size > 120) pool.delete(pool.keys().next().value); pool.set(k, u); } return u; };
/* 처음부터 보여 줄 견본. arm: 왼쪽 접은 선을 따라 줄기를 남기고 [아래, 위] 사이를 비스듬히 파냅니다(o 줄기의 반너비, s 가지가 올라간 만큼) */
const arm = (l, o = .06, s = .2) => l.map(([a, b]) => ({ p: [[-.268 * b + o, b], [-.268 * a + o, a], [.32, a + s], [.32, b + s]] })), nick = (y, w = .05, d = .06) => ({ p: [[-.268 * y - .06, y + w + .02], [-.268 * y + d, y], [-.268 * y - .06, y - w + .02]] });
const SAMPLE = [
  { paper: 0, cuts: [...arm([[.86, 1.08], [.62, .79], [.40, .55], [.22, .33]], .05, .16), nick(.94, .03, .04), nick(.7, .03, .04)] },
  { paper: 1, cuts: [{ p: [[-.1, 1.08], [.02, .7], [.12, .74], [.3, 1.08]] }, ...arm([[.5, .62], [.3, .42]], .07, .06), { k: 'e', at: [-.13, .82], s: 1 }, nick(.52, .05, .05), { k: 'a', at: [0, .2], s: 0 }] },
  { paper: 2, cuts: [{ p: [[-.3, 1.08], [-.24, .84], [-.14, .92], [-.02, .94], [.1, .9], [.2, .8], [.32, 1.08]] }, { k: 'd', at: [-.02, .76], s: 2 }, { p: [[.3, .7], [.08, .56], [.24, .46]] }, nick(.6, .07, .09), { k: 'c', at: [0, .4], s: 1 }, { k: 'a', at: [0, .24], s: 0 }] },
  { paper: 0, cuts: [...arm([[.74, 1.08], [.46, .66], [.26, .39]], .09, .02), nick(.88, .05, .06), nick(.56, .05, .06), { k: 'a', at: [-.05, .2], s: 0 }] },
  { paper: 5, cuts: [{ p: [[-.16, 1.08], [-.1, .86], [.04, .8], [.12, .62], [.32, .7], [.32, 1.08]] }, { k: 'c', at: [-.12, .74], s: 2 }, { k: 'e', at: [.03, .56], s: 2 }, nick(.5, .06, .07), { p: [[.2, .44], [.02, .34], [.14, .26]] }] },
  { paper: 3, cuts: [{ p: [[-.32, 1.08], [-.2, .9], [-.02, .86], [.1, .7], [.3, .72], [.3, 1.08]] }, { k: 'b', at: [-.06, .68], s: 2 }, { k: 'a', at: [.07, .52], s: 1 }, nick(.54, .06, .06), { k: 'e', at: [-.01, .38], s: 1 }, { k: 'c', at: [0, .22], s: 0 }] },
].map(write);
MV.SNOW = { parse, write, wedge, trace, piece, open, pic, SIZE, SAMPLE, H, OUT };

/* ---------- 눈송이 공방과 눈송이 나무 ---------- 가지가 세 갈래로 세 번 갈라져서 끝이 3 × 3 × 3 = 27개. 끝마다 모두가 오린 눈송이가 하나씩 걸립니다 */
const { Kit, ball, cone, cyl, torus, rbox, lerp } = MV, { rod } = MV.isleKit, WOOD = '#8f5a3d', dark = '#6d3f27', honey = '#c98f5f', ice = '#dff1fb', iceT = '#ffffff', blue = '#4aa3d8', coral = '#ff6f59', TX = 1.75, TZ = -.1;
const tips = (() => { const L = [], go = (p, d, len, r, n, out) => { const q = [p[0] + d[0] * len, p[1] + d[1] * len, p[2] + d[2] * len]; out.push([p, q, r]); if (!n) { L.push(q); return; } const a0 = n * 1.1; for (let i = 0; i < 3; i++) { const a = a0 + i * TAU / 3, sp = .82, ux = [1, 0, 0], vx = [0, 0, 1], e = [d[0] * .55 + (ux[0] * K(a) + vx[0] * S(a)) * sp, d[1] * .55 + .12 * n, d[2] * .55 + (ux[2] * K(a) + vx[2] * S(a)) * sp], m = Math.hypot(...e); go(q, e.map(v => v / m), len * .66, r * .6, n - 1, out); } }, rods = []; go([TX, .2, TZ], [0, 1, 0], 1.9, .17, 3, rods); L.sort((a, b) => b[2] - b[1] * .3 - a[2] + a[1] * .3); /* 앞쪽 가지부터 */ return { L, rods }; })();
let hang = null; MV.flakeTree = codes => hang?.(codes);
const hut = (k, C) => {
  k.add(cyl(3.3, 3.5, .16, 40), '#c3dbe9', { y: .08, top: '#f4fbff' }); k.add(torus(3.32, .07, 6, 48), '#9cc7df', { y: .15, rx: PI / 2 }); /* 오두막 */ k.at(-1.45, 0, -.55, 0, 1, k => {
    k.add(rbox(3.1, .3, 2.4, .08), '#b9c9d6', { y: .3 }); k.add(rbox(2.8, 1.9, 2.0, .06), honey, { y: 1.35, top: '#dba873' }); for (let i = 0; i < 6; i++) k.add(rbox(2.86, .05, 2.06, .02), '#a9683f', { y: .62 + i * .31 }); [-1.4, 1.4].forEach(x => [-1, 1].forEach(z => k.add(cyl(.11, .11, 1.95, 10), WOOD, { x, y: 1.35, z })));
    [1, -1].forEach(s => { k.add(rbox(2.25, .16, 2.9, .06), '#5f8fb5', { x: s * .86, y: 2.86, rz: s * -.72, top: '#ffffff' }); }); k.add(rbox(.3, .16, 2.95, .06), iceT, { y: 3.58 });
    [1, -1].forEach(s => { const g = new T.Shape(); g.moveTo(-1.35, 0); g.lineTo(1.35, 0); g.lineTo(0, 1.18); g.closePath(); k.add(new T.ExtrudeGeometry(g, { depth: .08, bevelEnabled: false }), '#e9d2ad', { y: 2.28, z: s > 0 ? .98 : -1.06 }); });
    k.add(rbox(.78, 1.3, .1, .05), '#3f7f9f', { x: -.75, y: 1.1, z: 1.02 }); k.add(ball(.05, 8, 6), '#ffd34f', { x: -.5, y: 1.08, z: 1.1 }); /* 창과 작업대 */ k.add(rbox(1.3, .95, .08, .03), iceT, { x: .6, y: 1.55, z: 1.02 }); k.add(rbox(1.14, .8, .08, .02), '#ffe6a3', { x: .6, y: 1.55, z: 1.05 }); k.add(rbox(.05, .8, .1, .01), iceT, { x: .6, y: 1.55, z: 1.07 }); k.add(rbox(1.5, .1, .5, .03), dark, { x: .6, y: .98, z: 1.28, top: honey }); [0, 1, 2].forEach(i => k.add(rbox(.3, .03, .26, .01), ['#ffffff', '#cfe9ff', '#ffd9e6'][i], { x: .2 + i * .1, y: 1.05 + i * .03, z: 1.3, ry: i * .3 }));
    k.add(cyl(.14, .16, .8, 10), '#c4574a', { x: .8, y: 3.6, z: -.5 }); k.add(rbox(.42, .12, .42, .04), iceT, { x: .8, y: 4.02, z: -.5 });
  });
  /* 지붕 위의 커다란 가위: 쉬지 않고 싹둑거립니다 */ const cutr = s => C.part(-1.45, 4.25, .55, k => { k.at(0, 0, 0, 0, 1, k => { k.add(rbox(.15, 1.25, .06, .03), '#dfe8ee', { x: 0, y: .62 }); k.add(torus(.24, .075, 9, 22), coral, { x: s * .16, y: -.32 }); }); if (s > 0) k.add(cyl(.07, .07, .16, 12), '#ffd34f', { rx: PI / 2 }); }), A = cutr(1), B = cutr(-1); C.tick.push(t => { const a = .2 + .16 * Math.max(0, S(t * 5)) * (S(t * .7) > 0 ? 1 : 0); A.rotation.z = -a; B.rotation.z = a; });
  C.panel(MV.canvasTex(560, 150, (g, w, h) => { g.fillStyle = '#fffdf6'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 34); g.fill(); g.strokeStyle = '#4aa3d8'; g.lineWidth = 8; g.stroke(); g.fillStyle = '#2b5f86'; g.font = `88px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('눈송이 공방', w / 2, h / 2 + 6); }), 2.1, .56, { x: -1.45, y: 2.55, z: .6, clear: 1 });
  /* 나무 */ tips.rods.forEach(([a, b, r]) => rod(k, a, b, r, ice)); tips.L.forEach(p => k.add(ball(.07, 8, 6), iceT, { x: p[0], y: p[1], z: p[2] })); k.add(cone(.62, .5, 12), ice, { x: TX, y: .42, z: TZ, top: iceT });
  /* 걸린 눈송이: 그림 한 장(6 × 5칸)을 나누어 쓰는 네모 27장 */ const n = MV.FLAKE.tree, P = new Float32Array(n * 12), U = new Float32Array(n * 8), I = [], cell = 170; for (let i = 0; i < n; i++) { const c = i % 6, r = Math.floor(i / 6), u0 = c / 6, u1 = (c + 1) / 6, v1 = 1 - r / 5, v0 = 1 - (r + 1) / 5; U.set([u0, v1, u1, v1, u0, v0, u1, v0], i * 8); I.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4 + 1, i * 4 + 2, i * 4 + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(I); let shown = 0; const tex = MV.canvasTex(cell * 6, cell * 5, () => {}), m = new T.Mesh(g, new T.MeshBasicMaterial({ map: tex, alphaTest: .4, side: T.DoubleSide })); m.frustumCulled = false; C.add(m); m.position.set(C.x, 0, C.z);
  hang = codes => { const l = codes.slice(0, n); shown = l.length; tex.userData.redraw((c, w, h) => { c.clearRect(0, 0, w, h); l.forEach((s, i) => c.drawImage(open(s, cell - 6), (i % 6) * cell + 3, Math.floor(i / 6) * cell + 3)); }); }; hang(MV.flakesNow?.() || SAMPLE);
  C.tick.push(t => { for (let i = 0; i < n; i++) { const p = tips.L[i], s = i < shown ? .4 : 0, a = t * (.35 + (i % 5) * .07) * (i % 2 ? 1 : -1) + i, x = K(a) * s, z = S(a) * s, y = p[1] - .16 - s + S(t * 1.1 + i) * .02; P.set([p[0] - x, y + s, p[2] - z, p[0] + x, y + s, p[2] + z, p[0] - x, y - s, p[2] - z, p[0] + x, y - s, p[2] + z], i * 12); } g.attributes.position.needsUpdate = true; });
  return [[-2.3, -.7, 1.1], [-.7, -.7, 1.1], [TX, TZ, .55]];
};
/* ---------- 집에 거는 눈송이 창 ---------- 밤하늘이 보이는 창에 내가 고른 눈송이 세 장이 걸립니다(집 자료의 sn). 아직 고르지 않았으면 견본 */
const skin = new Map(), mat = code => { let m = skin.get(code); if (!m) { const t = new T.CanvasTexture(open(code, 256)); t.colorSpace = T.SRGBColorSpace; m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .3 }); if (skin.size > 90) skin.delete(skin.keys().next().value); skin.set(code, m); } return m; }, HUNG = [[-.42, .1, .5], [.02, -.2, .56], [.44, .16, .46]];
MV.hangFlakes = (m, l) => HUNG.forEach((_, i) => { const q = m.getObjectByName('sn' + i); if (q) q.material = mat(l?.[i] || (l?.length ? l[i % l.length] : SAMPLE[i])); });
const goods = [
  { id: 'snowin', n: '눈송이 창', p: 30, c: 3, w: 1.6, y: 2.4, wall: 1, flakes: 1, /* 열기 전에는 가게에 나오지 않게 */ get s() { return MV.snowOpen() ? undefined : [13, 13]; }, make: (k, add) => {
    [[0, .69, 1.56, .12], [0, -.69, 1.56, .12], [-.72, 0, .12, 1.4], [.72, 0, .12, 1.4]].forEach(([x, y, w, h]) => k.add(rbox(w, h, .12, .03), '#ffffff', { x, y, z: .06, top: '#ffffff' })); k.add(rbox(1.7, .1, .24, .04), '#f3e2c4', { y: -.78, z: .12, top: '#fff6e2' });
    add(MV.panel(MV.canvasTex(320, 300, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#234a86'); d.addColorStop(1, '#6f9fd2'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 34; i++) { g.globalAlpha = .35 + (i % 4) * .16; g.beginPath(); g.arc((i * 83) % w, (i * 59) % h, 1.2 + i % 3, 0, 7); g.fill(); } g.globalAlpha = 1; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * .3, h * .78, w * .62, h * .9); g.quadraticCurveTo(w * .85, h * .98, w, h * .84); g.lineTo(w, h); g.fill(); }), 1.36, 1.28, { z: .035 }));
    HUNG.forEach(([x, y, s], i) => { k.add(cyl(.006, .006, .62 - y - s * .42, 5), '#ffffff', { x, y: (.62 + y + s * .42) / 2, z: .09 }); const m = new T.Mesh(new T.PlaneGeometry(s, s), mat(SAMPLE[i])); m.position.set(x, y, .1 + i * .004); m.name = 'sn' + i; add(m); }); } },
];
/* 문 여는 날: 1월 3일 0시(찜질방 같은 시설이 막 완성됐으면 하루 뒤, 늦어도 5일). 서버도 같은 규칙으로 막습니다 */
MV.snowTry = (() => { try { return sessionStorage.getItem('snow-try') === '1'; } catch { return false; } })(); MV.snowOpen = () => MV.snowTry || MV.flakeOpen(Date.now() + (MV.clockGap || 0), MV.net?.work?.d || []);
MV.snowSpot = { snow: 1, at: [-20.4, 13.2], r: 3.2, n: '눈송이 공방', icon: ['눈', blue], front: 1.5, warm: 1, go: '눈송이 공방', say: ['눈송이 공방', '종이를 접어 오리면 나만의 눈송이가 나와요. 모두가 오린 눈송이는 눈송이 나무에 걸려요.'], run: () => MV.snowShop?.(), make: hut };
/* 열린 다음에야 섬에 나타납니다. 켜 둔 화면에서도 때가 되면 나타납니다(client/snow-ui.js) */
let up = false; MV.snowUp = () => { if (up || !MV.snowOpen()) return up; up = true; MV.MORE[3].push(MV.snowSpot); return true; }; MV.addGoods(goods, MV.FLAKE.open);   // 소품은 늘 알고 있어야 합니다. 모르는 소품은 집 자료를 다듬을 때 지워집니다
if (MV.snowTry) MV.snowUp();
})();
