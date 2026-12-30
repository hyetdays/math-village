/* 지난주 1등(명예의 전당): 섬 8곳의 카페 입구 옆에 서는 황금 동상, 축하하기, 1등 자리 양보하기, 월요일의 알림, 순위 창의 맨 위.
 * 누가 1등인지는 서버가 정합니다(src/server.js의 turn). 한 주는 월요일 0시부터 일요일 밤 12시까지(src/weekly.js) */
(() => {
const MV = window.MV, T = window.THREE, { net, ui } = MV, G = MV.game, WK = MV.WEEK, $ = id => document.getElementById(id); if (!G || !T || !WK) return; const { Kit, ball, cyl, rbox, torus } = MV, V = G.village, PI = Math.PI, now = () => Date.now() + MV.clockGap, J = MV.josa, comma = n => n.toLocaleString('ko-KR');
const AT = { x: -2.6, z: 3.85, r: .66 }, champ = () => net.week.c, mine = () => !!champ() && champ().id === net.id, label = c => `${WK.weekName(c.w)} 1등`, cur = () => net.week.w || WK.weekOf(now());
MV.cupOf = z => net.won.get(z?.owner) || [];   // 그 집 주인이 1등을 한 주들(트로피에 새기는 글)

/* ---------- 황금 동상 ---------- 1등의 모습 그대로, 두 팔을 들고 서 있습니다 */
const L0 = new T.Color('#8a4d0c'), L1 = new T.Color('#f0ac24'), L2 = new T.Color('#ffe9a0'), gold = () => new T.MeshPhongMaterial({ vertexColors: true, specular: '#8a6a20', shininess: 46, emissive: '#5a3600', emissiveIntensity: .35 });
const golden = look => {
  const av = new MV.Avatar(look), M = gold(), c = new T.Color(); av.emote('heart', true); for (let i = 0; i < 26; i++) av.update(.05, 0, false);
  av.root.traverse(o => { if (!o.isMesh) return; const a = o.geometry.attributes.color; if (o.material.map) { const m = o.material.clone(); m.color = new T.Color('#b06a10'); o.material = m; return; } if (!a) { if (o.material.transparent) { o.visible = false; return; } o.material = new T.MeshPhongMaterial({ color: '#d99a20', specular: '#8a6a20', shininess: 46 }); return; } const g = o.geometry = o.geometry.clone(), q = g.attributes.color; for (let i = 0; i < q.count; i++) { const l = Math.sqrt(Math.min(1, q.getX(i) * .3 + q.getY(i) * .59 + q.getZ(i) * .11)); l < .5 ? c.copy(L0).lerp(L1, l * 2) : c.copy(L1).lerp(L2, l * 2 - 1); q.setXYZ(i, c.r, c.g, c.b); } o.material = M; }); return av.root;
};
const plate = c => (g, w, h) => { g.fillStyle = '#6d3f27'; g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, 34); g.fill(); g.fillStyle = '#ffe08a'; g.beginPath(); g.roundRect(13, 13, w - 26, h - 26, 26); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#8a4b06'; if (!c) { g.font = `52px ${MV.TITLE}`; g.fillText('이번 주 1등 자리', w / 2, 84); g.font = `44px ${MV.TITLE}`; g.fillText('월요일에 만나요!', w / 2, 158); return; } g.font = `38px ${MV.TITLE}`; g.fillText(label(c), w / 2, 56); g.fillStyle = '#5d3405'; g.font = `72px ${MV.TITLE}`; g.fillText(c.n, w / 2, 122, w - 70); g.fillStyle = '#b8443a'; g.font = `38px ${MV.TITLE}`; g.fillText(c.k ? `축하 ${comma(c.k)}번` : '첫 축하를 기다려요', w / 2, 188); };
const build = c => {
  const g = new T.Group(), k = new Kit(); k.add(cyl(.66, .7, .12, 8), '#cfd8dc', { y: .06, ry: PI / 8, top: '#eef3f5' }); k.add(cyl(.55, .6, .6, 8), '#e6ecee', { y: .42, ry: PI / 8, top: '#fbfdfd' }); k.add(cyl(.62, .56, .1, 8), '#cfd8dc', { y: .77, ry: PI / 8, top: '#ffffff' }); if (!c) k.at(0, .82, 0, 0, .8, q => { [0, 1, 2, 3].forEach(i => q.add(rbox(.2, .05, .05, .02), '#c4ced2', { x: Math.cos(i * PI / 2) * .3, y: .02, z: Math.sin(i * PI / 2) * .3, ry: i * PI / 2 + PI / 2 })); }); g.add(k.mesh());
  const f = plate(c), p = MV.canvasTex(512, 236, f); g.add(MV.panel(p, .86, .397, { y: .41, z: .578, clear: 1 })); document.fonts?.load('40px Jua', (c?.n || '') + '이번주등자리월요일에만나첫축하를기다려째둘셋넷다섯0123456789').then(() => p.userData.redraw(f)).catch(() => {});
  if (c) { const s = golden(c.a); s.position.y = .82; s.scale.setScalar(1.02); g.add(s); const q = new Kit(); for (let i = 0; i < 7; i++) q.add(new T.OctahedronGeometry(.055), '#fff6c4', { x: Math.cos(i * .9) * .72, y: 1 + (i * .53) % 1.5, z: Math.sin(i * .9) * .72, sy: 1.8 }); const m = q.mesh(new T.MeshBasicMaterial({ vertexColors: true }), false, false); m.name = 'glint'; g.add(m); } g.position.set(AT.x, 0, AT.z); g.rotation.y = .16; return g;
};
let S = null; const solid = { x: AT.x, z: AT.z, r: AT.r }, spot = { x: AT.x, z: AT.z + .5, r: 1.6, label: '', run: () => MV.champ() };
const wipe = () => { if (!S) return; S.g.removeFromParent(); S.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== MV.paint()) { o.material.map?.dispose?.(); o.material.dispose(); } } }); S = null; };
const stand = () => {
  if (!net.week.w) return; const c = champ(), k = c ? [c.w, c.id, c.n, Object.values(c.a).join(), c.k].join('|') : 'none'; if (S?.k !== k) { wipe(); S = { k, g: build(c) }; V.scene.add(S.g); } if (!V.solids.includes(solid)) V.solids.push(solid); if (!V.spots.includes(spot)) V.spots.push(spot); spot.label = c ? (mine() ? '내 동상 보기' : c.d ? '1등 동상 보기' : '1등 축하하기') : '1등 자리 보기';
};
const shot = c => MV.shot(`champ-${c.w}-${Object.values(c.a).join()}`, () => { const g = new T.Group(), s = golden(c.a), k = new Kit(); k.add(cyl(.5, .55, .22, 8), '#e6ecee', { y: -.11, ry: PI / 8, top: '#fbfdfd' }); g.add(k.mesh(), s); return g; }, 260, 260, .12), cup = () => MV.shot('champ-cup', () => { const g = new T.Group(), k = new Kit(); MV.goldCup(k); g.add(k.mesh()); return g; }, 160, 160, .2);

