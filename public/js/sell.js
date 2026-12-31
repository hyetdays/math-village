/* 소품 되팔기: 산 값의 반을 지갑으로 돌려받습니다. 꾸미기의 보관함과, 놓인 소품을 들었을 때의 ‘팔기’에서 엽니다. 마지막 판단은 서버(sell)가 합니다. */
(() => {
const MV = window.MV, { net, ui } = MV, $ = id => document.getElementById(id), won = n => `${n.toLocaleString('ko-KR')}점`; let S = null;
MV.sellPrice = it => Math.floor((it?.p || 0) / 2);
/* 지금 팔 수 있는 개수: 놓지 않은 소품, 어느 층에도 바르지 않은 벽지와 바닥. 동물 친구는 팔지 않습니다 */
MV.canSell = id => { const it = MV.item(id), h = net.me.home; if (!h || !it || it.pet || !it.p) return 0; if (it.one && h.put3.length) return 0; return it.paper ? [h.wp, h.wp2, h.wp3, h.fl, h.fl2, h.fl3].includes(id) ? 0 : h.own[id] || 0 : MV.stock(h, id); };
/* before: 팔기 직전에 할 일(놓인 소품을 방에서 거두기). 있으면 하나만 팝니다 */
MV.sellAsk = (id, before = null, one = false) => { S = { id, before, one, n: 1, wait: false }; ui.show('sell'); draw(); };
const draw = () => {
  if (!S || ui.busy() !== 'sell') return; const it = MV.item(S.id), max = S.one ? 1 : Math.max(1, MV.canSell(S.id)), p = MV.sellPrice(it); S.n = Math.min(S.n, max);
  $('sl-pic').src = MV.itemShot(S.id); $('sl-n').textContent = it.n; $('sl-p').textContent = `산 값 ${won(it.p)}의 반인 ${won(p)}을 돌려받아요`; $('sl-num').hidden = max < 2; $('sl-c').textContent = `${S.n}개`; $('sl-less').disabled = S.n < 2 || S.wait; $('sl-more').disabled = S.n >= max || S.wait; $('sl-all').disabled = S.n >= max || S.wait;
  $('sl-tip').textContent = MV.canBuy(it) ? `다시 사려면 ${won(it.p)}을 모두 내야 해요.` : it.s[0] > 12 ? '새해 잔치에서만 받을 수 있는 소품이라, 팔면 다시 구할 수 없어요.' : `지금은 가게에 없는 계절 상품이에요. 팔면 ${it.s[0]}월이 될 때까지 다시 살 수 없어요.`;
  $('sl-go').disabled = S.wait; $('sl-go').textContent = S.wait ? '파는 중이에요' : `${won(p * S.n)} 받고 팔기`;
};
$('sl-less').onclick = () => { S.n--; draw(); }; $('sl-more').onclick = () => { S.n++; draw(); }; $('sl-all').onclick = () => { S.n = 99; draw(); }; $('sl-no').onclick = () => ui.close();
$('sl-go').onclick = () => {
  const q = S; if (!q || q.wait) return; const fail = () => { q.wait = false; ui.toast(net.why || '지금은 팔 수 없어요. 잠시 뒤 다시 해 주세요', 5000); draw(); }; net.why = ''; if (net.state !== 'on') { net.why = '서버와 연결이 끊겼어요. 잠시 뒤 다시 해 주세요'; fail(); return; }
  q.wait = true; draw(); if (q.before && !q.before()) { fail(); return; } q.before = null;
  /* 방금 바꾼 집이 서버에 적힌 다음에 팝니다. 그래야 판 소품이 다시 산 것으로 적히지 않습니다 */
  let k = 0; const run = () => { if (net.waiting('home') && k++ < 60) { setTimeout(run, 100); return; } if (!net.sell(q.id, q.n)) fail(); }; run();
};
MV.sellOn = (how, m) => {
  if (S) S.wait = false; if (how === 'ok') { const it = MV.item(m.item); if (ui.busy() === 'sell') ui.close(); S = null; ui.money(); ui.toast(`${it.n}${m.n > 1 ? ` ${m.n}개를` : MV.josa(it.n, '을', '를')} 팔고 ${won(m.p)}을 받았어요`, 4500); MV.sfx('buy'); return; }
  ui.toast(how === 'lost' ? '연결이 잠깐 끊겼어요. 지갑을 보고 다시 해 주세요' : m.why === 'room' ? '화장실 안의 소품을 먼저 보관함에 넣어 주세요' : m.why === 'used' ? '쓰고 있는 벽지나 바닥은 팔 수 없어요' : '보관함에 없는 소품이에요', 5000); MV.sfx('no'); if (ui.busy() === 'sell') ui.close(); S = null; ui.money();
};
})();
