/* 놀이 진행: 화면, 조작, 카메라, 다른 사람 그리기 */
(() => {
const MV = window.MV, T = window.THREE; if (!T || !MV.buildVillage) return;
const $ = id => document.getElementById(id), { clamp, lerp, angLerp, net, ui } = MV, PI = Math.PI, R = .36;
const canvas = $('view'), touch = MV.touch, small = Math.min(innerWidth, innerHeight) < 600;

/* 화면이 끊기거나 검게 나온 기기에서는 하루 동안 가볍게 그립니다(gfx.js). 1: 그림자 없이, 2: 눈과 얼룩 무늬도 없이 */
MV.low = 0; try { const [l, t] = (localStorage.getItem('math-village-gfx') || '').split('|'); if (Date.now() - t < 864e5) MV.low = Math.min(2, +l || 0); } catch {}
let gl; try { gl = new T.WebGLRenderer({ canvas, antialias: !MV.low, powerPreference: 'high-performance' }); } catch { $('enter').textContent = '이 기기에서는 3D 화면을 열 수 없어요'; return; }
let ratio = Math.min(devicePixelRatio || 1, MV.low ? 1.1 : touch ? 1.6 : 2); gl.setPixelRatio(ratio); gl.shadowMap.enabled = !MV.low; gl.shadowMap.type = T.PCFSoftShadowMap;
const cam = new T.PerspectiveCamera(36, 1, .3, 400), opt = { shadow: touch || small ? 1024 : 2048 };
const village = MV.buildVillage(opt); let cafe = null; let sea = null; const zones = { get v() { return village; }, get c() { return cafe ||= makeCafe(); }, get s() { if (!sea) { sea = MV.buildSea(opt); sea.light(hour()); } sea.setHomes(net.homes); return sea; } };
/* 집 안은 처음 들어갈 때 만들고, 주인이 고치면 바로 따라 바뀝니다. */
const rooms = {}, room = id => { const p = +id.slice(1), o = net.homes.get(p), up = id[0] === 'u', bath = id[0] === 't'; if (!o || (up && !MV.HOMES[o.h.k].up) || (bath && !MV.bathDoor?.(o.h))) return null; const z = rooms[id] ||= MV.buildHome(p, opt, bath ? 3 : up ? 2 : 1), sig = [o.id, o.n, o.h.v].join(); if (z.sig !== sig) { z.sig = sig; z.set(o, o.h); z.light(hour()); } return z; };
/* 섬마다 하나씩 있는 시설(halls.js) */
const halls = {}, hall = id => { const n = MV.hallAt(id); return MV.hallOf(n) ? halls[id] ||= MV.buildHall(n, opt) : null; };
/* 함께 지은 시설(works.js). 다 지었을 때만 들어갈 수 있습니다 */
const workIn = {}, workZone = id => { const n = MV.workAt(id); return MV.workNow(n).s === 2 && MV.buildWork ? workIn[id] ||= MV.buildWork(n, opt) : null; };
const wearIn = {}, wearZone = id => wearIn[id] ||= MV.buildWear(id[0], MV.wearAt(id)), restIn = {}, restZone = id => restIn[id] ||= MV.buildShelter(MV.shelterAt(id), opt);   // 옷가게와 미용실, 동물 친구 쉼터
let deckIn = null; const zoneOf = id => MV.outside(id) ? village : MV.obsAt?.(id) ? (MV.workNow(5).s === 2 && MV.buildDeck ? deckIn ||= MV.buildDeck(opt) : null) : MV.wearAt?.(id) ? wearZone(id) : MV.shelterAt?.(id) ? restZone(id) : MV.workAt?.(id) ? workZone(id) : MV.hallAt(id) ? hall(id) : MV.farmOf(id) ? MV.farmZone?.(id, me.zone) : id === 'c' ? zones.c : id === 's' ? zones.s : MV.goodZone(id) ? room(id) : null;
const makeCafe = () => { const z = MV.buildCafeIn(opt); z.setRank(net.rows); z.light(hour()); return z; };

/* 시각: 기기의 실제 시각을 따릅니다 */
let fakeHour = null; const hour = () => { if (fakeHour !== null) return fakeHour; const d = new Date(); return d.getHours() + d.getMinutes() / 60; };

/* 서버 버전의 다른 파일이 거는 것. steps: 매 프레임, taps: 화면을 눌렀을 때(참이면 거기서 끝) */
MV.steps = []; MV.taps = [];
const me = { x: 0, z: 12.9, ry: 0, v: 0, zone: village, seat: null, avatar: null, goal: null, want: null, say: null, book: null }; let mode = 'title', zoom = 1, time = 0; MV.over = 0;
/* 확대·축소. 마을에서는 끝까지 줄이면 하늘에서 섬 전체를 봅니다. */
/* 얼마나 멀리서 볼지. FAR보다 더 줄이면 섬이나 바다에서는 하늘 위로(SKY), 집 안에서는 방 전체가 보이는 곳으로(ROOM) 갑니다 */
const NEAR = .65, FAR = 1.45, SKY = 4, ROOM = 2.6, wide = () => me.zone === village || !!me.zone.sea, inside = Z => !!(Z.plot || Z.hall || Z.field), most = () => wide() ? SKY : inside(me.zone) ? ROOM : FAR, whole = () => zoom > (wide() ? 2 : 1.9), setZoom = z => { zoom = clamp(z, NEAR, most()); };

/* ---------- 이름표 ---------- */
const tag = (name, cls) => { const d = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p'); d.className = `tag ${cls || ''}`; d.style.display = 'none';   /* 자리를 잡기 전에는 화면 구석에 보이지 않게 */ p.hidden = true; b.textContent = name; d.append(p, b); $('tags').append(d); return { d, b, p, say(t) { p.textContent = t; p.hidden = !t; p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; } }; };
const V = new T.Vector3(); const place = (t, x, y, z, on) => {
  if (on) { V.set(x, y, z); if (wide()) V.y -= MV.bendDrop(V, cam); V.project(cam); on = V.z < 1 && Math.abs(V.x) < 1.15 && Math.abs(V.y) < 1.2; }
  if (t.on !== on) { t.on = on; t.d.style.display = on ? '' : 'none'; } if (on) { t.px = (V.x + 1) / 2 * innerWidth; t.py = (1 - V.y) / 2 * innerHeight; t.d.style.transform = `translate(${(t.px + (t.ox || 0)).toFixed(1)}px,${(t.py + (t.oy || 0)).toFixed(1)}px) translate(-50%,-100%)`; }
};

/* ---------- 다른 사람들 ---------- */
const others = new Map();
const onPeers = list => {
  const seen = new Set();
  for (const p of list) {
    if (MV.hidden?.(p.by)) continue; seen.add(p.key); let o = others.get(p.key); const d = p.d;
    if (!o) { o = { x: d.x, z: d.z, ry: d.r, v: 0, zid: null, avatar: new MV.Avatar(d.look), tag: tag(d.n, ''), sayId: d.say?.id, lookSig: JSON.stringify(d.look) }; others.set(p.key, o); }
    if (o.tag.b.textContent !== d.n) o.tag.b.textContent = d.n;
    const s = JSON.stringify(d.look); if (s !== o.lookSig) { o.lookSig = s; o.avatar.set(d.look); }
    if (o.zid !== d.s || Math.hypot(o.x - d.x, o.z - d.z) > 7) { o.x = d.x; o.z = d.z; o.ry = d.r; } if (o.zid !== d.s) { o.zid = d.s; o.avatar.root.removeFromParent(); }
    o.d = d; o.avatar.hold(d.cup); o.avatar.table = d.cp; o.avatar.carryFruit(d.fr); o.avatar.table2 = d.cq; o.avatar.carry(d.bk, d.rd); o.avatar.towel(d.tw); o.avatar.star((d.sw || 0) - 1);
    if (d.say?.id !== o.sayId) { o.sayId = d.say?.id; if (d.say) { o.tag.say(d.say.t); if (d.say.e) o.avatar.emote(d.say.e); clearTimeout(o.sayT); o.sayT = setTimeout(() => o.tag.say(''), 6000); if (d.s === me.zone.id) MV.heard?.(p.by, d.n, d.look, d.say.t); if (d.s === me.zone.id && !MV.voice?.(d.say.t, d.look, Math.hypot(d.x - me.x, d.z - me.z), p.key)) MV.sfx('pop'); } }
  }
  others.forEach((o, k) => { if (!seen.has(k)) { o.avatar.dispose(); o.tag.d.remove(); others.delete(k); } }); ui.people(list);
};

/* ---------- 조작 ---------- */
const keys = new Set(), KM = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
const typing = () => /INPUT|TEXTAREA/.test(document.activeElement?.tagName);
addEventListener('keydown', e => {
  if (mode === 'play' && !typing() && !ui.busy() && !e.ctrlKey && !e.metaKey && MV.deco.key(e)) { e.preventDefault(); return; }
  if (mode !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return; MV.wakeAudio(); if (typing() || ui.busy()) return; if (MV.deco.on && /^(Equal|Minus|NumpadAdd|NumpadSubtract)$/.test(e.code)) { decoZoom(/Equal|Add/.test(e.code) ? .8 : 1.25, (innerWidth - (innerWidth > 640 ? 372 : 0)) / 2, innerHeight * (innerWidth > 640 ? .55 : .3)); e.preventDefault(); return; }
  if (e.code === 'KeyQ' || e.code === 'KeyR') turnStep(e.code === 'KeyQ' ? -1 : 1);
  if (KM[e.code]) { keys.add(KM[e.code]); e.preventDefault(); } if (e.key === 'Shift') keys.add('run');
  if ((e.code === 'KeyE' || e.code === 'Space') && !e.repeat) { e.preventDefault(); doAct(); } if (/^(Digit|Numpad)[123]$/.test(e.code) && !e.repeat) doMore(+e.code.slice(-1) - 1); if (e.key === 'Enter' && !e.repeat && document.activeElement === document.body) { e.preventDefault(); ui.sayPanel(true); }
});
addEventListener('keyup', e => { if (KM[e.code]) keys.delete(KM[e.code]); if (e.key === 'Shift') keys.delete('run'); }); addEventListener('blur', () => keys.clear());
const ptr = new Map(); let stick = null, pinch = 0, twist = 0, midX = 0, spin = null;
canvas.addEventListener('contextmenu', e => e.preventDefault());
/* ---------- 꾸밀 때 크게 보고 둘러보기 ----------
 * dz: 크기(1이면 방 전체, 작을수록 가까이), pan: 처음 보던 곳에서 옮긴 만큼, grip: 손으로 잡은 곳. 잡은 곳(바닥이나 벽)이 손가락을 따라옵니다 */
const DZ = .24, pan = new T.Vector3(), base0 = new T.Vector3(), GP = new T.Vector3(), GQ = new T.Vector3(); let dz = 1, grip = null; const near1 = () => MV.deco.on && dz < .97;
/* 화면의 한 점이 가리키는 바닥이나 벽. ax: 그 면이 향하는 축 */
const roomAt = (x, y, out, ax) => {
  aim(x, y); const { origin: o, direction: d } = ray.ray, Z = me.zone, [W, D] = Z.size, X1 = W / 2 + (Z.bay || 0), at = { y: 0, z: -D / 2, l: -W / 2, r: X1 }, t = k => (at[k] - o[k === 'l' || k === 'r' ? 'x' : k]) / d[k === 'l' || k === 'r' ? 'x' : k]; if (ax) { const v = t(ax); if (!(v > 0 && v < 90)) return ''; out.copy(d).multiplyScalar(v).add(o); return ax; }
  let best = '', b = 90; for (const k of ['y', 'z', 'l', 'r']) { if (k === 'y' ? d.y >= 0 : k === 'z' ? d.z >= 0 : k === 'l' ? d.x >= 0 || o.x < at.l : d.x <= 0 || o.x > at.r) continue; const v = t(k); if (v > 0 && v < b) { b = v; best = k; } } if (best) out.copy(d).multiplyScalar(b).add(o); return best;
};
/* 보는 곳을 방 안으로 묶습니다. 전체를 볼 때(1)는 처음 자리 그대로 */
const panIn = () => { const Z = me.zone, [W, D] = Z.size, k = clamp((1 - dz) / .3, 0, 1), f = (a, lo, hi) => { pan[a] = clamp(base0[a] + pan[a], lerp(base0[a], lo, k), lerp(base0[a], hi, k)) - base0[a]; }; f('x', -W / 2 + .4, W / 2 + (Z.bay || 0) - .4); f('z', -D / 2 + .3, D / 2 - .2); f('y', .3, 3.3); };
/* 화면의 (x, y)나 잡은 곳(at)을 가운데로 k배 */
const decoZoom = (k, x, y, at) => { const to = clamp(dz * k, DZ, 1), s = to / dz; if (s === 1 || !(at ? GP.copy(at) : roomAt(x, y, GP))) return; pan.add(base0).sub(GP).multiplyScalar(s).add(GP).sub(base0); dz = to; if (dz > .985) dz = 1; panIn(); };
const hold2 = (x, y) => { if (!grip) { const q = roomAt(x, y, GQ); if (!q) return; grip = { x, y, ax: q, p: GQ.clone() }; } grip.x = x; grip.y = y; };
/* 매 화면마다: 잡은 곳이 손가락 아래에 오도록 옮깁니다. 끝에 닿아 못 따라오면 그 자리를 새로 잡습니다 */
const decoMove = dt => {
  const out = $('dc-fit'); if (out.hidden === near1()) out.hidden = !near1(); if (!MV.deco.on) { if (dz !== 1 || grip) { dz = 1; pan.set(0, 0, 0); grip = null; } return; }
  if (grip) { if (near1() && roomAt(grip.x, grip.y, GQ, grip.ax)) { pan.add(GP.copy(grip.p).sub(GQ).clampLength(0, 4)); GQ.copy(pan); panIn(); grip.p.add(GP.copy(pan).sub(GQ)); snap = true; } return; }
  if (seeAt && --seeAt.n < 1) { const q = seeAt; seeAt = null; lookAt(q); }   // 벽을 바꾼 뒤에는 처음 보는 자리(base0)가 새로 정해진 다음에
  /* 들고 있는 소품을 화면 끝으로 끌면 그쪽으로 따라갑니다 */
  const p = ptr.size === 1 && [...ptr.values()][0]; if (p && p.far && !p.skip && MV.deco.hold && near1()) { const w = innerWidth, h = innerHeight, side = w > 640 && w > h, R = side ? w - 372 : w, B = side ? h : h * .54, m = Math.min(70, R * .14), vx = p.x < m ? p.x / m - 1 : p.x > R - m ? 1 - (R - p.x) / m : 0, vy = p.y < m ? p.y / m - 1 : p.y > B - m ? 1 - (B - p.y) / m : 0; if (vx || vy) { roll(clamp(vx, -1, 1), clamp(vy, -1, 1), dt * 5.5); snap = true; p.again = 1; } }
  if (p && p.again) { p.again = 0; MV.deco.drag(aim(p.x, p.y)); }
  const kx = keys.has('r') - keys.has('l'), ky = keys.has('d') - keys.has('u'); if ((kx || ky) && near1() && !MV.deco.hold) roll(kx, ky, dt * 5);
};
/* 화면의 오른쪽(x)과 아래쪽(y)으로 옮기기. 뒷벽에 닿으면 벽을 타고 올라갑니다 */
const roll = (x, y, l) => { const c = Math.cos(yaw), s = Math.sin(yaw), Z = me.zone, z0 = -Z.size[1] / 2 + .3, l2 = l * lerp(.5, 1, dz); pan.x += (x * c + y * s) * l2; const up = base0.y + pan.y, z = base0.z + pan.z; if (y < 0 && z <= z0 + .05) pan.y -= y * l2; else if (y > 0 && up > 1.05 && z <= z0 + .05) pan.y -= y * l2; else pan.z += (-x * s + y * c) * l2; panIn(); };
/* 소품이 보이지 않는 곳에 있으면 그쪽으로 옮겨 봅니다 */
let seeAt = null; const decoSee = (x, y, z, must) => { seeAt = { x, y, z, must, n: 2 }; }, lookAt = ({ x, y, z, must }) => { if (!near1()) return; const w = innerWidth, h = innerHeight, side = w > 640 && w > h; V.set(x, y, z).project(cam); const px = (V.x + 1) / 2 * w, py = (1 - V.y) / 2 * h, R = side ? w - 372 : w, B = side ? h : h * .54; if (!must && V.z < 1 && px > R * .16 && px < R * .84 && py > B * .16 && py < B * .84) return; pan.set(x - base0.x, clamp(y, .5, 3) - base0.y, z - base0.z); panIn(); };
$('dc-fit').onclick = () => { dz = 1; pan.set(0, 0, 0); MV.sfx('pop'); document.activeElement?.blur?.(); };
canvas.addEventListener('pointerdown', e => {
  if (mode === 'play' && (e.button === 2 || e.button === 1)) { e.preventDefault(); spin = { id: e.pointerId, x: e.clientX }; try { canvas.setPointerCapture(e.pointerId); } catch {} canvas.style.cursor = 'grabbing'; return; }
  MV.wakeAudio(); window.focus(); document.activeElement?.blur?.(); if (mode !== 'play') return; $('say').hidden = true; try { canvas.setPointerCapture(e.pointerId); } catch {}
  ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), far: false }); if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); twist = Math.atan2(b.y - a.y, b.x - a.x); midX = (a.x + b.x) / 2; a.far = b.far = true; stick = null; $('stick').hidden = true; }
});
canvas.addEventListener('pointermove', e => {
  if (spin?.id === e.pointerId) { if (MV.deco.on) { if (near1()) hold2(e.clientX, e.clientY); return; } turnTo(yawT - (e.clientX - spin.x) * .0075); spin.x = e.clientX; return; }
  const p = ptr.get(e.pointerId); if (!p) { if (!touch && mode === 'play') hover(e); return; } p.x = e.clientX; p.y = e.clientY;
  if (ptr.size === 2 && MV.deco.on) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; if (pinch && d > 1) { decoZoom(pinch / d, x, y, grip?.p); snap = true; } pinch = d; hold2(x, y); return; }
  if (p.skip) return;
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) setZoom(zoom * pinch / d); pinch = d; const t = Math.atan2(b.y - a.y, b.x - a.x), mx = (a.x + b.x) / 2; let q = t - twist; if (q > PI) q -= PI * 2; if (q < -PI) q += PI * 2; turnTo(yawT + q - (mx - midX) * .006); twist = t; midX = mx; return; }
  const dx = p.x - p.x0, dy = p.y - p.y0, l = Math.hypot(dx, dy); if (l > 12) p.far = true; if (MV.deco.hold) { if (p.far) MV.deco.drag(aim(p.x, p.y)); return; } if (near1()) { if (p.far) hold2(p.x, p.y); return; }
  if (p.far) { const k = Math.min(1, l / 52); stick = { x: dx / (l || 1) * k, z: dy / (l || 1) * k, run: l > (stick?.run ? 72 : 90) }; me.goal = null; const s = $('stick'); s.hidden = false; s.classList.toggle('run', stick.run && !me.zone.sea); s.style.left = p.x0 + 'px'; s.style.top = p.y0 + 'px'; s.firstChild.style.transform = `translate(${stick.x * 40}px,${stick.z * 40}px)`; }
});
const lift = e => { grip = null; if (ptr.size > 1) ptr.forEach(q => { q.skip = MV.deco.on; }); if (spin?.id === e.pointerId) { spin = null; canvas.style.cursor = ''; return; } const p = ptr.get(e.pointerId); ptr.delete(e.pointerId); if (ptr.size < 2) pinch = 0; stick = null; $('stick').hidden = true; if (p && !p.far && e.type === 'pointerup' && performance.now() - p.t < 500 && mode === 'play') tap(e.clientX, e.clientY); };
canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
canvas.addEventListener('wheel', e => { if (MV.deco.on) { decoZoom(Math.exp(clamp(e.deltaY, -160, 160) * .0016), e.clientX, e.clientY); e.preventDefault(); return; } setZoom(zoom * Math.exp(e.deltaY * .0011)); e.preventDefault(); }, { passive: false });

