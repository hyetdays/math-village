/* 수학 마을 — 학년별 랜덤 문제
 * 새 문제 유형을 넣으려면 아래 BANK의 해당 학년 배열에 함수를 하나 추가하면 됩니다.
 * 함수는 다음 중 하나를 돌려줍니다.
 *   { u: 단원, q: 질문, a: 숫자 정답, unit: 단위(선택), sol: 풀이, fig: SVG(선택) }
 *   { u: 단원, q: 질문, c: [정답, 오답, 오답, ...], sol: 풀이, fig: SVG(선택) }
 * $...$ 안은 수식(KaTeX)으로 그려집니다.
 */
(() => {
const MV = window.MV = window.MV || {};

/* ---------- 도구 ---------- */
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[ri(0, arr.length - 1)];
const nz = (a, b) => { let v; do v = ri(a, b); while (!v); return v; };
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const lcm = (a, b) => a / gcd(a, b) * b;
const rd = (v, n = 6) => +v.toFixed(n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fact = n => n < 2 ? 1 : n * fact(n - 1);
const nCr = (n, r) => fact(n) / fact(r) / fact(n - r);
const nPr = (n, r) => fact(n) / fact(n - r);

/* 숫자를 우리말로 읽었을 때 받침에 맞는 조사 */
const josa = (n, pair) => {
  const [a, b] = pair.split('/');           // 받침 있을 때 / 없을 때
  const d = +String(n).replace(/[^0-9]/g, '').slice(-1);
  if (pair === '으로/로') return [0, 3, 6].includes(d) ? a : b;
  return [0, 1, 3, 6, 7, 8].includes(d) ? a : b;
};
/* 수식을 우리말로 읽었을 때 마지막 소리의 받침: 0 없음, 1 있음, 2 ㄹ, null 알 수 없음 */
const batchim = t => {
  t = t.replace(/(\\right|\\[,;! ]|[)\]|\s,.]|\\\}|\\rangle)+$/, '').replace(/(\\right|\\[,;! ]|[)\]|\s,.]|\\\}|\\rangle)+$/, '');
  if (/\\(cdots|ldots)$/.test(t)) return null;
  if (/(\^\{?\\circ\}?|\\%|\\infty|\\pi|\\theta|\\alpha|\\beta)$/.test(t)) return 0;               // 도, 퍼센트, 무한대, 파이, 세타, 알파, 베타
  let m = t.match(/\\text\{\s*(cm|m|km|mm|g|kg|L|mL)\s*\}(\^\{?[23]\}?)?$/); if (m) return /g/.test(m[1]) ? 1 : 0;   // 그램은 받침이 있고, 센티미터와 리터는 없습니다
  if (/\^(\w|\\frac\d\d)$/.test(t)) return 1;                                                     // 제곱
  m = t.match(/\\d?frac(\d)(\d|\w)$/); if (m) return batchim(m[1]);                            // 분수는 분자를 나중에 읽습니다
  if (t.endsWith('}')) {
    const open = e => { let d = 0; for (let i = e; i >= 0; i--) { if (t[i] === '}') d++; if (t[i] === '{' && --d === 0) return i; } return -1; };
    const a = open(t.length - 1), in1 = t.slice(a + 1, -1), pre = t.slice(0, a);
    if (/\\end$/.test(pre)) return null;
    if (pre.endsWith('^')) return 1;
    if (pre.endsWith('}')) { const b = open(a - 1); if (/\\d?frac$/.test(t.slice(0, b))) return batchim(t.slice(b + 1, a - 1)); }
    return batchim(in1);
  }
  const c = t.slice(-1);
  if (/[가-힣]/.test(c)) { const j = (c.charCodeAt(0) - 44032) % 28; return j === 8 ? 2 : j ? 1 : 0; }
  if (/\d/.test(c)) return [1, 2, 0, 1, 0, 0, 1, 2, 2, 0][c];                                      // 영 일 이 삼 사 오 육 칠 팔 구
  if (/[a-z]/i.test(c)) return /l/i.test(c) ? 2 : /[mn]/i.test(c) ? 1 : 0;
  return null;
};
const PAIRS = { 을: '을/를', 를: '을/를', 이: '이/가', 가: '이/가', 은: '은/는', 는: '은/는', 과: '과/와', 와: '과/와', 으로: '으로/로', 로: '으로/로' };
/* 문장에서 $수식$ 바로 뒤에 붙은 조사를 받침에 맞게 고칩니다 */
const particles = s => s.replace(/\$([^$]+)\$(으로|[을를이가은는과와로])(?=[\s,.<’)]|$)/g, (all, t, j) => {
  const b = batchim(t); if (b === null) return all;
  const [x, y] = PAIRS[j].split('/'); return `$${t}$${j.endsWith('로') ? (b === 1 ? x : y) : b ? x : y}`;
});
const J = (n, pair) => `$${n}$${josa(n, pair)}`;

const F = (n, d) => `\\dfrac{${n}}{${d}}`;
/* 기약분수 */
const fr = (n, d) => {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1; n /= g; d /= g;
  if (d === 1) return `${n}`;
  return (n < 0 ? '-' : '') + F(Math.abs(n), d);
};
/* 대분수 */
const mix = (n, d) => {
  const g = gcd(n, d); n /= g; d /= g;
  if (d === 1) return `${n}`;
  const w = Math.floor(n / d), r = n % d;
  return w ? `${w}${F(r, d)}` : F(r, d);
};
/* 다항식 [최고차 … 상수] */
const poly = (cs, x = 'x') => {
  let s = ''; const n = cs.length - 1;
  cs.forEach((c, i) => {
    if (!c) return;
    const p = n - i, v = p ? (p === 1 ? x : `${x}^{${p}}`) : '', m = Math.abs(c);
    s += (s ? (c < 0 ? '-' : '+') : (c < 0 ? '-' : '')) + (m === 1 && p ? '' : m) + v;
  });
  return s || '0';
};
const pm = n => n < 0 ? `-${-n}` : `+${n}`;
const pa = n => n < 0 ? `(${n})` : `${n}`;
const root = (k, m) => m === 1 ? `${k}` : (k === 1 ? '' : k === -1 ? '-' : k) + `\\sqrt{${m}}`;
/* x - p 꼴 */
const xm = (p, x = 'x') => p === 0 ? x : `(${x}${pm(-p)})`;

/* ---------- 그림 ---------- */
const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="문제 그림"><g fill="none" stroke="#17414a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
const tx = (x, y, s, o = '') => `<text x="${x}" y="${y}" fill="#17414a" stroke="none" font-size="16" text-anchor="middle" ${o}>${s}</text>`;
const sh = '#ffe7b0';
/* 도형은 문제의 수로 직접 계산해서 그립니다. 길이의 비와 각의 크기가 실제 값과 같습니다.
 * 점은 화면 좌표 [x, y](아래가 +)이고, 그림의 크기는 그린 것에 맞춰 정해집니다. */
