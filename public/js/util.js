/* 공용 도구: 3D 조각 합치기, 글자 그림, 지평선 굽히기 */
(() => {
const MV = window.MV = window.MV || {};
const T = window.THREE;

/* ---------- 둥근 지평선 ----------
 * 안개(fog)가 있는 장면, 곧 마을에서만 멀리 있는 것이 아래로 휘어집니다.
 * 휘기 시작하는 거리는 안개가 시작하는 거리보다 29 앞입니다. 하늘에서 내려다볼 때는 안개를 멀리 밀어서 땅이 평평해집니다. */
const BEND_BACK = 29, BEND_K = 0.0050; MV.fogNear = 46;
T.ShaderChunk.fog_pars_vertex = T.ShaderChunk.fog_pars_vertex.replace('varying float vFogDepth;', 'varying float vFogDepth;\n uniform float fogNear;');
T.ShaderChunk.project_vertex = T.ShaderChunk.project_vertex.replace(
  'gl_Position = projectionMatrix * mvPosition;',
  `#ifdef USE_FOG
     float mvBend = max(0.0, -mvPosition.z - (fogNear - ${BEND_BACK.toFixed(1)}));
     mvPosition.xyz -= (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz * mvBend * mvBend * ${BEND_K.toFixed(4)};
   #endif
   gl_Position = projectionMatrix * mvPosition;`);
const _v = new T.Vector3();
MV.bendDrop = (p, cam) => {
  const d = Math.max(0, -_v.copy(p).applyMatrix4(cam.matrixWorldInverse).z - (MV.fogNear - BEND_BACK));
  return d * d * BEND_K;
};

MV.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
MV.lerp = (a, b, t) => a + (b - a) * t;
MV.angLerp = (a, b, t) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * t; };
MV.seeded = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- 모서리가 둥근 상자 ---------- */
const boxCache = new Map();
MV.rbox = (w, h, d, r = 0.08, seg = 1) => {
  const key = [w, h, d, r, seg].join();
  if (boxCache.has(key)) return boxCache.get(key);
  const n = seg * 2 + 1;
  r = Math.min(w / 2, h / 2, d / 2, r);
  const g = new T.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed();
  const box = new T.Vector3(w, h, d).divideScalar(2).subScalar(r);
  const P = g.attributes.position.array, N = g.attributes.normal.array, half = 0.5 / n;
  const p = new T.Vector3(), q = new T.Vector3();
  for (let i = 0; i < P.length; i += 3) {
    p.fromArray(P, i); q.copy(p);
    q.x -= Math.sign(q.x) * half; q.y -= Math.sign(q.y) * half; q.z -= Math.sign(q.z) * half;
    q.normalize();
    P[i] = box.x * Math.sign(p.x) + q.x * r;
    P[i + 1] = box.y * Math.sign(p.y) + q.y * r;
    P[i + 2] = box.z * Math.sign(p.z) + q.z * r;
    q.toArray(N, i);
  }
  boxCache.set(key, g);
  return g;
};
const geoCache = new Map();
const cached = (key, make) => { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); };
MV.ball = (r = 1, w = 20, h = 14) => cached(`b${r},${w},${h}`, () => new T.SphereGeometry(r, w, h));
MV.cyl = (a, b, h, s = 20) => cached(`c${a},${b},${h},${s}`, () => new T.CylinderGeometry(a, b, h, s));
MV.cone = (r, h, s = 20) => cached(`k${r},${h},${s}`, () => new T.ConeGeometry(r, h, s));
MV.caps = (r, l) => cached(`p${r},${l}`, () => new T.CapsuleGeometry(r, l, 5, 14));
MV.torus = (r, t, a = 10, b = 26, arc = Math.PI * 2) => cached(`t${r},${t},${a},${b},${arc}`, () => new T.TorusGeometry(r, t, a, b, arc));