const ray = new T.Raycaster(), M2 = new T.Vector2(); const aim = (x, y) => { ray.setFromCamera(M2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); return ray; };
const boardAt = (x, y) => { if (!me.zone.clicks) return null; aim(x, y); const h = ray.intersectObjects(me.zone.clicks.map(c => c.mesh), false)[0]; return h ? me.zone.clicks.find(c => c.mesh === h.object).act : null; };
const hover = e => { const b = boardAt(e.clientX, e.clientY); canvas.style.cursor = b ? 'pointer' : ''; way.hover(b || e.buttons ? null : e); };
/* 화면에서 칠판이 놓인 자리: 그 자리에서부터 커지며 열립니다 */
const boardRect = act => { const m = me.zone.boards?.[act]; if (!m) return null; const { width: w, height: h } = m.geometry.parameters, a = new T.Vector3(-w / 2, h / 2, 0).applyMatrix4(m.matrixWorld).project(cam), b = new T.Vector3(w / 2, -h / 2, 0).applyMatrix4(m.matrixWorld).project(cam); return { x: (a.x + b.x + 2) / 4 * innerWidth, y: (2 - a.y - b.y) / 4 * innerHeight, w: (b.x - a.x) / 2 * innerWidth }; };
/* 길찾기: 곧게 갈 수 있으면 곧게, 막혀 있으면 마을을 .6칸짜리 모눈으로 나누어 가장 짧은 길로 돌아갑니다.
 * 문 앞은 지나가다 들어가지 않도록 막힌 곳으로 봅니다. */
const CELL = .6, GN = 206, GO = -GN * CELL / 2, gx = i => GO + (i + .5) * CELL, gi = x => clamp(Math.floor((x - GO) / CELL), 0, GN - 1), Q = { x: 0, z: 0 };
const openAt = (x, z) => { for (const s of village.solids) { const m = R + .08; if (s.off) continue; if (s.r ? (x - s.x) ** 2 + (z - s.z) ** 2 < (s.r + m) ** 2 : x > s.x0 - m && x < s.x1 + m && z > s.z0 - m && z < s.z1 + m) return false; } Q.x = x; Q.z = z; if (village.door(Q)) return false; village.bound(Q); return Q.x === x && Q.z === z; };
const openLine = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / .25); for (let i = 1; i <= n; i++) if (!openAt(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true; };
const route = (tx, tz, last) => {
  Q.x = tx; Q.z = tz; village.bound(Q); tx = Q.x; tz = Q.z;
  const end = { x: tx, z: tz, t: 0, ...(last?.seat ? { seat: last.seat } : { next: last }) }; if (openLine(me.x, me.z, tx, tz)) return end;
  const N = GN * GN, ok = new Int8Array(N), from = new Int32Array(N).fill(-1), cost = new Float32Array(N).fill(1e9), can = i => (ok[i] ||= openAt(gx(i % GN), gx(Math.floor(i / GN))) ? 1 : -1) > 0;
  const near = (x, z) => { const a = gi(x), b = gi(z); for (let r = 0; r < 12; r++) { let best = -1, bd = 1e9; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const u = a + i, w = b + j; if (u < 0 || w < 0 || u >= GN || w >= GN || !can(w * GN + u)) continue; const d = Math.hypot(gx(u) - x, gx(w) - z); if (d < bd) { bd = d; best = w * GN + u; } } if (best >= 0) return best; } return -1; };
  const A = near(me.x, me.z), B = near(tx, tz); if (A < 0 || B < 0) return end; const bx = B % GN, bz = Math.floor(B / GN), h = i => Math.hypot(i % GN - bx, Math.floor(i / GN) - bz);
  const H = [[h(A), A]], push = e => { let i = H.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= e[0]) break; H[i] = H[p]; i = p; } H[i] = e; }, pop = () => { const t = H[0], e = H.pop(); if (H.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= e[0]) break; H[i] = H[c]; i = c; } H[i] = e; } return t; };
  cost[A] = 0; while (H.length) { const [f, i] = pop(); if (i === B) break; if (f > cost[i] + h(i) + 1e-3) continue; const x = i % GN, z = Math.floor(i / GN); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const u = x + a, w = z + b, k = w * GN + u; if (u < 0 || w < 0 || u >= GN || w >= GN || !can(k) || (a && b && (!can(z * GN + u) || !can(w * GN + x))) || (gx(w) > 39.5 + village.design.dz && Math.abs(gx(u)) < 2.2 && !openLine(gx(x), gx(z), gx(u), gx(w)))) continue; const c = cost[i] + (a && b ? 1.4142 : 1); if (c < cost[k] - 1e-4) { cost[k] = c; from[k] = i; push([c + h(k), k]); } } }
  if (A !== B && from[B] < 0) return end; let pts = []; for (let i = B; i >= 0; i = from[i]) pts.unshift([gx(i % GN), gx(Math.floor(i / GN))]); const seat = last?.seat; if (seat || openAt(tx, tz)) pts.push([tx, tz]);
  /* 곧게 이어지는 점은 건너뜁니다 */
  const way = []; let p = [me.x, me.z]; for (let i = 0; i < pts.length;) { let j = pts.length - 1; while (j > i && !openLine(...p, ...pts[j])) j--; p = pts[j]; way.push(p); i = j + 1; }
  return way.reduceRight((next, [x, z], i) => ({ x, z, t: 0, ...(seat && i === way.length - 1 ? { seat } : { next }) }), seat ? null : last);
};
/* 눌러서 걷기: 누른 곳에 동그라미가, 가는 길에 점이 보입니다. 컴퓨터에서는 마우스가 가리키는 땅에도 옅은 동그라미가 보입니다. */
const way = (() => {
  const mat = o => new T.MeshBasicMaterial({ color: '#ff6a3d', transparent: true, opacity: o, depthWrite: false }), flat = (a, b) => new T.RingGeometry(a, b, 34).rotateX(-PI / 2), N = 60, ring = new T.Mesh(flat(.36, .53), mat(.95)), core = new T.Mesh(new T.CircleGeometry(.17, 20).rotateX(-PI / 2), mat(.95)), dots = new T.InstancedMesh(new T.CircleGeometry(.17, 16).rotateX(-PI / 2), mat(.9), N), aimR = new T.Mesh(flat(.3, .38), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5, depthWrite: false })), G = new T.Group(), M = new T.Matrix4(); dots.frustumCulled = false; ring.renderOrder = core.renderOrder = dots.renderOrder = 3; G.add(ring, core, dots); let pts = [], from = 0, end = null, t = 0, mine = null, seat = false;
  const y = (x, z) => me.zone.ground(x, z) + (me.zone.sea ? -.22 : .075), clear = () => { end = null; G.removeFromParent(); };
  return {
    show() {
      let g = me.goal, p = [me.x, me.z]; if (!g) return; const k = me.zone.sea ? .7 : 1.15; pts = []; let left = k; mine = g; while (g) { const dx = g.x - p[0], dz = g.z - p[1], l = Math.hypot(dx, dz); let d = left; for (; d < l; d += k) pts.push([p[0] + dx * d / l, p[1] + dz * d / l]); left = d - l; p = [g.x, g.z]; seat = !!g.seat; g = g.next; } end = p; from = 0; t = 0; me.zone.scene.add(G); try { localStorage.setItem('math-village-tap', '1'); } catch {} way.known = true;
    },
    hover(e) { if (!e || me.zone.sea || mode !== 'play' || ui.busy() || MV.deco.on) { aimR.visible = false; return; } aim(e.clientX, e.clientY); const o = ray.ray.origin, d = ray.ray.direction; aimR.visible = false; if (d.y > -.05 || (me.zone === village && (village.hitHome(ray.ray) || village.hitSite(ray.ray) || village.hitWear(ray.ray) || village.hitCafe(ray.ray)))) { if (d.y <= -.05) canvas.style.cursor = 'pointer'; return; } let drop = 0; for (let i = 0; i < 5; i++) { V.copy(d).multiplyScalar((-drop - o.y) / d.y).add(o); if (!wide()) break; V.y = 0; drop = MV.bendDrop(V, cam); } if (Math.hypot(V.x - me.x, V.z - me.z) > 30) return; Q.x = V.x; Q.z = V.z; me.zone.bound(Q); if (Math.hypot(Q.x - V.x, Q.z - V.z) > .05) return; aimR.position.set(V.x, y(V.x, V.z), V.z); me.zone.scene.add(aimR); aimR.visible = true; },
    step(dt) {
      if (aimR.visible && (ui.busy() || aimR.parent !== me.zone.scene)) aimR.visible = false; if (!end) return; if (!me.goal || G.parent !== me.zone.scene) { clear(); return; } t += dt; const s = me.zone.sea ? .62 : 1 + MV.over * 2.4, q = t < .35 ? 1.7 - t * 2 : 1 + Math.sin(t * 6) * .07; ring.position.set(end[0], y(...end), end[1]); core.position.copy(ring.position); ring.scale.setScalar(s * q * (seat ? .9 : 1)); core.scale.setScalar(s);
      for (let i = from; i < pts.length && i < from + 6; i++) if (Math.hypot(pts[i][0] - me.x, pts[i][1] - me.z) < .75) from = i + 1; let n = 0; for (let i = from; i < pts.length - 1 && n < N; i++, n++) { M.makeScale(s, 1, s); M.setPosition(pts[i][0], y(...pts[i]), pts[i][1]); dots.setMatrixAt(n, M); } dots.count = n; dots.instanceMatrix.needsUpdate = true;
    },
    known: false,
  };
})();
try { way.known = localStorage.getItem('math-village-tap') === '1'; } catch {}
/* 방향키나 끌기로만 다니는 사람에게, 누르면 저절로 걷는다고 알려 줍니다 */
let onFoot = 0, footTold = 0; const footHint = dt => { if (way.known || footTold > 1 || me.zone.sea) return; onFoot += dt; if (onFoot < (footTold ? 45 : 6)) return; onFoot = 0; footTold++; ui.toast(touch ? '가고 싶은 곳을 톡 누르면 저절로 걸어가요!' : '가고 싶은 곳을 마우스로 눌러 보세요. 저절로 걸어가요!', 6500); };
/* 같은 곳을 빠르게 두 번 누르면 거기까지 달려갑니다 */
const tapped = { t: 0, x: 0, y: 0 }; const tap = (x, y) => { const g = me.goal, t = performance.now(), twice = t - tapped.t < 420 && Math.hypot(x - tapped.x, y - tapped.y) < 70; Object.assign(tapped, { t, x, y }); tapAt(x, y); if (me.goal && me.goal !== g) way.show(); me.dash = twice && !!me.goal; };
const tapAt = (x, y) => {
  me.want = null;
  const b = boardAt(x, y); if (b) { ui[b](boardRect(b)); return; }
  aim(x, y); if (MV.taps.some(f => f(ray))) return; if (MV.deco.on && MV.deco.tap(ray)) return;
  const H = me.zone === village && (village.hitHome(ray.ray) || village.hitSite(ray.ray) || village.hitWear(ray.ray)); if (H) { if (me.seat) stand(); const yard = Math.abs(me.x - H.x) < 4.4 && me.z > H.z && me.z < H.z + 2.6, at = { x: H.x, z: H.z + .2, t: 0 }; me.goal = yard ? at : route(H.x, H.z + 3.4, at); return; }
  const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -.02) return; let drop = 0; for (let i = 0; i < 6; i++) { V.copy(d).multiplyScalar((-drop - o.y) / d.y).add(o); if (!wide()) break; V.y = 0; drop = MV.bendDrop(V, cam); }
  let g = { x: V.x, z: V.z, t: 0 }; const caf = me.zone === village && village.hitCafe(ray.ray);
  if (caf) { const at = { x: 0, z: 2.2, t: 0 }; me.goal = Math.abs(me.x) < 1.2 && me.z > 2.2 && me.z < 6 ? at : route(0, 4.5, at); if (me.seat) stand(); return; }
  if (me.zone.sea) { const I = [...sea.isles.values()].find(I => Math.hypot(I.x - g.x, I.z - g.z) < I.r + .8); if (I) course(I.n); else { me.trip = null; steer(sea.route(me.x, me.z, g.x, g.z)); } return; }
  /* 집 안에서는 누른 소품이 무엇인지부터 봅니다. 다른 소품과 붙어 있어도 누른 것으로 갑니다. */
  const it = me.zone.hitItem?.(ray); let own = null; if (it) { me.want = it.i; own = me.zone.seats.filter(s => s.i === it.i && !taken(s)).sort((a, b) => Math.hypot(a.x - it.x, a.z - it.z) - Math.hypot(b.x - it.x, b.z - it.z))[0]; }
  /* 의자는 땅보다 높으니, 앉는 자리와 앉은 사람의 높이에서도 찾아봅니다 */
  const s = own || [0, .5, 1].map(y => { const k = (y - drop - o.y) / d.y; return seatAt(o.x + d.x * k, o.z + d.z * k); }).find(Boolean), on = me.zone.boxes && me.seat;
  if (s && on && on.i !== s.i) { const a = me.zone.boxes.get(on.i), b = me.zone.boxes.get(s.i); if (a && b && Math.abs(a.x - b.x) < (a.w + b.w) / 2 + .3 && Math.abs(a.z - b.z) < (a.d + b.d) / 2 + .3) { stand(); sit(s); return; } }   // 맞닿은 소품으로는 바로 옮겨 탑니다
  if (s) g = { x: s.x, z: s.z, t: 0, seat: s }; if (me.seat) stand(); me.goal = me.zone === village ? route(g.x, g.z, g.seat ? { seat: g.seat } : null) : me.zone.path ? me.zone.path(me, g) : g;
};

