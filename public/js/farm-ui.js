/* 귤 농장에서 하는 일: 모종 심기, 따기, 귤 노트(도감·확률·가족·상자), 친구 밭 놀러 가기, 귤 선물하기, 너구리 농부.
 * 무엇이 열릴지와 확률은 서버만 알고 있습니다. 여기서는 심은 결과와 마을 사람들의 기록만 보여 줍니다 */
(() => {
const MV = window.MV, T = window.THREE, { net, ui } = MV, G = MV.game, $ = id => document.getElementById(id); if (!T || !G || !MV.farmZone || !MV.FARM) return; const { FARM: R, CIT, CITRUS, DREAM, STARTERS, crossOf, childOf } = MV, NAME = '너구리 농부', PI = Math.PI;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, btn = (x, f, c = '') => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; }, won = n => n.toLocaleString('ko-KR'), j = (w, a, b) => w + MV.josa(w, a, b), n_ = k => CIT[k].n, pic = (k, o) => MV.citrusSvg(k, o);
/* 내 농장: b 모은 귤, d 처음 만난 귤, n 내 노트, s 맞혀 본 확률, sp 모종에 쓴 점수. all: 마을 노트 */
let my = { b: {}, d: [], n: {}, s: {}, sp: 0, h: 0, hl: 0 }, all = {}, loaded = false, last = null, sel = ['on', 'or'], turn = 0, wait = 0, tab = 'dex', cur = '', side = 'my', kin = 'hb', gift = null, shown = '', askT = 0; const here = () => G.me.zone.field ? G.me.zone : null, mine = () => { const Z = here(); return Z && Z.owner === net.id ? Z : null; };
try { const l = JSON.parse(localStorage.getItem('mv-farm') || 'null'); if (Array.isArray(l) && l.every(k => k in CITRUS)) last = sel = l.slice(0, 2); } catch {}
const met = k => STARTERS.includes(k) || my.d.includes(k), seeds = () => Object.keys(CITRUS).filter(met), sum = o => Object.values(o || {}).reduce((s, n) => s + n, 0), off = () => { ui.toast('서버와 연결되면 할 수 있어요. 잠시 뒤에 다시 해 주세요', 4000); };
const send = (w, x) => { if (net.farm(w, x)) return true; off(); return false; };

/* ---------- 심기 ---------- */
const plant = n => {
  const Z = mine(); if (!Z || wait > 0) return; const free = R.slots - Z.count, cost = R.seed * 2; if (!free) { ui.close(); ui.toast('밭이 꽉 찼어요! 익은 귤을 먼저 따 주세요', 4000); return; } if (net.cash() < cost) { say('fp-m', '지갑에 점수가 모자라요. 카페에서 문제를 풀고 다시 와요!'); if (ui.busy() !== 'fplant') ui.toast('지갑에 점수가 모자라요', 3500); return; }
  if (send('plant', { a: sel[0], b: sel[1], n })) { wait = 4; last = [...sel]; try { localStorage.setItem('mv-farm', JSON.stringify(last)); } catch {} if (ui.busy() === 'fplant') ui.close(); G.me.avatar.emote('jump'); }
};
const say = (id, t) => { $(id).textContent = t; };
const plantOpen = () => { if (!mine()) return; sel = sel.map(k => met(k) ? k : 'on'); turn = 0; ui.show('fplant'); plantDraw(); $('fplant').scrollTop = 0; }; MV.farmPlant = plantOpen;
const plantDraw = () => {
  if (ui.busy() !== 'fplant') return; const [a, b] = sel, x = crossOf(a, b), c = a !== b && childOf(x), known = my.n[x] || {}, free = R.slots - (mine()?.count || 0), can = Math.floor(net.cash() / (R.seed * 2)), ten = Math.min(R.row, free, Math.max(1, can)); say('fp-s', `모종은 하나에 ${R.seed}점, 두 개를 섞으면 한 그루예요. 지갑에 ${won(net.cash())}점이 있어요.`);
  const P = $('fp-pair'); P.textContent = ''; sel.forEach((k, i) => { const q = btn('', () => { turn = i; plantDraw(); }); q.innerHTML = pic(k); q.append(el('span', '', n_(k))); q.setAttribute('aria-pressed', turn === i); q.setAttribute('aria-label', `${i ? '둘째' : '첫째'} 모종: ${n_(k)}`); if (i) P.append(el('i', '', '×')); P.append(q); });
  const M = $('fp-may'); M.textContent = ''; const put = (k, t, cls) => { const s = el('span', cls); s.innerHTML = k ? pic(k) : '<b>?</b>'; s.append(document.createTextNode(t)); M.append(s); }; if (a === b) put(a, `${n_(a)}만 열려요`); else { put(a, n_(a)); put(b, n_(b)); if (c) met(c) ? put(c, n_(c), 'kid') : put('', '새 품종이 나올 수 있어요!', 'kid'); const d = DREAM.find(k => known[k]); d ? put(d, n_(d), 'dream') : put('', '아주 가끔 상상의 귤', 'dream'); }
  $('fp-ten').textContent = ten < 1 ? '우다다 심기' : `${ten}그루 우다다 ${won(ten * R.seed * 2)}점`; $('fp-one').textContent = `한 그루 ${R.seed * 2}점`; $('fp-ten').disabled = $('fp-one').disabled = !free || can < 1; say('fp-m', !free ? '밭이 꽉 찼어요. 귤을 먼저 따 주세요.' : can < 1 ? '지갑에 점수가 모자라요. 카페에서 문제를 풀고 다시 와요!' : '심으면 지갑의 점수가 줄지만, 순위 점수는 줄지 않아요.');
  const L = $('fp-l'); L.textContent = ''; seeds().forEach(k => { const li = el('li'), q = btn('', () => { sel[turn] = k; turn = 1 - turn; MV.sfx('pop'); plantDraw(); $('fp-l').querySelector(`[data-k=${k}]`)?.focus({ preventScroll: true }); }); q.dataset.k = k; q.innerHTML = pic(k); q.append(el('span', '', n_(k))); const other = sel[1 - turn], kid = k !== other && childOf(crossOf(k, other)); if (kid && !met(kid)) q.append(el('em', '', '새 품종!')); q.setAttribute('aria-pressed', sel.includes(k)); li.append(q); L.append(li); });
};
$('fp-ten').onclick = () => plant(R.row); $('fp-one').onclick = () => plant(1);
const pickAll = i => { if (mine() && wait <= 0 && send('pick', i === undefined ? {} : { i })) wait = 3; };

/* ---------- 귤 노트 ---------- */
const open = (t, x) => { if (t) tab = t; if (x) cur = x; ui.show('fbook'); net.farm('note'); draw(); $('fbook').scrollTop = 0; }; MV.farmBook = open;
$('fb-t').onclick = e => { const b = e.target.closest('button'); if (!b) return; tab = b.dataset.t; MV.sfx('pop'); draw(); };
const DRAW = {
  dex(box) {
    const K = Object.keys(CITRUS), n = K.filter(met).length + DREAM.filter(met).length; box.append(el('p', '', loaded || n > STARTERS.length ? `${K.length + DREAM.length}가지 가운데 ${n}가지를 만났어요. 직접 키워서 처음 만난 귤은 ${R.first}점이에요!` : '확률 섬의 귤 농장에서 모종을 섞어 심으면 새 귤을 만날 수 있어요.'));
    [['실제로 있는 귤', K, ''], ['우리 마을에만 있는 상상의 귤', DREAM, 'dream']].forEach(([h, l, c]) => { box.append(el('h3', '', `${h} ${l.filter(met).length}/${l.length}`)); const u = el('ul', 'dex'); l.forEach(k => { const on = met(k), li = el('li', on ? c : 'no'); li.innerHTML = pic(k, { dim: !on }); li.append(el('b', '', on ? n_(k) : '???'), document.createTextNode(on ? CIT[k].d : '아직 못 만났어요')); u.append(li); }); box.append(u); });
  },
  odds(box) {
    const X = [...new Set([...Object.keys(my.n), ...(side === 'all' ? Object.keys(all) : [])])].filter(x => x.split(',')[0] !== x.split(',')[1]).sort((a, b) => sum(my.n[b]) - sum(my.n[a]) || sum(all[b]) - sum(all[a])); if (!X.includes(cur)) cur = X[0] || '';
    box.append(el('p', '', '확률은 비밀이에요! 심은 결과를 모아서 직접 찾아보세요. 많이 심을수록 진짜 확률에 가까워져요.')); const W = el('div', 'who'); [['my', '내 노트'], ['all', '마을 노트']].forEach(([k, t]) => { const b = btn(t, () => { side = k; draw(); }); b.setAttribute('aria-pressed', side === k); W.append(b); }); box.append(W); if (!cur) { box.append(el('p', '', side === 'my' ? '아직 심은 나무가 없어요. 모종을 심고 귤을 따면 여기에 적혀요.' : '아직 기록이 없어요.')); return; }
    const L = el('div', 'mix'); L.style.marginTop = '10px'; X.forEach(x => { const [a, b] = x.split(','), q = btn('', () => { cur = x; draw(); }); q.innerHTML = pic(a) + pic(b); q.append(document.createTextNode(`${sum((side === 'my' ? my.n : all)[x])}그루`)); q.setAttribute('aria-pressed', x === cur); q.setAttribute('aria-label', `${n_(a)}, ${n_(b)}`); L.append(q); }); box.append(L);
    const [a, b] = cur.split(','), c = childOf(cur), D = (side === 'my' ? my.n : all)[cur] || {}, n = sum(D), dream = DREAM.find(k => D[k]) || ''; box.append(el('p', '', `${j(n_(a), '과', '와')} ${j(n_(b), '을', '를')} 섞어 ${side === 'my' ? '내가' : '마을 사람들이'} ${won(n)}그루 심었어요.`));
    [a, b, ...(c ? [c] : []), ...(dream ? [dream] : [])].forEach(k => { const r = el('div', 'row'), s = el('span'), B = el('div', 'bar'), i = el('i'); s.innerHTML = pic(k, { dim: !met(k) }); s.append(document.createTextNode(met(k) ? n_(k) : k === c ? '새 품종' : '상상의 귤')); i.style.width = `${n ? (D[k] || 0) / n * 100 : 0}%`; B.append(i); r.append(s, B, el('em', '', `${won(D[k] || 0)}그루`)); r.lastChild.style.fontStyle = 'normal'; box.append(r); });
    if (!c) return; const g = el('div', 'guess'), s = my.s[cur], nm = met(c) ? n_(c) : '새 품종', have = Math.max(sum(my.n[cur]), sum(all[cur])); g.append(el('b', '', s ? `${j(nm, '이', '가')} 나올 진짜 확률은 ${s[1]}%!` : `${j(nm, '이', '가')} 나올 확률은 몇 %일까요?`));
    if (s) { const d = Math.abs(s[0] - s[1]); g.append(el('p', '', `${s[0]}%라고 했어요. ${d < 2.5 ? '딱 맞혔어요!' : d <= 5 ? '거의 맞혔어요!' : d <= 10 ? '비슷했어요!' : '조금 달랐네요. 다음에는 더 많이 심어 보고 맞혀 봐요.'}`)); } else if (have < R.ready) g.append(el('p', '', `내 노트나 마을 노트에 ${R.ready}그루가 모이면 맞혀 볼 수 있어요. 지금은 ${have}그루예요.`));
    else { const q = el('div'), i = el('input'), o = el('output', '', '20%'); Object.assign(i, { type: 'range', min: 0, max: 60, step: 5, value: 20 }); i.setAttribute('aria-label', '생각한 확률'); i.oninput = () => { o.textContent = `${i.value}%`; }; q.append(i, o, btn('이렇게 생각해요', () => { if (wait <= 0 && send('guess', { x: cur, v: +i.value })) wait = 3; }, 'main')); g.append(el('p', '', `한 번만 맞혀 볼 수 있어요. 딱 맞히면 ${R.guess[0][1]}점이에요!`), q); } box.append(g);
  },
  kin(box) {
    const KIDS = Object.keys(CITRUS).filter(k => CITRUS[k].length); box.append(el('p', '', '귤을 하나 고르면 부모 귤이 위에 나와요. 부모는 실제 품종과 똑같아요.')); const u = el('ul', 'kids'); KIDS.forEach(k => { const li = el('li'), b = btn('', () => { kin = k; MV.sfx('pop'); draw(); }); b.innerHTML = pic(k); b.append(el('span', '', n_(k))); b.setAttribute('aria-pressed', k === kin); li.append(b); u.append(li); }); box.append(u);
    const wide = i => CITRUS[i].length ? CITRUS[i].reduce((a, q) => a + wide(q), 0) : 1, deep = i => CITRUS[i].length ? 1 + Math.max(...CITRUS[i].map(deep)) : 0, n = wide(kin), lv = deep(kin), W = Math.min(112, 360 / n), ST = 126, H = lv * ST + 104; let l = '', m = '', c = (360 - W * n) / 2;
    const put = (i, d) => { const y = 44 + (lv - d) * ST; let x; if (CITRUS[i].length) { const [a, b] = CITRUS[i].map(q => put(q, d + 1)); x = (a + b) / 2; const t = y - ST + 60, h = y - 52; l += `<path class="ln" d="M${a} ${t}V${h - 8}q0 8 8 8H${b - 8}q8 0 8 -8V${t}M${x} ${h}V${y - 34}"/><circle class="xx" cx="${x}" cy="${h}" r="11"/><path class="ln" style="stroke-width:3" d="M${x - 4} ${h - 4}l8 8m0 -8l-8 8"/>`; } else { x = c + W / 2; c += W; } m += `<g data-i="${i}" ${d ? 'tabindex="0" role="button"' : 'class="me"'} aria-label="${n_(i)}"><circle class="ci" cx="${x}" cy="${y}" r="${d ? 31 : 36}"/>${pic(i, { at: `translate(${x - (d ? 27 : 32)} ${y - (d ? 30 : 36)}) scale(${d ? .54 : .64})` })}<text x="${x}" y="${y + (d ? 50 : 56)}" font-size="${d ? 16 : 18}" text-anchor="middle">${n_(i)}</text></g>`; return x; };
    put(kin, 0); const h = el('div', 'home'); h.innerHTML = `<svg class="fam" viewBox="0 0 360 ${H}" role="group" aria-label="${n_(kin)}의 가족">${l}${m}</svg>`; h.append(el('p', '', CIT[kin].d)); const see = e => { const q = e.target.closest('[role=button][data-i]'); if (q) { kin = q.dataset.i; MV.sfx('pop'); draw(); } }, f = h.firstChild; f.onclick = see; f.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); see(e); } };
    const k = KIDS.filter(i => CITRUS[i].includes(kin)); if (k.length) { const q = el('div', 'next'); q.append(el('span', '', `${j(n_(kin), '과', '와')} 섞어서 나온 귤`)); k.forEach(i => q.append(btn(n_(i), () => { kin = i; draw(); }))); h.append(q); } box.append(h);
  },
  box(box) {
    const l = Object.entries(my.b).filter(([k, n]) => CIT[k] && n > 0).sort((a, b) => b[1] - a[1]); box.append(el('p', '', l.length ? `모은 귤이 모두 ${won(sum(my.b))}개예요. 먹거나, 손에 들고 다니거나, 친구에게 나눠 주거나, 팔 수 있어요.` : '아직 모은 귤이 없어요. 밭에서 귤을 따면 여기에 쌓여요.')); if (l.length) box.append(btn('귤 팔기', () => sellOpen(), 'main sell')); const u = el('ul', 'bx');
    l.forEach(([k, n]) => { const li = el('li'), b = el('b', '', n_(k)); li.innerHTML = pic(k); b.append(el('small', '', `${won(n)}개`)); const on = G.me.fr === k; li.append(b, btn('먹기', () => { if (wait <= 0 && send('eat', { k })) wait = 2; }), btn(on ? '넣기' : '들기', () => hold(on ? null : k)), btn('선물', () => { gift = { k, n: Math.min(R.fruit, n) }; ui.show('fgive'); giveDraw(); })); u.append(li); }); box.append(u);
  },
};
const draw = () => { if (ui.busy() !== 'fbook') return; $('fb-t').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tab)); const b = $('fb'), x = b.querySelector('.mix')?.scrollLeft; b.textContent = ''; DRAW[tab](b); if (x) { const q = b.querySelector('.mix'); if (q) q.scrollLeft = x; } };