const px = v => Math.round(v * 10) / 10, wide = s => [...String(s)].reduce((w, c) => w + (/[0-9]/.test(c) ? 9.4 : c === 'm' ? 14 : c === ' ' ? 5 : c === '°' ? 7 : 9.5), 0);
const draw = () => {
  let s = '', x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const see = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
  const o = {
    line: (pts, fill, dash) => { pts.forEach(p => see(...p)); s += `<path d="M${pts.map(p => px(p[0]) + ' ' + px(p[1])).join('L')}${fill ? 'Z' : ''}"${fill ? ` fill="${fill}"` : ''}${dash ? ' stroke-dasharray="5 6" stroke-width="2"' : ''}/>`; return o; },
    circle: (x, y, r) => { see(x - r, y - r); see(x + r, y + r); s += `<circle cx="${px(x)}" cy="${px(y)}" r="${px(r)}" fill="#fff3d0"/>`; return o; },
    dot: (x, y) => { s += `<circle cx="${px(x)}" cy="${px(y)}" r="3" fill="#17414a"/>`; return o; },
    text: (x, y, t, a = '') => { const w = wide(t) / 2; see(x - w, y - 9); see(x + w, y + 9); s += tx(px(x), px(y + 5.6), t, a); return o; },
    /* 변 pq의 바깥쪽(점 c의 반대쪽)에 쓰기 */
    edge: (p, q, c, t, at = .5) => { const mx = p[0] + (q[0] - p[0]) * at, my = p[1] + (q[1] - p[1]) * at, l = Math.hypot(q[0] - p[0], q[1] - p[1]); let nx = (q[1] - p[1]) / l, ny = (p[0] - q[0]) / l; if (nx * (c[0] - mx) + ny * (c[1] - my) > 0) { nx = -nx; ny = -ny; } const d = 6 + Math.abs(nx) * wide(t) / 2 + Math.abs(ny) * 8; return o.text(mx + nx * d, my + ny * d, t); },
    /* 각 pvq를 색으로 칠하고 크기를 호 바로 옆에 쓰기. 글씨는 두 변에 닿지 않는 곳 가운데 꼭짓점에서 가장 가까운 자리에 놓고, 호는 글씨 바로 앞까지 넓힙니다.
     * 구하는 각(?, x)은 색을 다르게 칠합니다 */
    angle: (v, p, q, t, r = 17) => {
      const u = a => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l]; }, la = Math.hypot(p[0] - v[0], p[1] - v[1]), lb = Math.hypot(q[0] - v[0], q[1] - v[1]), a = u([p[0] - v[0], p[1] - v[1]]), b = u([q[0] - v[0], q[1] - v[1]]), m = u([a[0] + b[0], a[1] + b[1]]), z = a[0] * b[1] - a[1] * b[0], sin = Math.abs(z), thin = sin < .65 && a[0] * b[0] + a[1] * b[1] > 0, f = thin ? .88 : 1, w = wide(t) * .45 * f, h = 6.3 * f;
      const off = k => (Math.abs(k[1]) * w + Math.abs(k[0]) * h + 3.2) / sin, A = off(b), B = off(a), c = [a[0] * A + b[0] * B, a[1] * A + b[1] * B], near = () => Math.hypot(Math.max(0, Math.abs(c[0]) - w), Math.max(0, Math.abs(c[1]) - h)); while (near() < r + 3) { c[0] += m[0]; c[1] += m[1]; }
      const R = px(Math.max(r, Math.min(near() - 3, la * .8, lb * .8))), at = k => `${px(v[0] + k[0] * R)} ${px(v[1] + k[1] * R)}`, arc = `${at(a)}A${R} ${R} 0 0 ${z > 0 ? 1 : 0} ${at(b)}`;
      s += `<path d="M${px(v[0])} ${px(v[1])}L${arc}Z" fill="${/^[?x]$/.test(t) ? '#a5dccd' : '#ffc08a'}" stroke="none"/><path d="M${arc}" stroke-width="1.8"/><path d="M${at(a)}L${px(v[0])} ${px(v[1])}L${at(b)}"/>`; return o.text(v[0] + c[0], v[1] + c[1], t, thin ? 'style="font-size:15px"' : '');
    },
    /* 점 v의 직각 표시. a, b는 두 변의 방향 */
    right: (v, a, b, k = 10) => { s += `<path d="M${px(v[0] + a[0] * k)} ${px(v[1] + a[1] * k)}L${px(v[0] + (a[0] + b[0]) * k)} ${px(v[1] + (a[1] + b[1]) * k)}L${px(v[0] + b[0] * k)} ${px(v[1] + b[1] * k)}" stroke-width="1.8"/>`; return o; },
    /* 바깥에 긋는 길이 표시선 */
    size: (p, q, c, t) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / l * 7, (q[1] - p[1]) / l * 7], n = [-d[1] / 7 * 4, d[0] / 7 * 4]; [[p, 1], [q, -1]].forEach(([e, k]) => { s += `<path d="M${px(e[0] + d[0] * k + n[0])} ${px(e[1] + d[1] * k + n[1])}L${px(e[0])} ${px(e[1])}L${px(e[0] + d[0] * k - n[0])} ${px(e[1] + d[1] * k - n[1])}" stroke-width="1.6"/>`; }); s += `<path d="M${px(p[0])} ${px(p[1])}L${px(q[0])} ${px(q[1])}" stroke-width="1.6"/>`; return o.edge(p, q, c, t); },
    tick: (p, q, at = .5) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / l * 5, ny = (p[0] - q[0]) / l * 5, x = p[0] + (q[0] - p[0]) * at, y = p[1] + (q[1] - p[1]) * at; s += `<path d="M${px(x - nx)} ${px(y - ny)}L${px(x + nx)} ${px(y + ny)}"/>`; return o; },
    end: () => { const w = Math.ceil(x1 - x0 + 12), h = Math.ceil(y1 - y0 + 12); return svg(w, h, `<g transform="translate(${px(6 - x0)} ${px(6 - y0)})">${s}</g>`); },
  };
  return o;
};
const fit = (w, h, W = 220, H = 122) => Math.min(W / w, H / h), rad = d => d * Math.PI / 180, cm = v => `${v} cm`;
/* 두 각이 a°(위), b°(왼쪽 아래)인 삼각형. 나머지 각이 ? */
const figTri = (a, b) => { const c = 180 - a - b, x = Math.sin(rad(c)) * Math.cos(rad(b)) / Math.sin(rad(a)), y = Math.sin(rad(c)) * Math.sin(rad(b)) / Math.sin(rad(a)), k = fit(Math.max(1, x) - Math.min(0, x), y, 230, 148), P = [x * k, -y * k], Q = [0, 0], R = [k, 0]; return draw().line([Q, R, P], sh).angle(P, Q, R, `${a}°`).angle(Q, R, P, `${b}°`).angle(R, P, Q, '?').end(); };
/* 꼭대기의 각이 t°인 이등변삼각형. 밑각이 ?. 꼭대기가 뾰족하면 같은 길이 표시를 아래로 내려 글씨와 겹치지 않게 */
const figIso = t => { const w = 2 * Math.tan(rad(t / 2)), k = fit(w, 1, 230, 155), P = [0, -k], Q = [-w * k / 2, 0], R = [w * k / 2, 0]; return draw().line([Q, R, P], sh).tick(P, Q, t < 40 ? .74 : .5).tick(P, R, t < 40 ? .74 : .5).angle(P, Q, R, `${t}°`).angle(Q, R, P, '?').end(); };
const figPara = (b, h) => { const e = Math.min(h * .4, b * .3), k = fit(b + e, h), A = [0, 0], B = [b * k, 0], C = [(b + e) * k, -h * k], D = [e * k, -h * k], F = [e * k, 0]; return draw().line([A, B, C, D], sh).line([D, F], '', 1).right(F, [1, 0], [0, -1]).edge(A, B, D, cm(b)).edge(D, F, A, cm(h), .52).end(); };
const figTrap = (a, b, h) => { const e = (b - a) * .4, k = fit(b, h), A = [0, 0], B = [b * k, 0], C = [(e + a) * k, -h * k], D = [e * k, -h * k], F = [e * k, 0]; return draw().line([A, B, C, D], sh).line([D, F], '', 1).right(F, [1, 0], [0, -1]).edge(A, B, D, cm(b)).edge(D, C, A, cm(a)).edge(D, F, A, cm(h), .55).end(); };
const figTriH = (b, h) => { const e = b * .34, k = fit(b, h, 220, 134), A = [0, 0], B = [b * k, 0], C = [e * k, -h * k], F = [e * k, 0]; return draw().line([A, B, C], sh).line([C, F], '', 1).right(F, [1, 0], [0, -1]).edge(A, B, C, cm(b)).edge(C, F, A, cm(h), .72).end(); };
const figRhom = (a, b) => { const k = fit(a, b, 200, 118), x = a * k / 2, y = b * k / 2; return draw().line([[-x, 0], [0, -y], [x, 0], [0, y]], sh).line([[-x, 0], [x, 0]], '', 1).line([[0, -y], [0, y]], '', 1).size([-x, y + 13], [x, y + 13], [0, 0], cm(a)).size([x + 13, -y], [x + 13, y], [0, 0], cm(b)).end(); };
/* 세 모서리를 같은 비율로 줄여 그리는 겨냥도: 가로 a, 세로 b, 높이 c */
const figBox = (a, b, c) => { const X = [Math.cos(rad(20)), Math.sin(rad(20))], Y = [Math.cos(rad(40)), -Math.sin(rad(40))], k = fit(a * X[0] + b * Y[0], a * X[1] - b * Y[1] + c, 215, 138), at = (p, q, r) => [(p * X[0] + q * Y[0]) * k, (p * X[1] + q * Y[1] - r) * k], M = at(a / 2, b / 2, c / 2); return draw().line([at(0, 0, 0), at(a, 0, 0), at(a, 0, c), at(0, 0, c)], sh).line([at(a, 0, 0), at(a, b, 0), at(a, b, c), at(a, 0, c)], '#ffd98a').line([at(0, 0, c), at(a, 0, c), at(a, b, c), at(0, b, c)], '#fff3d0').edge(at(0, 0, 0), at(a, 0, 0), M, cm(a)).edge(at(a, 0, 0), at(a, b, 0), M, cm(b)).edge(at(0, 0, 0), at(0, 0, c), M, cm(c)).end(); };
/* 직각을 낀 두 변이 a(세로), b(가로), 빗변이 c. hide에 적은 변은 x로 */
const figRight = (a, b, c, hide) => { const k = fit(b, a), O = [0, 0], B = [b * k, 0], A = [0, -a * k], M = [b * k / 3, -a * k / 3], n = (id, v) => hide === id ? 'x' : v; return draw().line([O, B, A], sh).right(O, [1, 0], [0, -1], 12).edge(O, B, M, n('b', b)).edge(O, A, M, n('a', a)).edge(A, B, M, n('c', c)).end(); };
/* 원주각 i°. hide: 'cen'이면 중심각이, 'ins'면 원주각이 ? */
const figIns = (i, hide) => { const R = 74, at = d => [R * Math.sin(rad(d)), R * Math.cos(rad(d))], A = at(-i), B = at(i), P = at(194), O = [0, 0], out = (p, t) => [p[0] * 1.17, p[1] * 1.17, t]; return draw().circle(0, 0, R).line([A, O, B]).line([A, P, B]).dot(0, 0).angle(O, A, B, hide === 'cen' ? '?' : `${2 * i}°`, 15).angle(P, A, B, hide === 'ins' ? '?' : `${i}°`).text(...(i < 40 ? [-22, 10] : [-14, -2]), 'O', 'font-size="14"').text(...out(A, 'A')).text(...out(B, 'B')).text(...out(P, 'P')).end(); };
/* 반지름 r, 중심에서 점 P까지 d인 접선 */
const figTan = (r, d) => { const k = fit(r + d, 2 * r, 245, 146), a = Math.acos(r / d), O = [0, 0], P = [d * k, 0], T = [r * k * Math.cos(a), -r * k * Math.sin(a)]; return draw().circle(0, 0, r * k).line([O, P, T], 'none').dot(0, 0).text(-9, 11, 'O').text(P[0] + 12, 0, 'P').text(T[0] * 1.17 + 2, T[1] * 1.17, 'T').edge(O, T, P, r).edge(O, P, T, d, (r + d) / 2 / d).end(); };
const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [10, 24, 26]];
const NAMES = ['지우', '하준이', '서연이', '민준이', '유나', '도윤이', '수아', '은호'];

