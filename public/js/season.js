/* 계절: 달력, 풍경 색, 날리는 눈·꽃잎·낙엽, 광장 장식
 * 계절은 한국 날짜로 정합니다. 주소 뒤에 ?계절=봄 을 붙이면 내 화면에서만 그 계절을 미리 볼 수 있습니다. */
(() => {
const MV = window.MV || window, T = window.THREE, PI = Math.PI;

/* ---------- 달력 ---------- */
MV.SEASONS = { spring: { n: '봄', m: [3, 5] }, summer: { n: '여름', m: [6, 8] }, autumn: { n: '가을', m: [9, 11] }, winter: { n: '겨울', m: [12, 2] } };
MV.clockGap = 0;   // 서버 시각 - 이 기기의 시각
let fake = 0; try { const s = new URLSearchParams(location.search), w = s.get('계절') || s.get('season'); fake = +s.get('달') || { 봄: 4, 여름: 7, 가을: 10, 겨울: 12, spring: 4, summer: 7, autumn: 10, winter: 12 }[w] || 0; } catch {}
MV.preview = fake > 0; MV.setMonth = m => { fake = m; };
MV.monthOf = t => new Date(t + 324e5).getUTCMonth() + 1; MV.month = () => fake || MV.monthOf(Date.now() + MV.clockGap);
MV.season = (m = MV.month()) => m > 2 && m < 6 ? 'spring' : m > 5 && m < 9 ? 'summer' : m > 8 && m < 12 ? 'autumn' : 'winter';
/* 소품의 s는 [처음 파는 달, 마지막으로 파는 달]. 없으면 늘 팝니다. */
MV.inMonths = (s, m) => !s || (s[0] <= s[1] ? m >= s[0] && m <= s[1] : m >= s[0] || m <= s[1]);
MV.onSale = (it, m = MV.month()) => MV.inMonths(it.s, m);
/* 이번 계절 상품인데 아직 나오지 않은 것 */
MV.soon = (it, m = MV.month()) => !!it.s && it.s[0] < 13 && !MV.onSale(it, m) && MV.season(it.s[0]) === MV.season(m);
MV.isNew = (it, m = MV.month()) => !!it.s && it.s[0] === m;
if (!T) return;
const { Kit, ball, cone, cyl, caps, torus, rbox } = MV;

/* ---------- 풍경 색 ----------
 * A·B: 나뭇잎의 두 가지 색(어두운 쪽, 밝은 쪽). 나무마다 섞이는 정도가 다릅니다. land: 땅, snow: 쌓인 눈
 * 섬의 warm: 겨울에도 따뜻한 섬(확률 섬), snow: 늘 눈이 있는 섬(프랙탈 섬)
 * all: 분홍·노란 나무도 물들이기, blend: 다른 섬의 색에 계절 색을 섞는 정도 [잎, 땅] */
const PAL = {
  spring: { leaf: 1, all: 0, snow: 0, A: ['#e58fb0', '#ffdbe7'], B: ['#62b04c', '#c0e97f'], land: ['#7fc957', '#a3df74'], blend: [.35, .2], fall: 'petal' },
  summer: { leaf: 0, all: 0, snow: 0, A: ['#3f9a47', '#8fd460'], B: ['#3f9a47', '#8fd460'], land: ['#79c252', '#8fd467'], blend: [0, 0], fall: 'fly' },
  autumn: { leaf: 1, all: 1, snow: 0, A: ['#bb3f1e', '#f08a3c'], B: ['#d8941c', '#ffd95e'], land: ['#a2b14e', '#c2cb6d'], blend: [.85, .5], fall: 'leaf' },
  winter: { leaf: 1, all: 1, snow: 1, A: ['#4c8b78', '#a9d6c7'], B: ['#6797ad', '#cfe5ed'], land: ['#c3d6e8', '#e3eef9'], blend: [.3, .93], fall: 'snow' },
};
const c1 = new T.Color(), mixC = (a, b, t) => '#' + c1.set(a).lerp(new T.Color(b), t).getHexString();
MV.scape = (n, se = MV.season()) => {
  const I = MV.isle(n), leaf = I.leaf, P = I.warm && se === 'winter' ? { ...PAL.summer, fall: 'petal' } : PAL[se];   // warm: 귤 농장이 있는 확률 섬은 겨울에도 눈이 오지 않습니다
  if (!leaf) return { ...P, on: P.leaf, pine: 0, landOn: 1 };
  const w = (q, k) => q.map((c, i) => mixC(leaf[i], c, k)), soft = q => q.map((c, i) => mixC(c, '#ffffff', i ? .35 : .22)); return { on: 1, pine: 1, all: P.all && se === 'winter' ? 1 : 0, snow: Math.max(P.snow, I.snow || 0), A: leaf, B: se === 'spring' ? soft(leaf) : w(se === 'winter' ? P.A : P.B, P.blend[0]), land: I.land.map((c, i) => mixC(c, P.land[i], P.blend[1])), landOn: 1, fall: P.snow ? 'snow' : I.fall || P.fall };
};

/* ---------- 바깥에 있는 것들의 재질 ----------
 * kind: tree 나무 / leaf 초록 부분만 / land 땅 / lot 공터 / '' 눈만. dust: 평평한 바닥에 눈이 얼룩덜룩 쌓이는 정도, thin: 지붕 색이 보이도록 눈을 군데군데만 */
const U = { uOn: { value: 0 }, uLandOn: { value: 1 }, uPine: { value: 0 }, uAll: { value: 0 }, uSnow: { value: 0 }, uA0: { value: new T.Color() }, uA1: { value: new T.Color() }, uB0: { value: new T.Color() }, uB1: { value: new T.Color() }, uL0: { value: new T.Color() }, uL1: { value: new T.Color() } };
MV.setScape = q => { U.uOn.value = q.on; U.uPine.value = q.pine; U.uAll.value = q.all; U.uSnow.value = q.snow; U.uLandOn.value = q.landOn; [['uA', q.A], ['uB', q.B], ['uL', q.land]].forEach(([k, v]) => v.forEach((c, i) => U[k + i].value.set(c))); };
const PAINT = {
  tree: `float green = smoothstep(0.05, 0.13, c.g - max(c.r, c.b)), pine = smoothstep(0.03, 0.07, c.b - c.r); green *= mix(1.0, uPine, pine);
    float other = uAll * smoothstep(0.2, 0.24, c.g) * smoothstep(0.35, 0.5, c.r); float l = clamp((dot(c, vec3(0.3, 0.6, 0.1)) - 0.15) / 0.34, 0.0, 1.0), v = vTone;
    diffuseColor.rgb = mix(c, mix(mix(uA0, uA1, l), mix(uB0, uB1, l), v), uOn * max(green, other));`,
  leaf: `float green = smoothstep(0.05, 0.13, c.g - max(c.r, c.b)); diffuseColor.rgb = mix(c, mix(uB0, uB1, clamp((dot(c, vec3(0.3, 0.6, 0.1)) - 0.15) / 0.34, 0.0, 1.0)), uOn * green);`,
  land: `float green = smoothstep(0.05, 0.13, c.g - max(c.r, c.b)); diffuseColor.rgb = mix(c, mix(uL0, uL1, clamp((dot(c, vec3(0.3, 0.6, 0.1)) - 0.36) / 0.16, 0.0, 1.0)), uLandOn * green);`,
  lot: `float green = smoothstep(0.05, 0.13, c.g - max(c.r, c.b)); diffuseColor.rgb = mix(c, mix(uL1, vec3(1.0), 0.12 + 0.2 * clamp((dot(c, vec3(0.3, 0.6, 0.1)) - 0.56) / 0.08, 0.0, 1.0)), uLandOn * green);`,
  '': '',
};
const NOISE = `float mvH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float mvN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mvH(i), mvH(i + vec2(1.0, 0.0)), f.x), mix(mvH(i + vec2(0.0, 1.0)), mvH(i + vec2(1.0, 1.0)), f.x), f.y); }`;
/* 가벼운 기기를 위해, 얼룩은 될 수 있으면 꼭짓점에서 한 번만 계산하고 눈이 없는 계절에는 눈 계산을 건너뜁니다. */
MV.outdoor = (m, kind = '', dust = 0, thin = 0) => {
  if (MV.low > 1) return m;
  const was = m.onBeforeCompile, mine = was && was !== T.Material.prototype.onBeforeCompile, ground = kind === 'land' || kind === 'lot', spot = dust || thin;
  m.onBeforeCompile = (s, g) => {
    if (mine) was.call(m, s, g); Object.assign(s.uniforms, U);
    if (!ground) s.vertexShader = s.vertexShader.replace('void main() {', `varying float vUp, vTone; ${spot ? 'varying vec3 vWp;' : ''} uniform float uSnow;\n${NOISE}\nvoid main() {`).replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 w = (modelMatrix * vec4(position, 1.0)).xyz; ${spot ? 'vWp = w;' : ''} vTone = ${kind === 'tree' ? 'smoothstep(0.38, 0.62, mvN(w.xz * 0.17 + 3.7))' : '0.0'};
        vUp = ${dust ? '1.0' : 'uSnow > 0.0 ? normalize(mat3(modelMatrix) * normal).y + (mvN(w.xz * 1.7 + w.y) - 0.5) * 0.34 - 1.0 + smoothstep(0.02, 0.12, w.y) : 0.0'}; }`);
    s.fragmentShader = s.fragmentShader.replace('void main() {', `${ground ? '' : 'varying float vUp, vTone;'} ${spot ? `varying vec3 vWp;\n${NOISE}\n` : ''} uniform float uOn, uLandOn, uPine, uAll, uSnow; uniform vec3 uA0, uA1, uB0, uB1, uL0, uL1;
      void main() {`).replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 c = diffuseColor.rgb; ${PAINT[kind]}
        ${ground ? '' : `if (uSnow > 0.0) { float s = uSnow * ${dust ? `${dust.toFixed(2)} * smoothstep(0.42, 0.7, mvN(vWp.xz * 0.55) * 0.65 + mvN(vWp.xz * 1.9) * 0.35)` : `smoothstep(0.5, 0.74, vUp)${thin ? ' * smoothstep(0.4, 0.62, mvN(vWp.xz * 0.8 + vWp.y * 0.9 + 1.3) * 0.7 + mvN(vWp.xz * 2.3) * 0.3)' : ''}`}; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.76, 0.84, 0.95), s * 0.96); }`} }`);
  };
  m.customProgramCacheKey = () => `out-${kind}-${dust}-${thin}${mine ? '-see' : ''}`; return m;
};
/* 바깥에 놓는 조각 모음의 기본 재질. 캐릭터와 집 안 소품에는 눈이 쌓이지 않도록 따로 씁니다. */
let outP; MV.outPaint = () => outP ||= MV.outdoor(MV.paint().clone());

