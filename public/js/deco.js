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
  $('bd-h').textContent = h && h.plot ? '내 집 고치기' : `공터 ${plot}에 집 짓기`; $('bd-tip').hidden = !(h && h.plot && net.move); drawBuild(); ui.show('build');
};
const dots = (id, list, key, name) => { const b = $(id); b.textContent = ''; list.forEach((c, i) => { const n = el('button'); n.type = 'button'; n.style.setProperty('--c', c); n.setAttribute('aria-label', `${name} ${i + 1}`); n.setAttribute('aria-pressed', B[key] === i); n.onclick = () => { B[key] = i; drawBuild(); }; b.append(n); }); };
const drawBuild = () => {
  const h = home(), cash = net.cash(), base = h ? MV.HOMES[h.k].p : 0, cost = Math.max(0, MV.HOMES[B.k].p - base), go = $('bd-go');
  $('bd-pic').src = MV.shot('', () => MV.buildOut({ k: B.k, wl: B.wl, rf: B.rf }), 520, 360); $('bd-cash').textContent = `지갑에 ${won(cash)} 있어요`;
  const t = $('bd-types'); t.textContent = ''; MV.HOMES.forEach((m, i) => { const n = el('button'); n.type = 'button'; const d = Math.max(0, m.p - base); n.append(el('b', '', m.n), el('span', '', m.note), el('em', '', h && i === h.k ? '지금 집' : h && i < h.k ? '지금보다 작은 집' : d ? won(d) : '0점')); n.disabled = !!h && i < h.k; n.setAttribute('aria-pressed', B.k === i); n.onclick = () => { B.k = i; drawBuild(); }; t.append(n); });
  dots('bd-wall', MV.WALLS, 'wl', '벽 색'); dots('bd-roof', MV.ROOFS, 'rf', '지붕 색');
  const same = h && h.plot === B.plot && h.k === B.k && h.wl === B.wl && h.rf === B.rf, taken = !(h && h.plot) && net.homes.get(B.plot);
  go.disabled = same || cost > cash || !!taken; go.textContent = taken ? '방금 다른 집이 지어졌어요' : cost > cash ? `${won(cost - cash)} 더 모으면 지을 수 있어요` : same ? '바꾼 것이 없어요' : !h ? `${won(cost)} 내고 짓기` : !h.plot ? cost ? `${won(cost)} 내고 여기에 짓기` : '여기로 옮겨 짓기' : cost ? `${won(cost)} 더 내고 바꾸기` : '색 바꾸기';
};
$('bd-go').onclick = () => {
  const h = home(), fresh = !h || !h.plot, next = { own: {}, put: [], wp: 'w0', fl: 'f0', ...(h || {}), k: B.k, wl: B.wl, rf: B.rf }; if (fresh) { next.plot = B.plot; next.t = Date.now(); if (net.homes.get(B.plot)) { drawBuild(); return; } }
  if (!MV.game.build(next, fresh ? B.plot : 0)) { if (net.why) ui.toast(net.why, 5000); drawBuild(); return; } ui.close(); MV.sfx('buy'); setTimeout(() => MV.sfx('ok'), 260); ui.toast(fresh ? '집이 지어졌어요! 문으로 들어가 소품을 들여놓아 보세요' : '집을 새로 고쳤어요', 5000);
};

