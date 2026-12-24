/* 사진 찍기: 자세와 액자를 고르고, 화면을 끌어 각도를 맞춘 뒤 찍습니다. 사진은 이 기기에만 남고 서버로 보내지 않습니다. */
(() => {
const MV = window.MV, T = window.THREE, { net, ui } = MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, PI = Math.PI;
if (!T || !MV.game) return; const { clamp, lerp } = MV, W = 1080, H = 1350, FOV = 33, G = MV.game, V = new T.Vector3();
const date = () => { const d = new Date(Date.now() + MV.clockGap + 324e5); return `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${String(d.getUTCDate()).padStart(2, '0')}`; }, font = (s, f = MV.TITLE) => `${s}px ${f}`;

/* ---------- 액자 ---------- r: 사진이 들어가는 자리 [x, y, 너비, 높이] */
const mark = (g, x, y, c, a = 'right', s = 44) => { g.font = font(s); g.textAlign = a; g.textBaseline = 'alphabetic'; g.fillStyle = c; g.fillText('수학 마을', x, y); }, line = (g, t, x, y, c, s, a = 'left', w = 620) => { g.font = font(s); g.textAlign = a; g.textBaseline = 'alphabetic'; g.fillStyle = c; g.fillText(t, x, y, w); };
const flake = (g, x, y, r) => { g.save(); g.translate(x, y); g.lineCap = 'round'; g.lineWidth = r * .16; for (let i = 0; i < 6; i++) { g.rotate(PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); g.moveTo(0, -r * .55); g.lineTo(r * .28, -r * .82); g.moveTo(0, -r * .55); g.lineTo(-r * .28, -r * .82); g.stroke(); } g.restore(); };
const bloom = (g, x, y, r, c, m) => { for (let i = 0; i < 5; i++) { const a = i * PI * .4 - PI / 2; g.fillStyle = c; g.beginPath(); g.ellipse(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .5, r * .38, a, 0, 7); g.fill(); } g.fillStyle = m; g.beginPath(); g.arc(x, y, r * .26, 0, 7); g.fill(); };
const leaf = (g, x, y, r, c, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * .8, -r * .1, 0, r); g.quadraticCurveTo(-r * .8, -r * .1, 0, -r); g.fill(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = r * .08; g.beginPath(); g.moveTo(0, -r * .7); g.lineTo(0, r * 1.25); g.stroke(); g.restore(); };
const SEA = { winter: ['#cfe6f3', '#ffffff', '#235a7a'], spring: ['#ffd9e4', '#fff6d8', '#a33a62'], summer: ['#bfe9f2', '#fff3c4', '#17627a'], autumn: ['#f8d8a8', '#fff3dc', '#8a3f16'] };
const FRAMES = [
  { n: '하얀 사진', r: [54, 54, 972, 1062], bg: g => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W, H); }, top: (g, w) => { line(g, w.where, 60, 1210, '#17414a', 58); line(g, w.date, 60, 1282, '#6d8086', 38); mark(g, 1020, 1282, '#e8604c', 'right', 46); } },
  { n: '칠판', r: [66, 66, 948, 1050], bg: g => { MV.chalkBg(g, W, H, 9); g.strokeStyle = '#a56b45'; g.lineWidth = 26; g.strokeRect(13, 13, W - 26, H - 26); }, top: (g, w) => { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.setLineDash([18, 12]); g.strokeRect(56, 56, 968, 1070); g.setLineDash([]); line(g, w.where, 74, 1216, '#fffaf0', 58, 'left', 560); g.font = `700 46px ${MV.CHALK}`; g.fillStyle = '#ffe08a'; g.textAlign = 'left'; g.fillText(w.date, 74, 1284); g.textAlign = 'right'; g.fillStyle = '#ffc3ae'; g.font = 'italic 700 62px Georgia, serif'; g.fillText('a² + b² = c²', 1006, 1218); mark(g, 1006, 1286, '#fffaf0', 'right', 44); } },
  { n: '계절', r: [70, 70, 940, 1060], bg: g => { const [a, b] = SEA[MV.season()], q = g.createLinearGradient(0, 0, W, H); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, W, H); }, top: (g, w) => {
    const se = MV.season(), c = SEA[se][2], P = [[70, 84, 62], [1012, 70, 50], [1030, 190, 30], [44, 1080, 40], [1000, 1130, 66], [930, 1156, 32], [150, 44, 28]]; P.forEach(([x, y, r], i) => { if (se === 'winter') { g.strokeStyle = '#ffffff'; g.shadowColor = 'rgba(35,90,122,.45)'; g.shadowBlur = 12; flake(g, x, y, r); g.shadowBlur = 0; } else if (se === 'spring') bloom(g, x, y, r, i % 2 ? '#ff9dbb' : '#ffb7cb', '#ffd34f'); else if (se === 'autumn') leaf(g, x, y, r, ['#e2552a', '#f0a23c', '#c23b22'][i % 3], i * 1.3); else { g.fillStyle = i % 2 ? '#ffffff' : '#ffd34f'; g.beginPath(); for (let j = 0; j < 10; j++) { const a = j * PI / 5 - PI / 2 + i, q = j % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } });
    line(g, w.where, 76, 1224, c, 58); line(g, w.date, 76, 1292, c, 38); mark(g, 1004, 1292, c, 'right', 46); } },
  { n: '사진만', r: [0, 0, W, H], bg: () => {}, top: g => { g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 10; mark(g, W - 40, H - 44, 'rgba(255,255,255,.95)', 'right', 42); g.shadowBlur = 0; } },
];
const POSES = [['그대로', null], ['인사', 'wave'], ['점프', 'jump'], ['만세', 'heart'], ['생각', 'think']];

