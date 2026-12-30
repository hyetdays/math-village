/* 귤 농장의 귤: 이름과 모습. 부모는 src/farm.js(MV.CITRUS), 확률은 서버에만 있습니다.
 * c 껍질, t 밝은 쪽, w·h 크기(그림의 100 가운데), k 특별한 모양, d 한 줄 설명. 앞의 14가지는 실제 품종이고, 이름·부모·설명은 2026-12-30에 육성 기관의 자료와 맞춰 보았습니다 */
(() => {
const MV = window.MV, T = window.THREE, PI = Math.PI, TAU = PI * 2, S = Math.sin, K = Math.cos;
const F = MV.CIT = {
  on: { n: '온주밀감', c: '#ff9426', t: '#ffbd66', w: 32, h: 26, d: '겨울에 까먹는 바로 그 귤이에요.' },
  or: { n: '오렌지', c: '#ff8412', t: '#ffb055', w: 31, h: 31, d: '껍질이 단단하고 향이 진해요.' },
  po: { n: '폰칸', c: '#ffa02b', t: '#ffc873', w: 31, h: 28, k: 'loose', d: '껍질이 헐렁해서 잘 까지는 귤이에요.' },
  en: { n: '앙코르', c: '#f0701c', t: '#ffa35a', w: 28, h: 23, d: '다른 귤보다 아주 늦게 익어요.' },
  mu: { n: '머콧', c: '#f58a1f', t: '#ffc06b', w: 29, h: 23, d: '아주 달지만 씨가 많아요.' },
  ki: { n: '기주밀감', c: '#ffb12e', t: '#ffd67c', w: 22, h: 17, d: '작고 씨가 있는 옛날 귤이에요.' },
  cg: { n: '청견', c: '#ffab33', t: '#ffd485', w: 33, h: 29, d: '귤과 오렌지를 섞은 귤이에요. 과즙이 많아요.' },
  sj: { n: '서지향', c: '#ff9a1f', t: '#ffc56a', w: 31, h: 28, d: '청견에 오렌지를 한 번 더 섞은 귤이에요.' },
  jj: { n: '진지향', c: '#ff8a24', t: '#ffb868', w: 32, h: 25, d: '청견에 온주밀감을 한 번 더 섞은 귤이에요.' },
  hb: { n: '한라봉', c: '#ff951f', t: '#ffc166', w: 32, h: 31, k: 'neck', d: '꼭지가 볼록 솟은 귤이에요. 한라산 봉우리를 닮아서 한라봉!' },
  rd: { n: '레드향', c: '#f2601f', t: '#ff9658', w: 37, h: 25, d: '납작하고 붉은빛이 도는 귤이에요.' },
  ce: { n: '구치노쓰 37호', c: '#ff9d2b', t: '#ffc97a', w: 30, h: 25, d: '이름 대신 번호로 불린 귤이에요. 천혜향의 부모랍니다.' },
  ch: { n: '천혜향', c: '#ff8b1a', t: '#ffbf62', w: 34, h: 28, k: 'shine', d: '껍질이 얇고 향이 좋은 귤이에요.' },
  mi: { n: '미니향', c: '#ff9d1c', t: '#ffc862', w: 20, h: 16, d: '탁구공만큼 작은 귤이에요. 우리나라에서 만들었어요!' },
  star: { n: '별귤', c: '#ffd23f', t: '#fff0a0', k: 'star', d: '다섯 번 돌리면 제자리! 72도마다 모양이 겹쳐요.' },
  heart: { n: '하트귤', c: '#ff7a8e', t: '#ffc0ca', k: 'heart', d: '반으로 접으면 딱 겹쳐요.' },
  box: { n: '네모귤', c: '#ff9f3a', t: '#ffc77a', k: 'box', d: '정육면체라서 빈틈없이 쌓을 수 있어요.' },
  donut: { n: '도넛귤', c: '#ff9426', t: '#ffc06b', k: 'donut', d: '가운데에 구멍이 하나! 어디서부터 까야 할까요?' },
  rain: { n: '무지개귤', c: '#ff9426', t: '#ffd070', k: 'rain', d: '여덟 조각의 색이 모두 달라요.' },
  moon: { n: '달귤', c: '#ffd76a', t: '#fff3b8', k: 'moon', d: '밤이 되면 은은하게 빛나요.' },
  snow: { n: '눈꽃귤', c: '#bfe6f7', t: '#ffffff', k: 'snow', d: '눈송이처럼 60도마다 모양이 겹쳐요.' },
  pi: { n: '파이귤', c: '#ff8a24', t: '#ffbd66', k: 'pi', w: 33, h: 31, d: '둘레가 지름의 3.14배쯤! 사실 동그란 귤은 모두 그래요.' },
};
const RAIN = ['#ff6b6b', '#ff9f45', '#ffd93d', '#8fd35c', '#4fc3a1', '#4d96ff', '#6f7fe0', '#b56be0'];
/* 귤 한 알 그림(100 × 100). dim: 아직 못 만난 귤의 그림자, at: 다른 그림 안에 넣을 때의 옮기기 */
let uid = 0; MV.citrusSvg = (i, { dim, at } = {}) => {
  const f = F[i], id = 'cit' + (++uid), s = 'stroke="#8a4a12" stroke-width="2.4"', G = `<defs><radialGradient id="${id}" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="${f.t}"/><stop offset="1" stop-color="${f.c}"/></radialGradient></defs>`, A = `fill="url(#${id})" ${s} stroke-linejoin="round"`, leaf = (x = 50, y = 22) => `<path d="M${x} ${y + 5}V${y - 4}" stroke="#6b8a3a" stroke-width="4" stroke-linecap="round"/><path d="M${x} ${y - 1}q12 -13 25 -6 -9 12 -25 6z" fill="#5fae4b" stroke="#2f6b36" stroke-width="2"/>`; let b = '';
  if (f.k === 'star') { let d = ''; for (let j = 0; j < 10; j++) { const r = j % 2 ? 19 : 37, a = j / 10 * TAU; d += `${j ? 'L' : 'M'}${(50 + S(a) * r).toFixed(1)} ${(56 - K(a) * r).toFixed(1)}`; } b = `<path d="${d}z" ${A} stroke-width="6"/>` + leaf(50, 18); }
  else if (f.k === 'heart') b = `<path d="M50 88C12 62 16 34 34 32q11 -1 16 11 5 -12 16 -11c18 2 22 30 -16 56z" ${A}/>` + leaf(50, 36);
  else if (f.k === 'box') b = `<path d="M50 28L82 43V74L50 90 18 74V43z" ${A}/><path d="M18 43L50 58 82 43M50 58V90" fill="none" ${s}/>` + leaf(50, 38);
  else if (f.k === 'donut') b = `<path fill-rule="evenodd" d="M50 24a33 31 0 1 0 .1 0zM50 46a12 10 0 1 1 -.1 0z" ${A}/>` + leaf(64, 24);
  else if (f.k === 'rain') b = `<circle cx="50" cy="56" r="34" fill="#ff9426" ${s}/>` + RAIN.map((c, j) => { const p = q => `${(50 + S(q) * 28).toFixed(1)} ${(56 - K(q) * 28).toFixed(1)}`; return `<path d="M50 56L${p(j / 8 * TAU + .05)}A28 28 0 0 1 ${p((j + 1) / 8 * TAU - .05)}z" fill="${c}" stroke="#fff6e0" stroke-width="2.4" stroke-linejoin="round"/>`; }).join('');
  else if (f.k === 'moon') b = `<path d="M66 26A34 34 0 1 0 84 72 30 30 0 0 1 66 26z" ${A}/>` + leaf(58, 24);
  else if (f.k === 'snow') { b = `<circle cx="50" cy="57" r="32" ${A} stroke="#5f9fc0"/>`; for (let j = 0; j < 6; j++) b += `<g transform="rotate(${j * 60} 50 57)"><path d="M50 57V34M50 43l-6 -6M50 43l6 -6" stroke="#5fb0d8" stroke-width="3" stroke-linecap="round" fill="none"/></g>`; b += leaf(50, 25); }
  else { const y = 60, { w, h } = f; b = (f.k === 'neck' ? `<path d="M38 ${y - h + 7}q3 -15 12 -15t12 15z" ${A}/>` : '') + `<ellipse cx="50" cy="${y}" rx="${w}" ry="${h}" ${A}/>` + (f.k === 'loose' ? `<path d="M${50 - w * .45} ${y - h * .72}q${w * .45} 9 ${w * .9} 0" fill="none" stroke="#c46f1a" stroke-width="2"/>` : '') + (f.k === 'pi' ? `<text x="50" y="${y + 15}" font-size="44" text-anchor="middle" fill="#fff6dc" stroke="#8a4a12" stroke-width="1" font-family="Georgia,serif">π</text>` : [[-.4, .15], [.1, .45], [.45, .05], [-.12, -.05], [.3, -.35]].map(([a, c]) => `<circle cx="${50 + a * w}" cy="${y + c * h}" r="1.4" fill="#8a4a12" opacity=".35"/>`).join('')) + (f.k === 'shine' ? `<path d="M${50 - w * .6} ${y - h * .2}q4 -12 14 -14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>` : '') + leaf(50, y - h - (f.k === 'neck' ? 6 : 0)); }
  if (dim) b = `<g style="filter:brightness(0) opacity(.2)">${b}</g>`; return at ? `<g transform="${at}">${G}${b}</g>` : `<svg viewBox="0 0 100 100" aria-hidden="true">${G}${b}</svg>`;
};
if (!T) return; const { Kit, ball, cone, cyl, torus, rbox } = MV;
/* 귤 한 알의 3D 모양. 크기는 반지름 0.16쯤, lo: 멀리서 보는 가벼운 모양 */
MV.citrusBall = (k, i, lo) => {
  const f = F[i], m = lo ? [8, 6] : [16, 11], top = { top: f.t }, leaf = (y = .13, x = 0) => { if (!lo) k.add(cyl(.014, .018, .07, 5), '#6b8a3a', { x, y }); k.add(ball(1, 7, 5), '#4a9a45', { x: x + .07, y: y + .03, sx: .085, sy: .018, sz: .045, rz: .35, top: '#8fcf5f' }); };
  if (f.k === 'star' || f.k === 'heart' || f.k === 'moon') { const s = new T.Shape(); if (f.k === 'star') for (let j = 0; j <= 10; j++) { const r = j % 2 ? .1 : .2, a = j / 10 * TAU; j ? s.lineTo(S(a) * r, K(a) * r) : s.moveTo(S(a) * r, K(a) * r); } else if (f.k === 'moon') { s.absarc(0, 0, .19, .75, TAU - .75, false); s.absarc(.13, 0, .13, TAU - 1.65, 1.65, true); } else { s.moveTo(0, -.18); s.bezierCurveTo(-.24, 0, -.2, .17, -.09, .16); s.quadraticCurveTo(-.02, .15, 0, .08); s.quadraticCurveTo(.02, .15, .09, .16); s.bezierCurveTo(.2, .17, .24, 0, 0, -.18); } k.add(new T.ExtrudeGeometry(s, { depth: .1, bevelSize: .035, bevelThickness: .035, bevelSegments: lo ? 1 : 3, curveSegments: lo ? 6 : 12 }), f.c, { z: -.05, ...top }); return leaf(f.k === 'star' ? .2 : .14, f.k === 'moon' ? -.06 : 0); }
  if (f.k === 'box') { k.add(lo ? new T.BoxGeometry(.28, .28, .28) : rbox(.28, .28, .28, .05), f.c, top); return leaf(.16); }
  if (f.k === 'donut') { k.add(torus(.12, .075, lo ? 6 : 10, lo ? 12 : 22), f.c, top); return leaf(.18); }
  if (f.k === 'rain') { RAIN.forEach((c, j) => k.add(new T.SphereGeometry(.17, 3, lo ? 6 : 10, j / 8 * TAU, TAU / 8).toNonIndexed(), c)); return leaf(.17); }
  const w = (f.w || 32) * .0053, h = (f.h || 30) * .0053; k.add(ball(1, ...m), f.c, { sx: w, sy: h, sz: w, ...top }); if (f.k === 'neck') k.add(ball(1, lo ? 6 : 10, lo ? 5 : 8), f.c, { y: h * .95, sx: .07, sy: .07, sz: .07, ...top });
  if (f.k === 'snow') for (let j = 0; j < (lo ? 3 : 6); j++) k.at(0, 0, 0, 0, 1, q => { const a = j * PI / 3; q.add(rbox(.02, .15, .02, .008), '#5fb0d8', { x: S(a) * .09, y: K(a) * .09, z: w * .94, rz: -a }); });
  if (f.k === 'pi') { k.add(rbox(.17, .028, .03, .01), '#fff6dc', { y: .055, z: w * .93 }); [-1, 1].forEach(s => k.add(rbox(.026, .13, .03, .01), '#fff6dc', { x: s * .045, y: -.01, z: w * .96, rz: s * -.08 })); }
  leaf(h + (f.k === 'neck' ? .05 : -.01));
};
})();