/* ---------- 명예의 전당 창 ---------- 동상 앞, 순위 창, 월요일 알림에서 엽니다 */
const left = () => { const ms = WK.weekStart(cur() + 1) - now(), h = Math.ceil(ms / 36e5); return h > 24 ? `${Math.floor(ms / 864e5)}일 ${Math.floor(ms / 36e5) % 24}시간` : h > 1 ? `${h}시간` : `${Math.max(1, Math.ceil(ms / 6e4))}분`; };
/* sure: 양보는 되돌릴 수 없어서 한 번 더 묻는 중 */ let sure = false; const draw = () => {
  if (ui.busy() !== 'champ') return; const c = champ(), me = mine(); $('ch-k').textContent = c ? '명예의 전당' : '이번 주 1등 자리'; $('ch-pic').src = c ? shot(c) : cup(); $('ch-pic').alt = c ? `${c.n}의 황금 동상` : '황금 컵'; $('ch-h').textContent = c ? c.n : '누가 될까요?'; $('ch-w').textContent = c ? `${label(c)}, ${comma(c.pt)}점` : `${left()} 남았어요`; $('ch-c').textContent = c?.k ? `축하 ${comma(c.k)}번` : '';
  $('ch-t').textContent = !c ? '일요일 밤 12시까지 이번 주 점수가 가장 높은 친구의 동상이 월요일에 섬마다 카페 앞에 세워져요. 트로피도 받아요!' : me ? '지난주에 가장 많은 점수를 모았어요. 정말 축하해요! 섬 8곳의 카페 앞에 동상을 세우고, 트로피는 선물함으로 보냈어요.' : `지난주에 가장 많은 점수를 모은 친구예요. 동상은 이번 주 일요일까지 섬마다 카페 앞에 서 있어요.${c.y ? ` 이번 주에는 1등 자리를 다음 친구에게 양보했어요.` : ''}`;
  $('ch-ask').hidden = !me; if (me) { $('ch-q').textContent = c.y ? '고마워요! 이번 주 일요일까지 1등 자리는 다음 친구에게 넘어가요. 점수와 지갑은 그대로 쌓여요.' : sure ? '한 번 양보하면 이번 주 일요일까지 바꿀 수 없어요. 1등 자리를 다음 친구에게 양보할까요?' : '동상이 서 있는 일주일 동안은 다른 친구에게 1등 자리를 양보해 주세요. 양보해도 문제는 얼마든지 풀 수 있고, 점수와 지갑도 그대로 쌓여요. 한 번 정하면 일요일까지 이어져요.'; $('ch-ask').querySelector('b').textContent = c.y ? '이번 주는 양보하고 있어요' : sure ? '한 번 더 확인할게요' : '부탁이 있어요'; $('ch-yes').hidden = $('ch-no').hidden = !!c.y; $('ch-yes').textContent = sure ? '네, 양보할게요' : '양보할게요'; $('ch-no').textContent = sure ? '다시 생각할래요' : '계속 도전할래요'; }
  const b = $('ch-go'); b.hidden = !c || me; b.disabled = !!c?.d; b.textContent = c?.d ? '축하했어요' : '축하하기';
};
MV.champ = () => { sure = false; ui.show('champ'); draw(); $('champ').scrollTop = 0; };
$('ch-r').onclick = () => ui.rank(); $('ch-go').onclick = () => { const c = champ(); if (!c || c.d || mine()) return; net.cheer(); $('ch-go').disabled = true; $('ch-go').textContent = '축하했어요'; MV.sfx('buy'); if (!G.me.seat) G.me.avatar.emote('jump'); };
$('ch-yes').onclick = () => { if (!sure) { sure = true; MV.sfx('pop'); draw(); return; } sure = false; net.yield(); MV.sfx('ok'); }; $('ch-no').onclick = () => { if (sure) { sure = false; MV.sfx('pop'); draw(); } else ui.close(); };
$('champ').querySelector('.x').onclick = ui.close;
/* 순위 창의 맨 위 */
MV.rankTop = tab => {
  const c = champ(), b = $('rk-hall'); b.hidden = !c; if (c) { b.textContent = ''; const i = document.createElement('img'), s = document.createElement('small'), n = document.createElement('b'), p = document.createElement('span'); i.src = shot(c); i.alt = ''; s.textContent = `명예의 전당, ${label(c)}`; n.textContent = c.n; p.textContent = `${comma(c.pt)}점`; b.append(i, s, n, p); b.setAttribute('aria-label', `명예의 전당, ${label(c)} ${c.n} ${c.pt}점. 자세히 보기`); }
  $('rk-end').textContent = tab === 'w' ? `일요일 밤 12시까지 ${left()} 남았어요. 1등은 일주일 동안 동상이 서요!` : '처음부터 지금까지 모은 점수예요'; $('rank-h').textContent = tab === 'w' ? '이번 주 순위' : '전체 순위';
}; $('rk-hall').onclick = () => MV.champ();

