/* 점수, 값, 자료 다듬기 규칙 */
/* 게임(public/js)의 값과 같아야 합니다. test/check.mjs 가 확인합니다. */
import { veil } from './words.js';
import { CLOTH, HAIR, DYES } from './wear.js';
import { FLAKE, goodFlake } from './flake.js';
export const POINTS = { e12: 5, e34: 10, e56: 20, m12: 30, m3: 40, h1: 50, h23: 60 };
/* 문제 말고 점수가 오르는 일: 화분에 물 주기, 계절 가게의 놀이, 수달 퀴즈, 길에 떨어진 보물 */
export const EXTRA = { water: 1, stall: 5, otter: 10, gem: 5, isle: 10, tour: 50, fun: 5, call: 5, pen: 5 };
/* 섬의 시설에서 한 번 놀기(fun), 다른 사람 집에 놀러 가기(call), 방명록 쓰기(pen): 하루에 받을 수 있는 횟수.
 * 시설은 섬마다 따로 세고, 집과 방명록은 같은 집에서 하루에 한 번입니다. FUN_MIN: 적어도 이만큼은 놀아야 함 */
export const FUN_DAY = 3, CALL_DAY = 10, PEN_DAY = 10, FUN_MIN = 9000;
/* 하루(한국 날짜)에 오를 수 있는 점수. 출석 도장과 선물은 여기에 들지 않습니다. */
export const DAY_MAX = 2000;
/* 깜짝 2배: 맞힌 문제 20~30개마다 한 번 */
export const LUCK = [20, 30];
/* 카페의 화분 수, 물을 준 화분이 다시 목마르기까지 걸리는 시간 */
export const POTS = 7, THIRST = 6e5;
/* 계절 가게의 간식(손에 드는 것) */
export const SNACKS = ['bung', 'goguma', 'cotton', 'mochi', 'melon', 'icec', 'bam', 'hotteok'];
/* 눈꽃 찜질방의 매점에서 파는 간식과 값. 시설은 일곱 가지가 차례로 돌아오므로 네 번째가 찜질방입니다 */
export const SPA = { sikhye: 10, egg: 10 }, isSauna = s => /^b\d+$/.test(s) && (+s.slice(1) - 4) % 7 === 0;
export const HOUSES = [100, 200, 400, 140, 240, 260, 300, 320, 460, 520, 700, 420, 300, 420, 300, 300, 280, 340, 360, 380, 560, 620, 3000, 5000, 10000, 160, 320, 380, 480, 680, 2000, 8000];
/* 2층이 있는 집, 계절에만 새로 지을 수 있는 집: [처음 달, 마지막 달] */
export const UP = [2, 8, 9, 10, 11, 13, 20, 21, 22, 23, 24, 29, 30, 31], HOUSE_SALE = { 11: [12, 2], 12: [12, 1], 13: [3, 5], 14: [6, 8], 15: [9, 11] };
/* 더는 짓지 않는 집(물레방앗간, 팔각정, 누각). 이미 지은 사람은 계속 쓸 수 있습니다 */
export const GONE = [26, 28, 29];
export const PRICES = { wcdoor: 180, toilet: 60, basin: 60, tub: 150, shower: 120, woodtub: 170, washer: 120, bshelf: 60, duck3: 30, basket: 30, bmat: 20, tpaper: 20, towels: 30, bmirr: 50, w17: 40, w18: 40, f13: 40, f14: 50, snowin: 30, chair: 20, table: 30, desk: 50, bed: 80, sofa: 70, lsofa: 100, shelf: 60, closet: 60, fire: 120, cook: 110, pot: 10, plant: 30, lamp: 30, globe: 40, tv: 90, piano: 150, bear: 40, xmas: 70, rugr: 30, rugs: 30, cushion: 20, solids: 50, abacus: 60, board: 50, spiral: 80, mobius: 120, scope: 90, robot: 140, frame: 40, clock: 30, neon: 100, times: 30, flags: 30, wshelf: 40, yoga: 20, roller: 20, jrope: 10, hoop: 20, dumb: 30, kettle: 30, step: 30, bboard: 30, gball: 40, ibike: 100, mill: 150, stretch: 20, 
  wtvb: 240, climbw: 180,
  kotatsu: 130, gyoja: 50, zaisu: 30, futon: 70, stove: 90, tangb: 20, bungp: 20, hopang: 20, mandu: 30, odeng: 30, ramen: 20, cookie: 20, berry: 20, slice: 20, cocoa: 20, yuja: 30, chickn: 40, vase: 20, ncard: 30,
  rocker: 50, winben: 60, canopy: 150, stool: 20, dining: 60, drawer: 50, vanity: 80, beanb: 40, eggch: 90, hammo: 90, nightt: 40, teatb: 30, stepsh: 70, screen: 90, glassc: 90, hsofa: 100, fridge: 120, oven: 90, cafebar: 90, cart: 70, cake3: 60, donutc: 60, pizza: 50, teaset: 40, tteokb: 40, icem: 90, popcorn: 80, gimbap: 40, fruit: 30, bakery: 60, gumball: 60, waterc: 40, guitar: 60, drums: 120, xylo: 40, easel: 50, train: 90, blocks: 30, dollh: 80, arcade: 130, jukeb: 120, teepee: 70, slide: 90, rockh: 60, ballpit: 90, chess: 60, tangram: 50, gramo: 70, camera: 50, disco: 80, yut: 40, cacti: 30, monst: 40, sunflow: 40, laven: 30, bonsai: 60, terra: 50, cloudl: 60, mushl: 40, lavala: 50, candle: 30, fount: 110, rocketm: 70, rugcl: 40, rughe: 40, rugrb: 40, mbox: 60, radio: 40, fmirr: 50, umbst: 20, suitc: 40, pascal: 60, sierp: 90, klein: 130, hanoi: 60, gears: 80, pendw: 110, helix: 80, knot: 110, protr: 50, dicest: 30, domino: 50, scaleq: 60, galton: 100, rugxy: 50, rugcu: 60, infin: 70, sundial: 80, hourg: 50, hexsh: 50, tmap: 40, cwin: 60, darts: 40, cuckoo: 80, photos: 30, giraf: 40, smirr: 40, hangp: 40, euler: 50, calen: 30, stneon: 90, sieve: 30, banner: 30, mobile: 50, pidig: 40, wtv: 110, w9: 40, w10: 40, w11: 30, w12: 40, w13: 40, w14: 40, w15: 50, w16: 50, f5: 40, f6: 50, f7: 40, f8: 30, f9: 50, f10: 50, f11: 40, f12: 40,
  w1: 30, w2: 30, w3: 40, w4: 50, f1: 30, f2: 40, f3: 40, f4: 30,
  snowman: 40, koch: 60, starlight: 40, tanger: 50, socks: 30, boxes: 50, w5: 40, kite: 40, tteok: 40, hplan: 30, sunup: 50, sduck: 40, sglobe: 60, zodiac: 70, gradu: 40, luck27: 50, cup1: 50, movein: 50, cardio: 30, cherry: 70, tulips: 30, rose5: 60, butter: 40, picnic: 30, pie: 40, w6: 40, green: 80, carna: 30, melon: 30, fan: 50, sunbed: 80, shell: 40, wave: 60, w7: 40, bingsu: 40, tube: 40, jar: 50, pumps: 40, maple: 70, ginkgo: 60, acorn: 30, moon: 60, w8: 40, owl: 50, scare: 40, potato: 50 };