/* ---------- 먹기, 들고 다니기 ---------- */
const TASTE = { star: '입안에서 별이 반짝여요', heart: '마음이 몽글몽글해졌어요', box: '네모난 귤인데 맛은 동글동글해요', donut: '가운데는 누가 먼저 먹었을까요?', rain: '머리 위에 무지개가 떴어요', moon: '달빛처럼 은은하게 달콤해요', snow: '입안에서 눈처럼 사르르 녹아요', pi: '3.14… 끝없이 이어지는 맛이에요' }, NOM = [[320, 0, .03, .05, 'square'], [190, .1, .05, .045, 'square'], [170, .24, .05, .04, 'square']];
/* 마지막 하나를 먹거나 주면 손도 빕니다 */ const spare = k => { if (G.me.fr === k && !(my.b[k] > 0)) G.carryFruit(null); };
const eaten = k => { const me = G.me, left = my.b[k] || 0; G.perform('eat-' + k, { x: me.x, z: me.z + 1 }); MV.sfx('pop'); spare(k); const p = me.avatar.prop; [1.72, 2.67, 3.62].forEach(t => setTimeout(() => { if (me.avatar.prop === p) MV.play(NOM); }, t * 1000)); setTimeout(() => { if (me.avatar.prop === p) MV.sfx('ok'); }, 3900); ui.toast(`${j(n_(k), '을', '를')} 냠냠! ${TASTE[k] || '새콤달콤해요'}${left ? ` (${won(left)}개 남았어요)` : ''}`, 5500); };
const hold = k => { if (k && G.second) { ui.toast('두 손이 가득 찼어요. 하나를 먹거나 치운 다음에 들 수 있어요', 4500); return; } if (k || !G.second) G.carryFruit(k); MV.sfx('pop'); if (!k) { if (ui.busy() === 'npc') ui.close(); draw(); return; } ui.close(); G.me.avatar.emote('jump'); ui.toast(`${j(n_(k), '을', '를')} ${G.me.cup ? '다른 손에' : '손에'} 들었어요! 내 캐릭터를 누르면 먹거나 다시 넣을 수 있어요`, 5000); };
/* 무언가를 든 내 캐릭터를 누르면: 먹기, 넣기, 내려놓기, 치우기 */
const mineV = new T.Vector3(), heldTalk = () => {
  const me = G.me, up = MV.cupUi, k = Object.hasOwn(CIT, me.fr || '') ? me.fr : null, l = up.mine(), on = l.filter(o => o.at), own = l.filter(o => !o.at), far = on.some(o => !o.near), spot = own.length ? up.find(own.length) : null, hand = [...(k ? [{ n: n_(k) }] : []), ...own]; if (!k && !l.length) return; MV.sfx('pop'); const h = up.all(hand), t = up.all(on), say = [hand.length ? `${j(h, '을', '를')} 들고 있어요.` : '', on.length ? `${j(t, '은', '는')} 테이블 위에 있어요.` : '', own.length && !spot && !on.length ? '음료나 간식은 테이블 옆에 가면 위에 내려놓을 수 있어요.' : ''].filter(Boolean).join(' '), clear = id => { G.drop(id); MV.sfx('pop'); ui.close(); };
  ui.talk(net.me.n || '나', say, [
    ...(k ? [[`${n_(k)} 먹기`, () => { if (wait <= 0 && send('eat', { k })) { wait = 2; ui.close(); } }], ['상자에 다시 넣기', () => { hold(null); ui.toast(`${j(n_(k), '을', '를')} 귤 노트의 상자에 넣었어요`, 3000); }, 'plain']] : []),
    ...l.filter(o => o.near && MV.spaEat && Object.hasOwn(MV.SPA, o.id)).map(o => [`${o.n} ${MV.SPA[o.id].go}`, () => { ui.close(); MV.spaEat(o.id); }]),
    ...(spot ? [[own.length > 1 ? '모두 테이블에 내려놓기' : `${own[0].n} 테이블에 내려놓기`, () => { ui.close(); up.put(); }, 'plain']] : []),
    ...(on.length ? [[on.length > 1 ? '모두 다시 들기' : `${on[0].n} 다시 들기`, () => { ui.close(); up.pick(); }, far ? undefined : 'plain']] : []),
    ...(l.length === 1 ? [[`${l[0].n} 치우기`, () => clear(l[0].id), 'plain']] : l.length ? [['치우기', () => ui.talk(net.me.n || '나', '무엇을 치울까요?', [...l.map(o => [`${o.n} 치우기`, () => clear(o.id), 'plain']), ['모두 치우기', () => { l.forEach(o => G.drop(o.id)); MV.sfx('pop'); ui.close(); }, 'plain']]), 'plain']] : []),
  ]);
};
MV.taps.push(ray => {
  const me = G.me; if (!(me.fr || me.cup) || MV.deco.on || me.zone.sea || G.mode !== 'play' || ui.busy() || MV.over > .3) return false; const s = me.avatar.root.scale.x; mineV.copy(me.avatar.root.position); mineV.y += .85 * s; if (ray.ray.distanceToPoint(mineV) > .5 * s) return false; heldTalk(); return true;
});
/* ---------- 팔기 ---------- */
let bin = {}; const by = MV.sellBy, SP = R.sell[0], most = k => Math.floor((my.b[k] || 0) / by(k)) * by(k), pay = () => Object.entries(bin).reduce((s, [k, n]) => s + n / by(k) * SP, 0), stockOf = () => Object.keys(my.b).filter(k => CIT[k] && my.b[k] > 0).sort((a, b) => (most(b) > 0) - (most(a) > 0) || by(a) - by(b) || my.b[b] - my.b[a]);
const sellOpen = MV.farmSell = () => { bin = {}; ui.show('fsell'); net.farm('note'); sellDraw(); $('fsell').scrollTop = 0; };
const sellSum = () => { const p = pay(), n = sum(bin), can = stockOf().filter(k => most(k)), full = can.length && can.every(k => bin[k] === most(k)); $('fs-ok').textContent = p ? `${won(n)}개 팔고 ${won(p)}점 받기` : '팔 귤을 골라 주세요'; $('fs-ok').disabled = !p; $('fs-all').textContent = full ? '모두 빼기' : '모두 고르기'; $('fs-all').disabled = !can.length; };
const sellDraw = () => {
  if (ui.busy() !== 'fsell') return; const u = $('fs'), l = stockOf(); u.textContent = ''; $('fs-s').textContent = l.length ? `너구리 농부가 귤을 사 가요. 귀한 귤일수록 조금만 모아도 ${SP}점을 받아요.` : '팔 귤이 없어요. 밭에서 귤을 따면 팔 수 있어요.';
  l.forEach(k => { const m = most(k), li = el('li', m ? '' : 'no'), b = el('b', '', n_(k)), o = el('output'); bin[k] = Math.min(bin[k] || 0, m); if (!bin[k]) delete bin[k]; li.innerHTML = pic(k); b.append(el('small', '', m ? `${won(my.b[k])}개 있어요. ${by(k)}개에 ${SP}점` : `${won(my.b[k])}개 있어요. ${by(k)}개부터 팔아요`)); li.append(b, o); const say = () => { const n = bin[k] || 0; o.textContent = n ? `${won(n)}개` : ''; if (n) o.append(el('small', '', `${won(n / by(k) * SP)}점`)); li.classList.toggle('on', n > 0); li.style.setProperty('--p', `${m ? n / m * 100 : 0}%`); };
    if (m) { const i = el('input'); Object.assign(i, { type: 'range', min: 0, max: m, step: by(k), value: bin[k] || 0 }); i.setAttribute('aria-label', `${n_(k)} 몇 개 팔까요`); i.oninput = () => { if (+i.value) bin[k] = +i.value; else delete bin[k]; say(); sellSum(); }; li.append(i); } say(); u.append(li); }); sellSum();
};
$('fs-all').onclick = () => { const can = stockOf().filter(k => most(k)), full = can.every(k => bin[k] === most(k)); bin = {}; if (!full) can.forEach(k => { bin[k] = most(k); }); MV.sfx('pop'); sellDraw(); }; $('fs-ok').onclick = () => { if (wait <= 0 && pay() && send('sell', { l: { ...bin } })) wait = 3; };
/* ---------- 선물하기 ---------- */
const giveDraw = () => {
  if (ui.busy() !== 'fgive' || !gift) return; const { k } = gift, have = my.b[k] || 0; if (!have) { open('box'); return; } gift.n = Math.min(gift.n, have); $('fg-h').textContent = `${n_(k)} 선물하기`; const N = $('fg-n'); N.textContent = ''; [...new Set([1, R.fruit, R.fruit * 4, have])].filter(n => n <= have).sort((a, b) => a - b).forEach(n => { const b = btn(n === have && n > R.fruit ? `모두(${won(n)}개)` : `${n}개`, () => { gift.n = n; giveDraw(); }); b.setAttribute('aria-pressed', gift.n === n); N.append(b); });
  const u = $('fg'), seen = new Set([net.id]); u.textContent = ''; const add = (id, n, look, on) => { if (!id || seen.has(id) || MV.hidden?.(id)) return; seen.add(id); const li = el('li'), d = el('div'); if (look) { const i = el('img'); i.alt = ''; MV.face(i, look); li.append(i); } d.append(el('b', '', n), el('span', '', on ? '지금 마을에 있어요' : '나중에 들어오면 받아요')); li.append(d, btn('주기', () => { if (wait <= 0 && send('give', { to: id, k, n: gift.n })) wait = 3; }, 'main')); u.append(li); };
  net.peers.forEach(p => add(p.by, p.d.n, p.d.look, true)); net.rows.slice(0, 60).forEach(r => add(r.id, r.n, null, false)); if (!u.children.length) u.append(el('li', '', '아직 다른 친구가 없어요'));
};

