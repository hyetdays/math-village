/* 카페 화분에 물 주기: 목마른 화분에는 물방울이 떠 있고, 물을 주면 1점과 꽃이 핍니다. 10분 뒤에 다시 목말라합니다. */
(() => {
const MV = window.MV, T = window.THREE, { net, ui } = MV, PI = Math.PI; if (!T || !MV.Kit) return; const { Kit, ball, cone, lerp } = MV, THIRST = 6e5, now = () => Date.now() + MV.clockGap; MV.THIRST = THIRST;
let P = null, thanked = 0, rain = null, dry = null; const FC = ['#ff8fab', '#ffd34f', '#ffffff', '#ff9a86', '#b795ef'], M = new T.Matrix4();
const build = Z => {
  dry = new T.MeshBasicMaterial({ color: '#4fb7e0' }); P = Z.pots.map((p, i) => {
    const k = new Kit(), g = new T.Group(); for (let j = 0; j < 7; j++) { const a = j * 2.39996 + i, t = .35 + (j % 4) * .18, x = Math.cos(a) * (.42 * t + .16), z = Math.sin(a) * (.42 * t + .16), y = 1.02 + (1.1 - t) * .62; for (let q = 0; q < 5; q++) k.add(ball(1, 7, 5), FC[(i + j) % 5], { x: x + Math.cos(q * 1.257) * .06, y, z: z + Math.sin(q * 1.257) * .06, sx: .05, sy: .025, sz: .05 }); k.add(ball(.032, 7, 5), '#ffc145', { x, y: y + .02, z }); }
    const bloom = k.mesh(); bloom.position.set(p.x, 0, p.z); bloom.scale.setScalar(.001); const d = new Kit(); d.add(ball(1, 14, 10), '#fff', { sx: .15, sy: .15, sz: .15 }); d.add(cone(.135, .24, 14), '#fff', { y: .15 }); const drop = d.mesh(dry, false, false); drop.position.set(p.x, 2.5 * p.s, p.z); g.add(bloom, drop); Z.scene.add(g);
    /* 물을 줄 때 서는 쪽: 방 안쪽 */
    const spot = { x: p.x, z: p.z, r: 1.55, off: true, first: true, label: '물 주기', run: () => water(i) }; Z.spots.push(spot); return { ...p, bloom, drop, spot, b: 0 };
  });
  rain = new T.InstancedMesh(ball(.035, 7, 5), new T.MeshBasicMaterial({ color: '#7fd0f0' }), 22); rain.count = 0; rain.frustumCulled = false; Z.scene.add(rain);
};
const wet = i => (net.wet[i] || 0) + THIRST > now(); let pour = null;
const water = i => {
  if (pour || wet(i)) return; const p = P[i], me = MV.game.me; me.goal = null; me.v = 0; me.ry = Math.atan2(p.x - me.x, p.z - me.z); net.wet[i] = now(); pour = { i, t: 0, got: false }; me.avatar.emote('water'); net.send({ say: { id: `w${Date.now().toString(36)}`, t: '', e: 'water' } });
};
MV.steps.push((dt, Z, mode) => {
  if (Z.id !== 'c' || !Z.pots) return; if (!P) build(Z); const t = performance.now() / 1000, me = MV.game.me;
  P.forEach((p, i) => { const w = !!net.id && wet(i), mine = pour?.i === i; p.spot.off = w || !net.id || mode !== 'play' || !!pour; p.drop.visible = !!net.id && !w; p.drop.position.y = 2.5 * p.s + Math.sin(t * 2.6 + i) * .09; p.drop.rotation.y = t; p.b = lerp(p.b, w && !(mine && pour.t < .9) ? 1 : 0, 1 - Math.exp(-dt * 4)); p.bloom.scale.setScalar(Math.max(.001, p.b * p.s)); });
  if (!pour) { rain.count = 0; return; } pour.t += dt; const p = P[pour.i], y1 = 1.5 * p.s, n = 22; let c = 0; for (let j = 0; j < n; j++) { const u = pour.t * 1.7 - j * .055 - .35; if (u < 0 || u > 1 || pour.t > 1.75) continue; const q = (j * .618) % 1 - .5, x = lerp(me.x, p.x, .55 + u * .4) + q * .22, z = lerp(me.z, p.z, .55 + u * .4) + (((j * .37) % 1) - .5) * .22; M.makeTranslation(x, lerp(Math.max(1.05, y1 * .9), .65, u * u), z); rain.setMatrixAt(c++, M); } rain.count = c; rain.instanceMatrix.needsUpdate = true;
  if (!pour.got && pour.t > 1.1) { pour.got = true; const got = net.earn(1, 'water', pour.i); if (got) MV.game.plus(`+${got}`); MV.sfx('buy'); MV.game.capped(); if (++thanked === 1 && Math.hypot(me.x + 4.7, me.z + 6.2) < 15) { MV.game.boss.say('화분을 돌봐 줘서 고마워요!'); setTimeout(() => MV.game.boss.say(''), 4000); } if (P.every((_, j) => wet(j))) ui.toast('화분에 모두 물을 줬어요! 10분쯤 뒤에 다시 목말라할 거예요', 5000); }
  if (pour.t > 1.9) pour = null;
});
MV.pots = { water, busy: () => !!pour, list: () => P };
})();
