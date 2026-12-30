/* 귤 농장의 숨은 확률. 서버에만 있고 브라우저로는 보내지 않습니다(맞히기를 한 사람에게만 답을 알려 줌).
 * 실제 비율이 아니라 게임용으로 정한 수입니다. 남는 확률은 부모를 닮은 귤 둘이 반씩 나눕니다. 같은 귤끼리는 언제나 같은 귤입니다 */
import { CITRUS, DREAM, crossOf, childOf } from './farm.js';
export const KID = { cg: 40, jj: 35, hb: 30, ce: 30, mi: 25, sj: 25, rd: 20, ch: 15 };
export const DR = { star: 10, heart: 10, box: 10, donut: 10, rain: 5, moon: 5, snow: 5, pi: 3.14 };
/* 섞은 것마다 상상의 귤이 하나씩 정해져 있습니다 */
const IX = Object.keys(CITRUS); export const dreamOf = (a, b) => DREAM[(IX.indexOf(a) + IX.indexOf(b)) % DREAM.length];
export const odds = (a, b) => { if (a === b) return [[a, 100]]; const c = childOf(crossOf(a, b)), d = dreamOf(a, b), p = (100 - (c ? KID[c] : 0) - DR[d]) / 2; return [[a, p], [b, p], ...(c ? [[c, KID[c]]] : []), [d, DR[d]]]; };
/* r: 0 이상 1 미만 */
export const pick = (a, b, r) => { let v = r * 100; const l = odds(a, b); for (const [k, p] of l) if ((v -= p) < 0) return k; return l[0][0]; };
