/* 수학 마을 서버 (Cloudflare Workers + Durable Object)
 * - 주소로 들어온 사람에게 게임 화면(public 폴더)을 보냅니다.
 * - /ws 로 들어온 사람들을 마을(Village)에 모아 위치와 말풍선을 나누고, 점수와 집을 저장합니다.
 * - 마을은 처음에 하나(1번)이고, 붐비면 2번, 3번이 저절로 열립니다. 1번 마을이 누가 어느 마을에 사는지와 신고를 함께 적어 둡니다(/join, /towns).
 * 로그인은 없습니다. 기기마다 만들어지는 "이어하기 코드"가 열쇠이고, 남에게는 그 코드로 만든 id만 보입니다. */
import { DurableObject } from 'cloudflare:workers';

import { makeKeys, goodSub, push } from './push.js';
import { OTTER, otterAt, gemAt, todayIsle } from './finds.js';
import { BREAD, breadOf, slotOf, boost } from './bread.js';
import { weekOf, weekName, FIRST, CUP } from './weekly.js';
import { NY, partyOn, treeOn, partyDay } from './newyear.js';
import { DARE, same } from './dare.js';
import { WORK } from './work.js';
import { WEAR, sells, closet } from './wear.js';
import { POLL, chosen } from './poll.js';
import { FISH, BAIT, FULL, BITE, pickFish, sizeOf, seasonOf, baitQuiz, HOOK } from './fish.js';
import { BLOOM, bloomNeed, isGarden } from './bloom.js';
import { FILM } from './film.js';
import { DOME, domeAt, meteors } from './dome.js';
import { MOVING, movingOn } from './moving.js';
import { FLAKE, goodFlake, flakeOpen } from './flake.js';
import { FARM, CITRUS, STARTERS, isCitrus, sellBy, crossOf, childOf } from './farm.js';
import { pick as sprout, KID } from './odds.js';
import { SPA, isSauna, POINTS, EXTRA, FUN_DAY, CALL_DAY, PEN_DAY, FUN_MIN, LUCK, DAY_MAX, POTS, THIRST, SNACKS, PLOTS, ISLES, START, isleOf, isFarmLot, VERSION, num, int, text, nameOf, lookOf, cleanHome, spent, giftPrice, stock, goodZone, openIsles, monthOf, onSale, STAMPS, dayOf, HOUSE_SALE, GONE, PETS, isPet, petLook, PRICES, sellPrice } from './rules.js';

const REST = 18e5;   // 나간 지 30분이 안 되어 돌아온 사람은 관리자에게 다시 알리지 않습니다
const MAX_TOWNS = 20, MAX_BOX = 30, MAX_NOTE = 200, NOTES = 30, NOTE_DAY = 5;   // 방명록: 집마다 글 200개까지 두고, 한 번에 30개씩 보여 주고, 한 사람이 한 집에 하루 5개까지

/* 다른 사람에게 보일 내 모습. 정해진 항목만 받습니다. */
/* 옷장에 없는 옷과 머리는 처음 것으로 */
const worn = (l, cw) => { const c = closet(cw); return l.map((v, i) => (i === 5 && !c.cl.includes(v)) || (i === 6 && !c.hr.includes(v)) ? 0 : v); };
const held = v => v in POINTS || SNACKS.includes(v) || Object.hasOwn(BREAD, v) || Object.hasOwn(SPA, v), spot = v => Array.isArray(v) && v.length === 3 ? [num(v[0], -80, 80), num(v[1], 0, 3), num(v[2], -80, 80)] : null;   // 손에 드는 것, 테이블 위의 자리
const FIELD = {
  s: v => goodZone(v) ? v : 'v', x: v => num(v, -80, 80), z: v => num(v, -80, 80), r: v => num(v, -100, 100), m: v => num(v, 0, 14), sit: v => num(v, 0, 1),
  cup: v => held(v) ? v : null, tw: v => v ? 1 : 0, sw: v => Math.floor(num(v, 0, 9)), fr: v => isCitrus(v) || typeof v === 'string' && v[0] === '+' && held(v.slice(1)) ? v : null,   /* 왼손: 귤, 또는 +를 붙인 음료와 간식 */ ct: v => Math.floor(num(v, 0, 99)), rc: v => Math.floor(num(v, 0, 86400)), cp: spot, cq: spot, bk: v => v in POINTS ? v : null, rd: v => v ? 1 : 0, fi: v => int(v, 0, 90),
  say: v => v && typeof v === 'object' ? { id: String(v.id).slice(0, 24), t: text(v.t, 40), e: ['wave', 'jump', 'think', 'heart', 'water', 'bow', 'dance', 'drum', 'strum', 'toss', 'laugh', 'peek', 'candy0', 'candy1', 'candy2', 'candy3', 'candy4', 'candy5'].includes(v.e) || (/^eat-/.test(v.e) && (isCitrus(v.e.slice(4)) || Object.hasOwn(SPA, v.e.slice(4)))) ? v.e : null } : null,
};
const MOVE = new Set(['x', 'z', 'r', 'm']);

const town = (env, v) => env.VILLAGE.get(env.VILLAGE.idFromName(v === 1 ? 'main' : `v${v}`), { locationHint: 'apac' }), json = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });
/* 이어하기 코드로 남에게 보여도 되는 id를 만듭니다 */
const tidy = c => { c = String(c || '').toUpperCase(); return /^[0-9A-HJKMNP-TV-Z]{10}$/.test(c) ? c : ''; }, idOf = async code => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('math-village:' + code)))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
const alien = (req, url) => { const o = req.headers.get('Origin'); try { return !!o && new URL(o).host !== url.host; } catch { return true; } };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('게임이 쓰는 주소예요.', { status: 426 });
      if (alien(req, url)) return new Response('다른 사이트에서는 들어올 수 없어요.', { status: 403 });
      return town(env, int(url.searchParams.get('v') ?? 1, 1, MAX_TOWNS)).fetch(req);
    }
    /* 어느 마을로 갈지 묻기. v: 초대받았거나 고른 마을, move: 그 마을로 이사하기 */
    if (url.pathname === '/join') {
      if (req.method !== 'POST' || alien(req, url)) return json({ why: 'no' }, 403); let m; try { const s = await req.text(); if (s.length < 400) m = JSON.parse(s); } catch {}
      const code = tidy(m?.code); return code ? json(await town(env, 1).join(await idOf(code), int(m.v ?? 0, 0, MAX_TOWNS), m.move === 1)) : json({ why: 'code' }, 400);
    }
    if (url.pathname === '/towns') return json(await town(env, 1).list());
    if (url.pathname === '/status') return json(await town(env, 1).status());   // 서버가 잘 도는지 보는 주소. 누구의 이름도 나오지 않습니다.
    const res = await env.ASSETS.fetch(req);
    if (url.pathname !== '/' || !res.ok) return res;
    /* 카카오톡 같은 곳에서 링크 미리 보기가 나오도록 그림 주소를 완성합니다. */
    return new HTMLRewriter().on('meta[data-abs]', { element(e) { e.setAttribute('content', url.origin + e.getAttribute('data-abs')); } }).transform(res);
  },
};

