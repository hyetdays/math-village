/* 옷가게와 미용실의 고르는 창, 그리고 옷장. 파는 것은 src/wear.js, 모양은 js/wear.js, 가게 건물은 js/wearshops.js에 있습니다.
 * mode: cl 옷가게, hr 미용실, me 옷장(산 것만, 어디서나). 사기 전에 내 캐릭터에 입혀 볼 수 있습니다 */
(() => {
const MV = window.MV, { net, ui } = MV, { WEAR, DYES, kindOf, sells } = MV.WEAR, G = MV.game, $ = id => document.getElementById(id); if (!G) return; const V = G.village, el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, won = n => n.toLocaleString('ko-KR'), J = (w, a, b) => w + MV.josa(w, a, b), to = w => { const c = (w.charCodeAt(w.length - 1) - 0xac00) % 28; return w + (c && c !== 8 ? '으로' : '로'); }, NAME = { cl: '옷가게', hr: '미용실' };
let mode = 'cl', k = 'cl', shop = 1, pick = 0, hc = 0, turn = 0, busy = false, note = '';
const mine = () => net.me.look || G.me.avatar.look, has = i => !i || net.cw[k].includes(i), on = i => mine()[k] === i, goods = () => WEAR[k].map((o, i) => i).filter(i => (mode === 'me' ? has(i) : !i || has(i) || sells(k, i, shop))), others = () => (mode === 'me' ? [] : WEAR[k].map((o, i) => i).filter(i => WEAR[k][i].i && !has(i) && !sells(k, i, shop)));
/* 내 캐릭터에 입혀 본 그림. far: 전체, 아니면 목록의 작은 그림 */
const shot = (o, ry, w) => { const l = MV.cleanLook({ ...mine(), ...o }); return MV.shot(`wr${JSON.stringify(l)}${ry}/${w}`, () => { const v = new MV.Avatar(l); v.update(.001, 0, false); v.eyes.scale.y = 1; v.root.rotation.y = ry + .3; return v.root; }, w, w, .14); };
let wait = [], waitT = 0; const paint = () => { waitT = 0; const end = performance.now() + 14; while (wait.length && performance.now() < end) { const [img, o] = wait.shift(); if (img.isConnected) img.src = shot(o, 0, 150); } if (wait.length) waitT = setTimeout(paint, 16); }, lazy = (img, o) => { wait.push([img, o]); waitT ||= setTimeout(paint, 0); };
const wearing = () => (k === 'hr' ? { hr: pick, hc } : { cl: pick }), big = () => { $('wr-pic').src = shot(wearing(), turn * Math.PI / 2, 340); };
const list = () => {
  wait = []; const cell = (i, far) => { const o = WEAR[k][i], li = el('li'), b = el('button', has(i) ? 'own' : ''), im = el('img'); b.type = 'button'; b.dataset.i = i; im.alt = ''; b.setAttribute('aria-pressed', i === pick); lazy(im, k === 'hr' ? { hr: i, hc } : { cl: i }); b.append(im, el('b', '', o.n), el('span', '', on(i) ? '입는 중' : has(i) ? '내 옷장에 있어요' : far ? MV.isle(o.i).n : `${won(o.p)}점`)); if (k === 'hr' && on(i)) b.lastChild.textContent = '지금 머리'; if (o.i && !far) b.append(el('em', '', mode === 'me' ? MV.isle(o.i).n : has(i) && !sells(k, i, shop) ? MV.isle(o.i).n : '이 섬에서만')); b.onclick = () => { pick = i; note = ''; [...$('wear').querySelectorAll('li button')].forEach(q => q.setAttribute('aria-pressed', q === b)); MV.sfx('pop'); now(); }; li.append(b); return li; };
  const L = $('wr-l'), O = $('wr-o'), far = others(); L.textContent = O.textContent = ''; /* 이 섬에서만 파는 것을 맨 앞에 */ const l = goods(); if (mode !== 'me') l.sort((a, b) => (WEAR[k][b].i === kindOf(shop)) - (WEAR[k][a].i === kindOf(shop))); l.forEach(i => L.append(cell(i))); far.forEach(i => O.append(cell(i, 1))); $('wr-oh').textContent = far.length ? `다른 섬에서만 파는 ${k === 'cl' ? '옷' : '머리 모양'}` : '';
};
const now = () => {
  if (ui.busy() !== 'wear') return; const o = WEAR[k][pick], cash = net.cash(), go = $('wr-go'), msg = $('wr-m'), same = on(pick) && (k === 'cl' || mine().hc === hc), what = k === 'cl' ? '입기' : '이 머리로 하기'; $('wr-n').textContent = o.n; $('wr-d').textContent = o.d; big();
  $('wr-dye').hidden = k !== 'hr' || !pick; [...$('wr-dye').children].forEach((b, i) => b.setAttribute('aria-pressed', i === hc)); const cap = mine().acc; let t = note; go.disabled = busy;
  if (has(pick)) { go.textContent = same ? (k === 'cl' ? '지금 입고 있어요' : '지금 이 머리예요') : on(pick) ? '이 색으로 바꾸기' : what; go.disabled = busy || same; go.onclick = () => send(() => net.dress(k === 'cl' ? [pick, mine().hr, mine().hc] : [mine().cl, pick, hc])); }
  else if (!sells(k, pick, shop) || mode === 'me') { const n = Array.from({ length: MV.openIsles(net.homes.keys()) }, (_, i) => i + 1).find(n => sells(k, pick, n)); go.textContent = `${to(MV.isle(n).n)} 가기`; t ||= `${MV.isle(n).n} ${NAME[k]}에서만 ${won(o.p)}점에 팔아요`; go.onclick = () => { ui.close(); G.sail(n, 'q' + MV.MORE[MV.design(n).id - 1].findIndex(q => q.wear === k)); }; }
  else { go.textContent = `${won(o.p)}점 내고 ${what}`; if (cash < o.p) { go.disabled = true; t ||= `지갑에 ${won(o.p - cash)}점이 더 있으면 살 수 있어요`; } go.onclick = () => send(() => net.buyWear(shop, k, pick)); }
  if (!t && k === 'hr' && pick && MV.hatOn(cap)) t = `지금 쓴 ${J(MV.LOOK.acc[cap], '을', '를')} 벗으면 머리 모양이 다 보여요`; msg.textContent = t;
  $('wr-s').textContent = mode === 'me' ? '산 옷과 머리는 언제 어디서나 무료로 바꿀 수 있어요' : `지갑에 ${won(cash)}점 있어요`;
};
let slow = 0; const send = f => { busy = true; note = ''; now(); clearTimeout(slow); slow = setTimeout(() => { if (busy) { busy = false; now(); } }, 9000); if (!f()) { busy = false; note = net.why || '연결을 확인해 주세요'; now(); } };
const draw = () => { $('wr-h').textContent = mode === 'me' ? '내 옷장' : `${MV.isle(shop).n} ${NAME[k]}`; $('wr-tab').hidden = mode !== 'me'; [...$('wr-tab').children].forEach(b => b.setAttribute('aria-selected', b.dataset.k === k)); $('wr-t').textContent = mode === 'me' ? '새 옷은 섬마다 있는 옷가게에서, 새 머리는 미용실에서 살 수 있어요. 섬마다 그 섬에서만 파는 것이 하나씩 있어요.' : k === 'cl' ? '옷 색과 새겨 둔 기호는 그대로예요. 한 번 산 옷은 ‘더 보기’의 ‘내 옷장’에서 언제든 무료로 갈아입을 수 있어요. 점수를 내도 순위 점수는 줄지 않아요.' : '머리 색은 언제든 무료로 바꿀 수 있어요. 한 번 산 머리 모양은 ‘더 보기’의 ‘내 옷장’에 남아요. 점수를 내도 순위 점수는 줄지 않아요.'; list(); now(); };
const start = () => { const l = mine(); hc = l.hc; turn = 0; busy = false; note = ''; const own = WEAR[k].findIndex((o, i) => o.i === kindOf(shop) && !has(i)); pick = mode === 'me' || own < 0 ? l[k] : own; };
MV.wearOpen = m => { mode = m; k = m === 'hr' ? 'hr' : 'cl'; shop = V.town; ui.show('wear'); start(); draw(); $('wear').scrollTop = 0; $('wear').querySelector('.ticket').scrollTop = 0; };
$('wr-tab').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.k === k) return; k = b.dataset.k; start(); draw(); MV.sfx('pop'); }; $('wr-turn').onclick = () => { turn = (turn + 1) % 4; big(); MV.sfx('pop'); };
DYES.forEach(([n, c], i) => { const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', n); b.title = n; b.style.setProperty('--c', c || 'conic-gradient(#c98f5a,#f4d9b0,#8d6a55,#f0a35e,#a9b7c9,#c98f5a)'); b.onclick = () => { hc = i; note = ''; now(); list(); MV.sfx('pop'); }; $('wr-dye').append(b); });
net.onWear = (how, m) => {
  if (how === 'me') { if (ui.busy() === 'wear' && !busy) now(); return; }
  busy = false; if (how === 'ok') {
    const l = net.me.look; if (ui.look) Object.assign(ui.look, l); G.me.avatar.set(l); if (!G.me.seat) G.me.avatar.emote('jump'); MV.sfx(m.p ? 'buy' : 'pop'); if (m.p) setTimeout(() => MV.sfx('ok'), 260); ui.money(); const o = WEAR[m.k === 'hr' ? 'hr' : 'cl'][l[m.k === 'hr' ? 'hr' : 'cl']];
    if (ui.busy() === 'wear') { draw(); if (m.p) $('wr-m').textContent = m.k === 'hr' ? '새 머리가 잘 어울려요!' : '새 옷이 잘 어울려요!'; } else if (m.p) ui.toast(`${J(o.n, '을', '를')} 샀어요!`, 4000); return;
  }
  note = { poor: '지갑의 점수가 모자라요', where: `${NAME[k]} 앞에서 살 수 있어요`, gone: '이 가게에서는 팔지 않아요' }[m.why] || '하지 못했어요. 다시 해 주세요'; if (ui.busy() === 'wear') now(); else ui.toast(note, 5000);
};
})();
