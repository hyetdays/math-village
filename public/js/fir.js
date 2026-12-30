/* 소원 나무 창의 그림: 솔잎까지 그린 전나무, 전구, 눈 덮인 언덕. 가지 그림 12장을 만들어 두고 겹쳐 찍습니다.
 * MV.paintFir(canvas, { w, h, top(나무 꼭대기), base(가지 끝), half(y)(그 높이의 반 너비), S(선명도) }) */
(() => {
const PI = Math.PI, rnd = s => () => (s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 >>> 0, ((s ^ (s >>> 13)) >>> 0) / 4294967296), mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const DEEP = [8, 34, 40], MID = [20, 76, 66], LIT = [66, 138, 106], TIP = [150, 204, 162], ICE = [224, 242, 240];
/* 가지 하나: 아래로 뻗고, 곁가지마다 솔잎. tone 0(그늘) ~ 1(빛) */
const bough = (seed, tone, S) => {
  const r = rnd(seed), W = 110, H = 150, c = document.createElement('canvas'); c.width = W * S; c.height = H * S; const g = c.getContext('2d'); g.scale(S, S); g.translate(W / 2, 6); g.lineCap = 'round';
  const L = 126, stem = t => [Math.sin(t * 2.1 + seed) * 4 * t, L * t], tw = [];
  for (let i = 0; i < 15; i++) { const t = .06 + i / 15 * .9, [x, y] = stem(t), s = i % 2 ? 1 : -1, len = (1 - t) * 34 + 13 + r() * 5; tw.push([x, y, s * (.95 - t * .5 + (r() - .5) * .16), len, t]); } tw.push([...stem(.9), 0, 20, .95]);
  const pass = (n, a, b, w, al, off) => { for (const [x, y, q, len, t] of tw) for (let k = 0; k < n; k++) { const u = (k + r()) / n, bx = x + Math.sin(q) * len * u, by = y + Math.cos(q) * len * u + u * u * 5, side = k % 2 ? 1 : -1, d = q + side * (.62 - u * .3 + (r() - .5) * .3), l = (9.5 - u * 2.5) * (.75 + r() * .5), m = Math.min(1, u * .55 + t * .45 + (r() - .5) * .35); g.strokeStyle = css(mix(a, b, Math.max(0, m)), al); g.lineWidth = w * (.8 + r() * .5); g.beginPath(); g.moveTo(bx, by + off); g.quadraticCurveTo(bx + Math.sin(d) * l * .5, by + Math.cos(d) * l * .5 + off, bx + Math.sin(d) * l, by + Math.cos(d) * l + 1.5 + off); g.stroke(); } };
  const lo = mix(DEEP, MID, tone * .5), hi = mix(MID, LIT, tone), top = mix(LIT, TIP, tone);
  pass(26, mix(DEEP, lo, .4), lo, 2.6, .95, 2.5); pass(30, lo, hi, 1.7, .95, 0); pass(13, hi, top, 1.15, .8, -1); if (tone > .45) pass(4, mix(top, ICE, .5), ICE, 1.2, .62, -2);
  return c;
};
const draw = (cv, o) => {
  const { w, h, top, base, half, S } = o, cx = w / 2, r = rnd(o.seed || 5), g = cv.getContext('2d'); cv.width = Math.round(w * S); cv.height = Math.round(h * S); g.scale(S, S);
  const T = [0, .35, .7, 1].map((t, i) => [0, 1, 2].map(k => bough(11 + i * 7 + k * 31, t, S)));
  /* 줄기 */
  const tr = g.createLinearGradient(cx - 17, 0, cx + 17, 0); tr.addColorStop(0, '#6d4a3c'); tr.addColorStop(.45, '#4d3330'); tr.addColorStop(1, '#2a2030'); g.fillStyle = tr; g.beginPath(); g.moveTo(cx - 12, base - 70); g.lineTo(cx - 17, base + 78); g.quadraticCurveTo(cx, base + 86, cx + 17, base + 78); g.lineTo(cx + 12, base - 70); g.fill();
  const put = (c, x, y, a, s) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s * (r() < .5 ? -1 : 1), s); g.drawImage(c, -55, -6, 110, 150); g.restore(); };
  /* 가지 사이로 하늘이 비치지 않게 속을 채움 */
  g.fillStyle = css(DEEP); g.beginPath(); g.moveTo(cx, top - 22); for (let y = top; y <= base - 40; y += 20) g.lineTo(cx + half(y) * .6, y); for (let y = base - 40; y >= top; y -= 20) g.lineTo(cx - half(y) * .6, y); g.fill();
  const step = 25, per = 5; for (let j = Math.floor((base - top) / step); j >= 0; j--) {
    const y = top + j * step, ph = (j % per) / (per - 1), b = half(y) * (.84 + .2 * ph), z = Math.max(.2, Math.min(.92, b / 135)), n = Math.max(2, Math.round(b / 19));
    /* 층이 바뀌는 곳에 그늘 */
    if (j % per === per - 1) { const q = g.createLinearGradient(0, y + 10, 0, y + 10 + 78 * z + 26); q.addColorStop(0, 'rgba(5,20,34,0)'); q.addColorStop(.35, 'rgba(5,20,34,.6)'); q.addColorStop(1, 'rgba(5,20,34,0)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = q; g.fillRect(0, y + 10, w, 78 * z + 26); g.globalCompositeOperation = 'source-over'; }
    for (let p = 0; p < 2; p++) for (let i = 0; i <= n; i++) { if (p !== i % 2) continue; const t = Math.max(-1, Math.min(1, i / n * 2 - 1 + (r() - .5) * .22)), e = Math.abs(t), k = Math.max(0, Math.min(3, Math.floor(.5 + ph * 1.7 + (r() - .5) * 1.7 + (p ? .5 : 0) - (t > .35 ? .5 : 0) + (t < -.1 && t > -.75 ? .35 : 0)))); put(T[k][Math.floor(r() * 3)], cx + t * Math.max(0, b - 92 * z), y - 66 * z - e * 6 + (r() - .5) * 8, -t * 1.06 + (r() - .5) * .2, z * (.88 + r() * .22)); }
  }
for (let i = 9; i >= 0; i--) { const y = top - 36 + i * 7, q = .17 + i * .016; [[-1, 1], [1, 1], [0, i % 3 ? 0 : 1]].forEach(([d, on], k) => on && put(T[(i + k) % 3 + 1][k], cx, y, -d * (.5 + i * .055), q * (d ? 1 : .9))); }
  /* 왼쪽 위에서 달빛, 오른쪽 아래는 그늘 */
  g.globalCompositeOperation = 'source-atop'; const m = g.createLinearGradient(cx - w * .5, 0, cx + w * .5, 0); m.addColorStop(0, 'rgba(150,200,255,.16)'); m.addColorStop(.38, 'rgba(255,230,170,.07)'); m.addColorStop(1, 'rgba(8,14,46,.5)'); g.fillStyle = m; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  /* 전구: 비스듬히 감긴 줄 */
  const glow = (x, y, R, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, css(c, a)); q.addColorStop(.35, css(c, a * .35)); q.addColorStop(1, css(c, 0)); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); };
  const wires = []; for (let y = top + 62, k = 0; y < base - 26; y += 74, k++) { const b = half(y) * .9, s = k % 2 ? 1 : -1, P = []; for (let i = 0; i <= 40; i++) { const t = i / 40 * 2 - 1; P.push([cx + t * b, y + s * t * 20 + (1 - t * t) * 24]); } wires.push(P); }
  g.lineCap = 'round'; wires.forEach(P => { g.strokeStyle = 'rgba(6,28,32,.38)'; g.lineWidth = 1.3; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); });
  g.globalCompositeOperation = 'lighter'; const bulbs = []; wires.forEach(P => { let d = 14; for (let i = 1; i < P.length; i++) { d += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d > 31) { d = 0; bulbs.push([P[i][0] + (r() - .5) * 3, P[i][1] + 4]); } } }); bulbs.forEach(([x, y]) => glow(x, y, 27, [255, 186, 88], .55)); g.globalCompositeOperation = 'source-over'; bulbs.forEach(([x, y]) => { g.fillStyle = '#fff3cf'; g.beginPath(); g.ellipse(x, y, 2.7, 3.5, 0, 0, 7); g.fill(); });
  o.after?.(g, glow);
};
window.MV.paintFir = draw;
})();
