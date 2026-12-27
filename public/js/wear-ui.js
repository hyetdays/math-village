/* 옷가게와 미용실에서 고르는 판, 가게 주인, 그리고 옷장. 파는 것은 src/wear.js, 모양은 js/wear.js, 건물은 js/wearshops.js, 가게 안은 js/shoprooms.js에 있습니다.
 * mode: cl 옷가게, hr 미용실(가게 안에서만. 방이 보이는 판이 뜨고, 고르는 대로 내 캐릭터에 바로 입혀 봅니다), me 옷장(산 것만, 어디서나) */
(() => {
const MV = window.MV, { net, ui } = MV, { WEAR, DYES, kindOf, sells } = MV.WEAR, G = MV.game, $ = id => document.getElementById(id); if (!G) return; const V = G.village, PI = Math.PI, el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, won = n => n.toLocaleString('ko-KR'), J = (w, a, b) => w + MV.josa(w, a, b), to = w => { const c = (w.charCodeAt(w.length - 1) - 0xac00) % 28; return w + (c && c !== 8 ? '으로' : '로'); }, NAME = { cl: '옷가게', hr: '미용실' };
let mode = 'cl', k = 'cl', shop = 1, pick = 0, hc = 0, tc = 0, turn = 0, busy = false, note = '', group = 0; const box = $('wear'), tray = () => box.classList.contains('tray') && ui.busy() === 'wear';
const mine = () => net.me.look || G.me.avatar.look, has = i => !i || net.cw[k].includes(i), on = i => mine()[k] === i, all = () => WEAR[k].map((o, i) => i), others = () => all().filter(i => WEAR[k][i].i && !has(i) && !sells(k, i, shop)), here = () => all().find(i => WEAR[k][i].i === kindOf(shop));
/* 판 위쪽의 종류. 옷은 옷걸이마다, 머리는 한꺼번에 */
const groups = () => { const own = all().filter(has), far = others(), l = k === 'cl' ? MV.RACKS.map(r => ({ n: r.n, l: r.l })) : [{ n: '머리 모양', l: all().filter(i => !WEAR[k][i].i) }]; l.push({ n: '이 섬에서만', l: [here()] }, { n: k === 'cl' ? '내 옷' : '내 머리', l: own }); if (far.length) l.push({ n: '다른 섬에서만', l: far }); return l; };
const goods = () => (mode === 'me' ? all().filter(has) : (groups()[group] || groups()[0]).l);
/* 내 캐릭터에 입혀 본 작은 그림 */
const shot = (o, ry, w) => { const l = MV.cleanLook({ ...mine(), ...o }); return MV.shot(`wr${JSON.stringify(l)}${ry}/${w}`, () => { const v = new MV.Avatar(l); v.update(.001, 0, false); v.eyes.scale.y = 1; v.root.rotation.y = ry + .3; return v.root; }, w, w, .14); };
let wait = [], waitT = 0; const paint = () => { waitT = 0; const end = performance.now() + 14; while (wait.length && performance.now() < end) { const [img, o] = wait.shift(); if (img.isConnected) img.src = shot(o, 0, 150); } if (wait.length) waitT = setTimeout(paint, 16); }, lazy = (img, o) => { wait.push([img, o]); waitT ||= setTimeout(paint, 0); };
const wearing = () => (k === 'hr' ? { hr: pick, hc } : { cl: pick, top: tc });
/* 가게 안에서는 진짜 캐릭터에 입혀 봅니다. 사지 않고 판을 닫으면 원래 모습으로 돌아옵니다 */
let tried = ''; const live = l => { const s = JSON.stringify(l); if (s === tried) return; tried = s; G.me.avatar.set(l); }, big = () => { if (tray()) live(MV.cleanLook({ ...mine(), ...wearing() })); else $('wr-pic').src = shot(wearing(), turn * PI / 2, 340); };
const list = () => {
  wait = []; const cell = (i, far) => { const o = WEAR[k][i], li = el('li'), b = el('button', has(i) ? 'own' : ''), im = el('img'); b.type = 'button'; b.dataset.i = i; im.alt = ''; b.setAttribute('aria-pressed', i === pick); lazy(im, k === 'hr' ? { hr: i, hc } : { cl: i, top: tc }); b.append(im, el('b', '', o.n), el('span', '', on(i) ? (k === 'hr' ? '지금 머리' : '입는 중') : has(i) ? (tray() ? '내 것' : '내 옷장에 있어요') : far ? MV.isle(o.i).n : `${won(o.p)}점`)); if (o.i && mode === 'me') b.append(el('em', '', MV.isle(o.i).n)); b.onclick = () => { pick = i; note = ''; [...box.querySelectorAll('li button')].forEach(q => q.setAttribute('aria-pressed', q === b)); MV.sfx('pop'); now(); }; li.append(b); return li; };
  const L = $('wr-l'), t = $('wr-g'); L.textContent = $('wr-o').textContent = ''; $('wr-oh').textContent = ''; goods().forEach(i => L.append(cell(i, !has(i) && !sells(k, i, shop)))); t.textContent = '';
  if (mode !== 'me') groups().forEach((g, i) => { const b = el('button', '', g.n); b.type = 'button'; b.role = 'tab'; b.setAttribute('aria-selected', i === group); b.onclick = () => { group = i; if (!g.l.includes(pick)) pick = g.l.includes(mine()[k]) ? mine()[k] : g.l[0]; note = ''; draw(); MV.sfx('pop'); L.scrollLeft = 0; }; t.append(b); });
  t.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
};
const now = () => {
  if (ui.busy() !== 'wear') return; const o = WEAR[k][pick], cash = net.cash(), go = $('wr-go'), msg = $('wr-m'), same = on(pick) && (k === 'cl' ? mine().top === tc : !pick || mine().hc === hc), what = k === 'cl' ? '입기' : '이 머리로 하기'; $('wr-n').textContent = o.n; $('wr-d').textContent = o.d; big();
  dyes(); $('wr-dye').hidden = k === 'hr' && !pick; [...$('wr-dye').children].forEach((b, i) => b.setAttribute('aria-pressed', i === (k === 'hr' ? hc : tc))); const cap = mine().acc; let t = note; go.disabled = busy;
  if (has(pick)) { go.textContent = same ? (k === 'cl' ? '지금 입고 있어요' : '지금 이 머리예요') : on(pick) ? '이 색으로 바꾸기' : what; go.disabled = busy || same; go.onclick = () => send(() => (k === 'cl' ? net.dress([pick, mine().hr, mine().hc], tc) : net.dress([mine().cl, pick, hc]))); }
  else if (!sells(k, pick, shop) || mode === 'me') { const n = Array.from({ length: MV.openIsles(net.homes.keys()) }, (_, i) => i + 1).find(n => sells(k, pick, n)); go.textContent = `${to(MV.isle(n).n)} 가기`; t ||= `${MV.isle(n).n} ${NAME[k]}에서만 ${won(o.p)}점에 팔아요`; go.onclick = () => { ui.close(); after(); const f = () => G.sail(n, 'q' + MV.MORE[MV.design(n).id - 1].findIndex(q => q.wear === k)); f(); }; }
  else { go.textContent = `${won(o.p)}점 내고 ${what}`; if (cash < o.p) { go.disabled = true; t ||= `지갑에 ${won(o.p - cash)}점이 더 있으면 살 수 있어요`; } go.onclick = () => send(() => net.buyWear(shop, k, pick, k === 'hr' ? hc : undefined, k === 'cl' ? tc : undefined)); }
  if (!t && k === 'hr' && pick && MV.hatOn(cap)) t = `지금 쓴 ${J(MV.LOOK.acc[cap], '을', '를')} 벗으면 머리 모양이 다 보여요`; msg.textContent = t;
  $('wr-s').textContent = mode === 'me' ? '산 옷과 머리는 언제 어디서나 무료로 바꿀 수 있어요' : `지갑에 ${won(cash)}점 있어요`;
};
let slow = 0; const send = f => { busy = true; note = ''; now(); clearTimeout(slow); slow = setTimeout(() => { if (busy) { busy = false; now(); } }, 9000); if (!f()) { busy = false; note = net.why || '연결을 확인해 주세요'; now(); } };
const draw = () => { $('wr-h').textContent = mode === 'me' ? '내 옷장' : k === 'cl' ? '옷 고르기' : '머리 고르기'; $('wr-tab').hidden = mode !== 'me'; [...$('wr-tab').children].forEach(b => b.setAttribute('aria-selected', b.dataset.k === k)); $('wr-t').textContent = '새 옷은 섬마다 있는 옷가게에서, 새 머리는 미용실에서 살 수 있어요. 섬마다 그 섬에서만 파는 것이 하나씩 있어요.'; list(); now(); };
const start = () => { const l = mine(); hc = l.hc; tc = l.top; turn = 0; busy = false; note = ''; pick = l[k]; if (mode === 'cl') { const g = goods(); if (!g.includes(pick)) pick = g[0]; } };
/* g: 옷걸이의 번호(3은 이 섬에서만 파는 옷) */
MV.wearOpen = (m, g = 0) => { mode = m; k = m === 'hr' ? 'hr' : 'cl'; shop = m === 'me' ? V.town : G.me.zone.hall || V.town; group = g; box.classList.toggle('tray', m !== 'me'); tried = ''; ui.show('wear'); start(); draw(); box.scrollTop = 0; box.querySelector('.ticket').scrollTop = 0; $('wr-l').scrollLeft = 0; if (m === 'cl') { G.me.goal = null; G.me.v = 0; face0 = G.me.ry; } };
$('wr-tab').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.k === k) return; k = b.dataset.k; start(); draw(); MV.sfx('pop'); }; $('wr-turn').onclick = () => { turn++; big(); MV.sfx('pop'); };
/* 색 고르기: 옷은 옷 색, 머리는 머리 색. 둘 다 무료 */
let dyeK = ''; const dyes = () => { if (dyeK === k) return; dyeK = k; const D = $('wr-dye'), l = k === 'hr' ? DYES : MV.LOOK.top.map((c, i) => [MV.COLORS.top[i], c]); D.textContent = ''; D.setAttribute('aria-label', k === 'hr' ? '머리 색' : '옷 색'); l.forEach(([n, c], i) => { const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', n); b.title = n; b.style.setProperty('--c', c || 'conic-gradient(#c98f5a,#f4d9b0,#8d6a55,#f0a35e,#a9b7c9,#c98f5a)'); b.onclick = () => { if (k === 'hr') hc = i; else tc = i; note = ''; now(); list(); MV.sfx('pop'); }; D.append(b); }); };

/* ---------- 가게 안 ---------- */
let was = false, face0 = 0, spin = 0, inShop = null, tag = null, sayT = 0, sat = 0, snip = 0; const say = (t, s = 5) => { tag?.say(t); sayT = s; }, keep = () => G.me.zone.keeper;
/* 판이 닫히면: 입어 보던 것을 되돌리고, 미용실에서는 의자에서 일어납니다 */
const after = () => { if (!was) return; was = false; document.body.classList.remove('fitting'); live(mine()); tried = ''; if (G.me.seat?.salon) { G.me.zone.chairs[G.me.seat.salon - 1].rotation.y = 0; G.stand(); } };
/* 카메라: 옷가게에서는 내 앞모습, 미용실에서는 거울 */
MV.fitCam = (w, h, tall) => {
  if (!tray()) return null; const r = box.querySelector('.ticket').getBoundingClientRect(), side = w > 640 && w > h, aw = side ? r.left : w, ah = side ? h : Math.max(120, r.top), fov = 34 + 12 * tall, tn = Math.tan(fov * PI / 360), far = (W, H) => Math.max(H / (2 * tn * ah / h), W / (2 * tn * aw / h)), me = G.me, o = { fov, ox: side ? (w - r.left) / 2 : 0, oy: side ? 0 : (h - r.top) / 2 };
  if (k === 'cl') { const d = far(2.3, 2.75); return { ...o, look: [me.x, 1.12, me.z], eye: [me.x + d * .1, 1.75, me.z + d] }; }
  const { bz, SX, SZ } = MV.SALON, cx = SX[(me.seat?.salon || 2) - 1], back = SZ - bz, d = far(2.5, 2.15), ez = Math.max(3.4, d), ex = .86 * (ez + back) / (back * 2), u = back / (ez + back); return { ...o, look: [cx + ex * u, 1.78 + .7 * u, bz], eye: [cx + ex, 2.48, bz + ez] };
};
const talk = () => { const Z = G.me.zone, q = keep(); if (!q) return; const kk = Z.wear, i = MV.WEAR.WEAR[kk].findIndex(o => o.i === kindOf(Z.hall)), o = WEAR[kk][i], got = net.cw[kk].includes(i); q.avatar.emote('wave');
  if (kk === 'cl') ui.talk(q.name, `어서 와요! 옷걸이를 누르면 거기 걸린 옷을 입어 볼 수 있어요. 옷에 새긴 기호는 그대로고, 옷 색은 무료로 바꿔 드려요. ${got ? `‘${o.n}’${MV.josa(o.n, '은', '는')} 벌써 가지고 있네요. 정말 잘 어울려요!` : `우리 가게에서만 파는 옷은 ‘${o.n}’${MV.josa(o.n, '이에요', '예요')}. ${won(o.p)}점이에요.`}`, [[`${o.n} 입어 보기`, () => { ui.close(); MV.wearOpen('cl', 3); }]]);
  else ui.talk(q.name, `반가워요! 거울 앞 의자를 누르면 앉아서 머리를 고를 수 있어요. 거울을 보면서 천천히 골라 봐요. ${got ? `‘${o.n}’${MV.josa(o.n, '은', '는')} 벌써 해 봤네요!` : `우리 미용실에서만 하는 머리는 ‘${o.n}’${MV.josa(o.n, '이에요', '예요')}. ${won(o.p)}점이에요.`} 머리 색은 무료로 바꿔 드려요.`, [['의자에 앉기', () => { ui.close(); const s = Z.seats.filter(s => s.salon).sort((a, b) => Math.abs(a.x - G.me.x) - Math.abs(b.x - G.me.x)).find(s => ![...G.others.values()].some(o => o.zid === Z.id && o.d.sit && Math.hypot(o.d.x - s.x, o.d.z - s.z) < .5)); if (s) { group = 0; G.sit(s); } else ui.toast('지금은 의자가 다 찼어요. 조금만 기다려 주세요', 4000); }]]); };
MV.keeperTalk = talk;
MV.wearHello = Z => { inShop = Z; const q = Z.keeper, n = net.me.n || '친구'; q.x = q.hx; q.z = q.hz; q.tx = q.hx; q.tz = q.hz; tag ||= G.tag('', 'boss'); tag.b.textContent = q.name; setTimeout(() => { if (G.me.zone !== Z) return; q.avatar.emote('wave'); say(Z.wear === 'cl' ? `어서 와요, ${n}님! 옷걸이를 눌러 입어 보세요` : `어서 와요, ${n}님! 거울 앞 의자를 눌러 앉아 보세요`, 7); }, 600); };
const PRAISE = { cl: ['와, 정말 잘 어울려요!', '맞춤옷 같은데요?', '거울 앞에서 한 바퀴 돌아 봐요!'], hr: ['다 됐어요! 정말 멋져요', '이 머리, 딱이네요!', '거울 좀 봐요. 잘 어울리죠?'] };
/* 물건을 누르면 그 앞으로 걸어가서 저절로 고르는 판이 열립니다 */
let aimAt = null; MV.taps.push(ray => { const Z = G.me.zone; if (!Z.wear || ui.busy()) return false; let best = null, bd = 1e9; Z.hits.forEach(q => { const p = ray.ray.intersectBox(q.box, new window.THREE.Vector3()); if (p) { const d = p.distanceTo(ray.ray.origin); if (d < bd) { bd = d; best = q; } } }); if (!best) return false; Z.seats.forEach(s => { const p = new window.THREE.Vector3(s.x, .7, s.z), l = p.distanceTo(ray.ray.origin); if (ray.ray.distanceToPoint(p) < .6 && l < bd) best = null; }); if (!best) return false; if (G.me.seat) G.stand(); aimAt = { q: best.spot, t: 0, z: Z }; G.me.goal = { x: best.spot.x, z: best.spot.z, t: 0 }; MV.sfx('pop'); return true; });
MV.steps.push((dt, Z, m) => {
  const q = Z.wear ? Z.keeper : null; if (sayT > 0 && (sayT -= dt) <= 0) tag?.say(''); if (tag) G.place(tag, q ? q.x : 0, q ? MV.headTop(q.avatar.look) : 0, q ? q.z : 0, !!q && m === 'play' && !(tray() && k === 'hr'));
  if (tag?.on && sayT > 0) { const w = tag.p.offsetWidth / 2 + 8; tag.p.style.translate = `${Math.max(0, w - tag.px) - Math.max(0, tag.px + w - innerWidth)}px ${Math.max(0, 8 - (tag.py - tag.d.offsetHeight))}px`; }   // 말풍선이 화면 밖으로 나가지 않게
  if (!Z.wear) { document.body.classList.remove('fitting'); aimAt = null; if (was) after(); return; }
  /* 가게 주인: 미용실에서는 앉은 손님 곁으로 걸어옵니다 */
  const s = G.me.seat?.salon ? G.me.seat : null; if (Z.wear === 'hr') { q.tx = s ? s.x - .98 : q.hx; q.tz = s ? s.z + .12 : q.hz; } const dx = q.tx - q.x, dz = q.tz - q.z, l = Math.hypot(dx, dz), v = Math.min(3, l * 5); if (l > .02) { q.x += dx / l * Math.min(l, v * dt); q.z += dz / l * Math.min(l, v * dt); } const near = Math.hypot(G.me.x - q.x, G.me.z - q.z), aimY = l > .25 ? Math.atan2(dx, dz) : s ? PI / 2 + .25 : near < 4.5 ? Math.atan2(G.me.x - q.x, G.me.z - q.z) : q.hry; q.ry = MV.angLerp(q.ry, aimY, 1 - Math.exp(-dt * 6)); q.root.position.set(q.x, 0, q.z); q.root.rotation.y = q.ry; q.avatar.update(dt, l > .05 ? v : 0, false);
  if (snip > 0) { const b = Math.floor(snip * 5); snip -= dt; if (Math.floor(snip * 5) !== b) MV.play([[2600, 0, .03, .05, 'square'], [1900, .035, .03, .04, 'square']]); }
  if (aimAt) { const d = Math.hypot(G.me.x - aimAt.q.x, G.me.z - aimAt.q.z); aimAt.t += dt; if (aimAt.z !== Z || (!G.me.goal && d > .5) || aimAt.t > 6) aimAt = null; else if (d < .45 && !ui.busy()) { const f = aimAt.q.run; aimAt = null; G.me.goal = null; f(); } }
  /* 의자에 앉으면 잠시 뒤 머리를 고르는 판이 열립니다 */
  if (s && !ui.busy() && !was) { sat += dt; if (sat > .45) { sat = 0; MV.wearOpen('hr', group); } } else if (!s) { sat = 0; if (Z.wear === 'hr') group = 0; }
  document.body.classList.toggle('fitting', tray()); if (tray()) { was = true; spin += (turn * PI / 2 - spin) * (1 - Math.exp(-dt * 9)); if (k === 'cl') { const e = 1 - Math.exp(-dt * 7); G.me.x += (0 - G.me.x) * e; G.me.z += (.55 - G.me.z) * e; G.me.ry = spin + .12; } else if (s) { G.me.ry = s.ry + spin; Z.chairs[s.salon - 1].rotation.y = spin; } } else { spin = 0; if (was) after(); }
});
net.onWear = (how, m) => {
  if (how === 'me') { if (ui.busy() === 'wear' && !busy) now(); return; }
  busy = false; if (how === 'ok') {
    const l = net.me.look, kk = m.k === 'hr' ? 'hr' : 'cl', shopIn = G.me.zone.wear === kk && tray(); if (ui.look) Object.assign(ui.look, l); tried = ''; if (shopIn) tried = JSON.stringify(MV.cleanLook(l)); G.me.avatar.set(l); if (!G.me.seat) G.me.avatar.emote('jump'); MV.sfx(m.p ? 'buy' : 'pop'); if (m.p) setTimeout(() => MV.sfx('ok'), 260); ui.money();
    if (shopIn) { const q = keep(), p = PRAISE[kk]; if (kk === 'hr') { snip = 1.5; q.avatar.emote('drum'); say('싹둑싹둑…', 1.6); setTimeout(() => say(p[Math.floor(Math.random() * 3)], 5), 1700); } else { q.avatar.emote('jump'); say(p[Math.floor(Math.random() * 3)], 5); } }
    if (ui.busy() === 'wear') { draw(); if (m.p) $('wr-m').textContent = kk === 'hr' ? '새 머리가 잘 어울려요!' : '새 옷이 잘 어울려요!'; } else if (m.p) ui.toast(`${J(WEAR[kk][l[kk]].n, '을', '를')} 샀어요!`, 4000); return;
  }
  note = { poor: '지갑의 점수가 모자라요', where: `${NAME[k]} 안에서 살 수 있어요`, gone: '이 가게에서는 팔지 않아요' }[m.why] || '하지 못했어요. 다시 해 주세요'; if (ui.busy() === 'wear') now(); else ui.toast(note, 5000);
};
})();
