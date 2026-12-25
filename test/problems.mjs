/* 카페 문제 점검: 유형마다 여러 번 만들어 보고 정답, 보기, 풀이, 힌트가 제대로 있는지 봅니다. */
import { readFileSync } from 'node:fs';
const w = {}, box = {}, js = f => readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), bad = new Map();
const localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = v; } };
for (const f of ['problems.js', 'bank1.js', 'bank0.js', 'bank2.js', 'bank3.js', 'concepts.js', 'hints.js']) new Function('window', 'localStorage', js(f))(w, localStorage);
const { MV } = w, say = (k, m, p) => { if (!bad.has(k + m)) bad.set(k + m, `${k} ${m}: ${p?.q ?? ''}`); };
let kinds = 0;
for (const { id } of MV.MENU) {
  const n = MV.problemKinds(id), pages = new Set(MV.book(id).list.flatMap(c => c.u || [])); kinds += n; if (n < 50) say(id, '유형이 50가지보다 적음');
  for (let k = 0; k < n; k++) for (let i = 0; i < 60; i++) {
    const at = `${id}#${k}`, p = MV.makeProblem(id, k); if (!p) { say(at, '문제를 만들지 못함'); break; }
    const h = MV.hint(id, p), text = [p.q, p.sol, ...h, ...(p.choices || [])].join(' ');
    if (/undefined|NaN|Infinity|\[object/.test(text + (p.fig || ''))) say(at, '이상한 글자', p);
    if ([p.q, p.sol, ...h].some(t => t.split('$').length % 2 === 0)) say(at, '수식 기호 짝', p);
    if (h.length !== 2 || h.some(t => !t)) say(at, '힌트', p);
    if (p.b && !pages.has(p.b)) say(at, '책에 없는 단원 ' + p.b, p);
    if (p.choices) { if (p.choices.length < 4 || new Set(p.choices).size !== p.choices.length || !(p.correct >= 0)) say(at, '보기', p); }
    else { const nums = p.sol.replace(/[{}]|\\,|\\;/g, ' ').match(/-?\s*\d+(\.\d+)?/g) || []; if (String(p.a).length > 9 || !nums.some(x => +x.replace(/\s/g, '') === p.a)) say(at, '풀이와 정답', p); }
  }
  const seen = new Set(); let twice = 0; for (let i = 0; i < 200; i++) { const p = MV.makeProblem(id), t = p.q + (p.fig || '') + p.sol; if (seen.has(t)) twice++; seen.add(t); } if (twice) say(id, `200문제 안에 똑같은 문제 ${twice}개`);
}
if (bad.size) { console.error([...bad.values()].join('\n')); process.exit(1); }
console.log(`카페 문제 점검 완료: 유형 ${kinds}가지, 200문제 안에 똑같은 문제 없음`);