/* 동물 친구: 사고팔거나 선물하지 않고, 입양해서 함께 삽니다. 점수가 들지 않고 하루에 한 친구, 종류마다 한 번입니다.
 * 수는 2026년 12월 24일 저녁까지 소품으로 팔 때의 값입니다. 그때 보낸 선물이 아직 안 열렸으면 보낸 사람에게 이만큼 돌려줍니다. 그 뒤에 온 친구(토끼)는 판 적이 없어서 0입니다. */
export const PETS = { catnap: 80, puppy: 80, hamster: 70, rabbit: 0, turtle: 50, parrot: 60, chicks: 40, hedge: 50, ducks: 90, snail: 40, pengui: 70, alpaca: 120, piggy: 70, hive: 60, jelly: 100, fish: 60 };
/* 동물 친구의 모습: 털 색, 머리 장식, 장식 색의 가짓수(그림은 화면의 looks.js) */
export const LOOKS = [6, 11, 8], petLook = l => LOOKS.map((n, i) => int(l?.[i], 0, n - 1));
export const isPet = id => Object.hasOwn(PETS, id);
/* 계절 상품을 파는 달: [처음, 마지막]. 표에 없는 것은 늘 팝니다. */
export const SALE = { snowman: [12, 2], koch: [12, 2], starlight: [12, 2], tanger: [12, 2], socks: [12, 2], boxes: [12, 2], w5: [12, 2], kite: [1, 2], tteok: [1, 2], hplan: [1, 2], sunup: [1, 2], sduck: [1, 2], sglobe: [1, 2], zodiac: [1, 2], gradu: [1, 2], luck27: [13, 13], cup1: [13, 13], movein: [13, 13], cardio: [2, 2], cherry: [3, 5], tulips: [3, 5], rose5: [3, 5], butter: [3, 5], picnic: [3, 5], pie: [3, 5], w6: [3, 5], green: [4, 5], carna: [5, 5], melon: [6, 8], fan: [6, 8], sunbed: [6, 8], shell: [6, 8], wave: [6, 8], w7: [6, 8], bingsu: [7, 8], tube: [7, 8], jar: [8, 8], pumps: [9, 11], maple: [9, 11], ginkgo: [9, 11], acorn: [9, 11], moon: [9, 11], w8: [9, 11], owl: [10, 11], scare: [10, 11], potato: [11, 11] };
/* 한국 날짜의 달 */
export const monthOf = t => new Date(t + 324e5).getUTCMonth() + 1;
export const onSale = (id, m, T = SALE) => { const s = Object.hasOwn(T, id) && T[id]; return !s || (s[0] <= s[1] ? m >= s[0] && m <= s[1] : m >= s[0] || m <= s[1]); };
export const MAX_PUT = 60;
/* 한 집에 하나만 가질 수 있고 선물할 수 없는 것: 화장실 문(벽에 달면 방이 하나 더 생깁니다). 안에 놓인 것이 있으면 팔 수 없습니다 */
export const ONE = ['wcdoor'];
/* 초호화 저택: 한 층에 놓을 수 있는 소품이 더 많습니다 */
export const LUX = [22, 23, 24, 30, 31], LUX_PUT = 100;
/* 게임을 고쳐 올릴 때마다 public/js/net.js의 VER와 함께 바꿉니다. 옛 화면을 켜 둔 사람은 저절로 새로고침됩니다. */
export const VERSION = '120';
/* 섬 하나에 공터 8곳(1~200번), 1번 섬에는 8곳 더(201~208번). 처음부터 8번 섬까지 열려 있고, 빈 공터가 3곳보다 적어지면 다음 섬이 열립니다. */
export const PER = 8, ISLES = 25, START = 8, ADDED = 8, PLOTS = PER * ISLES + ADDED;
/* 귤 농장이 된 공터: 확률 섬 모양(8번, 15번, 22번)의 마지막 자리. 집을 지을 수 없습니다 */
export const isleOf = p => p > PER * ISLES ? 1 : Math.ceil(p / PER), isFarmLot = p => p <= PER * ISLES && p % PER === 0 && [1, 3].includes(isleOf(p) % 7) && isleOf(p) > 1, lotsTo = n => n * PER + ADDED - Math.floor((n - 1) / 7) - Math.floor((n + 4) / 7);
export const openIsles = plots => { const used = new Set(plots); let n = START; used.forEach(p => { n = Math.max(n, isleOf(p)); }); while (n < ISLES && lotsTo(n) - used.size < 3) n++; return n; };
/* 장소 이름: 바깥 v, v2~v25 / 카페 c / 바다 s / 집 1층 h1~h208, 2층 u1~u208, 화장실 t1~t208 / 섬의 시설 f2~f25 / 함께 지은 시설 b1~b25 / 옷가게 k1~k25, 미용실 m1~m25 / 귤밭 g + 주인의 id */
export const goodZone = s => typeof s === 'string' && (s === 'c' || s === 's' || s === 'v' || /^[vf]([2-9]|1\d|2[0-5])$/.test(s) || /^[bkm]([1-9]|1\d|2[0-5])$/.test(s) || s === 'a1' || s === 'a2' || (/^[hut][1-9]\d{0,2}$/.test(s) && +s.slice(1) <= PLOTS) || /^g[0-9a-f]{16}$/.test(s));

