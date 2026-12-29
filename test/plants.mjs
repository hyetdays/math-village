/* 식물 속의 수학(client/plants.js)에 나오는 수와 각을 다시 셉니다. 꽃밭의 규칙(src/bloom.js)도 봅니다 */
import fs from 'node:fs'; import vm from 'node:vm'; import { BLOOM, bloomNeed, isGarden } from '../src/bloom.js';
const w = {}; w.window = w; w.MV = {}; vm.createContext(w); vm.runInContext(fs.readFileSync(new URL('../client/plants.js', import.meta.url), 'utf8'), w); const { MV } = w, bad = [], ok = (n, v) => { if (!v) bad.push(n); };
const G = fs.readFileSync(new URL('../public/js/garden.js', import.meta.url), 'utf8'), FAN = +G.match(/FAN = (\d+)/)[1], GAP = +G.match(/GAP = (\d+)/)[1], P = MV.PLANTS, ids = [...G.matchAll(/\{ id: '(\w+)', n: '([^']+)'/g)].map(m => m[1]);
ok('식물마다 이야기', JSON.stringify([...ids].sort()) === JSON.stringify(Object.keys(P).sort()));
/* 파인애플: 줄마다 색을 칠하면 정확히 n가지 색 묶음이고, 한 줄은 이웃 비늘(가장 가까운 비늘)로 이어지는지 */
const { pineAt, GOLD } = MV.plantMath, near = d => Math.abs(((d % 360) + 540) % 360 - 180); for (const n of [8, 13, 21]) { ok(`${n}줄`, near(n * GOLD) < 21); } ok('8과 13은 반대쪽', ((8 * GOLD) % 360 < 180) !== ((13 * GOLD) % 360 < 180)); ok('21이 가장 가파름', near(21 * GOLD) / 21 < near(13 * GOLD) / 13 && near(13 * GOLD) / 13 < near(8 * GOLD) / 8); ok('8 + 13', 8 + 13 === 21); ok('황금각', Math.abs(360 * (1 - 2 / (1 + Math.sqrt(5))) - GOLD) < .01); ok('비늘', pineAt(8).a > 0);
/* 수련: 넓이 */
for (const r of [1, 2, 3]) { const t = P.lily.tell(r); ok(`수련 ${r}`, t.includes(`${Math.round(r * r * 314) / 100}m²`) && (r === 1 || t.includes(`${r * r}배`))); }
/* 돌리기 */
for (const [id, n] of [['cactus', 5], ['banana', 3]]) { ok(`${id} 각`, P[id].btns[0][0] === `${360 / n}° 돌리기` && P[id].tell(0).includes(`${360 / n}°`) && P[id].tell(n).includes('360°')); }
ok('부채파초', P.fan.tell(1).includes(`${FAN - 1} × ${GAP}° = ${(FAN - 1) * GAP}°`) && P.fan.q.includes(`${FAN}장`) && (P.fan.draw(1).match(/r="9.6"/g) || []).length === FAN - 1);
ok('야자 90°', new Set([...Array(9).keys()].map(i => i * 90 % 360)).size === 4); { const a = [...Array(9).keys()].map(i => i * 137.5 % 360), m = Math.min(...a.flatMap((x, i) => a.slice(i + 1).map(y => near(x - y)))); ok('야자 137.5°는 겹치지 않음', m > 15); }
/* 꽃: 꽃잎 수와 각, 그림의 꽃잎 수 */
ok('꽃 가짓수', MV.BLOOMS.length === BLOOM.kinds && BLOOM.goal.length === BLOOM.kinds); MV.BLOOMS.forEach(o => { const b = MV.bloomBook(o), d = Math.round(3600 / o.p) / 10; ok(`${o.n} 각`, b.btns[0][0] === `${d}° 돌리기`); if (o.kind !== 'sun') ok(`${o.n} 말`, o.what.includes(`${d}°`)); const pet = (b.draw(0).match(/<path/g) || []).length, lay = { hib: 2, notch: 2, lotus: 3 }[o.kind] || 1; ok(`${o.n} 그림`, pet === o.p * lay); ok(`${o.n} 이상한 글자`, !/NaN|undefined/.test(b.draw(3) + o.q + o.more)); });
Object.entries(P).forEach(([id, p]) => { let s = p.start; for (let i = 0; i < 30; i++) { for (const [, f] of p.btns) { const x = p.draw(s) + p.tell(s) + p.more; ok(`${id} 이상한 글자`, !/NaN|undefined/.test(x)); s = f(s); } } });
ok('물의 수', BLOOM.goal.every((g, i) => !i || g >= BLOOM.goal[i - 1]) && bloomNeed(1) === 8 && bloomNeed(99) === 24 && isGarden('b2') && isGarden('b9') && !isGarden('b3') && !isGarden('v2'));
if (bad.length) { console.error([...new Set(bad)].join('\n')); process.exit(1); } console.log(`식물 속의 수학 확인 완료: 식물 ${ids.length}가지, 꽃 ${MV.BLOOMS.length}가지`);