export class Village extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.env = env; this.sql = ctx.storage.sql; this.mem = new Map(); this.moved = new Map(); this.tick = 0; this.rate = new Map(); this.pace = new Map(); this.wrong = { n: 0, t: 0 };
    this.sql.exec('CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, n TEXT NOT NULL, a TEXT NOT NULL, pt INTEGER NOT NULL DEFAULT 0, sv INTEGER NOT NULL DEFAULT 0, seq INTEGER NOT NULL DEFAULT 0, home TEXT, t INTEGER NOT NULL)');
    /* gv: 선물로 나간 점수 - 선물로 들어온 점수. 지갑 = pt - 집과 소품에 쓴 점수 - gv 이므로, 선물을 주고받아도 점수가 새거나 생기지 않습니다. */
    if (!this.sql.exec('PRAGMA table_info(players)').toArray().some(c => c.name === 'gv')) this.sql.exec('ALTER TABLE players ADD COLUMN gv INTEGER NOT NULL DEFAULT 0');
    this.sql.exec('CREATE TABLE IF NOT EXISTS gifts (k INTEGER PRIMARY KEY AUTOINCREMENT, dest TEXT NOT NULL, src TEXT NOT NULL, n TEXT NOT NULL, item TEXT NOT NULL, msg TEXT NOT NULL, t INTEGER NOT NULL)'); this.sql.exec('CREATE INDEX IF NOT EXISTS gifts_dest ON gifts (dest)');
    /* 방명록. dest: 집주인, src: 쓴 사람, st: 도장. bs: 집주인이 마지막으로 읽은 글 번호 */
    this.sql.exec('CREATE TABLE IF NOT EXISTS notes (k INTEGER PRIMARY KEY AUTOINCREMENT, dest TEXT NOT NULL, src TEXT NOT NULL, n TEXT NOT NULL, a TEXT NOT NULL, msg TEXT NOT NULL, st INTEGER NOT NULL DEFAULT 0, t INTEGER NOT NULL)'); this.sql.exec('CREATE INDEX IF NOT EXISTS notes_dest ON notes (dest, k)');
    if (!this.sql.exec('PRAGMA table_info(players)').toArray().some(c => c.name === 'bs')) this.sql.exec('ALTER TABLE players ADD COLUMN bs INTEGER NOT NULL DEFAULT 0');
    /* 출석. ad: 마지막으로 도장을 찍은 날, an: 지금까지 찍은 도장 수 */
    if (!this.sql.exec('PRAGMA table_info(players)').toArray().some(c => c.name === 'an')) { this.sql.exec('ALTER TABLE players ADD COLUMN ad INTEGER NOT NULL DEFAULT 0'); this.sql.exec('ALTER TABLE players ADD COLUMN an INTEGER NOT NULL DEFAULT 0'); }
    /* mu: 이때까지 말하기와 방명록 쓰기를 쉬는 사람, bn: 관리자가 지운 이름 */
    if (!this.sql.exec('PRAGMA table_info(players)').toArray().some(c => c.name === 'mu')) { this.sql.exec('ALTER TABLE players ADD COLUMN mu INTEGER NOT NULL DEFAULT 0'); this.sql.exec("ALTER TABLE players ADD COLUMN bn TEXT NOT NULL DEFAULT ''"); }
    /* dd: 마지막으로 점수가 오른 날, dp: 그날 오른 점수, wt: 화분마다 마지막으로 물 준 시각 */
    if (!this.sql.exec('PRAGMA table_info(players)').toArray().some(c => c.name === 'wt')) { this.sql.exec('ALTER TABLE players ADD COLUMN dd INTEGER NOT NULL DEFAULT 0'); this.sql.exec('ALTER TABLE players ADD COLUMN dp INTEGER NOT NULL DEFAULT 0'); this.sql.exec("ALTER TABLE players ADD COLUMN wt TEXT NOT NULL DEFAULT '[]'"); }
    /* vi: 가 본 섬(n번 섬이면 n번째 자리가 1). 맨 아래 자리는 8곳을 모두 가 본 보너스를 받았다는 표시 */
    if (!this.sql.exec('PRAGMA table_info(players)').toArray().some(c => c.name === 'vi')) this.sql.exec('ALTER TABLE players ADD COLUMN vi INTEGER NOT NULL DEFAULT 0');
    /* lk: 깜짝 2배까지 남은 문제 수. 0이면 다음 문제 때 새로 뽑습니다. 화면에는 보내지 않습니다 */
    if (!this.sql.exec('PRAGMA table_info(players)').toArray().some(c => c.name === 'lk')) this.sql.exec('ALTER TABLE players ADD COLUMN lk INTEGER NOT NULL DEFAULT 0');
    /* br: 빵. { d: 산 날, got: [그날 산 빵], q·p: { b: 먹은 빵, n: 남은 횟수 } } */
    if (!this.sql.exec('PRAGMA table_info(players)').toArray().some(c => c.name === 'br')) this.sql.exec("ALTER TABLE players ADD COLUMN br TEXT NOT NULL DEFAULT '{}'");
    /* ny: 새해 잔치. { b: [복주머니를 찾은 섬], bow: 세배했으면 1, q: [날, [푼 단계]], g: 한정 소품을 받았으면 1 }, wishes: 소원 나무의 쪽지(한 사람에 하나) */
    if (!this.sql.exec('PRAGMA table_info(players)').toArray().some(c => c.name === 'ny')) this.sql.exec("ALTER TABLE players ADD COLUMN ny TEXT NOT NULL DEFAULT '{}'");
    /* dy: 오늘 한 것. { d: 날, f: { 섬: 그 섬의 시설에서 논 횟수 }, c: [놀러 간 집의 주인], g: [방명록을 쓴 집의 주인] } */
    if (!this.sql.exec('PRAGMA table_info(players)').toArray().some(c => c.name === 'dy')) this.sql.exec("ALTER TABLE players ADD COLUMN dy TEXT NOT NULL DEFAULT '{}'");
    /* wk: 마지막으로 점수가 오른 주, wp: 그 주에 모은 점수, wz: 그 점수가 된 때(같은 점수면 먼저 된 사람이 앞). champs: 주마다의 1등(y: 다음 주 1등 자리를 양보함, id가 비면 그 주에는 아무도 없음), cheers: 축하한 사람 */
    if (!this.sql.exec('PRAGMA table_info(players)').toArray().some(c => c.name === 'wk')) { for (const c of ['wk', 'wp', 'wz']) this.sql.exec(`ALTER TABLE players ADD COLUMN ${c} INTEGER NOT NULL DEFAULT 0`); if (weekOf(this.now()) === FIRST) this.sql.exec('UPDATE players SET wk = ?, wp = pt, wz = t WHERE pt > 0', FIRST); }
    this.sql.exec('CREATE TABLE IF NOT EXISTS champs (w INTEGER PRIMARY KEY, id TEXT NOT NULL, n TEXT NOT NULL, a TEXT NOT NULL, pt INTEGER NOT NULL, y INTEGER NOT NULL DEFAULT 0)'); this.sql.exec('CREATE TABLE IF NOT EXISTS cheers (w INTEGER NOT NULL, id TEXT NOT NULL, PRIMARY KEY (w, id))');
    /* wishes는 처음에 한 사람에 하나(열쇠가 id)였다가 여러 장(열쇠가 k)으로 바뀌었습니다. 예전 표가 있으면 그대로 옮깁니다 */
    { const c = this.sql.exec('PRAGMA table_info(wishes)').toArray(), old = c.length && !c.some(x => x.name === 'k'), make = () => { this.sql.exec('CREATE TABLE IF NOT EXISTS wishes (k INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL, n TEXT NOT NULL, a TEXT NOT NULL, msg TEXT NOT NULL, st INTEGER NOT NULL DEFAULT 0, sh INTEGER NOT NULL DEFAULT 0, t INTEGER NOT NULL)'); this.sql.exec('CREATE INDEX IF NOT EXISTS wishes_id ON wishes (id)'); };
      if (old) this.ctx.storage.transactionSync(() => { this.sql.exec('ALTER TABLE wishes RENAME TO wishes0'); make(); this.sql.exec('INSERT INTO wishes (id, n, a, msg, st, t) SELECT id, n, a, msg, st, t FROM wishes0 ORDER BY t'); this.sql.exec('DROP TABLE wishes0'); }); else make(); }
    /* 수달(o1, o2…)과 보물(g1, g2…)을 섬마다 하나씩. k: 몇 번째 차례, src·n: 먼저 잡은 사람, u: 이때까지 풀 수 있음, ok: 끝남, miss: 틀린 사람들 */
    this.sql.exec("CREATE TABLE IF NOT EXISTS finds (key TEXT PRIMARY KEY, k INTEGER NOT NULL, src TEXT NOT NULL, n TEXT NOT NULL, u INTEGER NOT NULL, ok INTEGER NOT NULL, miss TEXT NOT NULL DEFAULT '')");
    /* 관리자 알림: 마지막으로 들어오거나(o 1) 나간(o 0) 때. 1번 마을에만 rings 알림을 받을 기기(관리자 코드를 넣은 것만), conf 서버의 열쇠 */
    this.sql.exec('CREATE TABLE IF NOT EXISTS came (id TEXT PRIMARY KEY, t INTEGER NOT NULL, o INTEGER NOT NULL)');
    /* 친구에게 낸 문제. src·n: 낸 사람, dest: 풀 사람, st: 차례(dare.js), c: 틀린 횟수, u: 이때까지. 끝나면 지웁니다 */
    this.sql.exec('CREATE TABLE IF NOT EXISTS asks (k INTEGER PRIMARY KEY AUTOINCREMENT, src TEXT NOT NULL, n TEXT NOT NULL, dest TEXT NOT NULL, q TEXT NOT NULL, a TEXT NOT NULL, st INTEGER NOT NULL DEFAULT 0, c INTEGER NOT NULL DEFAULT 0, u INTEGER NOT NULL)');
    /* fh: 낚시(fish.js). { b: 미끼, n: { 물고기: 잡은 수 }, m: { 물고기: 가장 큰 크기 } } */
    if (!this.sql.exec('PRAGMA table_info(players)').toArray().some(c => c.name === 'fh')) this.sql.exec("ALTER TABLE players ADD COLUMN fh TEXT NOT NULL DEFAULT '{}'");
    /* cw: 옷장(wear.js). { cl: [산 옷], hr: [산 머리 모양] } */
    if (!this.sql.exec('PRAGMA table_info(players)').toArray().some(c => c.name === 'cw')) this.sql.exec("ALTER TABLE players ADD COLUMN cw TEXT NOT NULL DEFAULT '{}'");
    /* 이사 이벤트(moving.js). moved: 누가 언제 축하를 받았는지(w: 1이면 받음, 0이면 이벤트 동안 수학 마을로 들어와서 대상이 아님), cakes: 아직 안 먹은 이웃의 시루떡(i: 이사 온 섬) */
    this.sql.exec('CREATE TABLE IF NOT EXISTS moved (id TEXT PRIMARY KEY, t INTEGER NOT NULL, w INTEGER NOT NULL) WITHOUT ROWID'); this.sql.exec('CREATE TABLE IF NOT EXISTS cakes (k INTEGER PRIMARY KEY AUTOINCREMENT, dest TEXT NOT NULL, n TEXT NOT NULL, i INTEGER NOT NULL, t INTEGER NOT NULL)');
    /* 다 함께 짓는 시설(work.js). bricks: 시설마다 누가 벽돌을 몇 장 보탰는지(g: 축하 선물을 받았으면 1), works: 다 지은 시설과 그때 */
    this.sql.exec('CREATE TABLE IF NOT EXISTS bricks (w INTEGER NOT NULL, id TEXT NOT NULL, c INTEGER NOT NULL, g INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (w, id))'); this.sql.exec('CREATE TABLE IF NOT EXISTS works (w INTEGER PRIMARY KEY, t INTEGER NOT NULL)'); this.site = null;
    /* 3D 화면이 끊기거나 검게 나와서 저절로 다시 불러온 횟수. 누구인지는 적지 않습니다 */
    /* 식물원의 꽃밭(bloom.js). flowers: 몇 번째 꽃인지, 모인 물, 핀 때. drops: 누가 몇 번 물을 줬는지, 마지막으로 준 날, 핀 선물을 받았는지 */
    this.sql.exec('CREATE TABLE IF NOT EXISTS flowers (g INTEGER PRIMARY KEY, c INTEGER NOT NULL DEFAULT 0, t INTEGER NOT NULL DEFAULT 0)'); this.sql.exec('CREATE TABLE IF NOT EXISTS drops (g INTEGER NOT NULL, id TEXT NOT NULL, c INTEGER NOT NULL, d INTEGER NOT NULL, got INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (g, id))');
    /* fm: 귤 농장(farm.js). { tr: [[자리, 귤, 심은 때, 섞은 것]], b: { 귤: 따서 모은 수 }, d: [처음 만난 귤], n: { 섞은 것: { 귤: 그루 } }, s: { 섞은 것: 맞혀 본 확률 }, sp: 모종에 쓴 점수, g: [안 읽은 선물] }. crosses: 마을 사람 모두의 노트 */
    if (!this.sql.exec('PRAGMA table_info(players)').toArray().some(c => c.name === 'fm')) this.sql.exec("ALTER TABLE players ADD COLUMN fm TEXT NOT NULL DEFAULT '{}'"); this.sql.exec('CREATE TABLE IF NOT EXISTS crosses (x TEXT NOT NULL, k TEXT NOT NULL, c INTEGER NOT NULL, PRIMARY KEY (x, k)) WITHOUT ROWID');
    /* sf: 간직한 눈송이(flake.js). { n: 다음 번호, l: [[번호, 글자, 준 사람]], g: [안 읽은 선물을 준 사람] }. flakes: 눈송이 나무에 걸린 것 */
    if (!this.sql.exec('PRAGMA table_info(players)').toArray().some(c => c.name === 'sf')) this.sql.exec("ALTER TABLE players ADD COLUMN sf TEXT NOT NULL DEFAULT '{}'"); this.sql.exec('CREATE TABLE IF NOT EXISTS flakes (k INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL, c TEXT NOT NULL, t INTEGER NOT NULL)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS gfx (k TEXT PRIMARY KEY, c INTEGER NOT NULL)');
    /* 별빛 영화관. k 1: 지금 찍는 영화, 2: 마지막으로 끝까지 찍은 영화(포스터), 3: 대답을 기다리는 초대 */
    this.sql.exec('CREATE TABLE IF NOT EXISTS films (k INTEGER PRIMARY KEY, v TEXT NOT NULL)');
    this.moves = new Map(); this.gifts = new Map(); this.quills = new Map(); this.pens = new Map(); this.away = new Map(); this.hops = new Map(); this.crowd = new Map(); this.book = null; this.live = null;
    this.v = 1; for (let v = 2; v <= MAX_TOWNS; v++) if (env.VILLAGE.idFromName(`v${v}`).equals(ctx.id)) this.v = v;   // 나는 몇 번 마을인지
    /* 1번 마을에만: folk 2번 뒤의 마을에 사는 사람(여기에 없고 players에 있으면 1번에 삽니다), towns 새로 열린 마을, reports 신고 */
    if (this.v === 1) { this.sql.exec('CREATE TABLE IF NOT EXISTS rings (ep TEXT PRIMARY KEY, id TEXT NOT NULL, p TEXT NOT NULL, a TEXT NOT NULL, t INTEGER NOT NULL)'); this.sql.exec('CREATE TABLE IF NOT EXISTS conf (k TEXT PRIMARY KEY, v TEXT NOT NULL)'); this.sql.exec('CREATE TABLE IF NOT EXISTS folk (id TEXT PRIMARY KEY, v INTEGER NOT NULL)'); this.sql.exec('CREATE TABLE IF NOT EXISTS towns (v INTEGER PRIMARY KEY, t INTEGER NOT NULL)'); this.sql.exec('CREATE TABLE IF NOT EXISTS reports (k INTEGER PRIMARY KEY AUTOINCREMENT, v INTEGER NOT NULL, who TEXT NOT NULL, n TEXT NOT NULL, src TEXT NOT NULL, sn TEXT NOT NULL, why INTEGER NOT NULL, kind TEXT NOT NULL, msg TEXT NOT NULL, ok INTEGER NOT NULL, t INTEGER NOT NULL)'); this.sql.exec('CREATE INDEX IF NOT EXISTS reports_who ON reports (who)'); }
    /* 익명 투표(poll.js). voted: 투표를 마친 사람(무엇을 골랐는지는 적지 않음), ballots: 고른 것마다 표 수(누구인지는 적지 않음). 둘을 이을 수 있는 자료는 어디에도 없습니다.
     * conf의 cap: 투표로 정해진 하루 상한, voters: 투표를 시작할 때의 마지막 사람 번호(그 뒤에 만든 캐릭터는 투표할 수 없어서, 새 캐릭터를 만들어 여러 번 투표하지 못합니다) */
    if (this.v === 1) {
      this.sql.exec('CREATE TABLE IF NOT EXISTS voted (id TEXT PRIMARY KEY) WITHOUT ROWID'); this.sql.exec('CREATE TABLE IF NOT EXISTS ballots (o INTEGER PRIMARY KEY, c INTEGER NOT NULL)'); if (this.day(this.now()) === POLL.d) this.sql.exec("INSERT OR IGNORE INTO conf (k, v) VALUES ('voters', (SELECT COALESCE(MAX(rowid), 0) FROM players))"); this.top = +this.conf('cap') || 0;
    }
    /* 새로 온 사람을 받는 기준: 집, 지금 있는 사람, 이레 안에 온 사람이 이보다 적을 때. 마지막은 새 마을을 먼저 채우는 사람 수. TEST_로 시작하는 값은 시험할 때만 씁니다. */
    this.lim = String(env.TEST_ROOM || '150,70,500,60').split(',').map(Number); this.max = +env.TEST_FULL || 100;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  async fetch(req) {
    const [client, server] = Object.values(new WebSocketPair()), k = crypto.randomUUID().slice(0, 13); this.ctx.acceptWebSocket(server, [k]);
    if (this.ctx.getWebSockets().length > this.max) { server.send('{"t":"full"}'); server.close(4001, 'full'); return new Response(null, { status: 101, webSocket: client }); }
    server.serializeAttachment({ k }); return new Response(null, { status: 101, webSocket: client });
  }

  /* ---------- 여러 마을 ---------- */
  hub() { return this.v === 1 ? this : town(this.env, 1); }
  nb(v) { return v === this.v ? this : town(this.env, v); }
  whose(id) { return this.sql.exec('SELECT v FROM folk WHERE id = ?', id).toArray()[0]?.v || (this.sql.exec('SELECT 1 AS o FROM players WHERE id = ?', id).toArray().length ? 1 : 0); }
  count() { return this.sql.exec('SELECT MAX(v) AS v FROM towns').one().v || 1; }
  /* 이 사람이 v번 마을에 들어와도 되는지. 사는 마을이 있으면 거기로만 갑니다. */
  pass(id, v) { const w = this.whose(id); return w ? w === v : v <= this.count(); }
  /* 처음 캐릭터를 만들 때 사는 마을을 정합니다 */
  claim(id, v) { const w = this.whose(id); if (w) return w; if (v > 1) this.sql.exec('INSERT OR REPLACE INTO folk (id, v) VALUES (?, ?)', id, v); return v; }
  load() { const now = Date.now(); if (!this.live || now - this.live.t > 6e5) this.live = { t: now, n: this.sql.exec('SELECT COUNT(*) AS c FROM players WHERE t > ?', now - 6048e5).one().c }; return { on: this.ctx.getWebSockets().length, homes: this.look().homes.size, live: this.live.n }; }
  /* 마을마다 얼마나 붐비는지. 15초 동안 기억하고, 그사이 보낸 사람은 더해 둡니다. */
  async seen(v) { const c = this.crowd.get(v); if (c && Date.now() - c.t < 15000) return c; const l = { t: Date.now(), ...await this.nb(v).load() }; this.crowd.set(v, l); return l; }
  async room() {
    const [h, o, a, seed] = this.lim, n = this.count(), ok = c => c.homes < h && c.on < o && c.live < a, go = (v, c) => { c.on++; c.live++; return v; }, l = [];
    for (let v = 1; v <= n; v++) l.push([v, await this.seen(v)]); const [v, c] = l[n - 1]; if (n > 1 && ok(c) && c.live < seed) return go(v, c);   // 새로 열린 마을이 썰렁하지 않게 먼저 채웁니다
    for (const [v, c] of l) if (ok(c)) return go(v, c); if (n < MAX_TOWNS) { this.sql.exec('INSERT OR IGNORE INTO towns (v, t) VALUES (?, ?)', n + 1, Date.now()); return n + 1; }
    l.sort((x, y) => x[1].on - y[1].on); return go(...l[0]);
  }
  async join(id, want, move) {
    let v = this.whose(id); if (want > this.count()) want = 0;
    if (v) { if (!want || want === v) return { v, n: this.count(), old: 1 }; const why = await this.shift(id, v, want, !move); return why ? { v, n: this.count(), old: 1, want, why: move ? why : '' } : { v: want, n: this.count(), old: 1, moved: 1 }; }
    if (want) { const c = await this.seen(want); if (c.on < this.max - Math.min(10, this.max / 4) && c.homes < PLOTS - 10) { c.on++; v = want; } }
    v ||= await this.room(); return { v, n: this.count(), want: want === v ? 0 : want };
  }
  /* 다른 마을로 이사: 새 마을에 먼저 적고, 사는 마을을 바꾼 다음, 옛 기록을 지웁니다. bare면 점수도 집도 없는 사람만 옮깁니다. */
  async shift(id, from, to, bare) {
    const now = Date.now(); if (!bare && now - (this.hops.get(id) || 0) < (+this.env.TEST_HOP || 18e4)) return 'soon'; const c = await this.seen(to); if (c.on >= this.max) return 'full';
    const d = await this.nb(from).pack(id, bare); if (d.no) return 'stay'; if (d.r && !await this.nb(to).unpack(d)) { await this.nb(from).stay(id); return 'full'; }
    this.sql.exec('INSERT OR REPLACE INTO folk (id, v) VALUES (?, ?)', id, to); await this.nb(from).drop(id); this.hops.set(id, now); this.crowd.clear(); return '';
  }
  pack(id, bare) {
    const r = this.sql.exec('SELECT * FROM players WHERE id = ?', id).toArray()[0]; if (!r) return {}; if (bare && (r.pt || r.home)) return { no: 1 }; this.away.set(id, Date.now() + 20000);
    return { r, gifts: this.sql.exec('SELECT * FROM gifts WHERE dest = ? ORDER BY k', id).toArray(), notes: this.sql.exec('SELECT * FROM notes WHERE dest = ? ORDER BY k', id).toArray() };
  }
  stay(id) { this.away.delete(id); }
  unpack({ r, gifts, notes }) {
    const now = Date.now(), add = (T, o) => { const c = this.sql.exec(`PRAGMA table_info(${T})`).toArray().map(x => x.name).filter(x => x in o); this.sql.exec(`INSERT OR REPLACE INTO ${T} (${c.join(', ')}) VALUES (${c.map(() => '?').join(', ')})`, ...c.map(x => o[x])); }, h = r.home ? JSON.parse(r.home) : null;
    if (h) { const used = new Set(this.plots()), n = openIsles([...used]); let p = 1; while (p <= PLOTS && (used.has(p) || isFarmLot(p) || isleOf(p) > n)) p++; if (p > PLOTS) return false; h.plot = p; h.t = h.v = now; }
    let bs = this.sql.exec('SELECT COALESCE(MAX(k), 0) AS k FROM notes').one().k; for (const { k, ...g } of gifts) add('gifts', g); for (const { k, ...o } of notes) { add('notes', o); if (k <= r.bs) bs = this.sql.exec('SELECT MAX(k) AS k FROM notes').one().k; }
    add('players', { ...r, home: h ? JSON.stringify(h) : null, bs, t: now }); if (r.pt) this.all({ t: 'score', id: r.id, n: r.n, pt: r.pt, sv: r.sv, wk: r.wk, wp: r.wp, wz: r.wz }); if (h) this.all({ t: 'house', id: r.id, n: r.n, h }); return true;
  }
  drop(id) {
    this.sql.exec('DELETE FROM players WHERE id = ?', id); this.sql.exec('DELETE FROM asks WHERE src = ? OR dest = ?', id, id); this.sql.exec('DELETE FROM gifts WHERE dest = ?', id); this.sql.exec('DELETE FROM notes WHERE dest = ?', id);
    for (const w of this.ctx.getWebSockets()) if (this.at(w)?.id === id) { this.leave(w); this.go(w); } this.all({ t: 'gone', id }); this.away.delete(id);
  }
  go(ws) { this.send(ws, { t: 'go' }); try { ws.close(4005, 'go'); } catch {} }   // 여기 사는 사람이 아니니 /join부터 다시
  async list() { const l = []; for (let v = 1; v <= this.count(); v++) { const c = await this.seen(v); l.push({ v, on: c.on, homes: c.homes, ok: c.on < this.max && c.homes < PLOTS ? 1 : 0 }); } return l; }
  async status() { this.turn(this.now()); this.settle(this.now()); const pl = this.poll('', this.now()); const l = await this.list(); let notes = -1; try { this.notes('-'); notes = this.sql.exec('SELECT COUNT(*) AS c FROM notes').one().c; } catch {} const c = this.hall('').c; return { version: VERSION, cap: this.cap(), poll: { on: pl.on, n: pl.n, c: pl.c }, champ: c ? { w: c.w, pt: c.pt, cheers: c.k } : null, online: l.reduce((s, t) => s + t.on, 0), notes, towns: l.length, isle8: this.plots().filter(p => isleOf(p) === 8), isle3: this.plots().filter(p => isleOf(p) === 3), shooed: this.shooed || 0, reports: this.sql.exec('SELECT COUNT(DISTINCT who) AS c FROM reports').one().c, gfx: Object.fromEntries(this.sql.exec('SELECT * FROM gfx').toArray().map(q => [q.k, q.c])), today: this.tally(this.now()), all: this.sql.exec('SELECT COUNT(*) AS n, SUM(sv) AS sv, SUM(pt) AS pt FROM players WHERE sv > 0').one(), work: [this.work().w, this.work().c, this.need(this.work().w)], isles: this.plots().reduce((l, p) => { l[isleOf(p) - 1]++; return l; }, Array(START).fill(0)), built: this.sql.exec('SELECT b.w, SUM(b.c) AS c, COUNT(*) AS n, COUNT(p.id) AS m, SUM(p.n IS NULL OR TRIM(p.n) = ?) AS e, MIN(b.c) AS lo FROM bricks b LEFT JOIN players p ON p.id = b.id GROUP BY b.w ORDER BY b.w', '').toArray().map(r => [r.w, r.c, r.n, r.m, r.e, r.lo]), week: this.sql.exec('SELECT ? AS w, COUNT(*) AS n, MAX(wp) AS top, SUM(wp = pt) AS same FROM players WHERE wk = ? AND wp > 0', this.week, this.week).one() }; }   // built: 시설마다 [번호, 쌓인 벽돌, 보탠 사람 수, 이름이 있는 사람 수, 이름이 빈 사람 수, 가장 적게 보탠 벽돌], week: 이번 주에 점수를 얻은 사람 수(n), 가장 높은 점수, 이번 주 점수가 전체 점수와 같은 사람 수
  now() { return Date.now() + (+this.env.TEST_SHIFT || 0); }   // TEST_SHIFT(밀리초)는 시험할 때 날짜를 당겨 보려고만 씁니다
  /* 오늘 점수를 얻은 사람 수(n), 하루 상한에 닿은 사람 수(full), 가장 최근에 점수가 오른 때(몇 초 전). 누구인지는 담지 않습니다 */
  conf(k) { return this.sql.exec('SELECT v FROM conf WHERE k = ?', k).toArray()[0]?.v; }
  /* 하루 상한. 투표로 정해진 값이 있으면 그것, 없으면 rules.js의 값. TEST_DAY_MAX는 시험할 때만 */
  cap() { return +this.env.TEST_DAY_MAX || this.top || DAY_MAX; }
  /* 투표가 끝난 뒤 처음 오는 신호에서 표를 세어 하루 상한을 정하고, 지금 들어와 있는 모두에게 알립니다. 새 날의 점수를 더하기 전에 늘 먼저 부릅니다 */
  settle(now) { if (this.v !== 1 || this.top || this.day(now) <= POLL.d || !this.conf('voters')) return; this.top = chosen(this.ballots()); this.sql.exec("INSERT OR IGNORE INTO conf (k, v) VALUES ('cap', ?)", String(this.top)); for (const w of this.ctx.getWebSockets()) { const a = this.at(w); if (a?.id) this.send(w, this.poll(a.id, now)); } }
  ballots() { const c = POLL.opts.map(() => 0); this.sql.exec('SELECT o, c FROM ballots').toArray().forEach(r => { if (r.o in c) c[r.o] = r.c; }); return c; }
  /* on: 지금 투표 중, ok: 투표할 수 있는 사람, v: 이미 했음, n: 지금까지 투표한 사람 수, c: 표 수(끝난 뒤에만) */
  poll(id, now) {
    const q = { t: 'poll', cap: this.cap() }; if (this.v !== 1) return q; const d = this.day(now), on = d === POLL.d ? 1 : 0, r = id && this.sql.exec('SELECT rowid AS i FROM players WHERE id = ?', id).toArray()[0];
    return { ...q, on, ok: on && r && r.i <= +this.conf('voters') ? 1 : 0, v: id && this.sql.exec('SELECT 1 AS o FROM voted WHERE id = ?', id).toArray().length ? 1 : 0, n: this.sql.exec('SELECT COUNT(*) AS c FROM voted').one().c, c: d > POLL.d && this.top ? this.ballots() : null };
  }
  tally(now) { const d = this.day(now), q = this.sql.exec('SELECT COUNT(*) AS n, SUM(dp >= ?) AS full, MAX(dp) AS top, SUM(dp) AS sum FROM players WHERE dd = ? AND dp > 0', this.cap(), d).one(); return { n: q.n, full: q.full || 0, top: q.top || 0, sum: q.sum || 0, last: this.lastUp ? Math.round((now - this.lastUp) / 1000) : null }; }

  /* ---------- 관리자에게 알리기 ---------- 누가 들어오면 관리자가 켜 둔 기기로만 이름을 보냅니다 */
  async keys() { const get = () => this.sql.exec("SELECT v FROM conf WHERE k = 'push'").toArray()[0]; let q = get(); if (!q) { const k = await makeKeys(); this.sql.exec("INSERT OR IGNORE INTO conf (k, v) VALUES ('push', ?)", JSON.stringify(k)); q = get(); } return JSON.parse(q.v); }
  async ringKey() { return (await this.keys()).pub; }
  /* 기기 등록(다섯 대까지)과 시험 알림 */
  async ringOn(id, s, quiet) { const q = goodSub(s || {}, this.env.TEST_PUSH); if (!q) return { w: 'bad' }; this.sql.exec('INSERT OR REPLACE INTO rings (ep, id, p, a, t) VALUES (?, ?, ?, ?, ?)', q.ep, id, q.p, q.a, Date.now()); this.sql.exec('DELETE FROM rings WHERE ep NOT IN (SELECT ep FROM rings ORDER BY t DESC LIMIT 5)'); if (quiet) return { w: 'quiet' }; const [w, c] = await push(await this.keys(), q, { test: 1 }); if (w !== 'ok') this.ringOff(q.ep); return { w, c }; }
  ringOff(ep) { this.sql.exec('DELETE FROM rings WHERE ep = ?', String(ep)); }
  async ring(m) { const l = this.sql.exec('SELECT * FROM rings WHERE id <> ?', m.id).toArray(); if (!l.length) return; const k = await this.keys(); await Promise.all(l.map(async s => { if ((await push(k, s, { n: m.n, on: m.on, v: m.v }))[0] === 'gone') this.ringOff(s.ep); })); }
  /* 들어온 사람을 알릴지 정하기. 나간 지 30분이 지났을 때만 알리고, 연결이 끊겼다 저절로 이어진 것(again)은 세지 않습니다 */
  greet(id, n, again) {
    const now = Date.now(), q = this.sql.exec('SELECT t, o FROM came WHERE id = ?', id).toArray()[0]; this.sql.exec('INSERT OR REPLACE INTO came (id, t, o) VALUES (?, ?, 1)', id, now); if (q && (now - q.t < (+this.env.TEST_REST || REST) || (q.o && again))) return;
    const on = new Set(this.ctx.getWebSockets().map(w => this.at(w)).filter(a => a?.p).map(a => a.id)).size; this.ctx.waitUntil(Promise.resolve(this.hub().ring({ id, n, on, v: this.v })).catch(() => {}));
  }

  /* ---------- 신고 ---------- */
  /* 하루에 한 사람이 같은 사람을 한 번, 모두 10번까지. 문제를 풀어 본 사람 3명이 하루 안에 신고하면 참을 돌려줍니다. */
  file(o) {
    const now = Date.now(), day = now - 864e5; if (this.sql.exec('SELECT COUNT(*) AS c FROM reports WHERE src = ? AND who = ? AND t > ?', o.src, o.who, day).one().c || this.sql.exec('SELECT COUNT(*) AS c FROM reports WHERE src = ? AND t > ?', o.src, day).one().c >= 10) return false;
    this.sql.exec('INSERT INTO reports (v, who, n, src, sn, why, kind, msg, ok, t) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', o.v, o.who, o.n, o.src, o.sn, o.why, o.kind, o.msg, o.ok, now); this.sql.exec('DELETE FROM reports WHERE k <= (SELECT MAX(k) FROM reports) - 2000');
    return !!o.ok && this.sql.exec('SELECT COUNT(DISTINCT src) AS c FROM reports WHERE who = ? AND ok = 1 AND t > ?', o.who, day).one().c >= 3;
  }
  peek(id) { const r = this.row(id); return r && { n: r.n, mu: r.mu }; }
  async cases() {
    const l = this.sql.exec('SELECT who, MAX(v) AS v, MAX(n) AS n, COUNT(DISTINCT src) AS c, MAX(t) AS t FROM reports GROUP BY who ORDER BY c DESC, t DESC LIMIT 30').toArray(), out = [];
    for (const g of l) { const v = this.whose(g.who) || g.v; out.push({ ...g, v, ...await this.nb(v).peek(g.who), l: this.sql.exec('SELECT why, kind, msg, sn, t FROM reports WHERE who = ? ORDER BY k DESC LIMIT 5', g.who).toArray() }); } return out;
  }
  async judge(id, act) {
    const g = this.sql.exec('SELECT v FROM reports WHERE who = ?', id).toArray()[0]; if (!g) return this.cases(); const n = this.nb(this.whose(id) || g.v);
    if (act === 'mute') await n.hush(id, Date.now() + 6048e5); if (act === 'free') await n.hush(id, 0); if (act === 'name') await n.rename(id); if (act === 'ok') this.clear(id); return this.cases();
  }
  swap(from, to) { this.sql.exec('DELETE FROM folk WHERE id = ?', from); this.sql.exec('UPDATE reports SET who = ? WHERE who = ?', to, from); this.sql.exec('UPDATE reports SET src = ? WHERE src = ?', to, from); }
  clear(id) { this.sql.exec('DELETE FROM reports WHERE who = ?', id); }
  hush(id, mu) {
    this.sql.exec('UPDATE players SET mu = ? WHERE id = ?', mu, id); this.mine(id, (w, b) => { b.mu = mu; if (b.p?.say) { delete b.p.say; this.all({ t: 'p', k: b.k, by: id, d: { say: null } }, w); } this.keep(w, b); this.send(w, { t: 'mute', mu }); });
  }
  rename(id) {
    const r = this.row(id), n = nameOf(''); if (!r) return; if (r.home?.nm || Object.values(r.home?.pets || {}).some(p => p.n)) { delete r.home.nm; for (const k in r.home.pets) r.home.pets[k].n = ''; this.sql.exec('UPDATE players SET home = ? WHERE id = ?', JSON.stringify(r.home), id); if (r.n === n) this.all({ t: 'house', id, n, h: r.home }); } if (r.n === n) return; this.sql.exec('UPDATE players SET n = ?, bn = ? WHERE id = ?', n, r.n, id); this.mine(id, (w, b) => { if (b.p) { b.p.n = n; this.keep(w, b); this.all({ t: 'p', k: b.k, by: id, d: { n } }, w); } });
    if (r.pt) this.all({ t: 'score', id, n, pt: r.pt, sv: r.sv, wk: r.wk, wp: r.wp, wz: r.wz }); if (r.home) this.all({ t: 'house', id, n, h: r.home });
  }

  /* 순위와 집을 한 번 읽어 두고, 바뀐 소식(all)을 보낼 때마다 함께 고칩니다. 들어올 때마다 모두 다시 읽지 않으려고요. */
  /* 농장이 된 공터에 집이 있으면(농장이 생기기 바로 앞에 지은 집) 같은 섬의 빈 공터로 옮깁니다 */
  shoo() { const l = this.sql.exec('SELECT id, home FROM players WHERE home IS NOT NULL').toArray().map(r => [r.id, JSON.parse(r.home)]), used = new Set(l.map(([, h]) => h.plot)); for (const [id, h] of l) if (isFarmLot(h.plot)) { let p = (isleOf(h.plot) - 1) * 8 + 1; while (used.has(p) || isFarmLot(p)) p++; used.add(p); h.plot = p; h.v = Date.now(); this.shooed = (this.shooed || 0) + 1; this.sql.exec('UPDATE players SET home = ? WHERE id = ?', JSON.stringify(h), id); } }
  look() {
    if (!this.book) { this.shoo(); this.book = { rank: new Map(this.sql.exec('SELECT id, n, pt, sv, wk, wp, wz FROM players WHERE pt > 0').toArray().map(r => [r.id, r])), homes: new Map(this.sql.exec('SELECT id, n, home FROM players WHERE home IS NOT NULL').toArray().map(r => [r.id, { id: r.id, n: r.n, h: JSON.parse(r.home) }])) }; } return this.book;
  }
  jot(m) { const b = this.book; if (!b) return; if (m.t === 'score') b.rank.set(m.id, { id: m.id, n: m.n, pt: m.pt, sv: m.sv, wk: m.wk, wp: m.wp, wz: m.wz }); if (m.t === 'house') b.homes.set(m.id, { id: m.id, n: m.n, h: m.h }); if (m.t === 'gone') { b.rank.delete(m.id); b.homes.delete(m.id); } }

  /* 접속마다 기억하는 것: 접속 번호 k, 사람 id, 모습 p. 서버가 잠들었다 깨어나도 이어지도록 keep으로 접속에 붙여 둡니다. */
  key(ws) { return this.ctx.getTags(ws)[0]; }
  at(ws) { const k = this.key(ws); let a = this.mem.get(k); if (!a) { a = ws.deserializeAttachment(); if (a) this.mem.set(k, a); } return a; }
  keep(ws, a) { ws.serializeAttachment(a); }
  /* 움직임은 0.09초마다 한 묶음으로 보냅니다. 같은 곳에 있는 사람 모두에게 똑같은 글 하나면 되어서 사람이 많아도 가볍습니다. */
  move(k, d) { this.moved.set(k, { ...this.moved.get(k), ...d }); this.tick ||= setTimeout(() => this.flush(), 90); }
  flush() {
    this.tick = 0; const at = {}, in_ = {}; for (const w of this.ctx.getWebSockets()) { const a = this.at(w); if (!a?.p) continue; (in_[a.p.s] ||= []).push(w); const d = this.moved.get(a.k); if (d) { (at[a.p.s] ||= []).push([a.k, d]); this.keep(w, a); } }
    this.moved.clear(); for (const z in at) if (in_[z].length > 1) { const s = JSON.stringify({ t: 'mv', l: at[z] }); in_[z].forEach(w => this.send(w, s)); }
  }
  row(id) { const r = this.sql.exec('SELECT * FROM players WHERE id = ?', id).toArray()[0]; return r ? { ...r, a: JSON.parse(r.a), home: r.home ? JSON.parse(r.home) : null } : null; }
  send(ws, m) { try { ws.send(typeof m === 'string' ? m : JSON.stringify(m)); } catch {} }
  all(m, not) { this.jot(m); const s = JSON.stringify(m); for (const w of this.ctx.getWebSockets()) { if (w === not) continue; const a = this.at(w); if (a?.id) this.send(w, s); } }
  peers(not) { const l = []; for (const w of this.ctx.getWebSockets()) { if (w === not) continue; const a = this.at(w); if (a?.p) l.push({ k: a.k, by: a.id, d: a.p }); } return l; }
  box(id) { return this.sql.exec('SELECT k, src, n, item, msg FROM gifts WHERE dest = ? ORDER BY k', id).toArray(); }
  /* 방명록 한 쪽과 아직 안 읽은 글의 수 */
  notes(dest, before) {
    const l = this.sql.exec('SELECT o.k, o.src, COALESCE(p.n, o.n) AS n, COALESCE(p.a, o.a) AS a, o.msg, o.st, o.t FROM notes o LEFT JOIN players p ON p.id = o.src WHERE o.dest = ? AND o.k < ? ORDER BY o.k DESC LIMIT ?', dest, before || 1e15, NOTES + 1).toArray();
    return { l: l.slice(0, NOTES).map(r => ({ ...r, a: JSON.parse(r.a) })), more: l.length > NOTES, all: this.sql.exec('SELECT COUNT(*) AS c FROM notes WHERE dest = ?', dest).one().c };
  }
  unread(id) { return this.sql.exec('SELECT COUNT(*) AS c FROM notes WHERE dest = ? AND src != ? AND k > COALESCE((SELECT bs FROM players WHERE id = ?), 0)', id, id, id).one().c; }
  /* 한 사람이 창을 여러 개 열었어도 모두에게 */
  mine(id, f) { for (const w of this.ctx.getWebSockets()) { const b = this.at(w); if (b?.id === id) f(w, b); } }
  movedOf(id) { return this.sql.exec('SELECT t, w FROM moved WHERE id = ?', id).toArray()[0] || null; }
  plots(not) { return [...this.look().homes.values()].filter(o => o.id !== not).map(o => o.h.plot).filter(p => p > 0); }
  /* 하루에 오를 수 있는 만큼만 점수를 올리고, 실제로 오른 점수를 돌려줍니다 */
  /* 오늘의 섬에서는 가게와 수달 점수가 두 배 */
  twice(i, now) { return i === todayIsle(this.day(now)) ? 2 : 1; }
  /* over: 하루 상한과 상관없이 모두 줍니다(함께 짓기 축하 선물). 오늘 모은 점수(dp)에도 넣지 않습니다 */
  add(r, pts, now, over) { const d = this.day(now); if (r.dd !== d) { r.dd = d; r.dp = 0; } const p = over ? pts : Math.max(0, Math.min(pts, this.cap() - r.dp)); if (!over) r.dp += p; r.pt += p; if (p) { const w = weekOf(now); if (r.wk !== w) { r.wk = w; r.wp = 0; } r.wp += p; r.wz = now; } this.sql.exec('UPDATE players SET pt = ?, sv = ?, seq = ?, dd = ?, dp = ?, wt = ?, wk = ?, wp = ?, wz = ?, t = ? WHERE id = ?', r.pt, r.sv, r.seq, r.dd, r.dp, r.wt, r.wk, r.wp, r.wz, now, r.id); if (p) { this.lastUp = now; this.all({ t: 'score', id: r.id, n: r.n, pt: r.pt, sv: r.sv, wk: r.wk, wp: r.wp, wz: r.wz }); } return p; }
  /* 주가 바뀌면 지난주 1등을 정하고 트로피를 보냅니다. 점수를 더하기 전에 늘 먼저 부르므로, 지난주 점수가 새 주의 점수로 덮이기 전에 정해집니다.
   * 지난주 1등이 자리를 양보했으면 다음 사람이 1등입니다(다른 사람이 아무도 없을 때만 그대로) */
  turn(now) {
    const w = weekOf(now); if (this.week === w) return; const was = this.week; this.week = w; let v = Math.max(FIRST, w - 8, (this.sql.exec('SELECT MAX(w) AS w FROM champs').one().w || 0) + 1);
    for (; v < w; v++) {
      const y = this.sql.exec('SELECT id FROM champs WHERE w = ? AND y = 1', v - 1).toArray()[0]?.id || '', r = this.sql.exec('SELECT id, n, a, wp FROM players WHERE wk = ? AND wp > 0 ORDER BY id = ?, wp DESC, wz, id LIMIT 1', v, y).toArray()[0]; this.sql.exec('INSERT OR IGNORE INTO champs (w, id, n, a, pt) VALUES (?, ?, ?, ?, ?)', v, r?.id || '', r?.n || '', r?.a || '[]', r?.wp || 0);
      if (r) { this.sql.exec('INSERT INTO gifts (dest, src, n, item, msg, t) VALUES (?, ?, ?, ?, ?, ?)', r.id, '', '부엉 점장', CUP, `${weekName(v)} 1등 축하해요!`, now); this.mine(r.id, (x, b) => this.me(x, b, this.row(r.id))); }
    }
    if (was) this.news();
  }
  /* 지난주 1등과 축하한 사람 수. 이름과 모습은 일요일 밤 12시에 한 주가 끝날 때의 것으로 굳어서, 나중에 캐릭터를 바꿔도 동상은 그대로입니다(turn이 champs에 적은 것). won: 지금까지의 1등들(트로피에 새기는 글) */
  hall(id) {
    const w = weekOf(this.now()), r = this.sql.exec('SELECT w, id, n, a, pt, y FROM champs WHERE w = ? AND id <> ?', w - 1, '').toArray()[0];
    return { t: 'week', w, c: r ? { ...r, a: JSON.parse(r.a), k: this.sql.exec('SELECT COUNT(*) AS c FROM cheers WHERE w = ?', r.w).one().c, d: id && this.sql.exec('SELECT 1 AS o FROM cheers WHERE w = ? AND id = ?', r.w, id).toArray().length ? 1 : 0 } : null, won: this.sql.exec("SELECT w, id FROM champs WHERE id <> '' ORDER BY w DESC LIMIT 60").toArray().map(o => [o.w, o.id]) };
  }
  news() { for (const w of this.ctx.getWebSockets()) { const a = this.at(w); if (a?.id) this.send(w, this.hall(a.id)); } }
  /* 깜짝 2배: 카페 문제나 수달 퀴즈를 맞힌 사람에게 LUCK번에 한 번(번마다 새로 뽑음) 점수를 두 배로 주고, 그 사람에게만 알립니다. 오늘 받을 자리가 모자라면 다음으로 미룹니다. TEST_LUCK은 시험할 때만 */
  /* 지금 짓는 시설 { w: 번호, c: 쌓인 벽돌, d: [[다 지은 시설, 그때]] } */
  work() { if (!this.site) { const d = this.sql.exec('SELECT w, t FROM works ORDER BY w').toArray().map(r => [r.w, r.t]), w = d.length + 1; this.site = { w, c: this.sql.exec('SELECT COALESCE(SUM(c), 0) AS c FROM bricks WHERE w = ?', w).one().c, d }; } return this.site; }
  need(w) { return +this.env.TEST_BRICKS || WORK.goal[w - 1]; }
  lay(r, now) {
    const s = this.work(), w = s.w; if (w > WORK.goal.length) return; this.sql.exec('INSERT INTO bricks (w, id, c) VALUES (?, ?, 1) ON CONFLICT (w, id) DO UPDATE SET c = c + 1', w, r.id); s.c++; let made = 0;
    if (s.c >= this.need(w)) { made = w; this.sql.exec('INSERT OR IGNORE INTO works (w, t) VALUES (?, ?)', w, now); this.site = null; } const q = this.work(); this.all({ t: 'work', w: q.w, c: q.c, d: q.d, need: this.need(q.w), by: r.id, made });
  }
  /* 식물원의 꽃밭. 다 핀 꽃은 그날과 다음 날까지 가운데에 있다가 둘레로 옮겨 심고, 새 씨앗을 심습니다 */
  bloom(now) {
    let f = this.sql.exec('SELECT g, c, t FROM flowers ORDER BY g DESC LIMIT 1').toArray()[0]; const g = !f ? 1 : f.t && this.day(now) > this.day(f.t) + 1 ? f.g + 1 : 0;
    if (g) { this.sql.exec('INSERT INTO flowers (g) VALUES (?)', g); f = { g, c: 0, t: 0 }; } return { g: f.g, c: f.c, t: f.t, need: +this.env.TEST_BLOOM || bloomNeed(f.g) };
  }
  garden(id, now) {
    const f = this.bloom(now), l = this.sql.exec('SELECT p.n, d.c FROM drops d JOIN players p ON p.id = d.id WHERE d.g = ? ORDER BY d.c DESC, d.rowid LIMIT 40', f.g).toArray();
    return { t: 'garden', g: f.g, c: f.c, need: f.need, at: f.t, l: l.map(o => o.n), wet: this.sql.exec('SELECT 1 AS o FROM drops WHERE id = ? AND d = ?', id, this.day(now)).toArray().length ? 1 : 0, mine: this.sql.exec('SELECT c FROM drops WHERE g = ? AND id = ?', f.g, id).toArray()[0]?.c || 0 };
  }
  /* ---------- 귤 농장 ---------- */
  farmOf(r) { let o; try { o = JSON.parse(r.fm || '{}'); } catch { o = {}; } o.tr ||= []; o.b ||= {}; o.d ||= []; o.n ||= {}; o.s ||= {}; o.sp ||= 0; return o; }
  farmKeep(r, o) { r.fm = JSON.stringify(o); this.sql.exec('UPDATE players SET fm = ?, gv = ? WHERE id = ?', r.fm, r.gv, r.id); }
  /* 주인에게만 보내는 것. 맞히기를 한 섞기만 답(진짜 확률)을 함께 보냅니다 */
  farmMine(o) { return { h: o.h || 0, hl: o.hl || 0, b: o.b, d: o.d, n: o.n, sp: o.sp, s: Object.fromEntries(Object.entries(o.s).map(([x, v]) => [x, [v, KID[childOf(x)]]])) }; }
  farmNote() { const l = {}; this.sql.exec('SELECT x, k, c FROM crosses').toArray().forEach(q => { (l[q.x] ||= {})[q.k] = q.c; }); return l; }
  /* 그 밭에 와 있는 사람들에게 */
  inFarm(id, m, not) { for (const w of this.ctx.getWebSockets()) { const b = w !== not && this.at(w); if (b?.p?.s === 'g' + id) this.send(w, { t: 'farm', id, ...m }); } }
  farm(ws, a, m, now) {
    const r = this.row(a.id), w = String(m.w), say = x => this.send(ws, { t: 'farm', id: a.id, ...x }), no = (why, x) => say({ w: 'no', why, ...x }); if (!r || !a.p) return; const at = /^g[0-9a-f]{16}$/.test(a.p.s) ? a.p.s.slice(1) : '';
    /* 밭에 들어갔을 때 */
    if (w === 'see') { if (!at) return; const q = at === a.id ? r : this.row(at), o = q ? this.farmOf(q) : { tr: [], d: [] }; return this.send(ws, { t: 'farm', w: 'see', id: at, n: q?.n || '', tr: o.tr.map(l => l.slice(0, 3)), d: o.d, h: o.h || 0, no: o.sp ? 0 : 1, wt: at !== a.id && (this.daily(r, now).h || []).includes(at) ? 1 : 0, ...(at === a.id ? { me: this.farmMine(o) } : {}) }); }
    if (w === 'note') return say({ w: 'note', all: this.farmNote(), me: this.farmMine(this.farmOf(r)) });
    /* 놀러 갈 수 있는 밭: 한 번이라도 심어 본 사람. 지금 들어와 있는 사람부터 */
    if (w === 'list') { const on = new Set(this.peers().map(p => p.by)), wet = this.daily(r, now).h || [], l = this.sql.exec("SELECT id, n, a, fm, t FROM players WHERE fm <> '{}' AND id <> ? ORDER BY t DESC LIMIT 200", a.id).toArray().map(q => { const o = this.farmOf(q); return { id: q.id, n: q.n, a: JSON.parse(q.a), d: o.d.length, tr: o.tr.length, sp: o.sp, on: on.has(q.id) ? 1 : 0, wt: wet.includes(q.id) ? 1 : 0 }; }).filter(q => q.sp).map(({ sp, ...q }) => q); /* 귤을 선물만 받고 아직 심지 않은 사람의 빈 밭은 빼기 */ return say({ w: 'list', l: l.sort((x, y) => y.on - x.on || y.d - x.d).slice(0, 80) }); }
    const o = this.farmOf(r);
    /* 심기: 내 밭에서. 무엇이 열릴지는 여기서 정합니다. 값은 gv에 적어서 순위 점수는 줄지 않습니다 */
    if (w === 'plant') {
      const p = String(m.a), q = String(m.b), ok = k => STARTERS.includes(k) || (Object.hasOwn(CITRUS, k) && o.d.includes(k)); if (at !== a.id) return no('where'); if (!ok(p) || !ok(q)) return no('seed'); const used = new Set(o.tr.map(l => l[0])), free = Array.from({ length: FARM.slots }, (_, i) => i).filter(i => !used.has(i)), want = Math.min(int(m.n, 1, FARM.row), free.length); if (!want) return no('full');
      const each = FARM.seed * 2, cash = r.pt - spent(r.home) - r.gv, n = Math.min(want, Math.floor(cash / each)); if (n < 1) return no('poor'); const x = crossOf(p, q), l = free.slice(0, n).map((i, j) => [i, sprout(p, q, Math.random()), now + j * 110, x]); o.tr.push(...l); o.sp += each * n; r.gv += each * n; this.farmKeep(r, o);
      const g = l.map(v => v.slice(0, 3)); this.mine(a.id, (w2, b) => this.me(w2, b, r)); this.inFarm(a.id, { w: 'grow', l: g }, ws); return say({ w: 'grow', l: g, p: each * n, want, me: this.farmMine(o) });
    }
    /* 따기: i가 있으면 그 나무만. 다 자란 것만 딸 수 있습니다 */
    if (w === 'pick') {
      if (at !== a.id) return no('where'); const one = Number.isInteger(m.i), l = o.tr.filter(v => (!one || v[0] === m.i) && now - v[2] >= FARM.grow - 300); if (!l.length) return no(o.tr.length ? 'soon' : 'none'); const hit = new Set(l.map(v => v[0])), fresh = []; let sum = 0; o.tr = o.tr.filter(v => !hit.has(v[0]));
      for (const [, k, , x] of l) { const c = FARM.fruit + (o.hl > 0 ? o.h : 0); if (o.hl > 0 && !--o.hl) o.h = 0; sum += c; o.b[k] = (o.b[k] || 0) + c; (o.n[x] ||= {})[k] = (o.n[x][k] || 0) + 1; this.sql.exec('INSERT INTO crosses (x, k, c) VALUES (?, ?, 1) ON CONFLICT (x, k) DO UPDATE SET c = c + 1', x, k); if (!STARTERS.includes(k) && !o.d.includes(k)) { o.d.push(k); fresh.push(k); } }
      this.farmKeep(r, o); const p = fresh.length ? this.treat(r, FARM.first * fresh.length, now) : 0; if (p) this.mine(a.id, (w2, b) => this.me(w2, b, this.row(a.id))); this.inFarm(a.id, { w: 'got', l: [...hit], h: o.h || 0 }, ws); return say({ w: 'got', l: l.map(v => v.slice(0, 2)), c: sum, fresh, p, me: this.farmMine(o) });
    }
    /* 친구 밭에 물 주기: 밭마다 하루 한 번. 주인이 앞으로 따는 나무에 귤이 더 열립니다. 무엇이 열릴지는 바뀌지 않습니다 */
    if (w === 'water') {
      const t = at && at !== a.id && this.row(at), q = t && this.farmOf(t), d = this.daily(r, now); d.h ||= []; if (!q) return no('gone'); if (!q.sp) return no('bare'); if (d.h.includes(at)) return no('wet'); if (d.h.length >= FARM.day) return no('tired');
      q.h = Math.min(FARM.most, (q.hl > 0 ? q.h : 0) + 1); q.hl = FARM.wet; const on = this.here(at), g = { n: r.n, w: 1 }; if (!on) q.g = [...(q.g || []), g].slice(-20); this.farmKeep(t, q); d.h.push(at); const p = this.did(r, d, FARM.water, now); this.mine(a.id, (w2, b) => this.me(w2, b, r));
      if (on) this.mine(at, w2 => this.send(w2, { t: 'farm', id: at, w: 'gift', l: [g], me: this.farmMine(q) })); this.inFarm(at, { w: 'wet', h: q.h }, ws); return this.send(ws, { t: 'farm', id: at, w: 'wet', h: q.h, p, n: t.n, ok: 1 });
    }
    /* 확률 맞히기: 새 품종이 나오는 섞기마다 한 번. 내 노트나 마을 노트에 그만큼 모였을 때 */
    if (w === 'guess') {
      const x = String(m.x), c = childOf(x), v = num(m.v, 0, 100); if (!c || o.s[x] !== undefined) return no('done'); const own = Object.values(o.n[x] || {}).reduce((q, n) => q + n, 0), all = this.sql.exec('SELECT COALESCE(SUM(c), 0) AS c FROM crosses WHERE x = ?', x).one().c; if (Math.max(own, all) < FARM.ready) return no('few');
      o.s[x] = v; this.farmKeep(r, o); const g = FARM.guess.find(([d]) => Math.abs(v - KID[c]) <= d)?.[1] || 0, p = g ? this.treat(r, g, now) : 0; if (p) this.mine(a.id, (w2, b) => this.me(w2, b, this.row(a.id))); return say({ w: 'guess', x, v, real: KID[c], p, me: this.farmMine(o) });
    }
    /* 귤 팔기: l은 { 귤: 개수 }. 하나라도 모자라거나 묶음에 맞지 않으면 아무것도 팔지 않습니다. 점수는 지갑에만(gv), 순위 점수와 하루 상한과는 상관없음 */
    if (w === 'sell') {
      const l = Object.entries(m.l && typeof m.l === 'object' ? m.l : {}).slice(0, 40); let p = 0, c = 0; for (const [k, n] of l) { if (!isCitrus(k) || !Number.isInteger(n) || n < 1 || n % sellBy(k) || !((o.b[k] || 0) >= n)) return no('less'); p += n / sellBy(k) * FARM.sell[0]; c += n; } if (!p) return no('less');
      for (const [k, n] of l) { o.b[k] -= n; if (!o.b[k]) delete o.b[k]; } o.sl = (o.sl || 0) + p; r.gv -= p; this.farmKeep(r, o); this.mine(a.id, (w2, b) => this.me(w2, b, r)); return say({ w: 'sold', l: Object.fromEntries(l), c, p, me: this.farmMine(o) });
    }
    /* 귤 선물하기, 먹기. 도감은 직접 키운 귤로만 채워집니다 */
    if (w === 'give') {
      const to = String(m.to), k = String(m.k), n = int(m.n, 1, 999), t = to !== a.id && this.row(to); if (!t || !isCitrus(k)) return no('gone'); if (!((o.b[k] || 0) >= n)) return no('less'); const q = this.farmOf(t); o.b[k] -= n; if (!o.b[k]) delete o.b[k]; q.b[k] = (q.b[k] || 0) + n; const on = this.here(to), g = { n: r.n, k, c: n };
      if (!on) q.g = [...(q.g || []), g].slice(-20); this.farmKeep(r, o); this.farmKeep(t, q); if (on) this.mine(to, w2 => this.send(w2, { t: 'farm', id: to, w: 'gift', l: [g], me: this.farmMine(q) })); return say({ w: 'gave', n: t.n, k, c: n, me: this.farmMine(o) });
    }
    if (w === 'eat') { const k = String(m.k); if (!isCitrus(k) || !(o.b[k] > 0)) return no('less'); if (!--o.b[k]) delete o.b[k]; this.farmKeep(r, o); return say({ w: 'eat', k, me: this.farmMine(o) }); }
  }
  /* 눈송이 공방(flake.js). 시설이 막 완성된 날과 겹치면 하루 비우고 엽니다 */
  snowOf(r) { let o; try { o = JSON.parse(r.sf || '{}'); } catch { o = {}; } o.n ||= 1; o.l ||= []; return o; }
  snowKeep(r, o) { r.sf = JSON.stringify(o); this.sql.exec('UPDATE players SET sf = ? WHERE id = ?', r.sf, r.id); }
  snowTree() { return this.sql.exec('SELECT f.k, f.c, f.id, p.n FROM flakes f JOIN players p ON p.id = f.id ORDER BY f.k DESC LIMIT ?', FLAKE.tree).toArray().map(f => [f.k, f.c, f.n, f.id]); }
  snow(ws, a, m, now) {
    const r = this.row(a.id), say = x => this.send(ws, { t: 'flake', ...x }), no = why => say({ w: 'no', why, q: String(m.w) }); if (!r || !a.p) return; if (!+this.env.TEST_SNOW && !flakeOpen(now, this.sql.exec('SELECT w, t FROM works').toArray().map(o => [o.w, o.t]))) return no('shut');
    const o = this.snowOf(r), one = o.l.find(l => l[0] === m.i), pay = p => { if (p) this.mine(a.id, (w2, b) => this.me(w2, b, this.row(a.id))); return p; }, w = m.w;
    if (w === 'mine') return say({ w: 'mine', l: o.l }); if (w === 'tree') return say({ w: 'tree', l: this.snowTree() });
    if (w === 'keep') {
      const c = String(m.c); if (!goodFlake(c) || !c.includes('.')) return no('bad'); if (o.l.some(l => l[1] === c)) return no('same'); if (o.l.length >= FLAKE.keep) return no('full'); const d = this.daily(r, now), i = o.n++; o.l.push([i, c]); this.snowKeep(r, o); let p = 0; if (!d.sk) { d.sk = 1; p = this.did(r, d, FLAKE.day, now); } pay(p); return say({ w: 'keep', i, l: o.l, p });
    }
    if (w === 'drop') { if (!one) return no('gone'); o.l = o.l.filter(l => l !== one); this.snowKeep(r, o); return say({ w: 'mine', l: o.l }); }
    /* 나무에 걸기: 한 사람이 세 장까지. 넘으면 먼저 건 것부터 내려옵니다 */
    if (w === 'hang') {
      if (!one) return no('gone'); if (r.mu > now) return no('mute'); if (this.sql.exec('SELECT 1 AS o FROM flakes WHERE id = ? AND c = ?', a.id, one[1]).toArray().length) return no('hung'); this.sql.exec('INSERT INTO flakes (id, c, t) VALUES (?, ?, ?)', a.id, one[1], now);
      this.sql.exec('DELETE FROM flakes WHERE id = ? AND k NOT IN (SELECT k FROM flakes WHERE id = ? ORDER BY k DESC LIMIT ?)', a.id, a.id, FLAKE.mine); this.sql.exec('DELETE FROM flakes WHERE k NOT IN (SELECT k FROM flakes ORDER BY k DESC LIMIT 80)'); this.snowAll(); return say({ w: 'hung' });
    }
    if (w === 'down') { const f = this.sql.exec('SELECT id FROM flakes WHERE k = ?', int(m.k, 0, 1e12)).toArray()[0]; if (!f || (f.id !== a.id && !a.adm)) return no('gone'); this.sql.exec('DELETE FROM flakes WHERE k = ?', int(m.k, 0, 1e12)); this.snowAll(); return; }
    /* 선물하기: 똑같이 한 장 더 오려서 보냅니다. 내 것은 그대로 남습니다 */
    if (w === 'give') {
      const to = String(m.to), t = to !== a.id && this.row(to), d = this.daily(r, now); if (!one || !t) return no('gone'); if (r.mu > now) return no('mute'); if ((d.sg || 0) >= FLAKE.give) return no('tired'); const q = this.snowOf(t); if (q.l.some(l => l[1] === one[1])) return no('has'); if (q.l.length >= FLAKE.keep) return no('fullto');
      q.l.push([q.n++, one[1], r.n]); const on = this.here(to); if (!on) q.g = [...(q.g || []), r.n].slice(-10); this.snowKeep(t, q); d.sg = (d.sg || 0) + 1; this.did(r, d, 0, now); if (on) this.mine(to, w2 => this.send(w2, { t: 'flake', w: 'gift', g: [r.n], l: q.l })); return say({ w: 'gave', n: t.n });
    }
    if (w === 'quiz') { const d = this.daily(r, now); if (m.ok !== 1) return; if ((d.sq || 0) >= FLAKE.quiz) return say({ w: 'quiz', p: 0, n: d.sq }); d.sq = (d.sq || 0) + 1; const p = this.did(r, d, FLAKE.pt, now); pay(p); return say({ w: 'quiz', p, n: d.sq }); }
  }
  snowAll() { const s = { t: 'flake', w: 'tree', l: this.snowTree() }; for (const w of this.ctx.getWebSockets()) if (this.at(w)?.id) this.send(w, s); }
  /* 시설 하나를 함께 지은 사람들 */
  crew(w, id) { const l = this.sql.exec('SELECT b.id, b.c, p.n, p.a FROM bricks b JOIN players p ON p.id = b.id WHERE b.w = ? ORDER BY b.c DESC, b.rowid LIMIT 100', w).toArray(), m = this.sql.exec('SELECT c, g FROM bricks WHERE w = ? AND id = ?', w, id).toArray()[0]; return { t: 'crew', w, l: l.map(r => ({ id: r.id, n: r.n, a: JSON.parse(r.a), c: r.c })), n: this.sql.exec('SELECT COUNT(*) AS c FROM bricks b JOIN players p ON p.id = b.id WHERE b.w = ?', w).one().c, c: m?.c || 0, g: m?.g || 0 }; }
  quiz(ws, r, pts, now, on) {
    this.lay(r, now);
    const ate = this.taste(r, pts, now, on); pts = ate.pts; const left = this.left(r, now); let lk = r.lk > 0 ? r.lk : +this.env.TEST_LUCK || LUCK[0] + Math.floor(Math.random() * (LUCK[1] - LUCK[0] + 1)); const hit = lk === 1 && left >= pts * 2; if (lk > 1) lk--; else if (hit) lk = 0;
    r.lk = lk; this.sql.exec('UPDATE players SET lk = ? WHERE id = ?', lk, r.id); const p = this.add(r, hit ? pts * 2 : pts, now); return { p, tell: () => { ate.tell(ws, p); if (hit) this.send(ws, { t: 'lucky', p, x: p - pts }); } };
  }
  /* 잔치 점수. 하루 상한에 걸려 다 못 오르면 모자라는 만큼 지갑에만 넣어 줍니다. 그래서 누구나 똑같이 받습니다 */
  treat(r, pts, now) { const p = this.add(r, pts, now); if (p < pts) { r.gv -= pts - p; this.sql.exec('UPDATE players SET gv = ? WHERE id = ?', r.gv, r.id); } return pts; }
  wishes(id) { const l = this.sql.exec('SELECT w.k, w.id, COALESCE(p.n, w.n) AS n, COALESCE(p.a, w.a) AS a, w.msg, w.st, w.sh, w.t FROM wishes w LEFT JOIN players p ON p.id = w.id ORDER BY w.id = ? DESC, w.t DESC LIMIT 150', id).toArray(); return { l: l.map(r => ({ ...r, a: JSON.parse(r.a) })), all: this.sql.exec('SELECT COUNT(*) AS c FROM wishes').one().c }; }
  left(r, now) { return this.cap() - (r.dd === this.day(now) ? r.dp : 0); }
  /* 먹은 빵의 혜택을 더한 점수. 오늘 더 오를 자리가 없으면 혜택을 쓰지 않고 아껴 둡니다 */
  taste(r, pts, now, on) {
    const l = JSON.parse(r.br), id = ['q', 'p'].find(s => l[s] && BREAD[l[s].b]?.on.includes(on)); if (!id || this.left(r, now) <= pts) return { pts, tell: () => {} }; const { b } = l[id], n = l[id].n - 1, more = boost(b, pts); if (n > 0) l[id].n = n; else delete l[id];
    r.br = JSON.stringify(l); this.sql.exec('UPDATE players SET br = ? WHERE id = ?', r.br, r.id); return { pts: more, tell: (ws, p) => this.send(ws, { t: 'ate', b, n, on, p, v: more, was: pts }) };
  }
  /* 오늘 한 것: 시설에서 논 횟수, 놀러 간 집, 방명록을 쓴 집. 날이 바뀌면 비어 있습니다 */
  daily(r, now) { const o = JSON.parse(r?.dy || '{}'), d = this.day(now); return o.d === d ? o : { d, f: {}, c: [], g: [] }; }
  did(r, o, pts, now) { r.dy = JSON.stringify(o); this.sql.exec('UPDATE players SET dy = ? WHERE id = ?', r.dy, r.id); return this.add(r, pts, now); }
  /* 친구가 낸 문제: 푸는 차례가 되어야 문제를 보내고, 답은 보내지 않습니다. ended: 끝난 문제를 지우고 낸 사람에게 알립니다 */
  asked(o) { return { t: 'dare', k: o.k, id: o.src, n: o.n, st: o.st, u: o.u, left: DARE.tries - o.c, ...(o.st === 3 ? { q: o.q } : {}) }; }
  told(o, how, x) { const n = this.sql.exec('SELECT n FROM players WHERE id = ?', o.dest).toArray()[0]?.n || ''; this.mine(o.src, w => this.send(w, { t: 'dared', how, k: o.k, id: o.dest, n, u: o.u, ...x })); }
  ended(o, how, x) { this.sql.exec('DELETE FROM asks WHERE k = ?', o.k); this.told(o, how, x); }
  here(id) { let on = false; this.mine(id, (w, b) => { if (b.p) on = true; }); return on; }
  dare(ws, a, m, now) {
    const w = String(m.w), r = this.row(a.id), no = (why, n) => this.send(ws, { t: 'nodare', w, k: m.k, why, n }); if (!r || !a.p) return; this.sql.exec('DELETE FROM asks WHERE u < ?', now - 5000);
    const read = () => { const q = text(m.q, DARE.q), s = text(m.a, DARE.a); if (r.mu > now) return no('mute'); if (!q || !s) return no('empty'); if (/\*\*|\(번호 가림\)/.test(q + s)) return no('bad'); return [q, s]; }, note = l => { a.said = [...(a.said || []), `문제: ${l[0]} 답: ${l[1]}`].slice(-3); this.keep(ws, a); };   // 신고가 들어오면 볼 수 있게 적어 둡니다
    if (w === 'ask') {
      const to = String(m.to), t = this.row(to); if (to === a.id) return; if (r.mu > now) return no('mute'); const l = m.q === undefined ? ['', ''] : read(); if (!l) return;
      if (!t || !this.here(to)) return no('off', t?.n); if (this.sql.exec('SELECT COUNT(*) AS c FROM asks WHERE src = ? AND (dest = ? OR (st < 2 AND ?))', a.id, to, l[0] ? 0 : 1).one().c) return no('wait', t.n); if (this.sql.exec('SELECT COUNT(*) AS c FROM asks WHERE dest = ?', to).one().c >= 3) return no('busy', t.n);
      const p = this.quills.get(a.id) || { n: 4, t: now }; p.n = Math.min(4, p.n + (now - p.t) / 12000); p.t = now; this.quills.set(a.id, p); if (p.n < 1) return no('soon'); p.n--; if (l[0]) note(l);
      this.sql.exec('INSERT INTO asks (src, n, dest, q, a, st, u) VALUES (?, ?, ?, ?, ?, ?, ?)', a.id, r.n, to, ...l, l[0] ? 2 : 0, now + DARE.wait); const o = this.sql.exec('SELECT * FROM asks WHERE k = last_insert_rowid()').one();
      this.mine(to, w2 => this.send(w2, this.asked(o))); this.told(o, 'sent', { st: o.st }); return;
    }
    /* 낸 사람: 수락받은 문제 보내기, 그만두기 */
    if (w === 'send' || w === 'drop') {
      const o = this.sql.exec('SELECT * FROM asks WHERE k = ? AND src = ?', int(m.k, 0, 1e12), a.id).toArray()[0]; if (!o || o.st > 1) { if (w === 'send') no('gone'); return; }
      if (w === 'drop') { this.sql.exec('DELETE FROM asks WHERE k = ?', o.k); this.mine(o.dest, w2 => this.send(w2, { t: 'dropped', k: o.k, n: r.n })); return; } if (o.st !== 1) return;
      const l = read(); if (!l) return; if (!this.here(o.dest)) { this.sql.exec('DELETE FROM asks WHERE k = ?', o.k); return no('off', this.row(o.dest)?.n); } note(l); Object.assign(o, { q: l[0], a: l[1], st: 3, u: now + DARE.solve }); this.sql.exec('UPDATE asks SET q = ?, a = ?, st = 3, u = ? WHERE k = ?', o.q, o.a, o.u, o.k);
      this.mine(o.dest, w2 => this.send(w2, this.asked(o))); this.told(o, 'go'); return;
    }
    /* 푸는 사람 */
    const o = this.sql.exec('SELECT * FROM asks WHERE k = ? AND dest = ?', int(m.k, 0, 1e12), a.id).toArray()[0]; if (!o) { if (w !== 'no' && w !== 'stop') no('gone'); return; }
    if (w === 'yes') { if (o.st === 1 || o.st === 3) return this.send(ws, this.asked(o)); o.st++; o.u = now + (o.st === 1 ? DARE.make : DARE.solve); this.sql.exec('UPDATE asks SET st = ?, u = ? WHERE k = ?', o.st, o.u, o.k); this.mine(a.id, w2 => this.send(w2, this.asked(o))); this.told(o, o.st === 1 ? 'yes' : 'go'); return; }
    if (w === 'no') return this.ended(o, 'no', { why: ['off', 'late'].includes(m.why) ? m.why : '' }); if (w === 'stop') return this.ended(o, 'stop'); if (w !== 'try' || o.st !== 3) return;
    if (!same(m.a, o.a)) { const c = o.c + 1, end = c >= DARE.tries; if (end) this.ended(o, 'wrong'); else this.sql.exec('UPDATE asks SET c = ? WHERE k = ?', c, o.k); this.send(ws, { t: 'tried', k: o.k, ok: 0, left: DARE.tries - c, ...(end ? { a: o.a } : {}) }); return; }
    /* 맞혔을 때: 푼 사람과 낸 사람 모두. 하루 횟수는 따로 셉니다 */
    const give = (q, key) => { const d = this.daily(q, now), n = d[key] || 0; if (n >= DARE.day) return [0, n]; d[key] = n + 1; const p = this.did(q, d, DARE.pt, now); this.mine(q.id, (w2, b) => this.me(w2, b, q)); return [p, n + 1]; };
    r.sv += 1; const [p, n] = give(r, 'qs'), s = this.row(o.src), [p2, n2] = s ? give(s, 'qa') : [0, 0]; if (!p) this.sql.exec('UPDATE players SET sv = ? WHERE id = ?', r.sv, r.id);
    this.send(ws, { t: 'tried', k: o.k, ok: 1, a: o.a, p, n, b: p2 }); this.ended(o, 'right', { p: p2, c: n2 });
  }
  /* ---------- 별빛 영화관 ---------- 한 번에 한 편만 찍습니다. { f: 몇 번 영화, o: 옷 바꾸기, a: 주인공 id들, at: 시작, end: 끝 } */
  reel(k) { const r = this.sql.exec('SELECT v FROM films WHERE k = ?', k).toArray()[0]; return r ? JSON.parse(r.v) : null; }
  reelPut(k, v) { if (v) this.sql.exec('INSERT OR REPLACE INTO films (k, v) VALUES (?, ?)', k, JSON.stringify(v)); else this.sql.exec('DELETE FROM films WHERE k = ?', k); }
  reelOf(s) { if (!s) return null; const l = s.a.map(id => this.row(id)).filter(Boolean).map(r => ({ id: r.id, n: r.n, a: r.a })); return l.length ? { f: s.f, o: s.o, at: s.at, end: s.end, l } : null; }
  reels() { return { now: this.reelOf(this.reel(1)), last: this.reelOf(this.reel(2)) }; }
  reelAll() { this.all({ t: 'film', w: 'now', ...this.reels() }); }
  /* 주인공이 도중에 나가면 남은 사람끼리 이어 가고, 아무도 없으면 그만둡니다 */
  reelOut(id, now) { const s = this.reel(1); if (!s || s.end <= now || !s.a.includes(id)) return; s.a = s.a.filter(x => x !== id); this.reelPut(1, s.a.length ? s : null); this.reelAll(); }
  film(ws, a, m, now) {
    const w = String(m.w), r = this.row(a.id), no = (why, x) => this.send(ws, { t: 'film', w: 'no', why, ...x }); if (!r || !a.p) return; if (w === 'stop') return this.reelOut(a.id, now);
    const calls = (this.reel(3) || []).filter(c => c.u > now), save = l => this.reelPut(3, l.length ? l : null), cur = this.reel(1), busy = cur && cur.end > now, f = int(m.f, 0, FILM.n - 1), o = m.o === 1 ? 1 : 0;
    const start = (ids, f, o, lead) => { if (cur && cur.end <= now) this.reelPut(2, cur); this.reelPut(1, { f, o, a: ids, at: now + lead, end: now + lead + FILM.len }); this.reelAll(); };
    /* 방금 찍은 사람이 바로 또 찍으려고 할 때, 옆에 다른 사람이 있으면 잠깐 기회를 줍니다 */
    const turn = () => cur && !busy && cur.a.includes(a.id) && now - cur.end < FILM.rest && this.peers().some(p => p.d.s === 'a2' && !cur.a.includes(p.by)) ? Math.ceil((FILM.rest - now + cur.end) / 1000) : 0;
    if (w === 'go' || w === 'ask') {
      if (a.p.s !== 'a2') return no('where'); if (busy) return no('busy'); if (turn()) return no('turn', { s: turn() });
      if (w === 'go') { save(calls.filter(c => c.src !== a.id)); return start([a.id], f, o, FILM.ready); }
      const to = String(m.to), t = this.row(to); if (to === a.id) return; if (!t || !this.here(to)) return no('off', { n: t?.n || '' }); if (calls.some(c => c.src === a.id)) return no('wait'); if (calls.some(c => c.dest === to)) return no('asked', { n: t.n }); this.shy ||= new Map(); const key = `${a.id}>${to}`; if ((this.shy.get(key) || 0) > now) return no('shy', { n: t.n });
      const c = { k: (calls.reduce((q, x) => Math.max(q, x.k), 0) || now), src: a.id, dest: to, f, o, u: now + FILM.wait }; if (calls.length) c.k++; save([...calls, c]); this.mine(to, w2 => this.send(w2, { t: 'film', w: 'in', k: c.k, id: a.id, n: r.n, f, u: c.u })); this.mine(a.id, w2 => this.send(w2, { t: 'film', w: 'sent', k: c.k, id: to, n: t.n, f, u: c.u })); return;
    }
    const c = calls.find(c => c.k === m.k && (w === 'drop' ? c.src : c.dest) === a.id); if (!c) { if (w === 'yes') no('gone'); return; } save(calls.filter(x => x !== c));
    if (w === 'drop') { this.mine(c.dest, w2 => this.send(w2, { t: 'film', w: 'gone', k: c.k, n: r.n })); return; } const back = x => this.mine(c.src, w2 => this.send(w2, { t: 'film', w: 'back', k: c.k, f: c.f, o: c.o, n: r.n, ...x }));
    if (w === 'no') { (this.shy ||= new Map()).set(`${c.src}>${a.id}`, now + FILM.shy); back({ why: ['off', 'late'].includes(m.why) ? m.why : 'no' }); return; }
    if (w === 'yes') { if (busy) { no('busy'); back({ why: 'busy' }); return; } if (!this.peers().some(p => p.by === c.src && p.d.s === 'a2')) return no('gone'); this.mine(a.id, w2 => this.send(w2, { t: 'film', w: 'come' })); return start([c.src, a.id], c.f, c.o, FILM.meet); }
  }
  crumbs(r, now) { const l = JSON.parse(r?.br || '{}'); return { got: l.d === this.day(now) ? l.got : [], q: l.q || null, p: l.p || null }; }
  /* 마지막으로 바깥에 있던 섬. 카페 안은 하나라서, 어느 섬의 문으로 들어왔는지 알아 둡니다 */
  trail(a) { const s = a.p.s; if (s === 'v') a.il = 1; else if (/^[vfbkm]\d/.test(s)) a.il = +s.slice(1); else if (/^[hut]\d/.test(s)) a.il = isleOf(+s.slice(1)); }
  find(key) { return this.sql.exec('SELECT * FROM finds WHERE key = ?', key).toArray()[0]; }
  put(f) { this.sql.exec('INSERT OR REPLACE INTO finds (key, k, src, n, u, ok, miss) VALUES (?, ?, ?, ?, ?, ?, ?)', f.key, f.k, f.src, f.n, f.u, f.ok, f.miss); this.all({ t: 'find', f: this.open(f) }); }
  open(f) { return { key: f.key, k: f.k, by: f.src, n: f.n, u: f.u, ok: f.ok, m: f.miss ? f.miss.split(',').length : 0 }; }
  day(now) { return dayOf(now, +this.env.TEST_DAY_MS || 864e5); }   // TEST_DAY_MS도 시험할 때만
  /* TEST_MONTH는 내 컴퓨터에서 시험할 때만 씁니다 */
  month(now) { return +this.env.TEST_MONTH || monthOf(now); }
  /* 28번 판(2026년 12월 24일 밤)의 잘못으로 캐릭터가 기본 모습으로 저장된 사람: 예전에 남긴 방명록에 모습이 있으면 그 모습으로 되돌립니다 */
  mend(r) {
    if (!r || r.t < Date.UTC(2026, 11, 24, 12, 10) || r.t > Date.UTC(2026, 11, 24, 13, 30) || !Array.isArray(r.a) || r.a.some(Boolean)) return r;
    const q = this.sql.exec("SELECT a FROM notes WHERE src = ? AND a <> '[0,0,0,0,0]' ORDER BY k DESC LIMIT 1", r.id).toArray()[0]; if (!q) return r; try { const l = lookOf(JSON.parse(q.a)); if (l.some(Boolean)) { this.sql.exec('UPDATE players SET a = ? WHERE id = ?', JSON.stringify(l), r.id); r.a = l; } } catch {} return r;
  }
  me(ws, a, r) { this.send(ws, { t: 'me', now: this.now(), gv: r?.gv || 0, box: this.box(a.id), un: this.unread(a.id), ad: r?.ad || 0, an: r?.an || 0, dp: r && r.dd === this.day(this.now()) ? r.dp : 0, wt: r ? JSON.parse(r.wt) : [], cw: closet(r?.cw), fs: r ? this.farmOf(r).sp : 0, fi: r ? this.farmOf(r).sl || 0 : 0, fh: r ? JSON.parse(r.fh || '{}') : {}, br: this.crumbs(r, this.now()), dy: this.daily(r, this.now()), ny: r ? JSON.parse(r.ny) : {}, mvd: this.movedOf(a.id), ck: this.sql.exec('SELECT k, n, i FROM cakes WHERE dest = ? ORDER BY k LIMIT 10', a.id).toArray(), vi: r?.vi || 0, ver: VERSION, id: a.id, k: a.k, adm: !!a.adm, v: this.v, mu: r?.mu || 0, pt: r?.pt || 0, sv: r?.sv || 0, seq: r?.seq || 0, n: r?.n || '', a: r?.a || null, home: r?.home || null }); }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 14000) return;   // 초호화 저택은 소품을 200개까지 놓아서 집 자료가 깁니다
    /* 한 사람이 보낼 수 있는 양: 1초에 25개, 몰아서 60개까지 */
    const now = this.now(), id = this.key(ws), q = this.rate.get(id) || { n: 60, t: now }; q.n = Math.min(60, q.n + (now - q.t) * .025); q.t = now; this.rate.set(id, q); if (q.n < 1) return; q.n--; this.turn(now); this.settle(now);
    let m; try { m = JSON.parse(raw); } catch { return; } const a = this.at(ws); if (!m || !a) return;
    if (m.t === 'hi') {
      const code = tidy(m.code); if (!code) return; const id = await idOf(code); if (!await this.hub().pass(id, this.v)) return this.go(ws);
      a.id = id; a.p = null; a.w = String(m.w || '').slice(0, 16); const r = this.row(id); a.mu = r?.mu || 0;
      /* 같은 화면에서 다시 이어졌으면, 소리 없이 끊긴 앞의 접속은 정리합니다 */
      if (a.w) for (const w of this.ctx.getWebSockets()) { const b = w !== ws && this.at(w); if (b && b.id === a.id && b.w === a.w) { this.leave(w); try { w.close(4000, 'again'); } catch {} } }
      this.keep(ws, a);
      this.send(ws, { t: 'all', rank: [...this.look().rank.values()].sort((x, y) => y.pt - x.pt || y.sv - x.sv).slice(0, 300), week: this.hall(id), homes: [...this.look().homes.values()], finds: this.sql.exec('SELECT * FROM finds').toArray().map(f => this.open(f)), wish: this.sql.exec('SELECT COUNT(*) AS c FROM wishes').one().c, work: { ...this.work(), need: this.need(this.work().w) }, film: this.reels(), lid: this.lid || { o: 0, at: 0 }, peers: this.peers(ws) });
      if (this.v !== 1) try { this.top = await this.hub().cap(); } catch {} this.send(ws, this.poll(id, now));
      this.me(ws, a, this.mend(r)); { const r = this.row(id), o = r && this.farmOf(r); if (o?.g?.length) { this.send(ws, { t: 'farm', id, w: 'gift', l: o.g, me: this.farmMine(o) }); delete o.g; this.farmKeep(r, o); } } { const r = this.row(id), o = r && this.snowOf(r); if (o?.g?.length) { this.send(ws, { t: 'flake', w: 'gift', g: o.g, l: o.l }); delete o.g; this.snowKeep(r, o); } } this.sql.exec('SELECT * FROM asks WHERE dest = ? AND u > ?', id, now).toArray().forEach(o => this.send(ws, this.asked(o))); this.sql.exec('SELECT * FROM asks WHERE src = ? AND st = 1 AND u > ?', id, now).toArray().forEach(o => this.told(o, 'yes')); return;
    }
    if (!a.id || (this.away.get(a.id) || 0) > now) return;   // 다른 마을로 이사하는 동안에는 받지 않습니다
    /* 투표하기. 한 사람에 한 번이고 바꿀 수 없습니다. 고른 것과 사람을 함께 적지 않으므로 나중에도 누가 무엇을 골랐는지 알 수 없습니다 */
    if (m.t === 'poll') { const q = this.poll(a.id, now); let did = 0; if (q.ok && !q.v && Number.isInteger(m.o) && m.o in POLL.opts) { this.sql.exec('INSERT INTO voted (id) VALUES (?)', a.id); this.sql.exec('INSERT INTO ballots (o, c) VALUES (?, 1) ON CONFLICT(o) DO UPDATE SET c = c + 1', m.o); did = 1; } this.mine(a.id, w => this.send(w, { ...this.poll(a.id, now), did })); return; }
    if (m.t === 'gfx') { if (m.w === 'lost' || m.w === 'dark') this.sql.exec('INSERT INTO gfx (k, c) VALUES (?, 1) ON CONFLICT(k) DO UPDATE SET c = c + 1', m.w + int(m.lv, 0, 2)); return; }
    /* 쉬는 사람의 말은 전하지 않고, 신고에 붙이려고 마지막으로 한 말 셋을 기억합니다 */
    const s = m.t === 'p' ? m.d?.say : m.t === 'enter' ? m.p?.say : null; if (s) { if (a.mu > now) { if (m.t === 'p') delete m.d.say; else delete m.p.say; } else if (s.t) a.said = [...(a.said || []), text(s.t, 40)].slice(-3); }
    if (m.t === 'enter') {
      /* 같은 캐릭터는 한 번만 보입니다. 마지막에 들어온 화면만 남기고 먼저 있던 화면은 내보냅니다.
       * 아무도 안 보는 화면(hid)이 저절로 다시 이어진 것이면, 지금 놀고 있는 화면을 밀어내지 않고 이쪽이 쉽니다. */
      const twins = this.ctx.getWebSockets().filter(w => { const b = w !== ws && this.at(w); return b && b.id === a.id && b.p; }); if (twins.length && m.hid === 1) return this.twin(ws, now);
      let n = nameOf(m.n); const old = this.row(a.id), l = worn(lookOf(m.a), old?.cw); if (old?.bn && n === old.bn) n = nameOf(''); if (!old && await this.hub().claim(a.id, this.v) !== this.v) return this.go(ws); this.sql.exec('INSERT INTO players (id, n, a, t) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET n = excluded.n, a = excluded.a, t = excluded.t', a.id, n, JSON.stringify(l), now);
      twins.forEach(w => this.twin(w, now)); const anew = !a.p; a.p = { n, a: l }; this.patch(a.p, m.p); a.p.s ||= 'v'; this.trail(a); this.keep(ws, a); if (anew) this.greet(a.id, n, m.again === 1); this.all({ t: 'p', k: a.k, by: a.id, d: a.p }, ws);
      if (Number.isInteger(m.e)) this.send(ws, { t: 'saved', e: m.e });   // 이 기기에서 바꾼 이름과 모습을 잘 적었다는 답
      if (old && old.n !== n) { if (old.pt) this.all({ t: 'score', id: a.id, n, pt: old.pt, sv: old.sv, wk: old.wk, wp: old.wp, wz: old.wz }); if (old.home) this.all({ t: 'house', id: a.id, n, h: old.home }); } return;
    }
    if (m.t === 'p' && a.p) {
      const was = a.p.s, d = this.patch(a.p, m.d); if (!d) return; if (a.p.s !== was) { this.trail(a); if (was === 'a2') this.reelOut(a.id, this.now()); } if (Object.keys(d).every(k => MOVE.has(k))) return this.move(a.k, d);
      const all = { ...this.moved.get(a.k), ...d }; this.moved.delete(a.k); this.keep(ws, a); this.all({ t: 'p', k: a.k, by: a.id, d: all }, ws); if (a.p.s !== was) this.send(ws, { t: 'peers', peers: this.peers(ws) }); return;
    }
    if (m.t === 'earn') {
      const r = this.row(a.id), seq = int(m.seq, 0, 1e9), quiz = Object.hasOwn(POINTS, m.g); let lucky = null, pts = quiz ? POINTS[m.g] : m.g === 'stall' || m.g === 'water' ? EXTRA[m.g] : 0; if (!r) return; if (m.g === 'stall' && a.p?.s === `v${m.i}`) pts *= this.twice(m.i, now);
      /* 같은 기록은 한 번만 받습니다. 너무 빠르면(4초에 하나, 몰아서 15개까지) 받지 않고, 게임이 잠시 뒤 다시 보냅니다. */
      const w = this.pace.get(a.id) || { n: 15, t: now }; w.n = Math.min(15, w.n + (now - w.t) / 4000); w.t = now; this.pace.set(a.id, w);
      if (pts && seq > r.seq && (w.n >= 1 || m.g === 'water')) {
        if (m.g === 'water') { const i = int(m.i, 0, POTS - 1), l = JSON.parse(r.wt); if (now - (l[i] || 0) < THIRST) pts = 0; else { for (let j = 0; j < POTS; j++) l[j] = l[j] || 0; l[i] = now; r.wt = JSON.stringify(l); } } else w.n--;
        r.seq = seq; if (quiz) { r.sv += 1; lucky = this.quiz(ws, r, pts, now, 'quiz'); } else { const ate = m.g === 'stall' && this.taste(r, pts, now, 'stall'), p = this.add(r, ate ? ate.pts : pts, now); if (ate) lucky = { tell: () => ate.tell(ws, p) }; }
      }
      /* 같은 코드로 창을 여러 개 열었으면 모두에게 알립니다 */
      this.mine(a.id, (w2, b) => this.me(w2, b, r)); lucky?.tell(); return;
    }
    /* 수달에게 말 걸기(w: o)와 보물 줍기(w: g). 한 번에 한 명, 먼저 온 사람만 됩니다. 수달은 틀리거나 시간이 지나면 다음 사람에게 넘어갑니다. */
    if (m.t === 'catch') {
      const r = this.row(a.id), i = int(m.i, 1, ISLES), gem = m.w === 'g', key = (gem ? 'g' : 'o') + i, at = (gem ? gemAt : otterAt)(this.v, i, now), o = this.find(key), f = o?.k === at.k ? o : { key, k: at.k, src: '', n: '', u: 0, ok: 0, miss: '' }, no = why => this.send(ws, { t: 'late', w: gem ? 'g' : 'o', i, why, n: f.n });
      if (!r || !a.p || a.p.s !== (i > 1 ? `v${i}` : 'v') || i > openIsles(this.plots())) return; if (!at.on || at.k !== m.k) return no('gone'); if (f.ok) return no('done');
      if (gem) { this.put({ ...f, src: a.id, n: r.n, ok: 1 }); const ate = this.taste(r, EXTRA.gem, now, 'gem'), p = this.add(r, ate.pts, now); this.mine(a.id, (w, b) => this.me(w, b, r)); this.send(ws, { t: 'found', w: 'g', i, k: at.k, p }); ate.tell(ws, p); return; }
      if (f.miss.split(',').includes(a.id)) return no('miss'); if (f.src && f.src !== a.id && f.u > now) return no('busy');
      const nf = { ...f, src: a.id, n: r.n, u: now + OTTER.solve }; this.put(nf); this.send(ws, { t: 'yours', i, k: at.k, u: nf.u, m: this.open(nf).m }); return;
    }
    /* 섬 도장: 2번 섬부터, 섬마다 처음 한 번. 1번 섬은 모두가 시작하는 곳이라 이미 찍은 것으로 봅니다. */
    if (m.t === 'visit') {
      const r = this.row(a.id), i = int(m.i, 2, ISLES); if (!r || !a.p || a.p.s !== `v${i}` || i > openIsles(this.plots())) return; if (r.vi >> i & 1) return this.me(ws, a, r);
      r.vi |= 1 << i; let all = 0, p = EXTRA.isle, k = 1; for (let j = 2; j <= START; j++) k += r.vi >> j & 1; if (k === START && !(r.vi & 1)) { r.vi |= 1; all = 1; p += EXTRA.tour; }
      this.sql.exec('UPDATE players SET vi = ? WHERE id = ?', r.vi, a.id); const got = this.add(r, p, now); this.mine(a.id, (w, b) => this.me(w, b, r)); this.send(ws, { t: 'visited', i, p: got, all }); return;
    }
    /* 섬의 시설에서 놀기. 시작할 때(on)의 시각을 적어 두고, 한 번을 끝까지 했을 때만 점수를 줍니다. 시설마다 하루 세 번 */
    if (m.t === 'fun') {
      const i = int(m.i, 2, ISLES); if (!a.p || a.p.s !== `f${i}` || i > openIsles(this.plots())) return; if (m.on) { a.fs = now; this.keep(ws, a); return; } if (!a.fs || now - a.fs < FUN_MIN) return;
      const r = this.row(a.id); if (!r) return; const o = this.daily(r, now); a.fs = now; this.keep(ws, a); if ((o.f[i] || 0) >= FUN_DAY) return this.me(ws, a, r);
      o.f[i] = (o.f[i] || 0) + 1; const p = this.did(r, o, EXTRA.fun, now); this.mine(a.id, (w, b) => this.me(w, b, r)); this.send(ws, { t: 'fun', i, p, n: o.f[i] }); return;
    }
    /* 다른 사람 집에 놀러 가기. 그 집 안에 있어야 하고, 같은 사람 집은 하루에 한 번 */
    if (m.t === 'call') {
      const r = this.row(a.id), q = int(m.plot, 1, PLOTS); if (!r || !a.p || (a.p.s !== `h${q}` && a.p.s !== `u${q}`)) return; const h = [...this.look().homes.values()].find(x => x.h.plot === q)?.id, o = this.daily(r, now); let p = 0;
      if (h && h !== a.id && !o.c.includes(h) && o.c.length < CALL_DAY) { o.c.push(h); p = this.did(r, o, EXTRA.call, now); this.mine(a.id, (w, b) => this.me(w, b, r)); } this.send(ws, { t: 'called', plot: q, p, n: o.c.length }); return;
    }
    /* 낚시: 배 위에서만. quiz 미끼 문제 받기, ans 답하기, cast 던지기(미끼 하나), stop 거두기(물기 전이면 미끼를 돌려받음), pull 당기기. 무엇이 언제 무는지는 던질 때 여기서 정하고, 잡힌 뒤에야 알려 줍니다 */
    if (m.t === 'fish') {
      const r = this.row(a.id); if (!r || !a.p || a.p.s !== 's') return; const o = JSON.parse(r.fh || '{}'), save = () => this.sql.exec('UPDATE players SET fh = ? WHERE id = ?', JSON.stringify(o), a.id), say = x => this.send(ws, { t: 'fish', b: o.b, ...x }); o.b = int(o.b, 0, FULL); o.n ||= {}; o.m ||= {};
      if (m.w === 'quiz') { if (o.b >= FULL) return say({ w: 'full' }); const lv = int(m.lv, 0, 2), q = baitQuiz(Math.random, lv); a.bq = q.a; a.bl = lv; this.keep(ws, a); return say({ w: 'quiz', q: q.q, l: q.l, lv }); }
      if (m.w === 'ans') { const q = a.bq, lv = a.bl || 0; if (!q) return; delete a.bq; delete a.bl; this.keep(ws, a); const ok = m.v === q ? 1 : 0; if (ok) { o.b = Math.min(FULL, o.b + BAIT[lv]); save(); } return say({ w: 'ans', ok, a: q, lv }); }
      if (m.w === 'cast') { const n = HOOK.includes(m.n) ? m.n : 1; if (a.fi && now < a.fi.u) o.b = Math.min(FULL, o.b + (a.fi.n || 1)); if (o.b < n) { delete a.fi; this.keep(ws, a); return say({ w: 'none' }); } o.b -= n; save(); const ms = Math.round(BITE.from + Math.random() * (BITE.to - BITE.from)), s = this.env.TEST_FISH ? +this.env.TEST_FISH : pickFish(Math.random(), n, seasonOf(this.month(now))); a.fi = { u: now + ms, s, c: sizeOf(s, Math.random(), n), n }; this.keep(ws, a); return say({ w: 'wait', ms }); }
      /* 보호 동물은 놓아줄 때 점수를 받습니다 */
      if (m.w === 'free') { const s = a.fr; if (!s) return; delete a.fr; this.keep(ws, a); const p = this.add(r, FISH[s].p, now); this.mine(a.id, (w, b) => this.me(w, b, r)); return say({ w: 'free', s, p }); }
      const f = a.fi; delete a.fi; delete a.fr; this.keep(ws, a);
      if (m.w === 'stop') { if (f && now < f.u) { o.b = Math.min(FULL, o.b + (f.n || 1)); save(); } return say({ w: 'stop' }); }
      if (m.w === 'pull') { if (!f || now < f.u - 500 || now > f.u + BITE.open + 3000) return say({ w: 'miss' }); const fresh = !o.n[f.s], best = !fresh && f.c > (o.m[f.s] || 0); o.n[f.s] = (o.n[f.s] || 0) + 1; o.m[f.s] = Math.max(o.m[f.s] || 0, f.c); save(); r.fh = JSON.stringify(o); const kind = FISH[f.s].k ? 1 : 0; if (kind) { a.fr = f.s; this.keep(ws, a); } const p = kind ? 0 : this.add(r, FISH[f.s].p, now); this.mine(a.id, (w, b) => this.me(w, b, r)); say({ w: 'got', s: f.s, c: f.c, p, free: kind, fresh: fresh ? 1 : 0, best: best ? 1 : 0 }); }
      return;
    }
    if (m.t === 'dare') return this.dare(ws, a, m, now); if (m.t === 'farm') return this.farm(ws, a, m, now); if (m.t === 'flake') return this.snow(ws, a, m, now); if (m.t === 'film') return this.film(ws, a, m, now);
    /* 천문대의 밤 9시 행사: 별똥별을 몇 개 세었는지(하루 한 번), 2층 망원경 돔의 뚜껑(누가 열든 모두에게) */
    if (m.t === 'dome') { const r = this.row(a.id), at = domeAt(now - DOME.late), u = now - at, no = why => this.send(ws, { t: 'dome', no: why }); if (!r || !a.p || !this.work().d.some(([w]) => w === DOME.work)) return no('shut'); if (u < DOME.to || u > DOME.long + DOME.late) return no('time'); const o = this.daily(r, now); if (o.st) return no('did'); const { n } = meteors(at), ok = int(m.n, 0, 99) === n; o.st = 1; const p = this.did(r, o, ok ? DOME.pay : 0, now); this.mine(a.id, (w, q) => this.me(w, q, r)); return this.send(ws, { t: 'dome', ok, n, p }); }
    if (m.t === 'lid') { if (a.p?.s !== 'a2' || (this.lid && now - this.lid.at < DOME.turn)) return; const open = this.lid?.o && now - this.lid.at < DOME.lid; this.lid = { o: open ? 0 : 1, at: now }; return this.all({ t: 'lid', ...this.lid, by: a.id }); }
    /* 함께 지은 사람들 보기, 다 지은 시설에서 축하 선물 받기. 모두의 목표라서 하루 상한을 넘어도 그대로 줍니다 */
    /* 식물원에 들어왔을 때(w 없음)와 물을 줄 때(w: 1). 꽃이 핀 선물은 다음에 식물원에 왔을 때 받습니다. 모두의 목표라서 물 주기와 선물 모두 하루 상한을 넘어도 그대로 줍니다 */
    if (m.t === 'garden') {
      const r = this.row(a.id); if (!r || !isGarden(String(a.p?.s))) return; let p = 0, gift = 0, made = 0; const f = this.bloom(now), day = this.day(now);
      if (m.w && !f.t && !this.sql.exec('SELECT 1 AS o FROM drops WHERE id = ? AND d = ?', a.id, day).toArray().length) {
        const c = f.c + 1; made = c >= f.need ? 1 : 0; this.sql.exec('UPDATE flowers SET c = ?, t = ? WHERE g = ?', c, made ? now : 0, f.g); this.sql.exec('INSERT INTO drops (g, id, c, d) VALUES (?, ?, 1, ?) ON CONFLICT (g, id) DO UPDATE SET c = c + 1, d = excluded.d', f.g, a.id, day); p = this.add(r, BLOOM.water, now, 1);
        for (const w of this.ctx.getWebSockets()) { const o = this.at(w); if (o?.id && o.id !== a.id) this.send(w, { ...this.garden(o.id, now), by: r.n, made }); }
      }
      const due = this.sql.exec('SELECT d.g FROM drops d JOIN flowers f ON f.g = d.g WHERE d.id = ? AND d.got = 0 AND f.t > 0', a.id).toArray().map(o => o.g); if (due.length) { this.sql.exec('UPDATE drops SET got = 1 WHERE id = ? AND got = 0 AND g IN (SELECT g FROM flowers WHERE t > 0)', a.id); gift = this.add(r, BLOOM.gift * due.length, now, 1); }
      if (p || gift) this.mine(a.id, (w2, q) => this.me(w2, q, this.row(a.id))); this.send(ws, { ...this.garden(a.id, now), p, gift, made, ask: m.w ? 1 : 0 }); return;
    }
    if (m.t === 'crew') return this.send(ws, this.crew(int(m.w, 1, WORK.goal.length), a.id));
    if (m.t === 'thanks') {
      const w = int(m.w, 1, WORK.goal.length), r = this.row(a.id), b = this.sql.exec('SELECT c, g FROM bricks WHERE w = ? AND id = ?', w, a.id).toArray()[0]; if (!r || !b || b.g || !this.sql.exec('SELECT 1 AS o FROM works WHERE w = ?', w).toArray().length) return this.send(ws, this.crew(w, a.id));
      this.sql.exec('UPDATE bricks SET g = 1 WHERE w = ? AND id = ?', w, a.id); const p = this.add(r, WORK.gift, now, 1); this.mine(a.id, (w2, q) => this.me(w2, q, this.row(a.id))); this.send(ws, { ...this.crew(w, a.id), p }); return;
    }
    if (m.t === 'solve') {
      const r = this.row(a.id), i = int(m.i, 1, ISLES), f = this.find('o' + i); if (!r || !f || f.k !== m.k || f.ok || f.src !== a.id || f.u + 5000 < now) return this.send(ws, { t: 'late', w: 'o', i, why: 'slow', n: '' });
      if (m.ok !== 1) { this.put({ ...f, src: '', n: '', u: 0, miss: [f.miss, a.id].filter(Boolean).join(',') }); return; }
      this.put({ ...f, ok: 1 }); r.sv += 1; const { p, tell } = this.quiz(ws, r, EXTRA.otter * this.twice(i, now), now, 'otter'); this.mine(a.id, (w, b) => this.me(w, b, r)); this.send(ws, { t: 'found', w: 'o', i, k: f.k, p }); tell(); return;
    }
    if (m.t === 'home') {
      const r = this.row(a.id), h = cleanHome(m.h); if (!r || !h) return; const o = r.home, no = why => this.send(ws, { t: 'no', why, h: o });
      /* 집 이름: 쉬는 중인 사람은 바꿀 수 없고, 이름을 모르는 예전 게임이 보낸 집은 있던 이름을 지킵니다 */
      if (r.mu > now || m.h.nm === undefined) { delete h.nm; if (o?.nm) h.nm = o.nm; }
      if (o) { h.hs = [...new Set([...(o.hs || [o.k]), h.k])].sort((x, y) => x - y); for (const id in o.own) if ((h.own[id] || 0) < o.own[id]) h.own[id] = o.own[id]; if (o.plot) h.plot = o.plot; h.t = o.plot ? o.t : now; } else { h.t = now; h.hs = [h.k]; }
      if (!(o && (o.hs || [o.k]).includes(h.k)) && (GONE.includes(h.k) || !onSale(h.k, this.month(now), HOUSE_SALE))) return no('season');
      /* 동물 친구는 여기서 늘지 않습니다(입양은 adopt). 이름만 바꿀 수 있고, 쉬는 중이거나 이름을 모르는 예전 게임이면 있던 이름을 지킵니다 */
      for (const id in h.own) if (isPet(id)) { if (!o?.own[id]) { delete h.own[id]; delete h.pets?.[id]; for (const p of ['put', 'put2', 'put3']) if (h[p]) h[p] = h[p].filter(x => x[0] !== id); continue; } h.own[id] = o.own[id]; const was = o.pets?.[id] || { n: '', d: 0 }, name = h.pets?.[id]?.n, l = h.pets?.[id]?.l || was.l, w = h.pets?.[id]?.w ?? was.w; (h.pets ||= {})[id] = { n: r.mu > now || !m.h.pets || !name ? was.n : name, d: was.d, ...(l?.some(Boolean) ? { l } : {}), ...(w ? { w } : {}) }; }
      if (h.pets && !Object.keys(h.pets).length) delete h.pets; if (h.pal && (!h.own[h.pal] || stock(h, h.pal) < 1)) delete h.pal;
      /* 계절 상품은 파는 달에만 새로 살 수 있습니다. 이미 가진 것은 그대로 둡니다. */
      for (const id in h.own) if (h.own[id] > (o?.own[id] || 0) && !onSale(id, this.month(now))) return no('season');
      if (!h.plot) return no('plot'); if (spent(h) + r.gv > r.pt) return no('poor');
      if (!o?.plot) {
        const used = this.plots(a.id);
        if (used.includes(h.plot)) return no('taken'); if (isFarmLot(h.plot) || isleOf(h.plot) > openIsles(used)) return no('plot');
      }
      h.v = now; this.sql.exec('UPDATE players SET home = ?, t = ? WHERE id = ?', JSON.stringify(h), now, a.id); this.all({ t: 'house', id: a.id, n: r.n, h }); return;
    }
    /* 입양: 집이 있어야 하고, 점수는 들지 않습니다. 하루(한국 날짜)에 한 친구, 종류마다 한 번입니다. */
    if (m.t === 'adopt') {
      const r = this.row(a.id), h = r?.home, id = String(m.id), n = text(m.n, 8), l = petLook(m.l), d = this.day(now), no = why => this.send(ws, { t: 'noadopt', why, id }); if (!r || !isPet(id)) return;
      if (!h?.plot) return no('home'); if (h.own[id]) return no('have'); if (r.mu > now) return no('mute'); if (!n) return no('name'); if (Object.values(h.pets || {}).some(p => p.d === d)) return no('day');
      h.own[id] = 1; h.pets = { ...h.pets, [id]: { n, d, ...(l.some(Boolean) ? { l } : {}) } }; h.v = now; this.sql.exec('UPDATE players SET home = ?, t = ? WHERE id = ?', JSON.stringify(h), now, a.id); this.all({ t: 'house', id: a.id, n: r.n, h }); this.send(ws, { t: 'adopted', id, n }); return;
    }
    /* 이사: 집과 소품을 그대로 가지고 빈 공터로. 점수는 들지 않고, 20초에 한 번만 할 수 있습니다. */
    if (m.t === 'move') {
      const r = this.row(a.id), h = r?.home, plot = int(m.plot, 0, 1e4), no = why => this.send(ws, { t: 'no', why, h }); if (!h?.plot || !plot || plot === h.plot) return;
      const used = this.plots(); if (used.includes(plot)) return no('taken'); if (plot > PLOTS || isFarmLot(plot) || isleOf(plot) > openIsles(used)) return no('plot'); if (now - (this.moves.get(a.id) || 0) < 20000) return no('soon');
      /* 이사 떡 돌리기: 축하를 받은 사람은 일주일 동안 다시 이사할 수 없습니다 */ const had = this.movedOf(a.id), from = isleOf(h.plot), to = isleOf(plot), on = movingOn(now); if (had?.w && now < had.t + MOVING.lock) return no('lock'); let ev = null; if (on && to === MOVING.from && from !== to) this.sql.exec('INSERT OR IGNORE INTO moved (id, t, w) VALUES (?, ?, 0)', a.id, now);
      this.moves.set(a.id, now); h.plot = plot; h.v = now; this.sql.exec('UPDATE players SET home = ?, t = ? WHERE id = ?', JSON.stringify(h), now, a.id); this.all({ t: 'house', id: a.id, n: r.n, h });
      if (on && from === MOVING.from && to !== from && !had && now - h.t >= MOVING.age) { const near = [...this.look().homes.values()].filter(o => o.id !== a.id && o.h.plot && isleOf(o.h.plot) === to).map(o => o.id); this.sql.exec('INSERT INTO moved (id, t, w) VALUES (?, ?, 1)', a.id, now); near.forEach(id => this.sql.exec('INSERT INTO cakes (dest, n, i, t) VALUES (?, ?, ?, ?)', id, r.n, to, now)); this.treat(r, MOVING.pay, now); this.sql.exec('INSERT INTO gifts (dest, src, n, item, msg, t) VALUES (?, ?, ?, ?, ?, ?)', a.id, '', '부엉 점장', MOVING.item, '새집에서도 행복하게 지내요!', now); ev = { p: MOVING.pay, c: near.length, i: to }; near.forEach(id => this.mine(id, (w, b) => this.me(w, b, this.row(id)))); this.all({ t: 'movein', n: r.n, i: to }, ws); }
      this.send(ws, { t: 'moved', plot, ...(ev ? { ev } : {}) }); this.mine(a.id, (w, b) => this.me(w, b, this.row(a.id))); return;
    }
    /* 이웃이 돌린 시루떡 먹기 */
    if (m.t === 'cake') { const r = this.row(a.id), q = this.sql.exec('SELECT * FROM cakes WHERE k = ? AND dest = ?', int(m.k, 0, 1e12), a.id).toArray()[0]; if (!r || !q) return; this.sql.exec('DELETE FROM cakes WHERE k = ?', q.k); const p = this.treat(r, MOVING.cake, now); this.mine(a.id, (w, b) => this.me(w, b, this.row(a.id))); return this.send(ws, { t: 'cake', p, n: q.n, i: q.i }); }
    /* 새해 잔치: 복주머니(bag, 그 섬 바깥에서), 세배(bow, 카페에서), 2027 퀴즈(quiz, 날마다 단계별로 한 번) */
    if (m.t === 'ny') {
      const r = this.row(a.id), w = String(m.w), no = why => this.send(ws, { t: 'nony', w, why }); if (!r || !a.p) return; if (!partyOn(now)) return no('time'); const y = JSON.parse(r.ny); let p = 0, all = 0; y.b ||= [];
      if (w === 'bag') { const i = int(m.i, 1, START); if (a.p.s !== (i > 1 ? `v${i}` : 'v')) return no('where'); if (y.b.includes(i)) return no('had'); y.b.push(i); p = NY.bag; all = y.b.length === START && !y.g ? 1 : 0; if (all) y.g = 1; }
      else if (w === 'bow') { if (a.p.s !== 'c') return no('where'); if (y.bow) return no('had'); y.bow = 1; p = NY.bow; }
      else if (w === 'quiz') { const l = int(m.l, 0, 2), d = partyDay(now); if (!y.q || y.q[0] !== d) y.q = [d, []]; if (y.q[1].includes(l)) return no('had'); y.q[1].push(l); p = NY.quiz[l]; }
      else return; r.ny = JSON.stringify(y); this.sql.exec('UPDATE players SET ny = ? WHERE id = ?', r.ny, r.id); this.treat(r, p, now);
      if (all) this.sql.exec('INSERT INTO gifts (dest, src, n, item, msg, t) VALUES (?, ?, ?, ?, ?, ?)', r.id, '', '부엉 점장', NY.gift, '새해 복 많이 받아요!', now);
      this.mine(a.id, (w2, b) => this.me(w2, b, r)); this.send(ws, { t: 'ny', w, p, all, i: int(m.i ?? 0, 0, START), l: int(m.l ?? 0, 0, 2), n: y.b.length }); return;
    }
    /* 소원 나무: 한 사람에 NY.wishes장까지. k가 있으면 그 장을 고칩니다. 떼기(off: 장 번호)는 쓴 사람과 관리자만 */
    if (m.t === 'wish') {
      const r = this.row(a.id), no = why => this.send(ws, { t: 'nowish', why }); if (!r || !treeOn(now)) return no('time');
      const at = k => this.sql.exec('SELECT k, id FROM wishes WHERE k = ?', int(k, 0, 1e15)).toArray()[0]; if (m.off) { const w = at(m.off); if (w && w.id !== a.id && !a.adm) return; if (w) this.sql.exec('DELETE FROM wishes WHERE k = ?', w.k); }
      else if (m.msg !== undefined) { const msg = text(m.msg, NY.wish).trim(); if (r.mu > now) return no('mute'); if (!msg) return no('empty'); const o = m.k ? at(m.k) : null; if (m.k && o?.id !== a.id) return no('gone'); if (!o && this.sql.exec('SELECT COUNT(*) AS c FROM wishes WHERE id = ?', a.id).one().c >= NY.wishes) return no('full'); const q = `wish ${a.id}`, w = this.pens.get(q) || { n: 7, t: now }; w.n = Math.min(7, w.n + (now - w.t) / 20000); w.t = now; this.pens.set(q, w); if (w.n < 1) return no('soon'); w.n--; const st = int(m.st, 0, 5), sh = int(m.sh, 0, NY.shapes - 1); if (o) this.sql.exec('UPDATE wishes SET msg = ?, st = ?, sh = ?, n = ? WHERE k = ?', msg, st, sh, r.n, o.k); else this.sql.exec('INSERT INTO wishes (id, n, a, msg, st, sh, t) VALUES (?, ?, ?, ?, ?, ?, ?)', a.id, r.n, JSON.stringify(r.a), msg, st, sh, now); }
      const l = this.wishes(a.id); this.send(ws, { t: 'wishes', ok: m.off || m.msg !== undefined ? 1 : 0, ...l }); if (m.off || m.msg !== undefined) this.all({ t: 'wished', all: l.all }); return;
    }
    /* 빵 사기: 카페 안에서, 들어온 문이 있는 섬의 오늘의 빵을 지갑의 점수로 삽니다. 빵은 하루에 하나. 값은 gv에 적어 두고, 순위 점수는 줄지 않습니다. */
    if (m.t === 'bread') {
      const r = this.row(a.id), i = int(m.i, 1, ISLES), id = String(m.b), d = this.day(now), no = why => this.send(ws, { t: 'nobread', why, b: id }); if (!r || !Object.hasOwn(BREAD, id)) return; const B = BREAD[id], s = slotOf(id), l = JSON.parse(r.br); if (l.d !== d) { l.d = d; l.got = []; }
      if (a.p?.s !== 'c' || (a.il && a.il !== i) || i > openIsles(this.plots())) return no('where'); if (breadOf(i, d) !== id) return no('gone'); if (l.got.length) return no('got'); if (l[s]) return no('full'); if (r.pt - spent(r.home) - r.gv < B.p) return no('poor');
      l.got.push(id); l[s] = { b: id, n: B.c }; r.br = JSON.stringify(l); r.gv += B.p; this.sql.exec('UPDATE players SET br = ?, gv = ?, t = ? WHERE id = ?', r.br, r.gv, now, a.id);
      /* 카스텔라: 지금 카페에 있고, 먹고 있는 문제 빵이 없는 친구에게도 */
      const who = []; if (B.share) for (const w of this.ctx.getWebSockets()) { const b = this.at(w); if (!b?.id || b.id === a.id || b.p?.s !== 'c' || who.includes(b.id)) continue; const q = this.row(b.id), k = q && JSON.parse(q.br); if (!q || k[s]) continue; k[s] = { b: id, n: B.c }; q.br = JSON.stringify(k); this.sql.exec('UPDATE players SET br = ? WHERE id = ?', q.br, q.id); who.push(b.id); this.mine(b.id, (w2, c) => { this.me(w2, c, q); this.send(w2, { t: 'shared', b: id, id: a.id, n: r.n }); }); }
      this.mine(a.id, (w, b) => this.me(w, b, r)); this.send(ws, { t: 'bought', b: id, who: who.length }); return;
    }
    /* 찜질방 매점의 간식 사기: 찜질방 안에서만. 빵과 달리 몇 번이든 살 수 있고 혜택은 없습니다 */
    if (m.t === 'spa') {
      const r = this.row(a.id), b = String(m.b), no = why => this.send(ws, { t: 'spa', no: why, b }); if (!r || !Object.hasOwn(SPA, b)) return; if (!isSauna(a.p?.s)) return no('where'); if (r.pt - spent(r.home) - r.gv < SPA[b]) return no('poor');
      r.gv += SPA[b]; this.sql.exec('UPDATE players SET gv = ?, t = ? WHERE id = ?', r.gv, now, a.id); this.mine(a.id, (w, c) => this.me(w, c, r)); this.send(ws, { t: 'spa', b }); return;
    }
    /* 옷가게와 미용실(wear.js). buy: 지금 있는 섬의 가게에서 사고 바로 입기, 아니면 옷장에 있는 것으로 갈아입기(o: [옷, 머리, 머리 색]). top: 옷 색도 함께 바꾸기(무료). 갈아입기는 어디서나 무료 */
    if (m.t === 'wear') {
      const r = this.row(a.id), no = why => this.send(ws, { t: 'nowear', why }); if (!r || !a.p) return; const c = closet(r.cw), k = m.k === 'hr' ? 'hr' : 'cl'; let l = lookOf(r.a), p = 0;
      if (m.buy === 1) {
        const i = int(m.i, 1, WEAR[k].length - 1), n = int(m.is, 1, ISLES); if (!c[k].includes(i)) { if (![n > 1 ? `v${n}` : 'v', (k === 'cl' ? 'k' : 'm') + n].includes(a.p.s) || n > openIsles(this.plots())) return no('where'); if (!sells(k, i, n)) return no('gone'); p = WEAR[k][i].p; if (r.pt - spent(r.home) - r.gv < p) return no('poor'); c[k].push(i); r.gv += p; r.cw = JSON.stringify(closet(c)); }
        l[k === 'cl' ? 5 : 6] = i; if (k === 'hr' && Number.isInteger(m.hc)) l = lookOf([...l.slice(0, 7), m.hc]);
      } else l = lookOf([...l.slice(0, 5), ...(Array.isArray(m.o) ? m.o.slice(0, 3) : l.slice(5))]);
      if (k === 'cl' && Number.isInteger(m.top)) l = lookOf([...l.slice(0, 2), m.top, ...l.slice(3)]);
      r.a = worn(l, r.cw); this.sql.exec('UPDATE players SET a = ?, cw = ?, gv = ?, t = ? WHERE id = ?', JSON.stringify(r.a), r.cw, r.gv, now, a.id);
      this.mine(a.id, (w, b) => { if (b.p) { b.p.a = r.a; this.keep(w, b); this.all({ t: 'p', k: b.k, by: a.id, d: { a: r.a } }, w); } this.me(w, b, r); }); this.send(ws, { t: 'worn', k, p, a: r.a }); return;
    }
    /* 되팔기: 방에 놓지 않은 소품이나 바르지 않은 벽지·바닥을 팔고 산 값의 반을 돌려받습니다. 못 받는 나머지 반은 gv에 적어 둡니다. */
    if (m.t === 'sell') {
      const r = this.row(a.id), h = r?.home, id = String(m.item), n = int(m.n, 1, 99), half = sellPrice(id), no = why => this.send(ws, { t: 'nosell', why, gv: r.gv, h }); if (!r || !h || !half) return;
      if ([h.wp, h.wp2, h.wp3, h.fl, h.fl2, h.fl3].includes(id)) return no('used'); if (id === 'wcdoor' && h.put3?.length) return no('room'); if (stock(h, id) < n) return no('none');
      h.own[id] -= n; if (!h.own[id]) delete h.own[id]; h.v = now; r.gv += (PRICES[id] - half) * n; this.sql.exec('UPDATE players SET home = ?, gv = ?, t = ? WHERE id = ?', JSON.stringify(h), r.gv, now, a.id);
      this.all({ t: 'house', id: a.id, n: r.n, h }); this.mine(a.id, (w, b) => this.me(w, b, r)); this.send(ws, { t: 'sold', item: id, n, p: half * n }); return;
    }
    /* 선물 보내기: bag이면 보관함에서 꺼내고, 아니면 새로 삽니다. 몰아서 5개, 그다음은 10초에 하나씩 보낼 수 있습니다. */
    if (m.t === 'gift') {
      const r = this.row(a.id), dest = String(m.to), q = this.row(dest), item = String(m.item), p = giftPrice(item), h = r?.home, no = why => this.send(ws, { t: 'nogift', why, gv: r.gv, h }); if (!r || !p) return;
      if (!q || dest === a.id) return no('who'); if (this.box(dest).length >= MAX_BOX) return no('full');
      const w = this.gifts.get(a.id) || { n: 5, t: now }; w.n = Math.min(5, w.n + (now - w.t) / 10000); w.t = now; this.gifts.set(a.id, w); if (w.n < 1) return no('soon');
      if (m.bag) { if (stock(h, item) < 1) return no('none'); if (!--h.own[item]) delete h.own[item]; h.v = now; } else if (!onSale(item, this.month(now))) return no('season'); else if (r.pt - spent(h) - r.gv < p) return no('poor');
      w.n--; r.gv += p; this.sql.exec('UPDATE players SET home = ?, gv = ?, t = ? WHERE id = ?', h ? JSON.stringify(h) : null, r.gv, now, a.id); this.sql.exec('INSERT INTO gifts (dest, src, n, item, msg, t) VALUES (?, ?, ?, ?, ?, ?)', dest, a.id, r.n, item, r.mu > now ? '' : text(m.msg, 30), now);
      if (m.bag) this.all({ t: 'house', id: a.id, n: r.n, h }); this.mine(a.id, (w2, b) => this.me(w2, b, r)); this.send(ws, { t: 'gave', n: q.n, item }); const box = this.box(dest); this.mine(dest, w2 => this.send(w2, { t: 'box', box })); return;
    }
    /* 선물 풀기: 소품이 내 보관함으로 들어갑니다. 집이 있어야 합니다. */
    if (m.t === 'open') {
      const r = this.row(a.id), h = r?.home, g = this.sql.exec('SELECT item, src FROM gifts WHERE k = ? AND dest = ?', int(m.k, 0, 1e12), a.id).toArray()[0]; if (!r || !g) return; const p = giftPrice(g.item);
      if (!h?.plot) return this.send(ws, { t: 'nogift', why: 'home', gv: r.gv, h }); if ((h.own[g.item] || 0) >= 99) return this.send(ws, { t: 'nogift', why: 'many', gv: r.gv, h });
      /* 예전에 선물로 보낸 동물: 받는 사람의 가족이 되고, 보낸 사람은 냈던 점수를 돌려받습니다 */
      if (isPet(g.item)) { h.own[g.item] ||= 1; h.pets = { ...h.pets, [g.item]: h.pets?.[g.item] || { n: '', d: 0 } }; h.v = now; this.sql.exec('UPDATE players SET home = ?, t = ? WHERE id = ?', JSON.stringify(h), now, a.id); this.all({ t: 'house', id: a.id, n: r.n, h }); this.sql.exec('UPDATE players SET gv = gv - ? WHERE id = ?', PETS[g.item], g.src); const q = this.row(g.src); if (q) this.mine(g.src, (w2, b) => this.me(w2, b, q)); }
      this.sql.exec('DELETE FROM gifts WHERE k = ?', int(m.k, 0, 1e12)); if (p) { h.own[g.item] = (h.own[g.item] || 0) + 1; h.v = now; r.gv -= p; this.sql.exec('UPDATE players SET home = ?, gv = ?, t = ? WHERE id = ?', JSON.stringify(h), r.gv, now, a.id); this.all({ t: 'house', id: a.id, n: r.n, h }); }
      this.mine(a.id, (w2, b) => this.me(w2, b, r)); this.send(ws, { t: 'got', item: g.item }); return;
    }
    /* 방명록 읽기. 내 방명록을 열면 읽은 것으로 적어 둡니다. */
    if (m.t === 'notes') {
      const to = String(m.to), before = int(m.b, 0, 1e15), q = this.row(to); if (!q?.home) return; this.send(ws, { t: 'notes', to, b: before, ...this.notes(to, before) });
      if (to === a.id && !before && this.unread(to)) { this.sql.exec('UPDATE players SET bs = (SELECT COALESCE(MAX(k), 0) FROM notes WHERE dest = ?) WHERE id = ?', to, to); this.mine(to, w2 => this.send(w2, { t: 'noted', un: 0 })); } return;
    }
    /* 방명록 쓰기: 집이 있는 사람에게, 몰아서 3개, 그다음은 20초에 하나씩. 자기 방명록에는 답글을 남길 수 있습니다. */
    if (m.t === 'write') {
      const r = this.row(a.id), to = String(m.to), q = this.row(to), msg = text(m.msg, 80).trim(), no = why => this.send(ws, { t: 'nonote', why }); if (!r) return; if (r.mu > now) return no('mute'); if (!q?.home?.plot) return no('who'); if (!msg) return no('empty');
      /* 연결이 끊겨 같은 글이 두 번 왔으면 한 번만 남깁니다 */
      if (this.sql.exec('SELECT COUNT(*) AS c FROM notes WHERE dest = ? AND src = ? AND msg = ? AND t > ?', to, a.id, msg, now - 60000).one().c) { this.send(ws, { t: 'notes', to, b: 0, ok: 1, ...this.notes(to) }); return; }
      const w = this.pens.get(a.id) || { n: 3, t: now }; w.n = Math.min(3, w.n + (now - w.t) / 20000); w.t = now; this.pens.set(a.id, w); if (w.n < 1) return no('soon');
      if (to !== a.id && this.sql.exec('SELECT COUNT(*) AS c FROM notes WHERE dest = ? AND src = ? AND t > ?', to, a.id, now - 864e5).one().c >= NOTE_DAY) return no('day');
      w.n--; this.sql.exec('INSERT INTO notes (dest, src, n, a, msg, st, t) VALUES (?, ?, ?, ?, ?, ?, ?)', to, a.id, r.n, JSON.stringify(r.a), msg, int(m.st, 0, 5), now); this.sql.exec('DELETE FROM notes WHERE dest = ? AND k <= (SELECT k FROM notes WHERE dest = ? ORDER BY k DESC LIMIT 1 OFFSET ?)', to, to, MAX_NOTE);
      let p = 0; if (to !== a.id) { const o = this.daily(r, now); if (!o.g.includes(to) && o.g.length < PEN_DAY) { o.g.push(to); p = this.did(r, o, EXTRA.pen, now); this.mine(a.id, (w2, b) => this.me(w2, b, r)); } }   // 같은 집에는 하루 한 번만 점수가 오릅니다
      this.send(ws, { t: 'notes', to, b: 0, ok: 1, p, ...this.notes(to) }); if (to !== a.id) { const un = this.unread(to); this.mine(to, w2 => this.send(w2, { t: 'noted', un, n: r.n })); } return;
    }
    /* 방명록 글 지우기: 쓴 사람, 집주인, 관리자만 */
    if (m.t === 'erase') {
      const k = int(m.k, 0, 1e15), g = this.sql.exec('SELECT dest, src FROM notes WHERE k = ?', k).toArray()[0]; if (!g || (g.src !== a.id && g.dest !== a.id && !a.adm)) return;
      this.sql.exec('DELETE FROM notes WHERE k = ?', k); this.send(ws, { t: 'erased', k, to: g.dest }); const un = this.unread(g.dest); this.mine(g.dest, w2 => this.send(w2, { t: 'noted', un })); return;
    }
    /* 신고: 까닭과 함께, 서버가 가지고 있는 그 사람의 말이나 방명록 글을 붙입니다. 신고당한 사람에게는 누가 했는지 알리지 않습니다. */
    if (m.t === 'report') {
      const r = this.row(a.id), id = String(m.id), q = this.row(id); if (!r || id === a.id) return; if (!q) { this.send(ws, { t: 'told', id }); return; } const g = m.k ? this.sql.exec('SELECT msg FROM notes WHERE k = ? AND src = ?', int(m.k, 0, 1e15), id).toArray()[0] : null; let msg = g?.msg || ''; if (!g) this.mine(id, (w, b) => { if (b.said) msg = b.said.join(' / '); }); if (!g && q.home?.nm) msg = [msg, `집 이름: ${q.home.nm}`].filter(Boolean).join(' / '); if (!g) { const l = Object.values(q.home?.pets || {}).map(p => p.n).filter(Boolean); if (l.length) msg = [msg, `동물 이름: ${l.join(', ')}`].filter(Boolean).join(' / '); const w = this.sql.exec('SELECT msg FROM wishes WHERE id = ? ORDER BY t DESC', id).toArray(); if (w.length) msg = [msg, `소원: ${w.map(x => x.msg).join(' / ')}`].filter(Boolean).join(' / '); }
      if (await this.hub().file({ v: this.v, who: id, n: q.n, src: a.id, sn: r.n, why: int(m.why, 0, 3), kind: g ? 'note' : 'say', msg, ok: r.sv > 0 ? 1 : 0 }) && q.mu < now) this.hush(id, now + 864e5); this.send(ws, { t: 'told', id }); return;
    }
    /* 지난주 1등: 축하하기(한 주에 한 번, 자기에게는 안 됨), 1등 자리 양보하기(그 1등만. 한 번 양보하면 그 주가 끝날 때까지 되돌릴 수 없음) */
    if (m.t === 'cheer' || m.t === 'yield') {
      const c = this.hall(a.id).c; if (!c || !this.row(a.id)) return; if (m.t === 'yield') { if (c.id !== a.id || c.y || !m.on) return; this.sql.exec('UPDATE champs SET y = 1 WHERE w = ?', c.w); } else { if (c.id === a.id || c.d) return; this.sql.exec('INSERT OR IGNORE INTO cheers (w, id) VALUES (?, ?)', c.w, a.id); } this.news(); return;
    }
    /* 출석 도장. 들어온 점수는 gv에서 빼서 지갑에만 더합니다. */
    if (m.t === 'stamp') {
      const r = this.row(a.id), day = this.day(now); if (!r) return; let p = 0; if (r.ad < day) { p = STAMPS[r.an % STAMPS.length]; r.an++; r.ad = day; r.gv -= p; this.sql.exec('UPDATE players SET ad = ?, an = ?, gv = ?, t = ? WHERE id = ?', r.ad, r.an, r.gv, now, a.id); }
      this.mine(a.id, (w, b) => { this.me(w, b, r); if (w === ws) this.send(w, { t: 'stamped', p }); }); return;
    }
    /* 관리자: Cloudflare에 ADMIN_CODE(8자 이상)를 정해 두었을 때만. 틀린 코드가 10번 쌓이면 1분에 한 번씩만 다시 해 볼 수 있습니다. */
    if (m.t === 'admin') { const c = String(this.env.ADMIN_CODE || '').trim(), f = this.wrong; f.n = Math.max(0, f.n - (now - f.t) / 60000); f.t = now; const shut = f.n >= 10; if (c.length >= 8 && !shut && m.code === c) { a.adm = 1; this.keep(ws, a); this.send(ws, { t: 'cases', l: await this.hub().cases() }); } this.me(ws, a, this.row(a.id)); if (!a.adm) { if (!shut) f.n++; this.send(ws, { t: 'noadm', w: shut ? 1 : 0 }); } return; }
    /* 입장 알림. 켜는 것은 관리자만, 끄는 것은 그 기기의 주소를 아는 사람(그 기기)이면 됩니다 */
    if (m.t === 'ring') { if (m.off) { await this.hub().ringOff(String(m.off).slice(0, 700)); return; } if (!a.adm) return; this.send(ws, m.sub ? { t: 'ring', ...await this.hub().ringOn(a.id, { ep: String(m.sub.ep), p: String(m.sub.p), a: String(m.sub.a) }, m.q === 1) } : { t: 'ring', k: await this.hub().ringKey() }); return; }
    if (m.t === 'judge' && a.adm) { this.send(ws, { t: 'cases', l: await this.hub().judge(String(m.id), String(m.act)) }); return; }
    /* 관리자: 코드를 잊은 사람의 예전 기록(from)을 새로 만든 캐릭터(to)로 옮깁니다. 코드는 서버에도 없어서 찾아 줄 수 없습니다.
     * 예전 기록으로 지금 접속한 사람이 있으면 잃어버린 것이 아니므로 하지 않습니다. 옮긴 뒤에는 예전 코드로 들어와도 새 사람입니다. */
    if (m.t === 'hand' && a.adm) {
      const from = String(m.from), to = String(m.to), o = this.row(from), r = this.row(to), no = why => this.send(ws, { t: 'nohand', why }); if (!o || !r || from === to) return no('who'); let on = 0; this.mine(from, () => { on = 1; }); if (on) return no('on'); if (o.home && r.home) return no('home');
      const h = o.home || r.home, late = o.dd > r.dd ? o : r, dp = o.dd === r.dd ? Math.min(this.cap(), o.dp + r.dp) : late.dp; if (h) h.v = now;
      this.sql.exec('UPDATE players SET pt = ?, sv = ?, gv = ?, home = ?, ad = ?, an = ?, bs = ?, mu = ?, dd = ?, dp = ?, vi = ?, t = ? WHERE id = ?', o.pt + r.pt, o.sv + r.sv, o.gv + r.gv, h ? JSON.stringify(h) : null, Math.max(o.ad, r.ad), o.an + r.an, o.home ? o.bs : r.bs, Math.max(o.mu, r.mu), late.dd, dp, o.vi | r.vi, now, to);
      { const x = closet(o.cw), y = closet(r.cw); this.sql.exec('UPDATE players SET cw = ? WHERE id = ?', JSON.stringify(closet({ cl: [...x.cl, ...y.cl], hr: [...x.hr, ...y.hr] })), to); } if (r.ny === '{}') this.sql.exec('UPDATE players SET ny = ? WHERE id = ?', o.ny, to); if (r.fh === '{}') this.sql.exec('UPDATE players SET fh = ? WHERE id = ?', o.fh, to); if (r.br === '{}') this.sql.exec('UPDATE players SET br = ? WHERE id = ?', o.br, to); { const x = this.farmOf(o), y = this.farmOf(r); if (o.fm !== '{}') { const add = (p, q) => { for (const k in q) p[k] = (p[k] || 0) + q[k]; return p; }; y.d = [...new Set([...y.d, ...x.d])]; add(y.b, x.b); for (const k in x.n) y.n[k] = add(y.n[k] || {}, x.n[k]); y.s = { ...x.s, ...y.s }; y.sp += x.sp; if (x.sl) y.sl = (y.sl || 0) + x.sl; const used = new Set(y.tr.map(l => l[0])); y.tr.push(...x.tr.filter(l => !used.has(l[0]))); this.sql.exec('UPDATE players SET fm = ? WHERE id = ?', JSON.stringify(y), to); } } if (o.sf !== '{}') { const x = this.snowOf(o), y = this.snowOf(r); x.l.forEach(l => { if (y.l.length < FLAKE.keep && !y.l.some(q => q[1] === l[1])) y.l.push([y.n++, ...l.slice(1)]); }); this.sql.exec('UPDATE players SET sf = ? WHERE id = ?', JSON.stringify(y), to); this.sql.exec('UPDATE flakes SET id = ? WHERE id = ?', to, from); } this.sql.exec('UPDATE wishes SET id = ? WHERE id = ?', to, from); { const k = Math.max(o.wk, r.wk), W = x => x.wk === k ? x : { wp: 0, wz: 0 }; this.sql.exec('UPDATE players SET wk = ?, wp = ?, wz = ? WHERE id = ?', k, W(o).wp + W(r).wp, Math.max(W(o).wz, W(r).wz), to); this.sql.exec('UPDATE champs SET id = ? WHERE id = ?', to, from); this.sql.exec('UPDATE OR IGNORE cheers SET id = ? WHERE id = ?', to, from); this.sql.exec('DELETE FROM cheers WHERE id = ?', from); }
      for (const T of ['gifts', 'notes']) for (const c of ['dest', 'src']) this.sql.exec(`UPDATE ${T} SET ${c} = ? WHERE ${c} = ?`, to, from); this.sql.exec('INSERT INTO bricks (w, id, c, g) SELECT w, ?, c, g FROM bricks WHERE id = ? ON CONFLICT (w, id) DO UPDATE SET c = c + excluded.c, g = MAX(g, excluded.g)', to, from); this.sql.exec('DELETE FROM bricks WHERE id = ?', from); this.sql.exec('INSERT INTO drops (g, id, c, d, got) SELECT g, ?, c, d, got FROM drops WHERE id = ? ON CONFLICT (g, id) DO UPDATE SET c = c + excluded.c, d = MAX(d, excluded.d), got = MAX(got, excluded.got)', to, from); this.sql.exec('DELETE FROM drops WHERE id = ?', from); this.sql.exec('UPDATE cakes SET dest = ? WHERE dest = ?', to, from); this.sql.exec('INSERT INTO moved (id, t, w) SELECT ?, t, w FROM moved WHERE id = ? ON CONFLICT (id) DO UPDATE SET t = MAX(t, excluded.t), w = MAX(w, excluded.w)', to, from); this.sql.exec('DELETE FROM moved WHERE id = ?', from); if (this.v === 1) { this.sql.exec('UPDATE OR IGNORE voted SET id = ? WHERE id = ?', to, from); this.sql.exec('DELETE FROM voted WHERE id = ?', from); } this.sql.exec('DELETE FROM players WHERE id = ?', from); await this.hub().swap(from, to);
      const q = this.row(to); this.all({ t: 'gone', id: from }); if (q.pt) this.all({ t: 'score', id: to, n: q.n, pt: q.pt, sv: q.sv, wk: q.wk, wp: q.wp, wz: q.wz }); if (h) this.all({ t: 'house', id: to, n: q.n, h }); this.mine(to, (w, b) => { this.me(w, b, q); this.send(w, { t: 'back' }); }); this.news(); this.send(ws, { t: 'handed', n: q.n, o: o.n }); return;
    }
    if (m.t === 'del' && a.adm) { const id = String(m.id); this.sql.exec("UPDATE champs SET id = '', n = '' WHERE id = ?", id); this.sql.exec('DELETE FROM cheers WHERE id = ?', id); this.sql.exec('DELETE FROM players WHERE id = ?', id); this.sql.exec('DELETE FROM flakes WHERE id = ?', id); this.sql.exec('DELETE FROM gifts WHERE dest = ?', id); this.sql.exec('DELETE FROM notes WHERE dest = ? OR src = ?', id, id); this.sql.exec('DELETE FROM wishes WHERE id = ?', id); this.sql.exec('DELETE FROM cakes WHERE dest = ?', id); this.sql.exec('DELETE FROM moved WHERE id = ?', id); this.all({ t: 'gone', id }); this.news(); for (const w of this.ctx.getWebSockets()) if (w !== ws && this.at(w)?.id === id) w.close(4003, 'removed'); await this.hub().clear(id); this.send(ws, { t: 'cases', l: await this.hub().cases() }); }
  }
  /* 바뀐 항목만 골라 넣고, 실제로 바뀐 것을 돌려줍니다 */
  patch(p, d) {
    if (!d || typeof d !== 'object') return null; const out = {}; for (const k in FIELD) if (k in d) { const v = d[k] === null ? null : FIELD[k](d[k]); if (JSON.stringify(v) === JSON.stringify(p[k] ?? null)) continue; if (v === null) delete p[k]; else p[k] = v; out[k] = v; } return Object.keys(out).length ? out : null;
  }
  /* 내보낸 화면이 닫히는 동안 보낸 것은 받지 않습니다(id를 지움). 못 받은 점수는 그 화면이 다시 이어질 때 보냅니다. */
  twin(ws, at) { const a = this.at(ws); this.leave(ws); a.id = ''; a.p = null; this.keep(ws, a); this.send(ws, { t: 'twin', at }); try { ws.close(4006, 'twin'); } catch {} }
  leave(ws) { const a = this.at(ws); if (a?.p) { a.p = null; this.sql.exec('UPDATE came SET t = ?, o = 0 WHERE id = ?', Date.now(), a.id); this.keep(ws, a); this.all({ t: 'bye', k: a.k }, ws); this.reelOut(a.id, this.now()); } const k = this.key(ws); this.mem.delete(k); this.moved.delete(k); this.rate.delete(k); }
  webSocketClose(ws, code) { this.leave(ws); try { ws.close(code === 1006 || code === 1005 ? 1000 : code); } catch {} }
  webSocketError(ws) { this.leave(ws); }
}
