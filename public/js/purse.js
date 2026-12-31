/* 지갑 내역: 지갑 = 모은 점수 - 집값 - 소품값 - gv(net.cash)를 풀어서 보여 줍니다. 계산은 net.cash와 같은 값만 쓰고, 마지막 줄은 언제나 지갑과 같습니다.
 * gv에는 옷과 머리, 빵, 선물, 귤 모종, 되팔 때 빠진 반값이 더해지고 출석 도장, 귤 판 값, 넘친 잔치 선물이 빠져 있습니다. 옷과 출석은 따로 셀 수 있어서 나누고, 나머지는 한 줄로 묶습니다. */
(() => {
const MV = window.MV, { net, ui } = MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, won = n => n.toLocaleString('ko-KR');
if (!MV.game) return;
/* 출석 도장으로 받은 점수: 7칸에 50점(5점 여섯 번, 20점 한 번) */
MV.stampSum = n => Math.floor(n / 7) * 50 + (n % 7) * 5;
MV.purse = () => {
  const { me } = net, h = me.home, price = (k, l) => (l || []).reduce((s, i) => s + (MV.WEAR.WEAR[k][i]?.p || 0), 0), goods = h ? Object.entries(h.own).map(([id, n]) => [MV.item(id), n]).filter(([it]) => it?.p).sort((a, b) => b[0].p * b[1] - a[0].p * a[1]) : [];
  const house = h ? MV.paidHome(h) : 0, items = goods.reduce((s, [it, n]) => s + it.p * n, 0), wear = price('cl', net.cw?.cl) + price('hr', net.cw?.hr), stamp = MV.stampSum(net.att?.n || 0);
  return { pt: me.pt, house, items, goods, wear, worn: (net.cw?.cl || []).length + (net.cw?.hr || []).length, stamp, days: net.att?.n || 0, farm: net.fs || 0, sold: net.fi || 0, rest: wear + (net.fs || 0) - (net.fi || 0) - stamp - me.gv, cash: net.cash(), h };
};
const line = (n, v, c, note) => { const d = el('div', c || (v < 0 ? 'out' : 'in')), dd = el('dd', '', `${v > 0 && !c ? '+' : ''}${won(v)}점`); d.append(el('dt', '', n), dd); if (note) d.append(el('p', '', note)); $('pu').append(d); };
const draw = () => {
  if (ui.busy() !== 'purse') return; const p = MV.purse(), h = p.h, top = h && [...new Set([...(h.hs || []), h.k])].map(k => MV.HOMES[k]).sort((a, b) => b.p - a.p); $('pu').textContent = ''; $('pu-l').textContent = '';
  line('지금까지 모은 점수', p.pt, 'all', '문제와 놀이로 모은 점수예요. 순위도 이 점수로 정해요.');
  if (h) line('집', -p.house, '', top.length > 1 ? `지어 본 집 ${top.length}채 가운데 가장 비싼 ‘${top[0].n}’ 값만 내요. 집을 바꿀 때는 차액만 내고, 더 싼 집은 무료예요.` : `‘${top[0].n}’을 지은 값이에요.`);
  if (p.items) line(`소품 ${won(p.goods.reduce((s, [, n]) => s + n, 0))}개`, -p.items, '', '지금 가지고 있는 소품의 값이에요. 선물로 받은 것은 ‘그 밖에’에서 다시 더해 줘요.');
  if (p.wear) line('옷과 머리', -p.wear); if (p.farm) line('귤 모종', -p.farm, '', '귤 농장에서 심은 모종의 값이에요.'); if (p.sold) line('귤 판 값', p.sold, '', '너구리 농부에게 귤을 팔고 받은 점수예요. 지갑에만 들어와요.'); if (p.stamp) line('출석 도장', p.stamp, '', `${p.days}번 찍었어요. 지갑에만 들어와요.`);
  if (p.rest) line('그 밖에', p.rest, '', '빵과 찜질방 간식 산 값, 주고받은 선물, 되팔 때 빠진 반값, 잔치 선물을 더하고 뺀 거예요.');
  line('지금 지갑', p.cash, 'sum'); $('pu-d').hidden = !p.goods.length; p.goods.forEach(([it, n]) => { const li = el('li'); li.append(el('span', '', n > 1 ? `${it.n} ${n}개` : it.n), el('span', '', `${won(it.p * n)}점`)); $('pu-l').append(li); });
};
MV.purseOpen = () => { ui.show('purse'); $('pu-d').open = false; draw(); }; const old = ui.money; ui.money = (...a) => { old(...a); draw(); };
MV.hubAdd('<path d="M4 7h14v12H4z" fill="none"/><path d="M4 7l10-3v3M18 11h3v5h-3a2.5 2.5 0 0 1 0-5z" fill="none"/>', '지갑 내역', () => MV.purseOpen());
})();