export const num = (v, a, b, d = 0) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d, int = (v, a, b) => Math.floor(num(v, a, b, a));
const PHONE = /01[016789][-.\s]?\d{3,4}[-.\s]?\d{4}/g;   // 전화번호는 가립니다
export const text = (s, n) => veil(String(s ?? '').normalize('NFC').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g, '')).replace(PHONE, '(번호 가림)').trim().slice(0, n);   // 욕 가리기는 words.js
export const nameOf = s => text(s, 10) || '이름 없는 친구';
/* 캐릭터의 [동물, 털 색, 옷 색, 기호, 꾸미기, 옷, 머리, 머리 색] 개수. 앞의 다섯은 avatar.js의 MV.LOOK과 같아야 하고(test/check.mjs가 견줍니다), 뒤의 셋은 wear.js에 있습니다 */
export const FACE = [20, 16, 12, 24, 21, CLOTH.length, HAIR.length, DYES.length], lookOf = a => FACE.map((n, i) => int(Array.isArray(a) ? a[i] : 0, 0, n - 1));

/* 집 안을 겉모습과 어울리게(st). 적혀 있지 않은 예전 집은 아직 아무것도 꾸미지 않았을 때만 켭니다. items.js의 MV.roomOn과 같습니다 */
export const roomOn = h => h.st === undefined || h.st === null ? +!((h.put || []).length || (h.put2 || []).length || (h.wp || 'w0') !== 'w0' || (h.fl || 'f0') !== 'f0' || (h.wp2 || 'w0') !== 'w0' || (h.fl2 || 'f0') !== 'f0') : h.st ? 1 : 0;
/* 혼자 산책하는 친구의 기록 [섬, 떠난 때(초), x, z]. 자리는 없을 수 있고, 0이면 지웁니다. 걷는 길은 게임(client/outing.js)이 계산합니다 */
const outing = w => w === 0 ? 0 : Array.isArray(w) && int(w[0], 0, ISLES) ? [int(w[0], 1, ISLES), int(w[1], 0, 1e10), ...(w.length > 3 ? [num(w[2], -70, 70), num(w[3], -70, 70)] : [])] : undefined;
/* 집 자료 다듬기. 가지고 있는 것보다 많이 놓을 수 없습니다. */
export const cleanHome = h => {
  if (!h || typeof h !== 'object') return null; const own = {}, left = {}, top = HOUSES.length - 1, k = int(h.k, 0, top), hs = [...new Set([...(Array.isArray(h.hs) ? h.hs.slice(0, 50).map(v => int(v, 0, top)) : []), k])].sort((a, b) => a - b);
  for (const [id, n] of Object.entries(h.own && typeof h.own === 'object' ? h.own : {})) if ((Object.hasOwn(PRICES, id) || isPet(id)) && int(n, 0, 99)) left[id] = own[id] = int(n, 0, ONE.includes(id) ? 1 : 99);
  /* 동물 친구의 이름(n)과 가족이 된 날(d), 모습(l: 털 색, 장식, 장식 색). pal: 지금 데리고 다니는 친구(집에 놓이지 않은 친구 가운데 하나) */
  const pets = {}; for (const id in own) if (isPet(id)) { const p = Object(h.pets && typeof h.pets === 'object' && Object.hasOwn(h.pets, id) ? h.pets[id] : null); pets[id] = { n: text(p.n, 8), d: int(p.d, 0, 1e6), ...(Array.isArray(p.l) ? { l: petLook(p.l) } : {}), ...(outing(p.w) !== undefined ? { w: outing(p.w) } : {}) }; }
  const list = l => { const put = []; for (const p of Array.isArray(l) ? l.slice(0, LUX.includes(k) ? LUX_PUT : MAX_PUT) : []) if (Array.isArray(p) && !/^[wf]\d+$/.test(p[0]) && left[p[0]] > 0) { left[p[0]]--; put.push([p[0], num(p[1], -8, 8), num(p[2], -6, 6), int(p[3], 0, 3)]); } return put; };
  const put = list(h.put), put2 = UP.includes(k) ? list(h.put2) : [], put3 = own.wcdoor ? list((Array.isArray(h.put3) ? h.put3 : []).filter(p => !ONE.includes(p?.[0]))) : [];
  const paper = (v, c) => v === c + '0' || (typeof v === 'string' && v[0] === c && own[v]) ? v : c + '0';
  return { ...(text(h.nm, 10) ? { nm: text(h.nm, 10) } : {}), st: roomOn(h), plot: int(h.plot, 0, PLOTS), t: num(h.t, 0, 1e14), v: num(h.v, 0, 1e14), k, hs, wl: int(h.wl, 0, 5), rf: int(h.rf, 0, 7), wp: paper(h.wp, 'w'), fl: paper(h.fl, 'f'), wp2: paper(h.wp2, 'w'), fl2: paper(h.fl2, 'f'), own, put, put2, ...(own.wcdoor ? { put3, wp3: paper(h.wp3, 'w'), fl3: paper(h.fl3, 'f') } : {}), ...(Object.keys(pets).length ? { pets } : {}), ...(Array.isArray(h.sn) && h.sn.some(goodFlake) ? { sn: h.sn.filter(goodFlake).slice(0, FLAKE.hang) } : {}), ...(typeof h.pal === 'string' && Object.hasOwn(pets, h.pal) && left[h.pal] > 0 ? { pal: h.pal } : {}) };
};
/* 선물할 수 있는 것은 벽지와 바닥을 뺀 소품입니다. 선물이 아니면 0 */
export const giftPrice = id => Object.hasOwn(PRICES, id) && !/^[wf]\d+$/.test(id) && !ONE.includes(id) ? PRICES[id] : 0;
/* 보관함에 있는(놓지 않은) 개수 */
/* 되팔 때 돌려받는 점수: 산 값의 반 */
export const sellPrice = id => Object.hasOwn(PRICES, id) ? Math.floor(PRICES[id] / 2) : 0;
export const stock = (h, id) => h ? (h.own[id] || 0) - [...h.put, ...(h.put2 || []), ...(h.put3 || [])].filter(p => p[0] === id).length : 0;
/* 지금까지 낸 가장 비싼 집값. 그 값 안에서는 지어 본 적 있는 모양이나 지금 파는 모양으로 자유롭게 바꿀 수 있습니다. */
export const paidHome = h => Math.max(...(h.hs || []).map(k => HOUSES[k]), HOUSES[h.k]);
export const spent = h => h ? paidHome(h) + Object.entries(h.own).reduce((s, [id, n]) => s + (PRICES[id] || 0) * n, 0) : 0;

/* 출석 도장: 하루에 한 번. 카드 한 장이 7칸이고, 6번까지는 5점, 7번째는 20점(한 장에 50점). 지갑에만 들어가고 순위에는 더하지 않습니다. */
export const STAMPS = [5, 5, 5, 5, 5, 5, 20];
export const dayOf = (t, ms = 864e5) => Math.floor((t + 324e5) / ms);   // 한국 날짜 번호
