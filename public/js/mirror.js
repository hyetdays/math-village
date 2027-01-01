/* 거울 보기: 거울 앞에 서면 화면이 거울을 정면으로 비추고, 거울 속에 내 얼굴과 방이 진짜로 비칩니다.
 * 거울 너머에서 이쪽을 보는 눈(카메라)을 하나 더 두고 그 모습을 좌우로 뒤집어 거울에 붙입니다. 보는 동안에만 그립니다.
 * 거울이 되는 소품: shop2.js의 전신 거울과 해님 거울, bath.js의 전구 거울(mirror: 거울의 가운데, 너비와 높이 또는 반지름 r) */
(() => {
const MV = window.MV, T = window.THREE; if (!T) return; const PI = Math.PI, AT = 1.15; let on = null, rt = null, eye = null, near0 = 0;
/* 유리 모양의 판. 그림이 꼭 맞게 펴지도록 자리를 0~1로 다시 적습니다 */
const pane = s => { let g; if (s.r) g = new T.CircleGeometry(s.r, 48); else { const w = s.w / 2, h = s.h / 2, r = s.c || .07, p = new T.Shape(); p.moveTo(-w + r, -h); p.lineTo(w - r, -h); p.quadraticCurveTo(w, -h, w, -h + r); p.lineTo(w, h - r); p.quadraticCurveTo(w, h, w - r, h); p.lineTo(-w + r, h); p.quadraticCurveTo(-w, h, -w, h - r); p.lineTo(-w, -h + r); p.quadraticCurveTo(-w, -h, -w + r, -h); g = new T.ShapeGeometry(p, 8); const a = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < a.count; i++) u.setXY(i, a.getX(i) / s.w + .5, a.getY(i) / s.h + .5); } const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: rt.texture })); m.position.set(s.x || 0, s.y || 0, s.z); m.rotation.x = s.rx || 0; m.castShadow = m.receiveShadow = false; return m; };
const close = () => { if (!on) return; const o = on; on = null; o.glass.removeFromParent(); o.glass.geometry.dispose(); o.glass.material.dispose(); const c = MV.game.cam; if (near0) { c.near = near0; c.updateProjectionMatrix(); near0 = 0; } MV.game.me.avatar.root.visible = true; };
MV.mirrorOpen = (Z, m, s) => {
  const G = MV.game, me = G.me; if (!me.avatar || MV.deco.on) return false; close(); const w = s.w || s.r * 2, h = s.h || s.r * 2; m.updateWorldMatrix(true, false); const C = new T.Vector3(s.x || 0, s.y || 0, s.z).applyMatrix4(m.matrixWorld), N = new T.Vector3(0, 0, 1).transformDirection(m.matrixWorld); N.y = 0; N.normalize();
  const px = Math.round(Math.min(900, 620 * Math.max(1, w / h))), py = Math.round(px * h / w), k = Math.min(1, 1100 / py); if (rt) rt.dispose(); rt = new T.WebGLRenderTarget(Math.round(px * k), Math.round(py * k), { type: T.HalfFloatType, samples: 4 }); rt.texture.wrapS = T.RepeatWrapping; rt.texture.repeat.x = -1; rt.texture.offset.x = 1; eye ||= new T.PerspectiveCamera(); eye.matrixAutoUpdate = false;
  const ry = Math.atan2(N.x, N.z), x = C.x + N.x * AT, z = C.z + N.z * AT, seat = { x, z, ox: x, oz: z, h: 0, ry: ry + PI, up: 1, glass: 1, go: '거울 보기', stop: '그만 보기', view: { x: C.x, y: C.y, z: C.z, w: s.see?.[0] || w * 1.5, h: s.see?.[1] || h * 1.3, up: .03, low: 0, ry } };
  G.stage(seat); if (me.seat !== seat) return false; on = { seat, m, s, C, N, w, h, glass: pane(s) }; m.add(on.glass); return true;
};
/* 화면을 그리기 바로 전에: 거울 속을 먼저 그립니다 */
MV.mirrorPass = (gl, scene, cam, me) => {
  if (!on) return; if (me.seat !== on.seat || MV.photo?.on || MV.deco.on || !on.m.parent) { close(); return; } const { C, N, w, h, s } = on, de = s.de || 1.1, face = s.face || 1.06, a = me.avatar.root, cut = de + .5, k = cut / de;
  /* 거울 뒤의 눈. 벽 높이 걸린 거울에서도 얼굴이 똑바로 보이게 얼굴 높이에서 봅니다. 거울에 바짝 붙은 물건은 비추지 않습니다(cut) */ const X = new T.Vector3(-N.z, 0, N.x), Y = new T.Vector3(0, 1, 0), Zb = N.clone().negate(); X.crossVectors(Y, Zb).normalize(); eye.matrix.makeBasis(X, Y, Zb).setPosition(C.x - N.x * de, face, C.z - N.z * de); eye.matrixWorld.copy(eye.matrix); eye.matrixWorldInverse.copy(eye.matrix).invert(); eye.projectionMatrix.makePerspective(-w / 2 * k, w / 2 * k, h / 2 * k, -h / 2 * k, cut, 60); eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
  const back = scene.background, old = gl.getRenderTarget(), sh = gl.shadowMap.autoUpdate; a.visible = true; on.m.visible = false; /* 기울어진 거울이 제 모습을 비추지 않게 */ scene.background = on.bg ||= new T.Color('#f1e2c8'); gl.shadowMap.autoUpdate = false; gl.setRenderTarget(rt); gl.clear(); gl.render(scene, eye); gl.setRenderTarget(old); gl.shadowMap.autoUpdate = sh; scene.background = back; on.m.visible = true;
  /* 가까이 볼 때는 내 뒷모습과 사이에 있는 물건이 거울을 가리지 않게 합니다 */ const D = cam.position.distanceTo(C), close2 = D < 7; a.visible = !close2; near0 ||= cam.near; const n = close2 ? Math.max(near0, D - .52) : near0; if (Math.abs(cam.near - n) > .001) { cam.near = n; cam.updateProjectionMatrix(); }
};
MV.mirrorOn = () => !!on;
/* 거울을 누르면 거울 속의 내가 인사합니다 */
const WAYS = ['wave', 'heart', 'jump', 'laugh']; let n = 0; MV.taps.push(ray => { if (!on || ray.ray.distanceToPoint(on.C) > Math.max(on.w, on.h) * .6) return false; MV.game.me.avatar.emote(WAYS[n++ % WAYS.length]); MV.sfx('pop'); return true; });
})();
