/* 서버의 점수·값 표가 게임과 같은지 확인합니다: npm test */
import fs from 'node:fs';
import * as S from '../src/rules.js';
const js = f => fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), bad = [], eq = (a, b, w) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad.push(`${w}: 서버 ${JSON.stringify(a)} / 게임 ${JSON.stringify(b)}`); };
const items = Object.fromEntries([...(js('items.js') + js('goods.js')).matchAll(/\{ id: '(\w+)', n: '[^']+', p: (\d+)/g)].map(m => [m[1], +m[2]])), sort = o => Object.fromEntries(Object.entries(o).sort());
eq(sort(S.PRICES), sort(items), '소품값'); eq(S.HOUSES, [...js('items.js').matchAll(/\{ n: '[^']+', p: (\d+), w:/g)].map(m => +m[1]), '집값'); eq(S.POINTS, Object.fromEntries([...js('problems.js').matchAll(/\{ id: '(\w+)', name: '[^']+', grade: '[^']+', pt: (\d+)/g)].map(m => [m[1], +m[2]])), '점수');
eq(sort(S.SALE), sort(Object.fromEntries([...js('goods.js').matchAll(/\{ id: '(\w+)', n: '[^']+', p: \d+, c: 5, s: \[(\d+), (\d+)\]/g)].map(m => [m[1], [+m[2], +m[3]]]))), '파는 달');
const C = {}; new Function('window', 'location', js('season.js').replace(/if \(!T\) return;[\s\S]*$/, '})();'))(C, { search: '' });
for (const id in items) for (let m = 1; m < 13; m++) eq(S.onSale(id, m), C.inMonths(S.SALE[id], m), `${id} ${m}월`); for (const t of [Date.UTC(2026, 11, 31, 14, 59), Date.UTC(2026, 11, 31, 15), Date.UTC(2027, 1, 28, 14, 59, 59), Date.UTC(2027, 1, 28, 15)]) eq(S.monthOf(t), C.monthOf(t), '달'); eq([S.monthOf(Date.UTC(2026, 11, 31, 14, 59)), S.monthOf(Date.UTC(2026, 11, 31, 15))], [12, 1], '한국 자정에 달이 바뀜');
const W = {}; new Function('window', js('items.js').replace(/^[\s\S]*?(\/\* -+ 섬 -+[\s\S]*?)\/\* -+ 집 자료 다듬기[\s\S]*$/, 'const MV = window;\n$1'))(W);
eq([S.PER, S.ISLES, S.START], [W.PER, W.ISLES, W.START], '섬 수'); eq(S.STAMPS, JSON.parse(js('net.js').match(/MV\.STAMPS = (\[[^\]]+\])/)[1]), '출석 점수'); eq([S.dayOf(Date.UTC(2026, 11, 31, 14, 59)) + 1, S.dayOf(Date.UTC(2026, 11, 31, 15))], [S.dayOf(Date.UTC(2027, 0, 1)), S.dayOf(Date.UTC(2027, 0, 1))], '한국 날짜'); eq(js('net.js').match(/const VER = '(\w+)'/)[1], S.VERSION, '버전');
for (const l of [[], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 6], [20], Array.from({ length: 40 }, (_, i) => i + 1), Array.from({ length: 200 }, (_, i) => i + 1)]) eq(S.openIsles(l), W.openIsles(l), '열린 섬 ' + l.length);
for (const z of ['v', 'c', 'v1', 'v2', 'v25', 'v26', 'h0', 'h1', 'h8', 'h9', 'h200', 'h201', '../x', 'h1x', null, 5]) eq(S.goodZone(z), W.goodZone(z), '장소 ' + z);
const h = S.cleanHome({ plot: 3, k: 1, own: { pot: 1, hack: 9 }, put: [['pot', 1, 1, 0], ['pot', 2, 2, 0], ['piano', 0, 0, 0]], wp: 'w1' }); eq(h.put.length, 1, '가진 만큼만 놓기'); eq(h.wp, 'w0', '안 산 벽지'); eq(S.spent(h), 210, '쓴 점수');
for (const id in S.PRICES) eq(S.giftPrice(id), /^[wf]\d$/.test(id) ? 0 : items[id], '선물 ' + id); eq(S.stock({ own: { pot: 3 }, put: [['pot', 0, 0, 0]] }, 'pot'), 2, '보관함');
if (bad.length) { console.error(bad.join('\n')); process.exit(1); } console.log(`값 확인 완료: 소품 ${Object.keys(items).length}개, 집 ${S.HOUSES.length}종, 메뉴 ${Object.keys(S.POINTS).length}개`);
