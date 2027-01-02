/* 함께 접속하기와 저장 (서버 버전)
 * 마을 서버(/ws)와 이어져 위치·말풍선을 나누고, 점수와 집을 서버에 저장합니다.
 * 내가 누구인지는 이 기기에 저장된 "이어하기 코드"로 정해집니다. 로그인은 없습니다.
 * 지갑 = 모은 점수 - 쓴 점수(집값 + 소품값). 순위는 모은 점수로 정합니다. */
(() => {
const MV = window.MV, num = (v, a, b, d = 0) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d;
const cleanName = s => MV.veil(String(s ?? '').normalize('NFC').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g, '')).trim().slice(0, 10) || '이름 없는 친구'; MV.cleanName = cleanName;
const LK = ['sp', 'fur', 'top', 'sym', 'acc', 'cl', 'hr', 'hc'], packLook = l => LK.map(k => l[k]), openLook = a => { const l = MV.cleanLook(Object.fromEntries(LK.map((k, i) => [k, Array.isArray(a) ? a[i] : 0]))); if (l.sp >= MV.LOOK.sp.length) l.sp = 0; return l; }; MV.openLook = openLook;
const cleanPeer = p => ({
  n: cleanName(p.n), look: openLook(p.a), s: MV.goodZone(p.s) ? p.s : 'v', x: num(p.x, -80, 80), z: num(p.z, -80, 80), r: num(p.r, -100, 100), m: num(p.m, 0, 14), sit: p.sit ? num(p.sit, 0, 1) : 0,
  tw: p.tw === 1, sw: Math.floor(num(p.sw, 0, 9)), cup: MV.MENU.some(m => m.id === p.cup) || MV.snack?.(p.cup) ? p.cup : null, cp: Array.isArray(p.cp) && p.cp.length === 3 ? [num(p.cp[0], -80, 80), num(p.cp[1], 0, 3), num(p.cp[2], -80, 80)] : null, bk: MV.MENU.some(m => m.id === p.bk) ? p.bk : null, rd: p.rd === 1, fi: Math.floor(num(p.fi, 0, 90)), ct: Math.floor(num(p.ct, 0, 99)), rc: Math.floor(num(p.rc, 0, 86400)), fr: MV.CIT && Object.hasOwn(MV.CIT, p.fr ?? '') || typeof p.fr === 'string' && p.fr[0] === '+' && (MV.MENU.some(m => m.id === p.fr.slice(1)) || MV.snack?.(p.fr.slice(1))) ? p.fr : null, cq: Array.isArray(p.cq) && p.cq.length === 3 ? [num(p.cq[0], -80, 80), num(p.cq[1], 0, 3), num(p.cq[2], -80, 80)] : null,
  say: p.say && typeof p.say === 'object' ? { id: String(p.say.id).slice(0, 24), t: MV.veil(String(p.say.t ?? '').slice(0, 40)), e: ['wave', 'jump', 'think', 'heart', 'water', 'bow', 'dance', 'drum', 'strum', 'toss', 'laugh', 'peek', 'candy0', 'candy1', 'candy2', 'candy3', 'candy4', 'candy5'].includes(p.say.e) || MV.isEat?.(p.say.e) ? p.say.e : null } : null,
});

/* 서버(src/rules.js)의 VERSION과 같아야 합니다. 다르면 새 게임이 올라온 것이라 한 번 새로고침합니다. */
let due = false; const VER = '120', fresh = v => {
  if (!v || v === VER || due) return; let n = 0; try { const [w, c] = (sessionStorage.getItem('mv-ver') || '').split('|'); n = w === v ? +c || 0 : 0; if (n > 3) return; sessionStorage.setItem('mv-ver', `${v}|${n + 1}`); } catch { return; }
  /* 문제를 풀거나 창을 보고 있으면 끝날 때까지(길어야 4분) 기다렸다가 바꾸고, 있던 자리로 돌아옵니다(back.js). 새 파일이 아직 안 퍼졌으면 조금 뒤에 다시 */
  due = true; const wait = n ? 45000 : 0, end = Date.now() + wait + 24e4, go = () => { if ((MV.ui?.busy?.() || MV.deco?.hold) && Date.now() < end) { setTimeout(go, 1500); return; } cb.onNews?.(); setTimeout(() => { MV.keepPlace?.(); location.reload(); }, 2500); }; setTimeout(go, wait);
};

/* ---------- 이 기기에 남기는 것 ---------- */
const KEY = 'math-village-me', ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', GOOD = /^[0-9A-HJKMNP-TV-Z]{10}$/;
const newCode = () => [...crypto.getRandomValues(new Uint8Array(10))].map(b => ABC[b & 31]).join('');
const tidy = c => String(c || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
const me = { n: '', look: null, ed: 0, pt: 0, sv: 0, home: null, code: '', seq: 0, pend: [], gv: 0, box: [], dp: 0, dd: 0, re: 0 };   // re: 다른 화면에 밀려나 쉬었음(다시 이을 때 pend의 번호를 새로 매김), dd·dp: 마지막으로 점수가 오른 날과 그날 오른 점수, gv: 선물로 나간 점수 - 들어온 점수, box: 아직 안 푼 선물
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) { me.n = s.n ? cleanName(s.n) : ''; /* 28번 판의 잘못으로 모습이 지워진 기기: 배열로 남아 있습니다 */ me.lost = Array.isArray(s.look) || (s.lost && !s.look) ? 1 : 0; me.look = s.look && !me.lost ? MV.cleanLook(s.look) : null; me.ed = Math.floor(num(s.ed, 0, 3)); me.pt = Math.floor(num(s.pt, 0, 1e7)); me.sv = Math.floor(num(s.sv, 0, 1e6)); me.home = MV.cleanHome(s.home); me.code = GOOD.test(s.code) ? s.code : ''; me.seq = Math.floor(num(s.seq, 0, 1e9)); me.gv = Math.floor(num(s.gv, -1e7, 1e7)); me.dp = Math.floor(num(s.dp, 0, 1e5)); me.dd = Math.floor(num(s.dd, 0, 1e9)); me.pend = Array.isArray(s.pend) ? s.pend.slice(0, 200) : []; me.re = s.re ? 1 : 0; } } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch {} }; if (!me.code) { me.code = newCode(); keep(); }