/* ---------- 찍는 화면 ---------- */
const S = { on: false, yaw: 0, pitch: .16, dist: 6, frame: 0, pose: 0, face: true, names: true, timer: false, up: 0 }; let count = 0, url = '', blob = null, name = '';
const box = () => { const [, , w, h] = FRAMES[S.frame].r, a = w / h, top = 62, room = innerHeight - top - $('ph-bar').offsetHeight - 14, W0 = innerWidth - 24, vh = Math.max(120, Math.min(room, W0 / a)); return { w: vh * a, h: vh, x: (innerWidth - vh * a) / 2, y: top + (room - vh) / 2 }; };
const target = me => { const Z = me.zone, s = Z.scale || 1; V.set(me.x, (Z.ground(me.x, me.z) + (me.seat ? me.seat.h : 0)) + 1.02 * s + S.up, me.z); return s; };
S.aim = (cam, me, dt) => {
  const Z = me.zone, inside = !MV.outside(Z.id) && !Z.sea, s = target(me); if (inside) S.yaw = clamp(S.yaw, -1.05, 1.05); const d = S.dist * s, c = Math.cos(S.pitch); let x = V.x + Math.sin(S.yaw) * d * c, z = V.z + Math.cos(S.yaw) * d * c; if (Z.id === 'c') x = clamp(x, -13.4, 16.4); else if (inside) { const w = Z.size[0] / 2; x = clamp(x, -w + .4, w + Z.bay - .4); }
  cam.position.set(x, Math.max(.45 * s, V.y + Math.sin(S.pitch) * d), z); cam.lookAt(V); const b = box(), w = innerWidth, h = innerHeight; cam.aspect = w / h; cam.fov = Math.atan(Math.tan(FOV * PI / 360) * h / b.h) * 360 / PI; cam.setViewOffset(w, h, w / 2 - b.x - b.w / 2, h / 2 - b.y - b.h / 2, w, h); cam.updateMatrixWorld();
  if (S.face && !me.seat) me.ry = Math.atan2(cam.position.x - me.x, cam.position.z - me.z); const f = $('ph-view').style; f.left = `${b.x}px`; f.top = `${b.y}px`; f.width = `${b.w}px`; f.height = `${b.h}px`;
};
MV.photo = S;
const chips = (box, l, at, fn) => { box.textContent = ''; l.forEach((t, i) => { const b = el('button', '', t); b.type = 'button'; b.setAttribute('aria-pressed', i === at); b.onclick = () => { fn(i); MV.sfx('pop'); draw(); }; box.append(b); }); };
const draw = () => {
  chips($('ph-pose'), POSES.map(p => p[0]), S.pose, i => { S.pose = i; pose(); }); chips($('ph-frame'), FRAMES.map(f => f.n), S.frame, i => { S.frame = i; }); [['ph-names', S.names], ['ph-time', S.timer], ['ph-face', S.face]].forEach(([k, v]) => $(k).setAttribute('aria-pressed', v)); $('ph-face').hidden = !!G.me.seat;
};
const pose = () => { const e = POSES[S.pose][1]; G.me.avatar.emote(e, true); if (e) net.send({ say: { id: `p${Date.now().toString(36)}`, t: '', e } }); };
const start = () => {
  if (S.on || ui.busy() || MV.deco.on || MV.pots?.busy()) return; const me = G.me; S.on = true; me.goal = null; me.v = 0; me.trip = null; S.yaw = G.camYaw; if (me.seat) S.yaw = me.ry + .45; S.pitch = .16; S.dist = me.zone.id === 'c' || me.zone.plot ? 5.6 : 6.4; if ([...G.others.values()].some(o => o.zid === me.zone.id && Math.hypot(o.x - me.x, o.z - me.z) < 3.2)) S.dist += 2.2; S.up = 0; S.pose = 0; S.face = true; count = 0; document.body.classList.add('shooting'); $('photo').hidden = false; $('ph-n').textContent = ''; draw(); MV.sfx('pop'); $('ph-go').focus({ preventScroll: true });
};
const stop = () => { if (!S.on) return; S.on = false; count = 0; G.me.avatar.emote(null); document.body.classList.remove('shooting'); $('photo').hidden = true; dispatchEvent(new Event('resize')); };
$('b-photo').onclick = () => { start(); if (!S.on) document.activeElement?.blur?.(); }; $('ph-x').onclick = stop;
$('ph-names').onclick = () => { S.names = !S.names; draw(); }; $('ph-time').onclick = () => { S.timer = !S.timer; draw(); }; $('ph-face').onclick = () => { S.face = !S.face; draw(); };

