/* 눈꽃 찜질방: 모래시계 문제가 정말 풀리는지, 온도와 자리가 맞는지 */
import fs from 'node:fs';
const ui = fs.readFileSync(new URL('../public/js/sauna-ui.js', import.meta.url), 'utf8'), rooms = fs.readFileSync(new URL('../public/js/sauna.js', import.meta.url), 'utf8'), bad = [], list = (s, r) => JSON.parse(s.match(r)[1]);
const CAP = list(ui, /CAP = (\[[^\]]+\])/), GOAL = list(ui, /GOAL = (\[[^\]]+\])/), hint = Object.fromEntries([...ui.match(/HINT = \{([^}]+)\}/)[1].matchAll(/(\d+): '([^']+)'/g)].map(m => [+m[1], m[2]]));
/* 뒤집기, 달걀 넣기, 모래가 떨어질 때까지 기다리기만으로 만들 수 있는 시간과 가장 적은 손놀림 */
const best = new Map(), q = [[0, 0, -1, 0]], seen = new Set();
while (q.length) { const [a, b, e, n] = q.shift(), k = [a, b, e].join(); if (seen.has(k) || n > 14 || e > 20) continue; seen.add(k); if (e > 0 && !best.has(e)) best.set(e, n); q.push([CAP[0] - a, b, e, n + 1], [a, CAP[1] - b, e, n + 1]); if (e < 0) q.push([a, b, 0, n + 1]); const l = [a, b].filter(v => v > 0); if (l.length) { const m = Math.min(...l); q.push([Math.max(0, a - m), Math.max(0, b - m), e < 0 ? e : e + m, n + 1]); } }
for (const g of GOAL) { if (!best.has(g)) bad.push(`${g}분은 잴 수 없음`); if (!hint[g]) bad.push(`${g}분 힌트 없음`); for (const [, s] of (hint[g] || '').matchAll(/(\d+ = [\d +]+)/g)) { const [l, r] = s.split('='); if (+l !== r.split('+').reduce((x, y) => x + +y, 0)) bad.push(`힌트의 식 ${s}`); } }
const t = [...rooms.matchAll(/\{ n: '([^']+)', t: (-?\d+), c:/g)].map(m => [m[1], +m[2]]); if (t.length !== 4 || new Set(t.map(v => v[1])).size !== 4) bad.push('방의 온도');
if (bad.length) { console.error(bad.join('\n')); process.exit(1); } console.log(`찜질방 확인 완료: ${t.map(([n, v]) => `${n} ${v}℃`).join(', ')}, 모래시계 ${CAP.join('분과 ')}분으로 ${GOAL.map(g => `${g}분(${best.get(g)}번)`).join(', ')}`);
