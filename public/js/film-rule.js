(() => {
/* 별빛 영화관(천문대 2층)에서 영화 찍기. 서버와 게임이 같은 규칙을 씁니다(build.py가 public/js/film-rule.js로 옮깁니다).
 * n: 영화 편수, len: 한 편의 길이, ready: 혼자 찍을 때 준비 시간, meet: 친구가 무대로 오는 시간, wait: 초대의 대답을 기다리는 시간,
 * rest: 끝난 뒤 다른 사람에게 먼저 기회를 주는 시간, shy: 거절한 친구를 다시 부를 수 있을 때까지 */
const FILM = { n: 3, len: 42000, ready: 4000, meet: 8000, wait: 30000, rest: 15000, shy: 60000 };
window.MV.FILM = FILM;
})();