/* 끌면 둘레를 돌고, 두 손가락이나 휠로 가까이 멀리 */
const pad = $('ph-pad'), P = new Map(); let pin = 0, midY = 0; const zoom = k => { S.dist = clamp(S.dist * k, 2.6, 17); };
pad.addEventListener('pointerdown', e => { e.preventDefault(); MV.wakeAudio(); try { pad.setPointerCapture(e.pointerId); } catch {} P.set(e.pointerId, [e.clientX, e.clientY]); pin = 0; });
pad.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (P.size > 1) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = (a[1] + b[1]) / 2; if (pin) { zoom(pin / d); S.up = clamp(S.up + (m - midY) * S.dist * .0012, -.7, 1.6); } pin = d; midY = m; return; } S.yaw -= dx * .0075; S.pitch = clamp(S.pitch + dy * .005, -.12, 1.15); });
['pointerup', 'pointercancel'].forEach(t => pad.addEventListener(t, e => { P.delete(e.pointerId); pin = 0; })); pad.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * .0011)); }, { passive: false });
addEventListener('keydown', e => { if (!S.on) return; if (e.key === 'Escape') { e.preventDefault(); if (count) { count = 0; $('ph-n').textContent = ''; } else stop(); return; } const k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[e.key]; if (k) { e.preventDefault(); S.yaw += k[0]; S.pitch = clamp(S.pitch + k[1], -.12, 1.15); } if (e.key === '+' || e.key === '=') zoom(.9); if (e.key === '-') zoom(1.1); if (e.code === 'Space' && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); press(); } });