/* ---------- 초등 3, 4학년 ---------- */
const E34 = [
  () => { const a = ri(125, 689), b = ri(117, 298); return { u: '덧셈', q: `$${a}+${b}$의 값을 구하세요.`, a: a + b, sol: `일의 자리부터 차례로 더하면 $${a}+${b}=${a + b}$입니다.` }; },
  () => { const a = ri(411, 932), b = ri(125, 389); return { u: '뺄셈', q: `$${a}-${b}$의 값을 구하세요.`, a: a - b, sol: `받아내림에 주의하면 $${a}-${b}=${a - b}$입니다.` }; },
  () => { const a = ri(123, 489), b = ri(3, 9); return { u: '곱셈', q: `$${a}\\times ${b}$의 값을 구하세요.`, a: a * b, sol: `$${Math.floor(a / 100) * 100}\\times ${b}=${Math.floor(a / 100) * 100 * b}$, $${a % 100}\\times ${b}=${a % 100 * b}$이므로 더하면 $${a * b}$입니다.` }; },
  () => { const a = ri(13, 59), b = ri(12, 48), t = Math.floor(b / 10) * 10, o = b % 10; return { u: '곱셈', q: `$${a}\\times ${b}$의 값을 구하세요.`, a: a * b, sol: o ? `$${a}\\times ${t}=${a * t}$, $${a}\\times ${o}=${a * o}$이므로 더하면 $${a * b}$입니다.` : `$${a}\\times ${t / 10}=${a * t / 10}$이고 여기에 10배를 하면 $${a * b}$입니다.` }; },
  () => { const d = ri(4, 9), q = ri(11, 28), r = ri(1, d - 1), n = d * q + r, askR = Math.random() < .5; return { u: '나눗셈', q: `$${n}\\div ${d}$의 ${askR ? '나머지를' : '몫을'} 구하세요.`, a: askR ? r : q, sol: `$${d}\\times ${q}=${d * q}$이고 $${n}-${d * q}=${r}$이므로 몫은 $${q}$, 나머지는 $${r}$입니다.` }; },
  () => { const d = pick([3, 4, 5, 6, 8]), n = ri(2, d - 1), k = ri(3, 9), t = d * k; return { u: '분수', q: `$${t}$의 $${F(n, d)}$은 얼마인가요?`, a: k * n, sol: `$${t}$${josa(t, '을/를')} 똑같이 $${d}$묶음으로 나누면 한 묶음은 $${k}$입니다. $${n}$묶음이므로 $${k}\\times ${n}=${k * n}$입니다.` }; },
  () => { const d = ri(5, 13), a = ri(2, d - 1), b = ri(2, d - 1), s = a + b; const show = s < d ? F(s, d) : (s % d ? `${Math.floor(s / d)}${F(s % d, d)}` : `${s / d}`); return { u: '분수의 덧셈', q: `$${F(a, d)}+${F(b, d)}$의 값은 얼마인가요?`, c: [show, F(s, d * 2), F(Math.abs(a - b) || d - 1, d), s + 1 < d ? F(s + 1, d) : `${Math.floor((s + 1) / d)}${(s + 1) % d ? F((s + 1) % d, d) : ''}`, F(a * b, d), s - 1 < d ? F(s - 1, d) : `${Math.floor((s - 1) / d)}${(s - 1) % d ? F((s - 1) % d, d) : ''}`], sol: `분모는 그대로 두고 분자끼리 더합니다. $${a}+${b}=${s}$이므로 $${F(s, d)}$${s >= d ? `, 곧 $${show}$` : ''}입니다.` }; },
  () => { const a = ri(12, 98) / 10, b = ri(105, 489) / 100; return { u: '소수의 덧셈', q: `$${a}+${b}$의 값을 구하세요.`, a: rd(a + b), sol: `소수점의 자리를 맞추어 더하면 $${a.toFixed(2)}+${b.toFixed(2)}=${rd(a + b).toFixed(2)}$입니다.` }; },
  () => { const a = ri(61, 98) / 10, b = ri(13, 57) / 10; return { u: '소수의 뺄셈', q: `$${a}-${b}$의 값을 구하세요.`, a: rd(a - b), sol: `소수점의 자리를 맞추어 빼면 $${a.toFixed(1)}-${b.toFixed(1)}=${rd(a - b)}$입니다.` }; },
  () => { const a = ri(7, 17) * 5, b = ri(6, 14) * 5, x = 180 - a - b; return { u: '각도', q: `삼각형의 세 각 중 두 각의 크기가 $${a}^\\circ$, $${b}^\\circ$입니다. 나머지 한 각의 크기는 몇 도인가요?`, a: x, unit: '°', fig: figTri(a, b), sol: `삼각형의 세 각의 크기의 합은 $180^\\circ$이므로 $180-${a}-${b}=${x}$, 곧 $${x}^\\circ$입니다.` }; },
  () => { const a = ri(12, 24) * 5, b = ri(12, 22) * 5, c = ri(12, 22) * 5, x = 360 - a - b - c; return { u: '각도', q: `사각형의 세 각의 크기가 $${a}^\\circ$, $${b}^\\circ$, $${c}^\\circ$입니다. 나머지 한 각의 크기는 몇 도인가요?`, a: x, unit: '°', sol: `사각형의 네 각의 크기의 합은 $360^\\circ$이므로 $360-${a}-${b}-${c}=${x}$, 곧 $${x}^\\circ$입니다.` }; },
  () => { const b = ri(5, 16) * 5, t = 180 - 2 * b; return { u: '이등변삼각형', q: `두 변의 길이가 같은 이등변삼각형입니다. 꼭대기의 각이 $${t}^\\circ$일 때, 표시한 각의 크기는 몇 도인가요?`, a: b, unit: '°', fig: figIso(t), sol: `나머지 두 각의 합은 $180-${t}=${180 - t}$이고 두 각의 크기가 같으므로 $${180 - t}\\div 2=${b}$, 곧 $${b}^\\circ$입니다.` }; },
  () => { const r = ri(3, 9), n = ri(3, 6); return { u: '원', q: `반지름이 $${r}\\,\\text{cm}$인 원 $${n}$개를 서로 맞닿게 한 줄로 놓았습니다. 한쪽 끝에서 다른 쪽 끝까지의 길이는 몇 cm인가요?`, a: 2 * r * n, unit: 'cm', sol: `원의 지름은 $${r}\\times 2=${2 * r}\\,(\\text{cm})$이고 원이 $${n}$개이므로 $${2 * r}\\times ${n}=${2 * r * n}\\,(\\text{cm})$입니다.` }; },
  () => { const h = ri(1, 7), m = ri(25, 55), dh = ri(1, 3), dm = ri(61 - m, 55), T = h * 60 + m + dh * 60 + dm, f = t => `${Math.floor(t / 60)}시 ${t % 60}분`; return { u: '시간', q: `${pick(NAMES)}가 오후 $${h}$시 $${m}$분에 책을 읽기 시작해서 $${dh}$시간 $${dm}$분 동안 읽었습니다. 다 읽은 시각은 오후 몇 시 몇 분인가요?`.replace(/(준|연|윤)가/, '$1이가'), c: [f(T), f(T - 60), f(T + 10), f(T - 10), f(T + 60), f(T + 5)].map(s => `T:${s}`), sol: `$${m}+${dm}=${m + dm}$(분)이고 $60$분은 $1$시간이므로 오후 ${f(T)}입니다.` }; },
  () => { const a = ri(2, 6), b = ri(4, 9) * 100 + 50 * ri(0, 1), c = ri(1, 4), d = ri(3, 9) * 100 + 50 * ri(0, 1), t = (a + c) * 1000 + b + d; return { u: '들이', q: `$${a}\\,\\text{L}\\;${b}\\,\\text{mL}+${c}\\,\\text{L}\\;${d}\\,\\text{mL}$는 모두 몇 mL인가요?`, a: t, unit: 'mL', sol: `$1\\,\\text{L}=1000\\,\\text{mL}$이므로 $${a * 1000 + b}+${c * 1000 + d}=${t}\\,(\\text{mL})$입니다.` }; },
  () => { const s = ri(3, 40), d = ri(4, 15), k = 4, L = [0, 1, 2, 3].map(i => s + d * i); return { u: '규칙 찾기', q: `규칙에 따라 수를 늘어놓았습니다. □에 알맞은 수는 얼마인가요?<br>$${L.join(',\\;')},\\;\\square$`, a: s + d * k, sol: `$${d}$씩 커지는 규칙이므로 $${L[3]}+${d}=${s + d * k}$입니다.` }; },
  () => { const a = ri(2, 9), b = ri(1, 9), c = ri(10, 19), d = ri(1, 9), v = a * 10000 + b * 1000 + c * 100 + d * 10; return { u: '큰 수', q: `$10000$이 $${a}$개, $1000$이 $${b}$개, $100$이 $${c}$개, $10$이 $${d}$개인 수는 얼마인가요?`, a: v, sol: `$${a * 10000}+${b * 1000}+${c * 100}+${d * 10}=${v}$입니다.` }; },
  () => { const p = ri(4, 9), e = ri(6, 15), l = ri(1, p - 1); const t = p * e + l; return { u: '문장제', q: `쿠키 $${t}$개를 $${p}$명에게 똑같이 나누어 주었더니 $${l}$개가 남았습니다. 한 명이 받은 쿠키는 몇 개인가요?`, a: e, unit: '개', sol: `나누어 준 쿠키는 $${t}-${l}=${p * e}$(개)이므로 한 명이 받은 쿠키는 $${p * e}\\div ${p}=${e}$(개)입니다.` }; },
];

/* ---------- 초등 5, 6학년 ---------- */
const E56 = [
  () => { const a = ri(12, 40), b = ri(3, 9), c = ri(3, 8), e = ri(2, 6), d = e * ri(2, 9); return { u: '혼합 계산', q: `$${a}+${b}\\times ${c}-${d}\\div ${e}$의 값을 구하세요.`, a: a + b * c - d / e, sol: `곱셈과 나눗셈을 먼저 계산하면 $${a}+${b * c}-${d / e}=${a + b * c - d / e}$입니다.` }; },
  () => { const b = ri(3, 9), c = ri(2, 9), d = ri(2, 6), a = ri(b + c + 1, b + c + 12), v = (a - b) * d + c; return { u: '혼합 계산', q: `$(${a}-${b})\\times ${d}+${c}$의 값을 구하세요.`, a: v, sol: `괄호 안을 먼저 계산하면 $${a - b}\\times ${d}+${c}=${(a - b) * d}+${c}=${v}$입니다.` }; },
  () => { const g = ri(4, 14); let p, q; do { p = ri(2, 7); q = ri(2, 7); } while (gcd(p, q) > 1 || p === q); const a = g * p, b = g * q; return { u: '최대공약수', q: `${J(a, '과/와')} $${b}$의 최대공약수를 구하세요.`, a: g, sol: `$${a}=${g}\\times ${p}$, $${b}=${g}\\times ${q}$이고 ${J(p, '과/와')} $${q}$의 공약수는 $1$뿐이므로 최대공약수는 $${g}$입니다.` }; },
  () => { const g = ri(2, 8); let p, q; do { p = ri(2, 7); q = ri(2, 7); } while (gcd(p, q) > 1 || p === q); const a = g * p, b = g * q; return { u: '최소공배수', q: `${J(a, '과/와')} $${b}$의 최소공배수를 구하세요.`, a: g * p * q, sol: `최대공약수가 $${g}$이므로 최소공배수는 $${g}\\times ${p}\\times ${q}=${g * p * q}$입니다.` }; },
  () => { const n = pick([12, 16, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 50, 54, 60]), ds = []; for (let i = 1; i <= n; i++) if (n % i === 0) ds.push(i); return { u: '약수', q: `$${n}$의 약수는 모두 몇 개인가요?`, a: ds.length, unit: '개', sol: `$${n}$의 약수는 $${ds.join(', ')}$이므로 모두 $${ds.length}$개입니다.` }; },
  () => { let a, b, c, d; do { b = ri(3, 9); d = ri(3, 10); a = ri(1, b - 1); c = ri(1, d - 1); } while (b === d || gcd(a, b) > 1 || gcd(c, d) > 1); const m = lcm(b, d), n = a * m / b + c * m / d; return { u: '분수의 덧셈', q: `$${F(a, b)}+${F(c, d)}$의 값은 얼마인가요?`, c: [mix(n, m), mix(a + c, b + d), mix(n + 1, m), mix(Math.max(1, n - 1), m), mix(a + c, m), mix(n + 2, m)], sol: `분모를 $${m}$${josa(m, '으로/로')} 통분하면 $${F(a * m / b, m)}+${F(c * m / d, m)}=${F(n, m)}$${F(n, m) !== mix(n, m) ? `$=${mix(n, m)}$` : ''}입니다.` }; },
  () => { let a, b, c, d; do { b = ri(3, 9); d = ri(3, 10); a = ri(1, b - 1); c = ri(1, d - 1); } while (b === d || gcd(a, b) > 1 || gcd(c, d) > 1 || a * d <= c * b); const m = lcm(b, d), n = a * m / b - c * m / d; return { u: '분수의 뺄셈', q: `$${F(a, b)}-${F(c, d)}$의 값은 얼마인가요?`, c: [mix(n, m), mix(Math.abs(a - c) || 1, Math.abs(b - d)), mix(n + 1, m), mix(n + 2, m), mix(n + 3, m), mix(a * m / b, m)], sol: `분모를 $${m}$${josa(m, '으로/로')} 통분하면 $${F(a * m / b, m)}-${F(c * m / d, m)}=${F(n, m)}$${F(n, m) !== mix(n, m) ? `$=${mix(n, m)}$` : ''}입니다.` }; },
  () => { let a, b, c, d; do { b = ri(3, 9); d = ri(4, 12); a = ri(2, b - 1); c = ri(2, d - 1); } while (gcd(a, b) > 1 || gcd(c, d) > 1 || gcd(a * c, b * d) === 1); return { u: '분수의 곱셈', q: `$${F(a, b)}\\times ${F(c, d)}$의 값은 얼마인가요?`, c: [mix(a * c, b * d), mix(a * d, b * c), mix(a + c, b + d), mix(a * c + 1, b * d), mix(a * c, b + d), mix(a * c + 2, b * d)], sol: `분자는 분자끼리, 분모는 분모끼리 곱하고 약분하면 $${F(a * c, b * d)}=${mix(a * c, b * d)}$입니다.` }; },
  () => { let a, b, c, d; do { b = ri(3, 9); d = ri(3, 9); a = ri(1, b - 1); c = ri(2, d - 1); } while (gcd(a, b) > 1 || gcd(c, d) > 1 || a * d === b * c); return { u: '분수의 나눗셈', q: `$${F(a, b)}\\div ${F(c, d)}$의 값은 얼마인가요?`, c: [mix(a * d, b * c), mix(a * c, b * d), mix(b * c, a * d), mix(a * d + 1, b * c), mix(b * d, a * c), mix(a * d + 2, b * c)], sol: `나누는 분수의 분모와 분자를 바꾸어 곱하면 $${F(a, b)}\\times ${F(d, c)}=${mix(a * d, b * c)}$입니다.` }; },
  () => { const a = ri(12, 78) / 10, b = ri(2, 9) / (Math.random() < .5 ? 10 : 1) + (Math.random() < .4 ? 1 : 0), v = rd(a * b); return { u: '소수의 곱셈', q: `$${a}\\times ${rd(b)}$의 값을 구하세요.`, a: v, sol: `자연수처럼 곱한 뒤 소수점의 위치를 맞추면 $${a}\\times ${rd(b)}=${v}$입니다.` }; },
  () => { const d = ri(2, 9) / 10, q = ri(12, 48) / (Math.random() < .5 ? 10 : 1), n = rd(d * q); return { u: '소수의 나눗셈', q: `$${n}\\div ${d}$의 값을 구하세요.`, a: q, sol: `나누는 수와 나누어지는 수에 똑같이 $10$을 곱하면 $${rd(n * 10)}\\div ${rd(d * 10)}=${q}$입니다.` }; },
  () => { const b = ri(6, 16), h = ri(4, 12); if (h > b * .95 || h < b * .35) return null; return { u: '평행사변형의 넓이', q: `그림과 같은 평행사변형의 넓이는 몇 $\\text{cm}^2$인가요?`, a: b * h, unit: 'cm²', fig: figPara(b, h), sol: `(평행사변형의 넓이)=(밑변)×(높이)이므로 $${b}\\times ${h}=${b * h}\\,(\\text{cm}^2)$입니다.` }; },
  () => { const b = ri(4, 12) * 2, h = ri(5, 13); if (h > b || h < b * .4) return null; return { u: '삼각형의 넓이', q: `그림과 같은 삼각형의 넓이는 몇 $\\text{cm}^2$인가요?`, a: b * h / 2, unit: 'cm²', fig: figTriH(b, h), sol: `(삼각형의 넓이)=(밑변)×(높이)÷2이므로 $${b}\\times ${h}\\div 2=${b * h / 2}\\,(\\text{cm}^2)$입니다.` }; },
  () => { const a = ri(4, 9), b = a + ri(2, 8), h = ri(2, 6) * 2; if (h > b * .9 || h < b * .35) return null; return { u: '사다리꼴의 넓이', q: `그림과 같은 사다리꼴의 넓이는 몇 $\\text{cm}^2$인가요?`, a: (a + b) * h / 2, unit: 'cm²', fig: figTrap(a, b, h), sol: `(사다리꼴의 넓이)=((윗변)+(아랫변))×(높이)÷2이므로 $(${a}+${b})\\times ${h}\\div 2=${(a + b) * h / 2}\\,(\\text{cm}^2)$입니다.` }; },
  () => { const a = ri(5, 10) * 2, b = ri(5, a - 1); if (b < a * .4) return null; return { u: '마름모의 넓이', q: `두 대각선의 길이가 $${a}\\,\\text{cm}$, $${b}\\,\\text{cm}$인 마름모의 넓이는 몇 $\\text{cm}^2$인가요?`, a: a * b / 2, unit: 'cm²', fig: figRhom(a, b), sol: `(마름모의 넓이)=(한 대각선)×(다른 대각선)÷2이므로 $${a}\\times ${b}\\div 2=${a * b / 2}\\,(\\text{cm}^2)$입니다.` }; },
  () => { const a = ri(4, 10), b = ri(3, 8), c = ri(3, 9), v = Math.random() < .5; const s = 2 * (a * b + b * c + a * c); return { u: v ? '직육면체의 부피' : '직육면체의 겉넓이', q: `그림과 같은 직육면체의 ${v ? '부피는 몇 $\\text{cm}^3$' : '겉넓이는 몇 $\\text{cm}^2$'}인가요?`, a: v ? a * b * c : s, unit: v ? 'cm³' : 'cm²', fig: figBox(a, b, c), sol: v ? `(가로)×(세로)×(높이)이므로 $${a}\\times ${b}\\times ${c}=${a * b * c}\\,(\\text{cm}^3)$입니다.` : `서로 다른 세 면의 넓이의 합의 $2$배이므로 $(${a * b}+${b * c}+${a * c})\\times 2=${s}\\,(\\text{cm}^2)$입니다.` }; },
  () => { const p = ri(6, 40) * 500, r = pick([10, 15, 20, 25, 30, 40]), v = p * (100 - r) / 100; return { u: '백분율', q: `정가가 $${p}$원인 음료를 $${r}\\%$ 할인하여 팝니다. 할인된 가격은 얼마인가요?`, a: v, unit: '원', sol: `할인 금액은 $${p}\\times ${F(r, 100)}=${p * r / 100}$(원)이므로 $${p}-${p * r / 100}=${v}$(원)입니다.` }; },
  () => { let a, b; do { a = ri(2, 9); b = ri(2, 9); } while (gcd(a, b) > 1); const k = ri(3, 9); return { u: '비례식', q: `비례식 $${a}:${b}=${a * k}:\\square$ 에서 □에 알맞은 수를 구하세요.`, a: b * k, sol: `외항의 곱과 내항의 곱이 같으므로 $${a}\\times\\square=${b}\\times ${a * k}$, $\\square=${b * k}$입니다.` }; },
  () => { let a, b; do { a = ri(2, 7); b = ri(1, 7); } while (gcd(a, b) > 1 || a <= b); const k = ri(4, 15), n = shuffle(NAMES); return { u: '비례배분', q: `사탕 $${(a + b) * k}$개를 형과 동생이 $${a}:${b}$${josa(b, '으로/로')} 나누어 가집니다. 형이 가지는 사탕은 몇 개인가요?`, a: a * k, unit: '개', sol: `형의 몫은 전체의 $${F(a, a + b)}$이므로 $${(a + b) * k}\\times ${F(a, a + b)}=${a * k}$(개)입니다.` }; },
  () => { const r = ri(2, 12), v = Math.random() < .5; const s = rd(3.14 * r * r), l = rd(2 * 3.14 * r); return { u: v ? '원의 넓이' : '원주', q: `반지름이 $${r}\\,\\text{cm}$인 원의 ${v ? '넓이는 몇 $\\text{cm}^2$' : '둘레(원주)는 몇 cm'}인가요? (원주율: $3.14$)`, a: v ? s : l, unit: v ? 'cm²' : 'cm', sol: v ? `(반지름)×(반지름)×(원주율)이므로 $${r}\\times ${r}\\times 3.14=${s}\\,(\\text{cm}^2)$입니다.` : `(지름)×(원주율)이므로 $${2 * r}\\times 3.14=${l}\\,(\\text{cm})$입니다.` }; },
  () => { const m = ri(72, 92), d = [ri(-9, 9), ri(-9, 9), ri(-9, 9)]; d.push(-d[0] - d[1] - d[2]); const L = d.map(v => m + v); if (Math.max(...L) > 100 || Math.min(...L) < 40) return null; return { u: '평균', q: `네 번 본 수학 시험 점수가 $${L.join(',\\;')}$점입니다. 평균은 몇 점인가요?`, a: m, unit: '점', sol: `점수의 합은 $${m * 4}$이고 $4$번 보았으므로 평균은 $${m * 4}\\div 4=${m}$(점)입니다.` }; },
];

