(() => {
/* 하루에 모을 수 있는 점수(하루 상한)를 정하는 익명 투표. 2026년 12월 28일 하루 동안(한국 시각 밤 12시까지) 한 사람에 한 번 받고,
 * 가장 많은 표를 받은 점수가 다음 날 0시부터 하루 상한이 됩니다. 표가 같으면 낮은 쪽, 아무도 안 했으면 지금 그대로(첫 번째)입니다. 서버와 화면이 함께 씁니다(build.py가 js/poll-rule.js로 옮김) */
const POLL = { d: Math.floor(Date.UTC(2026, 11, 28) / 864e5), opts: [2000, 3000, 4000, 5000], show: 3 };   // show: 결과를 알려 주는 날 수
const chosen = c => POLL.opts[c.reduce((b, n, i) => (n > c[b] ? i : b), 0)];
Object.assign(window.MV, { POLL, chosen });
})();