let said = '', boss = '', hush = false;   // 관리자 코드는 기기에 저장하지 않고, 연결이 끊겼다 이어질 때만 다시 씁니다
const net = MV.net = { me, ver: VER, server: true, id: null, state: 'wait', admin: false, town: null, mute: 0, cases: [], wet: [], vi: 0, finds: new Map(), peers: [], rows: [], wrows: [], week: { w: 0, c: null }, won: new Map(), homes: new Map(), why: '' };
let ws = null, up = false, cb = {}, entered = false, tries = 0, pres = {}, out = null, outT = 0, folk = new Map(), scores = new Map(), houses = new Map(), key = null, full = false, twin = '', seenAt = 0;
/* 연결이 끊긴 동안 물어본 것은 답이 올 때까지 적어 두었다가, 다시 이어지면 한 번 더 물어봅니다(보기만 하는 것에만 씁니다) */
const unread = new Map(), read = (k, m) => { unread.set(k, m); return tell(m); };
const tell = m => { if (ws?.readyState === 1) { ws.send(JSON.stringify(m)); if (m.t !== 'p') check(5000); return true; } return false; };
/* 전화기가 쉬거나 와이파이가 바뀌면 연결이 소리 없이 끊길 수 있습니다. 물어봐도 답이 없으면 끊긴 것으로 보고 새로 잇습니다. */
let probe = 0; const PAGE = Math.random().toString(36).slice(2, 12);
const check = ms => { if (probe || ws?.readyState !== 1) return; const s = ws; s.send('ping'); probe = setTimeout(() => { probe = 0; if (ws === s) { tries = 0; lost(s); try { s.close(); } catch {} } }, ms); };
/* 꼭 답을 들어야 하는 부탁은 적어 두었다가, 답을 못 들은 채 끊겼으면 다시 이어진 뒤에 마저 합니다. */
const asks = new Map(), ask = (k, m, x) => { asks.set(k, { m, x, t: Date.now() }); return tell(m); }; net.forget = k => asks.delete(k);
const resume = (m, was) => {
  const l = [...asks]; asks.clear(); for (const [k, { m: q, x, t }] of l) {
    const old = Date.now() - t > 9e4;
    if (k === 'notes') ask(k, q); else if (k === 'home') { if (!old) { me.home = q.h; ask(k, q); } }
    else if (k === 'gift') { if (m.gv === was) cb.onGift?.('gave', { item: q.item, n: '친구' }); else if (old || !net.gift(q.to, q.item, !!q.bag, q.msg)) cb.onGift?.('no', {}); }
    else if (k === 'sell') cb.onSell?.('lost', {});
    else if (k === 'bread') { if (net.br?.got.includes(q.b)) net.onBread?.('bought', { b: q.b, who: 0 }); else if (old) net.onBread?.('no', {}); else ask(k, q); }
    else if (k === 'open') { if (!me.box.some(g => g.k === q.k)) cb.onGift?.('got', { item: x }); else if (old) cb.onGift?.('no', {}); else ask(k, q, x); }
    else if (k === 'stamp') { if (net.att.last >= net.today()) cb.onStamp?.('ok', MV.STAMPS[(net.att.n - 1) % MV.STAMPS.length]); else ask(k, q); }
    else if (k === 'move') { if (me.home?.plot === q.plot) cb.onMoved?.(q.plot); else if (old) cb.onRefused?.(''); else ask(k, q); }
    else if (!old) ask(k, q);
  }
};
const setState = s => { if (net.state !== s) { net.state = s; cb.onState?.(s); } };

