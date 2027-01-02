(() => {
/* 별빛 천문대의 ‘하늘이 열리는 시간’. 매일 밤 9시(한국 시각)에 10분 동안 가운데 돔의 뚜껑이 열립니다. 서버와 게임이 같은 규칙을 씁니다(build.py가 public/js/dome-rule.js로 옮깁니다).
 * 시각은 모두 시작한 때부터 잰 밀리초입니다. note: 미리 알리는 시간, open: 뚜껑이 열리는 동안, from~to: 별똥별 세기, late: 늦은 대답을 받아 주는 시간, pay: 맞혔을 때의 점수, work: 몇 번째 시설인지, lid: 2층 망원경 돔의 뚜껑을 열면 저절로 닫힐 때까지 */
const DOME = { hour: 21, long: 6e5, note: 3e5, open: 13e3, from: 48e4, to: 54e4, shut: 586e3, late: 6e4, pay: 10, work: 5, lid: 18e4, turn: 2500 };
const KST = 324e5, DAY = 864e5;
/* 해마다 별똥별이 가장 많은 밤(한국의 저녁). 국제유성기구의 달력과 한국천문연구원의 ‘3대 유성우’를 따랐습니다: [월, 일, 이름] */
const SHOWERS = [[1, 3, '사분의자리'], [1, 4, '사분의자리'], [4, 22, '거문고자리'], [8, 12, '페르세우스자리'], [8, 13, '페르세우스자리'], [12, 13, '쌍둥이자리'], [12, 14, '쌍둥이자리']];
const domeDay = t => Math.floor((t + KST) / DAY);
/* 지금 하고 있거나 다음에 할 때의 시작 시각 */
const domeAt = t => { const s = domeDay(t) * DAY - KST + DOME.hour * 36e5; return t < s + DOME.long ? s : s + DAY; };
const showerOf = t => { const d = new Date(t + KST), q = SHOWERS.find(([m, n]) => m === d.getUTCMonth() + 1 && n === d.getUTCDate()); return q ? q[2] : ''; };
const rnd = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
/* 그날의 별똥별: 세는 1분 동안의 것(n개)과, 그 전까지 가끔 떨어지는 것. 날짜로 정해져서 모두가 같은 때에 같은 수를 봅니다. u: 시작하고 몇 밀리초, a·b: 자리와 기울기(0~1), big: 세는 것 */
const meteors = at => {
  const d = domeDay(at), many = !!showerOf(at), n = many ? 13 + Math.floor(rnd(d, 1) * 8) : 5 + Math.floor(rnd(d, 1) * 7), l = [], gap = (DOME.to - DOME.from - 6000) / n;
  for (let t = DOME.open + 9000, i = 0; t < DOME.from - 12e3; i++) { l.push({ u: Math.round(t), a: rnd(d, 300 + i), b: rnd(d, 600 + i), big: 0 }); t += many ? 1800 + rnd(d, 900 + i) * 3200 : 6000 + rnd(d, 900 + i) * 9000; }
  for (let i = 0; i < n; i++) l.push({ u: Math.round(DOME.from + 3000 + gap * (i + .12 + rnd(d, 20 + i) * .55)), a: rnd(d, 50 + i), b: rnd(d, 80 + i), big: 1 }); return { n, l, many };
};
window.MV.DOMEDAY = { DOME, SHOWERS, domeDay, domeAt, showerOf, meteors };
})();