/* ---------- 날리는 것들 ---------- 자리 계산은 모두 그래픽 장치가 합니다 */
const dot = f => MV.canvasTex(64, 64, g => f(g));
const FALL = {
  snow: { n: 420, size: .2, fall: 1.05, sway: .35, c: ['#ffffff', '#eef6ff'], tex: () => dot(g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 30); q.addColorStop(0, '#fff'); q.addColorStop(.55, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }) },
  petal: { n: 130, size: .26, fall: .62, sway: .7, c: ['#ffc4d8', '#fff0f5'], tex: () => dot(g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(32, 58); g.bezierCurveTo(4, 40, 8, 10, 26, 8); g.lineTo(32, 15); g.lineTo(38, 8); g.bezierCurveTo(56, 10, 60, 40, 32, 58); g.fill(); }) },
  leaf: { n: 105, size: .36, fall: .8, sway: .8, c: ['#d9541f', '#ffc83d'], tex: () => dot(g => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * PI * 2, r = 17 + 11 * Math.pow(Math.abs(Math.cos(a * 2.5)), .7); g.lineTo(32 + Math.sin(a) * r, 29 - Math.cos(a) * r); } g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(32, 36); g.lineTo(32, 62); g.stroke(); }) },
  fly: { n: 210, size: .62, fall: 0, sway: .5, night: 1, c: ['#d8ff6a', '#ffe96a'], tex: () => dot(g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 31); q.addColorStop(0, '#fff'); q.addColorStop(.18, 'rgba(255,255,255,.95)'); q.addColorStop(.4, 'rgba(255,255,255,.32)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }) },
};
MV.buildFall = () => {
  const N = 420, r = MV.seeded(31), g = new T.BufferGeometry(), P = new Float32Array(N * 3), Q = new Float32Array(N * 4); for (let i = 0; i < N * 3; i++) P[i] = r(); for (let i = 0; i < N * 4; i++) Q[i] = r();
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('rnd', new T.BufferAttribute(Q, 4)); const tex = {}, size = new T.Vector2();
  const u = { t: { value: 0 }, box: { value: 36 }, hgt: { value: 15 }, size: { value: .2 }, fall: { value: 1 }, sway: { value: .3 }, focus: { value: new T.Vector3() }, px: { value: 800 }, map: { value: null }, c0: { value: new T.Color() }, c1: { value: new T.Color() }, lit: { value: 1 }, alpha: { value: 1 }, blink: { value: 0 } };
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 rnd; uniform float t, box, hgt, size, fall, sway, px, blink; uniform vec3 focus; varying float vA, vR, vC;
      void main() { vec3 b = vec3(box, hgt, box), w = position * b; float k = 0.7 + 0.6 * rnd.x, a = t * (0.5 + rnd.y) + rnd.z * 6.283;
        w += vec3(sway * t * 0.7 + sin(a) * sway * 1.5, -fall * t * k, sway * t * 0.2 + cos(a * 0.8) * sway * 1.2);
        vec3 p; p.xz = focus.xz + mod(w.xz - focus.xz + b.xz * 0.5, b.xz) - b.xz * 0.5; p.y = blink > 0.5 ? 0.5 + position.y * 2.4 + sin(a * 0.7) * 0.4 : mod(w.y, hgt);
        vec2 e = abs(p.xz - focus.xz) / box; vA = (1.0 - smoothstep(0.36, 0.5, max(e.x, e.y))) * smoothstep(0.0, 0.5, p.y) * (blink > 0.5 ? smoothstep(-0.2, 0.7, sin(t * (0.9 + rnd.y) + rnd.w * 6.283)) : 1.0);
        vR = blink > 0.5 ? 0.0 : a * 1.3; vC = rnd.w; vec4 v = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = clamp(size * (0.65 + 0.7 * rnd.w) * px / -v.z, 1.5, 46.0); }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 c0, c1; uniform float lit, alpha; varying float vA, vR, vC;
      void main() { vec2 q = gl_PointCoord - 0.5; float c = cos(vR), s = sin(vR); q = vec2(c * q.x - s * q.y, s * q.x + c * q.y) + 0.5; float a = texture2D(map, q).a * vA * alpha; if (a < 0.01) discard; gl_FragColor = vec4(mix(c0, c1, vC) * lit, a);
        #include <colorspace_fragment>
      }` }));
  m.frustumCulled = false; m.renderOrder = 6; let F = null;
  m.onBeforeRender = (gl, sc, cam) => { gl.getDrawingBufferSize(size); u.px.value = size.y * .5 * cam.projectionMatrix.elements[5]; };
  return { mesh: m,
    set(kind) { F = FALL[kind]; u.map.value = tex[kind] ||= F.tex(); u.c0.value.set(F.c[0]); u.c1.value.set(F.c[1]); u.fall.value = F.fall; u.sway.value = F.sway; u.blink.value = F.night ? 1 : 0; g.setDrawRange(0, F.n); m.material.blending = F.night ? T.AdditiveBlending : T.NormalBlending; },
    update(dt, focus, glow) { if (!F) return; const o = MV.over; u.t.value += dt; u.focus.value.set(focus.x * (1 - o), 0, focus.z * (1 - o) - 3 * (1 - o)); u.box.value = 38 + o * 62; u.hgt.value = 15 + o * 10; u.size.value = F.size * (1 + o * 4.5); u.lit.value = F.night ? 1 : 1 - glow * .3; u.alpha.value = F.night ? glow : .95; m.visible = !F.night || glow > .05; } };
};

/* ---------- 계절 장식 ----------
 * 광장 앞 왼쪽·오른쪽, 마을 문 안쪽 왼쪽·오른쪽, 카페 처마, 가로등에 계절마다 다른 것을 놓습니다. */
const wood = '#8f5a3d', dark = '#6d3f27', honey = '#c98f5f', cream = '#fffaf0', teal = '#2c918b', coral = '#ff6f59', yel = '#ffc145', green = '#2f8a5c', ink = '#33424f';
const star = (k, R, d, c, o) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + PI / 2, q = i % 2 ? R * .382 : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); k.add(g, c, o); };
const heart = (R, d) => { const s = new T.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * PI * 2, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); s[i ? 'lineTo' : 'moveTo'](x / 17 * R, y / 17 * R); } const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
const pumpkin = (k, x, y, z, s, c = '#f08a2c') => k.at(x, y, z, x * 3 + z, s, k => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.add(ball(1, 12, 9), c, { x: Math.cos(a) * .26, y: .36, z: Math.sin(a) * .26, sx: .3, sy: .36, sz: .3, top: i % 2 ? '#ffb75c' : '#ffa845' }); } k.add(cyl(.05, .08, .22, 7), '#6f8a3c', { y: .78, rz: .2 }); });
const gift = (k, x, y, z, s, a, b, ry = 0) => k.at(x, y, z, ry, 1, k => { k.add(rbox(s, s, s, .05), a, { y: s / 2 }); k.add(rbox(s * 1.02, s * 1.02, s * .2, .03), b, { y: s / 2 }); k.add(rbox(s * .2, s * 1.02, s * 1.02, .03), b, { y: s / 2 }); [-1, 1].forEach(q => k.add(torus(s * .13, s * .05, 7, 14), b, { x: q * s * .13, y: s * 1.12, ry: q * .5 })); });
const tulip = (k, x, z, c, s = 1) => k.at(x, 0, z, x * 5, s, k => { k.add(cyl(.02, .025, .46, 5), '#4d9a45', { y: .23 }); [1, -1].forEach(q => k.add(ball(1, 7, 5), '#5cb04f', { x: q * .08, y: .2, sx: .035, sy: .17, sz: .07, rz: -q * .3 })); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; k.add(ball(1, 8, 6), c, { x: Math.cos(a) * .045, y: .55, z: Math.sin(a) * .045, sx: .075, sy: .13, sz: .075 }); } });
MV.shapes = { star, heart, pumpkin, gift, tulip };

/* 줄에 매단 장식: 처마를 따라 n마디, 마디마다 m개 */
const swag = (put, n = 6, m = 6, w = 13.4, y = 4.32, z = 3.12) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u = (j + .5) / m; put(-w / 2 + (i + u) * w / n, y - .42 * Math.sin(u * PI), z, i * m + j, u); } };
/* 카페 처마에 늘어뜨린 줄. hooks(카페마다 다른 고리 자리, buildDecor가 정함) 사이를 잇고, 약 .37마다 put(x, y, z, i) */
let hooks = [];
const droop = put => { let i = 0; hooks.slice(1).forEach((b, n) => { const a = hooks[n], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = Math.max(2, Math.round(L / .372)); for (let j = 0; j < m; j++) { const at = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - .19 * L * Math.sin(u * PI), a[2] + (b[2] - a[2]) * u]; put(...at((j + .5) / m), i++, at(j / m), at((j + 1) / m)); } }); };
const cord = (k, c) => droop((x, y, z, i, a, b) => MV.isleKit.rod(k, [a[0], a[1] + .06, a[2]], [b[0], b[1] + .06, b[2]], .022, c));
const DECOR = {
  winter: (k, lit, lamps, warm) => {
    k.at(-4.9, 0, 11.5, 0, 1, k => {   // 겨울 나무
      k.add(cyl(.62, .5, .6, 18), coral, { y: .3 }); k.add(torus(.61, .06, 8, 22), cream, { y: .58, rx: PI / 2 }); k.add(cyl(.17, .2, .8, 9), wood, { y: .9 });
      [[1.45, 1.6, 1.75], [1.18, 1.45, 2.6], [.88, 1.3, 3.4], [.55, 1.05, 4.1]].forEach(([r, h, y]) => k.add(cone(r, h, 18), green, { y, top: '#5cc088' }));
      for (let i = 0; i < 40; i++) { const u = i / 39, a = i * 2.39996, y = 1.15 + u * 3.05, r = 1.38 * (1 - u) + .2; lit.add(ball(.075, 8, 6), ['#ff6b5a', '#ffd34f', '#6fd7ff', '#ff9ad0', '#fffbe0'][i % 5], { x: -4.9 + Math.cos(a) * r, y, z: 11.5 + Math.sin(a) * r }); }
      star(lit, .42, .14, '#ffe06a', { x: -4.9, y: 4.98, z: 11.5 });
    });
    k.at(4.9, 0, 11.6, -.25, 1, k => {   // 눈사람(따뜻한 섬에서는 모래사람)
      const [a, b, c] = warm ? ['#e3c48a', '#ead09c', '#f2deb2'] : ['#f4f9ff', '#f9fcff', '#fff']; k.add(ball(.78, 22, 16), a, { y: .66 }); k.add(ball(.55, 20, 14), b, { y: 1.62 }); k.add(ball(.4, 20, 14), c, { y: 2.34 }); k.add(cone(.07, .38, 9), '#ff8a3c', { y: 2.32, z: .54, rx: PI / 2 });
      [-.14, .14].forEach(x => k.add(ball(.05, 8, 6), ink, { x, y: 2.46, z: .36 })); [1.86, 1.62, 1.38].forEach(y => k.add(ball(.055, 8, 6), ink, { y, z: .52 })); k.add(torus(.36, .1, 9, 24), coral, { y: 2.0, rx: PI / 2 }); k.add(rbox(.2, .6, .1, .04), coral, { x: .24, y: 1.72, z: .5, rz: -.12 });
      k.add(cyl(.5, .5, .07, 22), teal, { y: 2.66 }); k.add(cyl(.33, .36, .46, 20), teal, { y: 2.9 }); k.add(cyl(.37, .375, .1, 20), yel, { y: 2.75 }); [-1, 1].forEach(s => { k.add(cyl(.03, .045, .9, 6), wood, { x: s * .86, y: 1.86, rz: -s * 1.0 }); k.add(cyl(.02, .03, .26, 5), wood, { x: s * 1.12, y: 2.13, rz: s * .1 }); });
    });
    if (warm) k.at(-5, 0, 28.6, .5, 1, k => {   // 모래성
      const a = '#dcb978', b = '#f0d8a4', top = (x, z, r, h) => { k.add(cyl(r * .92, r, h, 16), a, { x, y: h / 2, z, top: b }); for (let i = 0; i < 6; i++) { const q = i / 6 * PI * 2; k.add(rbox(r * .42, r * .42, r * .42, .03), b, { x: x + Math.cos(q) * r * .74, y: h + r * .14, z: z + Math.sin(q) * r * .74, ry: -q }); } }; k.add(cyl(1.3, 1.45, .22, 26), a, { y: .1, top: b }); top(0, 0, .66, 1.75); [[-.85, .62], [.85, .62], [-.8, -.7], [.8, -.7]].forEach(([x, z]) => top(x, z, .36, 1.05)); k.add(rbox(1.5, .6, .24, .05), a, { y: .42, z: .66, top: b }); k.add(cyl(.26, .26, .3, 18), '#8a6238', { y: .42, z: .68, rx: PI / 2 });
      k.add(cyl(.025, .025, .8, 6), wood, { y: 2.3 }); k.add(cone(.2, .5, 4), coral, { x: .24, y: 2.52, rz: -PI / 2, sz: .2 }); [[-.5, 1.32], [.55, 1.28], [1.3, .1]].forEach(([x, z], i) => k.add(ball(1, 9, 6), ['#ffb3a0', '#fff3dc', '#8fd3e8'][i], { x, y: .12, z, sx: .13, sy: .07, sz: .11 }));
    }); else k.at(-5, 0, 28.6, .5, 1, k => { k.add(new T.SphereGeometry(1.35, 24, 10, 0, PI * 2, 0, PI / 2), '#e9f3fb', { top: '#ffffff' }); for (let i = 0; i < 4; i++) k.add(torus(1.36 * Math.cos(i * .33), .025, 5, 40), '#c3d8e8', { y: .02 + 1.36 * Math.sin(i * .33), rx: PI / 2 }); k.add(cyl(.62, .62, .9, 18), '#f4f9ff', { y: .3, z: 1.3, rx: PI / 2 }); k.add(cyl(.42, .42, .93, 18), '#3d5a78', { y: .27, z: 1.31, rx: PI / 2 }); });
    gift(k, 4.6, 0, 28.4, .95, coral, cream, .3); gift(k, 5.7, 0, 28.9, .75, teal, yel, -.4); gift(k, 4.75, .95, 28.45, .58, '#8f6ad1', yel, .9); gift(k, 5.15, 0, 27.6, .5, yel, coral, .1);
    cord(k, '#2f6b52'); droop((x, y, z, i) => lit.add(ball(.1, 9, 7), ['#ff6b5a', '#ffd34f', '#6fd7ff', '#8be08a'][i % 4], { x, y: y - .06, z }));
    k.at(0, 3.02, 2.72, 0, 1, k => { for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; k.add(ball(.13, 8, 6), i % 2 ? '#2f8a5c' : '#43a870', { x: Math.cos(a) * .36, y: Math.sin(a) * .36 }); if (i % 3 === 0) k.add(ball(.05, 7, 5), coral, { x: Math.cos(a) * .36, y: Math.sin(a) * .36, z: .12 }); } [-1, 1].forEach(q => k.add(ball(1, 8, 6), coral, { x: q * .13, y: -.36, z: .12, sx: .14, sy: .08, sz: .05, rz: q * .4 })); });
    lamps.forEach(([x, z]) => k.at(x, 2.5, z, 0, 1, k => { for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; k.add(ball(.09, 7, 5), i % 2 ? '#2f8a5c' : '#43a870', { x: Math.cos(a) * .24, y: Math.sin(a) * .24, z: .08 }); } k.add(ball(1, 7, 5), coral, { y: -.24, z: .16, sx: .15, sy: .08, sz: .05 }); }));
    return { solids: [{ x: -4.9, z: 11.5, r: .85 }, { x: 4.9, z: 11.6, r: .85 }, { x: -5, z: 28.6, r: 1.45 }, { x: 5, z: 28.4, r: 1.1 }], spots: [
      { x: -4.9, z: 13.1, r: 1.5, label: '겨울 나무 보기', say: ['겨울 나무', '꼭대기의 별은 정오각형의 대각선 5개를 이은 모양이에요. 대각선의 길이는 한 변의 약 1.618배, 바로 황금비랍니다.'] },
      warm ? { x: 4.9, z: 13.2, r: 1.5, label: '모래사람 보기', say: ['모래사람', '여기는 겨울에도 따뜻해서 눈 대신 모래로 만들었어요. 키를 2배로 키우려면 모래가 2 × 2 × 2 = 8배나 필요해요!'] } : { x: 4.9, z: 13.2, r: 1.5, label: '눈사람 보기', say: ['눈사람', '키를 2배로 키우려면 눈이 몇 배 필요할까요? 길이가 2배면 부피는 2 × 2 × 2 = 8배! 그래서 큰 눈사람은 만들기 힘들어요.'] }] };
  },
  spring: (k, lit, lamps) => {
    k.at(-4.9, 0, 11.5, .4, 1, k => {   // 벚나무
      k.add(cyl(.2, .34, 1.7, 10), '#7d5138', { y: .85, top: '#96684a' }); [[.6, 2.2, .1, -.7], [-.6, 2.15, -.1, .7]].forEach(([x, y, z, rz]) => k.add(cyl(.09, .14, 1.1, 8), '#7d5138', { x: x * .6, y: y - .3, z, rz }));
      [[0, 3.1, 0, 1.15], [.95, 2.75, .2, .8], [-.95, 2.8, .1, .85], [.35, 3.75, -.2, .75], [-.4, 3.6, .3, .7], [0, 2.7, .75, .7], [.1, 2.8, -.75, .7]].forEach(([x, y, z, s], i) => k.add(ball(1, 14, 10), i % 2 ? '#f29ab8' : '#ee8cae', { x, y, z, s, top: '#ffe3ec' }));
    });
    k.at(4.9, 0, 11.5, 0, 1, k => { k.add(cyl(1.42, 1.5, .3, 30), '#d9a77a', { y: .13 }); k.add(cyl(1.32, 1.32, .06, 30), '#7a5138', { y: .27 }); k.at(0, .27, 0, 0, 1, k => [1, 3, 5, 7].forEach((n, i) => { for (let j = 0; j < n; j++) tulip(k, (j - (n - 1) / 2) * .3, -.62 + i * .44, ['#ff6f8f', '#ffd34f', '#ff8a5c', '#b795ef'][i], 1); })); });   // 튤립 1, 3, 5, 7
    k.at(-5, 0, 28.6, .3, 1, k => { k.add(rbox(2.6, .05, 2, .02), '#ffd9e2', { y: .05 }); [-.9, -.3, .3, .9].forEach(x => k.add(rbox(.24, .055, 2.01, .02), '#ff9ab4', { x, y: .052 })); k.at(-.6, .06, -.3, .4, 1, k => { k.add(rbox(.8, .42, .54, .08), honey, { y: .22 }); k.add(torus(.3, .035, 7, 18, PI), wood, { y: .42 }); }); k.add(cyl(.26, .2, .05, 18), cream, { x: .55, y: .1, z: .2 }); k.add(cone(.17, .3, 3), '#fff', { x: .55, y: .25, z: .2 }); k.add(cyl(.09, .07, .2, 12), teal, { x: .15, y: .17, z: .5 }); });
    k.at(5, 0, 28.6, -.4, 1, k => { [-1, 1].forEach(x => { k.add(cyl(.07, .09, 2.5, 8), cream, { x: x * 1.15, y: 1.25, rz: x * .06 }); }); k.add(cyl(.07, .07, 2.5, 8), cream, { y: 2.46, rz: PI / 2 }); [-.62, .62].forEach(x => k.add(cyl(.018, .018, 1.8, 5), '#d9b98f', { x, y: 1.55 })); k.add(rbox(1.5, .09, .5, .04), honey, { y: .66 }); for (let i = 0; i < 11; i++) k.add(ball(.15, 8, 6), ['#ff9ab4', '#fff', '#ffd34f', '#7cc65a'][i % 4], { x: -1.1 + i * .22, y: 2.5 + (i % 2) * .07, z: .05 }); });   // 꽃 그네
    cord(k, '#6fb05a'); droop((x, y, z, i) => { k.add(ball(.13, 8, 6), ['#ff9ab4', '#ffffff', '#ffd34f'][i % 3], { x, y: y - .05, z }); k.add(ball(1, 7, 5), '#7cc65a', { x: x + .17, y: y - .02, z, sx: .11, sy: .05, sz: .07 }); });
    lamps.forEach(([x, z], q) => k.at(x, 2.35, z, 0, 1, k => { k.add(cyl(.2, .12, .22, 12), honey, { z: .26 }); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.add(ball(.1, 7, 5), ['#ff9ab4', '#ffd34f', '#fff', '#b795ef'][(i + q) % 4], { x: Math.cos(a) * .13, y: .17, z: .26 + Math.sin(a) * .13 }); } }));
    return { solids: [{ x: -4.9, z: 11.5, r: .55 }, { x: 4.9, z: 11.5, r: 1.5 }, { x: 3.95, z: 28.2, r: .25 }, { x: 6.05, z: 29, r: .25 }, { x: 5, z: 28.6, r: .6 }], spots: [
      { x: -4.9, z: 13, r: 1.5, label: '벚나무 보기', say: ['벚나무', '벚꽃의 꽃잎은 5장이에요. 꽃잎의 수에는 3, 5, 8, 13처럼 피보나치 수가 자주 나온답니다.'] },
      { x: 4.9, z: 13.5, r: 1.4, label: '튤립 화단 보기', say: ['튤립 화단', '1송이, 3송이, 5송이, 7송이를 차례로 심었어요. 1 + 3 + 5 + 7 = 16 = 4 × 4. 홀수를 1부터 차례로 더하면 언제나 제곱수가 돼요!'] }] };
  },
  summer: (k, lit, lamps) => {
    k.at(-4.9, 0, 11.5, .5, 1, k => {   // 파라솔과 수박
      k.add(cyl(.06, .06, 3.3, 8), cream, { x: -.5, y: 1.65, z: -.3 }); for (let i = 0; i < 8; i++) k.add(new T.ConeGeometry(1.7, .75, 4, 1, true, i / 8 * PI * 2, PI / 4), i % 2 ? '#ffffff' : '#4fb7e0', { x: -.5, y: 3.2, z: -.3 }); k.add(ball(.1, 9, 7), yel, { x: -.5, y: 3.62, z: -.3 });
      k.add(cyl(.62, .62, .08, 24), honey, { x: .5, y: .62, z: .3 }); k.add(cyl(.08, .12, .6, 9), wood, { x: .5, y: .3, z: .3 }); k.at(.5, .66, .3, PI - .5, 1, k => { for (let i = 0; i < 5; i++) { const g = new T.SphereGeometry(.42, 6, 10, i / 8 * PI * 2, PI / 4, 0, PI); k.add(g, i % 2 ? '#2f8f4a' : '#49b25e', { y: .42 }); const f = new T.Shape(); f.absarc(0, 0, .4, -PI / 2, PI / 2); const sg = new T.ShapeGeometry(f, 12); [i / 8, (i + 1) / 8].forEach((q, j) => { if ((i === 0 && !j) || (i === 4 && j)) k.add(sg, '#ff5d5d', { y: .42, ry: -q * PI * 2 + PI + (j ? .012 : -.012) }); }); } });
    });
    k.at(4.9, 0, 11.5, -.3, 1, k => {   // 아이스크림 수레
      k.add(rbox(1.9, .8, 1, .1), '#ff9ab4', { y: .86, top: '#ffc1d1' }); k.add(rbox(2, .1, 1.1, .04), cream, { y: 1.3 }); [-.62, .62].forEach(x => { k.add(torus(.3, .06, 8, 22), wood, { x, y: .34, z: .54 }); k.add(cyl(.07, .07, .1, 10), yel, { x, y: .34, z: .54, rx: PI / 2 }); });
      [-.85, .85].forEach(x => k.add(cyl(.04, .04, 1.4, 7), cream, { x, y: 2, z: -.4 })); for (let i = 0; i < 6; i++) k.add(rbox(.34, .08, 1.3, .03), i % 2 ? cream : '#ff7f8f', { x: -.85 + i * .34, y: 2.72, z: .02, rx: .16 });
      ['#fff3d6', '#ff9ab4', '#8fdcc0', '#8a5a3c'].forEach((c, i) => { const x = -.66 + i * .44; k.add(cone(.13, .36, 12), '#e0a458', { x, y: 1.52, z: .12, rx: PI }); k.add(ball(.17, 12, 9), c, { x, y: 1.76, z: .12 }); });
    });
    k.at(-5, 0, 28.6, .4, 1, k => { k.add(cyl(1.35, 1.6, .16, 28), '#f0d79c', { y: .06 }); [[-.6, -.4], [.6, -.4], [0, .35]].forEach(([x, z], i) => { const h = i === 2 ? .7 : 1; k.add(cyl(.32, .36, h, 14), '#eccb85', { x, y: .12 + h / 2, z }); for (let j = 0; j < 5; j++) { const a = j / 5 * PI * 2; k.add(rbox(.13, .13, .13, .03), '#eccb85', { x: x + Math.cos(a) * .26, y: .18 + h, z: z + Math.sin(a) * .26 }); } }); k.add(rbox(1.1, .5, .22, .05), '#eccb85', { y: .35, z: -.4 }); k.add(cyl(.02, .02, .6, 5), wood, { y: 1.1, z: .35 }); k.add(cone(.13, .3, 3), coral, { x: .13, y: 1.3, z: .35, rz: -PI / 2, sz: .2 }); });
    k.at(5, 0, 28.6, 0, 1, k => { for (let i = 0; i < 12; i++) k.add(new T.TorusGeometry(.72, .26, 12, 5, PI / 6), i % 2 ? '#fff' : '#ff7f6e', { x: -.35, y: .27, rx: PI / 2, rz: i / 12 * PI * 2 }); ['#ff6f59', '#fff', '#ffc145', '#fff', '#4fb7e0', '#fff'].forEach((c, i) => k.add(new T.SphereGeometry(.45, 5, 14, i / 6 * PI * 2, PI / 3), c, { x: .95, y: .45, z: .5, rz: .5 })); });
    cord(k, '#d9b98f'); droop((x, y, z, i) => k.add(cone(.17, .34, 3), [coral, yel, '#4fb7e0', '#fff', '#7cc65a'][i % 5], { x, y: y - .17, z, rx: PI, sz: .16 }));
    lamps.forEach(([x, z], q) => k.at(x, 2.55, z, 0, 1, k => { k.add(cyl(.02, .02, .7, 5), wood, { x: .3, rz: PI / 2, y: .3 }); k.add(rbox(.42, .56, .04, .02), ['#4fb7e0', '#ffc145', coral, '#7cc65a'][q % 4], { x: .42 }); k.add(ball(1, 9, 7), '#fff', { x: .42, z: .03, sx: .12, sy: .12, sz: .02 }); }));
    return { solids: [{ x: -5.2, z: 11.1, r: .3 }, { x: -4.3, z: 11.5, r: .7 }, { x: 4.4, z: 11.4, r: .75 }, { x: 5.4, z: 11.6, r: .75 }, { x: -5, z: 28.6, r: 1.4 }, { x: 4.65, z: 28.6, r: .95 }, { x: 5.95, z: 29.1, r: .5 }], spots: [
      { x: -4.5, z: 13.1, r: 1.5, label: '수박 보기', say: ['여름 수박', '똑같이 8조각으로 나눈 수박에서 3조각을 먹었어요. 먹은 양은 8분의 3, 남은 양은 8분의 5!'] },
      { x: 4.9, z: 13.2, r: 1.5, label: '아이스크림 보기', say: ['아이스크림 수레', '네 가지 맛 가운데 서로 다른 두 가지를 고르는 방법은 모두 6가지예요. 하나씩 적어 보며 세어 보세요!'] }] };
  },
  autumn: (k, lit, lamps) => {
    k.at(-4.9, 0, 11.4, 0, 1, k => {   // 호박 1, 3, 6
      k.add(cyl(1.35, 1.42, .18, 28), '#e0b95a', { y: .08 }); const s = .84, a = .72, h = .54; for (let L = 0; L < 3; L++) { const n = 3 - L; for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) pumpkin(k, (j - i / 2) * a, .14 + L * h, ((n - 1) * .577 - i * .866) * -a + 0, s, ['#ec7f24', '#f39a3a', '#ffb84d'][L]); }
    });
    k.at(4.9, 0, 11.5, -.35, 1, k => {   // 사과 수레
      k.add(rbox(1.9, .12, 1.1, .04), honey, { y: .72 }); [[0, .52, 1.9, .1], [0, -.52, 1.9, .1], [.92, 0, .1, 1.1], [-.92, 0, .1, 1.1]].forEach(([x, z, w, d]) => k.add(rbox(w, .36, d, .04), wood, { x, y: .92, z })); [-1, 1].forEach(s => { k.add(torus(.42, .07, 8, 24), dark, { x: .1, y: .46, z: s * .66 }); for (let i = 0; i < 3; i++) k.add(cyl(.03, .03, .8, 5), dark, { x: .1, y: .46, z: s * .66, rz: i * PI / 3 }); k.add(cyl(.05, .05, 1.2, 7), wood, { x: -1.4, y: .8, z: s * .4, rz: 1.35 }); });
      const r = MV.seeded(12); for (let i = 0; i < 26; i++) { const x = (r() - .5) * 1.55, z = (r() - .5) * .8, y = 1.02 + (1 - Math.abs(x)) * .28 * (1 - Math.abs(z)); k.add(ball(.16, 10, 8), i % 4 ? '#d9372c' : '#9ec24a', { x, y, z, top: i % 4 ? '#ff7a5c' : '#d4e58a' }); }
    });
    k.at(-5, 0, 28.6, .3, 1, k => {   // 허수아비
      k.add(cyl(.06, .08, 2.6, 8), wood, { y: 1.3 }); k.add(cyl(.05, .05, 2.2, 8), wood, { y: 1.75, rz: PI / 2 }); k.add(rbox(.9, .95, .4, .14), '#d9543f', { y: 1.5 }); [-.72, .72].forEach(x => k.add(rbox(.74, .34, .34, .12), '#d9543f', { x, y: 1.75 })); [-1.14, 1.14].forEach(x => { for (let i = 0; i < 4; i++) k.add(cone(.05, .3, 5), '#ffd76b', { x: x + Math.sign(x) * .06, y: 1.68 + i * .05, z: (i - 1.5) * .08, rz: -Math.sign(x) * (PI / 2 + (i - 1.5) * .25) }); });
      k.add(rbox(.3, .3, .02, .01), yel, { x: .2, y: 1.4, z: .21 }); k.add(ball(.38, 18, 14), '#f3dcae', { y: 2.36 }); [-.13, .13].forEach(x => k.add(ball(.045, 8, 6), ink, { x, y: 2.42, z: .35 })); k.add(torus(.13, .02, 6, 14, PI), ink, { y: 2.3, z: .35, rz: PI }); k.add(cyl(.66, .7, .06, 22), '#e0a93f', { y: 2.62 }); k.add(cone(.4, .55, 18), '#e8b64c', { y: 2.9 }); k.add(cyl(.41, .42, .1, 18), coral, { y: 2.69 });
    });
    k.at(5, 0, 28.6, 0, 1, k => { const r = MV.seeded(6), c = ['#d9541f', '#f08a3c', '#ffc83d', '#c23b22', '#e8a02c']; k.add(ball(1, 18, 10), '#d9782c', { y: -.05, sx: 1.25, sy: .95, sz: 1.1, top: '#ffb347' }); for (let i = 0; i < 70; i++) { const a = r() * 6.3, q = Math.sqrt(r()) * 1.35, y = Math.max(.03, .92 * Math.sqrt(Math.max(0, 1 - (q / 1.3) ** 2))); k.add(ball(1, 6, 4), c[i % 5], { x: Math.cos(a) * q, y: y + .02, z: Math.sin(a) * q * .9, sx: .17, sy: .03, sz: .12, ry: r() * 6, rx: r() - .5, rz: r() - .5 }); } });
    cord(k, '#a9683a'); droop((x, y, z, i) => { k.add(ball(1, 7, 5), ['#d9541f', '#ffc83d', '#f08a3c', '#c23b22'][i % 4], { x, y: y - .1, z, sx: .12, sy: .16, sz: .04, rz: (i % 3 - 1) * .4 }); });
    lamps.forEach(([x, z]) => k.at(x, 2.45, z, 0, 1, k => { [-1, 0, 1].forEach(q => { k.add(ball(1, 9, 7), '#ffc83d', { x: q * .11, y: -.06, z: .14, sx: .07, sy: .24, sz: .07, rz: q * .3 }); k.add(ball(1, 7, 5), '#c9b26a', { x: q * .15, y: .17, z: .14, sx: .04, sy: .18, sz: .05, rz: -q * .5 }); }); k.add(ball(1, 7, 5), coral, { y: .12, z: .2, sx: .13, sy: .07, sz: .05 }); }));
    return { solids: [{ x: -4.9, z: 11.4, r: 1.3 }, { x: 4.3, z: 11.3, r: .75 }, { x: 5.4, z: 11.7, r: .75 }, { x: -5, z: 28.6, r: .5 }, { x: 5, z: 28.6, r: 1.1 }], spots: [
      { x: -4.9, z: 13.3, r: 1.5, label: '호박 탑 보기', say: ['호박 탑', '위에서부터 1개, 3개, 6개를 쌓았어요. 모두 10개! 이렇게 정사면체 모양으로 쌓은 수 1, 4, 10, 20, …을 사면체수라고 해요.'] },
      { x: 4.9, z: 13.2, r: 1.5, label: '사과 수레 보기', say: ['사과 수레', '사과를 2개씩 세면 1개, 3개씩 세면 1개, 5개씩 세면 1개가 남아요. 1개보다 많다면 가장 적은 사과의 수는 31개예요. 왜 그럴까요?'] }] };
  },
};
/* 카페 안: 카운터 앞의 줄 장식과 카운터 위의 계절 소품 */
const TABLE = { winter: [['snowman', 'boxes', 'tanger'], ['#ff6b5a', '#ffd34f', '#6fd7ff', '#8be08a']], spring: [['tulips', 'pie', 'carna'], ['#ff9ab4', '#ffffff', '#ffd34f']], summer: [['bingsu', 'shell', 'jar'], [coral, yel, '#4fb7e0', '#ffffff', '#7cc65a']], autumn: [['pumps', 'acorn', 'owl'], ['#d9541f', '#ffc83d', '#f08a3c', '#c23b22']] };
MV.dressCafe = se => {
  const [ids, cols] = TABLE[se], g = new T.Group(), k = new Kit(), win = se === 'winter', put = win ? new Kit() : k; k.at(-4, 0, 0, 0, 1, k => swag((x, y, z, i, u) => { k.add(caps(.018, .34), win ? '#2f6b52' : '#a9683a', { x, y: y + .05, z, rz: PI / 2 - .5 * Math.cos(u * PI) }); put.at(win ? -4 : 0, 0, 0, 0, 1, q => q.add(...(se === 'summer' ? [cone(.12, .24, 3), cols[i % 5], { x, y: y - .12, z, rx: PI, sz: .16 }] : se === 'autumn' ? [ball(1, 7, 5), cols[i % 4], { x, y: y - .07, z, sx: .09, sy: .12, sz: .03, rz: (i % 3 - 1) * .4 }] : [ball(win ? .075 : .1, 9, 7), cols[i % cols.length], { x, y: y - .05, z }]))); }, 6, 6, 12.2, 1.06, -3.76));
  g.add(k.mesh()); if (win) g.add(put.mesh(new T.MeshBasicMaterial({ vertexColors: true }), false, false));
  [MV.BREADS ? [-1.12, 2.27, -4.6, .6] : [-.1, 2.27, -4.6, .8], [-9.85, 1.24, -4.6, .62], [1.86, 1.24, -4.6, .62]].forEach(([x, y, z, s], i) => { const m = MV.makeItem(ids[i]); m.position.set(x, y, z); m.scale.setScalar(s); g.add(m); }); return g;
};
MV.buildDecor = (se, lamps, mat, eaves, warm) => {
  hooks = eaves;
  const k = new Kit(), lit = new Kit(), q = DECOR[se](k, lit, lamps, warm), g = new T.Group(); g.add(k.mesh(mat)); if (lit.pos.length) g.add(lit.mesh(new T.MeshBasicMaterial({ vertexColors: true }), false, false)); return { group: g, ...q };
};
})();