/* ---------- 순위와 집 ---------- */
/* 하루에 오를 수 있는 점수는 정해져 있습니다. left: 오늘 더 오를 수 있는 점수 */
MV.DAY_MAX = 2000; MV.capText = () => `${MV.DAY_MAX.toLocaleString('ko-KR')}점`;   // 하루 상한은 서버가 알려 주는 값으로 바뀝니다(poll)
/* 낚시(fishing.js). fh: { b 미끼, n 잡은 수, m 가장 큰 크기 } */
net.fh = { b: 0, n: {}, m: {} }; net.fish = (w, x) => up && tell({ t: 'fish', w, ...x }); net.poll = { on: 0, ok: 0, v: 0, n: 0, c: null }; net.vote = o => tell({ t: 'poll', o }); const quizOf = g => MV.MENU.find(m => m.id === g), gainOf = p => quizOf(p.g)?.pt || (p.g === 'water' ? 1 : p.g === 'stall' ? 5 * MV.twice(p.i) : 0); net.left = () => { const d = net.today(); if (me.dd !== d) { me.dd = d; me.dp = 0; } return Math.max(0, MV.DAY_MAX - me.dp); };
const worth = () => me.pend.reduce((s, p) => { const q = Math.min(gainOf(p), net.left()); me.dp += q; return s + q; }, 0);
/* 이번 주에 모은 점수. 서버가 마지막으로 점수가 오른 주(wk)와 그 주의 점수(wp)를 보내 줍니다 */
const weekly = v => (v && v.wk === net.week.w ? v.wp || 0 : 0);
const ranks = () => {
  const on = new Set([...folk.values()].map(f => f.by)), m = new Map(); scores.forEach((v, id) => { if (id !== net.id) m.set(id, { id, n: v.n, pt: v.pt, sv: v.sv, wp: weekly(v), wz: v.wz, on: on.has(id), me: false }); });
  const own = scores.get(net.id), more = Math.max(0, me.pt - (own?.pt ?? (net.id ? 0 : me.pt))); m.set('me', { id: net.id || 'me', n: me.n || '나', pt: me.pt, sv: me.sv, wp: weekly(own) + more, wz: more ? 1e15 : own?.wz || 0, on: true, me: true });
  net.rows = [...m.values()].filter(r => r.pt > 0).sort((a, b) => b.pt - a.pt || b.sv - a.sv || (a.id < b.id ? -1 : 1)); net.wrows = net.rows.filter(r => r.wp > 0).sort((a, b) => b.wp - a.wp || a.wz - b.wz || (a.id < b.id ? -1 : 1)); cb.onRank?.(net.rows);
};
net.myRank = () => { const i = net.rows.findIndex(r => r.me); return i < 0 ? 0 : i + 1; };
net.cash = () => Math.max(0, me.pt - MV.spent(me.home) - me.gv);
const settle = () => { const m = new Map(); houses.forEach((o, id) => { if (o.h.plot && id !== net.id) m.set(o.h.plot, { id, n: o.n, h: o.h, me: false }); }); if (me.home?.plot && (net.id || !m.has(me.home.plot))) m.set(me.home.plot, { id: net.id || 'me', n: me.n || '나', h: me.home, me: true }); net.homes = m; cb.onHomes?.(m); };
/* 내 집 고치기. 할 수 없으면 false이고 까닭은 net.why에 있습니다. 마지막 판단은 서버가 합니다. */
net.setHome = h => {
  net.why = ''; if (net.waiting('sell')) { net.why = '소품을 파는 중이에요. 잠시 뒤 다시 해 주세요'; return false; } h = MV.cleanHome({ ...h, v: Date.now() }); if (MV.spent(h) + me.gv > me.pt) return false; if (!up) { net.why = '서버와 연결이 끊겼어요. 잠시 뒤 다시 해 주세요'; return false; }
  me.home = h; keep(); settle(); ask('home', { t: 'home', h }); return true;
};
const OFF = '서버와 연결이 끊겼어요. 잠시 뒤 다시 해 주세요';
/* 이사하기. 결과는 onMoved나 onRefused로 옵니다. */
net.move = plot => { net.why = ''; if (!up) { net.why = OFF; return false; } ask('move', { t: 'move', plot }); return true; };
/* 선물 보내기(bag이면 보관함에서), 받은 선물 풀기. 결과는 onGift로 옵니다. */
net.gift = (to, item, bag, msg) => {
  net.why = ''; const p = MV.item(item).p; if (!up) { net.why = OFF; return false; } if (bag ? MV.stock(me.home, item) < 1 : net.cash() < p) { net.why = '점수가 모자라요'; return false; }
  if (bag) { const own = { ...me.home.own }; if (!--own[item]) delete own[item]; me.home = { ...me.home, own }; } me.gv += p; keep(); settle(); ask('gift', { t: 'gift', to, item, bag: bag ? 1 : 0, msg }); return true;
};
/* 되팔기: 산 값의 반을 돌려받습니다. 결과는 onSell로 옵니다. 답이 올 때까지 집은 바꾸지 않습니다. */
net.waiting = k => { const a = asks.get(k); return !!a && Date.now() - a.t < 8000; }; net.sell = (item, n) => { net.why = ''; if (!up) { net.why = OFF; return false; } ask('sell', { t: 'sell', item, n }); return true; };
/* 신고(k: 방명록 글 번호). 결과는 onSafe로 옵니다. judge는 관리자만 */
net.trouble = (w, lv) => tell({ t: 'gfx', w, lv }); net.report = (id, why, k) => { net.why = ''; if (!up) { net.why = OFF; return false; } return ask('report', { t: 'report', id, why, k: k || 0 }); }; net.judge = (id, act) => tell({ t: 'judge', id, act }); net.hand = (from, to) => tell({ t: 'hand', from, to });
/* 방명록 읽기(before가 있으면 그 앞의 글들), 쓰기, 지우기. 결과는 onNote로 옵니다. */
net.notes = (to, before) => ask('notes', { t: 'notes', to, b: before || 0 }) && up; net.write = (to, msg, st) => { net.why = ''; if (!up) { net.why = OFF; return false; } return ask('write', { t: 'write', to, msg, st }); }; net.erase = k => ask('erase', { t: 'erase', k }); net.un = 0;
const noteOf = o => ({ k: o.k, src: String(o.src), n: cleanName(o.n), look: openLook(o.a), msg: MV.veil(String(o.msg ?? '').slice(0, 80)), st: Math.floor(num(o.st, 0, 5)), t: num(o.t, 0, 1e15) });
/* 출석 도장. last: 마지막으로 찍은 날, n: 지금까지 찍은 수. 결과는 onStamp로 옵니다. */
MV.STAMPS = [5, 5, 5, 5, 5, 5, 20]; net.att = null; net.today = () => Math.floor((Date.now() + (MV.clockGap || 0) + 324e5) / 864e5); net.stamp = () => { net.why = ''; if (!up) { net.why = OFF; return false; } return ask('stamp', { t: 'stamp' }); };
/* 그 사람의 집. 데리고 다니는 동물과 이름을 알아볼 때 씁니다 */
net.homeOf = id => id === net.id ? me.home : houses.get(id)?.h || null;
/* 동물 친구 입양하기. 결과는 onPet으로 옵니다. */
net.adopt = (id, n, l) => { net.why = ''; if (!up) { net.why = OFF; return false; } return ask('adopt', { t: 'adopt', id, n, l }); };
/* 새해 잔치: w는 bag(섬 x의 복주머니), bow(세배), quiz(단계 x). 소원 나무: 걸기, 떼기, 읽기. 결과는 onParty로 옵니다. */
net.reels = { now: null, last: null }; const reel = m => { const q = s => s && { f: num(s.f, 0, 9), o: s.o === 1 ? 1 : 0, at: +s.at, end: +s.end, l: (Array.isArray(s.l) ? s.l : []).slice(0, 2).map(o => ({ id: o.id, n: cleanName(o.n), a: openLook(o.a) })) }; net.reels = { now: q(m.now), last: q(m.last) }; net.onReel?.(); }; net.film = (w, x) => { net.why = ''; if (!up) { net.why = OFF; return false; } return tell({ t: 'film', w, ...x }); };
net.ny = {}; net.wishN = 0; net.party = (w, x) => { net.why = ''; if (!up) { net.why = OFF; return false; } return ask('ny', { t: 'ny', w, ...(w === 'bag' ? { i: x } : w === 'quiz' ? { l: x } : {}) }); };
net.wish = (msg, st, sh, k) => { net.why = ''; if (!up) { net.why = OFF; return false; } return ask('wish', { t: 'wish', msg, st, sh, ...(k ? { k } : {}) }); }; net.unwish = k => up && ask('wish', { t: 'wish', off: k }); net.wishes = () => up && ask('wish', { t: 'wish' });
/* 찜질방 매점의 간식 사기. 결과는 onSpa로 옵니다. */
net.buySpa = b => { net.why = ''; if (!up) { net.why = OFF; return false; } return ask('spa', { t: 'spa', b }); };
/* 오늘의 빵 사기. 결과는 onBread로 옵니다. */
net.buyBread = (i, b) => { net.why = ''; if (!up) { net.why = OFF; return false; } return ask('bread', { t: 'bread', i, b }); };
/* 옷가게와 미용실: 사서 입기, 옷장에 있는 것으로 갈아입기. 결과는 onWear로 옵니다(wear-ui.js). cw: 내 옷장 { cl: 산 옷, hr: 산 머리 } */
net.cw = { cl: [], hr: [] }; const dressed = m => { me.look = openLook(m.a); keep(); }; net.buyWear = (is, k, i, hc, top) => { net.why = ''; if (!up) { net.why = OFF; return false; } return ask('wear', { t: 'wear', buy: 1, k, i, is, hc, top }); }; net.dress = (o, top) => { net.why = ''; if (!up) { net.why = OFF; return false; } return ask('wear', { t: 'wear', o, top }); };
/* 섬의 시설에서 놀기(on: 시작, 아니면 한 번 끝냄), 다른 사람 집에 놀러 가기. 결과는 onDaily로 옵니다(daily.js).
 * dy: 오늘 한 것 { f: 섬마다 논 횟수, c: 놀러 간 사람들, g: 방명록을 쓴 사람들 } */