/* ---------- 친구 밭 ---------- */
MV.farmVisit = () => { ui.show('fvisit'); $('fv-s').textContent = '친구들의 밭을 찾는 중이에요'; $('fv').textContent = ''; net.farm('list'); };
const visitDraw = l => {
  if (ui.busy() !== 'fvisit') return; const u = $('fv'), Z = here(); u.textContent = ''; l = l.filter(o => /^[0-9a-f]{16}$/.test(o.id) && o.id !== Z?.owner && !MV.hidden?.(o.id)); $('fv-s').textContent = l.length ? '어느 밭에 놀러 갈까요?' : '아직 귤을 심은 친구가 없어요. 친구에게 귤 농장을 알려 주세요!'; const row = (id, n, look, t) => { const li = el('li'), d = el('div'), i = el('img'); i.alt = ''; MV.face(i, look); d.append(el('b', '', n), el('span', '', t)); li.append(i, d, btn('놀러 가기', () => { ui.close(); G.go('g' + id); }, 'main')); u.append(li); };
  if (Z && Z.owner !== net.id) row(net.id, '내 귤밭', net.me.look, '내 밭으로 돌아가기'); l.forEach(o => row(o.id, `${MV.cleanName(o.n)}네 귤밭`, MV.openLook(o.a), `${o.wt ? '오늘 물 줬어요. ' : o.on ? '지금 마을에 있어요. ' : ''}도감 ${STARTERS.length + o.d}가지${o.tr ? `, 나무 ${o.tr}그루` : ''}`));
};