/* ---------- 조각 모음 ----------
 * 색을 꼭짓점에 칠해 여러 도형을 메시 하나로 합칩니다. */
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(), P0 = new T.Vector3();
const NM = new T.Matrix3(), A = new T.Color(), B = new T.Color(), C = new T.Color();
/* 색 바꿔 칠하기: MV.dyes에 { 원래 색: 새 색 }이 있으면 그 색으로 그립니다. 새 색이 배열이면 MV.mem번째 색을 씁니다(동물 친구의 털 색, looks.js) */
MV.dyes = null; MV.mem = 0; MV.dye = c => { const v = MV.dyes?.[c]; return v === undefined ? c : Array.isArray(v) ? v[MV.mem % v.length] : v; };
class Kit {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.stack = [new T.Matrix4()]; }
  at(x = 0, y = 0, z = 0, ry = 0, s = 1, fn) {
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s));
    this.stack.push(this.stack[this.stack.length - 1].clone().multiply(m));
    fn(this); this.stack.pop(); return this;
  }
  /* o: x y z rx ry rz s sx sy sz, top = 위쪽 색(그러데이션) */
  add(geo, color, o = {}) {
    const g = geo.index ? (geo.userData.flat ||= geo.toNonIndexed()) : geo;
    const s = o.s ?? 1;
    M.compose(P0.set(o.x || 0, o.y || 0, o.z || 0), Q.setFromEuler(E.set(o.rx || 0, o.ry || 0, o.rz || 0)), S.set((o.sx ?? 1) * s, (o.sy ?? 1) * s, (o.sz ?? 1) * s));
    M.premultiply(this.stack[this.stack.length - 1]);
    NM.getNormalMatrix(M);
    const gp = g.attributes.position, gn = g.attributes.normal, start = this.pos.length, v = new T.Vector3();
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < gp.count; i++) {
      v.fromBufferAttribute(gp, i).applyMatrix4(M); this.pos.push(v.x, v.y, v.z);
      if (v.y < lo) lo = v.y; if (v.y > hi) hi = v.y;
      v.fromBufferAttribute(gn, i).applyMatrix3(NM).normalize(); this.nor.push(v.x, v.y, v.z);
    }
    A.set(MV.dye(color)); if (o.top !== undefined) B.set(MV.dye(o.top));
    for (let i = 0; i < gp.count; i++) {
      if (o.top === undefined) this.col.push(A.r, A.g, A.b);
      else { const t = (this.pos[start + i * 3 + 1] - lo) / (hi - lo || 1); C.copy(A).lerp(B, t); this.col.push(C.r, C.g, C.b); }
    }
    return this;
  }
  geo() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3));
    return g;
  }
  mesh(mat = MV.paint(), cast = true, recv = true) {
    const m = new T.Mesh(this.geo(), mat); m.castShadow = cast; m.receiveShadow = recv; m.frustumCulled = false; return m;
  }
}
MV.Kit = Kit;
let paint;
MV.paint = () => paint ||= new T.MeshLambertMaterial({ vertexColors: true });

/* ---------- 캔버스 그림 ---------- */
MV.canvasTex = (w, h, draw, repeat) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; }
  t.userData = { redraw: d => { draw = d || draw; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true; } };
  if (g.font !== '10px sans-serif') { lettered.add(t); t.addEventListener('dispose', () => lettered.delete(t)); }
  return t;
};
/* 글꼴은 늦게 도착할 수 있어, 도착하면 글자가 있는 그림을 다시 그립니다. */
const lettered = new Set();
MV.fontsReady = () => lettered.forEach(t => t.userData.redraw());
MV.panel = (tex, w, h, o = {}) => {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new (o.basic ? T.MeshBasicMaterial : T.MeshLambertMaterial)({ map: tex, transparent: !!o.clear }));
  m.position.set(o.x || 0, o.y || 0, o.z || 0); m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); m.receiveShadow = !o.basic;
  return m;
};
/* 받침에 맞는 조사: josa('그네', '이', '가') → '가' */
MV.josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 ? a : b; };
MV.TITLE = '"Jua", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
MV.CHALK = '"Gaegu", "Jua", "Apple SD Gothic Neo", "Malgun Gothic", cursive';
MV.chalkBg = (g, w, h, seed = 3) => {
  const r = MV.seeded(seed);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2c5448'); gr.addColorStop(1, '#234539');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    g.save(); g.translate(r() * w, r() * h); g.rotate((r() - .5) * .7);
    g.fillStyle = `rgba(255,255,255,${.012 + r() * .022})`; g.beginPath(); g.ellipse(0, 0, 60 + r() * w * .16, 14 + r() * 34, 0, 0, 7); g.fill(); g.restore();
  }
};

/* ---------- 충돌 ----------
 * 상자 {x0,x1,z0,z1} 또는 원 {x,z,r} 밖으로 밀어냅니다. */
/* 손가락으로 하는 기기인가. 펜이 있는 휴대폰은 마우스가 있다고 답하기도 해서 기기 이름도 봅니다. */
MV.touch = matchMedia('(hover:none)').matches || (navigator.maxTouchPoints > 0 && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)); document.body?.classList.toggle('touch', MV.touch);
/* 겹치는 이름을 조금씩 비켜 놓습니다. names: { x, y, w, h 네모, dx, dy 옮긴 만큼, cost 멀어지기 싫은 정도, up 옆으로는 안 움직임 }, stay: 피할 것 { x, y, w, h, soft }, M: 벗어나면 안 되는 네모.
 * 겹치는 넓이와 옮긴 거리의 합이 가장 작은 곳을 하나씩 고르기를 세 번 되풀이합니다 */