/* ---------- 앉기, 말 걸기 ---------- */
const taken = s => s.lock || [...others.values()].some(o => o.zid === me.zone.id && o.d.sit && Math.hypot(o.d.x - s.x, o.d.z - s.z) < .5);
/* 누른 곳에서 가장 가까운 빈자리. 그 자리에 누가 있으면 옆자리를 찾습니다. */
const seatAt = (x, z) => { const l = me.zone.seats.map(s => ({ s, d: Math.hypot(s.x - x, s.z - z) })).sort((a, b) => a.d - b.d); if (!l.length || l[0].d > .75) return null; return l.find(o => o.d < 2.3 && !taken(o.s))?.s || null; };
const beatNow = () => ((Date.now() + (MV.clockGap || 0)) / 1000) % 86400;   // 모두에게 같은 시각(초)
const sit = (s, sure) => { if (s.pick && !sure) { me.goal = null; me.v = 0; s.pick(q => { if (!me.seat && me.zone.seats.includes(q) && !taken(q)) { sit(q, 1); near = undefined; } }); return; } me.seat = s; me.x = s.x; me.z = s.z; me.ry = s.ry + (s.face || 0); me.goal = null; if (s.ride) { const r = MV.rideOf(s.ride); me.rideT = time; me.rideB = beatNow(); me.reps = 0; MV.sfx('pop'); if (r.say && !rode.has(r.m || r.n)) { rode.add(r.m || r.n); setTimeout(() => { if (me.seat === s) ui.toast(r.say, 6500); }, 1800); } } }; const stand = () => { const s = me.seat; me.seat = null; me.x = s.ox; me.z = s.oz; if (s.ride) { const r = MV.rideOf(s.ride), n = Math.floor((time - me.rideT) / r.per); if (n >= (r.least || (r.per > 4 ? 1 : 5))) { ui.toast(r.did(n, Math.ceil(me.rideB / r.per)), 4000); MV.sfx('ok'); } } };
/* 운동기구에 탄 사람 찾기: 자리로 알아봅니다. 한 자리에서 여러 가지를 할 수 있으면(의자에 앉아 먹기) 앉은 높이가 똑같은 것을 고릅니다 */
const rode = new Set(), rideAt = (x, z, h) => { let b = null, d = 9; for (const s of me.zone.seats) if (Math.abs(s.x - x) < .04 && Math.abs(s.z - z) < .04 && Math.abs(s.h - h) < d - 1e-6) { d = Math.abs(s.h - h); b = s; } return b?.ride ? b : null; }, riders = new Map();
let near = null; const RUN = { boat: () => board(), up: () => go('u' + me.zone.plot), down: () => go('h' + me.zone.plot), bath: () => go('t' + me.zone.plot), map: () => ui.isles(), books: () => ui.books(), menu: () => ui.menu(boardRect('menu')), rank: () => ui.rank(boardRect('rank')), boss: () => ui.talk('부엉 점장', `어서 와요! ${MV.bossSays?.(1) || ''}메뉴판에서 음료를 고르면 그 학년의 문제가 나와요. 맞히면 음료 한 잔과 점수를 드려요. 모은 점수로 집도 지을 수 있어요!${ui.bread ? ' 빵은 점수를 내고 사는 메뉴예요.' : ''}`, [['메뉴판 보기', () => ui.menu(boardRect('menu'))], ...(MV.bossMore?.() || []), ...(MV.bossSays?.() ? [['다 함께 짓기 보기', () => MV.worksOpen(), 'plain']] : []), ...(ui.bread ? [['오늘의 빵 보기', () => ui.bread(), 'plain']] : []), ['순위 보기', () => ui.rank(boardRect('rank')), 'plain']]) };
/* 공터 표지판: 빈 땅이면 집 짓기, 내 집이면 고치기, 남의 집이면 집주인에게 선물 주기 */
/* 우체통과 방명록 책상 */
const atMail = id => { const o = MV.guestbook && net.homes.get(id); return o ? { label: o.me ? '방명록 보기' : '방명록 쓰기', note: true, run: () => MV.guestbook(o.id, o.n) } : null; };
const atPlot = id => {
  const o = net.homes.get(id), h = net.me.home; if (!o && !(h && h.plot)) return { label: '이 자리에 집 짓기', run: () => ui.build(id) }; if (o?.me) return { label: '내 집 고치기', run: () => ui.build(id) };
  if (o && MV.giftTo) return { label: '선물 주기', gift: true, run: () => MV.giftTo(o.id, o.n) };
  if (o) return { label: '문패 보기', run: () => ui.talk(MV.homeName(o), `${o.h.nm ? `${o.n}네 집이에요. ` : ''}문으로 들어가면 집 안을 구경할 수 있어요.${h?.plot ? '' : ' 집을 지을 빈 공터는 섬 지도에서 찾을 수 있어요.'}`, [...(MV.giftTo ? [[`${o.n}에게 선물하기`, () => MV.giftTo(o.id, o.n)]] : []), ...(h?.plot ? [] : [['섬 지도 보기', () => ui.isles(), MV.giftTo ? 'plain' : 'main']])]) };
  return net.move ? { label: '여기로 이사하기', run: () => MV.moveAsk ? MV.moveAsk(id, () => moveTo(id)) : ui.talk(MV.lotName(id), '이 자리로 이사할까요? 집과 소품은 그대로 옮겨지고, 점수는 들지 않아요. 지금 살던 자리는 다시 빈 공터가 돼요.', [['이사하기', () => moveTo(id)]]) } : { label: '표지판 읽기', run: () => ui.talk(MV.lotName(id), '아직 비어 있는 땅이에요. 집은 한 사람이 한 채씩 지을 수 있어요.') };
};
const findNear = () => {
  if (me.zone.sea) { const f = MV.fishAct?.(); if (f) return f; if (me.trip) return { label: '바로 도착하기', run: () => arrive(me.trip.n, me.trip.plot) }; const I = sea.close(me); return I ? { label: `${MV.isle(I.n).n}에 내리기`, run: () => arrive(I.n) } : MV.fishStart?.() || null; }
  if (MV.deco.on) return null; if (me.seat) return { i: me.seat.i, go: me.seat.go, label: me.seat.stop || (me.seat.ride ? '내리기' : '일어나기'), run: me.seat.base ? () => { const b = me.seat.base; stand(); if (me.zone.seats.includes(b)) sit(b); } : stand }; let best = null, bd = 1;
  for (const s of me.zone.spots) { if (s.off) continue; const d = Math.hypot(s.x - me.x, s.z - me.z) / s.r * (s.first ? .35 : 1), q = wanted(s, d); if (q < bd && (!s.first || d < .35) && !walled(me.zone, s.x, s.z)) { const mail = s.act === 'mail' ? atMail(s.plot) : null; if (s.act === 'mail' && !mail) continue; bd = q; best = mail || s.act === 'plot' ? mail || atPlot(s.plot) : asSpot(s); } }
  for (const s of me.zone.seats) { const l = Math.hypot(s.x - me.x, s.z - me.z), B = s.side && me.zone.boxes?.get(s.i), d = B ? Math.hypot(Math.max(0, Math.abs(B.x - me.x) - B.w / 2), Math.max(0, Math.abs(B.z - me.z) - B.d / 2)) / 1.1 + l * .06 + (s.dim ? .1 : 0) : l / Math.max(1.15, s.reach || 0), q = wanted(s, d);   /* 음식은 상까지의 거리로 봅니다. 먹는 자리는 상을 돌아 반대쪽일 수도 있어서요 */ if (q < bd && !taken(s) && !walled(me.zone, s.x, s.z)) { bd = q; best = { i: s.i, nm: s.nm, sit: 1, go: s.go, label: s.go || (s.ride ? `${s.name} 타기` : '앉기'), run: () => sit(s) }; } } return best || nearby();
};
const asSpot = s => ({ i: s.i, nm: s.nm, label: s.act === 'books' && me.book ? '책 바꾸거나 꽂기' : s.label, run: s.run ? () => s.run() : s.act ? RUN[s.act] : () => ui.talk(...s.say) });
/* 앞쪽이 아니어도 의자나 기구에 몸이 닿으면 단추가 나오게: 손닿는 것이 하나도 없을 때, 닿은 것 가운데 가장 가까운 것을 고릅니다(어느 쪽에서 다가가도 됨).
 * 멀리 떨어져 있을 때는 나오지 않습니다. 어느 의자에 앉을지 알 수 없어서요. 문이 있는 건물(‘○○ 들어가기’)은 뺍니다. 문 앞에 가야 들어갑니다.
 * 읽기만 하는 것은 조금 뒤로 미룹니다. 자리는 걸어가서 앉습니다. 집 안은 소품이 촘촘하고, 공터와 우체통은 어디에나 있어서 뺍니다 */