net.dy = { f: {}, c: [], g: [] }; net.fun = (i, on) => tell({ t: 'fun', i, ...(on ? { on: 1 } : {}) }); net.call = plot => up && ask('call', { t: 'call', plot });
/* 다른 사람에게 문제 내기(ask 물어보기나 바로 보내기, send 수락받은 문제 보내기, drop 그만두기), 받은 문제에 답하기(yes 풀기, no 나중에, try 답 적기, stop 그만두기). 결과는 onDare로 옵니다(dare.js) */
net.dare = (w, x) => { net.why = ''; if (!up) { net.why = OFF; return false; } return tell({ t: 'dare', w, ...x }); };
net.unwrap = k => { net.why = ''; if (!up) { net.why = OFF; return false; } ask('open', { t: 'open', k }, me.box.find(g => g.k === k)?.item); return true; };
const boxOf = l => (Array.isArray(l) ? l : []).filter(g => MV.item(g.item)).slice(0, 60).map(g => ({ k: g.k, src: String(g.src), n: cleanName(g.n), item: g.item, msg: MV.veil(String(g.msg ?? '').slice(0, 30)) }));

/* ---------- 다른 사람들 ---------- 한꺼번에 모아서 그립니다 */
let peerT = 0; const showPeers = () => { if (peerT) return; peerT = setTimeout(() => { peerT = 0; net.peers = [...folk.entries()].map(([k, f]) => ({ key: k, by: f.by, isMe: f.by === net.id, d: f.d ||= cleanPeer(f.p) })); cb.onPeers?.(net.peers); }, 45); };
/* 지난주 1등(c)과 지금까지의 1등들 */
/* 다 함께 짓는 시설. w: 짓고 있는 시설, c: 쌓인 벽돌, need: 다 지을 때까지 드는 벽돌, d: [[다 지은 시설, 그때]] */
net.work = { w: 1, c: 0, need: 500, d: [] }; const toil = (m, made) => { if (!m) return; net.work = { w: num(m.w, 1, 99, 1), c: num(m.c, 0, 1e6), need: num(m.need, 1, 1e6, 500), d: Array.isArray(m.d) ? m.d : [] }; net.onWork?.(made || 0, m.by === net.id); }; net.crew = w => read('crew' + w, { t: 'crew', w }); net.plot = null; net.garden = w => tell(w ? { t: 'garden', w: 1 } : { t: 'garden' }); net.thanks = w => tell({ t: 'thanks', w }); /* 천문대: 별똥별을 센 대답, 2층 돔의 뚜껑 */ net.dome = n => tell({ t: 'dome', n }); net.cake = k => tell({ t: 'cake', k }); net.ck = []; net.mvd = null; net.lid = { o: 0, at: 0 }; net.lidTurn = () => tell({ t: 'lid' });
/* 귤 농장(farm-ui.js). fs: 지금까지 모종에 쓴 점수. 결과는 onFarm으로 옵니다 */
net.flake = (w, x) => { net.why = ''; if (!up) { net.why = OFF; return false; } return tell({ t: 'flake', w, ...x }); }; net.fs = net.fi = 0; net.farm = (w, x) => { net.why = ''; if (!up) { net.why = OFF; return false; } return tell({ t: 'farm', w, ...x }); }; MV.nameOf = id => id === net.id ? me.n : houses.get(id)?.n || scores.get(id)?.n || [...folk.values()].find(f => f.by === id)?.p?.n || '';
const week = m => { if (!m) return; net.week = { w: m.w, c: m.c ? { ...m.c, n: cleanName(m.c.n), a: openLook(m.c.a) } : null }; net.won = new Map(); (m.won || []).forEach(([w, id]) => net.won.set(id, [...(net.won.get(id) || []), w])); net.onWeek?.(); };
net.cheer = () => tell({ t: 'cheer' }); net.yield = () => tell({ t: 'yield', on: 1 });
const meet = l => { const seen = new Set(); l.forEach(o => { seen.add(o.k); folk.set(o.k, { by: o.by, p: o.d, d: null }); }); [...folk.keys()].forEach(k => { if (!seen.has(k)) folk.delete(k); }); showPeers(); ranks(); wake(); };

