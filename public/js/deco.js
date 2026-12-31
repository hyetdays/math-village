/* 집 짓기 창과 집 꾸미기 */
(() => {
const MV = window.MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const { net, ui } = MV, won = n => `${n.toLocaleString('ko-KR')}점`, home = () => net.me.home;

/* 지갑 표시 */
ui.money = () => { const c = won(net.cash()); $('m-cash').textContent = `지갑 ${c}`; $('dc-cash').textContent = `지갑 ${c}`; if (MV.deco.on && !MV.deco.hold) draw(); if (ui.busy() === 'build') drawBuild(); };

/* ---------- 집 짓기 ---------- */
let B = null;
ui.build = plot => {
  const h = home(); B = { plot, k: h ? h.k : 0, wl: h ? h.wl : 0, rf: h ? h.rf : 0 };
  $('bd-h').textContent = h && h.plot ? '내 집 고치기' : `${MV.lotName(plot)}에 집 짓기`; $('bd-tip').hidden = !(h && h.plot && net.move); types(); drawBuild(); ui.show('build');
};
const dots = (id, list, key, name) => { const b = $(id); b.textContent = ''; list.forEach((c, i) => { const n = el('button'); n.type = 'button'; n.style.setProperty('--c', c); n.setAttribute('aria-label', `${name} ${i + 1}`); n.setAttribute('aria-pressed', B[key] === i); n.onclick = () => { B[key] = i; drawBuild(); }; b.append(n); }); };
/* 지금 지을 수 있는 집인가요? 지어 본 적 있는 모양은 계절이 지나도 다시 고를 수 있습니다. */
const canHouse = i => { const h = home(), M = MV.HOMES[i]; return (h?.hs || []).includes(i) || !MV.GONE.includes(i) && MV.inMonths(M.s, MV.monthOf(Date.now() + MV.clockGap)); }, costOf = i => Math.max(0, MV.HOMES[i].p - MV.paidHome(home()));
/* 집 고르는 칸. 그림은 하나씩 차례로 그려서 창이 멈칫하지 않게 합니다. */
let picT = 0; const types = () => {
  const t = $('bd-types'), all = MV.HOMES.map((m, i) => i).filter(i => !MV.GONE.includes(i) || canHouse(i)), now = all.filter(i => MV.HOMES[i].s && canHouse(i)), later = all.filter(i => MV.HOMES[i].s && !canHouse(i)), S = MV.HOMES.find(m => m.s && MV.inMonths(m.s)), wait = []; t.textContent = '';
  const group = (title, note, l) => { if (!l.length) return; const g = el('h3', '', title); if (note) g.append(el('small', '', note)); t.append(g); l.forEach(i => { const m = MV.HOMES[i], n = el('button'), pic = el('img'); n.type = 'button'; n.dataset.k = i; pic.alt = ''; n.append(pic, el('b', '', m.n), el('em')); if (m.up) n.append(el('i', '', '2층')); n.onclick = () => { const H = MV.HAN[i], was = MV.HAN[B.k]; if (H && home()?.k !== i) { B.own ||= [B.wl, B.rf]; B.wl = H.wl; B.rf = H.rf; } else if (was && B.own) { [B.wl, B.rf] = B.own; B.own = 0; } /* 한국식 집은 어울리는 색으로 먼저 보여 줍니다 */ B.k = i; drawBuild(); if ($('bd-pic').getBoundingClientRect().top < 0) $('build').scrollTo({ top: 0, behavior: 'smooth' }); MV.sfx('pop'); }; t.append(n); wait.push([pic, i]); }); };
  group('계절 한정 집', '한 번 지은 모양은 계절이 지나도 쓸 수 있어요', now); const usual = all.filter(i => !MV.HOMES[i].s && !MV.HOMES[i].lux && !MV.HAN[i]), low = (a, b) => MV.HOMES[a].p - MV.HOMES[b].p; group('1층집', '', usual.filter(i => !MV.HOMES[i].up).sort(low)); group('2층집', '계단으로 올라가서 2층도 꾸며요', usual.filter(i => MV.HOMES[i].up).sort(low)); group('한국식 집', `돌담과 장독대가 있어요. 대감댁과 궁궐은 한 층에 소품을 ${MV.LUX_PUT}개까지 놓아요`, all.filter(i => MV.HAN[i]).sort(low)); group('초호화 저택', `방이 아주 넓고, 한 층에 소품을 ${MV.LUX_PUT}개까지 놓아요`, all.filter(i => MV.HOMES[i].lux && !MV.HAN[i])); group('다음 계절에 만나요', '', later);
  clearTimeout(picT); const next = () => { const w = wait.shift(); if (!w || ui.busy() !== 'build' && ui.busy()) return; w[0].src = MV.shot('house' + w[1], () => MV.buildOut(MV.HAN[w[1]] ? { k: w[1], wl: MV.HAN[w[1]].wl, rf: MV.HAN[w[1]].rf } : { k: w[1], wl: [0, 1, 2, 3, 4, 4, 0, 5, 2, 3, 4, 4, 4, 1, 4, 4, 1, 4, 0, 3, 4, 2, 4, 0, 4][w[1]], rf: [0, 0, 1, 4, 0, 2, 4, 1, 0, 0, 3, 0, 0, 0, 1, 4, 2, 0, 4, 0, 1, 0, 3, 2, 1][w[1]] }), 200, 168, .3); picT = setTimeout(next, 16); }; picT = setTimeout(next, 120);
};
const drawBuild = () => {
  B.sure = -1;
  const h = home(), cash = net.cash(), M = MV.HOMES[B.k], cost = costOf(B.k), go = $('bd-go'), same = h && h.plot === B.plot && h.k === B.k && h.wl === B.wl && h.rf === B.rf, taken = !(h && h.plot) && net.homes.get(B.plot), can = canHouse(B.k);
  $('bd-pic').src = MV.shot('', () => MV.buildOut({ k: B.k, wl: B.wl, rf: B.rf }), 520, 380, .3); $('bd-cash').textContent = `지갑에 ${won(cash)} 있어요`; $('bd-n').textContent = M.n;
  const sz = M.room[0] * M.room[1]; $('bd-d').textContent = MV.HOUSE_SAY?.[B.k] ? `${MV.HOUSE_SAY[B.k]}. ${M.lux ? '1층과 2층 모두 궁전처럼 넓어요' : M.up ? '계단으로 2층에 올라가요' : '방 하나를 넉넉하게 꾸며요'}` : `${M.up ? '계단이 있는 2층집, ' : ''}${sz < 60 ? '아늑한 방' : sz < 100 ? '넉넉한 방' : '아주 넓은 방'}${M.s ? `, ${M.s[0]}월부터 ${M.s[1]}월까지만 지을 수 있어요` : ''}`;
  $('bd-types').querySelectorAll('button').forEach(n => { const i = +n.dataset.k, c = costOf(i), m = MV.HOMES[i], ok = canHouse(i), e = n.querySelector('em'); n.disabled = !ok; n.setAttribute('aria-pressed', B.k === i); e.textContent = !ok ? `${m.s[0]}월에 나와요` : h && i === h.k ? '지금 집' : c ? h ? `${won(c)} 더` : won(c) : '무료로 바꾸기'; e.className = ok && c > cash ? 'poor' : ''; });
  dots('bd-wall', MV.WALLS, 'wl', '벽 색'); dots('bd-roof', MV.ROOFS, 'rf', '지붕 색');
  const all = h && h.k !== B.k ? MV.refit(h, B.k) : null, lost = all?.lost || 0, away = !all ? 0 : [h.put, h.put2 || []].flat().filter(p => MV.PETS[p[0]]).length - [all.put, all.put2].flat().filter(p => MV.PETS[p[0]]).length, left = lost - away; $('bd-fit').hidden = !lost; $('bd-fit').textContent = [left && `새 방에 맞지 않는 소품 ${left}개는 보관함에 넣어 둘게요. 사라지지 않아요.`, away && `동물 친구 ${away}마리는 잠깐 산책을 나가요. ‘동물 친구’에서 다시 부를 수 있어요.`].filter(Boolean).join(' ');
  go.disabled = !can || same || cost > cash || !!taken; go.textContent = taken ? '방금 다른 집이 지어졌어요' : !can ? '지금은 지을 수 없는 집이에요' : cost > cash ? `${won(cost - cash)} 더 모아야 해요` : same ? '바꾼 것이 없어요' : !h ? `${won(cost)} 내고 짓기` : !h.plot ? cost ? `${won(cost)} 내고 여기에 짓기` : '여기로 옮겨 짓기' : cost ? `${won(cost)} 더 내고 바꾸기` : h.k !== B.k ? '이 집으로 바꾸기' : '색 바꾸기';
};
$('bd-go').onclick = () => {
  /* 많이 비싼 집은 잘못 누르지 않게 한 번 더 묻습니다 */
  if (costOf(B.k) >= 1000 && B.sure !== B.k) { B.sure = B.k; $('bd-go').textContent = `정말 지을까요? 한 번 더 누르면 ${won(costOf(B.k))}을 내요`; MV.sfx('pop'); return; }
  const h = home(), fresh = !h || !h.plot, next = { own: {}, put: [], put2: [], put3: [], wp: 'w0', fl: 'f0', wp2: 'w0', fl2: 'f0', wp3: 'w0', fl3: 'f0', ...(h || {}), k: B.k, wl: B.wl, rf: B.rf, st: fresh || h.k !== B.k ? 1 : h.st, hs: [...(h?.hs || []), B.k] }; if (fresh) { next.plot = B.plot; next.t = Date.now(); if (net.homes.get(B.plot)) { drawBuild(); return; } }
  if (h && h.k !== B.k) { const { put, put2 } = MV.refit(h, B.k); Object.assign(next, { put, put2 }); }
  if (!MV.game.build(next, fresh || h.k !== B.k ? B.plot : 0)) { if (net.why) ui.toast(net.why, 5000); drawBuild(); return; } ui.close(); MV.sfx('buy'); setTimeout(() => MV.sfx('ok'), 260); ui.toast(MV.HOMES[B.k].lux ? `축하해요! ${MV.HOMES[B.k].n}의 주인이 되었어요. 안으로 들어가 보세요!` : fresh ? '집이 지어졌어요! 문으로 들어가 꾸며 보고, 표지판에서 집 이름도 지어 보세요' : h.k !== B.k ? MV.HOMES[B.k].up ? '새 집이에요! 안에 들어가면 2층으로 가는 계단이 있어요' : '새 집으로 바꿨어요!' : '집을 새로 고쳤어요', 5000);
};

/* ---------- 꾸미기 ---------- */
let Z = null, cat = 's'; const D = MV.deco = { on: false, hold: null, face: 0 };   // face: 지금 보는 벽(0 정면, 1 왼쪽, 3 오른쪽). 카메라가 읽습니다
const bag = () => MV.ITEMS.filter(i => !i.paper && !i.pet && MV.stock(home(), i.id) > 0);
let hint = 0; try { hint = +localStorage.getItem('math-village-deco') || 0; } catch {}
D.open = zone => { MV.game.decoFit(); if (hint < 2) { hint++; try { localStorage.setItem('math-village-deco', hint); } catch {} setTimeout(() => { if (D.on) ui.toast(MV.touch ? '두 손가락을 벌리면 크게 보여요. 크게 본 다음 끌면 여기저기 둘러볼 수 있어요' : '마우스 휠로 크게 볼 수 있어요. 크게 본 다음 끌면 여기저기 둘러볼 수 있어요', 6500); }, 700); } Z = zone; D.on = true; cat = 's'; $('deco').hidden = false; document.body.classList.add('decorating'); draw(); bar(); facing(0); $('dc-list').scrollTop = 0; };
D.close = () => { if (!D.on) return; cancel(); D.on = false; $('deco').hidden = true; document.body.classList.remove('decorating'); document.activeElement?.blur?.(); facing(0); MV.game.turnTo(0); };
/* 옆벽 보기: 옆벽은 정면에서 비스듬히 보여서, 그쪽으로 돌아서 봅니다 */
const facing = r => { D.face = r; $('dc-view').hidden = !D.on || !!D.hold; $('dc-view').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === r)); };
$('dc-view').querySelectorAll('button').forEach(b => { b.onclick = () => { MV.game.decoFit(); facing(+b.dataset.r); MV.sfx('pop'); b.blur(); }; });
$('b-deco').onclick = () => { if (D.on) D.close(); else D.open(MV.game.me.zone); }; $('dc-x').onclick = D.close;
/* 칸: 's'는 계절 상품, 숫자는 늘 파는 것, 'bag'은 보관함 */
const TABS = [['s', '계절 상품'], ...MV.TABS, ['bag', '보관함']];
TABS.forEach(([key, t]) => { const b = el('button', key === 's' ? 'season' : '', t); b.type = 'button'; b.onclick = () => { cat = key; draw(); $('dc-list').scrollTop = 0; }; $('dc-tabs').append(b); });
/* 지금 가게에 있는 계절 상품과 이번 계절에 곧 나올 것. 새로 나온 것이 앞에 옵니다. */
MV.seasonGoods = f => { const l = MV.ITEMS.filter(i => i.s && (!f || f(i))), a = l.filter(i => MV.onSale(i)); return [...a.filter(i => MV.isNew(i)), ...a.filter(i => !MV.isNew(i)), ...l.filter(i => MV.soon(i))]; };
MV.seasonNote = () => { return el('p', 'note', `${MV.SEASONS[MV.season()].m[1]}월까지만 팔아요. 산 것은 계속 쓸 수 있어요.`); };
MV.seasonMark = (b, it) => { if (MV.soon(it)) { b.disabled = true; b.classList.add('soon'); b.lastChild.className = ''; b.lastChild.textContent = `${it.s[0]}월에 나와요`; } else if (MV.isNew(it) || MV.fresh(it)) b.append(el('i', 'new', '새 상품')); };
/* 주소로 다른 계절을 미리 보는 중이면 살 수 없습니다 */
MV.canBuy = it => MV.inMonths(it.s, MV.monthOf(Date.now() + MV.clockGap)); MV.notNow = it => it.s[0] > 12 ? '새해 잔치에서만 받을 수 있는 소품이에요' : `${it.s[0]}월부터 ${it.s[1]}월까지만 파는 상품이에요`;
const draw = () => {
  const h = home(), cash = net.cash(); if (!h) return; [...$('dc-tabs').children].forEach((b, i) => { const key = TABS[i][0]; b.setAttribute('aria-pressed', key === cat); if (key === 'bag') b.textContent = `보관함 ${bag().reduce((s, x) => s + MV.stock(h, x.id), 0)}`; if (key === 's') b.textContent = `${MV.SEASONS[MV.season()].n} 상품`; });
  const L = $('dc-list'), list = cat === 'bag' ? bag() : cat === 's' ? MV.seasonGoods() : MV.ITEMS.filter(i => i.c === cat || (cat === 10 && i.bath) || (cat === 4 && i.s && i.paper && h.own[i.id])).sort((a, b) => (MV.fresh(b) && b.nu) - (MV.fresh(a) && a.nu)); L.textContent = ''; if (cat === 's') L.append(MV.seasonNote());
  if (!list.length) L.append(el('p', 'none', '보관함이 비어 있어요. 놓인 소품을 누르고 보관함에 넣을 수 있어요'));
  /* 집 안 전체의 모습 고르기. 무료이고, 한국식 집은 언제나 한옥 모습입니다 */
  if (cat === 10 && !MV.bathDoor(h)) L.append(el('p', 'note', '‘화장실’을 벽에 달면 문이 생기고, 그 안에 따로 꾸미는 방이 하나 더 생겨요!'));
  if (cat === 4 && Z.floor === 3) { const b = el('button', 'room'), pic = el('img'), used = h.wp3 === 'w0' && h.fl3 === 'f0'; pic.alt = ''; b.type = 'button'; setTimeout(() => { pic.src = MV.shot('room-bath', () => { const g = new THREE.Group(), pl = (w, d, id, y, z, rx) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), MV.surfaceOf(id, w, d)); m.position.set(0, y, z); m.rotation.x = rx; g.add(m); }; pl(5, 4.4, 'room/wall/bath', 2.2, 0, 0); pl(5, 3, 'room/floor/bath', 0, 1.5, -Math.PI / 2); return g; }, 180, 150, .3); }, 30); b.append(pic, el('b', '', '처음 타일'), el('span', used ? 'have' : '', used ? '쓰는 중' : '무료')); b.onclick = () => { if (used) return; cancel(); save({ wp3: 'w0', fl3: 'f0' }); MV.sfx('ok'); draw(); }; L.append(b); }
  else if (cat === 4 && !MV.HAN[h.k]) [[1, '집과 어울리는 방', () => MV.roomShot({ ...h, st: 1 })], [0, '크림색 방', () => MV.shot('room-plain', () => { const g = new THREE.Group(), pl = (w, d, id, y, z, rx) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), MV.surfaceOf(id, w, d)); m.position.set(0, y, z); m.rotation.x = rx; g.add(m); }; pl(5, 4.4, 'w0', 2.2, 0, 0); pl(5, 3, 'f0', 0, 1.5, -Math.PI / 2); return g; }, 180, 150, .3)]].forEach(([st, n, shot]) => {
    const b = el('button', 'room'), pic = el('img'), used = h.st === st && h[Z.K.wp] === 'w0' && h[Z.K.fl] === 'f0'; pic.alt = ''; b.type = 'button'; setTimeout(() => { pic.src = shot(); }, 30 + st * 60); b.append(pic, el('b', '', n), el('span', used ? 'have' : '', used ? '쓰는 중' : '무료'));
    b.onclick = () => { if (used) return; cancel(); save({ st, [Z.K.wp]: 'w0', [Z.K.fl]: 'f0' }); ui.toast(st ? `${MV.HOMES[h.k].n}의 겉모습과 어울리는 방이 됐어요!` : '크림색 방으로 바꿨어요. 언제든지 다시 고를 수 있어요', 4000); MV.sfx('ok'); draw(); }; L.append(b);
  });
  /* 놓지 않은 소품과 쓰지 않는 벽지에는 되파는 단추가 붙습니다 */
  list.forEach(it => {
    const b = el('button'), n = it.paper ? h.own[it.id] || 0 : MV.stock(h, it.id), used = it.paper && h[Z.K[it.paper]] === it.id, pic = el('img'), cost = MV.costNow(it, h), set = !n && it.kit ? MV.kitOf(it, h).map(([id]) => MV.item(id).n) : []; pic.alt = ''; MV.lazyShot(pic, it.id); b.type = 'button';
    b.append(pic, el('b', '', it.n), el('span', n || used || (it.one && h.own[it.id]) ? 'have' : cost > cash ? 'poor' : '', used ? '쓰는 중' : it.one && h.own[it.id] && !n ? '달아 두었어요' : n ? it.paper ? '가지고 있어요' : `보관함에 ${n}개` : won(cost))); if (set.length) b.children[1].append(el('small', '', `${set.join(', ')} 포함`)); if (!n && !used) MV.seasonMark(b, it); b.onclick = () => take(it);
    if ((cat === 'bag' || it.paper) && MV.canSell?.(it.id)) { const w = el('div', 'it'), s = el('button', 'sell', `${won(MV.sellPrice(it))}에 팔기`); s.type = 'button'; s.setAttribute('aria-label', `${it.n} ${won(MV.sellPrice(it))}에 팔기`); s.onclick = () => { cancel(); MV.sellAsk(it.id); }; w.append(b, s); L.append(w); } else L.append(b);
  });
};
/* 이달의 계절 상품 소식은 한 달에 한 번만 알립니다. 업데이트로 늘어난 소품은 ‘새 소식’ 창(news-data.js)에 적습니다 */
MV.goodsNews = () => {
  if (MV.preview || ui.busy() || D.on) return;
  const m = MV.month(), key = `${new Date(Date.now() + MV.clockGap + 324e5).getUTCFullYear()}-${m}`, l = MV.ITEMS.filter(i => MV.isNew(i, m)); try { if (!l.length || localStorage.getItem('math-village-goods') === key) return; localStorage.setItem('math-village-goods', key); } catch { return; }
  ui.toast(`${m}월 새 상품 ${l.length}가지가 나왔어요! ${home()?.plot ? '집 안에서 꾸미기를 눌러 구경해 보세요' : '집을 지으면 들여놓을 수 있어요'}`, 7000); MV.sfx('ok');
};
const free = id => { const [W, H] = Z.size, it = MV.item(id), c = []; if (it.wall) { for (const r of [D.face, ...WALL]) { const p = Z.wallSpot(id, Z.wallMid(r), 0, r); if (p) return [...p, r]; } return [0, 0, 0]; } const v = MV.game.deco, X = v.dz < .97 ? v.look.x + v.pan.x : 0, Y = v.dz < .97 ? v.look.z + v.pan.z : 0, T = MV.deckFree(home()[Z.K.put], id, R => Math.hypot(R.x - X, R.z - Y)); if (T) return T.slice(0, 2); for (let x = 0; x <= W / 2; x += .5) for (let z = 0; z <= H / 2; z += .5) for (const s of [1, -1]) for (const q of [-1, 1]) c.push([x * s, z * q - .5]); c.sort((a, b) => Math.hypot(a[0] - X, a[1] - Y) - Math.hypot(b[0] - X, b[1] - Y));   // 크게 보고 있으면 보고 있는 곳에서 가까운 자리부터
   for (const [x, z] of c) { const [X, Y] = Z.clampTo(id, x, z, 0); if (Z.fits(id, X, Y, 0)) return [X, Y]; } return Z.clampTo(id, 0, 0, 0); };
