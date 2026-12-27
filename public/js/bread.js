/* 오늘의 빵: 섬마다 하나씩, 날마다 자리를 바꿔 카페에서 팝니다. 규칙은 src/bread.js, 여기서는 모양과 진열장, 사는 창, 혜택 표시를 만듭니다.
 * 카페 안은 하나이고, 어느 섬의 문으로 들어왔는지(village.town)에 따라 진열장의 빵이 달라집니다. */
(() => {
const MV = window.MV, T = window.THREE, { net, ui } = MV, { BREAD, breadOf, slotOf, worthFrom } = MV.BREADS, G = MV.game, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, PI = Math.PI;
if (!G || !MV.Kit) return; const { Kit, ball, cyl, caps, torus, rbox } = MV, J = (w, a, b) => w + MV.josa(w, a, b), won = n => n.toLocaleString('ko-KR');

/* ---------- 빵 모양 ---------- 손에 드는 크기. 앞(+z)이 보기 좋게 */
const MAKE = {
  crois: k => { const N = 11; for (let i = 0; i < N; i++) { const t = i / (N - 1) - .5, e = Math.abs(t) * 2, a = t * 2.7, r = .088 * (1 - e ** 1.5 * .72), x = Math.sin(a) * .155, y = .2 - (1 - Math.cos(a)) * .15 - .088; k.add(ball(1, 16, 12), i % 2 ? '#bb6a24' : '#d88d3e', { x, y, z: 0, sx: .034 - e * .008, sy: r, sz: r * .95, rz: -a, top: i % 2 ? '#e0a052' : '#f8d08c' }); } },
  salt: k => { [[0, .092, .052], [-.052, .086, .042], [.052, .086, .042], [-.1, .07, .036], [.1, .07, .036], [-.14, .048, .03], [.14, .048, .03]].forEach(([x, r, w], i) => k.add(ball(1, 18, 14), i % 2 ? '#d59648' : '#dfa455', { x, y: .092, sx: w, sy: r, sz: r, rz: x * 1.2, top: '#fbdc9f' })); [[-.03, .02], [.01, -.015], [.035, .035], [-.005, .05], [-.055, .03], [.06, .005], [.02, .07], [-.03, .068], [-.075, -.005], [.08, .035]].forEach(([x, z], i) => k.add(rbox(.017, .014, .017, .003, 1), '#ffffff', { x, y: .092 + Math.sqrt(Math.max(0, .0082 - z * z)) * (1 - Math.abs(x) * 1.3) + .002, z, ry: i, rx: z * 6 })); },
  anpan: k => { k.add(ball(1, 22, 14), '#a95f2a', { y: .095, sx: .15, sy: .095, sz: .15, top: '#dd9a55' });  k.add(ball(1, 12, 8), '#8a4a1f', { y: .178, sx: .045, sy: .014, sz: .045 }); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .013 * Math.sqrt(i); k.add(ball(1, 6, 4), '#2f2420', { x: Math.cos(a) * r, y: .191, z: Math.sin(a) * r, sx: .0065, sy: .004, sz: .0045, ry: a }); } },
  toast: k => { const slab = (w, h, d, c, z, top) => { k.add(rbox(w, h, d, .025), c, { y: h / 2 + .01, z, top }); [-1, 1].forEach(s => k.add(cyl(w * .29, w * .29, d, 20), c, { x: s * w * .24, y: h + .002, z, rx: PI / 2, top })); k.add(rbox(w * .5, w * .24, d, .01), c, { y: h + .015, z, top }); }; slab(.25, .18, .07, '#b9702f', 0, '#cf8a44'); slab(.21, .155, .078, '#fff0cf', 0, '#fffaf0'); k.add(rbox(.075, .06, .02, .008), '#ffd95a', { x: .01, y: .13, z: .047, rz: .15, top: '#ffe98f' }); },
  cinna: k => { k.at(0, .15, 0, 0, 1, q => { q.add(cyl(.145, .145, .1, 28), '#d9954a', { rx: PI / 2 - .25, top: '#efbf7c' }); const P = []; for (let i = 0; i < 26; i++) { const t = i / 25, a = t * PI * 4.6, r = .015 + t * .112; P.push([Math.cos(a) * r, Math.sin(a) * r]); } P.forEach(([x, y], i) => { const n = P[i + 1]; if (!n) return; const l = Math.hypot(n[0] - x, n[1] - y); q.add(caps(.0095, l), '#7a3f1c', { x: (x + n[0]) / 2, y: ((y + n[1]) / 2) * .97 + .012, z: .05 - ((y + n[1]) / 2) * .25, rz: Math.atan2(n[1] - y, n[0] - x) - PI / 2 }); }); [[-.05, .06], [.04, .035], [0, -.03], [.07, -.04], [-.075, -.02], [.01, .095]].forEach(([x, y], i) => q.add(ball(1, 9, 7), '#ffffff', { x, y, z: .062 - y * .25, sx: .026 + (i % 2) * .012, sy: .013, sz: .009, rz: i })); }); },
  caste: k => { k.add(rbox(.25, .13, .15, .012), '#ffd35c', { x: -.015, y: .075, top: '#ffe58f' }); k.add(rbox(.254, .028, .154, .012), '#9a5524', { x: -.015, y: .147, top: '#b56a31' }); k.add(rbox(.252, .016, .152, .006), '#c98a45', { x: -.015, y: .012 }); k.add(rbox(.045, .13, .15, .01), '#ffdc74', { x: .15, y: .075, rz: -.14, top: '#ffe99a' }); k.add(rbox(.049, .028, .154, .01), '#9a5524', { x: .16, y: .145, rz: -.14 }); },
  donut: k => { k.at(0, .15, 0, 0, 1, q => { q.add(torus(.09, .056, 14, 30), '#d99a52', { rx: -.3, top: '#eebb78' }); q.add(torus(.09, .054, 14, 30), '#f58bb0', { y: .003, z: .012, rx: -.3, top: '#ffb3cc' }); const C = ['#ffd34f', '#ffffff', '#5cc0b2', '#8f6ad1', '#ff6f59']; for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2 + (i % 3) * .1, r = .09 + ((i * 7) % 5 - 2) * .013, x = Math.cos(a) * r, y = Math.sin(a) * r; q.add(caps(.0052, .017), C[i % 5], { x, y: y * .955, z: .07 - y * .3 - Math.abs(r - .09) * .4, rz: i * 1.9, rx: -.3 }); } }); },
  bague: k => { k.at(0, .02, 0, 0, 1, q => { q.add(caps(.05, .27, 6, 16), '#c07a30', { x: .02, y: .2, rz: -.32, top: '#eab869' }); [-.085, -.02, .045, .11].forEach(t => { const x = .02 + Math.sin(.32) * t, y = .2 + Math.cos(.32) * t; q.add(ball(1, 10, 7), '#fbe3b0', { x, y, z: .043, sx: .034, sy: .0115, sz: .012, rz: .42 }); }); q.add(cyl(.07, .052, .17, 16), '#d9b98a', { x: -.02, y: .085, rz: -.32, top: '#f1dcb4' }); q.add(cyl(.066, .064, .03, 18), '#2c918b', { x: -.018, y: .092, rz: -.32 }); }); },
};
const make = id => { const g = new T.Group(), k = new Kit(); MAKE[id](k); g.add(k.mesh()); return g; }, pic = (id, up = .45) => MV.shot('bread' + id, () => make(id), 180, 150, up);
/* 새 소식에 쓰는 빵 바구니 */
const basket = () => { const g = new T.Group(), k = new Kit(); k.add(cyl(.36, .3, .1, 30), '#b9783f', { y: .1, top: '#d79a5c' }); k.add(torus(.36, .028, 8, 34), '#8f5a2d', { y: .15, rx: PI / 2 }); [['toast', -.17, .12, -.13, .2, 1.15], ['bague', .2, .1, -.14, -.3, 1.15], ['donut', .2, .1, .12, -.2, 1.05], ['crois', -.14, .12, .16, .15, 1.15]].forEach(([id, x, y, z, ry, s]) => k.at(x, y, z, ry, s, q => MAKE[id](q))); g.add(k.mesh()); return g; };
const today = n => breadOf(n, net.today()), here = () => G.village.town;
MV.breadOn = today; MV.breadTag = n => { const b = BREAD[today(n)]; return `${b.n} (${b.t})`; }; MV.breadLine = n => { const b = BREAD[today(n)]; return `오늘의 빵은 ${b.n}(${b.t})${MV.josa(b.n, '이에요', '예요')}`; };

