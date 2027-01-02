(() => {
/* 이사 떡 돌리기: 집이 몰린 수학 마을(1번 섬)에서 다른 섬으로 이사하면 축하를 받고, 그 섬의 이웃들은 시루떡을 받습니다. 서버와 게임이 같은 규칙을 씁니다(build.py가 public/js/move-rule.js로 옮깁니다).
 * open~close: 하는 기간(한국 시각 1월 9일 0시부터 17일 밤 12시까지), pay: 이사한 사람의 점수(한 사람에 한 번), cake: 떡을 받은 이웃의 점수, lock: 축하를 받은 뒤 다시 이사할 수 없는 시간,
 * age: 집을 지은 지 이만큼은 지나야 축하를 받음(새 캐릭터를 거듭 만들어 점수를 모으지 못하게), from: 떠나는 섬, item: 기념 소품 */
const MOVING = { open: Date.UTC(2027, 0, 8, 15), close: Date.UTC(2027, 0, 17, 15), pay: 100, cake: 10, lock: 7 * 864e5, age: 864e5, from: 1, item: 'movein' };
const movingOn = t => t >= MOVING.open && t < MOVING.close;
Object.assign(window.MV, { MOVING, movingOn });
})();
