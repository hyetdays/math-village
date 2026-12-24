(() => {
/* 수달과 길에 떨어진 보물이 언제 어느 섬에 나타나는지. 서버와 게임이 같은 규칙을 씁니다(build.py가 public/js/finds.js로 옮깁니다).
 * v: 마을 번호, n: 섬 번호, t: 서버 시각. k: 몇 번째 차례인지, a~b: 나타나 있는 시간 */
const mix = (...l) => { let h = 2166136261; for (const v of l) { h = Math.imul(h ^ v, 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; } return (h >>> 0) / 4294967296; };
/* 수달은 섬마다 4분에 한 번, 2분 30초 동안. 보물은 30분에 한 번 차례가 오지만 절반은 나오지 않고, 12분 동안 놓여 있습니다. */
const OTTER = { every: 24e4, stay: 15e4, solve: 5e4 }, GEM = { every: 18e5, stay: 72e4, odds: .5 };
const otterAt = (v, n, t) => { const k = Math.floor(t / OTTER.every), a = k * OTTER.every + Math.floor(mix(k, n, v, 1) * (OTTER.every - OTTER.stay)), b = a + OTTER.stay; return { k, a, b, on: t >= a && t < b }; };
const gemAt = (v, n, t) => { const k = Math.floor(t / GEM.every), a = k * GEM.every + Math.floor(mix(k, n, v, 2) * (GEM.every - GEM.stay)), b = a + GEM.stay; return { k, a, b, on: mix(k, n, v, 3) < GEM.odds && t >= a && t < b }; };
window.MV.FIND = { mix, OTTER, GEM, otterAt, gemAt };
})();