/* ---------- 월요일의 알림 ---------- 지난주 1등이 정해지면 기기마다 한 번. 새 소식과 다른 알림이 닫히고 조용해졌을 때 */
const KEY = 'math-village-champ'; let shown = 0, quiet = 0, wait = 0; try { shown = +localStorage.getItem(KEY) || 0; } catch {}
const herald = (dt, Z) => { const c = champ(); if (!c || shown >= c.w || !net.att || net.me.lost) return; if (ui.busy() || MV.deco.on || Z.sea || (MV.gaze || 0) > 0) { quiet = 0; return; } if ((quiet += dt) < 3.6) return; quiet = 0; shown = c.w; try { localStorage.setItem(KEY, c.w); } catch {} MV.champ(); $('ch-k').textContent = '지난주 1등을 소개해요!'; MV.play([[523, 0, .18, .09, 'triangle'], [659, .14, .18, .09, 'triangle'], [784, .28, .18, .09, 'triangle'], [1047, .42, .6, .11, 'triangle']]); };
let last = 0; net.onWeek = () => { const c = champ(), was = last; last = c ? c.k : 0; wait = 0; draw(); if (ui.busy() === 'rank') MV.rankTop('w'); if (c && mine() && was && c.k > was && shown >= c.w) ui.toast(`누군가 1등을 축하해 줬어요! 축하 ${c.k}번`, 4000); };
MV.steps.push((dt, Z, mode) => { if (S && Z === V) { const m = S.g.getObjectByName('glint'); if (m) m.rotation.y += dt * .5; } if ((wait -= dt) <= 0) { wait = .4; stand(); } if (mode === 'play' && net.id) herald(dt, Z); });
MV.champTest = { golden, AT, get S() { return S; } };
})();
