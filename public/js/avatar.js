/* 캐릭터: 생김새 선택지, 3D 모델, 움직임 */
(() => {
const MV = window.MV, T = window.THREE, { Kit, ball, cone, cyl, caps, torus, rbox, lerp } = MV;

MV.LOOK = {
  sp: ['곰', '고양이', '토끼', '강아지', '여우', '병아리'],
  fur: ['#c98f5a', '#f4d9b0', '#8d6a55', '#f0a35e', '#fff4e4', '#a9b7c9', '#5f6470', '#ffd95e', '#f7b7c2'],
  top: ['#ff6f59', '#2a9d8f', '#ffc145', '#4f86e8', '#8f6ad1', '#f58bb0', '#6fbf4b', '#33424f'],
  sym: ['π', '∑', '√', '∞', '＋', 'x²', '△', '없음'],
  acc: ['없음', '안경', '리본', '학사모', '베레모', '헤드폰'],
};
MV.randomLook = () => { const r = n => Math.floor(Math.random() * n); return { sp: r(6), fur: r(9), top: r(8), sym: r(7), acc: r(6) }; };
MV.cleanLook = a => { const o = {}; for (const k of ['sp', 'fur', 'top', 'sym', 'acc']) { const n = MV.LOOK[k].length + (k === 'sp' ? 2 : 0), v = Math.floor(+(a && a[k]) || 0); o[k] = v >= 0 && v < n ? v : 0; } return o; };

const symTex = new Map();
const symbol = i => {
  if (!symTex.has(i)) symTex.set(i, MV.canvasTex(128, 128, g => {
    const s = MV.LOOK.sym[i]; g.fillStyle = '#fffdf4'; g.strokeStyle = '#fffdf4'; g.lineWidth = 11; g.lineJoin = 'round';
    if (s === '△') { g.beginPath(); g.moveTo(64, 26); g.lineTo(104, 98); g.lineTo(24, 98); g.closePath(); g.stroke(); return; }
    if (s === '＋') { g.lineCap = 'round'; g.beginPath(); g.moveTo(64, 28); g.lineTo(64, 100); g.moveTo(28, 64); g.lineTo(100, 64); g.stroke(); return; }
    g.font = `900 ${s.length > 1 ? 70 : 96}px Georgia, "Times New Roman", serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 64, 68);
  }));
  return symTex.get(i);
};
const shade = (hex, k) => '#' + new T.Color(hex).lerp(new T.Color(k > 0 ? '#ffffff' : '#2b2233'), Math.abs(k)).getHexString();
const patch = new T.SphereGeometry(1, 12, 12, Math.PI / 2 - .5, 1, Math.PI / 2 - .52, 1);
const DARK = '#2e2430';

class Avatar {
  constructor(look) {
    this.root = new T.Group(); this.phase = Math.random() * 6; this.blink = 2 + Math.random() * 3; this.t = Math.random() * 9;
    this.pose = 0; this.emo = null; this.sitK = 0; this.cupId = null; this.bookId = null; this.reading = false; this.readK = 0;
    this.set(look);
  }
  clear() { this.root.traverse(o => { if (o.isMesh && o.geometry !== patch && !o.userData.keep) o.geometry.dispose(); }); this.root.clear(); }
  set(look) {
    look = MV.cleanLook(look); this.look = look; this.clear();
    const { sp, acc } = look, owl = sp === 6, ott = sp === 7, chick = sp === 5 || owl;
    const fur = ott ? '#8d6647' : owl ? '#9a7352' : MV.LOOK.fur[look.fur], top = MV.LOOK.top[look.top];
    const pale = shade(fur, .62), deep = shade(fur, -.22), furT = shade(fur, .14);
    const inner = '#f6a5a0', beak = '#ff9d2e';
    const G = (kit, parent, x, y, z) => { const m = kit.mesh(); m.position.set(x, y, z); parent.add(m); return m; };

    this.trunk = new T.Group(); this.root.add(this.trunk);
    /* 몸통 */
    const b = new Kit();
    b.add(ball(1, 22, 16), shade(top, -.12), { y: .52, sx: .345, sy: .36, sz: .315, top: shade(top, .1) });
    b.add(ball(1, 18, 12), shade(top, -.42), { y: .37, sx: .325, sy: .2, sz: .3 });
    b.add(torus(.2, .045, 8, 22), shade(top, .45), { y: .8, rx: Math.PI / 2 });
    if (sp === 0) b.add(ball(.1, 12, 8), fur, { y: .42, z: -.34 });
    if (sp === 1) { b.add(torus(.24, .05, 8, 16, Math.PI * .95), fur, { x: 0, y: .44, z: -.5, ry: Math.PI / 2, rz: -.5 }); b.add(ball(.055, 10, 8), deep, { y: .6, z: -.7 }); }
    if (sp === 2) b.add(ball(.13, 12, 8), pale, { y: .42, z: -.35 });
    if (sp === 3) b.add(caps(.055, .26), fur, { y: .58, z: -.4, rx: -.7 });
    if (sp === 4) { b.add(ball(1, 14, 10), fur, { y: .5, z: -.52, sx: .15, sy: .17, sz: .3, rx: .55 }); b.add(ball(1, 12, 8), '#fff8ee', { y: .66, z: -.76, sx: .1, sy: .11, sz: .13, rx: .55 }); }
    if (ott) { b.add(caps(.13, .3), fur, { y: .3, z: -.46, rx: -1.15 }); b.add(caps(.075, .22), deep, { y: .2, z: -.8, rx: -1.35 }); }
    if (chick) b.add(cone(.12, .24, 10), deep, { y: .46, z: -.38, rx: -1.9, sz: .5 });
    if (owl) { b.add(rbox(.44, .46, .06, .03), '#fffdf4', { y: .46, z: .3, rx: .08 }); b.add(rbox(.2, .13, .04, .02), '#ff6f59', { y: .4, z: .34 }); }
    this.body = G(b, this.trunk, 0, 0, 0);
    if (look.sym < 7 && !owl) {
      const d = new T.Mesh(patch, new T.MeshLambertMaterial({ map: symbol(look.sym), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
      d.scale.set(.351, .366, .321); d.position.y = .52; this.trunk.add(d);
    }
    /* 머리 */
    this.head = new T.Group(); this.head.position.y = .86; this.trunk.add(this.head);
    const h = new Kit(); const Y = .34;
    h.add(ball(1, 28, 20), fur, { y: Y, sx: .49, sy: .44, sz: .455, top: furT });
    const ear = fn => [-1, 1].forEach(fn);
    if (sp === 0) ear(s => { h.add(ball(.155, 16, 12), fur, { x: s * .34, y: Y + .34, sz: .6 }); h.add(ball(.09, 12, 8), pale, { x: s * .34, y: Y + .345, z: .065, sz: .5 }); });
    if (sp === 1) ear(s => { h.add(cone(.17, .32, 14), fur, { x: s * .29, y: Y + .43, rz: -s * .32, sz: .6 }); h.add(cone(.1, .2, 12), inner, { x: s * .285, y: Y + .42, z: .06, rz: -s * .32, sz: .5 }); });
    if (sp === 2) ear(s => { h.add(caps(.1, .42), fur, { x: s * .17, y: Y + .66, rz: -s * .13, sz: .62 }); h.add(caps(.055, .36), inner, { x: s * .17, y: Y + .66, z: .045, rz: -s * .13, sz: .5 }); });
    if (sp === 3) ear(s => h.add(caps(.115, .24), deep, { x: s * .47, y: Y + .08, rz: s * .22, sz: .7 }));
    if (sp === 4) ear(s => { h.add(cone(.19, .38, 14), fur, { x: s * .29, y: Y + .44, rz: -s * .3, sz: .6 }); h.add(cone(.075, .15, 12), DARK, { x: s * .328, y: Y + .565, rz: -s * .3, sz: .66 }); h.add(cone(.1, .22, 12), '#fff1de', { x: s * .285, y: Y + .41, z: .065, rz: -s * .3, sz: .5 }); });
    if (ott) ear(s => { h.add(ball(.095, 14, 10), fur, { x: s * .4, y: Y + .25, sz: .65 }); h.add(ball(.05, 10, 8), inner, { x: s * .405, y: Y + .25, z: .05, sz: .5 }); });
    if (sp === 5) [-.3, 0, .3].forEach((a, i) => h.add(caps(.03, .12), furT, { x: a * .16, y: Y + .47, rz: -a * 1.6, s: i === 1 ? 1.15 : 1 }));
    if (owl) ear(s => { h.add(cone(.12, .26, 10), deep, { x: s * .3, y: Y + .4, rz: -s * .5 }); h.add(ball(.165, 18, 12), '#f7e6cf', { x: s * .165, y: Y + .03, z: .345, sz: .5 }); });
    /* 얼굴 */
    if (chick) { h.add(cone(.085, .17, 14), beak, { y: Y - .06, z: .5, rx: Math.PI / 2, sy: 1, sz: .75 }); }
    else {
      const big = sp === 3 || sp === 4; if (ott) { h.add(ball(1, 18, 12), '#f3dfc2', { y: Y - .14, z: .3, sx: .27, sy: .17, sz: .2 }); ear(s => [-.03, .03].forEach(d => h.add(caps(.007, .17), '#fffaf0', { x: s * .27, y: Y - .11 + d, z: .43, rz: Math.PI / 2 + s * d * 6, ry: s * .5 }))); }
      if (sp === 4) ear(s => h.add(ball(1, 16, 12), '#fff8ee', { x: s * .2, y: Y - .13, z: .27, sx: .2, sy: .17, sz: .17 }));
      h.add(ball(1, 18, 12), sp === 4 ? '#fff8ee' : pale, { y: Y - .115, z: big ? .4 : .37, sx: .175, sy: .125, sz: big ? .17 : .13 });
      h.add(ball(1, 12, 8), sp === 1 || sp === 2 ? '#ef8a8f' : DARK, { y: Y - .06, z: big ? .555 : .492, sx: .052, sy: .036, sz: .034 });
      h.add(torus(.035, .009, 6, 10, Math.PI), DARK, { x: -.034, y: Y - .128, z: big ? .548 : .49, rz: Math.PI });
      h.add(torus(.035, .009, 6, 10, Math.PI), DARK, { x: .034, y: Y - .128, z: big ? .548 : .49, rz: Math.PI });
    }
    ear(s => h.add(ball(1, 12, 8), '#ff9b8f', { x: s * .3, y: Y - .095, z: .335, sx: .072, sy: .045, sz: .03, ry: s * .7 }));
    /* 꾸미기 */
    const a = owl ? 1 : acc;
    if (a === 1) { ear(s => h.add(torus(.118, .016, 8, 24), owl ? '#d9a13b' : DARK, { x: s * .168, y: Y + .03, z: .462, ry: s * .2 })); h.add(cyl(.013, .013, .1, 8), owl ? '#d9a13b' : DARK, { y: Y + .05, z: .492, rz: Math.PI / 2 }); }
    if (a === 2) { ear(s => h.add(cone(.13, .2, 14), '#ff5d73', { x: .24 + s * .1, y: Y + .43, z: .12, rz: s * Math.PI / 2 - .35, sz: .55 })); h.add(ball(.055, 12, 8), '#ffd166', { x: .24, y: Y + .43, z: .14 }); }
    if (a === 3) { h.add(cyl(.29, .32, .16, 22), '#26324a', { y: Y + .42 }); h.add(rbox(.78, .05, .78, .02), '#26324a', { y: Y + .52, ry: Math.PI / 4 }); h.add(cyl(.012, .012, .28, 6), '#ffd166', { x: .36, y: Y + .39, z: .16 }); h.add(caps(.03, .06), '#ffd166', { x: .36, y: Y + .24, z: .16 }); }
    if (a === 4) { h.add(ball(1, 22, 14), '#c8443c', { x: .06, y: Y + .39, sx: .4, sy: .14, sz: .38, rz: -.18 }); h.add(caps(.022, .06), '#c8443c', { x: .1, y: Y + .55, rz: -.2 }); }
    if (a === 5) { h.add(torus(.49, .035, 8, 26, Math.PI), '#33424f', { y: Y + .03 }); ear(s => h.add(cyl(.14, .14, .1, 20), '#ffc145', { x: s * .5, y: Y, rz: Math.PI / 2 })); }
    G(h, this.head, 0, 0, 0);
    const e = new Kit();
    ear(s => { e.add(ball(1, 14, 10), DARK, { x: s * .168, sx: .056, sy: .075, sz: .035 }); e.add(ball(.02, 8, 6), '#ffffff', { x: s * .168 + .016, y: .03, z: .03 }); });
    this.eyes = G(e, this.head, 0, Y + .03, .425); this.eyes.castShadow = false;
    /* 팔다리 */
    const limb = (x, y, arm) => {
      const g = new T.Group(); g.position.set(x, y, 0); this.trunk.add(g); const k = new Kit(), s = Math.sign(x);
      if (arm) { k.add(caps(.082, .17), chick ? deep : shade(top, .04), { y: -.11, rz: 0 }); k.add(ball(.088, 14, 10), fur, { y: -.27 }); }
      else { k.add(cyl(.1, .105, .2, 14), shade(top, -.42), { y: -.06 }); k.add(ball(1, 14, 10), chick ? beak : fur, { y: -.21, z: .035, sx: .115, sy: .08, sz: .15 }); }
      G(k, g, 0, 0, 0); g.userData.s = s; return g;
    };
    this.armL = limb(-.31, .7, true); this.armR = limb(.31, .7, true);
    this.legL = limb(-.15, .29, false); this.legR = limb(.15, .29, false);
    const id = this.cupId; this.cupId = null; this.cup = null; this.hold(id);
    const bk = this.bookId; this.bookId = null; this.book = null; this.carry(bk, this.reading);
    return this;
  }
  /* 메뉴 id의 음료를 손에 듭니다. null이면 내려놓습니다. */
  hold(id) {
    if (this.cupId === id) return; this.cupId = id;
    if (this.cup) { this.armR.remove(this.cup); this.cup = null; }
    const m = MV.MENU.find(v => v.id === id), s = !m && MV.snack?.(id); if (!m && !s) { this.cupId = null; return; }
    this.cup = m ? MV.makeCup(m) : MV.makeSnack(id); this.cup.scale.setScalar(.82); this.cup.position.set(0, -.36, .1); this.cup.rotation.x = 1.25; this.armR.add(this.cup);
  }
  /* 학년 id의 개념 책을 품에 안습니다. open이면 펼쳐 읽는 모습입니다. */
  carry(id, open = false) {
    const b = id ? MV.book(id) : null; id = b ? id : null; open = !!open && !!b;
    if (this.bookId === id && this.reading === open) return; this.bookId = id; this.reading = open;
    if (this.book) { this.book.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); this.trunk.remove(this.book); this.book = null; } if (!b) return;
    const k = new Kit(), g = new T.Group();
    if (open) { [-1, 1].forEach(s => { k.add(rbox(.36, .46, .025, .012), b.color, { x: s * .18, z: -.02, ry: -s * .16 }); k.add(rbox(.33, .42, .04, .015), '#fffaf0', { x: s * .175, z: .012, ry: -s * .16 }); for (let i = 0; i < 4; i++) k.add(rbox(.22, .014, .006, .002), '#b9b29c', { x: s * .175, y: .12 - i * .075, z: .036, ry: -s * .16 }); }); g.position.set(0, .66, .47); g.rotation.set(.72, Math.PI, 0, 'XYZ'); }
    else { k.add(rbox(.42, .5, .1, .025), b.color); k.add(rbox(.385, .46, .075, .01), '#fffaf0', { x: .025 }); k.add(rbox(.4, .06, .108, .01), '#ffe9a8', { y: .14 }); k.add(rbox(.2, .2, .112, .03), '#ffe9a8', { x: .02, y: -.06 }); g.position.set(0, .58, .385); g.rotation.x = -.1; }
    g.add(k.mesh()); this.trunk.add(g); this.book = g;
  }
  /* stay: 사진을 찍을 때처럼 그 자세로 멈춰 있기 */
  emote(type, stay = false) { if (this.can) { this.armR.remove(this.can); this.can.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); this.can = null; if (this.cup) this.cup.visible = true; } this.emo = type; this.emoT = 0; this.stay = stay; if (type === 'water') { this.can = MV.wateringCan(); this.armR.add(this.can); if (this.cup) this.cup.visible = false; } }
  update(dt, speed, sit) {
    this.t += dt;
    const run = Math.min(1, speed / 3); this.pose = lerp(this.pose, run, 1 - Math.exp(-dt * 12)); this.sitK = lerp(this.sitK, sit ? 1 : 0, 1 - Math.exp(-dt * 10));
    this.phase += dt * (3.6 + speed * 2.1) * (run > .05 ? 1 : 0);
    const s = Math.sin(this.phase), k = this.pose, st = this.sitK;
    this.legL.rotation.x = lerp(s * .95 * k, -1.45, st); this.legR.rotation.x = lerp(-s * .95 * k, -1.45, st);
    this.armL.rotation.x = -s * .8 * k; this.armR.rotation.x = s * .8 * k;
    this.armL.rotation.z = -.34 - k * .1; this.armR.rotation.z = .34 + k * .1;
    let y = Math.abs(Math.cos(this.phase)) * .07 * k + Math.sin(this.t * 2.1) * .008, tilt = 0, bow = 0, spin = 0, sway = 0, bend = 0, bendR = 0, sq = 1 + Math.sin(this.t * 2.1) * .008;
    if (this.cup) { this.armR.rotation.x = -1.25 + s * .08 * k; this.armR.rotation.z = -.12; }
    this.readK = lerp(this.readK, this.reading ? 1 : 0, 1 - Math.exp(-dt * 8));
    if (this.book) { this.armL.rotation.x = -1.3; this.armL.rotation.z = .42; if (!this.cup) { this.armR.rotation.x = -1.3; this.armR.rotation.z = -.42; } }
    if (this.emo) {
      const st2 = this.stay, u = (this.emoT += dt), end = { water: 1.9, dance: 9.6, drum: 2.2, strum: 2.4, toss: .9 }[this.emo] || 1.7, f = Math.min(1, u * 6, st2 ? 1 : (end - u) * 6);
      if ((u > end && !st2) || (this.emo === 'dance' && (run > .3 || sit))) this.emote(null);   // 춤추다가 걷거나 앉으면 멈춥니다
      else if (this.emo === 'wave') { const a = this.cup ? this.armL : this.armR, d = this.cup ? -1 : 1; a.rotation.x = lerp(a.rotation.x, 0, f); a.rotation.z = lerp(a.rotation.z, d * (2.6 + Math.sin(u * 14) * .32), f); }
      else if (this.emo === 'jump') { y += (st2 ? 1 : Math.abs(Math.sin(u * 7.4))) * .34 * f; if (!this.cup) this.armR.rotation.z = lerp(.34, 2.5, f); this.armL.rotation.z = lerp(-.34, -2.5, f); }
      else if (this.emo === 'bow') { const e = Math.sin(Math.min(1, u / .5) * Math.PI / 2) * f; bow = 1.12 * e; [[this.armL, -1], [this.armR, 1]].forEach(([a, d]) => { if (d > 0 && this.cup) return; a.rotation.x = lerp(a.rotation.x, -1.15, f); a.rotation.z = lerp(a.rotation.z, d * -.42, f); }); }
      else if (this.emo === 'think') { tilt = .24 * f; const a = this.cup ? this.armL : this.armR; a.rotation.x = lerp(a.rotation.x, -2.15, f); a.rotation.z = lerp(a.rotation.z, this.cup ? .35 : -.35, f); }
      else if (this.emo === 'heart') { [[this.armL, -1], [this.armR, 1]].forEach(([a, d]) => { a.rotation.x = lerp(a.rotation.x, -.25, f); a.rotation.z = lerp(a.rotation.z, d * 2.55, f); }); tilt = Math.sin(u * 5) * .08 * f; }
      /* 춤: 네 박자씩 동작 네 가지(좌우로 흔들기, 번갈아 하늘 찌르기, 한 바퀴 돌기, 만세 점프)를 이어서 춥니다 */
      else if (this.emo === 'dance') {
        const b = u * 2.35, w = Math.floor(b / 4) % 4, p = b % 4, beat = Math.abs(Math.sin(b * Math.PI)), side = Math.sin(b * Math.PI), L = this.armL, R = this.armR, arm = (a, x, z) => { a.rotation.x = lerp(a.rotation.x, x, f); a.rotation.z = lerp(a.rotation.z, z, f); }; y += beat * .1 * f; bend = Math.max(0, side) * .5 * f; bendR = Math.max(0, -side) * .5 * f;
        if (w === 0) { sway = side * .2 * f; arm(L, -1.5 + side * .7, -.5); arm(R, -1.5 - side * .7, .5); tilt = -side * .16 * f; }
        else if (w === 1) { const up = Math.floor(p) % 2; arm(L, 0, up ? -2.65 : -.9); arm(R, 0, up ? .9 : 2.65); sway = (up ? .13 : -.13) * f; tilt = (up ? -.12 : .12) * f; }
        else if (w === 2) { spin = Math.min(1, p / 3.2) * Math.PI * 2; arm(L, 0, -1.55 - side * .15); arm(R, 0, 1.55 + side * .15); }
        else { y += beat * .22 * f; arm(L, 0, -2.45 + side * .35); arm(R, 0, 2.45 + side * .35); tilt = side * .1 * f; }
      }
      else if (this.emo === 'drum') { const q = Math.sin(u * 22); this.armL.rotation.x = lerp(this.armL.rotation.x, -1.15 + q * .42, f); this.armR.rotation.x = lerp(this.armR.rotation.x, -1.15 - q * .42, f); this.armL.rotation.z = lerp(this.armL.rotation.z, .12, f); this.armR.rotation.z = lerp(this.armR.rotation.z, -.12, f); y += Math.abs(Math.sin(u * 11)) * .035 * f; tilt = Math.sin(u * 11) * .07 * f; }
      else if (this.emo === 'strum') { this.armL.rotation.x = lerp(this.armL.rotation.x, -1.3, f); this.armL.rotation.z = lerp(this.armL.rotation.z, -.55, f); this.armR.rotation.x = lerp(this.armR.rotation.x, -.95 + Math.sin(u * 13) * .3, f); this.armR.rotation.z = lerp(this.armR.rotation.z, -.5, f); tilt = Math.sin(u * 5) * .1 * f; sway = Math.sin(u * 5) * .06 * f; }
      else if (this.emo === 'toss') { const a = this.cup ? this.armL : this.armR, q = Math.min(1, u / .5); a.rotation.x = lerp(a.rotation.x, q < .55 ? .9 * q / .55 : .9 - 3 * (q - .55) / .45, f); }
      else if (this.emo === 'water') { this.armR.rotation.x = lerp(this.armR.rotation.x, -1.35, f); this.armR.rotation.z = lerp(this.armR.rotation.z, .1, f); if (this.can) this.can.rotation.x = lerp(1.35, 1.95 + Math.sin(u * 9) * .06, f); }
    }
    this.legL.rotation.x -= bend; this.legR.rotation.x -= bendR; this.trunk.rotation.y = spin; this.trunk.rotation.z = sway;
    this.trunk.position.y = y + st * .16; this.trunk.scale.set(1, sq, 1); this.trunk.rotation.x = k * .1 * (1 - st) + bow;
    this.head.rotation.z = tilt + s * .035 * k; this.head.rotation.x = -k * .06 + this.readK * .2;
    this.blink -= dt; if (this.blink < 0) this.blink = 2.2 + Math.random() * 3.6;
    this.eyes.scale.y = this.blink < .13 ? .12 : 1;
  }
  dispose() { this.clear(); this.root.removeFromParent(); }
}
MV.Avatar = Avatar;

/* 물뿌리개 */
MV.wateringCan = () => { const g = new T.Group(), k = new Kit(), c = '#3aa59d'; k.add(cyl(.13, .15, .22, 18), c, { y: .02, top: '#66c5ba' }); k.add(torus(.13, .016, 8, 20), '#fff3dc', { y: .13, rx: Math.PI / 2 }); k.add(torus(.1, .018, 8, 16, Math.PI), '#fff3dc', { y: .13, rz: 0 }); k.add(cyl(.022, .035, .27, 10), c, { y: .07, z: .2, rx: .95 }); k.add(cyl(.06, .03, .05, 14), '#fff3dc', { y: .16, z: .32, rx: .95 }); g.add(k.mesh()); g.position.set(0, -.36, .1); g.rotation.x = 1.35; return g; };

/* 음료 잔 */
MV.makeCup = m => {
  const g = new T.Group(), k = new Kit(), w = '#fffdf6';
  if (m.cup === 'ice') {
    const glass = new T.Mesh(cyl(.105, .08, .3, 18), new T.MeshLambertMaterial({ color: '#dff4ff', transparent: true, opacity: .38, depthWrite: false })); glass.position.y = .15; glass.userData.keep = 1; g.add(glass);
    k.add(cyl(.093, .072, .22, 16), m.drink, { y: .125 }); k.add(rbox(.06, .06, .06, .012, 1), '#dff4ff', { x: .03, y: .235, rx: .4, ry: .5 }); k.add(rbox(.055, .055, .055, .012, 1), '#eefaff', { x: -.035, y: .24, z: .02, ry: 1 }); k.add(cyl(.01, .01, .26, 6), '#ff6f59', { x: .045, y: .29, z: -.02, rz: -.2 });
  } else {
    const r = m.cup === 'demi' ? .095 : .125, h = m.cup === 'demi' ? .13 : .17;
    k.add(cyl(r, r * .72, h, 20), '#efe9dc', { y: h / 2, top: w }); k.add(torus(r * .45, .018, 8, 14), w, { x: r * 1.12, y: h * .52 }); k.add(cyl(r * .9, r * .9, .012, 18), m.drink, { y: h - .002 });
    k.add(cyl(r * 1.55, r * 1.2, .02, 20), w, { y: 0 });
    if (m.cup === 'cocoa') { k.add(torus(r * .8, .012, 6, 20), '#e0503c', { y: h * .3, rx: Math.PI / 2 }); [[.03, .035, '#fffaf0', .4], [-.045, .01, '#ffd3de', -.3], [.005, -.05, '#fffaf0', .9]].forEach(([x, z, c, ry]) => k.add(rbox(.058, .046, .058, .016, 1), c, { x, y: h + .018, z, ry })); }
    if (m.cup === 'foam') k.add(ball(1, 16, 8), '#fff8ea', { y: h, sx: r * .9, sy: .05, sz: r * .9 });
    if (m.cup === 'cream') { k.add(ball(1, 14, 8), '#fffaf0', { y: h + .015, sx: r * .85, sy: .06, sz: r * .85 }); k.add(cone(.05, .09, 12), '#fffaf0', { y: h + .085 }); k.add(ball(.018, 8, 6), '#6b3d26', { x: .04, y: h + .06, z: .03 }); }
  }
  g.add(k.mesh()); return g;
};
})();