const take = it => {
  cancel(); const h = home(), have = it.paper ? h.own[it.id] : MV.stock(h, it.id) > 0;
  if (it.paper && h[Z.K[it.paper]] === it.id) { save({ [Z.K[it.paper]]: it.paper === 'wp' ? 'w0' : 'f0' }); ui.toast('처음 모습으로 되돌렸어요'); draw(); return; }
  if (!have && !MV.canBuy(it)) { ui.toast(MV.notNow(it), 4500); MV.sfx('no'); return; }
  if (it.room && Z.floor === 3) { ui.toast('화장실 문은 방으로 돌아가서 달 수 있어요', 4500); return; }
  if (it.one && !have && h.own[it.id]) { const i = h[Z.K.put].findIndex(p => p[0] === it.id); if (i >= 0) { lift(i); see(); } else ui.toast(`화장실은 한 집에 하나예요. 문은 ${Z.floor === 2 ? '1층' : '2층'}에 달려 있어요`, 4500); return; }
  if (!have && MV.costNow(it, h) > net.cash()) { ui.toast(`${won(MV.costNow(it, h) - net.cash())} 더 모으면 살 수 있어요`); MV.sfx('no'); return; }
  if (!it.paper && h[Z.K.put].length >= MV.maxPut(h.k)) { ui.toast(`소품은 ${Z.bay ? '한 층에 ' : ''}${MV.maxPut(h.k)}개까지 놓을 수 있어요`); return; }
  if (it.paper) { D.hold = { id: it.id, idx: -1, fresh: !have, paper: Z.K[it.paper] }; Z.set(Z.owner, { ...h, [Z.K[it.paper]]: it.id }); }
  else { const [x, z, r = 0] = free(it.id); D.hold = { id: it.id, idx: -1, x, z, r, fresh: !have }; } show(); see(); MV.sfx('pop');
};
/* 벽을 도는 차례: 뒷벽, 왼쪽 벽, 오른쪽 벽 */
const WALL = [0, 1, 3];
/* 이미 놓인 소품 들기 */
const lift = i => { const [id, x, z, r] = home()[Z.K.put][i]; D.hold = { id, idx: i, x, z, r, fresh: false }; show(); MV.sfx('pop'); };
/* 크게 보는 중에 들고 있는 소품이 화면 밖이면 그쪽을 봅니다 */
const see = must => { const q = D.hold; if (!q || q.paper) return; const it = MV.item(q.id), [W, H] = Z.size; if (it.wall) MV.game.decoSee(q.r === 1 ? -W / 2 : q.r === 3 ? W / 2 + Z.bay : q.x, it.y + q.z, q.r === 1 || q.r === 3 ? q.x : -H / 2, must); else MV.game.decoSee(q.x, .5, q.z); };
const show = () => { const q = D.hold; if (q && !q.paper) { q.ok = Z.fits(q.id, q.x, q.z, q.r, q.idx); Z.ghost(q.id, q.x, q.z, q.r, q.ok, q.idx); } bar(); };
const bar = () => {
  const q = D.hold, b = $('hold'); b.hidden = !q; facing(!q || q.paper ? D.face : MV.item(q.id).wall ? q.r : 0); document.body.classList.toggle('holding', !!q); if (!q) return; const it = MV.item(q.id); $('h-name').textContent = it.pet ? MV.petName(home(), it.id) : it.n; $('h-store').textContent = it.pet ? '산책 보내기' : '보관함에 넣기'; $('h-tip').textContent = q.paper ? '미리 보는 중이에요' : it.wall ? q.ok ? it.room ? '문을 달 자리로 끌어 보세요. 옆벽에도 달 수 있어요' : '위아래로도, 옆벽으로도 끌어 보세요' : { win: '창문을 가려요', stair: '계단과 겹쳐요', on: '다른 장식과 겹쳐요', front: '문 앞이 막혀요. 앞에 놓인 소품을 치워 주세요' }[Z.why(q.id, q.x, q.z, q.r, q.idx)] || '여기에는 걸 수 없어요' : it.mini ? MV.deckAt(home()[Z.K.put], q.id, q.x, q.z, q.idx) ? q.ok ? '상 위에 올려요' : '상 위의 다른 것과 겹쳐요' : q.ok ? '상 위로 끌면 올릴 수 있어요' : '여기에는 놓을 수 없어요' : q.ok ? q.idx >= 0 && MV.riders(home()[Z.K.put], q.idx).length ? '위에 올린 것도 함께 옮겨요' : it.deck ? '간식을 올릴 수 있는 상이에요' : '끌어서 옮길 수 있어요' : '여기에는 놓을 수 없어요';
  $('h-turn').hidden = q.paper; $('h-turn').textContent = it.wall ? '다른 벽으로' : '돌리기'; $('h-store').hidden = q.idx < 0; $('h-sell').hidden = q.fresh || !MV.sellAsk || it.pet || !it.p || (it.one && home().put3.length) || (q.idx < 0 && !MV.canSell(q.id)); const p = $('h-put'); p.disabled = !q.paper && !q.ok; p.textContent = q.fresh ? `${won(MV.costNow(it, home()))} 내고 ${q.paper ? '바르기' : it.room ? '만들기' : it.wall ? '걸기' : '놓기'}` : q.paper ? '바르기' : it.room ? '여기에 달기' : it.wall ? '여기 걸기' : '여기 놓기';
};
const save = patch => net.setHome({ ...home(), ...patch });
const clearHold = () => { D.hold = null; Z.ghost(null); bar(); };
const cancel = () => { if (!D.hold) return; const p = D.hold.paper; clearHold(); if (p) Z.set(Z.owner, home()); };
const put = () => {
  const q = D.hold; if (!q || (!q.paper && !q.ok)) return; const h = home(), it0 = MV.item(q.id), kit = q.fresh && it0.kit ? MV.kitOf(it0, h) : [], own = q.fresh ? { ...h.own, [q.id]: (h.own[q.id] || 0) + 1, ...Object.fromEntries(kit.map(([id]) => [id, 1])) } : h.own, list = h[Z.K.put].slice(); if (!q.paper) { const e = [q.id, q.x, q.z, q.r]; if (q.idx < 0) list.push(e); else if (it0?.deck) list.splice(0, list.length, ...MV.moveDeck(list, q.idx, e)); else list[q.idx] = e; }
  clearHold(); if (!save(q.paper ? { own, [q.paper]: q.id } : { own, [Z.K.put]: list, ...(kit.length ? { put3: [...h.put3, ...kit] } : {}) })) { ui.toast(net.why || '점수가 모자라요'); Z.set(Z.owner, home()); return; } MV.sfx(q.fresh ? 'buy' : 'pop'); draw(); if (it0?.room && q.fresh) { MV.sfx('ok'); ui.toast('화장실이 생겼어요! 꾸미기를 닫고 문 앞으로 가서 들어가 보세요', 6500); }
};
const less = q => { const l = home()[Z.K.put], up = MV.riders(l, q.idx); if (up.length || MV.item(q.id).room && home().put3.length) setTimeout(() => ui.toast(!up.length ? '문을 떼어도 화장실 안의 소품은 그대로 있어요. 다시 달면 들어갈 수 있어요' : '위에 올려 둔 것도 함께 보관함에 넣었어요', 4000), 60); return l.filter((_, i) => i !== q.idx && !up.includes(i)); };
const store = () => { const q = D.hold; if (!q || q.idx < 0) return; if (MV.item(q.id).pet) { const n = MV.petName(home(), q.id); setTimeout(() => ui.toast(`${n}${MV.josa(n, '이', '가')} 산책을 나갔어요. ‘동물 친구’에서 다시 부를 수 있어요`, 5500), 60); } const list = less(q); clearHold(); save({ [Z.K.put]: list }); MV.sfx('pop'); draw(); };
const spin = () => {
  const q = D.hold; if (!q || q.paper) return;
  /* 벽 장식은 다음 벽의 같은 높이로. 그 벽에 빈자리가 없으면 그다음 벽을 봅니다. */
  if (MV.item(q.id).wall) { const k = Math.max(0, WALL.indexOf(q.r)); for (const n of [1, 2]) { const r = WALL[(k + n) % 3], p = Z.wallSpot(q.id, Z.wallMid(r), q.z, r, q.idx); if (p) { [q.x, q.z] = p; q.r = r; show(); see(true); return; } } ui.toast('다른 벽에는 걸 자리가 없어요'); return; }
  q.r = (q.r + 1) % 4; const R = MV.deckAt(home()[Z.K.put], q.id, q.x, q.z, q.idx); [q.x, q.z] = R ? MV.deckSnap(R, q.id, q.x, q.z, q.r) : Z.clampTo(q.id, q.x, q.z, q.r); show();
};
$('h-turn').onclick = spin; $('h-put').onclick = put; $('h-store').onclick = store;
/* 들고 있는 소품 팔기: 놓여 있던 것이면 먼저 방에서 거둡니다 */
$('h-sell').onclick = () => { const q = D.hold; if (!q) return; if (q.idx < 0) { const id = q.id; cancel(); MV.sellAsk(id); return; } MV.sellAsk(q.id, () => { if (D.hold !== q) return false; const list = less(q); clearHold(); return save({ [Z.K.put]: list }); }, true); }; $('h-no').onclick = cancel;
/* 화면을 끌 때: 바닥에서 가리키는 곳으로, 벽 장식은 가리키는 벽의 그 높이로 */
D.drag = ray => { const q = D.hold; if (!q || q.paper) return; const o = ray.ray.origin, d = ray.ray.direction;
  if (MV.item(q.id).wall) { const h = Z.hang(q.id, ray); if (!h) return; const [x, z] = Z.clampTo(q.id, ...h); if (x !== q.x || z !== q.z || h[2] !== q.r) { q.x = x; q.z = z; q.r = h[2]; show(); } return; }
  const t = -o.y / d.y; if (t < 0) return; const [x, z] = Z.deckHit(q.id, ray, q.r, q.idx) || Z.clampTo(q.id, o.x + d.x * t, o.z + d.z * t, q.r); if (x !== q.x || z !== q.z) { q.x = x; q.z = z; show(); } };