/* ---------- 푼 문제 보내기 ---------- 하나씩 차례로 보내고, 서버가 받았다고 할 때까지 이 기기에 간직합니다 */
let sent = 0, sentT = 0;
const pump = () => { clearTimeout(sentT); if (!up || !entered || !me.pend.length) { sent = 0; return; } sent = me.pend[0].seq; tell({ t: 'earn', ...me.pend[0] }); sentT = setTimeout(pump, 6000); };
const acked = () => { if (!me.pend.length) { clearTimeout(sentT); sent = 0; } else if (me.pend[0].seq !== sent) pump(); else { clearTimeout(sentT); sentT = setTimeout(pump, 4200); } };

/* ---------- 서버와 이어지기 ---------- */
const seek = f => { const o = { key: String(f.key), k: f.k, by: f.by, n: f.n ? cleanName(f.n) : '', u: num(f.u, 0, 1e15), ok: !!f.ok, m: Math.floor(num(f.m, 0, 999)) }; net.finds.set(o.key, o); return o; };
/* 이름과 모습은 서버에 적힌 것이 진짜입니다. 다른 기기에서 바꿨으면 여기서도 바뀝니다.
 * 다만 이 기기에서 직접 바꾸고 아직 서버가 받았다고 하지 않은 것(me.ed: 1 모습, 2 이름)은 이쪽이 새것이므로 그대로 두고 보냅니다 */