/* ---------- 중학 1, 2학년 ---------- */
const M12 = [
  () => { const a = ri(2, 4), b = ri(1, 3), p = pick([5, 7]), n = 2 ** a * 3 ** b * p; return { u: '소인수분해', q: `$${n}$${josa(n, '을/를')} 소인수분해하면 $2^a\\times 3^b\\times ${p}$입니다. $a+b$의 값을 구하세요. (단, $a$, $b$는 자연수)`, a: a + b, sol: `$${n}=2^{${a}}\\times 3^{${b}}\\times ${p}$이므로 $a=${a}$, $b=${b}$이고 $a+b=${a + b}$입니다.` }; },
  () => { const a = -ri(2, 9), b = ri(2, 8), d = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), c = d * nz(-6, 6); return { u: '정수의 계산', q: `$(${a})\\times ${b}-${pa(c)}\\div ${pa(d)}$의 값을 구하세요.`, a: a * b - c / d, sol: `$(${a})\\times ${b}=${a * b}$, $${pa(c)}\\div ${pa(d)}=${c / d}$이므로 $${a * b}-${pa(c / d)}=${a * b - c / d}$입니다.` }; },
  () => { const a = ri(2, 4), b = ri(2, 6), c = ri(2, 9), v = (-a) ** 3 + b * b - (-c); return { u: '거듭제곱', q: `$(-${a})^3+${b}^2-(-${c})$의 값을 구하세요.`, a: v, sol: `$(-${a})^3=${-(a ** 3)}$, $${b}^2=${b * b}$이므로 $${-(a ** 3)}+${b * b}+${c}=${v}$입니다.` }; },
  () => { const x = nz(-9, 9); let a, c; do { a = nz(-7, 9); c = nz(-7, 9); } while (a === c); const b = nz(-15, 15), d = (a - c) * x + b; if (!d) return null; return { u: '일차방정식', q: `일차방정식 $${poly([a, b])}=${poly([c, d])}$의 해를 구하세요.`, a: x, unit: '', sol: `이항하여 정리하면 $${poly([a - c, 0])}=${d - b}$이므로 $x=${x}$입니다.` }; },
  () => { const x = -ri(2, 5), a = ri(2, 4), b = nz(-6, 6), c = nz(-9, 9), v = a * x * x + b * x + c; return { u: '식의 값', q: `$x=${x}$일 때, $${poly([a, b, c])}$의 값을 구하세요.`, a: v, sol: `$${a}\\times(${x})^2${b < 0 ? '-' : '+'}${Math.abs(b)}\\times(${x})${pm(c)}=${a * x * x}${pm(b * x)}${pm(c)}=${v}$입니다.` }; },
  () => { const p = nz(-8, 8), q = nz(-9, 9); if (Math.abs(p) < 2) return null; return { u: '반비례', q: `반비례 관계 $y=${F('a', 'x')}$의 그래프가 점 $(${p},\\,${q})$${josa(q, '을/를')} 지날 때, 상수 $a$의 값을 구하세요.`, a: p * q, sol: `$x=${p}$, $y=${q}$${josa(q, '을/를')} 대입하면 $a=xy=${pa(p)}\\times ${pa(q)}=${p * q}$입니다.` }; },
  () => { const r = ri(3, 12), th = pick([30, 45, 60, 72, 90, 120, 135, 150]), v = Math.random() < .5, n = v ? r * r * th : 2 * r * th, d = 360; const P = (a, b) => { const g = gcd(a, b); a /= g; b /= g; return b === 1 ? (a === 1 ? '\\pi' : `${a}\\pi`) : `${F(a, b)}\\pi`; }; const ex = v ? '\\,\\text{cm}^2' : '\\,\\text{cm}'; return { u: v ? '부채꼴의 넓이' : '부채꼴의 호의 길이', q: `반지름의 길이가 $${r}\\,\\text{cm}$이고 중심각의 크기가 $${th}^\\circ$인 부채꼴의 ${v ? '넓이' : '호의 길이'}는?`, c: [P(n, d), P(v ? 2 * r * th : r * r * th, d), P(n * 2, d), P(n, d * 2), P(n + th * r, d), P(n * 3, d)].map(s => s + ex), sol: v ? `$\\pi\\times ${r}^2\\times ${F(th, 360)}=${P(n, d)}\\,(\\text{cm}^2)$입니다.` : `$2\\pi\\times ${r}\\times ${F(th, 360)}=${P(n, d)}\\,(\\text{cm})$입니다.` }; },
  () => { const n = pick([5, 6, 8, 9, 10, 12]), one = Math.random() < .5, s = 180 * (n - 2); return { u: '다각형의 내각', q: one ? `정${{ 5: '오', 6: '육', 8: '팔', 9: '구', 10: '십', 12: '십이' }[n]}각형의 한 내각의 크기는 몇 도인가요?` : `${{ 5: '오', 6: '육', 8: '팔', 9: '구', 10: '십', 12: '십이' }[n]}각형의 내각의 크기의 합은 몇 도인가요?`, a: one ? s / n : s, unit: '°', sol: `$n$각형의 내각의 크기의 합은 $180^\\circ\\times(n-2)$이므로 $180^\\circ\\times ${n - 2}=${s}^\\circ$${one ? `이고, 한 내각은 $${s}^\\circ\\div ${n}=${s / n}^\\circ$` : ''}입니다.` }; },
  () => { const m = ri(3, 8), n = ri(2, 6), k = ri(2, m + n - 2), x = pick(['a', 'x', 'b']); return { u: '지수법칙', q: `$${x}^{${m}}\\times ${x}^{${n}}\\div ${x}^{${k}}=${x}^{\\square}$ 일 때, □에 알맞은 수를 구하세요.`, a: m + n - k, sol: `밑이 같으면 곱은 지수를 더하고 나눗셈은 지수를 빼므로 $${m}+${n}-${k}=${m + n - k}$입니다.` }; },
  () => { const m = ri(2, 4), n = ri(2, 4), k = ri(2, 3); return { u: '지수법칙', q: `$(x^{${m}}y^{${n}})^{${k}}=x^{a}y^{b}$ 일 때, $a+b$의 값을 구하세요. (단, $a$, $b$는 자연수)`, a: k * (m + n), sol: `$(x^{${m}}y^{${n}})^{${k}}=x^{${m * k}}y^{${n * k}}$이므로 $a+b=${m * k}+${n * k}=${k * (m + n)}$입니다.` }; },
  () => { const x = nz(-5, 6), y = nz(-5, 6); let a, b, c, d; do { a = ri(1, 4); b = nz(-4, 4); c = ri(1, 4); d = nz(-4, 4); } while (a * d === b * c); const L = (p, q) => { const s = poly([p, 0]); return s + (q < 0 ? '-' : '+') + (Math.abs(q) === 1 ? '' : Math.abs(q)) + 'y'; }; return { u: '연립방정식', q: `연립방정식 $\\begin{cases}${L(a, b)}=${a * x + b * y}\\\\ ${L(c, d)}=${c * x + d * y}\\end{cases}$ 의 해가 $x=a$, $y=b$일 때, $a+b$의 값을 구하세요.`, a: x + y, sol: `두 식을 연립하여 풀면 $x=${x}$, $y=${y}$이므로 $a+b=${x + y}$입니다.` }; },
  () => { const a = ri(2, 6), k = ri(3, 9), b = nz(-9, 9), r = ri(0, a - 1), c = a * k + b + r; return { u: '일차부등식', q: `일차부등식 $${poly([a, b])}\\le ${c}$${josa(c, '을/를')} 만족시키는 자연수 $x$는 모두 몇 개인가요?`, a: k, unit: '개', sol: `$${a}x\\le ${c - b}$에서 $x\\le ${fr(c - b, a)}$이므로 자연수 $x$는 $1$부터 $${k}$까지 $${k}$개입니다.` }; },
  () => { const m = nz(-5, 5), n = nz(-8, 8), x1 = ri(-4, 1), x2 = x1 + ri(2, 4), y = Math.random() < .5; return { u: '일차함수', q: `두 점 $(${x1},\\,${m * x1 + n})$, $(${x2},\\,${m * x2 + n})$${josa(m * x2 + n, '을/를')} 지나는 일차함수의 그래프의 ${y ? '$y$절편을' : '기울기를'} 구하세요.`, a: y ? n : m, sol: `기울기는 $${F(`${m * x2 + n}-${pa(m * x1 + n)}`, `${x2}-${pa(x1)}`)}=${m}$이고, 식은 $y=${poly([m, n])}$이므로 ${y ? `$y$절편은 $${n}$` : `기울기는 $${m}$`}입니다.` }; },
  () => { const s = ri(3, 11); let k = 0; for (let i = 1; i < 7; i++) for (let j = 1; j < 7; j++) if (i + j === s) k++; return { u: '확률', q: `서로 다른 두 개의 주사위를 동시에 던질 때, 나온 두 눈의 수의 합이 $${s}$일 확률은?`, c: [fr(k, 36), fr(k + 1, 36), fr(k + 2, 36), fr(1, 11), fr(k, 12), fr(k + 3, 36)], sol: `모든 경우의 수는 $36$, 합이 $${s}$인 경우는 $${k}$가지이므로 확률은 $${F(k, 36)}${fr(k, 36) !== F(k, 36) ? `=${fr(k, 36)}` : ''}$입니다.` }; },
  () => { const [a, b, c] = pick(TRIPLES), hyp = Math.random() < .5; return { u: '피타고라스 정리', q: `그림과 같은 직각삼각형에서 $x$의 값을 구하세요.`, a: hyp ? c : b, fig: figRight(a, b, c, hyp ? 'c' : 'b'), sol: hyp ? `$x^2=${a}^2+${b}^2=${c * c}$이고 $x>0$이므로 $x=${c}$입니다.` : `$x^2=${c}^2-${a}^2=${b * b}$이고 $x>0$이므로 $x=${b}$입니다.` }; },
  () => { let m, n; do { m = ri(2, 5); n = ri(3, 7); } while (m >= n || gcd(m, n) > 1); const k = ri(1, 4); return { u: '닮음과 넓이', q: `닮음비가 $${m}:${n}$인 두 닮은 도형이 있습니다. 작은 도형의 넓이가 $${m * m * k}\\,\\text{cm}^2$일 때, 큰 도형의 넓이는 몇 $\\text{cm}^2$인가요?`, a: n * n * k, unit: 'cm²', sol: `넓이의 비는 $${m}^2:${n}^2=${m * m}:${n * n}$이므로 큰 도형의 넓이는 $${n * n}\\times ${k}=${n * n * k}\\,(\\text{cm}^2)$입니다.` }; },
  () => { const a = ri(2, 4), b = ri(2, 6), c = nz(-7, 7), d = ri(2, 4), e = ri(1, 5), f = nz(-6, 6); const X = a * b - d * e, Y = a * c - d * f; if (!X || !Y) return null; return { u: '다항식의 계산', q: `$${a}(${poly([b, c])})-${d}(${poly([e, f])})$를 간단히 하면?`, c: [poly([X, Y]), poly([X, a * c + d * f]), poly([a * b + d * e, Y]), poly([X, -Y]), poly([X, a * c - f]), poly([X + 1, Y])], sol: `괄호를 풀면 $${poly([a * b, a * c])}${poly([-d * e, -d * f])}=${poly([X, Y])}$입니다.` }; },
  () => { const n = ri(5, 10); return { u: '경우의 수', q: `$${n}$명의 학생 중에서 회장 $1$명과 부회장 $1$명을 뽑는 경우의 수를 구하세요.`, a: n * (n - 1), sol: `회장을 뽑는 경우는 $${n}$가지, 그 각각에 대하여 부회장을 뽑는 경우는 $${n - 1}$가지이므로 $${n}\\times ${n - 1}=${n * (n - 1)}$입니다.` }; },
];

