(() => {
/* 2027 새해 잔치. 서버와 게임이 같은 규칙을 씁니다(build.py가 public/js/ny-data.js로 옮깁니다). 시각은 모두 한국 시각이고, 때가 되면 저절로 열리고 닫힙니다.
 *   지금 ~ 12월 31일       날마다 한 번 공지(남은 날)
 *   12월 31일 0시 ~ 1월 15일  소원 나무 (수학 마을 광장)
 *   12월 31일 23시 50분       카운트다운, 1월 1일 0시와 저녁 8시에 10분 동안 불꽃놀이(조금 늦게 와도 볼 수 있게)
 *   1월 1일 ~ 3일             복주머니, 2027 퀴즈, 세배 */
const H = 36e5, D = 24 * H;
const NEWYEAR = Date.UTC(2026, 11, 31, 15);
const NY = { open: NEWYEAR, close: NEWYEAR + 3 * D, tree: NEWYEAR - D, treeEnd: NEWYEAR + 15 * D, shows: [NEWYEAR, NEWYEAR + 20 * H], long: 6e5, count: 6e5, bag: 10, bow: 20, quiz: [10, 20, 30], gift: 'luck27', wish: 40, wishes: 5, shapes: 7 };
const partyOn = t => t >= NY.open && t < NY.close, treeOn = t => t >= NY.tree && t < NY.treeEnd, soonOn = t => t < NY.open;
/* 새해까지 남은 날(오늘이 12월 31일이면 1) */
const daysLeft = t => Math.floor((NEWYEAR + 9 * H) / D) - Math.floor((t + 9 * H) / D);
/* 잔치의 몇째 날(0, 1, 2) */
const partyDay = t => Math.max(0, Math.min(2, Math.floor((t - NY.open) / D)));
/* 지금 하고 있거나 다음에 할 불꽃놀이가 시작하는 때 */
const showAt = t => NY.shows.find(s => t < s + NY.long) || 0;
window.MV.NEWYEAR = { NEWYEAR, NY, partyOn, treeOn, soonOn, daysLeft, partyDay, showAt };
})();