const TOUCH = R + .3, boxGap = (x0, x1, z0, z1) => Math.hypot(Math.max(0, x0 - me.x, me.x - x1), Math.max(0, z0 - me.z, me.z - z1)), SPAN = 1.3;
/* 그 자리가 놓인 물건(지나갈 수 없는 것)의 가장자리까지. 길쭉한 물건은 자리 둘레만 봅니다(자전거 길의 끝에서 자전거가 나오지 않게) */
const gapTo = (Z, s) => { let q = Math.hypot(s.x - me.x, s.z - me.z) - .5; for (const o of Z.solids) { if (o.off) continue; if (o.r !== undefined) { if (Math.hypot(s.x - o.x, s.z - o.z) < Math.max(o.r + .06, o.r < .6 ? .85 : 0)) /* 자전거의 앞바퀴처럼 자리 바로 옆의 작은 것도 한 물건 */ q = Math.min(q, Math.hypot(o.x - me.x, o.z - me.z) - o.r); } else if (s.x > o.x0 - .06 && s.x < o.x1 + .06 && s.z > o.z0 - .06 && s.z < o.z1 + .06) q = Math.min(q, boxGap(Math.max(o.x0, s.x - SPAN), Math.min(o.x1, s.x + SPAN), Math.max(o.z0, s.z - SPAN), Math.min(o.z1, s.z + SPAN))); } return q; };
const walled = (Z, x, z) => !!Z.walls?.some(o => o.w.b.some(b => { let t0 = 0, t1 = 1; for (const [p, d, lo, hi] of [[me.x, x - me.x, b.x0, b.x1], [me.z, z - me.z, b.z0, b.z1]]) { if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return false; continue; } let a = (lo - p) / d, c = (hi - p) / d; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) return false; } return true; }));   // 방으로 나뉜 곳에서는 벽 너머의 것을 고르지 않습니다
const nearby = () => {
  const Z = me.zone; if (Z.plot || Z.sea) return null; let best = null, bd = 1;
  for (const s of Z.spots) { if (s.off || s.first && !s.near || !s.label || s.act === 'mail' || s.act === 'plot' || /들어가기$/.test(s.label)) continue; const [x, z, w, d] = s.by || [s.x, s.z, s.r * .7, s.r * .7], g = boxGap(x - w, x + w, z - d, z + d), q = g + (s.say ? .2 : 0); if (g < TOUCH && q < bd && !walled(Z, s.x, s.z)) { bd = q; best = asSpot(s); } }
  for (const s of Z.seats) { const l = Math.hypot(s.x - me.x, s.z - me.z); if (l > 4) continue; const g = gapTo(Z, s), q = g + l * .08; if (g < TOUCH && q < bd && !taken(s) && !walled(Z, s.x, s.z)) { bd = q; best = { i: s.i, nm: s.nm, sit: 1, go: s.go, label: s.go || (s.ride ? `${s.name} 타기` : '앉기'), run: () => { const g = { x: s.x, z: s.z, t: 0, seat: s }; me.goal = Z === village ? route(s.x, s.z, { seat: s }) : Z.path ? Z.path(me, g) : g; } }; } }
  return best;
};
/* 방금 누른 소품이 가까이 있으면 그것을 먼저 고릅니다 */
const wanted = (s, d) => d < 1 && s.i !== undefined && s.i === me.want ? d * .25 : d;
/* 집 안에서 여러 소품이 붙어 있을 때: 큰 단추(main)가 가리키는 것 말고 바로 옆에 있는 것을 작은 단추로 더 보여 줍니다.
 * 쓰고 있는 소품이 있으면 그 소품과 맞닿은 것, 서 있으면 손이 닿는 것만 셉니다. */
const besides = main => { const c = (main && MV.cupMore?.()) || []; return c.length ? [...c, ...beside(main).slice(0, 2)] : beside(main); }, beside = main => {
  const Z = me.zone; if (Z.sea) return MV.fishMore?.(main) || []; if (!main || !Z.plot || !Z.boxes || MV.deco.on) return []; const on = me.seat && Z.boxes.get(me.seat.i), all = [], sides = (b, x, z, w, d) => Math.hypot(Math.max(0, Math.abs(b.x - x) - (b.w + w) / 2), Math.max(0, Math.abs(b.z - z) - (b.d + d) / 2));
  const far = (s, r) => { const b = Z.boxes.get(s.i); return b ? on ? sides(b, on.x, on.z, on.w, on.d) / .3 : sides(b, me.x, me.z, 0, 0) / (R + .3) : Math.hypot(s.x - me.x, s.z - me.z) / Math.min(r, 1.2); };
  Z.seats.forEach(s => { if (s.i === main.i && (main.sit || me.seat) && (s.go || '앉기') === (main.go || '앉기') || me.seat?.base && s.i === me.seat.base.i && s.go === me.seat.base.go || taken(s)) return; const f = far(s, 1); if (f < 1) all.push({ f, eat: !!s.base, d: Math.hypot(s.x - me.x, s.z - me.z) - (s.base ? .02 : 0), k: 's' + s.nm + (s.go || '앉기'), label: s.go && s.go !== '앉기' ? s.go : `${s.nm}에 앉기`, run: () => { if (me.seat) stand(); sit(s); } }); });
  Z.spots.forEach(s => { if (s.i === undefined || s.i === main.i && !main.sit && !me.seat) return; const f = far(s, s.r); if (f < 1) all.push({ f, d: Math.hypot(s.x - me.x, s.z - me.z), k: 't' + s.nm, label: s.label, run: () => s.run() }); });
  const own = main.sit ? 's' + main.nm + (main.go || '앉기') : 't' + main.nm, got = new Set(me.seat ? [] : [own]); return all.sort((a, b) => a.f - b.f || a.d - b.d).filter(o => !got.has(o.k) && got.add(o.k)).slice(0, me.seat && !me.seat.base && all.some(o => o.eat) ? 3 : 2);
};
/* 앉거나 누워서 무언가를 하고 있을 때는(먹기, 마시기, 단추가 둘 이상) 작은 단추 하나로 접어 둡니다. 휴대폰에서 단추가 내 모습을 가리지 않게. 누르면 잠깐 펼쳐집니다(css의 .fold) */
let more = [], moreK = '', moreT = 0, unfold = 0; const showMore = (main, dt) => {
  if (unfold > 0 && (unfold -= dt) <= 0) moreT = 0;
  if ((moreT -= dt) > 0 && near !== undefined && main?.i === near?.i && main?.sit === near?.sit && !main === !near) return; moreT = .12; more = main ? besides(main) : []; const shut = !!me.seat && more.length > 0 && (more.length > 1 || /^그만/.test(main.label)), fold = shut && unfold <= 0; if (!shut) unfold = 0; const k = more.map(o => o.label).join('|') + (fold ? '|접음' : ''); if (k === moreK) return; moreK = k;
  const b = $('also'); b.hidden = !more.length; b.textContent = ''; b.classList.toggle('fold', fold); if (fold) { const n = document.createElement('button'); n.type = 'button'; n.className = 'fo'; n.textContent = '다른 것 하기'; n.onclick = () => { unfold = 7; moreT = 0; document.activeElement?.blur?.(); }; b.append(n); } more.forEach((o, i) => { const n = document.createElement('button'), c = document.createElement('kbd'), t = document.createElement('span'); n.type = 'button'; c.textContent = i + 1; t.textContent = o.label; n.append(c, t); n.onclick = () => { doMore(i); document.activeElement?.blur?.(); }; b.append(n); });
};
const doMore = i => { if (ui.busy() || moving || !more[i]) return; const o = more[i]; me.goal = null; o.run(); near = undefined; moreT = 0; unfold = 0; };
const doAct = () => { if (ui.busy() || moving) return; const n = near || findNear(); if (n) { n.run(); near = undefined; } }; $('act').onclick = () => { doAct(); document.activeElement?.blur?.(); };

/* ---------- 개념 책 들고 다니기 ---------- */
let keep = false;   // 화장실에서 끌어서 나온 손을 아직 안 뗐으면, 방을 가로질러 집 밖까지 나가지 않도록 문을 잠시 막습니다
const takeBook = id => { me.book = id; ui.carrying(id); near = undefined; };

/* ---------- 문 드나들기 ---------- */
/* 'v'는 "바깥"입니다: 집에서 나오면 그 집이 있는 섬, 카페에서 나오면 들어갈 때 있던 섬으로 나옵니다. isle을 주면 그 섬으로 갑니다. */
let moving = false; const go = (id, at, isle) => {
  if (moving) return; const to = zoneOf(id), from = me.zone; if (!to) return; moving = true; MV.deco.close(); if ((id === 'v' || id === 's') && me.book) { takeBook(null); ui.toast('책은 책장에 꽂아 두었어요'); } me.goal = null; keys.clear(); $('wipe').classList.add('on'); MV.sfx('door');
  setTimeout(() => { const z = to; if (z === village) z.setTown(isle || (from.plot ? MV.isleOf(from.plot) : from.hall || (from.field && !MV.design(z.town).farm && 8) || z.town)); const p = (typeof at === 'function' ? at() : at) || (id === 'v' ? (from.plot && z.front(from.plot)) || (from.work && z.workFront) || (from.shelter && z.shelterFront) || (from.wear && z.wearFront(from.wear)) || (from.field && z.farmFront) || (from.hall && z.siteFront) || z.out : from.floor === 3 && z.bathAt ? (keep = !!stick || keys.size > 0, z.bathAt) : from.floor === 2 && z.floor === 1 && z.bay ? z.foot : z.spawn); me.zone = z; me.x = p.x; me.z = p.z; me.ry = p.ry; me.seat = null; me.trip = null; me.v = 0; z.scene.add(me.avatar.root); snap = true; if (zoom > FAR && !(z.plot && z.plot === from.plot)) zoom = 1; turnTo(0); $('where').textContent = z.name; mineHere(); near = undefined; pushPos(true); step(0); MV.cameIn?.(z); requestAnimationFrame(() => { $('wipe').classList.remove('on'); moving = false; }); }, 300);
};

/* 섬 사이를 오가기. plot을 주면 그 집이나 공터 앞에, 'c'를 주면 카페 앞에, 'm'을 주면 대표 구조물 옆에, 'g'를 주면 운동 놀이터 앞에, 'f'를 주면 그 섬의 시설 앞에, 't'를 주면 계절 가게 앞에, 'q'+번호를 주면 그 구조물 앞에, 'p'를 주면 동물 친구 쉼터 앞에 내립니다. */
const here = () => me.zone.sea ? 0 : me.zone.hall || (me.zone.plot ? MV.isleOf(me.zone.plot) : village.town);
const sail = (n, plot) => { if (moving || (n === village.town && me.zone === village && !plot)) return; if (me.zone.sea) course(n, plot); else if (n === here()) arrive(n, plot); else board(n, plot); };
/* 배에 오르기. n을 주면 그 섬까지 배가 알아서 가고, 없으면 직접 몹니다. */
const board = (n, plot) => { if (moving) return; if (me.seat) stand(); const from = here(); go('s', () => sea.dock(from)); let tries = 0; const off = () => { if (!me.zone.sea) { if (++tries < 60) setTimeout(off, 100); return; } if (n) course(n, plot); else ui.toast(touch ? '화면을 끌어서 배를 몰아 보세요. 섬을 누르면 그 섬으로 가요' : '방향키로 배를 몰아 보세요. 섬을 누르면 그 섬으로 가요', 6500); }; setTimeout(off, 620); };   // 느린 휴대폰에서는 바다가 늦게 열릴 수 있어 열릴 때까지 기다립니다
const steer = pts => { me.goal = pts.reduceRight((next, [x, z]) => ({ x, z, t: 0, next }), null); };
/* n번 섬까지 저절로 가기. 가까우면 천천히, 멀면 빨리 가서 4~8초쯤 걸립니다. */
const course = (n, plot) => { const I = sea.isles.get(n); if (!I) return; const at = sea.close(me); if (at?.n === n) { arrive(n, plot); return; } const d = sea.dock(n), pts = sea.route(me.x, me.z, d.x, d.z); let len = 0, p = [me.x, me.z]; pts.forEach(q => { len += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; }); me.trip = { n, plot, len, sp: clamp(len / 6, 2.9, 7.2), gone: 0 }; near = undefined; steer(pts); ui.toast(`${MV.isle(n).n}까지 배를 타고 가요!`, 3500); MV.sfx('door'); };
const welcome = n => { if (MV.breadLine) return `${MV.isle(n).n}에 도착했어요! ${MV.breadLine(n)}`; const D = village.design, q = D.look && MV.MORE[D.id - 1][0].n, m = D.look?.big.n; return `${MV.isle(n).n}에 도착했어요${q ? `! ${q}${MV.josa(q, '과', '와')} ${m}, ${village.gym.name}${MV.josa(village.gym.name, '이', '가')} 있어요` : ''}`; };
const arrive = (n, plot) => { if (moving) return; if (me.seat) stand(); me.trip = null; const cafe = plot === 'c', big = plot === 'm', gym = plot === 'g', rest = plot === 'p', fun = plot === 'f', shop = plot === 't' && MV.stallAt, extra = /^q\d$/.test(plot) ? +plot[1] : -1, o = plot && net.homes.get(plot); go('v', () => extra >= 0 ? village.more(extra) || village.dock : shop ? { x: shop.x, z: shop.z + 2.9, ry: PI } : cafe ? village.out : gym ? village.gymAt : fun ? village.siteFront || village.dock : big ? village.markAt || village.dock : rest ? village.restAt || village.dock : (plot && (village.front(plot) || village.sign(plot))) || village.dock, n); setTimeout(() => ui.toast(extra >= 0 ? `${village.more(extra)?.n} 앞이에요` : shop ? `${MV.stallAt.shop} 앞이에요` : cafe ? '수학 카페 앞이에요' : gym ? `${village.gym.name}예요. 타고 싶은 기구를 눌러 보세요!` : fun && village.site ? `${village.site.n} 앞이에요. 문으로 들어가 보세요!` : big || rest ? `${(big ? village.mark : village.rest)?.n} 앞이에요` : !plot ? welcome(n) : o ? `${MV.homeName(o)} 앞이에요` : `${MV.lotName(plot)} 앞이에요`, 3500), 650); };
/* 하늘에서 보기 */
const sky = () => { if (wide()) { setZoom(SKY); turnTo(Math.round(yawT / (PI * 2)) * PI * 2); } };