/* ---------- 중학 3학년 ---------- */
const SQF = [2, 3, 5, 6, 7];
const M3 = [
  () => { const k = ri(2, 6), m = pick(SQF); return { u: '제곱근의 성질', q: `$\\sqrt{${k * k * m}}=a\\sqrt{${m}}$ 일 때, 유리수 $a$의 값을 구하세요.`, a: k, sol: `$\\sqrt{${k * k * m}}=\\sqrt{${k}^2\\times ${m}}=${k}\\sqrt{${m}}$이므로 $a=${k}$입니다.` }; },
  () => { const m = pick([2, 3, 5]), a = ri(2, 5), b = ri(2, 6), c = ri(1, 4), v = a + b - c; return { u: '근호를 포함한 식', q: `$\\sqrt{${a * a * m}}+\\sqrt{${b * b * m}}-${root(c, m)}=k\\sqrt{${m}}$ 일 때, 유리수 $k$의 값을 구하세요.`, a: v, sol: `$${root(a, m)}+${root(b, m)}-${root(c, m)}=${root(v, m)}$이므로 $k=${v}$입니다.` }; },
  () => { const m = pick([2, 3, 5, 6, 7]), a = m * ri(1, 4) * (Math.random() < .5 ? 1 : 2); const k = a / m; return { u: '분모의 유리화', q: `$${F(a, `\\sqrt{${m}}`)}$의 분모를 유리화하면?`, c: [root(k, m), root(a, m), root(k + 1, m), F(`\\sqrt{${m}}`, a), root(k * 2, m), root(k + 2, m)], sol: `분모와 분자에 $\\sqrt{${m}}$${josa(m, '을/를')} 곱하면 $${F(`${a}\\sqrt{${m}}`, m)}=${root(k, m)}$입니다.` }; },
  () => { const a = ri(1, 4), b = nz(-6, 6), c = ri(1, 4), d = nz(-6, 6); return { u: '다항식의 곱셈', q: `$(${poly([a, b])})(${poly([c, d])})$를 전개했을 때, $x$의 계수를 구하세요.`, a: a * d + b * c, sol: `전개하면 $${poly([a * c, a * d + b * c, b * d])}$이므로 $x$의 계수는 $${a * d + b * c}$입니다.` }; },
  () => { const x = ri(1, 7), y = nz(-5, 6), s = x + y, p = x * y; if (!s) return null; return { u: '곱셈 공식', q: `$x+y=${s}$, $xy=${p}$일 때, $x^2+y^2$의 값을 구하세요.`, a: x * x + y * y, sol: `$x^2+y^2=(x+y)^2-2xy=${s * s}-2\\times ${pa(p)}=${x * x + y * y}$입니다.` }; },
  () => { let a = nz(-8, 8), b = nz(-8, 8); if (a === b || a === -b) return null; if (a < b) [a, b] = [b, a]; const f = (p, q) => { if (p < q) [p, q] = [q, p]; return p === q ? `${xm(-p)}^2` : `${xm(-p)}${xm(-q)}`; }; return { u: '인수분해', q: `$${poly([1, a + b, a * b])}$${josa(a * b, '을/를')} 인수분해하면?`, c: [f(a, b), f(-a, -b), f(a, -b), f(-a, b), f(a + 1, b - 1 || 1), f(a + b, 1)], sol: `곱이 $${a * b}$, 합이 $${a + b}$인 두 수는 $${a}$, $${b}$이므로 $${f(a, b)}$입니다.` }; },
  () => { let a = nz(-8, 8), b = nz(-8, 8); if (a === b) return null; const m = Math.max(a, b); return { u: '이차방정식', q: `이차방정식 $${poly([1, -(a + b), a * b])}=0$의 두 근 중 큰 근을 구하세요.`, a: m, sol: `$${xm(a)}${xm(b)}=0$에서 $x=${a}$ 또는 $x=${b}$이므로 큰 근은 $${m}$입니다.` }; },
  () => { let b, c, D; do { b = pick([-7, -5, -3, -1, 1, 3, 5, 7]); c = nz(-6, 6); D = b * b - 4 * c; } while (D <= 0 || [4, 9, 16, 25, 49].some(q => D % q === 0) || D === 1); const f = (p, d) => F(`${p}\\pm\\sqrt{${d}}`, 2); return { u: '근의 공식', q: `이차방정식 $${poly([1, b, c])}=0$의 해는?`, c: [`x=${f(-b, D)}`, `x=${f(b, D)}`, `x=${f(-b, b * b + 4 * c > 0 ? b * b + 4 * c : D + 4)}`, `x=${-b}\\pm\\sqrt{${D}}`, `x=${f(b, D + 4)}`], sol: `근의 공식에서 $x=${F(`${-b}\\pm\\sqrt{${pa(b)}^2-4\\times ${pa(c)}}`, 2)}=${f(-b, D)}$입니다.` }; },
  () => { const a = pick([1, 2, -1, -2]), p = nz(-4, 4), q = nz(-7, 7); const P = (x, y) => `(${x},\\,${y})`; return { u: '이차함수의 꼭짓점', q: `이차함수 $y=${poly([a, -2 * a * p, a * p * p + q])}$의 그래프의 꼭짓점의 좌표는?`, c: [P(p, q), P(-p, q), P(p, -q), P(-p, -q), P(p, a * p * p + q), P(2 * p, q)], sol: `$y=${a === 1 ? '' : a === -1 ? '-' : a}${xm(p)}^2${pm(q)}$이므로 꼭짓점의 좌표는 $${P(p, q)}$입니다.` }; },
  () => { const a = nz(-4, 4), p = ri(-3, 3), q = nz(-6, 6), x = p + pick([-2, -1, 1, 2]); return { u: '이차함수', q: `꼭짓점의 좌표가 $(${p},\\,${q})$이고 점 $(${x},\\,${a * (x - p) ** 2 + q})$${josa(a * (x - p) ** 2 + q, '을/를')} 지나는 이차함수를 $y=a${xm(p)}^2${pm(q)}$${josa(q, '으로/로')} 나타낼 때, 상수 $a$의 값을 구하세요.`, a, sol: `$x=${x}$, $y=${a * (x - p) ** 2 + q}$${josa(a * (x - p) ** 2 + q, '을/를')} 대입하면 $${a * (x - p) ** 2 + q}=${(x - p) ** 2 === 1 ? '' : (x - p) ** 2}a${pm(q)}$이므로 $a=${a}$입니다.` }; },
  () => { const [a, b, c] = pick(TRIPLES), t = pick(['\\sin', '\\cos', '\\tan']); const S = { '\\sin': [a, c], '\\cos': [b, c], '\\tan': [a, b] }; const o = Object.values(S); return { u: '삼각비', q: `$\\angle C=90^\\circ$인 직각삼각형 $ABC$에서 $\\overline{BC}=${a}$, $\\overline{AC}=${b}$, $\\overline{AB}=${c}$일 때, $${t} A$의 값은?`, c: [fr(...S[t]), ...o.map(v => fr(...v)), fr(c, a), fr(c, b), fr(b, a)], sol: `${t === '\\sin' ? '(높이)÷(빗변)' : t === '\\cos' ? '(밑변)÷(빗변)' : '(높이)÷(밑변)'}이므로 $${t} A=${fr(...S[t])}$입니다.` }; },
  () => { const E = [['\\sin 30^\\circ+\\cos 60^\\circ', '1', '\\dfrac12+\\dfrac12'], ['\\tan 45^\\circ-\\sin 30^\\circ', '\\dfrac{1}{2}', '1-\\dfrac12'], ['\\sin 60^\\circ\\times\\tan 30^\\circ', '\\dfrac{1}{2}', '\\dfrac{\\sqrt3}{2}\\times\\dfrac{\\sqrt3}{3}'], ['\\cos 30^\\circ\\times\\tan 60^\\circ', '\\dfrac{3}{2}', '\\dfrac{\\sqrt3}{2}\\times\\sqrt3'], ['\\sin 45^\\circ\\times\\cos 45^\\circ', '\\dfrac{1}{2}', '\\dfrac{\\sqrt2}{2}\\times\\dfrac{\\sqrt2}{2}'], ['\\sin 60^\\circ+\\cos 30^\\circ', '\\sqrt{3}', '\\dfrac{\\sqrt3}{2}+\\dfrac{\\sqrt3}{2}'], ['\\cos 60^\\circ+\\tan 45^\\circ', '\\dfrac{3}{2}', '\\dfrac12+1'], ['\\tan 60^\\circ\\times\\tan 30^\\circ', '1', '\\sqrt3\\times\\dfrac{\\sqrt3}{3}']]; const [e, v, s] = pick(E); return { u: '특수각의 삼각비', q: `$${e}$의 값은?`, c: [v, ...shuffle(['1', '\\dfrac{1}{2}', '\\dfrac{3}{2}', '\\sqrt{3}', '\\dfrac{\\sqrt{2}}{2}', '\\dfrac{\\sqrt{3}}{2}', '0'])], sol: `$${s}=${v}$입니다.` }; },
  () => { const h = ri(3, 12) * 2; return { u: '삼각비의 활용', q: `길이가 $${h}\\,\\text{m}$인 사다리가 지면과 $30^\\circ$의 각을 이루며 벽에 기대어 있습니다. 사다리가 벽에 닿은 곳의 높이는 몇 m인가요?`, a: h / 2, unit: 'm', sol: `$${h}\\times\\sin 30^\\circ=${h}\\times\\dfrac12=${h / 2}\\,(\\text{m})$입니다.` }; },
  () => { const i = ri(35, 58), rev = Math.random() < .5; return { u: '원주각', q: rev ? `그림의 원 $O$에서 $\\angle APB=${i}^\\circ$일 때, $\\angle AOB$의 크기는 몇 도인가요?` : `그림의 원 $O$에서 $\\angle AOB=${2 * i}^\\circ$일 때, $\\angle APB$의 크기는 몇 도인가요?`, a: rev ? 2 * i : i, unit: '°', fig: figIns(i, rev ? 'cen' : 'ins'), sol: `한 호에 대한 원주각의 크기는 중심각의 크기의 $\\dfrac12$이므로 ${rev ? `중심각은 $${i}^\\circ\\times 2=${2 * i}^\\circ$` : `원주각은 $${2 * i}^\\circ\\div 2=${i}^\\circ$`}입니다.` }; },
  () => { const [r, t, d] = pick(TRIPLES); return { u: '원의 접선', q: `그림에서 $\\overline{PT}$는 원 $O$의 접선이고 점 $T$는 접점입니다. 반지름의 길이가 $${r}$, $\\overline{OP}=${d}$일 때, $\\overline{PT}$의 길이를 구하세요.`, a: t, fig: figTan(r, d), sol: `$\\angle OTP=90^\\circ$이므로 $\\overline{PT}=\\sqrt{${d}^2-${r}^2}=\\sqrt{${t * t}}=${t}$입니다.` }; },
  () => { const m = ri(5, 15), D = pick([[-2, -1, 0, 1, 2], [-4, -2, 0, 2, 4], [-3, -1, 0, 1, 3], [-3, -2, 0, 1, 4], [-4, -1, 0, 2, 3], [-4, 1, 1, 1, 1], [-5, 0, 0, 0, 5]]), s = D.reduce((x, y) => x + y * y, 0); const L = shuffle(D.map(v => m + v)); return { u: '산포도', q: `다섯 개의 변량 $${L.join(',\\;')}$의 분산을 구하세요.`, a: s / 5, sol: `평균은 $${m}$이고 편차의 제곱의 합은 $${s}$이므로 분산은 $${F(s, 5)}=${s / 5}$입니다.` }; },
];

