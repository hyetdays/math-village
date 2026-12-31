/* 선물: 친구에게 소품 보내기, 선물함 */
(() => {
const MV = window.MV, { net, ui } = MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const won = n => `${n.toLocaleString('ko-KR')}점`, last = s => { const c = s.charCodeAt(s.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; }, obj = s => s + (last(s) ? '을' : '를');
const stock = id => net.me.home ? MV.stock(net.me.home, id) : 0, goods = MV.ITEMS.filter(i => !i.paper && !i.pet && !i.one)   /* 동물 친구는 가족이라 선물 목록에 나오지 않습니다 */, CATS = [['bag', '보관함'], ['s', '계절 상품'], ...MV.TABS.filter(t => t[0] !== 4)];
let G = null, cat = 's';

/* ---------- 보내기 ---------- */
MV.giftTo = (id, n) => { G = { id, n, it: null, bag: false }; cat = goods.some(i => stock(i.id) > 0) ? 'bag' : 's'; $('gf-msg').value = ''; ui.show('gift'); draw(); };
CATS.forEach(([key, t]) => { const b = el('button', key === 's' ? 'season' : '', t); b.type = 'button'; b.onclick = () => { cat = key; draw(); }; $('gf-tabs').append(b); });
const draw = () => {
  if (ui.busy() !== 'gift' || !G) return; const cash = net.cash(), it = G.it; $('gf-h').textContent = `${G.n}에게 선물 주기`; $('gf-cash').textContent = `지갑에 ${won(cash)} 있어요`; $('gf-pick').hidden = !!it; $('gf-send').hidden = !it;
  if (it) {
    $('gf-pic').src = MV.itemShot(it.id); $('gf-n').textContent = it.n; $('gf-p').textContent = G.bag ? '내 보관함에 있는 것을 꺼내서 보내요. 점수는 들지 않아요.' : `새로 사서 보내요. 지갑에서 ${won(it.p)}이 나가요.`; const go = $('gf-go'), ok = G.bag ? stock(it.id) > 0 : it.p <= cash; go.disabled = !ok || G.wait; go.textContent = G.wait ? '보내는 중이에요' : ok ? '선물 보내기' : `${won(it.p - cash)} 더 모으면 보낼 수 있어요`; return;
  }
  [...$('gf-tabs').children].forEach((b, i) => { b.setAttribute('aria-pressed', CATS[i][0] === cat); if (CATS[i][0] === 's') b.textContent = `${MV.SEASONS[MV.season()].n} 상품`; }); const L = $('gf-list'), list = cat === 'bag' ? goods.filter(i => stock(i.id) > 0) : cat === 's' ? MV.seasonGoods(i => !i.paper && !i.pet) : goods.filter(i => i.c === cat).sort((a, b) => MV.fresh(b) - MV.fresh(a)); L.textContent = ''; if (cat === 's') L.append(MV.seasonNote());
  if (!list.length) L.append(el('p', 'none', '보관함이 비어 있어요. 다른 칸에서 새로 사서 보낼 수 있어요'));
  list.forEach(it => { const b = el('button'), pic = el('img'), bag = cat === 'bag'; pic.alt = ''; MV.lazyShot(pic, it.id); b.type = 'button'; b.append(pic, el('b', '', it.n), el('span', bag ? 'have' : it.p > cash ? 'poor' : '', bag ? `${stock(it.id)}개 있어요` : won(it.p))); if (!bag) MV.seasonMark(b, it); b.onclick = () => { if (!bag && !MV.canBuy(it)) { ui.toast(MV.notNow(it), 4500); MV.sfx('no'); return; } G.it = it; G.bag = bag; draw(); $('gift').scrollTop = 0; }; L.append(b); });
};
$('gf-back').onclick = () => { G.it = null; draw(); };
$('gf-send').onsubmit = e => { e.preventDefault(); if (!G?.it || G.wait) return; G.wait = true; if (!net.gift(G.id, G.it.id, G.bag, $('gf-msg').value.trim())) { G.wait = false; ui.toast(net.why, 5000); } draw(); };
document.querySelectorAll('#gf-say button').forEach(b => { b.onclick = () => { $('gf-msg').value = b.textContent; }; });

/* ---------- 사람 목록의 선물 단추 ---------- */
MV.giftBtn = (li, id, n) => { if (!id || id === net.id) return; const b = el('button', 'togift', '선물'); b.type = 'button'; b.setAttribute('aria-label', `${n}에게 선물 주기`); b.onclick = () => MV.giftTo(id, n); li.append(b); };

/* ---------- 선물함 ---------- */
let seen = new Set(), busy = 0;
const fill = () => {
  const box = net.me.box, home = !!net.me.home?.plot; $('b-gift').hidden = !box.length; $('gift-n').textContent = box.length; $('b-gift').setAttribute('aria-label', `받은 선물 ${box.length}개 보기`); if (ui.busy() !== 'box') return;
  const u = $('bx'); u.textContent = ''; $('bx-s').textContent = box.length ? `아직 받지 않은 선물이 ${box.length}개 있어요` : '받을 선물이 없어요'; $('bx-tip').textContent = home ? '선물을 받으면 보관함에 들어가요. 집 안에서 꾸미기를 눌러 놓아 보세요.' : '선물은 집이 있어야 받을 수 있어요. 집을 지을 때까지 여기에 잘 두었다가 드릴게요.';
  box.forEach(g => { const li = el('li'), pic = el('img'), t = el('div'), b = el('button', 'main', '받기'), it = MV.item(g.item); pic.alt = ''; pic.src = MV.itemShot(g.item); t.append(el('b', '', it.n), el('span', '', `${g.n}의 선물`)); if (g.msg) t.append(el('q', '', g.msg)); b.type = 'button'; b.disabled = !home || busy === g.k; b.onclick = () => { busy = g.k; if (!net.unwrap(g.k)) { busy = 0; ui.toast(net.why, 5000); } fill(); }; li.append(pic, t, b); u.append(li); });
};
$('b-gift').onclick = () => { ui.show('box'); fill(); };
/* 선물이 새로 왔을 때, 그리고 들어왔더니 선물이 와 있을 때 알립니다 */
let told = false; MV.giftHello = () => { if (told || !net.me.box.length) return; told = true; ui.toast(`선물 ${net.me.box.length}개가 와 있어요! 선물 단추를 눌러 보세요`, 6000); MV.sfx('ok'); };
Object.assign(MV.giftOn = {}, {
  box: why => { const add = net.me.box.filter(g => !seen.has(g.k)); seen = new Set(net.me.box.map(g => g.k)); fill(); draw(); if (why === 'new' && add.length) { told = true; ui.toast(`${add[add.length - 1].n}의 선물이 도착했어요! 선물 단추를 눌러 보세요`, 6000); MV.sfx('ok'); MV.game.me.avatar.emote('jump'); } else if (why === 'hello' && !document.body.classList.contains('title')) MV.giftHello(); },
  gift: (how, m) => {
    if (how === 'gave') { const n = G?.n || m.n; G = null; if (ui.busy() === 'gift') ui.close(); ui.toast(`${n}에게 ${obj(MV.item(m.item).n)} 보냈어요!`, 5000); MV.sfx('buy'); MV.game.me.avatar.emote('wave'); return; }
    if (how === 'got') { busy = 0; fill(); ui.toast(`${obj(MV.item(m.item).n)} 보관함에 넣었어요`, 4000); MV.sfx('ok'); if (!net.me.box.length && ui.busy() === 'box') ui.close(); return; }
    busy = 0; if (G) G.wait = false; ui.toast({ who: '지금은 이 친구에게 보낼 수 없어요', full: '친구의 선물함이 가득 찼어요. 친구가 선물을 받은 다음에 보내 주세요', soon: '선물을 너무 빨리 보내고 있어요. 10초쯤 뒤에 다시 보내 주세요', none: '보관함에 그 소품이 없어요', season: '지금은 팔지 않는 계절 상품이에요', poor: '점수가 모자라요. 방금 푼 문제의 점수는 잠시 뒤에 쓸 수 있어요', home: '집을 지은 다음에 받을 수 있어요', many: '같은 소품을 너무 많이 가지고 있어요' }[m.why] || '보내지 못했어요. 다시 해 주세요', 6000); MV.sfx('no'); draw(); fill();
  },
});
})();