/* ---------- 집 ---------- */
let fullTold = 0; const fullHere = () => { if (mode !== 'play' || me.zone !== village || net.me.home?.plot || net.cash() < MV.HOMES[0].p || fullTold === village.town) return; for (let i = 1; i <= village.design.PLOTS.length; i++) if (!net.homes.has(MV.lotId(village.town, i))) return; fullTold = village.town; setTimeout(() => ui.toast('이 섬은 집이 다 찼어요. 광장 앞 섬 지도에서 빈 공터가 있는 섬으로 가 보세요', 7000), 900); };
let greeted = false, climbed = false; const mineHere = () => { const o = me.zone.plot && net.homes.get(me.zone.plot), m = !!o?.me; $('b-deco').hidden = !m; fullHere(); if (me.zone.floor === 2) climbed = true; if (me.zone.bay && !climbed && me.zone.floor === 1) { climbed = true; setTimeout(() => ui.toast('오른쪽 계단으로 2층에 올라갈 수 있어요!', 5500), 700); } else if (m && !greeted && !o.h.put.length) { greeted = true; setTimeout(() => ui.toast('꾸미기를 누르면 모은 점수로 소품을 살 수 있어요', 5000), 700); } };
let popAt = 0; const build = (h, fresh) => { popAt = fresh; const ok = net.setHome(h); popAt = 0; if (ok && fresh) me.avatar.emote('jump'); return ok; };
/* 이사: 서버가 허락하면 집이 새 자리에 나타납니다 */
const moveTo = id => { ui.close(); popAt = id; if (!net.move(id)) { popAt = 0; ui.toast(net.why, 5000); } };
const onMoved = () => { popAt = 0; near = undefined; me.avatar.emote('jump'); MV.sfx('buy'); setTimeout(() => MV.sfx('ok'), 260); ui.toast('이사했어요! 집 안의 소품도 그대로예요', 5000); };
const onHomes = m => { village.setHomes(m, popAt); if (me.zone.sea) sea.setHomes(m); ui.isleList?.(); fullHere(); if (me.zone.plot && mode === 'play') { const z = room(me.zone.id); if (!z && me.zone.floor >= 2 && net.homes.has(me.zone.plot)) go('h' + me.zone.plot); else if (!z) { go('v'); ui.toast('이 집은 다른 곳으로 이사했어요. 섬 지도에서 찾아보세요', 5000); } else { $('where').textContent = z.name; mineHere(); } } near = undefined; ui.money(); };

/* ---------- 말하기, 보상 ---------- */
let sayN = 0, sayT; const speak = (t, e) => { if (MV.hush?.()) return; t = MV.veil?.(t.slice(0, 40)) ?? t; me.tag.say(t); MV.heard?.(net.id, net.me.n, me.avatar.look, t); MV.voice?.(t, me.avatar.look); if (e) me.avatar.emote(e); net.send({ say: { id: `${Date.now().toString(36)}${sayN++}`, t: t.slice(0, 40), e } }); clearTimeout(sayT); sayT = setTimeout(() => { me.tag.say(''); net.send({ say: null }); }, 6000); };
/* ---------- 두 손에 들기 ----------
 * cup은 오른손, fr은 왼손입니다(왼손의 음료와 간식은 귤과 헷갈리지 않게 앞에 +). 손이 하나 비어 있으면 나머지 손에 들어서, 식혜를 들고 달걀을 사도 둘 다 들고 다닙니다. 음료는 되도록 오른손에 듭니다.
 * 왼손의 귤은 귤 상자에 그대로 있는 것을 보여 주는 것이라, 손이 모자라면 상자에 넣습니다.
 * 카페의 음료나 가게의 간식처럼 여러 번 받는 것은 같은 종류끼리 바뀌고, 점수를 내고 산 찜질방 간식(SPA)은 먹거나 치우기 전에는 사라지지 않습니다. */
const own = (o, k) => !!o && Object.hasOwn(o, k ?? ''), paid = k => own(MV.SPA, k), sort = k => (paid(k) ? k : MV.isDrink(k) ? 'drink' : 'food'), two = () => (me.fr?.[0] === '+' ? me.fr.slice(1) : null), holds = id => !!id && (me.cup === id || two() === id);
/* 테이블 위에 놓은 자리(client/cup.js): p는 오른손, q는 왼손에 들었던 것. null이면 다시 듭니다 */
const lay = (p, q) => { p ||= null; q ||= null; if ((me.cp || null) === p && (me.cq || null) === q) return; me.cp = p; me.cq = q; me.avatar.table = p; me.avatar.table2 = q; net.send({ cp: p, cq: q }); };
const right = id => { me.cup = id || null; me.avatar.hold(me.cup); net.send({ cup: me.cup }); lay(null, me.cq); }, left = k => { me.fr = k || null; me.avatar.carryFruit(me.fr); net.send({ fr: me.fr }); lay(me.cp, null); };
/* 새것 들기. 두 손에 산 것이 가득하면 들지 못하고 false */
const take = id => {
  const L = two(), snack = k => left('+' + k), put = k => { const c = !L && me.fr; snack(k); if (c) ui.toast(`${MV.CIT[c].n}${MV.josa(MV.CIT[c].n, '은', '는')} 귤 상자에 넣어 두었어요`, 4000); };
  if (me.cup === id) lay(null, me.cq); else if (L === id) lay(me.cp, null); else if (!me.cup) right(id); else if (!paid(id) && sort(me.cup) === sort(id)) right(id); else if (L && !paid(id) && sort(L) === sort(id)) snack(id);
  else if (!L) { if (MV.isDrink(id) && !MV.isDrink(me.cup)) { const c = me.cup, p = me.cp; put(c); right(id); lay(null, p); } else put(id); }
  else { const l = [[me.cup, right], [L, snack]].filter(([k]) => !paid(k)).sort(([a], [b]) => (MV.isDrink(b) === MV.isDrink(id)) - (MV.isDrink(a) === MV.isDrink(id)))[0]; if (!l) return false; l[1](id); } return true;
};
/* 먹거나 치우기. 오른손이 비면 왼손에 있던 것을 옮겨 듭니다 */
const drop = id => { if (me.cup === id) { const k = two(), q = me.cq; if (k) left(null); right(k); lay(k && q, null); } else if (two() === id) left(null); }, full = id => (holds(id) ? 'same' : paid(me.cup) && paid(two()) ? 'full' : '');
const carryFruit = left, treat = id => { if (id) return take(id); if (two()) left(null); right(null); };
/* 찜질방의 양머리 수건 쓰기, 벗기 */
const towel = on => { if (!!me.tw === !!on || !me.avatar) return; me.tw = !!on; me.avatar.towel(on); net.send({ tw: on ? 1 : 0 }); };
/* 천문대의 별빛 옷: i가 -1이면 벗습니다. stage: 영화관 무대처럼 저절로 서는 자리 */
const starWear = i => { if ((me.sw ?? -1) === i || !me.avatar) return; me.sw = i; me.avatar.star(i); net.send({ sw: i + 1 }); }, stage = s => { if (me.seat === s) return; if (me.seat) stand(); sit(s, 1); near = undefined; };
/* 머리 위로 떠오르는 점수 */
const plus = t => { const d = document.createElement('div'); d.className = 'plus'; d.textContent = t; V.set(me.x, 2.3 + me.zone.ground(me.x, me.z), me.z); if (wide()) V.y -= MV.bendDrop(V, cam); V.project(cam); d.style.left = `${(V.x + 1) / 2 * innerWidth}px`; d.style.top = `${(1 - V.y) / 2 * innerHeight}px`; $('tags').append(d); setTimeout(() => d.remove(), 1500); };
/* 하루 상한에 닿았을 때 한 번 알려 줍니다 */
let capDay = 0; const capped = () => { if (net.left?.() || !net.left || capDay === net.today()) return; capDay = net.today(); setTimeout(() => ui.toast(`오늘 모을 수 있는 ${MV.capText()}을 모두 모았어요! 문제는 계속 풀 수 있고, 점수는 내일 다시 올라가요`, 8000), 1200); };
/* 소품 앞에서 하는 몸짓(춤추기, 드럼 치기…). 춤은 앞을 보고, 나머지는 소품을 보고 합니다. 같은 방의 친구에게도 보입니다. */
const perform = (e, at) => { const front = e === 'dance' || e.startsWith('candy') || e.startsWith('eat-'); if (me.seat && front) stand(); me.goal = null; me.v = 0; if (!me.seat) me.ry = front ? yaw : Math.atan2(at.x - me.x, at.z - me.z); me.avatar.emote(e); net.send({ say: { id: `a${Date.now().toString(36)}${sayN++}`, t: '', e } }); };
const reward = m => { const got = net.earn(m.pt, m.id) ?? m.pt, n = m.name || m.n; capped(); if (!take(m.id) && n) ui.toast(`두 손이 가득 차서 ${n}${MV.josa(n, '은', '는')} 들지 못했어요`, 4000); me.avatar.emote('jump'); return got; };

/* ---------- 위치 보내기 ---------- */
let sent = '', sentT = 0; const load = () => ({ cup: me.cup || null, fr: me.fr || null, cp: me.cp || null, cq: me.cq || null }); const pos = () => ({ s: me.zone.id, x: +me.x.toFixed(2), z: +me.z.toFixed(2), r: +me.ry.toFixed(2), m: +me.v.toFixed(1), sit: me.seat ? me.seat.h : 0, bk: me.book, rd: me.book && ui.busy() === 'book' ? 1 : 0 });
const pushPos = force => { const p = pos(), s = JSON.stringify(p); if (!force && (s === sent || time - sentT < .085)) return; sent = s; sentT = time; net.send(p); };

/* ---------- 카메라 ---------- */
const look = new T.Vector3(), eye = new T.Vector3(), cl = new T.Vector3(); let snap = true;
/* 화면 돌리기. yaw: 지금 각도, yawT: 가려는 각도 (0이면 남쪽에서 봄).
 * 마을은 한 바퀴 다 돌고, 앞벽이 없는 실내는 조금만 돕니다. */