/* ---------- 고등 1학년 ---------- */
const H1 = [
  () => { const k = nz(-3, 3), a = nz(-4, 4), b = nz(-5, 5), c = nz(-9, 9), v = k ** 3 + a * k * k + b * k + c; return { u: '나머지정리', q: `다항식 $P(x)=${poly([1, a, b, c])}$${josa(c, '을/를')} $x${pm(-k)}$${josa(k, '으로/로')} 나눈 나머지를 구하세요.`, a: v, sol: `나머지정리에 의하여 나머지는 $P(${k})=${v}$입니다.` }; },
  () => { const k = nz(-3, 3), a = nz(-6, 6), b = nz(-6, 6), c = -(k ** 3 + a * k * k + b * k); if (!c) return null; const t = `x^3+ax^2${b < 0 ? '-' : '+'}${Math.abs(b) === 1 ? '' : Math.abs(b)}x${pm(c)}`; return { u: '인수정리', q: `다항식 $P(x)=${t}$${josa(c, '이/가')} $x${pm(-k)}$${josa(k, '으로/로')} 나누어떨어질 때, 상수 $a$의 값을 구하세요.`, a, sol: `인수정리에 의하여 $P(${k})=0$입니다. $${k ** 3}+${k * k === 1 ? '' : k * k}a${pm(b * k)}${pm(c)}=0$에서 $a=${a}$입니다.` }; },
  () => { const a = nz(-5, 5), b = nz(-5, 5), c = nz(-5, 5), d = nz(-5, 5), z = (p, q) => `${p}${q < 0 ? '-' : '+'}${Math.abs(q) === 1 ? '' : Math.abs(q)}i`, re = a * c - b * d, im = a * d + b * c, rl = Math.random() < .5; return { u: '복소수', q: `$(${z(a, b)})(${z(c, d)})$를 $p+qi$ 꼴로 나타낼 때, $${rl ? 'p' : 'q'}$의 값을 구하세요. (단, $p$, $q$는 실수, $i=\\sqrt{-1}$)`, a: rl ? re : im, sol: `$i^2=-1$이므로 $p=${pa(a)}\\times ${pa(c)}-${pa(b)}\\times ${pa(d)}=${re}$, $q=${pa(a)}\\times ${pa(d)}+${pa(b)}\\times ${pa(c)}=${im}$입니다.` }; },
  () => { const n = ri(13, 99), v = ['1', 'i', '-1', '-i'][n % 4]; return { u: '복소수', q: `$i=\\sqrt{-1}$일 때, $i^{${n}}$의 값은?`, c: [v, '1', '-1', 'i', '-i'], sol: `$i^4=1$이고 $${n}=4\\times ${Math.floor(n / 4)}${n % 4 ? `+${n % 4}` : ''}$이므로 $i^{${n}}=${n % 4 ? `i^{${n % 4}}=` : ''}${v}$입니다.`.replace('i^{1}=i', 'i') }; },
  () => { const b = nz(-6, 6), c = nz(-5, 5); return { u: '근과 계수의 관계', q: `이차방정식 $${poly([1, b, c])}=0$의 두 근을 $\\alpha$, $\\beta$라 할 때, $\\alpha^2+\\beta^2$의 값을 구하세요.`, a: b * b - 2 * c, sol: `$\\alpha+\\beta=${-b}$, $\\alpha\\beta=${c}$이므로 $\\alpha^2+\\beta^2=(${-b})^2-2\\times ${pa(c)}=${b * b - 2 * c}$입니다.` }; },
  () => { const m = ri(2, 11); return { u: '판별식', q: `이차방정식 $x^2+kx+${m * m}=0$이 중근을 가질 때, 양수 $k$의 값을 구하세요.`, a: 2 * m, sol: `$D=k^2-4\\times ${m * m}=0$에서 $k^2=${4 * m * m}$이고 $k>0$이므로 $k=${2 * m}$입니다.` }; },
  () => { const p = ri(-6, 2), q = p + ri(2, 8), eq = Math.random() < .5, n = eq ? q - p + 1 : q - p - 1; return { u: '이차부등식', q: `이차부등식 $${poly([1, -(p + q), p * q])}${eq ? '\\le' : '<'} 0$을 만족시키는 정수 $x$의 개수를 구하세요.`, a: n, unit: '개', sol: `$${xm(p)}${xm(q)}${eq ? '\\le' : '<'} 0$에서 $${p}${eq ? '\\le' : '<'} x${eq ? '\\le' : '<'} ${q}$이므로 정수 $x$는 $${n}$개입니다.` }; },
  () => { const [a, b, c] = pick(TRIPLES), x = ri(-6, 5), y = ri(-6, 5), s = pick([1, -1]); return { u: '두 점 사이의 거리', q: `두 점 $A(${x},\\,${y})$, $B(${x + a},\\,${y + s * b})$ 사이의 거리를 구하세요.`, a: c, sol: `$\\overline{AB}=\\sqrt{${a}^2+${pa(s * b)}^2}=\\sqrt{${c * c}}=${c}$입니다.` }; },
  () => { const m = ri(1, 4), n = ri(1, 4); if (m === n) return null; const x1 = ri(-8, 4), k = nz(-3, 4), x2 = x1 + (m + n) * k, v = x1 + m * k; return { u: '내분점', q: `수직선 위의 두 점 $A(${x1})$, $B(${x2})$에 대하여 선분 $AB$를 $${m}:${n}$${josa(n, '으로/로')} 내분하는 점의 좌표를 구하세요.`, a: v, sol: `$${F(`${m}\\times ${pa(x2)}+${n}\\times ${pa(x1)}`, `${m}+${n}`)}=${v}$입니다.` }; },
  () => { const [a, b, h] = pick([[3, 4, 5], [4, 3, 5], [3, -4, 5], [4, -3, 5], [5, 12, 13], [12, -5, 13], [6, 8, 10], [8, -6, 10]]), x = ri(-4, 5), y = ri(-4, 5), d = ri(1, 6), s = pick([1, -1]), c = s * d * h - a * x - b * y; if (!c) return null; return { u: '점과 직선 사이의 거리', q: `점 $(${x},\\,${y})$${josa(y, '과/와')} 직선 $${a}x${b < 0 ? '-' : '+'}${Math.abs(b)}y${pm(c)}=0$ 사이의 거리를 구하세요.`, a: d, sol: `$${F(`|${a}\\times ${pa(x)}${b < 0 ? '-' : '+'}${Math.abs(b)}\\times ${pa(y)}${pm(c)}|`, `\\sqrt{${a}^2+${pa(b)}^2}`)}=${F(d * h, h)}=${d}$입니다.` }; },
  () => { const a = nz(-5, 5), b = nz(-5, 5), r = ri(2, 7), C = a * a + b * b - r * r, T = (k, v) => k === 0 ? '' : `${k < 0 ? '-' : '+'}${Math.abs(k) === 1 ? '' : Math.abs(k)}${v}`; return { u: '원의 방정식', q: `원 $x^2+y^2${T(-2 * a, 'x')}${T(-2 * b, 'y')}${C ? pm(C) : ''}=0$의 반지름의 길이를 구하세요.`, a: r, sol: `$${xm(a)}^2+${xm(b, 'y')}^2=${r * r}$이므로 반지름의 길이는 $${r}$입니다.` }; },
  () => { const i = ri(3, 9), a = i + ri(4, 14), b = i + ri(4, 14); return { u: '집합', q: `두 집합 $A$, $B$에 대하여 $n(A)=${a}$, $n(B)=${b}$, $n(A\\cap B)=${i}$일 때, $n(A\\cup B)$를 구하세요.`, a: a + b - i, sol: `$n(A\\cup B)=n(A)+n(B)-n(A\\cap B)=${a}+${b}-${i}=${a + b - i}$입니다.` }; },
  () => { const n = ri(4, 7), k = ri(1, 3); return { u: '부분집합', q: `집합 $A=\\{${Array.from({ length: n }, (_, i) => i + 1).join(',\\,')}\\}$의 부분집합 중에서 ${Array.from({ length: k }, (_, i) => `$${i + 1}$`).join(', ')}${josa(k, '을/를')} ${k === 1 ? '반드시' : '모두'} 원소로 갖는 부분집합의 개수를 구하세요.`, a: 2 ** (n - k), unit: '개', sol: `나머지 원소 $${n - k}$개로 만들 수 있는 부분집합의 개수와 같으므로 $2^{${n - k}}=${2 ** (n - k)}$입니다.` }; },
  () => { const a = ri(2, 5), b = nz(-7, 7), c = nz(-5, 5), k = nz(-3, 4), g = k * k + c; return { u: '합성함수', q: `두 함수 $f(x)=${poly([a, b])}$, $g(x)=${poly([1, 0, c])}$에 대하여 $(f\\circ g)(${k})$의 값을 구하세요.`, a: a * g + b, sol: `$g(${k})=${g}$이므로 $(f\\circ g)(${k})=f(${g})=${a * g + b}$입니다.` }; },
  () => { const a = nz(-5, 6), b = nz(-9, 9), x = nz(-6, 8); if (Math.abs(a) < 2) return null; return { u: '역함수', q: `함수 $f(x)=${poly([a, b])}$에 대하여 $f^{-1}(${a * x + b})$의 값을 구하세요.`, a: x, sol: `$f^{-1}(${a * x + b})=k$라 하면 $f(k)=${a * x + b}$입니다. $${poly([a, b], 'k')}=${a * x + b}$에서 $k=${x}$입니다.` }; },
  () => { const n = ri(5, 8), r = ri(2, 3), c = Math.random() < .5; return { u: c ? '조합' : '순열', q: c ? `서로 다른 책 $${n}$권 중에서 $${r}$권을 고르는 경우의 수를 구하세요.` : `서로 다른 책 $${n}$권 중에서 $${r}$권을 뽑아 책꽂이에 한 줄로 꽂는 경우의 수를 구하세요.`, a: c ? nCr(n, r) : nPr(n, r), sol: c ? `$_{${n}}\\mathrm{C}_{${r}}=${nCr(n, r)}$입니다.` : `$_{${n}}\\mathrm{P}_{${r}}=${nPr(n, r)}$입니다.` }; },
  () => { const p = ri(-1, 3), q = nz(-6, 6), l = p - ri(1, 2), r = p + ri(2, 4), mx = Math.random() < .5, M = (r - p) ** 2 + q; if ((p - l) > (r - p)) return null; return { u: '이차함수의 최대·최소', q: `$${l}\\le x\\le ${r}$에서 이차함수 $y=${poly([1, -2 * p, p * p + q])}$의 ${mx ? '최댓값' : '최솟값'}을 구하세요.`, a: mx ? M : q, sol: `$y=${xm(p)}^2${pm(q)}$이므로 ${mx ? `꼭짓점에서 더 먼 $x=${r}$에서 최댓값 $${M}$` : `$x=${p}$에서 최솟값 $${q}$`}${josa(mx ? M : q, '을/를')} 가집니다.` }; },
  () => { const m = [0, 0, 0, 0].map(() => ri(-3, 5)), n = [0, 0, 0, 0].map(() => ri(-3, 5)), i = ri(0, 1), j = ri(0, 1), v = m[i * 2] * n[j] + m[i * 2 + 1] * n[2 + j], M = a => `\\begin{pmatrix}${a[0]}&${a[1]}\\\\${a[2]}&${a[3]}\\end{pmatrix}`; return { u: '행렬의 곱셈', q: `두 행렬 $A=${M(m)}$, $B=${M(n)}$에 대하여 행렬 $AB$의 $(${i + 1},\\,${j + 1})$ 성분을 구하세요.`, a: v, sol: `$A$의 제$${i + 1}$행과 $B$의 제$${j + 1}$열을 곱하면 $${pa(m[i * 2])}\\times ${pa(n[j])}+${pa(m[i * 2 + 1])}\\times ${pa(n[2 + j])}=${v}$입니다.` }; },
];

