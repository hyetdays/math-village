/* 2027 새해 잔치: 날마다 한 번 알림, 카운트다운과 불꽃놀이, 복주머니, 2027 퀴즈, 세배, 소원 나무.
 * 언제 열리고 닫히는지와 점수는 src/newyear.js에 있고, 받았는지는 서버가 셉니다. 때가 되면 저절로 열리고 닫힙니다. */
(() => {
const MV = window.MV, T = window.THREE, { net, ui } = MV, E = MV.NEWYEAR, { NY } = E, G = MV.game, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, PI = Math.PI;
if (!G || !T || !MV.Kit || !MV.fireworks) return; const { Kit, ball, cone, cyl, rbox, torus } = MV, now = () => Date.now() + MV.clockGap, V = G.village, OFF = '서버와 연결이 끊겼어요. 잠시 뒤 다시 해 주세요';
/* 복주머니가 숨은 자리: 섬마다 구조물 뒤에 하나씩(길과 공터를 피하고, 걸어서 갈 수 있는지 확인한 곳) */
const BAG = { 1: [-19.7, 11.4, '마방진 거북'], 2: [1.2, -30.6, '토끼 언덕'], 3: [-22, 10.2, '삼각 지붕 신전'], 4: [-17.4, -20.6, '커다란 고사리'], 5: [0, -29.4, '무한 호텔'], 6: [0, -32, '육각 정자'], 7: [9.3, 19.8, '커다란 파이'], 8: [-2.4, -26.1, '커다란 동전'] }, ALL = Object.keys(BAG).length, hint = n => `${BAG[n][2]} 뒤쪽`;
const bags = () => (Array.isArray(net.ny.b) ? net.ny.b : []), solved = () => { const q = net.ny.q; return Array.isArray(q) && q[0] === E.partyDay(now()) ? q[1] : []; }, dayNo = () => E.partyDay(now()) + 1, showing = t => { const s = E.showAt(t); return s && t >= s ? s : 0; };
const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, p = n => String(n).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`; };

/* ---------- 그림 ---------- */
const burst = (x, y, r, a, b, n = 14) => Array.from({ length: n }, (_, i) => { const q = i / n * PI * 2, l = r * (i % 2 ? .72 : 1), c = Math.cos(q), s = Math.sin(q); return `<path d="M${(x + c * r * .26).toFixed(1)} ${(y + s * r * .26).toFixed(1)}L${(x + c * l * .84).toFixed(1)} ${(y + s * l * .84).toFixed(1)}" stroke="${i % 2 ? a : b}" stroke-width="${(r * .055).toFixed(1)}" stroke-linecap="round"/><circle cx="${(x + c * l).toFixed(1)}" cy="${(y + s * l).toFixed(1)}" r="${(r * .06).toFixed(1)}" fill="${i % 2 ? b : a}"/>`; }).join('');
const box = (bg, x) => `<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="${bg}"/>${x}</svg>`, F = 'font-family="Jua,sans-serif" text-anchor="middle"';
const PIC = {
  fire: box('#1c2658', burst(24, 26, 19, '#ffd34f', '#ff8a5c') + burst(47, 43, 13, '#6fe3ff', '#b9a6ff', 12)),
  count: box('#1c2658', burst(52, 12, 9, '#ff8fab', '#ffd34f', 10) + `<text x="32" y="47" ${F} font-size="40" fill="#ffe08a">10</text>`),
  quiz: box('#eef4f7', [['2', 17, 18, -6], ['0', 46, 19, 5], ['2', 18, 46, 4], ['7', 47, 46, -5]].map(([n, x, y, r]) => `<g transform="rotate(${r} ${x} ${y})"><rect x="${x - 12}" y="${y - 13}" width="24" height="26" rx="6" fill="#fff" stroke="#c8d6dc" stroke-width="1.5"/><text x="${x}" y="${y + 8}" ${F} font-size="22" fill="#c22836">${n}</text></g>`).join('')),
};
const pouch = () => { const g = new T.Group(), k = new Kit(); MV.pouch(k); g.add(k.mesh()); return g; }, INK = ['#ffe28a', '#ffc2cf', '#bfe6ff', '#cdeebc', '#e2d0ff', '#ffd3ad'];
/* 나무에 거는 쪽지들. n장을 원뿔을 따라 돌려 겁니다 */
const slips = (k, n, s = 1) => { for (let i = 0; i < n; i++) { const u = (i + .5) / Math.max(n, 26) % 1, a = i * 2.39996 + .6, y = 1.32 + u * 2.5, r = (1.46 * (1 - u) + .3) * s, c = Math.cos(a), z = Math.sin(a); k.at(c * r, y, z * r, PI / 2 - a, 1, q => { q.add(cyl(.009, .009, .22, 4), '#c22836', { y: -.02 }); q.add(rbox(.21, .4, .012, .004, 1), INK[i % 6], { y: -.32, rz: (i % 3 - 1) * .09 }); [0, 1, 2].forEach(j => q.add(rbox(.12 - (j === 2 ? .04 : 0), .014, .005, .001, 1), '#8a7a52', { x: j === 2 ? -.02 : 0, y: -.22 - j * .075, z: .009, rz: (i % 3 - 1) * .09 })); }); } };
const treePic = () => MV.shot('ny-tree', () => { const g = new T.Group(), k = new Kit(); k.add(cyl(.62, .5, .6, 18), '#ff6f59', { y: .3 }); k.add(cyl(.17, .2, .8, 9), '#8a5434', { y: .9 }); [[1.45, 1.6, 1.75], [1.18, 1.45, 2.6], [.88, 1.3, 3.4], [.55, 1.05, 4.1]].forEach(([r, h, y]) => k.add(cone(r, h, 18), '#2f8a5c', { y, top: '#5cc088' })); k.add(ball(.24, 12, 9), '#ffe06a', { y: 4.75 }); slips(k, 26); g.add(k.mesh()); return g; }, 160, 160, .2), bagPic = () => MV.shot('ny-bag', pouch, 220, 220, .3), bossPic = () => MV.shot('ny-boss', () => new MV.Avatar({ sp: 6, fur: 0, top: 1, sym: 7, acc: 0 }).root, 160, 160, .12);
$('pa-sky').innerHTML = `<svg viewBox="0 0 620 200" preserveAspectRatio="xMaxYMin slice">${burst(520, 58, 54, '#ffd34f', '#ff8a5c', 18)}<g class="wide">${burst(392, 40, 34, '#6fe3ff', '#b9a6ff', 16)}</g>${burst(596, 138, 32, '#ff8fab', '#ffe08a', 14)}${Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 97) % 620}" cy="${(i * 53) % 170}" r="${1 + i % 3 * .5}" fill="#fff" opacity="${.25 + i % 4 * .15}"/>`).join('')}</svg>`;

/* ---------- 잔치 창 ---------- 잔치 전에는 일정, 잔치 동안에는 한 일과 할 일 */
const go = n => { ui.close(); if (n === V.town && G.me.zone === V) { ui.toast(`${hint(n)}을 살펴보세요!`, 5000); return; } G.sail(n); };
const rows = t => {
  const on = E.partyOn(t), l = [], next = E.showAt(t), last = E.daysLeft(t) === 1;
  if (!on && E.soonOn(t)) {
    l.push({ pic: PIC.count, w: last ? '오늘 밤 11시 50분' : '12월 31일 밤 11시 50분', t: '새해 카운트다운', s: '다 같이 새해를 기다려요', now: last }, { pic: PIC.fire, w: '1월 1일 0시, 저녁 8시', t: '불꽃놀이', s: '어느 섬에서든 하늘에 보여요' }, { img: bagPic, w: '1월 1~3일', t: '복주머니 찾기', s: `섬 ${ALL}곳에 숨은 ${NY.bag}점, 다 찾으면 선물!` }, { pic: PIC.quiz, w: '1월 1~3일', t: '2027 퀴즈', s: '2, 0, 2, 7로 식 만들기. 날마다 새 문제' }, { img: bossPic, w: '1월 1~3일', t: '점장에게 세배', s: `덕담과 함께 세뱃돈 ${NY.bow}점` });
    l.push({ img: treePic, w: last ? '오늘부터' : '12월 31일부터', t: '소원 나무', s: '광장의 나무에 새해 다짐 걸기', now: last, go: last ? ['걸기', () => MV.wishes()] : null }); return l;
  }
  if (on) {
    const q = solved(), b = bags(), inn = G.zoneId() === 'c';
    l.push({ pic: PIC.quiz, w: `오늘 ${q.length} / 3`, t: '2027 퀴즈', s: '쉬움 10점, 보통 20점, 어려움 30점. 날마다 새 문제가 나와요', did: q.length > 2 && '오늘 다 풀었어요', go: ['풀기', () => MV.nyQuiz()] });
    l.push({ img: bagPic, w: `${b.length} / ${ALL}`, t: '복주머니 찾기', s: b.length < ALL ? `하나에 ${NY.bag}점, 다 찾으면 ‘2027 복주머니’ 소품을 받아요. 섬을 누르면 바로 가요` : '모두 찾았어요! ‘2027 복주머니’는 선물함으로 보냈어요', did: b.length >= ALL && '다 찾았어요', isles: b.length < ALL });
    l.push({ img: bossPic, w: '한 번', t: '부엉 점장에게 세배', s: `세뱃돈 ${NY.bow}점과 새해 덕담을 받아요`, did: net.ny.bow && '세배했어요', go: inn ? ['세배하기', () => bow()] : ['카페로 가기', () => { ui.close(); G.sail(V.town, 'c'); }] });
  }
  if (E.treeOn(t)) l.push({ img: treePic, w: '1월 15일까지', t: '소원 나무', s: net.wishN ? `광장의 나무에 쪽지 ${net.wishN}장이 걸려 있어요` : '광장의 나무에 첫 번째 다짐을 걸어 보세요', go: ['소원 보기', () => MV.wishes()] });
  if (on && next) { const s = showing(t); l[s ? 'unshift' : 'push']({ pic: PIC.fire, w: s ? '지금 하고 있어요!' : `${dayNo() === 1 ? '오늘' : '1월 1일'} 저녁 8시`, t: '불꽃놀이', s: s ? '밖으로 나가 하늘을 보세요' : '한 번 더 해요. 어느 섬에서든 5분 동안 보여요', now: !!s, go: s && ['보러 가기', () => { ui.close(); watch = true; if (G.me.zone !== V) G.sail(V.town); }] }); }
  return l;
};
const draw = () => {
  if (ui.busy() !== 'party') return; const t = now(), d = E.daysLeft(t), on = E.partyOn(t), soon = E.soonOn(t), n = dayNo();
  $('pa-pic').src = bagPic(); $('pa-d').textContent = soon ? '2027년 1월 1일 금요일' : on ? `새해 잔치 ${n}일째` : '2027 새해 잔치'; $('pa-h').textContent = soon ? (d > 1 ? `새해 잔치까지 ${d}일!` : '오늘 밤, 새해 잔치가 열려요!') : on ? '새해 복 많이 받아요!' : '함께해 줘서 고마워요!';
  $('pa-s').textContent = soon ? (d > 1 ? '1월 1일에 수학 마을에서 새해 이벤트를 열어요!' : '밤 11시 50분에 마을에서 만나요. 같이 새해를 맞아요!') : on ? (n === 1 ? '1월 3일까지 함께 즐겨요' : n === 2 ? '오늘의 2027 퀴즈가 새로 나왔어요' : '오늘이 마지막 날이에요. 새 퀴즈도 나왔어요') : '소원 나무는 1월 15일까지 볼 수 있어요';
  const u = $('pa'); u.className = soon ? 'ahead' : ''; u.textContent = ''; rows(t).forEach(r => {
    const li = el('li', r.did ? 'did' : r.now ? 'now' : ''), p = el('div', 'pic'), x = el('div'); if (r.pic) p.innerHTML = r.pic; else { const i = el('img'); i.alt = ''; i.src = r.img(); p.append(i); } x.append(el('small', '', r.w), el('b', '', r.t), el('p', '', r.s)); li.append(p, x);
    if (r.did) li.append(el('em', '', r.did)); else if (r.go) { const b = el('button', 'main', r.go[0]); b.type = 'button'; b.onclick = r.go[1]; li.append(b); }
    if (r.isles) { const w = el('div', 'isl'); for (let i = 1; i <= ALL; i++) { const got = bags().includes(i), b = got ? el('span', 'on') : el('button'); b.textContent = got ? `${MV.isle(i).n} 찾음` : MV.isle(i).n; if (got) b.style.cssText = 'min-height:44px;border-radius:22px;padding:4px 13px;display:grid;place-items:center;font:400 15.5px/1.2 var(--t);box-sizing:border-box'; else { b.type = 'button'; b.setAttribute('aria-label', `${MV.isle(i).n}으로 가기`); b.onclick = () => go(i); } w.append(b); } li.append(w); }
    u.append(li);
  });
};
MV.nyPic = bagPic; MV.party = () => { ui.show('party'); draw(); $('party').scrollTop = 0; }; $('pa-ok').onclick = () => ui.close();

/* ---------- 왼쪽 위 단추 ---------- */
let watch = false; const pill = $('b-ny'), say = pill.querySelector('span'), sub = $('b-ny-s'); pill.querySelector('img').src = bagPic();
pill.onclick = () => { if (showing(now()) && G.me.zone === V) { watch = !watch; label(); return; } MV.party(); };
let lab = ''; const label = () => {
  const t = now(), s = E.showAt(t), live = showing(t), soon = s && !live && s - t < NY.count, on = net.id && t < NY.close && !G.me.zone.sea; pill.hidden = !on; if (!on) return; const d = E.daysLeft(t), out = G.me.zone === V;
  const a = live ? (out ? (watch ? '마을 보기' : '하늘 보기') : '불꽃놀이') : '새해 잔치', b = live ? `불꽃놀이 ${clock(live + NY.long - t)}` : soon ? `${s === NY.open ? '새해' : '불꽃놀이'}까지 ${clock(s - t)}` : E.soonOn(t) ? (d > 1 ? `${d}일 남았어요` : '오늘 밤이에요!') : `복주머니 ${bags().length}/${ALL}`, k = a + b + !!live; if (k === lab) return; lab = k; say.firstChild.data = a; sub.textContent = b; pill.classList.toggle('sky', !!live);
};

/* ---------- 날마다 한 번 알림 ---------- 출석 도장, 놀이 방법, 새 소식 창이 닫히고 조용해지면 띄웁니다 */
const KEY = 'math-village-ny'; let shown = 0, quiet = 0; try { shown = +localStorage.getItem(KEY) || 0; } catch {}
const daily = dt => { const t = now(), d = net.today(); if (shown === d || t >= NY.close || !net.att || net.me.lost) return; const s = E.showAt(t); if (ui.busy() || MV.deco.on || G.me.zone.sea || (s && s - t < NY.count)) { quiet = 0; return; } if ((quiet += dt) < 2.7) return; quiet = 0; shown = d; try { localStorage.setItem(KEY, d); } catch {} MV.party(); MV.sfx('ok'); };

/* ---------- 카운트다운과 불꽃놀이 ---------- */
const big = $('ny-big'), num = big.querySelector('b'), word = big.querySelector('span'); let bigK = '', bigEnd = 0; const told = new Set(), once = (k, f) => { if (!told.has(k)) { told.add(k); f(); } };
const flash = (k, a, b, cls = '') => { if (bigK === k) return; bigK = k; big.hidden = !k; if (!k) return; num.textContent = a; word.textContent = b; big.className = `${cls}${ui.busy() ? ' small' : ''}`; num.style.animation = 'none'; void num.offsetWidth; num.style.animation = ''; };
let was = 0, inV = false, up = false; const show = (dt, Z) => {
  const t = now(), s = E.showAt(t), live = showing(t), left = s - t, out = Z === V; if (!s) { if (bigK) flash(''); watch = false; } else {
    const ny = s === NY.open, min = left / 6e4;
    if (!live && min <= 10 && min > 8.5) once(s + 'a', () => { ui.toast(ny ? '새해까지 10분! 마을에서 다 같이 기다려요' : '10분 뒤에 불꽃놀이를 한 번 더 해요!', 7000); MV.sfx('ok'); });
    if (!live && min <= 1 && min > .4) once(s + 'b', () => { ui.toast(ny ? '1분 남았어요! 밖으로 나와 하늘을 보세요' : '곧 불꽃놀이가 시작돼요! 밖으로 나와 하늘을 보세요', 6000); MV.sfx('ok'); });
    if (!live && left <= 10400 && left > 0) { const n = Math.max(1, Math.ceil(left / 1000)); if (n <= 10 && bigK !== 'n' + n) { flash('n' + n, n, ny ? '2027년까지' : '불꽃놀이까지'); MV.play([[n > 3 ? 660 : 880, 0, .16, .1, 'triangle']]); } }
    else if (live && t - live < 5200) { if (bigK !== 'go') { flash('go', ny ? '2027' : '와!', ny ? `${net.me.n || '친구'}님, 새해 복 많이 받아요!` : '불꽃놀이가 시작됐어요!', 'word'); if (!G.me.seat && out) G.me.avatar.emote('jump'); MV.play([[523, 0, .3, .1], [659, .12, .3, .1], [784, .24, .3, .1], [1047, .36, .9, .12]]); } }
    else if (bigK) flash('');
    if (live && live !== was) { was = live; watch = out; inV = out; } if (live && out && !inV) { inV = true; watch = true; } if (live && !out) { inV = false; if (t - live > 5200 && !Z.sea) once(s + 'in', () => ui.toast('지금 불꽃놀이를 하고 있어요! 밖으로 나가면 하늘에 보여요', 7000)); } if (!live) watch = false;
  }
  MV.fireworks(live && out ? (t - live) / 1000 : -9, out ? V.scene : null, G.cam);
  const aim = live && watch && out && !MV.deco.on && !MV.photo?.on ? 1 : 0; MV.gaze = Math.max(0, Math.min(1, (MV.gaze || 0) + Math.sign(aim - (MV.gaze || 0)) * Math.min(dt / 1.3, Math.abs(aim - (MV.gaze || 0))))); if (up !== (MV.gaze > .5)) { up = !up; document.body.classList.toggle('skyup', up); }
};

/* ---------- 복주머니 ---------- */
let P = null; const clearBag = () => { if (!P) return; P.g.removeFromParent(); P.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); const i = V.spots.indexOf(P.spot); if (i >= 0) V.spots.splice(i, 1); P = null; };
const layBag = () => {
  const n = V.town, on = E.partyOn(now()) && BAG[n] && !bags().includes(n); if (P && (!on || P.n !== n || !V.spots.includes(P.spot))) clearBag(); if (!on || P) return; const [x, z] = BAG[n], g = new T.Group(), body = pouch(); body.scale.setScalar(2.5);
  const ring = new T.Mesh(new T.RingGeometry(.62, .76, 34).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: .85, depthWrite: false })); ring.position.y = .07; const s = new Kit(); for (let i = 0; i < 5; i++) s.add(new T.OctahedronGeometry(.07), '#fff3b8', { x: Math.cos(i * 1.257) * .66, y: .3 + (i * .37) % 1.1, z: Math.sin(i * 1.257) * .66, sy: 1.7 }); const glint = s.mesh(new T.MeshBasicMaterial({ vertexColors: true }), false, false);
  g.add(body, ring, glint); g.position.set(x, V.ground(x, z), z); V.scene.add(g); const spot = { x, z, r: 1.9, first: true, label: '복주머니 줍기', run: () => { if (!net.party('bag', n) && net.why) ui.toast(net.why, 4000); } }; V.spots.push(spot); P = { n, g, body, ring, glint, spot };
};

