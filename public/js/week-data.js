(() => {
/* 이번 주 순위와 1등 동상. 한국 시각 월요일 0시부터 일요일 밤 12시까지가 한 주입니다. 서버와 화면이 함께 씁니다(build.py가 js/week-data.js로 옮김) */
const D = 864e5, K = 324e5;
const weekOf = t => Math.floor((Math.floor((t + K) / D) + 3) / 7);
const weekStart = w => (w * 7 - 3) * D - K;
/* 처음 세기 시작한 주(2026년 12월 21일~27일). 서버를 연 날이 이 주의 수요일이라, 그때까지 모은 점수를 그대로 이 주의 점수로 삼았습니다 */
const FIRST = weekOf(Date.UTC(2026, 11, 23));
/* ‘12월 넷째 주’: 그 주의 목요일이 있는 달로 부릅니다 */
const weekName = w => { const d = new Date(weekStart(w) + 3 * D + K); return `${d.getUTCMonth() + 1}월 ${['첫', '둘', '셋', '넷', '다섯'][Math.ceil(d.getUTCDate() / 7) - 1]}째 주`; };
/* 1등에게 선물함으로 보내는 소품. 가게에서는 팔지 않습니다 */
const CUP = 'cup1';
window.MV.WEEK = { weekOf, weekStart, weekName, FIRST, CUP };
})();