/* ---------- 꾸미기 ---------- */
let Z = null, cat = 0; const D = MV.deco = { on: false, hold: null };
const bag = () => MV.ITEMS.filter(i => !i.paper && MV.stock(home(), i.id) > 0);
D.open = zone => { Z = zone; D.on = true; cat = 0; $('deco').hidden = false; document.body.classList.add('decorating'); draw(); bar(); };
D.close = () => { if (!D.on) return; cancel(); D.on = false; $('deco').hidden = true; document.body.classList.remove('decorating'); document.activeElement?.blur?.(); };
$('b-deco').onclick = () => { if (D.on) D.close(); else D.open(MV.game.me.zone); }; $('dc-x').onclick = D.close;
const tabs = [...MV.CATS, '보관함'];
tabs.forEach((t, i) => { const b = el('button', '', t); b.type = 'button'; b.onclick = () => { cat = i; draw(); $('dc-list').scrollTop = 0; }; $('dc-tabs').append(b); });
const draw = () => {
  const h = home(), cash = net.cash(); if (!h) return; [...$('dc-tabs').children].forEach((b, i) => { b.setAttribute('aria-pressed', i === cat); if (i === 5) b.textContent = `보관함 ${bag().reduce((s, x) => s + MV.stock(h, x.id), 0)}`; });
  const L = $('dc-list'), list = cat === 5 ? bag() : MV.ITEMS.filter(i => i.c === cat); L.textContent = '';
  if (!list.length) L.append(el('p', 'none', '보관함이 비어 있어요. 놓인 소품을 누르고 보관함에 넣을 수 있어요'));
  list.forEach(it => {
    const b = el('button'), n = it.paper ? h.own[it.id] || 0 : MV.stock(h, it.id), used = it.paper && h[it.paper] === it.id, pic = el('img'); pic.alt = ''; pic.src = MV.itemShot(it.id); b.type = 'button';
    b.append(pic, el('b', '', it.n), el('span', n || used ? 'have' : it.p > cash ? 'poor' : '', used ? '쓰는 중' : n ? it.paper ? '가지고 있어요' : `보관함에 ${n}개` : won(it.p))); b.onclick = () => take(it); L.append(b);
  });
};
const free = id => { const [W, H] = Z.size, it = MV.item(id), c = []; for (let x = 0; x <= W / 2; x += .5) for (let z = 0; z <= (it.wall ? 0 : H / 2); z += .5) for (const s of [1, -1]) for (const q of [-1, 1]) c.push([x * s, z * q - (it.wall ? 0 : .5)]); c.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); for (const [x, z] of c) { const [X, Y] = Z.clampTo(id, x, z, 0); if (Z.fits(id, X, Y, 0)) return [X, Y]; } return Z.clampTo(id, 0, 0, 0); };
const take = it => {
  cancel(); const h = home(), have = it.paper ? h.own[it.id] : MV.stock(h, it.id) > 0;
  if (it.paper && h[it.paper] === it.id) { save({ [it.paper]: it.paper === 'wp' ? 'w0' : 'f0' }); ui.toast('처음 모습으로 되돌렸어요'); draw(); return; }
  if (!have && it.p > net.cash()) { ui.toast(`${won(it.p - net.cash())} 더 모으면 살 수 있어요`); MV.sfx('no'); return; }
  if (!it.paper && h.put.length >= MV.MAX_PUT) { ui.toast(`소품은 ${MV.MAX_PUT}개까지 놓을 수 있어요`); return; }
  if (it.paper) { D.hold = { id: it.id, idx: -1, fresh: !have, paper: it.paper }; Z.set(Z.owner, { ...h, [it.paper]: it.id }); }
  else { const [x, z] = free(it.id); D.hold = { id: it.id, idx: -1, x, z, r: 0, fresh: !have }; } show(); MV.sfx('pop');
};
/* 이미 놓인 소품 들기 */
const lift = i => { const [id, x, z, r] = home().put[i]; D.hold = { id, idx: i, x, z, r, fresh: false }; show(); MV.sfx('pop'); };
const show = () => { const q = D.hold; if (q && !q.paper) { q.ok = Z.fits(q.id, q.x, q.z, q.r, q.idx); Z.ghost(q.id, q.x, q.z, q.r, q.ok, q.idx); } bar(); };
const bar = () => {
  const q = D.hold, b = $('hold'); b.hidden = !q; document.body.classList.toggle('holding', !!q); if (!q) return; const it = MV.item(q.id); $('h-name').textContent = it.n; $('h-tip').textContent = q.paper ? '미리 보는 중이에요' : q.ok ? '끌어서 옮길 수 있어요' : '여기에는 놓을 수 없어요';
  $('h-turn').hidden = q.paper || it.wall; $('h-store').hidden = q.idx < 0; const p = $('h-put'); p.disabled = !q.paper && !q.ok; p.textContent = q.fresh ? `${won(it.p)} 내고 ${q.paper ? '바르기' : '놓기'}` : q.paper ? '바르기' : '여기 놓기';
};
const save = patch => net.setHome({ ...home(), ...patch });
const clearHold = () => { D.hold = null; Z.ghost(null); bar(); };
const cancel = () => { if (!D.hold) return; const p = D.hold.paper; clearHold(); if (p) Z.set(Z.owner, home()); };
const put = () => {
  const q = D.hold; if (!q || (!q.paper && !q.ok)) return; const h = home(), own = q.fresh ? { ...h.own, [q.id]: (h.own[q.id] || 0) + 1 } : h.own, list = h.put.slice(); if (!q.paper) { const e = [q.id, q.x, q.z, q.r]; if (q.idx < 0) list.push(e); else list[q.idx] = e; }
  clearHold(); if (!save(q.paper ? { own, [q.paper]: q.id } : { own, put: list })) { ui.toast(net.why || '점수가 모자라요'); Z.set(Z.owner, home()); return; } MV.sfx(q.fresh ? 'buy' : 'pop'); draw();
};
const store = () => { const q = D.hold; if (!q || q.idx < 0) return; const list = home().put.filter((_, i) => i !== q.idx); clearHold(); save({ put: list }); MV.sfx('pop'); draw(); };
const spin = () => { const q = D.hold; if (!q || q.paper || MV.item(q.id).wall) return; q.r = (q.r + 1) % 4; [q.x, q.z] = Z.clampTo(q.id, q.x, q.z, q.r); show(); };
$('h-turn').onclick = spin; $('h-put').onclick = put; $('h-store').onclick = store; $('h-no').onclick = cancel;
/* 화면을 끌 때: 바닥이나 뒷벽에서 가리키는 곳으로 */
D.drag = ray => { const q = D.hold; if (!q || q.paper) return; const o = ray.ray.origin, d = ray.ray.direction, it = MV.item(q.id), [, H] = Z.size, t = it.wall ? (-H / 2 - o.z) / d.z : -o.y / d.y; if (t < 0) return; const [x, z] = Z.clampTo(q.id, o.x + d.x * t, o.z + d.z * t, q.r); if (x !== q.x || z !== q.z) { q.x = x; q.z = z; show(); } };
D.tap = ray => { if (D.hold) { D.drag(ray); return true; } const i = Z.pick(ray); if (i >= 0) { lift(i); return true; } return false; };
D.key = e => {
  if (!D.on) return false; if (e.key === 'Escape') { if (D.hold) cancel(); else D.close(); return true; } const q = D.hold; if (!q) return false; const m = { ArrowLeft: [-.25, 0], KeyA: [-.25, 0], ArrowRight: [.25, 0], KeyD: [.25, 0], ArrowUp: [0, -.25], KeyW: [0, -.25], ArrowDown: [0, .25], KeyS: [0, .25] }[e.code];
  if (m && !q.paper) { [q.x, q.z] = Z.clampTo(q.id, q.x + m[0], q.z + m[1], q.r); show(); return true; } if (e.code === 'KeyR') { spin(); return true; } if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') { put(); return true; } return !!m;
};
})();