/* ---------- 고등 2, 3학년 ---------- */
const H23 = [
  () => { const b = pick([2, 3, 5]), d = b === 5 ? 2 : ri(2, 4), n = ri(1, d - 1) + (Math.random() < .3 ? d : 0); if (gcd(n, d) > 1 || b ** n > 700) return null; const B = b ** d; return { u: '지수', q: `$${B}^{${n}/${d}}$의 값을 구하세요.`.replace(`${n}/${d}`, `\\frac{${n}}{${d}}`), a: b ** n, sol: `$${B}=${b}^{${d}}$이므로 $${B}^{\\frac{${n}}{${d}}}=${b}^{${n}}=${b ** n}$입니다.` }; },
  () => { const b = pick([2, 3, 6]), k = ri(2, b === 2 ? 5 : 3), N = b ** k, ds = []; for (let i = 2; i < N; i++) if (N % i === 0 && ![b ** 1, b ** 2, b ** 3, b ** 4].includes(i)) ds.push(i); if (b === 6) { const p = pick(ds); return { u: '로그', q: `$\\log_{6}{${p}}+\\log_{6}{${N / p}}$의 값을 구하세요.`, a: k, sol: `$\\log_{6}(${p}\\times ${N / p})=\\log_{6}{${N}}=${k}$입니다.` }; } const m = pick([3, 5, 7].filter(v => v !== b)); return { u: '로그', q: `$\\log_{${b}}{${N * m}}-\\log_{${b}}{${m}}$의 값을 구하세요.`, a: k, sol: `$\\log_{${b}}{${F(N * m, m)}}=\\log_{${b}}{${N}}=${k}$입니다.` }; },
  () => { const x = ri(1, 6), a = nz(-4, 5), b = pick([2, 3]), e = x + a; if (e < 1 || b ** e > 1100) return null; return { u: '지수방정식', q: `방정식 $${b}^{x${pm(a)}}=${b ** e}$의 해를 구하세요.`, a: x, sol: `$${b ** e}=${b}^{${e}}$이므로 $x${pm(a)}=${e}$, 곧 $x=${x}$입니다.` }; },
  () => { const a = nz(-9, 12), d = nz(-5, 7), p = ri(2, 4), q = p + ri(2, 5), n = q + ri(2, 8); return { u: '등차수열', q: `등차수열 $\\{a_n\\}$에서 $a_{${p}}=${a + (p - 1) * d}$, $a_{${q}}=${a + (q - 1) * d}$일 때, $a_{${n}}$의 값을 구하세요.`, a: a + (n - 1) * d, sol: `공차는 $${F(`${a + (q - 1) * d}-${pa(a + (p - 1) * d)}`, `${q}-${p}`)}=${d}$, 첫째항은 $${a}$이므로 $a_{${n}}=${a}+${n - 1}\\times ${pa(d)}=${a + (n - 1) * d}$입니다.` }; },
  () => { const a = ri(1, 9), d = ri(2, 6), n = pick([8, 10, 12, 15, 20]); return { u: '등차수열의 합', q: `첫째항이 $${a}$, 공차가 $${d}$인 등차수열의 첫째항부터 제$${n}$항까지의 합을 구하세요.`, a: n * (2 * a + (n - 1) * d) / 2, sol: `$${F(`${n}\\{2\\times ${a}+(${n}-1)\\times ${d}\\}`, 2)}=${n * (2 * a + (n - 1) * d) / 2}$입니다.` }; },
  () => { const a = ri(1, 5), r = pick([2, 3, -2]), n = r === 3 ? pick([3, 4, 6]) : pick([4, 6, 7, 8]), v = a * r ** (n - 1); return { u: '등비수열', q: `모든 항이 실수인 등비수열 $\\{a_n\\}$에서 $a_2=${a * r}$, $a_5=${a * r ** 4}$일 때, $a_{${n}}$의 값을 구하세요.`, a: v, sol: `공비를 $r$라 하면 $r^3=${F(a * r ** 4, a * r)}=${r ** 3}$에서 $r=${r}$입니다. 첫째항은 $${a}$이므로 $a_{${n}}=${a}\\times ${pa(r)}^{${n - 1}}=${v}$입니다.` }; },
  () => { const n = ri(5, 12), a = ri(2, 6), b = nz(-5, 5); return { u: '합의 기호 Σ', q: `$\\displaystyle\\sum_{k=1}^{${n}}(${poly([a, b], 'k')})$의 값을 구하세요.`, a: a * n * (n + 1) / 2 + b * n, sol: `$${a}\\times ${F(`${n}\\times ${n + 1}`, 2)}${pm(b)}\\times ${n}=${a * n * (n + 1) / 2 + b * n}$입니다.` }; },
  () => { const p = nz(-5, 5), q = nz(-6, 6); if (p === q) return null; return { u: '함수의 극한', q: `$\\displaystyle\\lim_{x\\to ${p}}${F(poly([1, -(p + q), p * q]), `x${pm(-p)}`)}$의 값을 구하세요.`, a: p - q, sol: `분자를 인수분해하면 $${xm(p)}${xm(q)}$이므로 $\\displaystyle\\lim_{x\\to ${p}}${xm(q)}=${p - q}$입니다.` }; },
  () => { const a = nz(-4, 4), b = nz(-6, 6), c = nz(-9, 9), k = nz(-2, 3), v = 3 * k * k + 2 * a * k + b; return { u: '미분계수', q: `함수 $f(x)=${poly([1, a, b, c])}$에 대하여 $f'(${k})$의 값을 구하세요.`, a: v, sol: `$f'(x)=${poly([3, 2 * a, b])}$이므로 $f'(${k})=${v}$입니다.` }; },
  () => { const a = nz(-3, 3), b = nz(-5, 5), k = nz(-2, 2), y = k ** 3 + a * k + b, m = 3 * k * k + a; if (!m) return null; return { u: '접선의 방정식', q: `곡선 $y=${poly([1, 0, a, b])}$ 위의 점 $(${k},\\,${y})$에서의 접선의 $y$절편을 구하세요.`, a: y - m * k, sol: `$y'=${poly([3, 0, a])}$이므로 접선의 기울기는 $${m}$입니다. $y=${m === 1 ? '' : m === -1 ? '-' : m}${xm(k)}${y ? pm(y) : ''}$에서 $y$절편은 $${y - m * k}$입니다.` }; },
  () => { const a = ri(1, 3), c = nz(-9, 9), mx = Math.random() < .5, v = (mx ? 2 : -2) * a ** 3 + c; return { u: '극값', q: `함수 $f(x)=${poly([1, 0, -3 * a * a, c])}$의 ${mx ? '극댓값' : '극솟값'}을 구하세요.`, a: v, sol: `$f'(x)=3(x+${a})(x-${a})$이므로 $x=${mx ? -a : a}$에서 ${mx ? '극대' : '극소'}이고, ${mx ? '극댓값' : '극솟값'}은 $f(${mx ? -a : a})=${v}$입니다.` }; },
  () => { const k = ri(1, 4), a = nz(-4, 4), b = nz(-6, 6), v = k ** 3 + a * k * k + b * k; return { u: '정적분', q: `$\\displaystyle\\int_{0}^{${k}}(${poly([3, 2 * a, b])})\\,dx$의 값을 구하세요.`, a: v, sol: `$\\Big[${poly([1, a, b, 0])}\\Big]_{0}^{${k}}=${v}$입니다.` }; },
  () => { const a = ri(1, 6); return { u: '넓이', q: `곡선 $y=${poly([1, -a, 0])}$와 $x$축으로 둘러싸인 부분의 넓이는?`, c: [fr(a ** 3, 6), fr(a ** 3, 3), fr(a ** 3, 2), fr(a * a, 6), fr(a ** 3 + 1, 6), fr(a ** 3, 12)], sol: `$x=0$, $x=${a}$에서 만나므로 $\\displaystyle\\int_{0}^{${a}}|${poly([1, -a, 0])}|\\,dx=${F(`${a}^3`, 6)}=${fr(a ** 3, 6)}$입니다.` }; },
  () => { const [a, b, c] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]]), Q = ri(2, 4), sc = Q === 4 ? 1 : -1, ss = Q === 2 ? 1 : -1; return { u: '삼각함수', q: `$\\theta$가 제$${Q}$사분면의 각이고 $\\cos\\theta=${fr(sc * a, c)}$일 때, $\\sin\\theta$의 값은?`, c: [fr(ss * b, c), fr(-ss * b, c), fr(ss * a, c), fr(-ss * a, c), fr(ss * b, a)], sol: `$\\sin^2\\theta=1-\\cos^2\\theta=${fr(b * b, c * c)}$이고, 제$${Q}$사분면에서 $\\sin\\theta${ss > 0 ? '>' : '<'}0$이므로 $\\sin\\theta=${fr(ss * b, c)}$입니다.` }; },
  () => { const T = [['\\sin\\dfrac{5\\pi}{6}', '\\dfrac{1}{2}'], ['\\cos\\dfrac{2\\pi}{3}', '-\\dfrac{1}{2}'], ['\\sin\\dfrac{4\\pi}{3}', '-\\dfrac{\\sqrt{3}}{2}'], ['\\cos\\dfrac{7\\pi}{6}', '-\\dfrac{\\sqrt{3}}{2}'], ['\\cos\\dfrac{5\\pi}{3}', '\\dfrac{1}{2}'], ['\\sin\\dfrac{2\\pi}{3}', '\\dfrac{\\sqrt{3}}{2}'], ['\\cos\\dfrac{3\\pi}{4}', '-\\dfrac{\\sqrt{2}}{2}'], ['\\sin\\dfrac{3\\pi}{4}', '\\dfrac{\\sqrt{2}}{2}'], ['\\sin\\dfrac{7\\pi}{6}', '-\\dfrac{1}{2}'], ['\\cos\\dfrac{11\\pi}{6}', '\\dfrac{\\sqrt{3}}{2}']]; const [e, v] = pick(T); return { u: '삼각함수의 값', q: `$${e}$의 값은?`, c: [v, ...shuffle([...new Set(T.map(t => t[1]))])], sol: `단위원에서 해당하는 각의 위치와 부호를 확인하면 $${e}=${v}$입니다.` }; },
  () => { const [b, c, a, t] = pick([[3, 8, 7, 60], [5, 8, 7, 60], [7, 15, 13, 60], [8, 15, 13, 60], [5, 21, 19, 60], [16, 21, 19, 60], [3, 5, 7, 120], [7, 8, 13, 120], [5, 16, 19, 120]]); return { u: '코사인법칙', q: `삼각형 $ABC$에서 $b=${b}$, $c=${c}$, $A=${t}^\\circ$일 때, $a$의 값을 구하세요.`, a, sol: `$a^2=${b}^2+${c}^2-2\\times ${b}\\times ${c}\\times\\cos ${t}^\\circ=${a * a}$이고 $a>0$이므로 $a=${a}$입니다.` }; },
  () => { const n = ri(4, 10), pos = Math.random() < .5; return { u: '중복조합', q: `방정식 $x+y+z=${n}$${josa(n, '을/를')} 만족시키는 ${pos ? '자연수' : '음이 아닌 정수'} $x$, $y$, $z$의 순서쌍 $(x,\\,y,\\,z)$의 개수를 구하세요.`, a: pos ? nCr(n - 1, 2) : nCr(n + 2, 2), unit: '개', sol: pos ? `$_{3}\\mathrm{H}_{${n - 3}}=_{${n - 1}}\\mathrm{C}_{2}=${nCr(n - 1, 2)}$입니다.` : `$_{3}\\mathrm{H}_{${n}}=_{${n + 2}}\\mathrm{C}_{2}=${nCr(n + 2, 2)}$입니다.` }; },
  () => { const n = ri(4, 6), a = ri(1, 3), k = ri(2, n - 1), v = nCr(n, k) * a ** (n - k); return { u: '이항정리', q: `$(x+${a})^{${n}}$의 전개식에서 $x^{${k}}$의 계수를 구하세요.`, a: v, sol: `$_{${n}}\\mathrm{C}_{${k}}\\times ${a}^{${n - k}}=${nCr(n, k)}\\times ${a ** (n - k)}=${v}$입니다.` }; },
  () => { const w = ri(3, 6), b = ri(2, 5); return { u: '조건부확률', q: `흰 공 $${w}$개와 검은 공 $${b}$개가 들어 있는 주머니에서 공을 한 개씩 두 번 꺼냅니다. 첫 번째에 흰 공이 나왔을 때, 두 번째에도 흰 공이 나올 확률은? (단, 꺼낸 공은 다시 넣지 않습니다.)`, c: [fr(w - 1, w + b - 1), fr(w, w + b), fr(w - 1, w + b), fr(w * (w - 1), (w + b) * (w + b - 1)), fr(b, w + b - 1), fr(w, w + b - 1)], sol: `남은 공 $${w + b - 1}$개 중 흰 공은 $${w - 1}$개이므로 확률은 $${fr(w - 1, w + b - 1)}$입니다.` }; },
  () => { const [n, a, b] = pick([[36, 1, 3], [72, 1, 3], [100, 1, 5], [50, 1, 5], [48, 1, 4], [80, 1, 4], [64, 1, 2], [100, 1, 2], [90, 2, 3], [75, 2, 5]]), v = Math.random() < .6; return { u: '이항분포', q: `확률변수 $X$가 이항분포 $\\mathrm{B}\\left(${n},\\,${F(a, b)}\\right)$${josa(a, '을/를')} 따를 때, $X$의 ${v ? '분산' : '평균'}을 구하세요.`, a: v ? n * a * (b - a) / b / b : n * a / b, sol: v ? `$V(X)=${n}\\times ${F(a, b)}\\times ${F(b - a, b)}=${n * a * (b - a) / b / b}$입니다.` : `$E(X)=${n}\\times ${F(a, b)}=${n * a / b}$입니다.` }; },
];

