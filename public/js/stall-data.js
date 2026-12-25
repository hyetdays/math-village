/* 계절 가게의 놀이 12가지: 문제를 만드는 곳(그림은 stall.js). 어느 가게든 모든 놀이가 나오고, 한 판은 서로 다른 놀이 세 가지입니다.
 * round(놀이, 가게, r) → r: 0 쉬움, 1 보통, 2 조금 어려움. type: dial 때맞춰 멈추기 / tap 골라 담기 / pick 고르기(opts 가운데 i번째가 정답)
 * 놀이를 더하려면 GAME에 하나 넣고, 새로운 그림이 필요하면 stall.js의 STAGE에 그리는 법을 더합니다. */
(() => {
const rnd = n => Math.floor(Math.random() * n), from = (a, b) => a + rnd(b - a + 1), pick = l => l[rnd(l.length)], mix = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = rnd(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const last = s => { const c = s.charCodeAt(s.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; }, J = (s, a, b) => s + (last(s) ? a : b), won = n => `${n.toLocaleString('ko-KR')}원`, was1 = u => J(u, '이었어요', '였어요'), NTH = ['첫', '두', '세'];
/* u: 세는 말, w: 무게(g), p: 하나 값, box: 담는 것, fill: 굽지 않고 채우는 간식 */
const SHOP = {
  bung: { n: '붕어빵', u: '개', w: [40, 50, 60, 70, 80, 90, 110, 120], p: [500, 700, 800, 1000], box: '봉지' },
  goguma: { n: '군고구마', u: '개', w: [80, 100, 120, 150, 170, 200, 230, 250], p: [1000, 1200, 1500], box: '봉지' },
  cotton: { n: '솜사탕', u: '개', w: [20, 30, 40, 50, 60, 70, 80, 90], p: [1500, 1800, 2000], box: '상자', fill: 1 },
  mochi: { n: '딸기 찹쌀떡', u: '개', w: [30, 40, 50, 60, 70, 80, 90, 110], p: [800, 1000, 1200], box: '상자', fill: 1 },
  melon: { n: '수박 주스', u: '잔', w: [250, 270, 300, 320, 350, 380, 400, 450], p: [1500, 1800, 2000], box: '상자', fill: 1 },
  icec: { n: '아이스크림', u: '개', w: [90, 100, 110, 120, 130, 150, 160, 180], p: [1000, 1300, 1500], box: '상자', fill: 1 },
  bam: { n: '군밤', u: '개', w: [20, 30, 40, 50, 60, 70, 80, 90], p: [200, 300, 400], box: '봉지' },
  hotteok: { n: '호떡', u: '개', w: [70, 80, 90, 100, 110, 120, 130, 150], p: [800, 1000, 1200], box: '봉지' },
};
const IDS = Object.keys(SHOP), FR = [[1, 2], [1, 4], [3, 4], [1, 3], [2, 3], [2, 5], [3, 5], [4, 5], [1, 5], [5, 6], [3, 8], [5, 8]];
/* 정답 a와 헷갈리는 수들로 보기 넷을 만듭니다. near: 먼저 넣고 싶은 오답 */
const four = (a, near, step = 1, min = 0) => { const l = [a]; for (const v of near) if (l.length < 4 && Number.isInteger(v) && v >= min && !l.includes(v)) l.push(v); for (let d = 1; l.length < 4; d++) for (const v of mix([a - d * step, a + d * step])) if (l.length < 4 && v >= min && !l.includes(v)) l.push(v); return mix(l).sort((x, y) => x - y); };
const ask = (k, q, a, near, u, left, x = {}) => { const o = four(a, near, x.step, x.min ?? 0); return { k, type: 'pick', q, opts: o.map(v => (u === '원' ? won(v) : `${v}${u}`)), i: o.indexOf(a), left, a, ...x }; };
const GAME = {
  /* 분수만큼 굽거나 채우기 */
  bake: (s, r) => { const a = pick([FR.slice(0, 3), FR.slice(3, 9), FR.slice(3)][r]); return { k: 'bake', type: 'dial', a, sp: [.34, .4, .46][r], tol: .075, marks: [a[1], 2, 1][r], q: s.fill ? '만큼 찼을 때 멈춰 주세요' : '만큼 익었을 때 꺼내 주세요', did: s.fill ? '멈추기' : '꺼내기' }; },
  /* 각도만큼 돌리기 */
  wind: (s, r, id) => { const a = pick([[90, 180, 270], [60, 120, 240, 300], [45, 135, 150, 210, 225, 315]][r]); return { k: 'wind', type: 'dial', a, sp: [105, 120, 135][r], tol: 15, marks: [4, 2, 1][r], q: id === 'cotton' ? `솜사탕을 ${a}도만큼 감아 주세요` : id === 'icec' ? `아이스크림을 ${a}도만큼 돌려 담아 주세요` : id === 'melon' ? `수박을 시계 방향으로 ${a}도 돌려 주세요` : `${J(s.n, '을', '를')} 시계 방향으로 ${a}도 돌려 주세요` }; },
  /* 시계를 보고 몇 분 뒤에 멈추기 */
  clock: (s, r) => { const h = from(1, 11), m = r ? 5 * from(5, 11) : 5 * from(0, 5), add = [pick([10, 15, 20, 25, 30]), pick([20, 25, 30, 35]), pick([35, 40, 45, 50])][r]; return { k: 'clock', type: 'dial', h, m, add, a: m + add, sp: [8, 9, 10][r], tol: 2.2, marks: [12, 4, 4][r], q: `${h}시${m ? ` ${m}분` : ''}에 만들기 시작했어요. ${add}분 뒤에 멈춰 주세요`, did: '멈추기' }; },
  /* 무게에 맞게 담기 */
  weigh: (s, r) => { const n = [4, 5, 6][r], m = [2, 2, 3][r], l = mix(s.w).slice(0, n); return { k: 'weigh', type: 'tap', l: mix(l), a: l.slice(0, m).reduce((x, y) => x + y), left: [25, 25, 32][r], say: `${l.slice(0, m).map(v => `${v}g`).join(' + ')}이면 딱 맞아요`, q: `모두 ${l.slice(0, m).reduce((x, y) => x + y)}g이 되게 ${s.box}에 담아 주세요` }; },
  /* 거스름돈 주기 */
  change: (s, r) => {
    const p = pick(s.p), n = r ? from(2, p < 500 ? 9 : 4) : 1, bag = r === 2 ? pick([100, 200, 300]) : 0, cost = r ? p * n + bag : 100 * from(3, 48), pay = [1000, 5000, 10000].find(v => v > cost), a = pay - cost; if (a < 100 || a > 6900 || (r && a % 1000 === 0)) return GAME.change(s, r);
    return { k: 'change', type: 'tap', pay, cost, a, coins: [1000, 500, 100], left: [26, 32, 40][r], q: r ? `${won(p)}짜리 ${s.n} ${bag ? `${n}${J(s.u, '과', '와')} ${s.box} 값 ${won(bag)}` : `${n}${s.u}`}. ${J(won(pay), '을', '를')} 받았어요. 거스름돈을 주세요` : `${s.n} 값은 모두 ${won(cost)}이고 ${J(won(pay), '을', '를')} 받았어요. 거스름돈을 주세요` };
  },
  /* 잠깐 보고 개수 세기 */
  count: (s, r, id) => { const n = [from(5, 9), from(9, 14), from(5, 9)][r], o = r === 2 ? pick(IDS.filter(x => x !== id)) : '', m = o ? from(3, 6) : 0, cell = mix([...Array(18).keys()]).slice(0, n + m).map((c, i) => ({ c, id: i < n ? id : o, x: from(-9, 9), y: from(-9, 9), t: from(-16, 16) })); return ask('count', o ? `${J(s.n, '은', '는')} 모두 몇 ${J(s.u, '이었을까요', '였을까요')}?` : `모두 몇 ${J(s.u, '이었을까요', '였을까요')}?`, n, o ? [n + m, n + 1, n - 1] : [], s.u, 12, { see: [2.6, 3.2, 3.6][r], ready: o ? `잘 보세요! ${s.n}만 세어 주세요` : '잘 보세요! 뚜껑이 곧 닫혀요', cell, min: 1, say: `${n}${was1(s.u)}` }); },
  /* 규칙 찾기 */
  row: (s, r, id) => {
    if (!r) { const [b, c] = mix(IDS.filter(x => x !== id)), U = pick([[0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2], [0, 0, 1, 1], [0, 1, 0, 2]]), F = [id, b, c], len = Math.max(6, U.length * 2) + rnd(2), seq = Array.from({ length: len + 1 }, (_, i) => F[U[i % U.length]]), o = mix(F); return { k: 'row', type: 'pick', q: '물음표 자리에는 무엇이 올까요?', pics: seq.slice(0, len), opts: o, food: 1, i: o.indexOf(seq[len]), a: seq[len], left: 18, unit: U.length, say: '같은 순서가 되풀이돼요' }; }
    const st = from(1, 6), d = from(2, 5), t = r === 1 ? pick(['up', 'down']) : pick(['two', 'grow', 'zig']), L = { up: i => st + d * i, down: i => st + d * (5 - i) + 2, two: i => (1 + st % 3) * 2 ** i, grow: i => st + i * (i + 1) / 2 * (d > 3 ? 2 : 1), zig: i => st + Math.floor(i / 2) * d + (i % 2 ? d + 2 : 0) }[t], n = t === 'zig' ? 5 : 4, seq = Array.from({ length: n }, (_, i) => L(i)), a = L(n);
    const say = { up: `${d}씩 늘어나요`, down: `${d}씩 줄어들어요`, two: '두 배씩 늘어나요', grow: `늘어나는 수가 ${d > 3 ? 2 : 1}씩 커져요`, zig: `한 칸씩 건너뛰며 ${d}씩 늘어나요` }[t]; return ask('row', '물음표 자리에 올 수는 무엇일까요?', a, [seq[n - 1] + (seq[n - 1] - seq[n - 2]), a + 1, a - 1, a + d], s.u, 25, { nums: seq, u: s.u, min: 1, say });
  },
  /* 주문 기억하기 */
  order: (s, r) => { const n = r ? 3 : 2, l = mix([1, 2, 3, 4, 5, 6, 7]).slice(0, n), w = rnd(n), sum = l.reduce((x, y) => x + y); return ask('order', r === 2 ? `손님들이 주문한 ${J(s.n, '은', '는')} 모두 몇 ${s.u}일까요?` : `${NTH[w]} 번째 손님은 몇 ${J(s.u, '을', '를')} 주문했을까요?`, r === 2 ? sum : l[w], r === 2 ? [] : l, s.u, 12, { see: [3, 4, 4.5][r], ready: '손님들의 주문을 잘 기억해 주세요', list: l, min: 1, say: r === 2 ? `${l.join(' + ')} = ${sum}${J(s.u, '이에요', '예요')}` : `${NTH[w]} 번째 손님은 ${l[w]}${was1(s.u)}` }); },
  /* 돌린 모습 찾기 */
  turn: (s, r) => { const st = 90 * rnd(4), [t, d] = pick([[['시계 방향으로 90도', 90], ['시계 방향으로 180도', 180]], [['시계 반대 방향으로 90도', 270], ['시계 방향으로 270도', 270]], [['시계 방향으로 90도, 이어서 180도', 270], ['시계 반대 방향으로 90도, 이어서 180도', 90], ['시계 방향으로 270도, 이어서 180도', 90], ['시계 반대 방향으로 90도를 두 번', 180]]][r]), a = (st + d) % 360, o = mix([0, 90, 180, 270]); return { k: 'turn', type: 'pick', q: `${t} 돌리면 어떤 모습일까요?`, start: st, a, turn: d, opts: o, spin: 1, i: o.indexOf(a), left: [18, 20, 26][r], say: '돌리면 이 모습이에요' }; },
  /* 하나 값이 더 싼 것 */
  cheap: (s, r) => {
    const n = r === 2 ? 3 : 2, p = pick(s.p), g = p < 500 ? 20 : 100, us = mix([p, p + g, p - g, p + 2 * g]).slice(0, n), ns = mix(r ? [2, 3, 4, 5, 6] : [2, 3, 4]).slice(0, n), l = us.map((u, i) => [ns[i], u * ns[i]]), i = us.indexOf(Math.min(...us)); if (new Set(l.map(x => x[1])).size < n) return GAME.cheap(s, r);
    return { k: 'cheap', type: 'pick', q: `${s.n} ${s.u === '잔' ? '한 잔' : '하나'} 값이 ${n > 2 ? '가장' : '더'} 싼 것은 어느 것일까요?`, opts: l.map(([c, t]) => `${c}${s.u}에 ${won(t)}`), pack: l.map(x => x[0]), i, a: us[i], units: us, left: [24, 28, 36][r], say: `${s.u === '잔' ? '한 잔에' : '하나에'} ${won(us[i])}이에요` };
  },
  /* 똑같이 나누어 담기 */
  share: (s, r) => { const k = from(2, r ? 7 : 5), c = from(r ? 3 : 2, r ? 6 : 5), m = r ? from(1, k - 1) : 0, n = k * c + m, t = `${s.n} ${n}${J(s.u, '을', '를')} 한 ${s.box}에 ${k}${s.u}씩 담으면`; return r === 0 ? ask('share', `${t} 몇 ${J(s.box, '이', '가')} 될까요?`, c, [], s.box, 22, { n, by: k, min: 1, say: `${n} ÷ ${k} = ${c}` }) : r === 1 ? ask('share', `${t} 몇 ${J(s.u, '이', '가')} 남을까요?`, m, [c, k - m], s.u, 26, { n, by: k, say: `${n} ÷ ${k} = ${c}, 나머지 ${m}` }) : ask('share', `${t} ${J(s.box, '은', '는')} 적어도 몇 개 필요할까요?`, c + 1, [c, m], '개', 30, { n, by: k, min: 1, say: `${c}${s.box}에 담고 ${m}${J(s.u, '이', '가')} 남아서 하나 더 필요해요` }); },
  /* 수평인 저울 */
  scale: (s, r) => { const w = pick(s.w), m = from(2, r === 2 ? 4 : r ? 3 : 4), c = r ? 10 * from(1, 6) : 0, k = r === 2 ? from(1, m - 1) : 0, W = (m - k) * w + c; return ask('scale', `저울이 수평이에요. ${s.n} ${s.u === '잔' ? '한 잔은' : '하나는'} 몇 g일까요?`, w, [r ? W / (m - k) : W - w, w + 10, w - 10], 'g', [26, 32, 42][r], { L: [m, c], R: [k, W], step: 10, min: 10, say: r === 2 ? `양쪽에서 ${k}${s.u}씩 빼면 ${m - k}${J(s.u, '과', '와')} ${c}g이 ${W}g이에요` : r ? `${W} - ${c} = ${W - c}, ${W - c} ÷ ${m} = ${w}` : `${W} ÷ ${m} = ${w}` }); },
};
const KINDS = Object.keys(GAME);
/* 다음 한 판의 놀이 셋. 열두 가지가 모두 나온 다음에야 되풀이되고, 바로 앞 판의 놀이는 잇달아 나오지 않습니다. bag: { q: 남은 놀이, last: 앞 판 } */
const deal = bag => { if (!Array.isArray(bag.q) || !Array.isArray(bag.last)) { bag.q = []; bag.last = []; } bag.q = bag.q.filter(k => KINDS.includes(k)); const out = bag.q.splice(0, 3); if (out.length < 3) { const l = mix(KINDS.filter(k => !out.includes(k))), old = l.filter(k => bag.last.includes(k)), fresh = l.filter(k => !bag.last.includes(k)), all = [...fresh, ...old]; out.push(...all.splice(0, 3 - out.length)); bag.q = mix(all); } bag.last = out; return mix(out); };
let was = {}; const round = (k, id, r) => { let q; for (let i = 0; i < 12; i++) { q = GAME[k](SHOP[id], r, id); if (was[k] !== q.q + q.a) break; } was[k] = q.q + q.a; return q; };
window.FAIR = { SHOP, KINDS, deal, round };
})();