let turn = null, turnT = 0; /* turn: 비스듬히 걸린 것을 정면에서 볼 때의 각도(view의 ry) */ let yaw = 0, yawT = 0, cy = 0, cr = 1, ch = 1; const swing = () => wide() ? Infinity : inside(me.zone) ? .38 : .6;
let decoSide = 0; /* 꾸밀 때 보는 옆벽. 끄는 동안에는 화면을 돌리지 않습니다 */
const turnTo = a => { const m = swing(); yawT = MV.deco.on ? 0 : clamp(a, -m, m); $('b-front').hidden = Math.abs(Math.sin(yawT / 2)) < .03; };
const turnStep = d => { const s = wide() ? PI / 4 : swing() / 2; turnTo((Math.round(yawT / s) + d) * s); MV.sfx('pop'); };
$('b-left').onclick = () => { turnStep(-1); document.activeElement?.blur?.(); }; $('b-right').onclick = () => { const m = swing(); if (m < 9 && yawT > m - .01) { turnTo(-m); MV.sfx('pop'); } else turnStep(1); document.activeElement?.blur?.(); };
$('b-front').onclick = () => { turnTo(Math.round(yawT / (PI * 2)) * PI * 2); document.activeElement?.blur?.(); };
const resize = () => { const w = innerWidth, h = innerHeight; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }; addEventListener('resize', resize);
/* 방의 모든 귀퉁이가 화면 안(가장자리와 위아래 단추 자리는 빼고)에 들어오는 가장 가까운 거리. y: 바라보는 높이, el: 내려다보는 각, a: 옆으로 돌린 각, tn: 화각의 절반의 탄젠트 */
const roomFar = (W, D, bay, y, el, a, tn, w, h) => {
  const wx = tn * w / h * .95, wy = tn * Math.max(.6, 1 - 170 / h), S = Math.sin, C = Math.cos; let d = 0;
  for (const x of [-W / 2 - .3, W / 2 + bay + .3]) for (const [q, z] of [[0, D / 2 + .4], [0, -D / 2], [4.5, -D / 2 - .2], [4.5, D / 2 + .15]]) { const X = x - bay / 2, Y = q - y, across = X * C(a) - z * S(a), out = X * S(a) + z * C(a), up = Y * C(el) - out * S(el), near = Y * S(el) + out * C(el); d = Math.max(d, near + Math.abs(across) / wx, near + Math.abs(up) / wy); }
  return d;
};
let lain = 0; const camera = dt => {
  { const to = me.seat?.sky && me.zone === village && !MV.deco.on ? 1 : 0, q = MV.lie || 0; MV.lie = clamp(q + Math.sign(to - q) * Math.min(dt / 1.2, Math.abs(to - q)), 0, 1); if (to !== q || lain !== to) document.body.classList.toggle('lying', !!(lain = to)); /* 누워 있는 동안 둘레의 단추를 숨깁니다 */ }
  decoMove(dt); turn = null; if (MV.photo?.on) { if (cam.view) cam.clearViewOffset(); MV.photo.aim(cam, me, dt); MV.over = 0; snap = true; return; }
  const tall = clamp((1.25 - cam.aspect) / .75, 0, 1), w = innerWidth, h = innerHeight; let fov;
  /* 옷을 입어 보거나 머리를 고르는 동안(client/wear-ui.js): 고르는 판을 피해 캐릭터나 거울을 가까이 봅니다 */
  const fit = mode === 'play' && MV.fitCam?.(w, h, tall); if (fit) { cam.setViewOffset(w, h, fit.ox, fit.oy, w, h); fov = fit.fov; look.set(...fit.look); eye.set(...fit.eye); }
  else if (mode === 'title') {
    const side = w > 640 && w > h, pw = side ? Math.min(404, w * .46) : 0, ph = side ? 0 : h * .55; cam.setViewOffset(w, h, pw / 2, ph / 2, w, h);
    fov = side ? 44 : 50; const s = Math.sin(time * .16) * .35; eye.set(-.9 + s, 1.9, side ? 18.4 : 21.6); look.set(side ? .1 : -.1, side ? 2.6 : 1.55, 6);
  } else {
    if (cam.view && !MV.deco.on) cam.clearViewOffset(); fov = lerp(30, 44, tall);
    if (me.zone === village) {
      const z = Math.min(zoom, FAR) * lerp(1, 1.1, tall); const q = me.seat?.eye && me.avatar.ridden ? me.avatar.root.position : null, up = q ? q.y * .9 : 0; look.set((q ? q.x : me.x) - Math.sin(yaw) * .8, 1.3 + up, (q ? q.z : me.z) - Math.cos(yaw) * .8); eye.set(look.x, look.y + (9.6 - up * .55) * z, look.z + (16.2 + up * .5) * z);
      /* FAR보다 더 줄이면: 점점 높이 올라가 섬 한가운데를 내려다봅니다. t가 1이면 섬 전체가 화면에 들어옵니다. */
      if (zoom > FAR) { const t = Math.log(zoom / FAR) / Math.log(SKY / FAR), e = t * t * (3 - 2 * t), tn = Math.tan(fov * PI / 360), D = village.design, all = Math.max(D.span * .94 / (tn * cam.aspect), D.span * 1.02 / tn), d0 = Math.hypot(9.6, 16.2) * z, d = d0 * Math.pow(all / d0, t), el = lerp(Math.atan2(9.6, 16.2), 1.44, e); look.set(lerp(look.x, 0, e), lerp(1.3, 0, e), lerp(look.z, D.zc, e)); eye.set(look.x, look.y + d * Math.sin(el), look.z + d * Math.cos(el)); }
      /* 불꽃놀이 때 하늘 올려다보기: 뒤로 물러나 낮은 곳에서 위를 봅니다 */
      if (MV.gaze > 0) { const e = MV.gaze * MV.gaze * (3 - 2 * MV.gaze), d = eye.z - look.z, up = eye.y - look.y; look.set(lerp(look.x, me.x - Math.sin(yaw) * 5, e), lerp(look.y, 7.4, e), lerp(look.z, me.z - Math.cos(yaw) * 5, e)); eye.set(look.x, look.y + lerp(up, -5.7, e), look.z + lerp(d, 14.5, e)); fov = lerp(fov, lerp(46, 56, tall) * (1 + .36 * clamp((zoom - 1) / (SKY - 1), 0, 1)), e); }
      /* 데크의 매트에 누워 하늘 보기: 발치의 낮은 곳에서 더 높이 올려다봅니다. 누운 내 모습은 화면 아래에 보입니다 */
      if (MV.lie > 0) { const e = MV.lie * MV.lie * (3 - 2 * MV.lie), d = eye.z - look.z, up = eye.y - look.y; look.set(lerp(look.x, me.x - Math.sin(yaw) * 5.6, e), lerp(look.y, 1.3 + lerp(3.3, 3.7, tall), e), lerp(look.z, me.z - Math.cos(yaw) * 5.6, e)); eye.set(look.x, look.y + lerp(up, -lerp(3.3, 3.7, tall), e), look.z + lerp(d, 11.4, e)); fov = lerp(fov, lerp(66, 84, tall), e); }   // 줄여서 보던 사람에게는 하늘도 더 넓게
    }
    else if (me.zone.sea) {
      /* 저절로 가는 동안에는 가운데쯤에서 높이 올라가 둘레의 섬이 보입니다 */
      const T = me.trip, u = T ? clamp(T.gone / T.len, 0, 1) : 0, z = Math.min(zoom, FAR) * lerp(1, 1.12, tall) * (1 + (T ? .85 * Math.sin(u * PI) : 0)) * (MV.fishNear || 1), D = sea.design; fov = lerp(34, 46, tall); look.set(me.x - Math.sin(yaw) * .8, .4, me.z - Math.cos(yaw) * .8); eye.set(look.x, .4 + 7.4 * z, look.z + 10.6 * z);
      if (zoom > FAR) { const t = Math.log(zoom / FAR) / Math.log(SKY / FAR), e = t * t * (3 - 2 * t), tn = Math.tan(fov * PI / 360), all = Math.max(D.span * .96 / (tn * cam.aspect), D.span * 1.06 / tn), d0 = Math.hypot(7.4, 10.6) * z, d = d0 * Math.pow(all / d0, t), el = lerp(Math.atan2(7.4, 10.6), 1.4, e); look.set(lerp(look.x, D.xc, e), lerp(.4, 0, e), lerp(look.z, D.zc, e)); eye.set(look.x, look.y + d * Math.sin(el), look.z + d * Math.cos(el)); }
    }
    else if (inside(me.zone)) {
      const [W, D] = me.zone.size; fov = lerp(34, 46, tall);
      if (MV.deco.on) { const side = w > 640 && w > h, pw = side ? 372 : 0, ph = side ? 0 : h * .46, tn = Math.tan(fov * PI / 360), b = me.zone.bay, s = ptr.size ? decoSide : decoSide = { 1: 1, 3: -1 }[MV.deco.face] || 0, L = Math.max(((W + b) / 2 + .8) * h / ((w - pw) * tn), (D * .34 + 2.2) * h / ((h - ph) * tn)); cam.setViewOffset(w, h, pw / 2, ph / 2, w, h); look.set(b / 2 - s * (W + b) * .2, s ? 1.5 : 1, -.2); base0.copy(look); look.add(pan); const L1 = L * dz; eye.set(look.x, look.y + L1 * (s ? .5 : .62), look.z + L1 * (s ? .8 : .79) + (.2) * dz); yawT = s * .68; }
      else { const q = me.seat?.eye && me.avatar.ridden ? me.avatar.root.position : me, z = Math.min(zoom, FAR) * lerp(1, 1.08, tall) * (me.zone.hall ? 1.08 : me.zone.field ? lerp(1.3, 1.5, tall) : 1), gy = q === me ? me.zone.ground(me.x, me.z) * .55 : Math.max(0, q.y) * .62, b = me.zone.bay, x = clamp(q.x, -W / 2 + 2.6, W / 2 - 2.6 + b * 1.6); look.set(x > W / 2 - 2.6 ? lerp((W / 2 - 2.6) * lerp(.7, 1, tall), x, (x - W / 2 + 2.6) / (b * 1.6)) : x * lerp(.7, 1, tall), 1.35 + gy, q.z * .35 - .5); if (me.zone.roam) { /* 방이 여럿인 넓은 곳(박물관)은 캐릭터를 따라갑니다 */ look.x = clamp(q.x, -W / 2 + 3 + 3.4 * (1 - tall), W / 2 - 3 - 3.4 * (1 - tall)); look.z = clamp(q.z, -D / 2 + 3.4, D / 2 - 3.6) - 1.5; } if (me.zone.field) { look.x = clamp(q.x, -W / 2 + 6 * (1 - tall) + 2.5, W / 2 - 6 * (1 - tall) - 2.5); look.z = clamp(q.z, -D / 2 + 3, D / 2 - 2) - 1.2; look.y = 1.1; } eye.set(look.x, 1.35 + gy + 6.2 * z, look.z + 12 * z);
        /* 노래할 때: 화면의 노랫말이 다 보이게 앞에서 봅니다 */
        const v = zoom <= FAR && (me.seat?.view || me.zone.view); if (v) { const tn = Math.tan(fov * PI / 360), d = Math.max(v.w / 2 / (tn * w / h), v.h / 2 / tn) * Math.max(.85, zoom); const up = v.up || .24; look.set(v.x, v.y - tall * d * (v.low ?? .07), v.z); eye.set(v.x, look.y + d * up, v.z + d * Math.sqrt(1 - up * up)); turn = v.ry ?? null; }
        /* 더 줄이면 방 한가운데를 보면서 물러납니다. t가 1이면 바닥과 벽이 모두 화면에 들어옵니다 */
        if (zoom > FAR) { const t = Math.log(zoom / FAR) / Math.log(ROOM / FAR), e = t * t * (3 - 2 * t), el = lerp(Math.atan2(6.2, 12), lerp(.72, .92, tall), e), tn = Math.tan(fov * PI / 360), d0 = Math.hypot(6.2, 12) * z; look.set(lerp(look.x, b / 2, e), lerp(look.y, 1.1, e), lerp(look.z, 0, e)); const d = lerp(d0, roomFar(W, D, b, 1.1, el, yaw, tn, w, h), e), up = w <= 640 && h > w ? 138 * 2 / h * tn * d * e : 0; /* 좁은 화면에서는 아래쪽 단추를 피해 방을 위로 올립니다 */ look.y -= Math.cos(el) * up; look.x += Math.sin(yaw) * Math.sin(el) * up; look.z += Math.cos(yaw) * Math.sin(el) * up; eye.set(look.x, look.y + d * Math.sin(el), look.z + d * Math.cos(el)); } }
    }
    else { const q = clamp((1.6 - me.z) / 3.6, 0, 1) * clamp((7.5 - me.x) / 1.5, 0, 1), fx = clamp(me.x, lerp(-8.6, -12.6, tall), lerp(11.8, 15.4, tall)), fz = Math.min(me.z, 4.2), z = zoom * lerp(1, 1.08, tall); fov = lerp(36, 46, tall); look.set(fx, lerp(3, 1.9, tall) + q * .3, fz - q * 1.2); eye.set(fx, 1.5 + (7.4 - q * 1.6) * z, fz + 14.2 * z); }
  }
  turnT = turn === null ? turnT - dt : .8;
  const k = snap ? 1 : 1 - Math.exp(-dt * 7), ex = eye.x - look.x, ez = eye.z - look.z; if (MV.deco.on && yawT && !me.zone.plot) turnTo(0); yaw = snap ? yawT : lerp(yaw, yawT, 1 - Math.exp(-dt * 9));
  cl.lerp(look, k); cy = mode === 'title' || fit ? (snap ? Math.atan2(ex, ez) : angLerp(cy, Math.atan2(ex, ez), k)) : snap ? turn ?? yaw : angLerp(cy, turn ?? yaw, 1 - Math.exp(-dt * (turnT > 0 ? 6 : 24))); cr = lerp(cr, Math.hypot(ex, ez), k); ch = lerp(ch, eye.y - look.y, k); snap = false;
  cam.position.set(cl.x + Math.sin(cy) * cr, cl.y + ch, cl.z + Math.cos(cy) * cr); cam.lookAt(cl); if (Math.abs(cam.fov - fov) > .01) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
  MV.over = mode === 'play' && me.zone === village ? clamp((ch - 34) / 90, 0, 1) : 0; { const b = $('b-sky'), plot = inside(me.zone); b.hidden = !(wide() || plot) || MV.deco.on; document.body.classList.toggle('roomy', plot && whole() && !MV.deco.on); document.body.classList.toggle('sky', mode === 'play' && me.zone === village && whole() && !MV.deco.on); const far = whole() ? '1' : '0', l = whole() ? '가까이 보기' : me.zone.field ? '밭 전체 보기' : plot ? '방 전체 보기' : '섬 전체 보기'; if (b.dataset.far !== far) b.dataset.far = far; if (b.getAttribute('aria-label') !== l) b.setAttribute('aria-label', l); }
};
$('b-sky').onclick = () => { setZoom(whole() ? 1 : most()); if (whole()) turnTo(Math.round(yawT / (PI * 2)) * PI * 2); MV.sfx('pop'); document.activeElement?.blur?.(); };
/* 하늘에서 볼 때 집과 장소에 붙는 이름. 빈 공터는 ＋만 보이고, 서로 겹치는 이름은 조금씩 비켜 섭니다(0.3초마다 다시 정하고 부드럽게 옮김) */
const marks = [...Array(MV.PER + MV.ADDED).keys(), 'cafe', 'dock', 'big', 'stall', 'gym', 'rest', 'hall', 'cl', 'hr', 'farm', 'work'].map(k => { const d = document.createElement('div'); d.style.display = 'none'; $('tags').prepend(d); return { k, d, on: false }; });
let marksOn = false, apart = 0; const asideAll = dt => {
  if ((apart -= dt) <= 0) { apart = .3; const box = m => { if (m.wt !== m.d.textContent + m.d.className) { m.wt = m.d.textContent + m.d.className; m.w = m.d.offsetWidth; m.h = m.d.offsetHeight; } return { m, x: m.px - m.w / 2, y: m.py - m.h, w: m.w, h: m.h, dx: m.tx || 0, dy: m.ty || 0, up: m.k === 'cafe', cost: /^(cl|hr)$/.test(m.k) || +m.k >= 0 ? 5 : 2.2 }; }, on = marks.filter(m => m.on), lots = on.filter(m => m.lot).map(m => ({ ...box(m), dx: 0, dy: 0, soft: .5 })), names = on.filter(m => !m.lot).map(box), q = [...document.querySelectorAll('#tags .tag')].filter(d => d.style.display !== 'none').slice(0, 24); q.forEach(d => { const r = d.querySelector('b').getBoundingClientRect(); lots.push({ x: r.left, y: r.top, w: r.width, h: r.height, soft: 3 }); });   // 사람과 수달의 이름표
    MV.spread(names, lots, { left: 0, top: 0, right: innerWidth, bottom: innerHeight }, 2); names.forEach(a => { a.m.tx = a.dx; a.m.ty = a.dy; }); }
  const k = 1 - Math.exp(-dt * 9); marks.forEach(m => { m.ox = m.lot ? 0 : lerp(m.ox || 0, m.tx || 0, k); m.oy = m.lot ? 0 : lerp(m.oy || 0, m.ty || 0, k); });
};
const drawMarks = dt => {
  const on = MV.over > .3; if (!on && !marksOn) return; marksOn = on; const D = village.design, big = village.mark, rest = village.rest;
  marks.forEach(m => {
    const st = m.k === 'stall' && MV.stallAt; if (!on || (m.k === 'big' && !big) || (m.k === 'rest' && !rest) || (m.k === 'hall' && !village.site) || (m.k === 'stall' && !st)) { place(m, 0, 0, 0, false); return; } let t, c = 'mark place', x = 0, z = 0;
    m.lot = false; if (m.k === 'farm') { const q = (MV.MORE[D.id - 1] || []).find(q => q.farm); if (!q) { place(m, 0, 0, 0, false); return; } t = q.n; c += ' one farm'; x = q.at[0]; z = q.at[1] + 15.4; } else if (m.k === 'work') { const q = (MV.MORE[D.id - 1] || []).find(q => q.work); if (!q) { place(m, 0, 0, 0, false); return; } t = MV.workTag(q, village.town); c += ' work' + (MV.workNow(village.town).s === 2 ? (MV.isNewWork?.(D.id) ? ' justnow' : '') : ' yet'); x = q.at[0]; z = q.at[1] + 6; } else if (m.k === 'cl' || m.k === 'hr') { const q = (MV.MORE[D.id - 1] || []).find(q => q.wear === m.k); if (!q) { place(m, 0, 0, 0, false); return; } t = q.n; c += ` one ${m.k === 'cl' ? 'cloth' : 'hair'}`; x = q.at[0]; z = q.at[1] + 3.2; } else if (m.k === 'cafe') { t = '수학 카페'; z = 4.6; } else if (m.k === 'dock') { t = '배 타는 곳'; z = 49 + D.dz; } else if (m.k === 'big') { t = big.n; x = big.x; z = big.z + 4.6; } else if (m.k === 'rest') { t = rest.n; c += ' one'; x = rest.x + 3; z = rest.z - 1.9; } else if (m.k === 'hall') { t = village.site.s; x = village.site.x; z = village.site.z + 5; } else if (st) { t = st.shop; x = st.x; z = st.z + (rest ? 5 : 2.6); } else if (m.k === 'gym') { t = village.gym.name; x = D.gym[0]; z = D.gym[1] + 4.6; }
    else if (!D.PLOTS[m.k]) { place(m, 0, 0, 0, false); return; } else { const p = D.PLOTS[m.k], id = MV.lotId(village.town, p.id), o = net.homes.get(id); t = o ? o.n : '＋'; m.lot = !o; c = `mark ${o ? o.me ? 'mine' : 'home' : 'lot'}`; x = p.x; z = p.z + (o ? p.up ? -4.4 : 3.4 + MV.over * 2.4 : 1.9); }
    if (m.d.textContent !== t) m.d.textContent = t; if (m.d.className !== c) m.d.className = c; place(m, x, 0, z, true);
  }); if (on) asideAll(dt);
};