/* ---------- 찍기 ---------- */
const press = () => { if (!S.on || count) return; if (!S.timer) { shoot(); return; } count = 3; const run = () => { if (!S.on || !count) { $('ph-n').textContent = ''; return; } $('ph-n').textContent = count; MV.sfx('pop'); setTimeout(() => { if (!count) return; if (--count) run(); else { $('ph-n').textContent = ''; shoot(); } }, 1000); }; run(); };
$('ph-go').onclick = press;
const where = () => { const Z = G.me.zone; return Z.id === 'c' ? '수학 카페' : Z.sea ? '바다 위' : Z.name; };
const label = (g, cam, x, y, z, t, me, r, wide) => { V.set(x, y, z); if (wide) V.y -= MV.bendDrop(V, cam); V.project(cam); if (V.z > 1 || Math.abs(V.x) > .98 || Math.abs(V.y) > .98) return; const px = r[0] + (V.x + 1) / 2 * r[2], py = r[1] + (1 - V.y) / 2 * r[3]; g.font = font(30); const w = g.measureText(t).width + 34; g.fillStyle = me ? 'rgba(35,128,123,.94)' : 'rgba(23,65,74,.86)'; g.beginPath(); g.roundRect(px - w / 2, py - 48, w, 46, 23); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, px, py - 24); };
const shoot = () => {
  const { gl, cam, me, others } = G, F = FRAMES[S.frame], r = F.r, Z = me.zone, cv = document.createElement('canvas'), g = cv.getContext('2d'), wide = !!MV.outside(Z.id) || !!Z.sea; cv.width = W; cv.height = H; F.bg(g);
  const size = gl.getSize(new T.Vector2()), pr = gl.getPixelRatio(); S.aim(cam, me, 0); cam.clearViewOffset(); cam.aspect = r[2] / r[3]; cam.fov = FOV; cam.updateProjectionMatrix(); gl.setPixelRatio(1); gl.setSize(r[2], r[3], false); gl.render(Z.scene, cam); g.drawImage(gl.domElement, r[0], r[1], r[2], r[3]);
  if (S.names) { g.save(); g.beginPath(); g.rect(...r); g.clip(); const s = Z.scale || 1, top = a => ((a.look.sp === 2 ? 2.35 : a.look.acc === 3 ? 2.1 : 1.98) + (a.emo === 'jump' ? .34 : 0)) * s, tag = (a, x, z, h, t, mine) => { const q = a.ridden && a.root.position; label(g, cam, q ? q.x : x, top(a) + (q ? q.y : Z.ground(x, z) + h), q ? q.z : z, t, mine, r, wide); }; others.forEach(o => { if (o.zid === Z.id) tag(o.avatar, o.x, o.z, o.d.sit || 0, o.d.n, false); }); tag(me.avatar, me.x, me.z, me.seat ? me.seat.h : 0, net.me.n || '나', true); g.restore(); }
  const at = where(), n = net.me.n || '친구'; F.top(g, { where: at === '수학 마을' ? `${n}의 하루` : `${n}, ${at}에서`, date: date() }); gl.setPixelRatio(pr); gl.setSize(size.x, size.y, false); S.aim(cam, me, 0); gl.render(Z.scene, cam);
  const f = $('ph-flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); MV.sfx('page'); setTimeout(() => MV.sfx('pop'), 90); url = cv.toDataURL('image/jpeg', .92); const [h, b64] = url.split(','), bin = atob(b64), a = new Uint8Array(bin.length); for (let i = 0; i < a.length; i++) a[i] = bin.charCodeAt(i); blob = new Blob([a], { type: 'image/jpeg' }); const d = new Date(); name = `수학마을_${date().replace(/\./g, '')}_${[d.getHours(), d.getMinutes(), d.getSeconds()].map(v => String(v).padStart(2, '0')).join('')}.jpg`;
  setTimeout(() => { if (!S.on) return; $('sh-img').src = url; $('sh-tip').textContent = '저장이 안 되면 사진을 길게 눌러 보세요. 사진은 이 기기에만 남아요.'; const file = new File([blob], name, { type: 'image/jpeg' }); $('sh-share').hidden = !(navigator.canShare && navigator.canShare({ files: [file] })); $('sh-share').onclick = async () => { try { await navigator.share({ files: [file], title: '수학 마을', text: '수학 마을에서 찍은 사진' }); } catch {} }; ui.show('shot'); }, 320);
};
MV.photoShoot = () => url;
$('sh-save').onclick = () => { const a = el('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); $('sh-tip').textContent = '사진을 저장했어요! 안 보이면 사진을 길게 눌러서 저장해 보세요.'; MV.sfx('ok'); };
$('sh-again').onclick = () => ui.close(); $('sh-end').onclick = () => { ui.close(); stop(); };
})();
