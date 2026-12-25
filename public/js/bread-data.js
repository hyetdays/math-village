(() => {
/* 오늘의 빵: 섬마다 카페에서 하나씩, 날마다 자리를 바꿔 팝니다. 서버와 게임이 같은 규칙을 씁니다(build.py가 public/js/bread-data.js로 옮깁니다).
 * 음료는 문제를 맞히면 받는 것이고, 빵은 지갑의 점수를 내고 사는 것입니다. 빵은 한 사람이 하루에 하나만 살 수 있습니다.
 * n: 이름, p: 값, on: 혜택이 듣는 곳(quiz 카페 문제, otter 수달 퀴즈, gem 길의 보물, stall 가게 놀이), c: 몇 번까지
 * x: 곱하는 수(x가 여럿이면 그때그때 하나를 뽑음), add: 더하는 점수, share: 같은 곳의 친구에게도 나눠 줌
 * 값은 혜택이 좋을수록 비쌉니다. 10점짜리 에스프레소 문제로 혜택을 다 쓰면 빵값보다 조금 더 돌려받도록 정했습니다. */
const BREAD = {
  crois: { n: '크루아상', p: 40, on: ['quiz'], c: 10, x: [1.5], t: '점수 1.5배', d: '카페 문제를 맞힐 때마다 점수가 1.5배예요' },
  salt: { n: '소금빵', p: 100, on: ['quiz'], c: 12, x: [2], t: '점수 2배', d: '카페 문제를 맞힐 때마다 점수가 2배예요' },
  anpan: { n: '단팥빵', p: 70, on: ['quiz'], c: 4, x: [3], t: '점수 3배', d: '카페 문제를 맞힐 때마다 점수가 3배예요' },
  toast: { n: '식빵', p: 30, on: ['quiz'], c: 6, add: 10, t: '10점씩 더', d: '카페 문제를 맞힐 때마다 10점을 더 받아요' },
  cinna: { n: '시나몬롤', p: 90, on: ['quiz'], c: 10, x: [1.5, 2, 3], t: '1.5~3배 뽑기', d: '카페 문제를 맞힐 때마다 1.5배, 2배, 3배 가운데 하나가 나와요' },
  caste: { n: '카스텔라', p: 60, on: ['quiz'], c: 8, x: [2], share: 1, t: '나눠 먹는 2배', d: '지금 카페에 있는 친구들과 나눠 먹어요. 모두 카페 문제 점수가 2배예요' },
  donut: { n: '도넛', p: 40, on: ['otter', 'gem'], c: 5, x: [3], t: '수달, 보물 3배', d: '수달 퀴즈를 맞히거나 길에서 보물을 주우면 점수가 3배예요' },
  bague: { n: '바게트', p: 30, on: ['stall'], c: 5, x: [3], t: '가게 놀이 3배', d: '계절 가게의 놀이에 성공하면 점수가 3배예요' },
};
const IDS = Object.keys(BREAD), N = IDS.length;
/* 혜택은 두 자리: q 카페 문제, p 마을의 다른 놀이. 자리마다 하나씩만 먹을 수 있습니다 */
const slotOf = id => (BREAD[id].on[0] === 'quiz' ? 'q' : 'p');
/* 5점짜리의 1.5배(7.5점)처럼 딱 떨어지지 않으면 5점 단위로 올립니다 */
const boost = (id, pts, r = Math.random()) => { const b = BREAD[id]; return b.add ? pts + b.add : Math.ceil(pts * b.x[Math.floor(r * b.x.length)] / 5 - 1e-9) * 5; };
/* 카페 문제 빵: 혜택을 다 썼을 때 빵값보다 많이 돌려받는 가장 낮은 문제 점수. pts: 메뉴의 점수들(낮은 것부터) */
const worthFrom = (id, pts) => { const b = BREAD[id], k = b.x?.length || 1; return pts.find(p => { let s = 0; for (let i = 0; i < k; i++) s += boost(id, p, (i + .5) / k) - p; return s / k * b.c > b.p; }) || 0; };
const dice = (...l) => { let h = 2166136261; for (const v of l) { h = Math.imul(h ^ v, 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; } return (h >>> 0) / 4294967296; };
const mixed = (d, k) => { const l = IDS.map((_, i) => i); for (let i = N - 1; i > 0; i--) { const j = Math.floor(dice(d, k, i, 77) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
/* 그날의 자리. 짝수 날은 그냥 섞고, 홀수 날은 어제와도 내일과도 겹치는 섬이 하나도 없을 때까지 다시 섞습니다. d: 한국 날짜 번호 */
const dayMix = d => { if (d % 2 === 0) return mixed(d, 0); const a = mixed(d - 1, 0), b = mixed(d + 1, 0); let l, k = 0; do l = mixed(d, k++); while (k < 4000 && l.some((v, i) => v === a[i] || v === b[i])); return l; };
let memo = [-1, null];
/* n번 섬의 오늘의 빵. 9번 섬부터는 1번 섬부터 되풀이합니다 */
const breadOf = (n, d) => { if (memo[0] !== d) memo = [d, dayMix(d)]; return IDS[memo[1][(n - 1) % N]]; };
window.MV.BREADS = { BREAD, breadOf, slotOf, boost, worthFrom };
})();