const BANK = { e12: [], e34: E34, e56: E56, m12: M12, m3: M3, h1: H1, h23: H23 };

/* ---------- 메뉴판 ----------
 * pt: 맞히면 쌓이는 점수. 핫초코는 5점, 그다음부터는 고학년일수록 10점씩 커집니다. */
MV.TOP = 5;   // 칠판에 보이는 순위 수
MV.MENU = [
  { id: 'e12', name: '핫초코', grade: '초등 1, 2학년', pt: 5, cup: 'cocoa', drink: 0x6b3d26 },
  { id: 'e34', name: '에스프레소', grade: '초등 3, 4학년', pt: 10, cup: 'demi', drink: 0x4a2a1a },
  { id: 'e56', name: '아메리카노', grade: '초등 5, 6학년', pt: 20, cup: 'mug', drink: 0x5b3520 },
  { id: 'm12', name: '라떼', grade: '중학 1, 2학년', pt: 30, cup: 'mug', drink: 0xc99a6b },
  { id: 'm3', name: '카푸치노', grade: '중학 3학년', pt: 40, cup: 'foam', drink: 0xf3e3c8 },
  { id: 'h1', name: '카페모카', grade: '고등 1학년', pt: 50, cup: 'cream', drink: 0x7a4a30 },
  { id: 'h23', name: '콜드브루', grade: '고등 2, 3학년', pt: 60, cup: 'ice', drink: 0x3a2015 },
];

MV.FIG = { svg, tx, tri: figTri, iso: figIso, para: figPara, trap: figTrap, triH: figTriH, box: figBox, right: figRight, ins: figIns, tan: figTan, rhom: figRhom };

/* 다른 문제 파일(bank0.js~bank3.js)이 함께 쓰는 도구 */
MV.PT = { ri, pick, nz, gcd, lcm, rd, shuffle, fact, nCr, nPr, josa, J, F, fr, mix, poly, pm, pa, root, xm, svg, tx, draw, fit, rad, cm, figTri, figIso, figPara, figTrap, figTriH, figRhom, figBox, figRight, figIns, figTan, TRIPLES, NAMES };
MV.addProblems = (id, list) => BANK[id].push(...list);

/* ---------- 이미 푼 문제 기억하기 ----------
 * 기기마다 학년별로 최근 문제 600개와, 유형마다 마지막으로 나온 차례를 적어 둡니다. */
const KEY = 'math-village-seen', KEEP = 600;
let seen = null;
const hash = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
const memo = id => {
  if (!seen) { try { seen = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { seen = {}; } }
  let m = seen[id];
  if (!m || !Array.isArray(m.q) || typeof m.k !== 'object' || !m.k) m = seen[id] = { n: 0, k: {}, q: [] };
  if (!(m.n >= 0)) m.n = 0;
  return m;
};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch { /* 저장할 수 없으면 이번 접속 동안만 기억합니다 */ } };
/* 유형 하나를 문제로 만듭니다. 조건에 맞지 않는 수가 나오면 null */
const build = (id, i) => {
  const p = BANK[id][i]();
  if (!p) return null;
  if (p.c) {
    const right = p.c[0], opts = [...new Set(p.c)].slice(0, 5);
    if (opts.length < 4) return null;
    p.choices = shuffle(opts); p.correct = p.choices.indexOf(right); delete p.c;
  } else if (!Number.isFinite(p.a)) return null;
  p.q = particles(p.q); p.sol = particles(p.sol); p.h &&= p.h.map(particles);
  p.kind = i; p.grade = id;
  return p;
};
/* 학년 id → 문제 하나. 오래 안 나온 유형부터 내고, 최근에 푼 것과 똑같은 문제는 피합니다.
 * units에 단원 이름 배열을 주면 그 단원에서만 냅니다. only는 유형 번호(점검용)입니다. */
MV.makeProblem = (id, only, units) => {
  const bank = BANK[id], ok = p => p && (!units || units.includes(p.u) || units.includes(p.b));
  if (only !== undefined) { for (let g = 0; g < 3000; g++) { const p = build(id, only); if (ok(p)) return p; } return; }
  const m = memo(id), had = new Set(m.q);
  /* 한 번도 안 나온 유형이 먼저, 그다음은 나온 지 오래된 유형. 뒤섞은 다음 정렬해서 차례가 늘 같지 않게 합니다 */
  const age = i => m.k[i] === undefined ? Infinity : m.n - m.k[i];
  const order = shuffle(bank.map((_, i) => i)).sort((a, b) => { const x = age(a), y = age(b); return x === y ? 0 : y - x; });
  /* 오래된 쪽 절반 안에서 섞어, 다음에 무엇이 나올지 외워지지 않게 합니다 */
  const half = units ? order.length : Math.ceil(order.length / 2), turn = units ? order : [...shuffle(order.slice(0, half)), ...order.slice(half)];
  let spare = null;
  for (let round = 0; round < 3; round++) for (const i of turn) for (let g = 0; g < 40; g++) {
    const p = build(id, i);
    if (!p) continue;
    if (!ok(p)) { if (g > 7) break; continue; }
    if (!round && !units && p.u === m.u) break;                 // 같은 단원이 잇달아 나오지 않게
    const h = hash(p.q + (p.fig || '') + p.sol);
    if (had.has(h)) { spare ??= [p, h]; continue; }
    return keep(id, m, p, h);
  }
  return spare && keep(id, m, ...spare);
};
const keep = (id, m, p, h) => {
  m.n++; m.k[p.kind] = m.n; m.u = p.u;
  m.q = [h, ...m.q.filter(v => v !== h)].slice(0, KEEP);
  save();
  return p;
};
MV.problemKinds = id => BANK[id].length;
})();