/* ---------- 카페 진열장과 문 앞 칠판 ---------- */
const X = -.1, Z = -4.6; let C = null, key = '', wait = 0;
const sign = (n, b) => (g, w, h) => { g.fillStyle = '#fff3d6'; g.beginPath(); g.roundRect(5, 5, w - 10, h - 10, 34); g.fill(); g.strokeStyle = '#7c4b33'; g.lineWidth = 9; g.stroke(); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#c0604a'; g.font = `46px ${MV.TITLE}`; g.fillText('오늘의 빵', 40, 58); g.fillStyle = '#5b3524'; g.font = `74px ${MV.TITLE}`; g.fillText(b.n, 40, 128, w - 270); g.fillStyle = '#e0503c'; g.beginPath(); g.roundRect(w - 214, 36, 176, h - 72, 30); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `72px ${MV.TITLE}`; g.fillText(`${b.p}점`, w - 126, h / 2 + 5); };
const easel = (b, img) => (g, w, h) => { MV.chalkBg(g, w, h); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#ffd98a'; g.font = `700 48px ${MV.CHALK}`; g.fillText('오늘의 빵', w / 2, 66); if (img) g.drawImage(img, w / 2 - 92, 82, 184, 153); g.fillStyle = '#fff6df'; g.font = `700 50px ${MV.CHALK}`; g.fillText(b.n, w / 2, 278, w - 24); g.fillStyle = '#ffb3a0'; g.font = `700 42px ${MV.CHALK}`; g.fillText(`${b.p}점`, w / 2, 324); };
const mount = Z0 => { const g = new T.Group(), tx = MV.canvasTex(640, 176, () => {}), hit = new T.Mesh(new T.BoxGeometry(2.8, 2.9, 1.5), new T.MeshBasicMaterial()); const bk = new Kit(); bk.add(rbox(2.5, .8, .16, .07), '#8a5434', { x: X, y: .56, z: -3.79 }); g.add(bk.mesh(), MV.panel(tx, 2.35, .646, { x: X, y: .56, z: -3.7, clear: 1 })); hit.position.set(X, 1.6, Z + .1); hit.visible = false; Z0.scene.add(g, hit); Z0.clicks.push({ mesh: hit, act: 'bread' }); Z0.spots.push({ x: .7, z: -3, r: 1.75, label: '오늘의 빵 보기', run: () => ui.bread() }); C = { g, tx, big: null, box: null }; };
const show3d = id => { [C.big, C.box].forEach(m => { if (m) { C.g.remove(m); m.traverse(o => o.isMesh && o.geometry.dispose()); } }); const k = new Kit(); [[1.37, -4.42, 1.5], [1.82, -4.55, 1.3]].forEach(([y, z, s]) => [-.96, -.32, .32, .96].forEach((x, i) => k.at(X + x, y, z, (i - 1.5) * .12, s, q => MAKE[id](q)))); C.box = new T.Group(); C.box.add(k.mesh()); C.big = make(id); C.big.position.set(X, 2.36, Z); C.big.scale.setScalar(3.1); C.g.add(C.box, C.big); };
MV.steps.push((dt, Zn) => {
  if ((wait -= dt) <= 0) {
    wait = .5; if (!C && G.cafe) mount(G.cafe); const n = here(), id = today(n), k = `${n}${id}${!!C}`; if (k !== key) { key = k; const b = BREAD[id]; if (C) { show3d(id); C.tx.userData.redraw(sign(n, b)); } const t = G.village.easel; t.userData.redraw(easel(b)); const im = new Image(); im.onload = () => { if (key === k) t.userData.redraw(easel(b, im)); }; im.src = pic(id); document.fonts?.load('700 40px Gaegu', b.n).then(() => { if (key === k) t.userData.redraw(easel(b, im.complete && im.naturalWidth ? im : null)); }).catch(() => {}); if (C) document.fonts?.load('40px Jua', b.n + '오늘의빵').then(() => { if (key === k) C.tx.userData.redraw(sign(n, b)); }).catch(() => {}); }
  }
  if (C?.big && Zn === G.cafe) C.big.rotation.y = Math.sin(performance.now() / 1400) * .6;
});

/* ---------- 사는 창 ---------- */
let bought = null;
const more = id => { const b = BREAD[id]; return `${b.d}. ${b.c}번까지${b.x?.includes(1.5) ? ' (점수는 5점 단위로 올려요)' : ''}`; }, eaten = s => net.br[s] && BREAD[net.br[s].b] ? { ...net.br[s], ...BREAD[net.br[s].b] } : null;
const draw = () => {
  if (ui.busy() !== 'bread') return; const n = here(), id = bought || today(n), b = BREAD[id], s = slotOf(id), now = eaten(s), cash = net.cash(), inside = G.zoneId() === 'c', got = net.br.got.length > 0, go = $('br-go'), m = $('br-m'); $('br-s').textContent = `${MV.isle(n).n} 카페에서만 파는 빵이에요. 지갑 ${won(cash)}점`; $('br-pic').src = pic(id); $('br-n').textContent = b.n; $('br-t').textContent = b.t; $('br-d').textContent = more(id); go.disabled = false; go.hidden = false; m.textContent = '';
  if (bought) { go.textContent = s === 'q' ? '문제 풀러 가기' : '좋아요'; go.onclick = () => { bought = null; if (s === 'q') ui.menu(); else ui.close(); }; m.textContent = `${J(b.n, '을', '를')} 먹었어요! 혜택은 다 쓸 때까지 사라지지 않아요.${friends}`; }
  else if (!inside) { go.textContent = '카페 앞으로 가기'; go.onclick = () => { ui.close(); G.sail(n, 'c'); }; m.textContent = got ? '오늘은 이미 샀어요' : '카페 안의 진열장에서 살 수 있어요'; }
  else { go.textContent = `${b.p}점 내고 먹기`; go.onclick = () => { go.disabled = true; m.textContent = '빵을 꺼내는 중이에요'; if (!net.buyBread(n, id)) { go.disabled = false; m.textContent = net.why; } };
    if (got) { go.disabled = true; go.textContent = '오늘은 이미 샀어요'; m.textContent = '빵은 하루에 하나만 살 수 있어요. 내일은 또 다른 빵이 나와요!'; } else if (now) { go.disabled = true; m.textContent = `지금 먹은 ${now.n} 혜택이 ${now.n2}번 남았어요. 다 쓰고 나면 살 수 있어요`; } else if (cash < b.p) { go.disabled = true; m.textContent = `지갑에 ${won(b.p - cash)}점이 더 있으면 살 수 있어요. 문제를 풀어 모아 보세요!`; } else if (!net.left()) m.textContent = `오늘은 ${MV.capText()}을 다 모았어요. ` + '혜택은 남겨 두었다가 내일 써도 돼요';
    else { const f = s === 'q' ? worthFrom(id, MV.MENU.map(q => q.pt)) : 0, q = MV.MENU.find(q => q.pt === f); m.textContent = `빵은 하루에 하나만 살 수 있어요${q && q !== MV.MENU[0] ? `. ${q.name}(${q.pt}점)부터 풀면 빵값보다 많이 돌려받아요` : ''}`; } }
  const u = $('br-l'); u.textContent = ''; for (let i = 1; i <= MV.openIsles(net.homes.keys()); i++) { if (i === n) continue; const q = today(i), c = BREAD[q], li = el('li'), a = el('button'), im = el('img'), t = el('div'); a.type = 'button'; im.src = pic(q); im.alt = ''; t.append(el('small', '', MV.isle(i).n), el('b', '', c.n), el('span', '', c.t)); a.append(im, t, el('em', net.br.got.includes(q) ? 'did' : '', net.br.got.includes(q) ? '샀어요' : `${c.p}점`)); a.onclick = () => { ui.close(); G.sail(i, 'c'); }; li.append(a); u.append(li); }
};
let friends = '';
ui.bread = () => { bought = null; friends = ''; ui.show('bread'); draw(); $('bread').scrollTop = 0; };
$('mn-bread').onclick = () => ui.bread(); $('m-bread').onclick = e => { e.stopPropagation(); ui.bread(); };
const menu0 = ui.menu; ui.menu = rect => { const id = today(here()), b = BREAD[id], m = $('mn-bread'); m.querySelector('img').src = pic(id); m.querySelector('b').textContent = b.n; m.querySelector('span').textContent = `먹으면 ${b.t}`; m.querySelector('em').textContent = `${b.p}점`; menu0(rect); };

/* ---------- 남은 혜택 보여 주기 ---------- */
net.br = { got: [], q: null, p: null }; const tidy = s => (s && Object.hasOwn(BREAD, s.b) && s.n > 0 ? { b: s.b, n: Math.floor(s.n), n2: Math.floor(s.n) } : null);
const chip = () => {
  const l = ['q', 'p'].map(eaten).filter(Boolean), m = $('m-bread'), sig = l.map(e => e.b + e.n2).join(); if (m.dataset.k !== sig) { m.dataset.k = sig; m.textContent = ''; m.hidden = !l.length; l.forEach(e => { const s = el('span'), i = el('img'); i.src = pic(e.b); i.alt = ''; s.append(i, `${e.n2}번`); s.title = `${e.n}: ${e.t}, ${e.n2}번 남음`; m.append(s); }); }
  const q = $('q-bread'), e = eaten('q'); q.hidden = !e; if (e) { q.textContent = ''; const i = el('img'); i.src = pic(e.b); i.alt = ''; q.append(i, `${e.n}: ${e.t}, ${e.n2}번 남음`); }
};
MV.ateOff = () => { document.querySelectorAll('.ate').forEach(e => e.remove()); chip(); };
/* 빵 덕분에 점수가 더 올랐을 때. was: 원래 점수, v: 빵을 먹은 점수, p: 실제로 오른 점수 */
const ate = m => {
  const b = BREAD[m.b], now = ui.busy(), end = m.on === 'quiz' && now === 'quiz' ? $('q-end') : m.on === 'otter' && now === 'otter' ? $('ot-end') : m.on === 'stall' && now === 'fair' ? $('fr-end') : null, how = b.x?.length > 1 ? `${m.v / m.was}배` : b.add ? `${b.add}점 더` : `${b.x[0]}배`, left = m.n ? `${m.n}번 남았어요` : '혜택을 다 썼어요. 내일은 어떤 빵을 먹어 볼까요?'; chip();
  if (end && !end.hidden && !end.classList.contains('no')) {
    const t = end.querySelector('b'), s = end.querySelector('p')?.firstChild; t.textContent = t.textContent.replace(/\+[\d,]+점/, `+${won(m.p)}점`); if (s?.nodeType === 3) s.data = s.data.replace(/모두 [\d,]+점/, `모두 ${won(net.me.pt)}점`);
    end.querySelectorAll('.ate').forEach(e => e.remove()); const q = el('p', 'ate'), i = el('img'); i.src = pic(m.b); i.alt = ''; q.append(i, `${b.n} ${how}! ${left}`); t.after(q); return;
  }
  ui.toast(`${b.n} ${how}! ${m.p}점을 받았어요. ${left}`, 5000);
};
net.onBread = (how, m) => {
  if (how === 'me') { net.br = { got: Array.isArray(m?.got) ? m.got : [], q: tidy(m?.q), p: tidy(m?.p) }; chip(); if (!bought) draw(); return; }
  if (how === 'ate') return ate(m);
  if (how === 'bought') { bought = m.b; friends = !BREAD[m.b].share ? '' : m.who ? ` 카페에 있던 친구 ${m.who}명과 나눠 먹었어요!` : ' 지금은 카페에 다른 친구가 없어서 혼자 먹었어요.'; G.treat(m.b); G.me.avatar.emote('jump'); MV.sfx('buy'); setTimeout(() => MV.sfx('ok'), 260); ui.money(); if (ui.busy() === 'bread') draw(); else { bought = null; ui.toast(`${J(BREAD[m.b].n, '을', '를')} 먹었어요! ${more(m.b)}`, 5000); } return; }
  if (how === 'shared') { if (MV.hidden?.(m.id)) return; if (!G.me.seat) G.treat(m.b); MV.sfx('ok'); ui.toast(`${m.n}님이 ${J(BREAD[m.b].n, '을', '를')} 나눠 줬어요! 카페 문제 점수가 2배예요. ${BREAD[m.b].c}번까지`, 7000); return; }
  draw(); const t = { gone: '방금 날짜가 바뀌어서 오늘의 빵도 바뀌었어요', got: '빵은 하루에 하나만 살 수 있어요', full: '먹고 있는 빵의 혜택을 다 쓰고 나면 살 수 있어요', poor: '지갑의 점수가 모자라요', where: '카페 안의 진열장에서 살 수 있어요' }[m.why] || '빵을 사지 못했어요. 다시 해 주세요'; if (ui.busy() === 'bread') $('br-m').textContent = t; else ui.toast(t, 5000);
};
MV.bread = { basket, draw, make, pic, today, state: () => ({ C, bought }) };
})();