MV.spread = (names, stay, M, turns = 3) => {
  const all = [...names, ...stay], over = (a, x, y) => { let s = Math.max(0, M.left + 2 - x, x + a.w - M.right + 2, M.top + 2 - y, y + a.h - M.bottom + 2) * 40; for (const q of all) { if (q === a) continue; const u = Math.min(x + a.w, q.x + (q.dx || 0) + q.w) - Math.max(x, q.x + (q.dx || 0)) + 4, v = Math.min(y + a.h, q.y + (q.dy || 0) + q.h) - Math.max(y, q.y + (q.dy || 0)) + 3; if (u > 0 && v > 0) s += u * v * (q.soft || 1); } return s; };
  for (let t = 0; t < turns; t++) for (const a of names) { let c = over(a, a.x + a.dx, a.y + a.dy) + Math.hypot(a.dx, a.dy) * a.cost - (a.dx || a.dy ? 12 : 0), X = a.dx, Y = a.dy; if (!X && !Y && !over(a, a.x, a.y)) continue; for (let i = a.up ? 0 : -9; i <= (a.up ? 0 : 9); i++) for (let j = -9; j <= 9; j++) { const dx = i * 5, dy = j * 4, far = Math.hypot(dx, dy) * a.cost; if (far >= c) continue; const q = far + over(a, a.x + dx, a.y + dy); if (q < c) { c = q; X = dx; Y = dy; } } a.dx = X; a.dy = Y; }
};
MV.collide = (p, R, solids) => {
  for (const s of solids) {
    if (s.off) continue;
    if (s.r !== undefined) {
      const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), m = s.r + R;
      if (d < m) { if (d < 1e-4) p.x += m; else { p.x = s.x + dx / d * m; p.z = s.z + dz / d * m; } }
    } else {
      const cx = MV.clamp(p.x, s.x0, s.x1), cz = MV.clamp(p.z, s.z0, s.z1), dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
      if (d === 0) {
        const L = p.x - s.x0, Rr = s.x1 - p.x, U = p.z - s.z0, D = s.z1 - p.z, m = Math.min(L, Rr, U, D);
        if (m === L) p.x = s.x0 - R; else if (m === Rr) p.x = s.x1 + R; else if (m === U) p.z = s.z0 - R; else p.z = s.z1 + R;
      } else if (d < R) { p.x = cx + dx / d * R; p.z = cz + dz / d * R; }
    }
  }
  return p;
};

/* ---------- 소리 ---------- */
let ac, muted = false;
try { muted = localStorage.getItem('mv-mute') === '1'; } catch {}
MV.muted = () => muted; MV.audio = () => ac;
MV.setMuted = v => { muted = v; try { localStorage.setItem('mv-mute', v ? '1' : '0'); } catch {} };
MV.wakeAudio = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => {}); } catch {} };
const tone = (f, t, d, v = .12, type = 'triangle') => {
  const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .012); g.gain.exponentialRampToValueAtTime(.0008, s + d);
  o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d + .02);
};
/* 소품이 내는 소리: [[높이, 늦추기, 길이, 크기, 소리결], …] */
MV.play = l => { if (muted || !ac || ac.state !== 'running') return; l.forEach(n => tone(...n)); };
MV.sfx = name => {
  if (muted || !ac || ac.state !== 'running') return;
  if (name === 'ok') [659, 784, 988, 1319].forEach((f, i) => tone(f, i * .09, .5, .11));
  if (name === 'no') [330, 262].forEach((f, i) => tone(f, i * .16, .35, .1, 'sine'));
  if (name === 'door') [1047, 1319].forEach((f, i) => tone(f, i * .12, .7, .07, 'sine'));
  if (name === 'plop') { tone(520, 0, .1, .06, 'sine'); tone(300, .06, .16, .06, 'sine'); }
  if (name === 'bite') [1175, 1175, 1568].forEach((f, i) => tone(f, i * .1, .16, .08, 'square'));
  if (name === 'gem') [1568, 2093, 2637].forEach((f, i) => tone(f, i * .08, .5, .022, 'sine'));
  if (name === 'pop') tone(720, 0, .09, .06, 'sine');
  if (name === 'buy') [988, 1319].forEach((f, i) => tone(f, i * .07, .3, .09, 'square'));
  if (name === 'page') {
    const n = ac.sampleRate * .16, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(i / n * Math.PI) ** 2;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .7; g.gain.value = .16; s.connect(f).connect(g).connect(ac.destination); s.start();
  }
  if (name === 'dash') { tone(190 + Math.random() * 60, 0, .045, .05, 'sine'); tone(170 + Math.random() * 50, .07, .04, .035, 'sine'); }
  if (name === 'step') tone(150 + Math.random() * 40, 0, .05, .028, 'sine');
};
})();