/* 바다에서 섬 위에 붙는 이름 */
const flags = []; let flagsOn = false; const drawFlags = () => {
  const on = !!me.zone.sea; if (!on && !flagsOn) return; flagsOn = on; if (!on) { flags.forEach(f => place(f, 0, 0, 0, false)); return; }
  sea.isles.forEach((I, n) => { const f = flags[n - 1] ||= (() => { const d = document.createElement('div'); d.style.display = 'none'; $('tags').prepend(d); return { d, on: false }; })(), t = MV.isle(n).n, mine = net.me.home?.plot && MV.isleOf(net.me.home.plot) === n, c = `mark place${me.trip?.n === n ? ' to' : ''}`; const hot = n === MV.todayIsle?.(), k = [mine && '내 집', hot && '오늘의 섬'].filter(Boolean).join(', '); if (f.t !== t + k) { f.t = t + k; f.d.textContent = k ? `${t} (${k})` : t; f.d.toggleAttribute('data-today', hot); } if (f.d.className !== c) f.d.className = c; place(f, I.x, zoom > 2 ? .4 : 2.3, I.z - (zoom > 2 ? I.r + .6 : 0), true); }); flags.forEach((f, i) => { if (!sea.isles.has(i + 1)) place(f, 0, 0, 0, false); });
};

/* 달리는 법을 모르는 사람에게: 한참 걸으면 한 번 알려 줍니다(기기마다 두 번까지, 달려 봤으면 그만) */
let walked = 0, taught = 0; try { taught = +localStorage.getItem('mv-dash') || 0; } catch {} const dashHint = (dt, ran) => { if (taught > 1) return; if (ran) taught = 2; else if ((walked += dt) > 5 && !$('toast').classList.contains('on')) { walked = -240; taught++; ui.toast(stick ? '더 멀리 끌면 우다다 달려요!' : 'Shift를 누른 채 걸으면 우다다 달려요!', 5000); } else return; try { localStorage.setItem('mv-dash', taught); } catch {} };

/* ---------- 한 걸음 ---------- */
let stepT = 0, clockT = 0, lightT = 99;
const step = dt => {
  time += dt; const Z = me.zone; lightT += dt; if (lightT > 20) { lightT = 0; village.light(hour()); cafe?.light(hour()); if (me.zone.plot) me.zone.light(hour()); sea?.light(hour()); }
  if (mode === 'play' && !moving) {
    let dx = 0, dz = 0, sp = 4.7; const RUN = Z === village ? 10.4 : 8.6, free = !ui.busy() && !MV.deco.hold;
    if (keep && !stick && !keys.size) keep = false;
    if (free && !near1()) { dx = keys.has('r') - keys.has('l'); dz = keys.has('d') - keys.has('u'); if (dx || dz) { me.goal = me.want = null; const l = Math.hypot(dx, dz); dx /= l; dz /= l; if (keys.has('run')) sp = RUN; } else if (stick) { dx = stick.x; dz = stick.z; sp = stick.run ? RUN : 6.4; me.want = null; } if ((dx || dz) && !Z.sea) dashHint(dt, sp === RUN); if (Z.sea) { sp = Math.min(sp, 5.4); if ((dx || dz) && me.trip) { me.trip = null; me.goal = null; near = undefined; ui.toast('이제 직접 몰아요. 섬 가까이에 가면 내릴 수 있어요', 4500); } } if (dx || dz) { const c = Math.cos(yaw), s = Math.sin(yaw), x = dx * c + dz * s; dz = -dx * s + dz * c; dx = x; footHint(dt); } }
    if (me.goal && free) { const g = me.goal, ex = g.x - me.x, ez = g.z - me.z, l = Math.hypot(ex, ez); g.t += dt; if (g.seat && l < 2.2) g.w = (g.w || 0) + dt; if (l < Math.max(g.seat ? (g.seat.reach || .95) + Math.max(0, (g.w || 0) - .5) : .14, me.v * dt * 1.1)) { if (g.seat) { const s = taken(g.seat) ? seatAt(g.seat.x, g.seat.z) : g.seat; if (s) sit(s); else me.goal = null; } else me.goal = g.next || null; } else { dx = ex / l; dz = ez / l; sp = me.trip ? me.trip.sp : Z.sea ? 5 : me.dash ? RUN : l > 6 ? 6.2 : 4.7; if (g.t > .5) { if (g.lx !== undefined && Math.hypot(me.x - g.lx, me.z - g.lz) < .25) { /* 막혔는데 앉을 자리가 바로 옆이면 앉고, 아니면 그만둡니다 */ let e = g; while (e.next) e = e.next; me.goal = null; if (e.seat && Math.hypot(e.x - me.x, e.z - me.z) < (inside(Z) ? 3.2 : 1.9) && !taken(e.seat)) { sit(e.seat); dx = dz = 0; } } g.lx = me.x; g.lz = me.z; g.t = 0; } } }
    const mag = Math.min(1, Math.hypot(dx, dz)); if (mag > .1 && me.seat) stand();
    if (!me.seat) {
      const v = mag > .1 ? sp * mag : 0; me.v = lerp(me.v, v, 1 - Math.exp(-dt * 14)); if (me.v < .03) me.v = 0;
      if (mag > .1) { me.ry = angLerp(me.ry, Math.atan2(dx, dz), 1 - Math.exp(-dt * (Z.sea ? 5 : 13))); me.dx = dx / mag; me.dz = dz / mag; }
      const hx = me.x, hz = me.z; if (me.v) { const n = Math.max(1, Math.ceil(me.v * dt / .2)); for (let i = 0; i < n; i++) { me.x += (me.dx || 0) * me.v * dt / n; me.z += (me.dz || 0) * me.v * dt / n; MV.collide(me, Z.sea ? .5 : R, Z.solids); Z.bound(me); } stepT += dt * me.v; if (stepT > 1.55 && !Z.sea) { stepT = 0; MV.sfx(me.v > MV.FAST ? 'dash' : 'step'); } if (me.trip) me.trip.gone += dt * me.v; }
      if (me.trip && (!me.goal || me.trip.gone > me.trip.len * 1.6)) { arrive(me.trip.n, me.trip.plot); return; }
      const D = Z.door(me); if (D && keep) { me.x = hx; me.z = hz; me.v = 0; } else if (D) go(D);
    } else me.v = 0;
    const n = ui.busy() ? null : findNear(); showMore(n, dt); if (n?.sit && more.length && n.label === '앉기' && n.nm) n.label = `${n.nm}에 앉기`; if (n?.label !== near?.label || near === undefined) { const b = $('act'); b.hidden = !n; b.classList.toggle('gift', !!n?.gift); b.classList.toggle('note', !!n?.note); if (n) b.lastChild.textContent = n.label; } near = n; pushPos();
  }
  if (me.avatar) { const a = me.avatar; a.root.visible = !MV.deco.hold;
    a.carry(me.book, ui.busy() === 'book'); a.root.position.set(me.x, Z.ground(me.x, me.z) + (me.seat ? me.seat.h : 0), me.z); a.root.rotation.y = me.ry; a.update(dt, Z.sea ? 0 : me.v, (!!me.seat && !me.seat.up) || !!Z.sea); }
  riders.clear(); if (me.seat?.mesh && !Z.seats.includes(me.seat)) { const s = rideAt(me.seat.x, me.seat.z, me.seat.h); if (s?.ride === me.seat.ride) { s.P = me.seat.P; me.seat = s; } else stand(); }   // 집주인이 꾸며서 기구가 새로 놓였거나 치워졌을 때
  const rideKey = s => Z === village && s.ride < 100 ? s.ride : s; if (me.seat?.ride && mode === 'play') riders.set(rideKey(me.seat), me.avatar);
  others.forEach(o => { const on = o.zid === Z.id && mode === 'play'; if (on) { if (o.avatar.root.parent !== Z.scene) Z.scene.add(o.avatar.root); const px = o.x, pz = o.z, k = 1 - Math.exp(-dt * 10); o.x = lerp(o.x, o.d.x, k); o.z = lerp(o.z, o.d.z, k); o.ry = angLerp(o.ry, o.d.r, k); const sp = dt ? Math.hypot(o.x - px, o.z - pz) / dt : 0; o.v = lerp(o.v, o.d.sit ? 0 : sp < .15 ? 0 : sp, .3); o.avatar.root.position.set(o.x, Z.ground(o.x, o.z) + o.d.sit, o.z); o.avatar.root.rotation.y = o.ry; const s = o.d.sit && (Z === village || inside(Z)) ? rideAt(o.d.x, o.d.z, o.d.sit) : null; if (s && !riders.has(rideKey(s))) riders.set(rideKey(s), o.avatar); o.avatar.update(dt, Z.sea ? 0 : o.v, (!!o.d.sit && !s?.up) || !!Z.sea); } else if (o.avatar.root.parent) o.avatar.root.removeFromParent(); });
  const beat = beatNow(), out = Z === village; /* 마을의 운동기구는 번호로, 야외 데크의 매트는 자리로 찾습니다 */ MV.fitRun(dt, beat, inside(Z) ? riders : new Map(out ? [...riders].filter(([k]) => typeof k === 'object') : [])); Z.play?.(dt, beat, riders); if (me.seat?.mesh && mode === 'play') { const f = MV.rideOf(me.seat.ride), n = Math.floor((time - me.rideT) / f.per); if (n !== me.reps) { me.reps = n; if (!f.hush) MV.sfx('step'); } }
  if (out) { village.ride(dt, beat, new Map([...riders].filter(([k]) => typeof k === 'number'))); if (me.seat?.ride && !me.seat.mesh && mode === 'play') { const n = Math.floor((time - me.rideT) / MV.rideOf(me.seat.ride).per); if (n !== me.reps) { me.reps = n; MV.sfx('step'); } } } else if (me.avatar?.ridden && !me.seat?.mesh) MV.runRides([], 0, 0, new Map());
  { const l = me.seat || Z.sea || mode !== 'play' ? [] : [{ x: me.x, y: Z.ground(me.x, me.z), z: me.z, ry: me.ry, v: me.v, big: me.avatar?.root.scale.x || 1, key: me }]; if (!Z.sea && mode === 'play') others.forEach(o => { if (o.zid === Z.id && !o.d.sit) l.push({ x: o.x, y: Z.ground(o.x, o.z), z: o.z, ry: o.ry, v: o.v, big: o.avatar.root.scale.x, key: o }); }); MV.dust(dt, Z.scene, l); }
  way.step(dt); camera(dt); Z.update(dt, me, cam, others); const big = (1 + MV.over * 1.7) * (Z.scale || 1), up = (x, z) => Z === village ? 0 : Z.ground(x, z); if (me.avatar) me.avatar.root.scale.setScalar(big); others.forEach(o => o.avatar.root.scale.setScalar(big));
  if (mode === 'play') {
    const top = a => MV.headTop(a.look); { const q = me.avatar.ridden && me.avatar.root.position; place(me.tag, q ? q.x : me.x, top(me.avatar) * big + (q ? q.y : (me.seat ? me.seat.h : 0) + up(me.x, me.z)), q ? q.z : me.z, !MV.deco.hold && !me.seat?.glass && !me.seat?.calm && !Z.hush && !me.avatar.quiet && !(MV.lie > .3)); } drawMarks(dt); drawFlags();
    others.forEach(o => { const q = o.avatar.ridden && o.zid === Z.id && o.avatar.root.position; place(o.tag, q ? q.x : o.x, top(o.avatar) * big + (q ? q.y : (o.d.sit || 0) + (o.zid === Z.id ? up(o.x, o.z) : 0)), q ? q.z : o.z, o.zid === Z.id && !Z.hush && !o.avatar.quiet && !(MV.lie > .3)); }); if (cafe) { place(bossTag, cafe.boss.root.position.x + 1.15, 2.05, cafe.boss.root.position.z, Z === cafe); hello(dt, Z === cafe); }
    clockT -= dt; if (clockT < 0) { clockT = 5; const d = new Date(), h = d.getHours(); $('clock').textContent = `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`; }
  }
  MV.steps.forEach(f => f(dt, Z, mode)); MV.mirrorPass?.(gl, Z.scene, cam, me); gl.render(Z.scene, cam); MV.drawn?.(gl, dt);
};
/* 카페에 들어오면 점장이 지금 모두 함께 짓는 시설을 알려 주고(bossSays), 가까이 다가가면 인사합니다. 멀어졌다가 다시 오면 또 인사합니다. */
let bye = 0, met = false, came = 0; const HI = ['오늘은 어떤 음료로 할까요?', '메뉴판을 천천히 보세요', '오늘도 개운하게 풀어 봐요', '기다리고 있었어요'];
const hello = (dt, on) => {
  const B = cafe.boss; if (bye > 0 && (bye -= dt) <= 0) bossTag.say(''); if (!on) { met = false; came = 0; return; } if (came < 1 && (came += dt) >= 1 && !met && MV.bossSays) { const t = MV.bossSays(); if (t && !ui.busy()) { bye = 9; bossTag.d.classList.add('low'); bossTag.say(t); B.emote('wave'); } } const d = Math.hypot(me.x - B.root.position.x, me.z - B.root.position.z);
  if (!met && d < 5.2) { met = true; bye = 4.5; bossTag.d.classList.remove('low'); bossTag.say(`어서 오세요, ${net.me.n || '친구'}님! ${HI[Math.floor(Math.random() * HI.length)]}`); B.emote('wave'); MV.sfx('door'); } else if (met && d > 8) met = false;
};
const bossTag = tag('부엉 점장', 'boss'); bossTag.d.style.display = 'none'; bossTag.on = false; me.tag = tag('', 'me');