let sentEd = 0, early = false;
const hello = (again, hid) => tell({ t: 'enter', n: me.n, a: packLook(me.look), p: pres, ...(again ? { again: 1 } : {}), ...(hid ? { hid: 1 } : {}), ...(me.ed ? { e: ++sentEd } : {}) });
const same = m => {
  const n = m.n ? cleanName(m.n) : '', had = me.n, a = Array.isArray(m.a) && m.a.some(Boolean) ? openLook(m.a) : null; if (!n) return; let got = false;
  if (n !== had && (!had || !(me.ed & 2))) { me.n = n; got = true; }
  const l = a ? !me.look || !(me.ed & 1) ? a : null : !had && !me.look ? openLook(m.a) : null; if (l && (!me.look || packLook(l).join() !== packLook(me.look).join())) { me.look = l; me.lost = 0; got = true; }
  if (got) { keep(); cb.onProfile?.(me, had); }
};
const hear = {
  saved: m => { if (m.e === sentEd && me.ed) { me.ed = 0; keep(); } },
  dome: m => net.onDome?.({ no: m.no, ok: !!m.ok, n: num(m.n, 0, 99), p: num(m.p, 0, 99) }), lid: m => { net.lid = { o: m.o ? 1 : 0, at: num(m.at, 0, 1e15) }; net.onLid?.(net.lid, m.by === net.id); },
  film: m => { if (m.w === 'now') reel(m); else net.onFilm?.(m.w, { ...m, n: cleanName(m.n) }); }, all: m => { net.wishN = m.wish || 0; reel(m.film || {}); if (m.lid) net.lid = { o: m.lid.o ? 1 : 0, at: num(m.lid.at, 0, 1e15) }; toil(m.work); scores = new Map(m.rank.map(r => [r.id, { n: cleanName(r.n), pt: r.pt, sv: r.sv, wk: r.wk, wp: r.wp, wz: r.wz }])); week(m.week); houses = new Map(); m.homes.forEach(o => { const h = MV.cleanHome(o.h); if (h) houses.set(o.id, { n: cleanName(o.n), h }); }); net.finds.clear(); (m.finds || []).forEach(seek); meet(m.peers); },
  find: m => { const f = seek(m.f); cb.onFind?.('state', f); }, yours: m => { asks.delete('catch'); cb.onFind?.('yours', m); }, found: m => { asks.delete('catch'); asks.delete('solve'); cb.onFind?.('found', m); }, late: m => { asks.delete('catch'); asks.delete('solve'); cb.onFind?.('late', { ...m, n: m.n ? cleanName(m.n) : '' }); },
  me: m => {
    fresh(m.ver); if (m.now) MV.clockGap = m.now - Date.now();   // 기기 날짜가 틀려도 계절은 서버를 따릅니다
    const first = !up, was = me.gv; if (first && me.re) { me.re = 0; let q = m.seq; me.pend.forEach(p => { p.seq = ++q; }); me.seq = q; }   // 다른 화면에서 푼 문제와 번호가 겹치지 않게, 아직 못 보낸 것의 번호를 새로 매깁니다
     up = true; net.att = { last: Math.floor(num(m.ad, 0, 1e9)), n: Math.floor(num(m.an, 0, 1e6)) }; tries = 0; net.id = m.id; key = m.k; const adm = !net.admin && !!m.adm; net.admin = !!m.adm; me.seq = Math.max(me.seq, m.seq); me.pend = me.pend.filter(p => p.seq > m.seq); me.dd = net.today(); me.dp = Math.floor(num(m.dp, 0, 1e5)); me.pt = m.pt + worth(); me.sv = m.sv + me.pend.filter(p => quizOf(p.g)).length; net.vi = Math.floor(num(m.vi, 0, 2 ** 31)); net.wet = (Array.isArray(m.wt) ? m.wt : []).map(t => num(t, 0, 1e15)); me.pend.forEach(p => { if (p.g === 'water') net.wet[p.i] = Date.now() + MV.clockGap; }); me.gv = Math.floor(num(m.gv, -1e7, 1e7)); me.box = boxOf(m.box);
    if (first) { me.home = MV.cleanHome(m.home); same(m); if (entered) { hello(!early, document.hidden); early = false; resume(m, was); } unread.forEach(q => tell(q)); setState('on'); net.onReady?.(m); }
    net.cw = MV.WEAR.closet(m.cw); net.onWear?.('me'); net.fs = Math.floor(num(m.fs, 0, 1e9)); net.fi = Math.floor(num(m.fi, 0, 1e9)); { const f = m.fh && typeof m.fh === 'object' ? m.fh : {}; net.fh = { b: Math.floor(num(f.b, 0, 99)), n: { ...f.n }, m: { ...f.m } }; } keep(); net.mvd = m.mvd && typeof m.mvd === 'object' ? { t: num(m.mvd.t, 0, 1e15), w: m.mvd.w ? 1 : 0 } : null; net.ck = (Array.isArray(m.ck) ? m.ck : []).map(q => ({ k: num(q.k, 0, 1e12), n: cleanName(q.n), i: num(q.i, 1, 99, 1) })); net.dy = { f: {}, c: [], g: [], ...(m.dy && typeof m.dy === 'object' ? m.dy : {}) }; net.onDaily?.('me'); net.ny = m.ny && typeof m.ny === 'object' ? m.ny : {}; net.onParty?.('me'); net.onBread?.('me', m.br); ranks(); settle(); acked(); cb.onBox?.(first ? 'hello' : ''); net.un = Math.floor(num(m.un, 0, 1e4)); net.mute = num(m.mu, 0, 1e15); cb.onNote?.('un', {}); cb.onStamp?.(''); cb.onSafe?.('mute', {}); if (m.adm) boss = said; else if (first && boss) { hush = true; tell({ t: 'admin', code: boss }); } if (adm) { cb.onSafe?.('cases', {}); if (!hush) net.onAdmin?.(); hush = false; }
  },
  p: m => { const f = folk.get(m.k) || { by: m.by, p: {} }; for (const k in m.d) if (m.d[k] === null) delete f.p[k]; else f.p[k] = m.d[k]; f.d = null; const fresh = !folk.has(m.k); folk.set(m.k, f); showPeers(); if (fresh) ranks(); if (fresh || m.d.s) wake(); },
  mv: m => { m.l.forEach(([k, d]) => { const f = k !== key && folk.get(k); if (f) { Object.assign(f.p, d); f.d = null; } }); showPeers(); },   // 같은 곳에 있는 사람들의 움직임 묶음
  peers: m => meet(m.peers), bye: m => { folk.delete(m.k); showPeers(); ranks(); },
  score: m => { scores.set(m.id, { n: cleanName(m.n), pt: m.pt, sv: m.sv, wk: m.wk, wp: m.wp, wz: m.wz }); if (m.id !== net.id) ranks(); },   // 내 점수는 me로 따로 옵니다
  house: m => { const h = MV.cleanHome(m.h); if (!h) return; houses.set(m.id, { n: cleanName(m.n), h }); if (m.id === net.id) { asks.delete('home'); me.home = h; keep(); } settle(); },
  no: m => { asks.delete('home'); asks.delete('move'); me.home = MV.cleanHome(m.h); keep(); settle(); cb.onRefused?.(m.why); },
  moved: m => { asks.delete('move'); cb.onMoved?.(m.plot); if (m.ev) net.onMovein?.('me', { p: num(m.ev.p, 0, 1e4), c: num(m.ev.c, 0, 99), i: num(m.ev.i, 1, 99, 1) }); }, movein: m => net.onMovein?.('who', { n: cleanName(m.n), i: num(m.i, 1, 99, 1) }), cake: m => net.onMovein?.('cake', { p: num(m.p, 0, 99), n: cleanName(m.n), i: num(m.i, 1, 99, 1) }), box: m => { me.box = boxOf(m.box); cb.onBox?.('new'); }, gave: m => { asks.delete('gift'); cb.onGift?.('gave', m); }, got: m => { asks.delete('open'); cb.onGift?.('got', m); },
  notes: m => { asks.delete(m.ok ? 'write' : 'notes'); cb.onNote?.('list', { ...m, l: m.l.map(noteOf) }); }, noted: m => { net.un = m.un; cb.onNote?.('new', m); }, erased: m => { asks.delete('erase'); cb.onNote?.('gone', m); }, nonote: m => { asks.delete('write'); cb.onNote?.('no', m); },
  stamped: m => { asks.delete('stamp'); cb.onStamp?.(m.p ? 'ok' : 'done', Math.floor(num(m.p, 0, 100))); },
  sold: m => { asks.delete('sell'); cb.onSell?.('ok', m); }, nosell: m => { asks.delete('sell'); me.gv = Math.floor(num(m.gv, -1e7, 1e7)); me.home = MV.cleanHome(m.h); keep(); settle(); cb.onSell?.('no', m); },
  nogift: m => { asks.delete('gift'); asks.delete('open'); me.gv = Math.floor(num(m.gv, -1e7, 1e7)); me.home = MV.cleanHome(m.h); keep(); settle(); cb.onGift?.('no', m); },
  dare: m => net.onDare?.('in', { ...m, n: cleanName(m.n), q: MV.veil(String(m.q ?? '').slice(0, 60)) }), dropped: m => net.onDare?.('dropped', { ...m, n: cleanName(m.n) }), dared: m => net.onDare?.('out', { ...m, n: cleanName(m.n) }), tried: m => net.onDare?.('tried', m), nodare: m => net.onDare?.('refused', { ...m, n: m.n ? cleanName(m.n) : '' }),
  gone: m => { scores.delete(m.id); houses.delete(m.id); if (m.id === net.id) { me.pt = 0; me.sv = 0; me.home = null; me.pend = []; me.gv = 0; me.box = []; keep(); cb.onBox?.(''); } ranks(); settle(); },
  poll: m => { MV.DAY_MAX = num(m.cap, 10, 1e6, 2000); net.poll = { on: m.on ? 1 : 0, ok: m.ok ? 1 : 0, v: m.v ? 1 : 0, n: Math.floor(num(m.n, 0, 1e6)), c: Array.isArray(m.c) ? m.c.map(x => Math.floor(num(x, 0, 1e6))) : null }; document.querySelectorAll('[data-cap]').forEach(e => { e.textContent = MV.capText(); }); net.onPoll?.(m.did); },
  fish: m => { net.fh.b = Math.floor(num(m.b, 0, 99)); net.onFish?.(m.w, m); },
  farm: m => net.onFarm?.(m), flake: m => net.onFlake?.(m),
  garden: m => { net.plot = { g: num(m.g, 1, 1e5, 1), c: num(m.c, 0, 1e5), need: num(m.need, 1, 1e5, 8), t: num(m.at, 0, 1e15), wet: !!m.wet, mine: num(m.mine, 0, 1e5), l: (Array.isArray(m.l) ? m.l : []).map(cleanName) }; net.onGarden?.(m); },
  work: m => { toil(m, m.made); }, crew: m => { unread.delete('crew' + m.w); if (cb.onSafe) net.onCrew?.({ ...m, l: (Array.isArray(m.l) ? m.l : []).map(o => ({ ...o, n: cleanName(o.n), a: openLook(o.a) })) }); },
  mute: m => { net.mute = num(m.mu, 0, 1e15); cb.onSafe?.('mute', m); }, told: m => { asks.delete('report'); cb.onSafe?.('told', m); }, cases: m => { net.cases = (Array.isArray(m.l) ? m.l : []).map(c => ({ ...c, n: cleanName(c.n) })); cb.onSafe?.('cases', m); },
  adopted: m => { asks.delete('adopt'); cb.onPet?.('ok', m); }, noadopt: m => { asks.delete('adopt'); cb.onPet?.('no', m); },
  visited: m => { asks.delete('visit'); net.vi |= 1 << m.i; cb.onVisit?.(m); },
  back: () => cb.onSafe?.('back', {}), handed: m => cb.onSafe?.('handed', m), nohand: m => cb.onSafe?.('nohand', m),
  /* 같은 캐릭터가 다른 화면에서 들어왔습니다. 여기는 쉬고, 저절로 다시 잇지 않습니다. m.at: 그때의 서버 시각.
   * 이 화면을 안 보고 있었거나, 다시 보기 전에 일어난 일이면 돌아왔을 때 바로 이어집니다(back). */
  twin: m => { const s = ws; twin = document.hidden || m.at < seenAt ? 'auto' : 'ask'; me.re = 1; keep(); lost(s); try { s.close(); } catch {} if (twin === 'ask') net.onTwin?.(true); else if (!document.hidden) net.resume(); },
  go: () => { net.town = null; tries = 0; },   // 여기 사는 사람이 아니거나 이사했으면 어느 마을인지 다시 물어봅니다
  ny: m => { asks.delete('ny'); net.onParty?.('ok', m); }, nony: m => { asks.delete('ny'); net.onParty?.('no', m); }, wishes: m => { asks.delete('wish'); net.wishN = m.all; net.onParty?.('wishes', { ...m, l: m.l.map(o => ({ ...noteOf({ ...o, src: o.id }), id: String(o.id), sh: Math.floor(num(o.sh, 0, 6)) })) }); }, nowish: m => { asks.delete('wish'); net.onParty?.('nowish', m); }, wished: m => { net.wishN = m.all; net.onParty?.('tree'); },
  worn: m => { asks.delete('wear'); dressed(m); net.onWear?.('ok', m); }, nowear: m => { asks.delete('wear'); net.onWear?.('no', m); },
  week: m => { week(m); ranks(); },
  fun: m => { net.onDaily?.('fun', m); }, called: m => { asks.delete('call'); net.onDaily?.('call', m); },
  lucky: m => { net.onLucky?.(m); }, ate: m => { net.onBread?.('ate', m); }, shared: m => { net.onBread?.('shared', { ...m, n: cleanName(m.n) }); }, bought: m => { asks.delete('bread'); net.onBread?.('bought', m); }, spa: m => { asks.delete('spa'); net.onSpa?.(m); }, nobread: m => { asks.delete('bread'); net.onBread?.('no', m); }, full: () => { full = true; }, ring: m => { net.onRing?.(m); }, noadm: m => { if (!m.w) boss = ''; hush = false; net.onNoAdmin?.(m); },
};
/* 어느 마을로 갈지 먼저 물어봅니다. 친구 링크(?v=2)로 왔으면 그 마을을 부탁합니다. */
const WANT = Math.floor(num(new URLSearchParams(location.search).get('v'), 0, 99));
net.join = async (v, move) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 12000); try { const r = await fetch('/join', { method: 'POST', body: JSON.stringify({ code: me.code, v, move: move ? 1 : 0 }), signal: c.signal }), m = await r.json(); if (!r.ok || !(m.v > 0)) throw new Error('join'); return m; } finally { clearTimeout(t); } };
const connect = async () => {
  if (!net.town) { try { net.town = await net.join(WANT); } catch { return again(); } cb.onTown?.(net.town); }
  let s; try { s = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws?v=${net.town.v}`); } catch { return again(); } ws = s; full = false;
  const slow = setTimeout(() => { if (ws === s && s.readyState === 0) { lost(s); try { s.close(); } catch {} } }, 12000);   // 새로 잇는 일이 너무 오래 걸리면 처음부터
  s.onopen = () => { clearTimeout(slow); tell({ t: 'hi', code: me.code, w: PAGE }); }; s.onmessage = e => { if (ws !== s) return; clearTimeout(probe); probe = 0; if (e.data === 'pong') return; let m; try { m = JSON.parse(e.data); } catch { return; } hear[m.t]?.(m); };
  s.onclose = () => { clearTimeout(slow); lost(s); };
};
const lost = s => {
  if (ws !== s) return; clearTimeout(probe); probe = 0; ws = null; up = false; clearTimeout(sentT); sent = 0; folk.clear(); showPeers(); if (twin) { setState('twin'); return; } setState(full ? 'full' : 'wait'); again();
};
const again = () => { tries++; clearTimeout(nextT); nextT = setTimeout(() => { nextT = 0; connect(); }, Math.min(15000, 700 * 1.7 ** Math.min(tries, 7)) * (.7 + Math.random() * .6)); };
let nextT = 0; setInterval(() => check(8000), 25000);
/* 다른 앱에 다녀왔거나 인터넷이 바뀌었으면 바로 확인합니다. 다시 잇기를 기다리던 중이면 지금 합니다. */
net.resume = () => { if (!twin) return; twin = ''; tries = 0; net.onTwin?.(false); clearTimeout(nextT); nextT = 0; connect(); };
const back = () => { if (document.hidden) return; if (twin) { if (twin === 'auto') net.resume(); return; } if (ws) check(3500); else if (nextT) { clearTimeout(nextT); nextT = 0; tries = 0; connect(); } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) seenAt = Date.now() + MV.clockGap; }); document.addEventListener('visibilitychange', back); addEventListener('pageshow', back); addEventListener('online', back); navigator.connection?.addEventListener?.('change', back);
/* 바뀐 것만 0.14초에 한 번씩 모아 보냅니다. 같은 곳에 아무도 없으면 위치는 들고 있다가 누가 오면 보냅니다. */
const MOVE = new Set(['x', 'z', 'r', 'm']), seen = () => { for (const f of folk.values()) if ((f.p.s || 'v') === (pres.s || 'v')) return true; return false; };
const flush = () => { outT = 0; if (!out) return; if (!up || !entered) { out = null; return; } if (seen() || Object.keys(out).some(k => !MOVE.has(k))) { tell({ t: 'p', d: out }); out = null; } };
const wake = () => { if (out && !outT && seen()) flush(); };
net.send = d => { for (const k in d) { const v = d[k] ?? null; if (JSON.stringify(v) === JSON.stringify(pres[k] ?? null)) continue; if (v === null) delete pres[k]; else pres[k] = v; if (up && entered) out = { ...out, [k]: v }; } if (out && !outT) outT = setTimeout(flush, 140); };
/* picked: 모습을 직접 골랐는지. 고르지 않았으면 이 기기에 있던 모습을 새것으로 치지 않습니다 */
net.profile = (n, look, picked) => { n = cleanName(n); if (me.n && n !== me.n) me.ed |= 2; if (picked) me.ed |= 1; me.n = n; if (picked || !me.look) me.look = MV.cleanLook(look); keep(); };
net.enter = p => { entered = true; for (const k in p) if (p[k] === null) delete pres[k]; else pres[k] = p[k]; if (up) hello(MV.cameBack); else early = !MV.cameBack; if (!sent) pump(); ranks(); settle(); };   // 아직 서버의 인사를 못 받았으면, 받은 다음에 들어갑니다
/* 실제로 오른 점수를 돌려줍니다. i: 물을 준 화분 번호 */
net.earn = (pt, g, i) => { me.seq++; const p = { g, seq: me.seq }; if (i !== undefined) p.i = i; pt = Math.min(pt, net.left()); me.dp += pt; me.pend.push(p); me.pt += pt; if (quizOf(g)) me.sv++; keep(); if (!sent) pump(); ranks(); settle(); return pt; };
/* 수달(o)에게 말 걸기, 보물(g) 줍기, 수달 퀴즈 답하기. 결과는 onFind로 옵니다. */
net.catch = (w, i, k) => { net.why = ''; if (!up) { net.why = OFF; return false; } return ask('catch', { t: 'catch', w, i, k }); }; net.visit = i => up && ask('visit', { t: 'visit', i }); net.solve = (i, k, ok) => ask('solve', { t: 'solve', i, k, ok: ok ? 1 : 0 });
net.start = h => { cb = h; ranks(); settle(); connect(); };

/* ---------- 이어하기 코드, 관리자 ---------- */
net.code = () => me.code.slice(0, 5) + '-' + me.code.slice(5);
net.useCode = c => { c = tidy(c); if (!GOOD.test(c)) return false; if (c !== me.code) { Object.assign(me, { code: c, n: '', look: null, ed: 0, pt: 0, sv: 0, home: null, seq: 0, pend: [], gv: 0, box: [], dp: 0, dd: 0, re: 0 }); keep(); } return true; };
net.beAdmin = code => { said = code; hush = false; return tell({ t: 'admin', code }); }; net.remove = id => tell({ t: 'del', id }); net.ring = m => tell({ t: 'ring', ...m });
})();
