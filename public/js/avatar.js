/* 캐릭터: 생김새 선택지, 3D 모델, 움직임 */
(() => {
const MV = window.MV, T = window.THREE, { Kit, ball, cone, cyl, caps, torus, rbox, lerp } = MV; let plate = null; /* 접시 없이 잔째 내려놓는 것: 카페의 음료, 찜질방의 식혜, 수박 주스 */ const isDrink = MV.isDrink = id => id === 'sikhye' || id === 'melon' || MV.MENU.some(m => m.id === id);
/* 쉬는 동안 바닥에 접시째 내려놓는 간식(찜질방의 달걀). 다른 간식은 잠깐 넣어 둡니다 */ const plated = id => !isDrink(id) && !!MV.SPA && Object.hasOwn(MV.SPA, id || '');
/* 손에 드는 것의 모양: 음료, 간식 */
const inHand = id => { const m = id && MV.MENU.find(v => v.id === id); return m ? MV.makeCup(m) : id && MV.snack?.(id) ? MV.makeSnack(id) : null; };

/* 캐릭터는 [동물, 털 색, 옷 색, 기호, 꾸미기, 옷, 머리, 머리 색]의 번호로 저장됩니다. 옷과 머리(cl, hr, hc)는 옷가게와 미용실에서 고르고, 목록은 wear.js가 넣습니다. 새것은 반드시 맨 뒤에 붙입니다(순서를 바꾸면 모두의 모습이 바뀝니다).
 * 옷에 새기는 기호는 수학 기호만 넣습니다.
 * 개수는 서버의 src/rules.js(LOOKS)와 같아야 합니다. order: 고르는 창에 보이는 순서 */
MV.LOOK = {
  sp: ['곰', '고양이', '토끼', '강아지', '여우', '병아리', '판다', '호랑이', '사자', '돼지', '코알라', '햄스터', '양', '펭귄', '개구리', '다람쥐', '너구리', '젖소', '사슴', '공룡'],
  fur: ['#c98f5a', '#f4d9b0', '#8d6a55', '#f0a35e', '#fff4e4', '#a9b7c9', '#5f6470', '#ffd95e', '#f7b7c2', '#8fd06a', '#46597a', '#b8683a', '#eebd5c', '#8adcc2', '#9fd0f2', '#c0a6ee'],
  top: ['#ff6f59', '#2a9d8f', '#ffc145', '#4f86e8', '#8f6ad1', '#f58bb0', '#6fbf4b', '#33424f', '#fbf3e4', '#d9403f', '#8fd0f5', '#94633f'],
  sym: ['π', '∑', '√', '∞', '＋', 'x²', '△', '없음', '×', '÷', '＝', '%', '∠', 'θ', '∫', '○', '□', '−', '≠', '≥', '∴', 'φ', '∩', '½'],
  acc: ['없음', '안경', '리본', '학사모', '베레모', '헤드폰', '왕관', '밀짚모자', '화관', '별 머리띠', '요리사 모자', '갓', '털모자', '새싹', '선글라스', '목도리', '나비넥타이', '책가방', '날개', '연필', '족두리'],
};
MV.LOOK_ORDER = { sym: [0, 1, 2, 3, 4, 17, 8, 9, 10, 18, 19, 11, 5, 23, 12, 6, 15, 16, 13, 21, 14, 22, 20, 7] };
/* 새 동물을 처음 골랐을 때 어울리는 털 색 */
MV.FUR_OF = { 6: 4, 7: 3, 8: 12, 9: 8, 10: 5, 11: 3, 12: 4, 13: 10, 14: 9, 15: 11, 16: 2, 17: 4, 18: 0, 19: 13 };
/* 마을 식구의 번호: 부엉 점장 90, 수달 91. 사람이 고를 수는 없습니다 */
const OWL = 90, OTTER = 91;
MV.randomLook = () => { const r = n => Math.floor(Math.random() * n), L = MV.LOOK, sp = r(L.sp.length); let sym = r(L.sym.length - 1); if (sym > 6) sym++; return { sp, fur: MV.FUR_OF[sp] !== undefined && Math.random() < .7 ? MV.FUR_OF[sp] : r(L.fur.length), top: r(L.top.length), sym, acc: r(L.acc.length) }; };
MV.cleanLook = a => { const o = {}; for (const k of ['sp', 'fur', 'top', 'sym', 'acc', 'cl', 'hr', 'hc']) { const v = Math.floor(+(a && a[k]) || 0); o[k] = (v >= 0 && v < (MV.LOOK[k]?.length || 0)) || (k === 'sp' && (v === OWL || v === OTTER)) ? v : 0; } return o; };

/* ---------- 옷에 새기는 기호 ----------
 * 글꼴에 없는 글자가 있는 휴대폰에서도 똑같이 보이도록, 글자를 쓰지 않고 100 × 100 칸 안에 직접 그립니다. 고르는 창의 그림도 같은 것을 씁니다.
 * s: 굵은 선, f: 채우기, w: 선 굵기 */
MV.SYM = [
  { s: 'M16 32Q24 24 36 24H86M39 24C39 48 35 68 24 80M66 24V64Q66 80 82 76' }, { s: 'M80 34V20H22L55 50L22 80H80V66' }, { s: 'M12 54L24 48L40 82L56 18H90', w: 12 }, { s: 'M50 50C40 34 32 30 25 30A20 20 0 0 0 25 70C32 70 40 66 50 50C60 34 68 30 75 30A20 20 0 0 1 75 70C68 70 60 66 50 50Z' },
  { s: 'M50 17V83M17 50H83', w: 16 }, { s: 'M14 42L54 84M54 42L14 84M64 25C66 13 86 13 85 27C84 36 70 41 64 50H88', w: 11 }, { s: 'M50 18L86 80H14Z' }, null,
  { s: 'M24 24L76 76M76 24L24 76', w: 16 }, { s: 'M17 50H83', f: 'M50 13A10 10 0 1 0 50.01 13ZM50 67A10 10 0 1 0 50.01 67Z', w: 14 }, { s: 'M18 35H82M18 65H82', w: 15 }, { s: 'M78 18L22 82M29 18A12 13 0 1 0 29.01 18ZM71 56A12 13 0 1 0 71.01 56Z', w: 10 }, { s: 'M76 22L18 78H86M45 78A34 34 0 0 0 38 58', w: 12 },
  { s: 'M50 14C30 14 26 34 26 50C26 66 30 86 50 86C70 86 74 66 74 50C74 34 70 14 50 14ZM27 50H73', w: 12 }, { s: 'M72 22C64 10 54 15 52 32L48 68C46 85 36 90 28 78', w: 13 }, { s: 'M50 17A33 33 0 1 0 50.01 17Z' }, { s: 'M20 20H80V80H20Z' },
  { s: 'M17 50H83', w: 16 }, { s: 'M18 35H82M18 65H82M66 15L34 85', w: 12 }, { s: 'M22 14L79 38L22 62M22 84H79', w: 13 }, { f: 'M50 15A12 12 0 1 0 50.01 15ZM25 59A12 12 0 1 0 25.01 59ZM75 59A12 12 0 1 0 75.01 59Z' },
  { s: 'M50 9V91M50 30C31 30 19 39 19 51C19 65 31 73 50 73C69 73 81 65 81 51C81 39 69 30 50 30Z', w: 12 }, { s: 'M22 84V47C22 8 78 8 78 47V84', w: 14 }, { s: 'M17 24L28 15V47M77 17L25 85M59 63C60 50 82 50 81 62C80 72 66 75 60 87H84', w: 9 },
];
MV.symSvg = i => { const d = MV.SYM[i], w = d.w || 13; return `<svg viewBox="0 0 100 100" aria-hidden="true">${d.s ? `<path d="${d.s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` : ''}${d.f ? `<path d="${d.f}" fill="currentColor"/>` : ''}</svg>`; };
/* 옷 색이 밝으면 짙은 색으로, 어두우면 크림색에 짙은 테두리를 둘러 새깁니다. c: 기호가 놓이는 바탕색, dye: 정해 둔 기호 색 */
const symTex = new Map(), light = hex => { const n = parseInt(hex.slice(1), 16); return .299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255); };
const symbol = (i, c, dye) => {
  const key = `${i}/${c}/${dye || ''}`; if (symTex.has(key)) return symTex.get(key); const bright = light(c) > 182, d = MV.SYM[i];
  const t = MV.canvasTex(256, 256, g => { g.setTransform(2.36, 0, 0, 2.36, 10, 10); g.lineCap = g.lineJoin = 'round'; const S = d.s && new Path2D(d.s), F = d.f && new Path2D(d.f), w = d.w || 13, go = (ink, more) => { g.strokeStyle = g.fillStyle = ink; if (S) { g.lineWidth = w + more; g.stroke(S); } if (F) { g.fill(F); if (more) { g.lineWidth = more; g.stroke(F); } } }; if (!bright) go(shade(c, -.38), 9); go(dye || (bright ? shade(c, -.88) : '#fffdf4'), 0); });
  symTex.set(key, t); return t;
};
const shade = (hex, k) => '#' + new T.Color(hex).lerp(new T.Color(k > 0 ? '#ffffff' : '#2b2233'), Math.abs(k)).getHexString();
const patch = new T.SphereGeometry(1, 16, 14, Math.PI / 2 - .56, 1.12, Math.PI / 2 - .66, 1.08);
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
    const { sp } = look, star = MV.STARWEAR?.[this.starOn ?? -1] || null, acc = (this.towelOn || star) && (MV.hatOn?.(look.acc) || [2, 5, 8, 9, 13].includes(look.acc)) ? 0 : look.acc, wear = (sp < OWL && (star?.wear || MV.clothOf?.[look.cl]?.(MV.LOOK.top[look.top], look))) || null, hair = (sp < OWL && MV.hairOf?.[look.hr]) || null, owl = sp === OWL, ott = sp === OTTER, peng = sp === 13, chick = sp === 5 || owl || peng;
    const fur = ott ? '#8d6647' : owl ? '#9a7352' : MV.LOOK.fur[look.fur], top = MV.LOOK.top[look.top];
    const pale = shade(fur, .62), deep = shade(fur, -.22), furT = shade(fur, .14);
    const inner = '#f6a5a0', beak = '#ff9d2e', wool = sp === 12, skin = wool ? '#f8dcc6' : fur, paw = sp === 6 || sp === 16 ? DARK : sp === 17 ? '#7d5a48' : skin;
    const G = (kit, parent, x, y, z) => { const m = kit.mesh(); m.position.set(x, y, z); parent.add(m); return m; };

    this.trunk = new T.Group(); this.root.add(this.trunk);
    /* 몸통 */
    const b = new Kit();
    const cloth = wear?.body || top; b.add(ball(1, 22, 16), shade(cloth, -.12), { y: .52, sx: .345, sy: .36, sz: .315, top: shade(cloth, .1) });
    b.add(ball(1, 18, 12), wear?.low || shade(top, -.42), { y: .37, sx: .325, sy: .2, sz: .3 });
    b.add(torus(.2, .045, 8, 22), wear?.ring || shade(top, .45), { y: .8, rx: Math.PI / 2 }); wear?.make?.(b);
    if (sp === 0) b.add(ball(.1, 12, 8), fur, { y: .42, z: -.34 });
    if (sp === 1) { b.add(torus(.24, .05, 8, 16, Math.PI * .95), fur, { x: 0, y: .44, z: -.5, ry: Math.PI / 2, rz: -.5 }); b.add(ball(.055, 10, 8), deep, { y: .6, z: -.7 }); }
    if (sp === 2) b.add(ball(.13, 12, 8), pale, { y: .42, z: -.35 });
    if (sp === 3) b.add(caps(.055, .26), fur, { y: .58, z: -.4, rx: -.7 });
    if (sp === 4) { b.add(ball(1, 14, 10), fur, { y: .5, z: -.52, sx: .15, sy: .17, sz: .3, rx: .55 }); b.add(ball(1, 12, 8), '#fff8ee', { y: .66, z: -.76, sx: .1, sy: .11, sz: .13, rx: .55 }); }
    if (ott) { b.add(caps(.13, .3), fur, { y: .3, z: -.46, rx: -1.15 }); b.add(caps(.075, .22), deep, { y: .2, z: -.8, rx: -1.35 }); }
    if (chick) b.add(cone(.12, .24, 10), deep, { y: .46, z: -.38, rx: -1.9, sz: .5 });
    if (owl) { b.add(rbox(.44, .46, .06, .03), '#fffdf4', { y: .46, z: .3, rx: .08 }); b.add(rbox(.2, .13, .04, .02), '#ff6f59', { y: .4, z: .34 }); }
    MV.tailOf[sp]?.(b, { fur, deep, pale, furT });
    MV.wornOf[owl ? 0 : acc]?.(b, { Y: .34, top });
    this.body = G(b, this.trunk, 0, 0, 0); this.skirt = null; if (wear?.skirt) { const k = new Kit(); wear.skirt(k); this.skirt = G(k, this.trunk, 0, .46, 0); }
    if (look.sym !== 7 && !owl && !star) {
      const d = new T.Mesh(patch, new T.MeshLambertMaterial({ map: symbol(look.sym, wear?.chest || cloth, wear?.ink), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
      d.scale.set(.357, .37, .333).multiplyScalar(wear?.lift || 1); d.position.y = .52; this.trunk.add(d);
    }
    /* 머리 */
    this.head = new T.Group(); this.head.position.y = .86; this.trunk.add(this.head);
    const h = new Kit(); const Y = .34;
    h.add(ball(1, 28, 20), skin, { y: Y, sx: .49, sy: .44, sz: .455, top: wool ? skin : furT });
    const ear = fn => [-1, 1].forEach(fn);
    if (sp === 0) ear(s => { h.add(ball(.155, 16, 12), fur, { x: s * .34, y: Y + .34, sz: .6 }); h.add(ball(.09, 12, 8), pale, { x: s * .34, y: Y + .345, z: .065, sz: .5 }); });
    if (sp === 1) ear(s => { h.add(cone(.17, .32, 14), fur, { x: s * .29, y: Y + .43, rz: -s * .32, sz: .6 }); h.add(cone(.1, .2, 12), inner, { x: s * .285, y: Y + .42, z: .06, rz: -s * .32, sz: .5 }); });
    if (sp === 2) ear(s => { h.add(caps(.1, .42), fur, { x: s * .17, y: Y + .66, rz: -s * .13, sz: .62 }); h.add(caps(.055, .36), inner, { x: s * .17, y: Y + .66, z: .045, rz: -s * .13, sz: .5 }); });
    if (sp === 3) ear(s => h.add(caps(.115, .24), deep, { x: s * .47, y: Y + .08, rz: s * .22, sz: .7 }));
    if (sp === 4) ear(s => { h.add(cone(.19, .38, 14), fur, { x: s * .29, y: Y + .44, rz: -s * .3, sz: .6 }); h.add(cone(.075, .15, 12), DARK, { x: s * .328, y: Y + .565, rz: -s * .3, sz: .66 }); h.add(cone(.1, .22, 12), '#fff1de', { x: s * .285, y: Y + .41, z: .065, rz: -s * .3, sz: .5 }); });
    if (ott) ear(s => { h.add(ball(.095, 14, 10), fur, { x: s * .4, y: Y + .25, sz: .65 }); h.add(ball(.05, 10, 8), inner, { x: s * .405, y: Y + .25, z: .05, sz: .5 }); });
    if (sp === 5) [-.3, 0, .3].forEach((a, i) => h.add(caps(.03, .12), furT, { x: a * .16, y: Y + .47, rz: -a * 1.6, s: i === 1 ? 1.15 : 1 }));
    if (owl) ear(s => { h.add(cone(.12, .26, 10), deep, { x: s * .3, y: Y + .4, rz: -s * .5 }); h.add(ball(.165, 18, 12), '#f7e6cf', { x: s * .165, y: Y + .03, z: .345, sz: .5 }); });
    MV.earsOf[sp]?.(h, { Y, ear, fur, furT, pale, deep, inner, skin, bald: !!hair });
    /* 양머리 수건을 쓰면: 부푼 머리는 이마 위쪽을 수건 속에 넣고, 수건을 그만큼 크게 두릅니다 */ const puffy = this.towelOn && { 3: 1.2, 6: 1.05, 9: 1.22, 11: 1.13, 12: 1.04, 13: 1.04, 14: 1.09, 16: 1.34 }[look.hr] || 1, hk = this.towelOn && [3, 6, 9, 14, 16].includes(look.hr) ? { add: (g, c, o = {}) => (o.y - Y > .1 ? h : h.add(g, c, o)) } : h, towelKit = { add: (g, c, o = {}) => { const q = k => (o[k] ?? o.s ?? 1) * puffy; return h.add(g, c, { ...o, x: (o.x || 0) * puffy, y: Y + ((o.y || 0) - Y) * puffy, z: (o.z || 0) * puffy, sx: q('sx'), sy: q('sy'), sz: q('sz') }); } };
    hair?.(hk, { Y, sp, hat: this.towelOn || !!star || !!MV.hatOn?.(acc), cosy: acc === 12, ...MV.hairTone(look, fur) });
    /* 얼굴 */
    if (MV.faceOf[sp]) MV.faceOf[sp](h, { Y, ear, fur, furT, pale, deep, inner, skin });
    else if (chick) { h.add(cone(.085, .17, 14), beak, { y: Y - .06, z: .5, rx: Math.PI / 2, sy: 1, sz: .75 }); }
    else {
      const big = sp === 3 || sp === 4; if (ott) { h.add(ball(1, 18, 12), '#f3dfc2', { y: Y - .14, z: .3, sx: .27, sy: .17, sz: .2 }); ear(s => [-.03, .03].forEach(d => h.add(caps(.007, .17), '#fffaf0', { x: s * .27, y: Y - .11 + d, z: .43, rz: Math.PI / 2 + s * d * 6, ry: s * .5 }))); }
      if (sp === 4) ear(s => h.add(ball(1, 16, 12), '#fff8ee', { x: s * .2, y: Y - .13, z: .27, sx: .2, sy: .17, sz: .17 }));
      h.add(ball(1, 18, 12), sp === 4 ? '#fff8ee' : pale, { y: Y - .115, z: big ? .4 : .37, sx: .175, sy: .125, sz: big ? .17 : .13 });
      h.add(ball(1, 12, 8), sp === 1 || sp === 2 ? '#ef8a8f' : DARK, { y: Y - .06, z: big ? .555 : .492, sx: .052, sy: .036, sz: .034 });
      h.add(torus(.035, .009, 6, 10, Math.PI), DARK, { x: -.034, y: Y - .128, z: big ? .548 : .49, rz: Math.PI });
      h.add(torus(.035, .009, 6, 10, Math.PI), DARK, { x: .034, y: Y - .128, z: big ? .548 : .49, rz: Math.PI });
    }
    if (sp !== 6) ear(s => h.add(ball(1, 12, 8), sp === 9 ? '#ff8296' : '#ff9b8f', { x: s * .3, y: Y - .095, z: .335, sx: .072, sy: .045, sz: .03, ry: s * .7 }));
    /* 꾸미기 */
    const a = owl ? 1 : acc, frog = sp === 14, ex = frog ? .225 : .168, ey = frog ? Y + .4 : Y + .03, ez = frog ? .245 : .425;
    if (a === 1) { ear(s => h.add(torus(.118, .016, 8, 24), owl ? '#d9a13b' : DARK, { x: s * ex, y: ey, z: ez + .037 + (frog ? .06 : 0), ry: s * .2, s: frog ? 1.15 : 1 })); h.add(cyl(.013, .013, frog ? .2 : .1, 8), owl ? '#d9a13b' : DARK, { y: ey + .02, z: ez + .067 + (frog ? .02 : 0), rz: Math.PI / 2 }); }
    MV.hatOf[a]?.(h, { Y, ear, sp, ex, ey, ez }); if (this.towelOn) MV.towelHat?.(towelKit, { Y, sp }); else star?.h(h, Y);
    if (a === 2) { ear(s => h.add(cone(.13, .2, 14), '#ff5d73', { x: .24 + s * .1, y: Y + .43, z: .12, rz: s * Math.PI / 2 - .35, sz: .55 })); h.add(ball(.055, 12, 8), '#ffd166', { x: .24, y: Y + .43, z: .14 }); }
    if (a === 3) { h.add(cyl(.29, .32, .16, 22), '#26324a', { y: Y + .42 }); h.add(rbox(.78, .05, .78, .02), '#26324a', { y: Y + .52, ry: Math.PI / 4 }); h.add(cyl(.012, .012, .28, 6), '#ffd166', { x: .36, y: Y + .39, z: .16 }); h.add(caps(.03, .06), '#ffd166', { x: .36, y: Y + .24, z: .16 }); }
    if (a === 4) { h.add(ball(1, 22, 14), '#c8443c', { x: .06, y: Y + .39, sx: .4, sy: .14, sz: .38, rz: -.18 }); h.add(caps(.022, .06), '#c8443c', { x: .1, y: Y + .55, rz: -.2 }); }
    if (a === 5) { h.add(torus(.49, .035, 8, 26, Math.PI), '#33424f', { y: Y + .03 }); ear(s => h.add(cyl(.14, .14, .1, 20), '#ffc145', { x: s * .5, y: Y, rz: Math.PI / 2 })); }
    G(h, this.head, 0, 0, 0);
    /* 눈: 털이 어둡거나 눈 둘레가 까만 동물은 흰 테를 둘러 또렷하게 */
    const e = new Kit(), rim = sp === 6 || sp === 16 || sp === 17 || (light(fur) < 95 && !peng && !ott && !owl);
    ear(s => { if (frog) e.add(ball(1, 16, 12), '#ffffff', { x: s * ex, z: -.012, sx: .118, sy: .12, sz: .085 }); else if (rim) e.add(ball(1, 14, 10), '#fffaf0', { x: s * ex, z: -.004, sx: .072, sy: .092, sz: .034 }); const f = frog ? .062 : 0; e.add(ball(1, 14, 10), DARK, { x: s * ex, z: f, sx: .056, sy: .075, sz: .035 }); e.add(ball(.02, 8, 6), '#ffffff', { x: s * ex + .016, y: .03, z: .03 + f }); });
    this.eyes = G(e, this.head, 0, ey, ez); this.eyes.castShadow = false;
    /* 팔다리 */
    const limb = (x, y, arm) => {
      const g = new T.Group(); g.position.set(x, y, 0); this.trunk.add(g); const k = new Kit(), s = Math.sign(x);
      if (arm) { if (wear?.sleeve) wear.sleeve(k, s, chick ? deep : paw); else k.add(caps(.082, .17), wear?.arm || (chick ? deep : shade(top, .04)), { y: -.11, rz: 0 }); k.add(ball(.088, 14, 10), paw, { y: -.27 }); }
      else { k.add(cyl(.1, .105, .2, 14), wear?.leg || shade(top, -.42), { y: -.06 }); wear?.foot?.(k); k.add(ball(1, 14, 10), chick ? beak : paw, { y: -.21, z: .035, sx: .115, sy: .08, sz: .15 }); }
      G(k, g, 0, 0, 0); g.userData.s = s; return g;
    };
    this.armL = limb(-.31, .7, true); this.armR = limb(.31, .7, true);
    this.legL = limb(-.15, .29, false); this.legR = limb(.15, .29, false);
    const id = this.cupId; this.cupId = null; this.cup = null; this.hold(id); const fr = this.fruitId; this.fruitId = null; this.fruit = null; this.carryFruit(fr);
    const bk = this.bookId; this.bookId = null; this.book = null; this.carry(bk, this.reading);
    return this;
  }
  /* 찜질방의 양머리 수건(sauna.js). 쓰고 있는 동안 모자와 머리 장식은 잠깐 벗어 둡니다 */
  /* 천문대의 별빛 옷(observatory.js). 입고 있는 동안 원래 옷과 모자는 잠깐 벗어 둡니다. -1이면 벗기 */
  star(i) { if ((this.starOn ?? -1) === i) return; this.starOn = i; this.set(this.look); }
  towel(on) { on = !!on; if (!!this.towelOn === on) return; this.towelOn = on; this.set(this.look); }
  /* 메뉴 id의 음료를 손에 듭니다. null이면 내려놓습니다. */
  hold(id) {
    if (this.cupId === id) return; this.cupId = id;
    if (this.cup) { this.armR.remove(this.cup); this.cup = null; }
    const g = inHand(id); if (!g) { this.cupId = null; return; }
    this.cup = g; this.cup.scale.setScalar(.82); this.cup.position.set(0, -.36, .1); this.cup.rotation.x = 1.25; this.armR.add(this.cup);
  }
  /* 왼손에 든 것: 귤(farm.js)이나, 두 번째 음료와 간식(식혜를 든 채로 산 달걀). 오른손에 든 것과 함께 들 수 있습니다. 책을 안거나 운동하거나 두 손을 쓸 때는 잠깐 넣어 둡니다 */
  get snack() { return this.fruitId?.[0] === '+' ? this.fruitId.slice(1) : null; }   // 귤이 아닌 것은 앞에 +를 붙입니다(도넛 빵과 도넛귤의 이름이 같아서)
  carryFruit(k) { k ||= null; if ((this.fruitId || null) === k) return; const made = !k ? null : k[0] === '+' ? inHand(k.slice(1)) : MV.makeFruit && Object.hasOwn(MV.CIT, k) ? MV.makeFruit(k) : null; if (!made) k = null; this.fruitId = k; if (this.fruit) { this.fruit.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); this.fruit.removeFromParent(); this.fruit = null; } if (!k) return; this.fruit = made; this.fruit.scale.setScalar(.82); this.fruit.position.set(0, -.36, .1); this.fruit.rotation.x = 1.25; this.armL.add(this.fruit); }
  /* 두 손을 써야 할 때(먹기, 운동, 춤): 들고 있던 것을 곁에 내려놓습니다. 매 프레임 부르는 동안만 내려놓고, 부르지 않으면 다시 듭니다.
   * p: 내려놓을 자리 [x, y, z]. 없으면 오른발 옆. 붕어빵 같은 간식은 바닥에 놓지 않고 잠깐 치워 둡니다 */
  get held() { return !!this.cup && this.cup.visible; }
  down(p) {
    if (!this.cup) return; this.cup.visible = false; this.isDown = true; const to = this.root.parent; if (this.table) return this.serve(to); if (!to) return; if (!isDrink(this.cupId)) { if (p && plated(this.cupId)) this.serve(to, false, p); return; }
    if (!this.side || this.side.userData.of !== this.cup || this.side.userData.top || this.side.parent !== to) { this.pick(); const g = this.cup.clone(); g.userData.of = this.cup; g.visible = true; g.scale.setScalar(.9 * this.root.scale.x); const a = this.root.rotation.y, q = this.root.position; g.rotation.set(0, a, 0); g.position.set(...(p || [q.x + Math.cos(a) * .62, q.y, q.z - Math.sin(a) * .62])); to.add(g); this.side = g; } else if (p) this.side.position.set(...p);
  }
  /* 테이블 위에 올려놓기(client/cup.js). table: 놓은 자리 [x, y, z]. 자리를 떠나도 다시 들 때까지 거기 있습니다. 간식은 작은 접시에 담습니다 */
  serve(to, left, at = left ? this.table2 : this.table) {   // left: 왼손에 든 것(table2, side2)
    if (!to) return; const [x, y, z] = at, of = left ? this.fruit : this.cup, was = left ? this.side2 : this.side; if (was && was.userData.of === of && was.userData.top && was.parent === to) { was.position.set(x, y, z); return; }
    left ? this.pick2() : this.pick(); const g = new T.Group(), c = of.clone(), drink = isDrink(left ? this.snack : this.cupId); c.visible = true; c.position.set(0, 0, 0); c.rotation.set(0, drink ? .5 : 0, 0); c.scale.setScalar(drink ? .95 : .8); if (!drink) { plate ||= (() => { const k = new Kit(); k.add(cyl(.2, .13, .025, 26), '#ffffff', { y: .013 }); k.add(torus(.19, .01, 6, 28), '#8fc9e2', { y: .026, rx: Math.PI / 2 }); return k.mesh(); })(); g.add(plate.clone()); }
    const b = new T.Box3().setFromObject(c), s = b.getSize(new T.Vector3()); if (!drink && s.y > Math.max(s.x, s.z) * 1.15) { c.rotation.set(-Math.PI / 2, 0, .4); c.updateMatrixWorld(true); b.setFromObject(c); } c.position.set(-(b.min.x + b.max.x) / 2 * (drink ? 0 : 1), (drink ? .005 : .03) - b.min.y, -(b.min.z + b.max.z) / 2 * (drink ? 0 : 1)); g.add(c); g.userData.of = of; g.userData.top = 1; g.position.set(x, y, z); to.add(g); this[left ? 'side2' : 'side'] = g;
  }
  /* 왼손의 것을 곁에 내려놓기: 누워 쉬는 동안 식혜 옆에 달걀 접시 */
  down2(p) { if (!this.fruit || this.table2 || !plated(this.snack)) return; this.isDown2 = true; this.serve(this.root.parent, true, p); }
  pick() { this.isDown = false; if (this.side) { this.side.removeFromParent(); this.side = null; } }
  pick2() { if (this.side2) { this.side2.removeFromParent(); this.side2 = null; } }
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
  emote(type, stay = false) { if (this.can) { this.armR.remove(this.can); this.can.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); this.can = null; if (this.cup) this.cup.visible = true; } if (this.prop) { this.prop.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); this.prop.removeFromParent(); this.prop = null; this.armL.scale.y = this.armR.scale.y = 1; this.head.scale.set(1, 1, 1); } this.emo = type; this.emoT = 0; this.stay = stay; if (type?.startsWith?.('candy')) { this.prop = MV.candy(+type.slice(5)); this.prop.visible = false; this.trunk.add(this.prop); } if (MV.isEat?.(type)) { this.prop = MV.citrusSnack(type.slice(4)); this.trunk.add(this.prop); } if (type === 'water') { this.can = MV.wateringCan(); this.armR.add(this.can); if (this.cup) this.cup.visible = false; } }
  update(dt, speed, sit) {
    this.t += dt; if (this.side && !this.isDown) this.pick(); this.isDown = false; if (this.cup) this.cup.visible = !this.can; if (this.table && this.cup) this.down(); if (this.table2 && this.fruit) this.serve(this.root.parent, true); else if (this.side2 && !this.isDown2) this.pick2(); this.isDown2 = false;
    if (this.cup && (this.emo === 'dance' || this.emo === 'drum' || this.emo === 'strum' || this.prop)) this.down();   // 두 손으로 하는 몸짓
    const run = Math.min(1, speed / 3); this.pose = lerp(this.pose, run, 1 - Math.exp(-dt * 12)); this.sitK = lerp(this.sitK, sit ? 1 : 0, 1 - Math.exp(-dt * 10));
    /* 우다다 달리기: 빠르면 몸을 앞으로 숙이고 발을 훨씬 빨리 구릅니다 */
    const dash = this.dash = lerp(this.dash || 0, sit ? 0 : Math.min(1, Math.max(0, (speed - 7) / 1.8)), 1 - Math.exp(-dt * 10));
    this.phase += dt * (3.6 + speed * 2.1 + dash * 8) * (run > .05 ? 1 : 0);
    const s = Math.sin(this.phase), k = this.pose, st = this.sitK;
    { const w = .95 + dash * .4; this.legL.rotation.x = lerp(s * w * k, -1.45, st); this.legR.rotation.x = lerp(-s * w * k, -1.45, st); }
    this.armL.rotation.x = -s * (.8 + dash * .75) * k; this.armR.rotation.x = s * (.8 + dash * .75) * k;
    this.armL.rotation.z = -.34 - k * .1 - dash * .22; this.armR.rotation.z = .34 + k * .1 + dash * .22;
    let y = Math.abs(Math.cos(this.phase)) * (.07 + dash * .06) * k + Math.sin(this.t * 2.1) * .008, tilt = 0, bow = dash * .24, spin = 0, sway = s * .05 * dash, bend = 0, bendR = 0, nod = 0, sq = 1 + Math.sin(this.t * 2.1) * .008;
    if (this.held) { this.armR.rotation.x = -1.25 + s * .08 * k; this.armR.rotation.z = -.12; }
    if (this.fruit) { const on = this.fruit.visible = !this.side2 && !this.book && (!this.ridden || this.handy) && !this.prop && !['dance', 'drum', 'strum'].includes(this.emo); if (on) { this.armL.rotation.x = -1.25 - s * .08 * k; this.armL.rotation.z = .12; } }
    this.readK = lerp(this.readK, this.reading ? 1 : 0, 1 - Math.exp(-dt * 8));
    if (this.book) { this.armL.rotation.x = -1.3; this.armL.rotation.z = .42; if (!this.held) { this.armR.rotation.x = -1.3; this.armR.rotation.z = -.42; } }
    if (this.emo) {
      const st2 = this.stay, u = (this.emoT += dt), end = { water: 1.9, peek: 3.6, dance: 9.6, drum: 2.2, strum: 2.4, toss: .9 }[this.emo] || this.prop?.end || (this.prop ? 3.4 : 1.7), f = Math.min(1, u * 6, st2 ? 1 : (end - u) * 6);
      if ((u > end && !st2) || (this.emo === 'dance' && (run > .3 || sit))) this.emote(null);   // 춤추다가 걷거나 앉으면 멈춥니다
      else if (this.emo === 'wave') { const l = this.cup && !this.fruit, a = l ? this.armL : this.armR, d = l ? -1 : 1; a.rotation.x = lerp(a.rotation.x, 0, f); a.rotation.z = lerp(a.rotation.z, d * (2.6 + Math.sin(u * 14) * .32), f); }
      else if (this.emo === 'jump') { y += (st2 ? 1 : Math.abs(Math.sin(u * 7.4))) * .34 * f; if (!this.cup) this.armR.rotation.z = lerp(.34, 2.5, f); this.armL.rotation.z = lerp(-.34, -2.5, f); }
      else if (this.emo === 'bow') { const e = Math.sin(Math.min(1, u / .5) * Math.PI / 2) * f; bow = 1.12 * e; [[this.armL, -1], [this.armR, 1]].forEach(([a, d]) => { if (d > 0 && this.cup) return; a.rotation.x = lerp(a.rotation.x, -1.15, f); a.rotation.z = lerp(a.rotation.z, d * -.42, f); }); }
      else if (this.emo === 'think') { tilt = .24 * f; const a = this.cup ? this.armL : this.armR; a.rotation.x = lerp(a.rotation.x, -2.15, f); a.rotation.z = lerp(a.rotation.z, this.cup ? .35 : -.35, f); }
      /* 웃기: 배를 잡고 몸을 들썩이며, 눈은 꼭 감습니다 */
      else if (this.emo === 'laugh') { const q = Math.abs(Math.sin(u * 12)); y += q * .075 * f; bow = (.08 - .2 * q) * f; nod = -(.16 + .2 * q) * f; tilt = Math.sin(u * 6) * .14 * f; [[this.armL, -1], [this.armR, 1]].forEach(([a, d]) => { if (d > 0 ? this.held : this.fruit?.visible) return; a.rotation.x = lerp(a.rotation.x, -1.28 + q * .16, f); a.rotation.z = lerp(a.rotation.z, d * -.22, f); }); }
      /* 구멍 들여다보기: 허리를 숙이고 한 손을 눈가에 댄 채 이리저리 살핍니다 */
      else if (this.emo === 'peek') { const e = Math.min(1, u / .5), q = e * e * (3 - 2 * e) * f, w = Math.sin(u * 3.4); bow = .74 * q; nod = -.3 * q; sway = w * .09 * q; tilt = w * .2 * q; const l = this.cup && !this.fruit, a = l ? this.armL : this.armR, b = l ? this.armR : this.armL, d = l ? -1 : 1; a.rotation.x = lerp(a.rotation.x, -2.3, f); a.rotation.z = lerp(a.rotation.z, d * -.42, f); if (!(l ? this.held : this.fruit?.visible)) { b.rotation.x = lerp(b.rotation.x, -.75, f); b.rotation.z = lerp(b.rotation.z, d * .1, f); } }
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
      /* 귤 먹기(farm.js) */ else if (this.prop?.tick) tilt = this.prop.tick(this, u);
      /* 뽑은 사탕: 톡 튀어나온 것을 두 손으로 받아서 높이 들어 보입니다 */
      else if (this.prop) {
        const q = Math.max(0, u - .3), up = Math.min(1, Math.max(0, (u - .75) / .35)), e = up * up * (3 - 2 * up) * Math.min(1, Math.max(0, (end - u) * 4)), pop = Math.min(1, q * 5), hop = Math.max(0, Math.sin(Math.min(1, q / .45) * Math.PI)) * .28, Y = lerp(.66, .84, e) + hop, Z = lerp(.5, .64, e), p = this.prop; p.visible = q > 0; p.scale.setScalar(Math.max(.01, pop * lerp(1.1, 1.55, e))); p.position.set(0, Y, Z); p.rotation.set(0, Math.sin(u * 3) * .5 * e, Math.sin(u * 9) * .12); y += Math.abs(Math.sin(u * 7)) * .05 * e;
        [[this.armL, -1], [this.armR, 1]].forEach(([a, d]) => { const x = d * .15 - d * .31, h = Y - hop - .1 - .7, l = Math.hypot(x, h, Z - .06); a.rotation.x = lerp(a.rotation.x, Math.atan2(-(Z - .06), -h), f); a.rotation.z = lerp(a.rotation.z, Math.asin(x / l), f); a.scale.y = lerp(1, Math.min(1.9, l / .29), f); }); tilt = Math.sin(u * 4) * .05 * e;
      }
      else if (this.emo === 'water') { this.armR.rotation.x = lerp(this.armR.rotation.x, -1.35, f); this.armR.rotation.z = lerp(this.armR.rotation.z, .1, f); if (this.can) this.can.rotation.x = lerp(1.35, 1.95 + Math.sin(u * 9) * .06, f); }
    }
    this.legL.rotation.x -= bend; this.legR.rotation.x -= bendR; this.trunk.rotation.y = spin; this.trunk.rotation.z = sway;
    this.trunk.position.y = y + st * .16; this.trunk.scale.set(1, sq, 1); this.trunk.rotation.x = k * .1 * (1 - st) + bow; if (this.skirt) this.skirt.scale.set(1 + .04 * st, 1 - .34 * st, 1 + .22 * st);   // 앉으면 치마가 무릎 위로 퍼집니다
    this.head.rotation.z = tilt + s * .035 * k; this.head.rotation.x = -k * .06 - dash * .16 + this.readK * .2 + nod;
    this.blink -= dt; if (this.blink < 0) this.blink = 2.2 + Math.random() * 3.6;
    this.eyes.scale.y = this.blink < .13 || this.emo === 'laugh' ? .12 : this.squint || 1; this.squint = 0;
  }
  dispose() { this.pick(); this.pick2(); this.clear(); this.root.removeFromParent(); }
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
