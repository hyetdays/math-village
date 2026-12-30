(() => {
/* 수달과 길에 떨어진 보물이 언제 어느 섬에 나타나는지. 서버와 게임이 같은 규칙을 씁니다(build.py가 public/js/finds.js로 옮깁니다).
 * v: 마을 번호, n: 섬 번호, t: 서버 시각. k: 몇 번째 차례인지, a~b: 나타나 있는 시간 */
const mix = (...l) => { let h = 2166136261; for (const v of l) { h = Math.imul(h ^ v, 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; } return (h >>> 0) / 4294967296; };
/* 수달은 섬마다 12분에 한 번, 2분 30초 동안. 보물은 30분에 한 번 차례가 오지만 절반은 나오지 않고, 12분 동안 놓여 있습니다. */
const OTTER = { every: 72e4, stay: 15e4, solve: 5e4 }, GEM = { every: 18e5, stay: 72e4, odds: .5 };
const otterAt = (v, n, t) => { const k = Math.floor(t / OTTER.every), a = k * OTTER.every + Math.floor(mix(k, n, v, 1) * (OTTER.every - OTTER.stay)), b = a + OTTER.stay; return { k, a, b, on: t >= a && t < b }; };
const gemAt = (v, n, t) => { const k = Math.floor(t / GEM.every), a = k * GEM.every + Math.floor(mix(k, n, v, 2) * (GEM.every - GEM.stay)), b = a + GEM.stay; return { k, a, b, on: mix(k, n, v, 3) < GEM.odds && t >= a && t < b }; };
/* 오늘의 섬: 1번 섬은 모두가 시작하는 곳이라 빼고 2~8번 섬을 한 주(7일)에 한 번씩. 모든 마을이 같습니다. d: 한국 날짜 번호 */
const week = w => { const l = [2, 3, 4, 5, 6, 7, 8]; for (let i = 6; i > 0; i--) { const j = Math.floor(mix(w, i, 4) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const todayIsle = d => { const w = Math.floor(d / 7), l = week(w); if (l[0] === week(w - 1)[6]) [l[0], l[1]] = [l[1], l[0]]; return l[d - w * 7]; };
window.MV.FIND = { mix, OTTER, GEM, otterAt, gemAt, todayIsle };
})();