/* ---------- 세배 ---------- */
const WORD = ['올해는 어려운 문제도 술술 풀릴 거예요', '틀려도 괜찮아요. 틀린 만큼 자라는 한 해가 될 거예요', '건강하고 많이 웃는 한 해가 되길 바라요', '하루 한 문제씩만 풀어도 1년이면 365문제예요. 천천히 가요', '마음먹은 일이 모두 딱 맞아떨어지는 한 해가 될 거예요', '좋은 친구가 두 배, 세 배로 늘어나는 한 해가 되길 바라요'];
let bowed = 0; const bow = () => {
  if (G.zoneId() !== 'c') { ui.toast('카페 안에서 할 수 있어요'); return; } if (net.ny.bow) { ui.toast('세배는 한 번만 할 수 있어요. 마음은 잘 받았어요!', 4500); return; } if (Date.now() - bowed < 4000) return; bowed = Date.now(); ui.close(); G.stand(); const m = G.me, B = G.cafe.boss, p = B.root.position; m.goal = null; m.ry = Math.atan2(p.x - m.x, p.z - m.z); G.speak('새해 복 많이 받으세요!', 'bow');
  setTimeout(() => { B.emote('bow'); G.boss.say('새해 복 많이 받아요!'); }, 900); setTimeout(() => { if (!net.party('bow') && net.why) ui.toast(net.why, 4000); }, 1900); setTimeout(() => G.boss.say(''), 6500);
};
MV.bossMore = () => (E.partyOn(now()) && !net.ny.bow ? [['세배하기', bow]] : []);