/* 브라우저가 화면을 확대해 둔 채로 마을에 돌아오면(창 안의 글은 확대해서 볼 수 있음) 원래 크기로 되돌립니다. 확대된 채로는 위쪽 단추가 화면 밖으로 밀려납니다 */
{ const VV = window.visualViewport, meta = document.querySelector('meta[name=viewport]'); let t = 0; if (VV && meta) { const base = meta.content, fit = () => { clearTimeout(t); if (VV.scale < 1.01 || ui.busy() || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return; t = setTimeout(() => { if (VV.scale < 1.01 || ui.busy()) return; meta.content = base.replace('initial-scale=1', 'initial-scale=1.001') + ', minimum-scale=1, maximum-scale=1.001, user-scalable=no';   /* 값이 달라져야 브라우저가 배율을 다시 정합니다 */ setTimeout(() => { meta.content = base; }, 400); }, 350); }; VV.addEventListener('resize', fit); let q = 0; MV.steps.push(dt => { if ((q += dt) > 1.2) { q = 0; if (VV.scale > 1.01) fit(); } }); } }

/* ---------- 시작 ---------- */
const first = net.me.look || MV.randomLook(); me.avatar = new MV.Avatar(first); village.scene.add(me.avatar.root); $('nick').value = net.me.n;
ui.maker(first, l => { me.avatar.set(l); me.avatar.emote('jump'); });
const enter = at => {
  const typed = $('nick').value; net.profile(typed || net.me.n || '친구', ui.look, ui.picked); ui.picked = false; if (MV.veil && MV.veil(typed) !== typed) setTimeout(() => ui.toast('이름에 쓸 수 없는 말은 **로 가렸어요. ‘더 보기’의 ‘캐릭터 바꾸기’에서 바꿀 수 있어요', 6500), 1200); me.tag.b.textContent = net.me.n; mode = 'play'; document.body.classList.remove('title'); document.activeElement?.blur?.(); me.goal = null;
  /* 집이 있으면 집 앞에서 시작합니다. 옷을 갈아입고 돌아올 때는 있던 자리로 */
  const plot = !at && !me.back && net.me.home?.plot; if (plot) village.setTown(MV.isleOf(plot)); const door = plot && village.front(plot);
  let p = at || me.back || door || village.spawn; const z0 = p.zone && zoneOf(p.zone); if (p.zone && !z0) p = village.spawn; if (z0) { if (z0 === village) z0.setTown(MV.outside(p.zone)); else if (z0.hall) village.setTown(z0.hall); else if (z0.field) village.setTown(8); me.zone = z0; z0.scene.add(me.avatar.root); } mineHere(); $('where').textContent = me.zone.name; me.x = p.x; me.z = p.z; me.ry = p.ry; me.back = null; snap = !!at || !!door; near = undefined; if (door) setTimeout(() => { if (!ui.busy() && me.zone === village) ui.toast(`다시 와서 반가워요! ${MV.homeName(net.homes.get(plot))} 앞이에요`, 5000); }, 700); net.enter({ ...pos(), ...load() }); ui.setRank(net.rows); ui.people(net.peers); setTimeout(() => MV.townHello?.(), 600); setTimeout(() => MV.helpHello?.(), 700); setTimeout(() => MV.stampHello?.(), 1100); setTimeout(() => MV.giftHello?.(), 2600); setTimeout(() => MV.noteHello?.(), net.me.box?.length ? 9000 : 2700); setTimeout(() => MV.goodsNews(), 11000);
};
$('maker').onsubmit = e => { e.preventDefault(); const n = $('nick'); if (!n.value.trim()) { n.focus(); n.placeholder = '이름을 먼저 적어 주세요'; return; } MV.wakeAudio(); MV.sfx('door'); const again = !!me.back; enter(); if (!again && !net.me.home?.plot && !MV.newcomer?.()) setTimeout(() => { if (!way.known) ui.toast(touch ? '가고 싶은 곳을 톡 누르면 저절로 걸어가요!' : '가고 싶은 곳을 마우스로 누르면 저절로 걸어가요!', 6000); }, 500); };
$('b-look').onclick = () => { if (moving) return; ui.picked = false; MV.deco.close(); turnTo(0); me.back = { zone: me.zone.id, x: me.x, z: me.z, ry: me.ry }; if (me.seat) { me.back.x = me.seat.ox; me.back.z = me.seat.oz; me.seat = null; } me.zone = village; village.scene.add(me.avatar.root); me.x = 0; me.z = 12.9; me.ry = 0; me.v = 0; mode = 'title'; snap = true; $('act').hidden = true; $('enter').textContent = '마을로 돌아가기'; document.body.classList.add('title'); };

MV.game = { towel, starWear, stage, lay, take, drop, full, holds, get second() { return two(); }, decoSee, decoFit: () => { dz = 1; pan.set(0, 0, 0); }, get deco() { return { dz, pan, look: base0 }; }, tag, place, treat, carryFruit, plus, capped, stand: () => { if (me.seat) stand(); }, sit: s => { if (!me.seat && !taken(s)) sit(s); }, get cafe() { return cafe; }, get mode() { return mode; }, get rideT() { return me.seat?.ride ? time - me.rideT : 0; }, get camYaw() { return cy; }, boss: bossTag, redoPeers: () => onPeers(net.peers), get sea() { return sea; }, board, course, halt: () => { const t = me.trip; me.trip = null; me.goal = null; near = undefined; return t && { n: t.n, plot: t.plot }; }, hour: () => hour(), route, sail, sky, setZoom, zoom: () => zoom, turnTo, turnStep, yaw: () => yaw, reward, speak, perform, build, zoneOf, village, takeBook, book: () => me.book, zoneId: () => me.zone.id, step, me, paused: false, go, zones, others, enter, setHour: h => { fakeHour = h; lightT = 99; }, gl, cam };
const handlers = { onPeers, onHomes, onNews: () => ui.toast('게임이 새로워졌어요! 잠깐 새로고침할게요', 4000), onMoved, onBox: why => MV.giftOn?.box(why), onGift: (how, m) => MV.giftOn?.gift(how, m), onNote: (how, m) => MV.noteOn?.(how, m), onStamp: (how, p) => MV.stampOn?.(how, p), onPet: (how, m) => MV.petOn?.(how, m), onSell: (how, m) => MV.sellOn?.(how, m), onTown: t => MV.townOn?.(t), onFind: (how, m) => MV.findOn?.(how, m), onVisit: m => MV.tripOn?.(m), onSafe: (how, m) => MV.safeOn?.(how, m), onRefused: why => { popAt = 0; MV.deco.close(); ui.toast(why === 'lock' ? MV.moveLock?.() || '아직 이사할 수 없어요' : why === 'soon' ? '방금 이사했어요. 20초쯤 뒤에 다시 할 수 있어요' : why === 'plot' ? '아직 열리지 않은 자리예요. 섬 지도에서 다른 공터를 골라 주세요' : why === 'taken' ? '방금 다른 친구가 이 자리에 집을 지었어요. 다른 공터를 골라 주세요' : why === 'poor' ? '점수가 모자라요' : why === 'season' ? '지금은 팔지 않는 계절 상품이에요' : '집을 저장하지 못했어요. 다시 해 주세요', 6000); }, onLost: () => ui.toast('이 자리에 다른 집이 먼저 지어졌어요. 쓴 점수는 그대로예요. 다른 공터 표지판에서 옮겨 지어 주세요', 8000), onRank: rows => { ui.setRank(rows); cafe?.setRank(rows); }, onState: s => { if (s === 'twin') return; if (s === 'full') MV.townFull?.(); if (s === 'on') MV.townBack?.(); if (net.server && mode === 'play') ui.toast(s === 'on' ? '서버와 다시 연결됐어요' : s === 'full' ? '지금은 마을이 꽉 찼어요. 자리가 나면 연결할게요' : '연결이 끊겼어요. 다시 잇는 중이에요', 4000); if (s === 'solo' && mode === 'play') ui.toast('지금은 혼자 둘러보는 중이에요', 4000); }, onRejoin: () => net.enter({ ...pos(), ...load() }), onProfile: (m, had) => { const k = $('nick'), l = m.look, title = mode === 'title'; if (!title || !had || !k.value || k.value === had) k.value = m.n; if (title && ui.picked) { Object.assign(ui.look, { cl: l.cl, hr: l.hr, hc: l.hc }); me.avatar.set(ui.look); return; } ui.maker(l, l => { me.avatar.set(l); me.avatar.emote('jump'); }); me.avatar.set(l); me.tag.b.textContent = m.n; } };   // 다른 기기에서 바꾼 모습을 받았을 때
net.start(handlers);

resize(); let last = performance.now(), slow = 0, cnt = 0;
const loop = now => {
  requestAnimationFrame(loop); if (MV.game.paused || document.hidden) { last = now; return; } const raw = (now - last) / 1000; last = now; step(Math.min(raw, .06));
  /* 느린 기기에서는 해상도를 조금씩 낮춥니다 */
  if (raw < .4) { slow += raw; if (++cnt === 90) { if (slow / 90 > 1 / 34 && ratio > .8) { ratio = Math.max(.8, ratio * .8); gl.setPixelRatio(ratio); resize(); } slow = 0; cnt = 0; } }
};
const boot = d => {
  village.light(hour()); step(0); requestAnimationFrame(loop); $('enter').disabled = false; $('enter').textContent = '마을로 들어가기';
  if (d && d.v === 1 && d.in && net.me.n) { me.cup = d.cup; me.avatar.hold(d.cup); if (d.book && d.zone === 'c') takeBook(d.book); enter({ zone: d.zone, x: d.x, z: d.z, ry: d.ry }); if (d.quiz) ui.quiz(d.quiz.id, d.quiz.p, d.quiz.from); else if (d.read && me.book === d.read.id) ui.openBook(d.read.id, d.read.page); }
  setTimeout(() => { zones.c; }, 900);
};
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ v: 1, in: mode === 'play', zone: me.zone.id, x: me.seat ? me.seat.ox : me.x, z: me.seat ? me.seat.oz : me.z, ry: me.ry, cup: me.cup || null, book: me.book, read: ui.readState(), quiz: ui.quizState() }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
Promise.all([document.fonts.load('40px Jua', '황토방은가마℃−소금불얼음양머리수건달걀삶기족욕탕점식혜분수학마을카페공터네곱셈구구집지을자리메뉴판순위스터디룸나가는곳핫초코에스프레소아메리카노라떼푸치모콜드브루첫번째가비어있요문제를맞히면이름올라오늘도한걸음!0123456789크루아상소금빵단팥식시나몬롤카스텔라도넛바게트의점'), document.fonts.load('700 40px Gaegu', '초등중학고년123456,오늘의문제맞히면음료한잔!빵점크루아상소금단팥식시나몬롤카스텔라도넛바게트')]).then(MV.fontsReady).catch(() => {});
})();
