/* 동물 친구: 가게에서 팔지 않고 입양합니다. 모양과 움직임은 shop2.js에 있고, 여기에는 성격과 이름 짓기에 쓰는 말을 적습니다.
 * me: 성격, cry: 누르면 하는 말, like: 좋아하는 것, act(이름): 가까이 갔을 때의 단추, ex: 이름 보기, was: 소품으로 팔던 때의 값(돌려준 점수를 알릴 때만 씁니다. 판 적이 없는 친구는 0) */
(() => {
const MV = window.MV, J = MV.josa, pat = n => `${n} 쓰다듬기`, call = n => `${n} 부르기`, hi = n => `${n}${J(n, '과', '와')} 인사하기`;
MV.PETS = {
  catnap: { cry: '야옹~', me: '햇볕 드는 자리에서 낮잠 자는 걸 가장 좋아해요', like: '따뜻한 방석과 조용한 오후', act: pat, ex: ['치즈', '나비', '콩이'], was: 80 },
  puppy: { cry: '멍멍!', me: '누가 오면 꼬리부터 신나게 흔들어요', like: '산책과 공놀이', act: pat, ex: ['초코', '보리', '몽이'], was: 80 },
  hamster: { cry: '찍찍!', me: '밤이 되면 쳇바퀴를 씩씩하게 달려요', like: '해바라기씨', act: n => `${n} 응원하기`, ex: ['땅콩', '도토리', '햄찌'], was: 70 },
  rabbit: { cry: '깡충깡충!', me: '기분이 좋으면 폴짝 뛰어올라 몸을 살짝 비틀어요', like: '향긋한 건초와 싱싱한 풀', act: pat, ex: ['토순이', '깡총이', '모찌'], was: 0 },
  turtle: { cry: '헤헤, 천천히~', me: '느려도 끝까지 가는 끈기 대장이에요', like: '상추와 일광욕', act: pat, ex: ['느림이', '엉금이', '장수'], was: 50 },
  parrot: { cry: '하나! 둘! 셋!', me: '하루 종일 수를 세는 수다쟁이예요', like: '규칙 찾기 놀이', act: n => `${n}${J(n, '과', '와')} 말하기`, ex: ['쫑알이', '파랑이', '하나둘'], was: 60 },
  chicks: { cry: '삐약삐약!', me: '셋이서 늘 꼭 붙어 다녀요', like: '좁쌀과 포근한 짚', act: call, ex: ['삐약이네', '노랑이네', '세쌍둥이'], was: 40 },
  hedge: { cry: '킁킁!', me: '부끄러우면 몸을 동그랗게 말아요', like: '푹신한 낙엽', act: pat, ex: ['밤톨이', '또치', '동글이'], was: 50 },
  ducks: { cry: '꽥꽥!', me: '아기 오리들이 엄마 뒤를 졸졸 따라다녀요', like: '물놀이', act: call, ex: ['꽥꽥이네', '연못이네', '둥둥이네'], was: 90 },
  snail: { cry: '씽씽 달려요!', me: '비 오는 날이면 기분이 좋아져요', like: '촉촉한 잎사귀', act: hi, ex: ['팽이', '느릿이', '이슬이'], was: 40 },
  pengui: { cry: '뒤뚱뒤뚱!', me: '뒤뚱뒤뚱 다가와서 먼저 인사해요', like: '시원한 얼음', act: hi, ex: ['뒤뚱이', '눈송이', '펭펭이'], was: 70 },
  alpaca: { cry: '흐음~', me: '폭신한 털로 포근하게 안아 줘요', like: '부드러운 풀', act: pat, ex: ['솜이', '구름이', '몽실이'], was: 120 },
  piggy: { cry: '꿀꿀!', me: '깔끔하고 똑똑한 친구예요', like: '시원한 진흙 목욕', act: pat, ex: ['꿀꿀이', '복덩이', '핑크'], was: 70 },
  hive: { cry: '붕붕붕!', me: '부지런히 꽃을 찾아다니는 대가족이에요', like: '꽃이 가득한 화분', act: hi, ex: ['붕붕이네', '꿀단지', '부지런이'], was: 60 },
  jelly: { cry: '둥실둥실~', me: '둥실둥실 떠다니는 느긋한 친구예요', like: '잔잔한 물결', act: hi, ex: ['투명이', '둥실이', '달빛이'], was: 100 },
  fish: { cry: '뻐끔뻐끔!', me: '밥 먹을 때를 딱 기억하는 친구들이에요', like: '맑은 물과 물풀', act: n => `${n} 밥 주기`, ex: ['뻐끔이', '빨강이네', '방울이'], was: 60 },
};
for (const id in MV.PETS) { const it = MV.item(id); if (it) { it.pet = MV.PETS[id]; it.nu = 0; } }
/* 이름이 있으면 이름, 없으면 종류 */
MV.petName = (h, id) => h?.pets?.[id]?.n || MV.item(id).n;
/* 집에서 비어 있는 자리 찾기: 1층 가운데부터, 없으면 2층. { put: 'put' 또는 'put2', x, z } 또는 null */
/* 집 안을 돌아다니는 친구들. r: 몸 크기, v: 걷는 빠르기(m/초), flat: 자리가 납작해서 사람이 밟고 지나갈 수 있음. 여기에 없는 꿀벌, 해파리, 금붕어는 제집에서 지냅니다 */
MV.ROAM = { catnap: { r: .27, v: .65, flat: 1 }, puppy: { r: .28, v: 1, flat: 1 }, hamster: { r: .36, v: .85 }, rabbit: { r: .28, v: .9, flat: 1 }, turtle: { r: .3, v: .3, flat: 1 }, parrot: { r: .3, v: .8 }, chicks: { r: .3, v: .55, flat: 1 }, hedge: { r: .25, v: .45, flat: 1 }, ducks: { r: .34, v: .5 }, snail: { r: .28, v: .5, flat: 1 }, pengui: { r: .26, v: .5, flat: 1 }, alpaca: { r: .36, v: .55, flat: 1 }, piggy: { r: .28, v: .6, flat: 1 } };
MV.petSpot = (h, id) => {
  for (const [put, floor] of [['put', 1], ['put2', 2]]) {
    if ((h[put] || []).length >= MV.maxPut(h.k)) continue; const near = h[put].filter(p => MV.PETS[p[0]]), s = MV.freeSpot(h, floor, id, ([x, z], W, D) => .35 * Math.min(W / 2 - Math.abs(x), D / 2 + z) - Math.min(2.6, ...near.map(p => Math.hypot(p[1] - x, p[2] - z)))); if (s) return { put, x: s[0], z: s[1] };   // 동물끼리 한 줄로 붙지 않게, 되도록 벽 가까이에
  } return null; };
})();