/* ---------- 2027 퀴즈 ---------- */
const LV = [['쉬움', NY.quiz[0]], ['보통', NY.quiz[1]], ['어려움', NY.quiz[2]]], EASY = [[[7, 2, 0, 2], 3, '7에서 2를 빼면 5예요. 5에서 어떻게 하면 3이 될까요?'], [[20, 2, 7], 15, '20보다 작은 15가 되려면 큰 수를 빼야 해요'], [[20, 7, 2], 25, '20에 7을 더하면 27이에요. 25가 되려면?']];
const CARD = [[[16, '2 × 7 = 14에서 시작해 보세요'], [54, '2와 7을 나란히 붙이면 27이 돼요']], [[18, '괄호로 2 + 7을 먼저 묶어 보세요'], [142, '20 × 7 = 140이에요. 20은 2와 0을 나란히 붙여 만들어요']], [[28, '2 × 7 = 14를 두 배로 만들어 보세요'], [100, '20 × 5 = 100이에요. 5는 어떻게 만들 수 있을까요?']]];
const FACT = ['2027의 숫자를 모두 더하면 2 + 0 + 2 + 7 = 11이에요.', '2027년 1월 1일은 금요일, 2028년 1월 1일은 토요일이에요. 1년은 52주하고 하루가 더 있어서 요일이 하나씩 밀려요.', '2027은 소수예요. 1과 2027로만 나누어떨어져요. 지난번 소수 해는 2017년이었어요.', '2027은 홀수예요. 2로 나누면 1013이고 1이 남아요.', '2027초는 33분 47초예요. 60초가 33번 지나고 47초가 남아요.', '2027과 2029는 둘 다 소수예요. 이렇게 2만큼 떨어진 소수를 쌍둥이 소수라고 해요.', '2027 = 2000 + 27이고, 27은 3을 세 번 곱한 수예요.', '2027년의 한가운데 날은 7월 2일이에요. 앞에도 뒤에도 182일씩 있어요.', '2027 = 3 × 3 + 13 × 13 + 43 × 43이에요. 제곱수 3개의 합으로 나타낼 수 있어요.'];
let Q = null; const quizOf = l => { const d = E.partyDay(now()); return l ? { l, d, goal: CARD[d][l - 1][0], tip: CARD[d][l - 1][1], ex: [], miss: 0 } : { l, d, goal: EASY[d][1], c: EASY[d][0], tip: EASY[d][2], ex: EASY[d][0].slice(1).map(() => ''), miss: 0 }; };
MV.nyQuiz = l => { if (!E.partyOn(now())) { ui.toast('2027 퀴즈는 1월 1일부터 3일까지 풀 수 있어요', 4500); return; } const s = solved(); Q = quizOf(l ?? ([0, 1, 2].find(i => !s.includes(i)) ?? 0)); ui.show('nyquiz'); drawQ(); $('nyquiz').scrollTop = 0; };
const used = () => Q.ex.filter(t => typeof t === 'number');   // 이미 쓴 카드의 번호(0~3)
const msg = (t, tip) => { $('yq-m').textContent = t; $('yq-m').classList.toggle('tip', !!tip); };
const drawQ = () => {
  if (ui.busy() !== 'nyquiz' || !Q) return; const s = solved(), done = s.includes(Q.l), hard = Q.l === 2, ex = $('yq-ex'), D = [2, 0, 2, 7]; $('yq-s').textContent = dayNo() < 3 ? '내일은 새 문제가 나와요' : '오늘이 마지막 날이에요'; ex.classList.toggle('easy', !Q.l);
  const lv = $('yq-lv'); lv.textContent = ''; LV.forEach(([n, p], i) => { const b = el('button', s.includes(i) ? 'ok' : '', n); b.type = 'button'; b.append(el('small', '', s.includes(i) ? '풀었어요' : `${p}점`)); b.setAttribute('aria-pressed', i === Q.l); b.onclick = () => { if (Q.wait) return; Q = quizOf(i); drawQ(); }; lv.append(b); });
  const q = $('yq-q'); q.textContent = ''; q.append(el('b', '', `${Q.goal} 만들기`), Q.l ? `2, 0, 2, 7 카드를 모두 한 번씩 써서 ${Q.goal}${MV.josa(num10(Q.goal), '을', '를')} 만들어요. ${hard ? '카드를 붙여서 27처럼 두 자리 수로 써도 돼요.' : '숫자의 순서는 바꿔도 돼요.'}` : '동그라미를 눌러 더하기(+)나 빼기(−)를 골라요.');
  ex.textContent = ''; if (!Q.l) { Q.c.forEach((n, i) => { if (i) { const o = Q.ex[i - 1], b = el('button', `o${o ? '' : ' no'}`, o || '?'); b.type = 'button'; b.disabled = done || Q.wait; b.setAttribute('aria-label', `${i}번째 기호: ${o === '+' ? '더하기' : o ? '빼기' : '아직 안 골랐어요'}`); b.onclick = () => { Q.ex[i - 1] = o === '+' ? '−' : '+'; msg(''); MV.sfx('pop'); drawQ(); $('yq-ex').querySelectorAll('button')[i - 1]?.focus({ preventScroll: true }); }; ex.append(b); } ex.append(el('span', 'c', n)); }); ex.append(el('span', 'eq', `= ${Q.goal}`)); }
  else if (!Q.ex.length) ex.append(el('i', '', done ? '이 문제는 벌써 풀었어요' : '아래의 카드와 기호를 눌러 식을 만들어요')); else Q.ex.forEach(t => ex.append(el('span', typeof t === 'number' ? 'c' : 'o', typeof t === 'number' ? D[t] : t)));
  $('yq-pad').hidden = !Q.l || done; $('yq-go').hidden = done; $('yq-go').disabled = !!Q.wait; $('yq-go').textContent = Q.wait ? '확인하는 중이에요' : '확인하기'; $('yq-end').hidden = !done;
  if (done) { msg(''); const left = [0, 1, 2].filter(i => !s.includes(i)); $('yq-r').textContent = Q.fresh ? `정답! +${LV[Q.l][1]}점` : '풀었어요!'; $('yq-f').textContent = `알고 있나요? ${FACT[Q.d * 3 + Q.l]}`; $('yq-next').textContent = left.length ? `${LV[left[0]][0]} 문제 풀기` : '좋아요'; $('yq-next').onclick = () => { if (left.length) { Q = quizOf(left[0]); drawQ(); } else ui.close(); }; return; }
  if (!Q.l) return; const u = used(), n = $('yq-n'), o = $('yq-op'); n.textContent = ''; o.textContent = ''; D.forEach((v, i) => { const b = el('button', '', v); b.type = 'button'; b.disabled = u.includes(i) || Q.wait; b.onclick = () => put(i); n.append(b); });
  (hard ? ['+', '−', '×', '÷', '(', ')'] : ['+', '−', '×', '(', ')']).forEach(c => { const b = el('button', '', c); b.type = 'button'; b.disabled = !!Q.wait; b.setAttribute('aria-label', { '+': '더하기', '−': '빼기', '×': '곱하기', '÷': '나누기', '(': '괄호 열기', ')': '괄호 닫기' }[c]); b.onclick = () => put(c); o.append(b); });
};
const num10 = n => ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'][n % 10] + (n % 10 ? '' : '백'), put = t => { if (!Q || Q.wait || Q.ex.length > 18) return; Q.ex.push(t); msg(''); MV.sfx('pop'); drawQ(); };
$('yq-back').onclick = () => { if (Q?.l && !Q.wait) { Q.ex.pop(); msg(''); drawQ(); } }; $('yq-all').onclick = () => { if (Q?.l && !Q.wait) { Q.ex = []; msg(''); drawQ(); } };
/* 식 계산: 분수로 정확하게. 잘못된 식이면 까닭을 던집니다 */
const calc = (ex, glue) => {
  const D = [2, 0, 2, 7], l = []; ex.forEach((t, i) => { if (typeof t !== 'number') { l.push(t); return; } const p = l[l.length - 1]; if (typeof ex[i - 1] === 'number') { if (!glue) throw '숫자 카드 사이에 기호를 넣어 주세요'; if (p.s === '0') throw '0으로 시작하는 수는 만들 수 없어요'; p.s += D[t]; } else l.push({ s: String(D[t]) }); }); let i = 0; const BAD = '식이 아직 끝나지 않았어요. 기호와 숫자를 다시 살펴보세요';
  const atom = () => { const t = l[i++]; if (t === undefined) throw BAD; if (t === '(') { const v = sum(); if (l[i++] !== ')') throw '괄호의 짝이 맞지 않아요'; return v; } if (typeof t === 'string') throw t === ')' ? '괄호의 짝이 맞지 않아요' : BAD; return [+t.s, 1]; };
  const mul = () => { let a = atom(); for (;;) { const o = l[i]; if (o !== '×' && o !== '÷') return a; i++; const b = atom(); if (o === '×') a = [a[0] * b[0], a[1] * b[1]]; else { if (!b[0]) throw '0으로는 나눌 수 없어요'; a = [a[0] * b[1], a[1] * b[0]]; } } }, sum = () => { let a = mul(); for (;;) { const o = l[i]; if (o !== '+' && o !== '−') return a; i++; const b = mul(), s = o === '+' ? 1 : -1; a = [a[0] * b[1] + s * b[0] * a[1], a[1] * b[1]]; } };
  const v = sum(); if (i < l.length) throw l[i] === ')' ? '괄호의 짝이 맞지 않아요' : '괄호와 숫자 사이에 기호를 넣어 주세요'; return v;
};
$('yq-go').onclick = () => {
  if (!Q || Q.wait) return; let v; if (!Q.l) { if (Q.ex.includes('')) return msg('동그라미를 모두 골라 주세요'); v = [Q.c.reduce((a, n, i) => i ? a + (Q.ex[i - 1] === '+' ? n : -n) : n, 0), 1]; } else { if (!Q.ex.length) return msg('카드를 눌러 식을 만들어 주세요'); const u = used().length; try { v = calc(Q.ex, Q.l === 2); } catch (e) { return msg(typeof e === 'string' ? e : '식을 다시 살펴보세요'); } if (u < 4) return msg(`카드 ${4 - u}장이 남았어요. 네 장을 모두 써야 해요`); }
  if (v[0] !== Q.goal * v[1]) { Q.miss++; MV.sfx('no'); const n = v[0] / v[1], t = Number.isInteger(n) ? `지금 식은 ${String(n).replace('-', '−')}${MV.josa(num10(Math.abs(n)), '이에요', '예요')}` : '지금 식은 딱 떨어지지 않아요'; return Q.miss > 1 ? msg(`${t}. 힌트: ${Q.tip}`, true) : msg(`${t}. ${Q.goal}${MV.josa(num10(Q.goal), '이', '가')} 되게 바꿔 보세요!`); }
  if (!net.party('quiz', Q.l) && net.why) return msg(net.why); Q.wait = true; msg(''); drawQ(); const me = Q; setTimeout(() => { if (me.wait) { me.wait = false; net.forget('ny'); if (Q === me && ui.busy() === 'nyquiz') { drawQ(); msg('연결이 느려요. 확인하기를 다시 눌러 주세요'); } } }, 15000);
};
addEventListener('keydown', e => { if (ui.busy() !== 'nyquiz' || !Q?.l || Q.wait || solved().includes(Q.l) || e.ctrlKey || e.metaKey || e.altKey) return; const k = { '*': '×', x: '×', '/': '÷', '-': '−', '+': '+', '(': '(', ')': ')' }[e.key]; if (k && (k !== '÷' || Q.l === 2)) { e.preventDefault(); put(k); } else if (/^[027]$/.test(e.key)) { const u = used(), i = [2, 0, 2, 7].findIndex((v, i) => v === +e.key && !u.includes(i)); if (i >= 0) put(i); } else if (e.key === 'Backspace') { e.preventDefault(); $('yq-back').click(); } });

