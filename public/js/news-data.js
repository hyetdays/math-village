/* 새 소식: 새 버전을 올릴 때 눈에 띄는 변화가 있으면 맨 위에 한 칸을 더합니다. 이 목록을 못 본 사람에게 들어올 때 한 번 보여 줍니다(news.js).
 * v: 그 기능이 들어간 버전(src/rules.js의 VERSION), d: 날짜, t: 제목, s: 설명, pic: 그림(주소, svg, 또는 그림 주소를 돌려주는 함수), go: [단추 글, 할 일] */
window.NEWS = [
  { v: 32, d: '12월 25일', t: '가게 놀이 12가지', s: '붕어빵, 군고구마 같은 계절 가게의 놀이가 할 때마다 바뀌어요. 거스름돈 주기, 규칙 찾기, 저울 맞추기처럼 새로운 놀이를 만나 보세요.', pic: MV => MV.shot('snackbung', () => MV.makeSnack('bung'), 150, 150, .3) },
  { v: 30, d: '12월 24일', t: '풀이 메모장', s: '문제를 풀 때 ‘힌트 보기’ 옆의 ‘메모장’을 누르면 손글씨나 타자로 풀이를 쓸 수 있어요.', pic: '<svg viewBox="0 0 60 50" aria-hidden="true"><rect x="8" y="5" width="36" height="41" rx="6" fill="#fffefa" stroke="#7fb0d6" stroke-width="2.5"/><path d="M15 17h22M15 25h22M15 33h13" stroke="#cfe0ec" stroke-width="2.5" stroke-linecap="round"/><path d="M15 24c4-8 6 6 10-2s5 4 8-1" fill="none" stroke="#2b3f48" stroke-width="2.6" stroke-linecap="round"/><path d="M31 39l3-9 14-14 6 6-14 14z" fill="#ffc83d" stroke="#8a5a12" stroke-width="2" stroke-linejoin="round"/><path d="M31 39l3-9 6 6z" fill="#fff3dc" stroke="#8a5a12" stroke-width="2" stroke-linejoin="round"/></svg>' },
  { v: 30, d: '12월 24일', t: '소품 되팔기', s: '안 쓰는 소품을 산 값의 반에 팔 수 있어요. 꾸미기의 ‘보관함’에서 ‘팔기’를 눌러 보세요.', pic: MV => MV.itemShot('chair') },
  { v: 28, d: '12월 24일', t: '동물 친구', s: '동물 친구 15가지를 입양해서 함께 다닐 수 있어요. 이름을 지어 주고 색과 머리 장식도 골라 보세요.', pic: MV => MV.palShot('puppy', [0, 1, 0]), go: ['동물 친구 만나기', MV => MV.petsOpen()] },
  { v: 26, d: '12월 24일', t: '섬마다 다른 놀이터', s: '섬마다 다른 운동기구와 커다란 파이, 대관람차 같은 구조물이 생겼어요.', pic: '/help/boat.webp', go: ['다른 섬 가기', () => document.getElementById('b-trip').click()] },
  { v: 25, d: '12월 24일', t: '새 소품 122가지', s: '움직이는 소품과 눌러 보는 소품이 늘었어요. 한 층에 60개까지 놓을 수 있어요.', pic: '/help/deco.webp' },
  { v: 24, d: '12월 24일', t: '더 다양해진 문제', s: '카페 문제 종류가 111가지에서 376가지로 늘었고, 푼 문제는 되도록 다시 나오지 않아요.', pic: '/help/score.webp' },
];
