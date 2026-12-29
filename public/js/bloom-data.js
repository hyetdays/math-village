(() => {
/* 유리 식물원의 꽃밭: 모두가 하루에 한 번씩 물을 주면 커다란 꽃이 자라고, 물이 다 모이면 핍니다. 서버와 브라우저가 함께 씁니다.
 * goal: 첫째, 둘째, … 꽃에 필요한 물의 수(그 뒤로는 마지막 값). water: 물을 준 점수, gift: 꽃이 피었을 때 물을 준 모두에게 주는 점수 */
const BLOOM = { goal: [8, 12, 15, 18, 20, 22, 24, 24], kinds: 8, water: 10, gift: 50 };
const bloomNeed = g => BLOOM.goal[Math.min(g, BLOOM.goal.length) - 1];
/* 식물원이 있는 시설 방(b2, b9, b16, …): 섬 모양이 일곱 섬마다 되풀이됩니다 */
const isGarden = s => /^b\d+$/.test(s) && (+s.slice(1) - 2) % 7 === 0;
Object.assign(window.MV, { BLOOM, bloomNeed });
})();