/* ---------- 서버의 답 ---------- */
const own = m => { if (m && typeof m === 'object') { my = { b: m.b || {}, d: (m.d || []).filter(k => CIT[k]), n: m.n || {}, s: m.s || {}, sp: m.sp || 0, h: m.h || 0, hl: m.hl || 0 }; loaded = true; mine()?.wet(my.h); } }, count = l => { const c = {}; l.forEach(k => { c[k] = (c[k] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n_(k)} ${n}그루`).join(', '); };
net.onFarm = m => {
  own(m.me); const Z = here(), at = Z && Z.owner === m.id ? Z : null, w = m.w;
  if (w === 'see') { if (!at) return; at.wet(m.h, shown !== at.id); at.watered = m.wt ? 1 : 0; at.bare = !!m.no; const first = shown !== at.id; at.set(m.tr || []); at.dex = (m.d || []).filter(k => CIT[k]); shown = at.id; if (at.owner !== net.id) at.rename(`${MV.cleanName(m.n || '친구')}네 귤밭`); $('where').textContent = at.name; if (first && at.owner !== net.id && at.bare && !at.count) ui.toast(`${MV.cleanName(m.n || '친구')}님은 아직 귤나무를 심지 않았어요. 나무를 심으면 물을 줄 수 있어요!`, 5500); bar(); }
  else if (w === 'grow') { if (at) at.bare = false; at?.add(m.l); (m.l || []).forEach((_, i) => setTimeout(() => { if (here() === at) MV.sfx('step'); }, i * 110)); if (m.p) { wait = 0; G.plus(`-${m.p}`); if (m.l.length < m.want) ui.toast(`점수가 모자라서 ${m.l.length}그루만 심었어요`, 3500); } bar(); }
  else if (w === 'got') {
    if (at) { at.pop((m.l || []).map(o => Array.isArray(o) ? o[0] : o), at.owner === net.id ? { x: G.me.x, y: 1.3, z: G.me.z } : null); (m.l || []).forEach((_, i) => i < 8 && setTimeout(() => MV.sfx('pop'), i * 45)); if (!m.me) at.wet(m.h); } if (!m.me) return; wait = 0; const l = m.l.map(o => o[1]);
    if (m.fresh?.length) { setTimeout(() => { $('fn-h').textContent = m.fresh.length > 1 ? `새 귤 ${m.fresh.length}가지를 만났어요!` : '새 귤을 만났어요!'; const b = $('fn'); b.textContent = ''; m.fresh.forEach(k => { const d = el('div'); d.innerHTML = pic(k); d.append(el('b', '', n_(k)), document.createTextNode(CIT[k].d)); b.append(d); }); $('fn-p').textContent = `+${m.p}점`; if (!ui.busy()) { ui.show('fnew'); MV.sfx('ok'); G.me.avatar.emote('jump'); } else ui.toast(`새 귤 ${m.fresh.map(n_).join(', ')}! ${m.p}점을 받았어요`, 5000); }, 750); } else ui.toast(`${count(l)}${l.length > 1 ? '' : '의 귤'}, 귤 ${won(m.c || l.length * R.fruit)}개를 땄어요!${m.c > l.length * R.fruit ? ' 친구가 물을 줘서 더 많이 열렸어요' : ''}`, 4000); bar();
  }
  else if (w === 'note') { all = m.all || {}; draw(); sellDraw(); }
  else if (w === 'sold') { wait = 0; bin = {}; G.plus(`+${m.p}`); MV.sfx('buy'); Object.keys(m.l || {}).forEach(spare); if (ui.busy() === 'fsell') ui.close(); G.me.avatar.emote('jump'); if (Z?.host && Z.owner === net.id) Z.host.avatar.emote('jump'); ui.toast(`귤 ${won(m.c)}개를 팔고 ${won(m.p)}점을 받았어요! 지갑에 넣었어요`, 5000); }
  else if (w === 'list') visitDraw(Array.isArray(m.l) ? m.l : []);
  else if (w === 'guess') { wait = 0; if (m.p) { G.plus(`+${m.p}`); MV.sfx('ok'); } else MV.sfx('pop'); draw(); }
  else if (w === 'gave') { wait = 0; MV.sfx('ok'); ui.toast(`${m.n}님에게 ${n_(m.k)} ${m.c}개를 줬어요!`, 4000); spare(m.k); giveDraw(); }
  else if (w === 'gift') { const l = (m.l || []).filter(g => CIT[g.k]), r = [...new Set((m.l || []).filter(g => g.w).map(g => MV.cleanName(g.n)))]; if (r.length) gifts.push({ r }); if (l.length) gifts.push(...l); draw(); }
  else if (w === 'wet') { if (at) { at.wet(m.h); if (m.ok) at.watered = 1; else MV.sfx('pop'); } if (m.ok) { if (m.p) G.plus(`+${m.p}`); MV.sfx('ok'); G.me.avatar.emote('jump'); ui.toast(`${MV.cleanName(m.n)}님의 밭이 촉촉해졌어요! ${m.h >= R.most ? '무지개도 떴네요. ' : ''}이제 나무마다 귤이 ${m.h}개씩 더 열려요`, 5000); bar(); } }
  else if (w === 'eat') { wait = 0; if (ui.busy() === 'fbook') ui.close(); eaten(m.k); }
  else if (w === 'no') { wait = 0; const t = { poor: '지갑에 점수가 모자라요', full: '밭이 꽉 찼어요! 익은 귤을 먼저 따 주세요', soon: '아직 자라는 중이에요. 조금만 기다려 주세요', less: '귤이 모자라요. 귤 노트를 다시 열어 봐 주세요', few: `${R.ready}그루가 모이면 맞혀 볼 수 있어요`, gone: '그 친구를 찾지 못했어요', bare: '아직 귤나무를 심지 않은 밭이에요. 나무를 심으면 물을 줄 수 있어요!', wet: '오늘은 이미 물을 줬어요. 내일 또 와요!', tired: `물 주기는 하루에 ${R.day}곳까지 할 수 있어요. 내일 또 도와줘요!` }[m.why]; if (t) ui.toast(t, 3500); }
  if (ui.busy() === 'fplant') plantDraw();
};
const gifts = []; $('fn-ok').onclick = () => ui.close();

/* ---------- 친구 밭에 물 주기 ---------- */
/* 가까운 두둑 앞까지 걸어가서 물뿌리개로 물을 줍니다. 서버에는 물이 땅에 닿을 때 알립니다 */
let pour = null, drops = null; const dm = new T.Matrix4(), ROWS = MV.FIELD.ROWS;
const water = () => {
  const Z = here(), me = G.me; if (!Z || Z.owner === net.id || Z.watered || pour) return; if (net.state !== 'on') { off(); return; } ui.close(); const x = Math.max(-9, Math.min(9, me.x)), side = z => (me.z >= z ? 1 : -1), z = ROWS.reduce((a, b) => (Math.abs(b - me.z) < Math.abs(a - me.z) ? b : a)); const d = x < -7 ? 1 : -1; pour = { Z, t: 0, w: 0, x: x + d * 1.5, z, d }; if (Math.abs(me.z - z) > 1.9) me.goal = { x, z: z + side(z) * 1.5, t: 0, next: null }; bar();   // 물뿌리개를 든 쪽으로 비스듬히 서야 물줄기가 몸에 가려지지 않습니다
};
const pouring = (dt, Z) => {
  if (Z !== pour.Z) { pour = null; if (drops) drops.count = 0; return; } const me = G.me;
  if (!pour.on) { pour.w += dt; if (me.goal && pour.w < 5) return; if (Math.hypot(me.x - pour.x, me.z - pour.z) > 3.6) { const a = Math.atan2(pour.x - me.x, pour.z - me.z); pour.x = me.x + Math.sin(a) * 1.4; pour.z = me.z + Math.cos(a) * 1.4; } pour.on = 1; G.perform('water', new T.Vector3(pour.x, 0, pour.z)); MV.sfx('pop'); }
  if (!drops || drops.parent !== Z.scene) { drops ||= new T.InstancedMesh(MV.ball(.08, 7, 5), new T.MeshBasicMaterial({ color: '#6cc8f2' }), 90); drops.frustumCulled = false; Z.scene.add(drops); }
  pour.t += dt; let c = 0; const dx = pour.x - me.x, dz = pour.z - me.z; for (let j = 0; j < 90; j++) { const u = pour.t * 1.45 - j * .0145 - .3; if (u < 0 || u > 1) continue; const w = (j * .618) % 1 - .5, e = (j * .37) % 1, q = .28 + u * (.6 + e * .75), f = w * u * 1.5; dm.makeTranslation(me.x + dx * q - dz * f, 1.25 + u * 1.1 - 2.2 * u * u, me.z + dz * q + dx * f); drops.setMatrixAt(c++, dm); } /* 부챗살처럼 퍼지는 물줄기 */ drops.count = c; drops.instanceMatrix.needsUpdate = true;
  if (!pour.sent && pour.t > 1.1) { pour.sent = 1; net.farm('water'); } if (pour.t > 2.2) { pour = null; drops.count = 0; bar(); }
};
/* ---------- 아래쪽 단추 ---------- */
let sig = ''; const bar = () => {
  const Z = here(), on = !!Z && !ui.busy() && !MV.deco.on && document.body.classList.contains('title') === false; $('fm-bar').hidden = !on; document.body.classList.toggle('farming', on); if (!on) return; const L = $('fm-l'), M = $('fm-m'), N = $('fm-r'), set = (b, t, dis) => { if (b.textContent !== t) b.textContent = t; b.hidden = !t; b.disabled = !!dis; };
  if (Z.owner !== net.id) { set(L, '다른 밭 가기'); if (Z.watered || (Z.bare && !Z.count)) set(M, '내 밭으로'); else set(M, pour ? '물 주는 중' : '물 주기', !!pour); set(N, '친구 도감'); return; }
  const ripe = Z.slots.filter((_, i) => Z.ripe(i)).length, n = Z.count; set(L, ripe || n || last ? '모종 고르기' : ''); set(N, '귤 노트'); if (ripe) set(M, ripe > 1 ? `모두 따기 ${ripe}그루` : '귤 따기'); else if (n >= R.slots || (n && !last)) set(M, '쑥쑥 자라는 중', true); else set(M, last && last.every(met) ? `${Math.min(R.row, R.slots - n)}그루 또 심기` : '모종 심기');
};
$('fm-l').onclick = () => { const Z = here(); if (!Z) return; Z.owner === net.id ? plantOpen() : MV.farmVisit(); };
$('fm-m').onclick = () => { const Z = here(); if (!Z) return; if (Z.owner !== net.id) { if (!Z.watered && !(Z.bare && !Z.count)) { water(); return; } const id = MV.farmDoor(); if (id) G.go(id); return; } if (Z.slots.some((_, i) => Z.ripe(i))) pickAll(); else if (Z.count < R.slots) { if (last && last.every(met)) { sel = [...last]; plant(R.row); } else plantOpen(); } };
$('fm-r').onclick = () => { const Z = here(); if (!Z) return; if (Z.owner === net.id) { open(); return; } const D = Z.dex || [], n = STARTERS.length + D.length; ui.talk(Z.name, `지금까지 귤 ${n}가지를 만났어요.${D.length ? ` ${j(D.map(n_).join(', '), '을', '를')} 직접 키웠대요!` : ' 아직 새 품종은 못 만났대요.'}`); };

/* ---------- 너구리 농부 ---------- */
let tip = 0; const TIPS = ['청견은 온주밀감과 오렌지를 섞으면 나와요. 새 품종을 만드는 첫걸음이지요!', '한라봉을 만나고 싶으면 청견부터 키워 봐요.', '몇 그루만 심어서는 확률을 알기 어려워요. 우다다 심어 봐요!', '상상의 귤은 어떤 모종을 섞느냐에 따라 다른 것이 나와요.', '같은 모종 두 개를 섞으면 똑같은 귤만 열린답니다.', '레드향은 서지향과 폰칸의 자식이에요. 서지향부터 만나 봐요!', '마을 노트에는 모두가 심은 결과가 모여 있어요. 확률을 맞힐 때 꼭 봐요!', '귤이 많이 남으면 나한테 팔아요. 새 품종과 상상의 귤은 값을 더 쳐 줄게요!', '친구가 밭에 물을 주면 귤이 더 열려서 팔 때도 든든하지요!', '친구 밭에 물을 주면 친구의 나무마다 귤이 더 열려요. 세 명이 주면 무지개도 뜬답니다!'];
MV.farmTalk = () => { const Z = here(); if (!Z) return; Z.host.avatar.emote('wave'); MV.sfx('pop'); if (Z.owner !== net.id) { ui.talk(NAME, `여기는 ${j(Z.name, '이에요', '예요')}. ${Z.watered ? '물을 줘서 흙이 촉촉해졌네요. 고마워요!' : '물을 주면 친구의 나무마다 귤이 하나씩 더 열려요!'}`, [['내 밭으로 가기', () => { const id = MV.farmDoor(); if (id) G.go(id); }]]); return; } ui.talk(NAME, my.d.length || Z.count ? TIPS[tip++ % TIPS.length] : '어서 와요! 모종 두 개를 섞어 심으면 부모를 닮은 귤이나 처음 보는 귤이 열려요. 한번 심어 볼래요?', [['모종 고르기', plantOpen], ...(!loaded || sum(my.b) ? [['귤 팔기', () => sellOpen()]] : []), ['귤 노트 보기', () => open(), 'plain']]); };

/* ---------- 밭에서 ---------- */
let barT = 0, wasRipe = 0; MV.steps.push((dt, Z, mode) => {
  if (wait > 0) wait -= dt; if (mode === 'play' && gifts.length && !ui.busy()) { const g = gifts.shift(); if (g.r) { const l = g.r; ui.toast(`${l.slice(0, 2).join('님, ')}님${l.length > 2 ? ` 말고도 ${l.length - 2}명이` : '이'} 내 귤밭에 물을 주고 갔어요! 앞으로 따는 나무 ${R.wet}그루는 귤이 더 많이 열려요`, 7000); MV.sfx('ok'); return; } const n = MV.cleanName(g.n); ui.toast(`${n}님이 ${n_(g.k)} ${g.c}개를 선물했어요! 귤 노트의 상자에서 꺼내 먹거나 들고 다닐 수 있어요`, 7000); MV.sfx('ok'); }
  if (pour) pouring(dt, Z); if ((barT -= dt) <= 0) { barT = .2; bar(); } if (!Z.field || net.state !== 'on') { shown = ''; askT = 0; wasRipe = 0; return; } if (shown !== Z.id && (askT -= dt) <= 0) { askT = .45; net.farm('see'); }
  if (Z.owner === net.id) { const n = Z.slots.filter((_, i) => Z.ripe(i)).length; if (n && !wasRipe && shown === Z.id) { MV.sfx('ok'); const f = Z.slots.find((s, i) => s && Z.ripe(i) && !met(s.k)); if (f) { Z.host.avatar.emote('jump'); ui.toast('처음 보는 귤이 열렸어요! 얼른 따 봐요', 3500); } } wasRipe = n; }
});
/* 나무, 농부, 알림판 누르기 */
MV.taps.push(ray => {
  const Z = here(); if (!Z || ui.busy() || MV.over > .3) return false; const o = ray.ray.origin, c = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(); let best = null, bd = 1e9; const test = (x, z, r, h, f) => { a.set(x, .5, z); b.set(x, h, z); const d = Math.sqrt(ray.ray.distanceSqToSegment(a, b, null, c)), l = c.distanceTo(o); if (d < r && l < bd) { bd = l; best = f; } };
  Z.slots.forEach((s, i) => { if (!s) return; const [x, z] = Z.slot(i); test(x, z, .85, 2.1, () => { if (!Z.ripe(i)) ui.toast('아직 자라는 중이에요', 2000); else if (Z.owner === net.id) pickAll(i); else ui.toast(`${Z.name}의 ${n_(s.k)} 나무예요`, 2500); }); }); test(Z.host.x, Z.host.z, .5, 1.5, () => MV.farmTalk()); test(6.3, 6.9, .9, 1.7, () => MV.farmVisit());
  if (!best) return false; for (const m of G.others?.values?.() || []) if (m.zid === Z.id) { a.set(m.x, .2, m.z); b.set(m.x, 1.5, m.z); if (Math.sqrt(ray.ray.distanceSqToSegment(a, b, null, c)) < .45 && c.distanceTo(o) < bd + 1) return false; } best(); return true;
});
MV.hubAdd('<circle cx="12" cy="14" r="7.5" fill="none"/><path d="M12 6.500V4M12 5.500c1.500-2.500 4-3 6-2-1 2.300-3.300 3-6 2z" fill="none"/>'.replace(/00/g, ''), '귤 노트', () => open('dex'));
MV.farmUi = { water, get bin() { return bin; }, get pour() { return pour; }, get my() { return my; }, get all() { return all; }, open, plant, pickAll, set sel(v) { sel = v; } };
})();