D.tap = ray => { if (D.hold) { D.drag(ray); return true; } const i = Z.pick(ray, MV.game.cam); if (i >= 0) { lift(i); return true; } return false; };
D.key = e => {
  if (!D.on) return false; if (e.key === 'Escape') { if (D.hold) cancel(); else D.close(); return true; } const q = D.hold; if (!q) return false; const m = { ArrowLeft: [-.25, 0], KeyA: [-.25, 0], ArrowRight: [.25, 0], KeyD: [.25, 0], ArrowUp: [0, -.25], KeyW: [0, -.25], ArrowDown: [0, .25], KeyS: [0, .25] }[e.code];
  if (m && !q.paper && MV.item(q.id).wall) {   // 왼쪽·오른쪽은 벽을 따라(끝에 닿으면 다음 벽으로), 위아래는 높이
    const [W, H] = Z.size, k = WALL.includes(q.r) ? q.r : 0, along = k === 1 ? -m[0] : m[0], [x, z] = Z.clampTo(q.id, q.x + along, q.z - m[1], k), stuck = m[0] && x === q.x;
    if (stuck && (k === 0 || (k === 1 ? m[0] > 0 : m[0] < 0))) { q.r = k ? 0 : m[0] < 0 ? 1 : 3; [q.x, q.z] = Z.clampTo(q.id, k === 1 ? -W / 2 : k === 3 ? W / 2 : -H / 2, q.z, q.r); } else { q.x = x; q.z = z; q.r = k; } show(); see(); return true;
  }
  if (m && !q.paper) { const f = MV.item(q.id).mini ? .5 : 1; [q.x, q.z] = Z.clampTo(q.id, q.x + m[0] * f, q.z + m[1] * f, q.r); show(); see(); return true; } if (e.code === 'KeyR') { spin(); return true; } if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') { put(); return true; } return !!m;
};
})();
