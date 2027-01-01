/* 동물 친구 창: 입양하기, 이름 바꾸기, 모습 바꾸기, 데리고 다니기, 산책 보내기와 부르기. 집 안의 ‘동물 친구’ 단추와 수학 마을의 쉼터에서 엽니다.
 * 동물은 사고팔거나 선물하지 않습니다. 점수 없이 이름을 지어 주고, 하루에 한 친구씩 가족이 됩니다(서버의 adopt). */
(() => {
const MV = window.MV, { net, ui } = MV, G = MV.game, J = MV.josa, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const home = () => net.me.home?.plot ? net.me.home : null, IDS = Object.keys(MV.PETS), mine = h => IDS.filter(id => h?.own[id]), here = (h, id) => [...h.put, ...h.put2].some(p => p[0] === id), today = h => Object.entries(h?.pets || {}).find(([, p]) => p.d === net.today())?.[0];
let pick = '', edit = '', busy = false, coat = 0, dress = null; MV.petsOpen = () => { pick = edit = ''; dress = null; busy = false; ui.show('pets'); draw(); $('pets').scrollTop = 0; };
const btn = (c, t, f) => { const b = el('button', c, t); b.type = 'button'; b.onclick = f; return b; };
/* 이름 칸. 보기 이름을 누르면 바로 들어갑니다. */
const namer = (id, val, go, act) => {
  const f = el('form', 'pt-name'), l = el('label', '', '어떤 이름으로 부를까요? (8글자까지)'), i = el('input'), s = el('div', 'chips'), b = el('button', 'main', go); l.htmlFor = i.id = 'pt-in'; i.maxLength = 8; i.autocomplete = 'off'; i.enterKeyHint = 'done'; i.value = val; i.placeholder = `예: ${MV.PETS[id].ex[0]}`;
  MV.PETS[id].ex.forEach(n => s.append(btn('', n, () => { i.value = n; }))); f.append(l, i, s, b); f.onsubmit = e => { e.preventDefault(); const n = MV.cleanPetName(i.value); if (!n) { ui.toast('부를 이름을 지어 주세요', 3500); i.focus(); return; } act(n, b); }; return f;
};
/* 색 고르기 단추. list: [이름, [색들]] */
const dots = (label, list, at, on) => {
  const w = el('div', 'pt-row'), t = el('p', '', label), n = el('b', '', list[at][0]), g = el('div', 'pt-dots'); t.append(n); g.role = 'group'; g.setAttribute('aria-label', label);
  list.forEach(([name, c], i) => { const b = btn('', undefined, () => on(i)); b.setAttribute('aria-label', name); b.title = name; b.setAttribute('aria-pressed', i === at); b.style.background = c.length > 1 ? `conic-gradient(from 45deg, ${c.map((q, j) => `${q} ${j / c.length * 360}deg ${(j + 1) / c.length * 360}deg`).join(', ')})` : c[0]; g.append(b); }); w.append(t, g); return w;
};
const coats = (id, at, on) => dots(MV.coatWord(id), MV.COATS[id].map((c, i) => [c[0], MV.coatDots(id, i)]), at, on);
/* 모습 바꾸기 */
const dresser = (h, box) => {
  const { id, l } = dress, n = MV.petName(h, id), set = (i, v) => { l[i] = v; MV.sfx('pop'); redraw(); }, one = el('div', 'pt-look'), card = el('div'), pic = el('img'); pic.alt = `${n}의 모습`; pic.src = MV.palShot(id, l, 300, 250); card.append(pic, el('h3', '', n)); one.append(card); box.append(one, coats(id, l[0], i => set(0, i)));
  const w = el('div', 'pt-row'), t = el('p', '', '머리 장식'), g = el('div', 'pt-hats'); t.append(el('b', '', MV.HATS[l[1]])); MV.HATS.forEach((name, i) => { const b = btn(i ? '' : 'none', undefined, () => set(1, i)); b.setAttribute('aria-pressed', i === l[1]); if (i) { const p = el('img'); p.alt = ''; p.src = MV.hatShot(i, l[2]); b.append(p); } b.append(el('span', '', name)); g.append(b); }); w.append(t, g); box.append(w);
  if (l[1]) box.append(dots('장식 색', MV.HATC.map(([a, c]) => [a, [c]]), l[2], i => set(2, i)));
  const f = el('div', 'pt-go'), R = m => Math.floor(Math.random() * m); f.append(btn('plain', '아무거나 고르기', () => { const was = l.join(); do { l[0] = R(MV.COATS[id].length); l[1] = 1 + R(MV.HATS.length - 1); l[2] = R(MV.HATC.length); } while (l.join() === was); MV.sfx('pop'); redraw(); }), btn('plain', '그만두기', () => { dress = null; draw(); }), btn('main', '이 모습으로 하기', () => {
    const now = home(); if (!now?.pets?.[id]) { dress = null; draw(); return; } if (!net.setHome({ ...now, pets: { ...now.pets, [id]: { ...now.pets[id], l: [...l] } } })) { ui.toast(net.why || '지금은 바꿀 수 없어요. 잠시 뒤 다시 해 주세요', 5000); return; } dress = null; ui.toast(`${n}${J(n, '이', '가')} 새 모습을 마음에 들어 해요!`, 4000); MV.sfx('ok'); if (now.pal === id && G.mode === 'play') { ui.close(); setTimeout(() => { const p = pals.get('me'); if (p) poke(p); }, 250); } else draw(); })); box.append(f);
};
/* 고르는 동안 화면이 위로 튀지 않게 다시 그리기 */
const redraw = () => { const s = $('pets'), y = s.scrollTop, a = document.activeElement, k = a?.getAttribute?.('aria-label') || a?.textContent, c = a?.parentElement?.className; draw(); s.scrollTop = y; if (c && k) [...$('pt').querySelectorAll('button')].find(b => b.parentElement.className === c && (b.getAttribute('aria-label') || b.textContent) === k)?.focus({ preventScroll: true }); };
/* 산책 기록(outing.js): w가 0이면 지웁니다 */
const note = (h, id, w) => ({ ...h, pets: { ...h.pets, [id]: { ...h.pets?.[id], w } } }), away = id => net.setHome(note({ ...lift(home(), id), pal: home().pal === id ? '' : home().pal }, id, MV.outHere?.() || 0));
const place = (h, id, why) => { const s = MV.petSpot(h, id); if (!s) { ui.toast(why || '집에 빈자리가 없어요. 소품을 조금 치우면 부를 수 있어요', 5000); return false; } if (!net.setHome({ ...note(h, id, 0), pal: h.pal === id ? '' : h.pal, [s.put]: [...h[s.put], [id, s.x, s.z, 0]] })) { ui.toast(net.why || '지금은 부를 수 없어요. 잠시 뒤 다시 해 주세요', 5000); return false; } return s; };
/* 집에 놓인 친구 하나를 들어 올린 집 */
const lift = (h, id) => { const out = { ...h }; if (MV.stock(h, id) > 0) return out; for (const k of ['put2', 'put']) { const i = h[k].findIndex(p => p[0] === id); if (i >= 0) { out[k] = h[k].filter((_, j) => j !== i); break; } } return out; };
/* 데리고 다니기. 함께 다니던 친구는 집으로 돌아갑니다(빈자리가 없으면 산책). */
const walk = id => { let h = lift(home(), id); const old = h.pal !== id && h.pal; if (old) { const s = MV.petSpot(h, old); if (s) h[s.put] = [...h[s.put], [old, s.x, s.z, 0]]; else h = note(h, old, MV.outHere?.() || 0); } h = note(h, id, 0); h.pal = id; if (!net.setHome(h)) { ui.toast(net.why || '지금은 데리고 나갈 수 없어요. 잠시 뒤 다시 해 주세요', 5000); return false; } return true; };
const toIsle = n => { const c = (n.charCodeAt(n.length - 1) - 0xac00) % 28; return n + (c && c !== 8 ? '으로' : '로'); };
const out = (h, id) => btn('plain', '산책 보내기', () => { const m = MV.petName(h, id), Z = G.me.zone; if (away(id)) { ui.toast(`${m}${J(m, '이', '가')} ${Z === G.village ? '여기서 혼자 산책해요. 가까이 가면 이야기할 수 있어요' : `${toIsle(MV.isle(MV.outAt(home(), id)).n)} 산책을 나갔어요! 밖에 나가면 만날 수 있어요`}`, 5000); MV.sfx('pop'); } else ui.toast(net.why || '지금은 보낼 수 없어요. 잠시 뒤 다시 해 주세요', 5000); draw(); });
const draw = () => {
  if (ui.busy() !== 'pets') return; const h = home(), have = mine(h), T = today(h), box = $('pt'), wait = IDS.filter(id => !have.includes(id)); box.textContent = '';
  $('pt-s').textContent = !h ? '집을 지으면 함께 살 수 있어요' : !wait.length ? '모든 친구와 가족이 되었어요!' : T ? `오늘은 ${MV.petName(h, T)}${J(MV.petName(h, T), '과', '와')} 가족이 되었어요. 다음 친구는 내일 만나요` : '하루에 한 친구와 가족이 될 수 있어요';
  if (dress && h?.own[dress.id]) { $('pt-s').textContent = '언제든지 다시 바꿀 수 있어요'; dresser(h, box); return; } dress = null;
  if (pick) {
    const it = MV.item(pick), P = MV.PETS[pick], d = el('div', 'pt-one'), pic = el('img'), t = el('div'), ol = el('ul'); pic.alt = it.n; pic.src = MV.palShot(pick, [coat, 0, 0], 300, 250); t.append(el('h3', '', it.n), el('p', '', P.me), el('p', 'like', `좋아하는 것: ${P.like}`)); d.append(pic, t);
    ['날마다 인사하고 아껴 줄게요', '사고팔거나 다른 사람에게 주지 않을게요', '끝까지 함께할게요'].forEach(x => ol.append(el('li', '', x))); const vow = el('div', 'pt-vow'); vow.append(el('b', '', '가족이 되기 전에 약속해요'), ol); box.append(d, coats(pick, coat, i => { const v = $('pt-in')?.value; coat = i; MV.sfx('pop'); redraw(); if (v) $('pt-in').value = v; }), vow);
    if (!h) box.append(el('p', 'tip', '함께 살 집이 필요해요. 문제를 풀어 100점을 모으면 빈 공터에 집을 지을 수 있어요.'), btn('main', '빈 공터 찾아보기', () => ui.isles()));
    else if (T) box.append(el('p', 'tip', `오늘은 ${MV.petName(h, T)}${J(MV.petName(h, T), '이', '가')} 새집에 익숙해지는 날이에요. 이 친구는 내일 만나러 와 주세요.`));
    else { const f = namer(pick, '', '약속하고 가족이 되기', (n, b) => { if (busy) return; busy = true; b.disabled = true; b.textContent = '데리러 가는 중이에요'; if (!net.adopt(pick, n, [coat, 0, 0])) { busy = false; ui.toast(net.why, 5000); draw(); } }); box.append(f, el('p', 'pt-free', '점수는 들지 않아요')); }
    box.append(btn('plain', '다른 친구 보기', () => { pick = ''; busy = false; draw(); })); return;
  }
  if (have.length) {
    box.append(el('h3', '', '우리 집 친구들')); const u = el('ul', 'pt-mine'); have.forEach(id => {
      const p = h.pets?.[id] || {}, li = el('li'), pic = el('img'), t = el('div'), b = el('div', 'pt-b'), n = p.n || '아직 이름이 없어요', at = here(h, id), days = p.d ? net.today() - p.d + 1 : 0; pic.alt = ''; pic.src = MV.palShot(id, MV.petLookOf(h, id)); t.append(el('b', p.n ? '' : 'no', n), el('span', '', [MV.item(id).n, days && `함께한 지 ${days}일째`, h.pal === id ? '나와 함께 다니는 중' : !at && `${MV.isle(MV.outAt(h, id)).n}에서 산책 중`].filter(Boolean).join(', ')));
      b.append(btn(p.n ? 'plain' : 'main', p.n ? '이름 바꾸기' : '이름 지어 주기', () => { edit = edit === id ? '' : id; draw(); $('pt-in')?.focus(); }), btn('plain', '모습 바꾸기', () => { dress = { id, l: MV.petLookOf(h, id) }; edit = ''; draw(); $('pets').scrollTop = 0; MV.sfx('pop'); }), ...(h.pal === id ? [out(h, id), btn('plain', '집에서 쉬게 하기', () => { if (place(h, id)) { const m = MV.petName(h, id); ui.toast(`${m}${J(m, '이', '가')} 집에서 쉬고 있어요`, 3500); MV.sfx('pop'); } draw(); })] : [btn('plain call', '데리고 다니기', () => { if (walk(id)) { const m = MV.petName(h, id); ui.close(); ui.toast(`${m}${J(m, '이', '가')} 뒤를 졸졸 따라와요!`, 4000); MV.sfx('ok'); } else draw(); }), at ? out(h, id) : btn('plain', '보러 가기', () => { ui.close(); MV.outSeek(id); }), at ? '' : btn('plain', '집으로 부르기', () => { if (place(h, id)) { const m = MV.petName(h, id); ui.toast(`${m}${J(m, '이', '가')} 집에 왔어요!`, 3500); MV.sfx('ok'); } draw(); })].filter(Boolean)));
      li.append(pic, t, b); if (edit === id) li.append(namer(id, p.n || '', '이 이름으로 부르기', m => { if (!net.setHome({ ...h, pets: { ...h.pets, [id]: { ...p, n: m } } })) { ui.toast(net.why || '지금은 바꿀 수 없어요', 5000); return; } edit = ''; ui.toast(`이제 ${m}${J(m, '이라고', '라고')} 부를게요!`, 3500); MV.sfx('ok'); draw(); })); u.append(li); }); box.append(u);
  }
  if (wait.length) { box.append(el('h3', '', '가족을 기다리는 친구들')); const g = el('div', 'pt-wait'); wait.forEach(id => { const it = MV.item(id), b = btn('', undefined, () => { pick = id; coat = 0; draw(); $('pets').scrollTop = 0; MV.sfx('pop'); }), pic = el('img'); pic.alt = ''; MV.lazyShot(pic, id); b.append(pic, el('b', '', it.n), el('span', '', MV.PETS[id].me)); g.append(b); }); box.append(g); }
};
MV.petOn = (how, m) => {
  busy = false; if (how === 'ok') {
    const h = home(), first = h && !h.pal && walk(m.id), at = h && !first && !here(h, m.id) && place(h, m.id, `${m.n}${J(m.n, '과', '와')} 가족이 되었어요! 집에 빈자리가 없어서 산책하며 기다리고 있어요`), inside = at && G.zoneId() === (at.put === 'put' ? 'h' : 'u') + h.plot; pick = ''; if (ui.busy() === 'pets') ui.close(); G.me.avatar?.emote('heart'); MV.sfx('ok'); MV.play([[523, .1, .25, .09, 'triangle'], [659, .24, .25, .09, 'triangle'], [784, .38, .5, .09, 'triangle']]);
    if (first) ui.toast(`${m.n}${J(m.n, '과', '와')} 가족이 되었어요! 이제 어디든 함께 다녀요. ‘더 보기’의 ‘동물 친구’에서 머리 장식도 달아 줄 수 있어요`, 7500);
    if (at) ui.toast(inside ? `${m.n}${J(m.n, '과', '와')} 가족이 되었어요! 가까이 가서 인사해 보세요` : `${m.n}${J(m.n, '과', '와')} 가족이 되었어요! ${at.put === 'put2' ? '집 2층' : '집'}에서 기다리고 있어요`, 6500); return;
  }
  ui.toast({ home: '함께 살 집을 먼저 지어 주세요', have: '이미 함께 사는 친구예요', mute: '지금은 쉬는 중이라 입양할 수 없어요', name: '다른 이름을 지어 주세요', day: '오늘은 벌써 한 친구와 가족이 되었어요. 내일 또 만나러 와 주세요' }[m.why] || '지금은 입양할 수 없어요. 다시 해 주세요', 5500); MV.sfx('no'); draw();
};

/* 집 안과 화면 왼쪽의 단추 */
['b-pet', 'b-pal'].forEach(id => { $(id).onclick = () => { MV.petsOpen(); document.activeElement?.blur?.(); }; });
/* 뒤따라다니는 친구들. 누구의 친구인지는 집 자료(pal)로 알기 때문에 다른 사람에게도 똑같이 보입니다. */
const pals = new Map(), tags = [], T = window.THREE; let told = false, stay = 0, clock = 0; const KEY = 'math-village-pets'; try { told = !!localStorage.getItem(KEY); } catch {} let sorry = 0;
const show = (key, by, o, Z, dt, big) => {
  const h = net.homeOf(by), id = h?.pal || '', l = h?.pets?.[id]?.l; let p = pals.get(key); if (p && (!id || p.id !== id || p.look !== MV.petLookKey(l))) { p.drop(); pals.delete(key); p = null; } if (!id || !MV.PETS[id]) return null;
  if (!p) { p = new MV.Follow(id, l); pals.set(key, p); } p.name = h.pets?.[id]?.n || ''; if (p.root.parent !== Z.scene) { Z.scene.add(p.root); p.reset(o); } p.root.visible = true; p.step(dt, clock, Z, o, big, !!(o === G.me ? o.seat : o.d?.sit)); return p;
};
MV.petPoke = p => poke(p); MV.petWalk = id => walk(id); MV.petHome = (h, id) => place(h, id); const poke = p => { p.poked = clock; const it = MV.item(p.id), P = MV.PETS[p.id]; if (p.tag) p.tag.say(P.cry); p.hush = clock + 3.2; MV.play(it.touch?.snd || []); };
MV.taps.push(ray => { if (MV.deco.on) return false; let best = null, bd = 1e9; pals.forEach(p => { if (!p.root.visible || !p.root.parent) return; const c = new T.Vector3(p.x, p.y + p.h * .45, p.z), d = ray.ray.distanceToPoint(c), l = c.distanceTo(ray.ray.origin); if (d < Math.max(.34, p.h * .38) && l < bd && l < 40) { bd = l; best = p; } }); if (!best || MV.over > .3) return false; poke(best); return true; });
const TALL = { catnap: .75, puppy: 1.15, hamster: 1.2, rabbit: 1.1, turtle: .75, parrot: 1.75, chicks: .7, hedge: .7, ducks: .85, snail: .8, pengui: 1.15, alpaca: 1.85, piggy: .95, hive: 1.7, jelly: 2.15, fish: 1.5 };
MV.steps.push((dt, Z, mode) => {
  clock += dt; const own = home(), busyHome = $('b-deco').hidden === false, play = mode === 'play', big = (1 + MV.over * 1.7) * (Z.scale || 1), me = G.me, list = []; $('b-pet').hidden = !busyHome || MV.deco.on; $('b-pal').hidden = !play;
  /* 데리고 다니는 친구 */
  const live = new Set(); if (play) {
    const p = show('me', net.id, me, Z, dt, big); if (p) { live.add('me'); p.root.visible = !MV.deco.hold; list.push(p); }
    /* 사람이 많을 때는 가까운 열두 명의 친구까지만 그립니다 */
    const near = net.peers.map(q => ({ q, o: q.isMe ? null : G.others.get(q.key) })).filter(e => e.o && e.o.zid === Z.id && net.homeOf(e.q.by)?.pal).map(e => ({ ...e, d: Math.hypot(e.o.x - me.x, e.o.z - me.z) })).filter(e => e.d < 32 + MV.over * 60).sort((a, b) => a.d - b.d).slice(0, 12);
    for (const { q, o } of near) { const p = show(q.key, q.by, o, Z, dt, big); if (p) { live.add(q.key); list.push(p); } }
  }
  pals.forEach((p, k) => { if (live.has(k)) return; if (k !== 'me' && !G.others.has(k)) { p.drop(); pals.delete(k); } else p.root.removeFromParent(); });
  /* 이름표: 데리고 다니는 친구와 집에서 쉬는 친구. 가까이 있을 때만 보입니다 */
  const L = []; list.forEach(p => { p.tag = null; if (p.name && !MV.deco.on && MV.over < .3 && Math.hypot(me.x - p.x, me.z - p.z) < 7) L.push([p.name, p.x, p.y + p.h * big, p.z, p]); });
  /* 혼자 산책하는 친구. 내 친구의 이름은 멀리서도 보입니다 */ if (play && !MV.deco.on && MV.over < .3) (MV.outPets?.() || []).filter(p => p.name && p.d < (p.me ? 24 : 6)).sort((a, b) => a.d - b.d).slice(0, 8).forEach(p => { p.tag = null; L.push([p.name, p.x, p.y + p.h, p.z, p]); });
  const h = play && Z.plot ? Z.home : null; if (h && !MV.deco.on) { const out = (MV.homePets?.() || []).filter(p => !p.rest && p.s); h[Z.K.put].forEach(q => { const n = h.pets?.[q[0]]?.n, o = out.find(p => p.id === q[0]), x = o ? o.x : q[1], z = o ? o.z : q[2]; if (n && Math.hypot(me.x - x, me.z - z) < 4.2) L.push([n, x, o ? o.s.h : TALL[q[0]] || 1, z, null]); }); }
  for (let i = 0; i < Math.max(L.length, tags.length); i++) { const e = L[i], t = tags[i] ||= Object.assign(G.tag('', 'pet'), { on: false }); if (!e) { G.place(t, 0, 0, 0, false); continue; } if (t.b.textContent !== e[0]) t.b.textContent = e[0]; if (e[4]) e[4].tag = t; const say = e[4] && e[4].hush > clock ? MV.PETS[e[4].id].cry : ''; if ((t.p.hidden ? '' : t.p.textContent) !== say) t.say(say); G.place(t, e[1], e[2], e[3], true); }
  /* 28번 판의 잘못으로 캐릭터 모습이 지워졌고 되돌릴 수 없던 사람에게 한 번 알립니다 */
  if (net.me.lost && mode === 'play' && !ui.busy() && (sorry += dt) > 1.5) { net.me.lost = 0; ui.toast('업데이트 중에 캐릭터 모습이 지워졌어요. 미안해요! ‘더 보기’의 ‘캐릭터 바꾸기’에서 다시 고를 수 있어요', 9000); return; }
  /* 동물을 소품으로 샀던 사람에게 돌려받은 점수를 한 번 알립니다. 새로 생긴 것은 ‘새 소식’ 창(news.js)이 알립니다 */
  if (told || mode !== 'play' || !net.id || ui.busy() || MV.deco.on || Z.sea || $('toast').classList.contains('on') || MV.newcomer?.()) return; if ((stay += dt) < 5) return; told = true; try { localStorage.setItem(KEY, '1'); } catch {}
  const m = home(), all = mine(m), old = all.filter(id => !m.pets?.[id]?.d); if (!old.length) return; const sum = old.reduce((s, id) => s + MV.PETS[id].was * m.own[id], 0); ui.toast(`동물은 이제 사고파는 소품이 아니라 가족이에요! 냈던 ${sum.toLocaleString('ko-KR')}점은 지갑에 돌려드렸어요. 이름을 지어 주세요`, 8000); MV.sfx('ok');
});
let seen = ''; setInterval(() => { if (ui.busy() === 'pets' && !pick && !edit && !busy && !dress) { const h = home(), k = JSON.stringify([h?.own, h?.pets, h?.pal, h?.put.length, h?.put2.length]); if (k !== seen) { seen = k; draw(); } } }, 700);
})();
