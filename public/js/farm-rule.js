(() => {
/* 귤 농장: 모종 두 개를 섞어 심으면 부모를 닮은 귤이나 새 품종이 열립니다. 서버와 브라우저가 함께 씁니다. 확률은 여기에 적지 않습니다(odds.js, 서버에만 있음).
 * seed: 모종 하나의 값(한 그루에 두 개), row: 한 번에 심는 가장 많은 그루, slots: 밭에 한꺼번에 서 있을 수 있는 그루, grow: 자라는 시간(밀리초), fruit: 한 그루에서 따는 귤, first: 처음 만난 귤의 점수
 * ready: 확률을 맞혀 볼 수 있게 되는 그루 수(내 노트나 마을 노트), guess: [이만큼 안으로 맞히면, 점수]
 * water: 친구 밭에 물을 준 사람의 점수(밭마다 하루 한 번, 하루 day곳까지), wet: 물을 받은 뒤 이만큼의 나무에서 귤이 더 열림, most: 한 나무에 더 열리는 귤의 최대(물을 준 사람 수) */
const FARM = { seed: 10, row: 10, slots: 30, grow: 5000, fruit: 5, first: 100, ready: 20, guess: [[2.5, 50], [5, 30], [10, 10]], water: 10, most: 3, wet: 30, day: 10 };
/* 실제로 있는 귤과 그 부모(실제 품종과 같음). 앞의 여섯은 처음부터 살 수 있는 모종 */
const CITRUS = { on: [], or: [], po: [], en: [], mu: [], ki: [], cg: ['on', 'or'], sj: ['cg', 'or'], jj: ['cg', 'on'], hb: ['cg', 'po'], rd: ['sj', 'po'], ce: ['cg', 'en'], ch: ['ce', 'mu'], mi: ['ki', 'po'] };
/* 상상의 귤 */
const DREAM = ['star', 'heart', 'box', 'donut', 'rain', 'moon', 'snow', 'pi'];
const STARTERS = Object.keys(CITRUS).filter(k => !CITRUS[k].length), isCitrus = k => typeof k === 'string' && (Object.hasOwn(CITRUS, k) || DREAM.includes(k));
/* 두 모종을 섞은 것의 이름(차례와 상관없이 같음), 그 둘의 자식 품종 */
const crossOf = (a, b) => [a, b].sort().join(), childOf = x => Object.keys(CITRUS).find(k => CITRUS[k].length && crossOf(...CITRUS[k]) === x) || '';
Object.assign(window.MV, { FARM, CITRUS, DREAM, STARTERS, crossOf, childOf });
})();