/* ---------- 소원 나무 ---------- 광장의 겨울 나무에 쪽지를 겁니다 */
let W = null, ink = 0, tree = null, treeK = ''; const plant = () => {
  const on = E.treeOn(now()) && MV.season() === 'winter', n = on ? Math.min(72, 10 + net.wishN) : 0, spot = V.spots.find(s => s.label === '겨울 나무 보기' || s.wish), k = `${n}`; if (spot) { if (on && !spot.wish) { spot.wish = [spot.label, spot.say]; spot.label = '소원 나무에 쪽지 걸기'; spot.run = () => MV.wishes(); } else if (!on && spot.wish) { [spot.label, spot.say] = spot.wish; delete spot.wish; delete spot.run; } }
  if (k === treeK) return; treeK = k; if (tree) { tree.removeFromParent(); tree.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) { o.material.map.dispose(); o.material.dispose(); } } }); tree = null; } if (!n) return; tree = new T.Group(); const q = new Kit(); slips(q, n); [-.62, .62].forEach(x => q.add(cyl(.05, .06, .8, 7), '#8a5434', { x: x + .2, y: .4, z: 1.6 })); q.add(rbox(1.7, .56, .09, .05), '#b9783f', { x: .2, y: .84, z: 1.6, top: '#d79a5c' }); tree.add(q.mesh());
  tree.add(MV.panel(MV.canvasTex(384, 120, (g, w, h) => { g.fillStyle = '#fff6e2'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 26); g.fill(); g.fillStyle = '#c22836'; g.font = `74px ${MV.TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('소원 나무', w / 2, h / 2 + 4); }), 1.56, .488, { x: .2, y: .84, z: 1.652, clear: 1 })); tree.position.set(-4.9, 0, 11.5); V.scene.add(tree);
};
INK.forEach((c, i) => { const b = el('button'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', `${['노랑', '분홍', '하늘', '연두', '보라', '살구'][i]} 쪽지`); b.onclick = () => { ink = i; pen(); MV.sfx('pop'); }; $('ws-st').append(b); });
const mine = () => W?.l?.find(o => o.id === net.id), pen = () => { [...$('ws-st').children].forEach((b, i) => b.setAttribute('aria-pressed', i === ink)); $('ws-card').style.setProperty('--c', INK[ink]); const v = $('ws-in').value, m = mine(); $('ws-c').textContent = `${v.length}/${NY.wish}`; $('ws-go').disabled = !W?.l || W.wait || !v.trim() || (m && m.msg === v.trim() && m.st === ink); $('ws-go').textContent = W?.wait ? '거는 중' : m ? '고쳐 걸기' : '걸기'; $('ws-off').hidden = !m; };
const drawW = () => {
  if (ui.busy() !== 'wish' || !W) return; const l = W.l || [], seen = l.filter(o => !MV.hidden(o.id)), gone = l.length - seen.length; $('ws-s').textContent = !W.l ? '쪽지를 불러오는 중이에요' : W.all ? `쪽지 ${W.all}장이 걸려 있어요` : '아직 아무도 걸지 않았어요'; $('ws-l').textContent = mine() ? '내 쪽지예요. 언제든 고칠 수 있어요' : '새해 다짐이나 소원을 써서 나무에 걸어 보세요'; pen(); $('ws-hid').hidden = !gone; $('ws-hid').textContent = `숨긴 사람의 쪽지 ${gone}장은 보이지 않아요`;
  const u = $('ws'); u.textContent = ''; if (W.l && !seen.length) u.append(el('li', 'none', '첫 번째 쪽지를 걸어 보세요!')); seen.forEach(o => { const li = el('li', o.id === net.id ? 'mine' : ''), d = el('div'); li.style.setProperty('--c', INK[o.st] || INK[0]); d.append(el('b', '', o.id === net.id ? `${o.n} (나)` : o.n)); if (net.admin && o.id !== net.id) { const b = el('button', 'rm', '떼기'); b.type = 'button'; b.setAttribute('aria-label', `${o.n}의 쪽지 떼기`); b.onclick = () => sure(b, () => net.unwish(o.id)); d.append(b); } MV.moreBtn(d, o.id, o.n); li.append(el('q', '', o.msg), d); u.append(li); });
};
const sure = (b, f) => { if (b.dataset.sure) { delete b.dataset.sure; f(); return; } b.dataset.sure = 1; const t = b.textContent; b.textContent = '정말 떼기'; setTimeout(() => { if (b.isConnected && b.dataset.sure) { delete b.dataset.sure; b.textContent = t; } }, 4000); };
MV.wishes = () => { if (!E.treeOn(now())) { ui.toast(now() < NY.tree ? '소원 나무는 12월 31일에 열려요' : '소원 나무는 1월 15일까지였어요', 4500); return; } W = { l: null, all: net.wishN, fill: true }; $('ws-in').value = ''; ink = Math.floor(Math.random() * 6); ui.show('wish'); drawW(); $('wish').scrollTop = 0; if (!net.wishes()) $('ws-s').textContent = OFF; };
MV.wishAgain = back => { if (!W) return false; if (back) ui.show('wish'); drawW(); return true; };
$('ws-in').oninput = pen; $('ws-in').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (!$('ws-go').disabled) $('ws-form').requestSubmit(); } };
$('ws-off').onclick = () => sure($('ws-off'), () => { if (W) { W.off = true; net.unwish(net.id); } });
$('ws-form').onsubmit = e => { e.preventDefault(); const v = $('ws-in').value.replace(/\s+/g, ' ').trim(); if (!W || W.wait || !v || MV.hush?.()) return; if (!net.wish(v, ink) && net.why) { ui.toast(net.why, 5000); return; } const me = W; W.wait = true; pen(); setTimeout(() => { if (me.wait) { me.wait = false; net.forget('wish'); if (W === me) { pen(); ui.toast('연결이 느려서 걸지 못했어요. 다시 눌러 주세요', 5000); } } }, 15000); };

/* ---------- 서버의 답 ---------- */
net.onParty = (how, m) => {
  if (how === 'me') { draw(); drawQ(); lab = ''; layBag(); return; } if (how === 'tree') { plant(); return; }
  if (how === 'wishes') { plant(); if (!W) return; const ok = m.ok, was = W.wait; W.l = m.l; W.all = m.all; W.wait = false; const o = mine(); if (W.fill || W.off || (ok && was)) { W.fill = false; if (o) { $('ws-in').value = o.msg; ink = o.st; } else if (W.off) $('ws-in').value = ''; } if (ok && was) { ui.toast('나무에 쪽지를 걸었어요. 꼭 이루어지길 바라요!', 4500); MV.sfx('buy'); $('ws-in').blur(); if (!G.me.seat) G.me.avatar.emote('jump'); } else if (ok && W.off) ui.toast('쪽지를 뗐어요', 3000); W.off = false; drawW(); return; }
  if (how === 'nowish') { if (W) { W.wait = false; pen(); } ui.toast({ time: '소원 나무는 1월 15일까지 볼 수 있어요', mute: '신고가 들어와서 지금은 글쓰기를 쉬고 있어요', empty: '하고 싶은 말을 적어 주세요', soon: '조금 천천히 바꿔 주세요. 20초쯤 뒤에 다시 할 수 있어요' }[m.why] || '걸지 못했어요. 다시 해 주세요', 5000); MV.sfx('no'); return; }
  if (how === 'no') { if (Q) Q.wait = false; drawQ(); if (m.why === 'had') { layBag(); return; } ui.toast(m.why === 'time' ? '새해 잔치는 1월 1일부터 3일까지예요' : '지금은 받을 수 없어요. 조금 뒤에 다시 해 주세요', 5000); return; }
  if (m.w === 'bag') { G.plus?.(`+${m.p}`); MV.sfx(m.all ? 'buy' : 'ok'); if (!G.me.seat) G.me.avatar.emote('jump'); if (m.all) ui.talk('복주머니', `${ALL}개를 모두 찾았어요! 새해에만 받을 수 있는 소품 ‘2027 복주머니’를 선물함으로 보냈어요.`, [['선물함 열기', () => { ui.close(); $('b-gift').click(); }]]); else ui.toast(`복주머니에서 ${m.p}점이 나왔어요! ${m.n} / ${ALL}`, 5000); layBag(); return; }
  if (m.w === 'bow') { G.plus?.(`+${m.p}`); MV.sfx('buy'); ui.talk('부엉 점장', `${WORD[Math.floor(Math.random() * WORD.length)]}. 자, 세뱃돈 ${m.p}점이에요!`, [['고맙습니다', ui.close]]); return; }
  if (m.w === 'quiz') { if (Q) { Q.wait = false; if (Q.l === m.l) Q.fresh = true; } MV.sfx('ok'); if (ui.busy() === 'nyquiz') drawQ(); else ui.toast(`2027 퀴즈 정답! ${m.p}점을 받았어요`, 4500); }
};

/* ---------- 매 프레임 ---------- */
let wait = 0, stay = 0, at = '', asked = new Set(); MV.steps.push((dt, Z, mode) => {
  if (mode !== 'play' || !net.id) { pill.hidden = true; quiet = 0; if (bigK) flash(''); return; } show(dt, Z); daily(dt); if ((wait -= dt) <= 0) { wait = .25; label(); layBag(); plant(); if (ui.busy() === 'party' && showing(now()) !== was && was) draw(); }
  const t = performance.now() / 1000; if (P) { P.body.position.y = .34 + Math.sin(t * 2.1) * .09; P.body.rotation.y = Math.sin(t * .8) * .5; P.ring.scale.setScalar(1 + Math.sin(t * 3) * .09); P.glint.rotation.y = t * .9; }
  if (at !== `${Z.id}${V.town}`) { at = `${Z.id}${V.town}`; stay = 0; } if (P && Z === V && !ui.busy() && (stay += dt) > 9 && !asked.has(P.n) && !showing(now()) && !$('toast').classList.contains('on')) { asked.add(P.n); ui.toast(`이 섬에도 복주머니가 숨어 있어요. 힌트: ${hint(P.n)}`, 6000); }
});
MV.nyTest = { rows, calc, quizOf, get Q() { return Q; }, get P() { return P; }, BAG };
})();
