/* 동물 친구의 모습: 털 색 여섯 가지, 머리 장식 열 가지, 장식 색 여덟 가지. 모습은 [털 색, 장식, 장식 색] 세 숫자로 적습니다.
 * ROLE: 모양에 쓴 색을 역할별로 묶은 것(걷는 모습 pals.js와 쉬는 모습 shop2.js의 색을 함께 적습니다)
 * COAT: [이름, { 역할: 새 색 }]. 색을 배열로 적으면 여러 마리가 하나씩 나누어 씁니다. 첫 번째는 원래 색입니다. */
(() => {
const MV = window.MV, T = window.THREE; if (!T) return; const { Kit, ball, cone, cyl, caps, torus, rbox } = MV, PI = Math.PI, TAU = PI * 2, S = Math.sin, K = Math.cos;
const ROLE = {
  catnap: { a: '#f0a050 #f0a55b', b: '#ffc27a #ffc98c', s: '#d9803a #d98438', w: '#fff3dc #fff3e0' },
  puppy: { a: '#fff3dc', b: '#fffaf0', p: '#c98a4b #b9743c #e0a465 #c98a55' },
  hamster: { a: '#e0a465 #f3c48a', b: '#f3c48b #ffdcae', e: '#c98a4b #e8a46a', w: '#fff3dc #fff6e6', o: '#ff9ab4 #ffc145', q: '#ffe08a' },
  rabbit: { a: '#cf9a66', b: '#ecc595', r: '#b98350', e: '#ffb9c6', w: '#fff4e2' },
  turtle: { a: '#3f8f5a #4f9a5b', b: '#6fbf73 #7cc46f', p: '#8fd48a #a9dc82', g: '#9ed089 #a9d892 #8cc56a', h: '#c4e8ab', r: '#e8c987 #d8c07a' },
  parrot: { a: '#e8475a #ef5b4c #d9472f', b: '#ff7a7a', y: '#ffd06a #ffd86b', u: '#4f86e8', v: '#59b86c #7bc96f', q: '#ffc83d #ffc145' },
  chicks: { a: '#ffd24a #ffd84f', b: '#ffe27a #ffe98a', w: '#ffc93a' },
  hedge: { a: '#7a5238 #8a5f45', s: '#a9714b #a87a58', p: '#8f5a3d #6b4630', f: '#f3dcae #f4dcb8 #e8c9a0', e: '#e0b98a #d9b48c' },
  ducks: { a: '#ffffff #fffffd', h: '#fffffe', w: '#eef2f4', c: '#ffd24a #ffd84f', b: '#ffe27a', q: '#ffc93a' },
  snail: { k: '#f3d0a0 #f4dcb8', s: '#e8864c #e88f5a', p: '#f5b27a #f7b27a', o: '#4fb7a6', q: '#7fd8c8', w: '#ff6f59' },
  pengui: { a: '#33424f #3a4d63', b: '#4a5c6b', s: '#e8475a #ff6f59' },
  alpaca: { a: '#fdf0d8 #fff3e2', b: '#fffaf0', c: '#ffe9cf', l: '#fff3dc', f: '#f3dcc0 #f0cfa8', h: '#a98a6a', s: '#ff6f59' },
  piggy: { a: '#f7a3bf #ffb3c4', b: '#ffc4d6 #ffd0da', d: '#f28fb0 #ff91aa', h: '#c96a86', n: '#b0506e #c9506d' },
  hive: { a: '#ffc83d #ffc145', b: '#ffe07a' },
  jelly: { a: '#f58bb0', m: '#a8426e', k: '#ff6f9a', b: '#cdb9f2', c: '#8dffd6' },
  fish: { a: '#ff5a3c', b: '#ffb52e', c: '#ff8f6b' },
};
const ONE = (a, b, w) => ({ a, b, w: w || a }), PIG = (a, b, d, h, n) => ({ a, b, d, h, n }), RAIN = ['#ff8a8a', '#ffc860', '#8fd97a', '#7cc4f5', '#b79af0', '#f79ac4'], RAIN2 = ['#ffb3b0', '#ffe09a', '#bdeea9', '#b3dffb', '#d6c5fa', '#fcc6df'];
const COAT = {
  catnap: [['치즈'], ['고등어', { a: '#98a2ae', b: '#c3cbd4', s: '#5f6976', w: '#f7f9fb' }], ['눈처럼 하양', { a: '#f6f2ea', b: '#ffffff', s: '#ece5d8', w: '#ffffff' }], ['초코', { a: '#a8764f', b: '#cb9a72', s: '#7d5335', w: '#f3dfc6' }], ['까망', { a: '#5a6070', b: '#7c8394', s: '#5a6070', w: '#ffffff' }], ['딸기 우유', { a: '#f6b6c4', b: '#ffd6df', s: '#e88fa4', w: '#fff5f7' }]],
  puppy: [['우유와 갈색 점'], ['초코', { a: '#b98058', b: '#dcae88', p: '#7f4f31' }], ['황금', { a: '#f3c67e', b: '#ffe5b4', p: '#d99a4a' }], ['우유와 까만 점', { a: '#ffffff', b: '#ffffff', p: '#565d6e' }], ['구름 회색', { a: '#c5ced8', b: '#eef2f6', p: '#8592a1' }], ['까망', { a: '#646b7c', b: '#9299a9', p: '#474d5c' }]],
  hamster: [['골든'], ['하양', { a: '#fbf6ee', b: '#ffffff', e: '#f3bcc0', w: '#ffffff', o: '#7cc4f5', q: '#b3dffb' }], ['회색', { a: '#a7b0bb', b: '#ccd3db', e: '#8791a0', w: '#f7f9fb', o: '#ffc145', q: '#ffe08a' }], ['초코', { a: '#a8764f', b: '#c99a74', e: '#7d5335', w: '#f3dfc6', o: '#8fd97a', q: '#bdeea9' }], ['크림', { a: '#f5dcb0', b: '#fff0d2', e: '#e6bd86', w: '#fffaf0', o: '#b79af0', q: '#d6c5fa' }], ['복숭아', { a: '#f9b8a6', b: '#ffd9cd', e: '#ea8f7c', w: '#fff3ee', o: '#5cc8b4', q: '#a9e6da' }]],
  rabbit: [['밤색'], ['눈처럼 하양', { a: '#f8f3ea', b: '#ffffff', r: '#f1e9dc', w: '#ffffff' }], ['회색', { a: '#a3acb8', b: '#cbd2da', r: '#8791a0', w: '#f7f9fb' }], ['까망', { a: '#5a6070', b: '#7f8797', r: '#474d5c', e: '#f0a3b4', w: '#eceff3' }], ['크림', { a: '#f3dcb2', b: '#fff1d6', r: '#e3c592', w: '#fffaf0' }], ['딸기 우유', { a: '#f8bccb', b: '#ffdce5', r: '#ef9fb4', e: '#fff0f4', w: '#fff8fa' }]],
  turtle: [['숲 초록'], ['바다 파랑', { a: '#2f78b8', b: '#5fb0e6', p: '#a6dcf8', g: '#8fd3c8', h: '#c2efe6', r: '#f0dca6' }], ['벚꽃', { a: '#d9688c', b: '#f59ab4', p: '#ffcbd9', g: '#a9d892', h: '#d2f0bd', r: '#fff0dc' }], ['포도', { a: '#6f55b5', b: '#9d84de', p: '#cbb9f7', g: '#a5d79a', h: '#cdeec2', r: '#ead9b0' }], ['단풍', { a: '#c9562f', b: '#ef8a4e', p: '#ffc37a', g: '#c7cf7c', h: '#e6ecab', r: '#f3dcae' }], ['꿀밤', { a: '#8a5a34', b: '#bd8a52', p: '#e9c283', g: '#b9c98a', h: '#dbe6b5', r: '#f3dcae' }]],
  parrot: [['빨강'], ['파랑', { a: '#3f7fe0', b: '#7fb2f7', y: '#ffd24a', u: '#2f9f86', v: '#7bd0a8', q: '#ffe27a' }], ['초록', { a: '#4aa85a', b: '#8ad68a', y: '#e6f08a', u: '#e8475a', v: '#ffc145', q: '#ff8a5c' }], ['하양', { a: '#fbf8f2', b: '#ffffff', y: '#fff6d8', u: '#f3efe6', v: '#ffffff', q: '#ffd24a' }], ['분홍', { a: '#ee7fa6', b: '#ffb6cd', y: '#fff0f4', u: '#b9c3d0', v: '#dbe2ea', q: '#ff6f9a' }], ['보라', { a: '#8a68d6', b: '#b89ef0', y: '#ffe08a', u: '#3fb0c8', v: '#8fe0dc', q: '#f79ac4' }]],
  chicks: [['노랑'], ['하양', ONE('#fdf8ec', '#ffffff', '#f3ead6')], ['초코', ONE('#b0805a', '#d3a883', '#96673f')], ['분홍', ONE('#f9a9c0', '#ffd0dc', '#f08aa8')], ['하늘', ONE('#8cc8f0', '#bfe3fb', '#6fb2e0')], ['세 가지 색', ONE(['#ffd24a', '#8cc8f0', '#f9a9c0'], ['#ffe27a', '#bfe3fb', '#ffd0dc'], ['#ffc93a', '#6fb2e0', '#f08aa8'])]],
  hedge: [['밤색'], ['눈꽃', { a: '#d9cfc2', s: '#f7f1e6', p: '#e6dccb', f: '#fff6e6', e: '#ecd2b0' }], ['회색', { a: '#6f7987', s: '#a2acb9', p: '#8791a0', f: '#f0ece4', e: '#cfc6ba' }], ['딸기', { a: '#c9566f', s: '#f08aa0', p: '#dd6f88', f: '#fff0e6', e: '#f7c3b8' }], ['민트', { a: '#3f9a8a', s: '#7fd0be', p: '#5cb8a6', f: '#fbf3dc', e: '#e6d2a4' }], ['밤하늘', { a: '#4d4a8a', s: '#8b86cf', p: '#6a66b0', f: '#f6ead6', e: '#dcc7a6' }]],
  ducks: [['하양'], ['청둥오리', { a: '#c0a184', h: '#2f8f6a', w: '#9c7d62', c: '#e0bd7a', b: '#f0d79c', q: '#c49a58' }], ['초코', { a: '#a8764f', h: '#b98a64', w: '#8a5d3a', c: '#e9c283', b: '#f7dcae', q: '#d2a35e' }], ['분홍', { a: '#ffc2d3', h: '#ffd3df', w: '#f7a6bd', c: '#ffe0e8', b: '#fff0f4', q: '#ffc2d3' }], ['하늘', { a: '#a9d8f5', h: '#c4e6fa', w: '#86c2e8', c: '#d8effc', b: '#ecf8ff', q: '#a9d8f5' }], ['알록달록 아기들', { c: ['#ffd24a', '#8cc8f0', '#f9a9c0'], b: ['#ffe27a', '#bfe3fb', '#ffd0dc'], q: ['#ffc93a', '#6fb2e0', '#f08aa8'] }]],
  snail: [['귤'], ['딸기', { s: '#e0506c', p: '#ff97a8', o: '#ff9ab4', q: '#ffc8d6', w: '#fff0c2' }], ['포도', { s: '#7a5cc4', p: '#b79af0', o: '#8f6ad1', q: '#cdb9f2', w: '#ffc145' }], ['바다', { s: '#2f78b8', p: '#7cc4f5', o: '#4f86e8', q: '#a6cdf0', w: '#ffc145' }], ['풀잎', { s: '#4a9a4a', p: '#a3dc7a', o: '#ffc145', q: '#ffe08a', w: '#5cb04f' }], ['무지개', { s: RAIN, p: RAIN2, o: '#ff8a5c', q: '#ffc09a', w: '#4f86e8' }]],
  pengui: [['남색'], ['아기 회색', { a: '#a9b4c0', b: '#d0d8e0', s: '#4f86e8' }], ['하늘', { a: '#5fa8dc', b: '#96cdf2', s: '#ffc145' }], ['초코', { a: '#7d5539', b: '#a87c5a', s: '#5cb04f' }], ['포도', { a: '#6f58b0', b: '#9a84d6', s: '#f79ac4' }], ['분홍', { a: '#e87f9f', b: '#f9aec4', s: '#2c918b' }]],
  alpaca: [['크림'], ['초코', { a: '#a8764f', b: '#c0916b', c: '#9a6a45', l: '#a8764f', f: '#dcb48e', h: '#5d3a22', s: '#ffc145' }], ['구름 회색', { a: '#c3ccd6', b: '#dfe5eb', c: '#b4bec9', l: '#c3ccd6', f: '#f3efe8', h: '#7f8a97', s: '#4f86e8' }], ['솜사탕', { a: '#ffc2d3', b: '#ffdbe5', c: '#ffb0c6', l: '#ffc2d3', f: '#fff0e6', h: '#d9849c', s: '#5cc8b4' }], ['하늘', { a: '#b4dcf5', b: '#d6eefc', c: '#a0d0ee', l: '#b4dcf5', f: '#fff3e2', h: '#6f9cc0', s: '#ff8a5c' }], ['민트', { a: '#b2e6d4', b: '#d6f6ea', c: '#9cdac4', l: '#b2e6d4', f: '#fff3e2', h: '#5fa88e', s: '#f58bb0' }]],
  piggy: [['분홍'], ['하양', PIG('#fbf1ea', '#ffffff', '#f7c3c9', '#d9a5a8', '#c97f86')], ['초코', PIG('#b0805f', '#cfa283', '#c9967c', '#7a5238', '#7a4a38')], ['살구', PIG('#fbbf8f', '#ffdcbc', '#f59f72', '#c9744a', '#b8593a')], ['라벤더', PIG('#c3aef0', '#dfd2fb', '#aa8fe2', '#7d62b8', '#6a4fa6')], ['까망', PIG('#6a7080', '#8d94a4', '#f0a3b4', '#4a5060', '#a85a6e')]],
  hive: [['노랑'], ['분홍', { a: '#f797b6', b: '#ffc8d8' }], ['하늘', { a: '#7cc4f5', b: '#b8e2fb' }], ['민트', { a: '#7fd8b8', b: '#bdf0de' }], ['포도', { a: '#b196ee', b: '#d9c9fb' }], ['세 가지 색', { a: ['#ffc83d', '#7cc4f5', '#f797b6'], b: ['#ffe07a', '#b8e2fb', '#ffc8d8'] }]],
  jelly: [['분홍'], ['바다', { a: '#6fb8f5', m: '#2f6cb0', k: '#ff9fb0', b: '#8de0ff', c: '#a6c8ff' }], ['라벤더', { a: '#b196f0', m: '#6a4fb0', k: '#ff9fc0', b: '#f0b0e0', c: '#a6b8ff' }], ['민트', { a: '#74dcc0', m: '#2f8f78', k: '#ff9fb0', b: '#a8f0a0', c: '#8de8ff' }], ['레몬', { a: '#ffd95c', m: '#b88a1e', k: '#ff9a7a', b: '#ffc08a', c: '#fff0a0' }], ['귤', { a: '#ff9f6b', m: '#b0502a', k: '#ff6f7a', b: '#ffcf70', c: '#ff9fb0' }]],
  fish: [['금빛'], ['바다', { a: '#2f7fe0', b: '#4fc4e0', c: '#8fa8f7' }], ['벚꽃', { a: '#f0608c', b: '#ff9fbf', c: '#ffd0de' }], ['포도', { a: '#7a5cd0', b: '#b48af0', c: '#e08fd8' }], ['풀빛', { a: '#2f9f6a', b: '#8fcf4a', c: '#4fc8a8' }], ['세 가지 색', { a: '#ff5a3c', b: '#ffd23c', c: '#3f8ff0' }]],
};
const COLORS = [['빨강', '#ff6f59'], ['노랑', '#ffc83d'], ['초록', '#5cb04f'], ['청록', '#2c918b'], ['파랑', '#4f86e8'], ['보라', '#8f6ad1'], ['분홍', '#f58bb0'], ['하양', '#ffffff']];
/* 머리 장식: 머리 반지름을 1로 보고 그립니다. y 0이 머리 꼭대기, 앞이 +z */
const star = r => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 + PI / 2, q = i % 2 ? r * .5 : r; s[i ? 'lineTo' : 'moveTo'](K(a) * q, S(a) * q); } s.closePath(); return new T.ExtrudeGeometry(s, { depth: r * .3, bevelEnabled: true, bevelSize: r * .12, bevelThickness: r * .1, bevelSegments: 2 }).translate(0, 0, -r * .15); };
const HATS = [['없음'],
  ['리본', (k, c, d) => { [-1, 1].forEach(s => { k.add(ball(1, 14, 10), c, { x: s * .42, y: .24, sx: .36, sy: .27, sz: .16, rz: s * .3 }); k.add(ball(1, 10, 7), d, { x: s * .3, y: .2, z: .1, sx: .15, sy: .09, sz: .08, rz: s * .3 }); }); k.add(ball(1, 12, 9), d, { y: .2, z: .06, sx: .15, sy: .17, sz: .16 }); }],
  ['꽃', (k, c) => { k.at(.28, .1, .22, 0, 1, k => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6; k.add(ball(1, 10, 7), c, { x: K(a) * .27, y: .16 + S(a) * .14, z: .1 - S(a) * .22, sx: .2, sy: .12, sz: .2, rx: .55 }); } k.add(ball(1, 12, 9), c === '#ffc83d' ? '#fffaf0' : '#ffc83d', { y: .22, z: .15, sx: .16, sy: .13, sz: .16 }); }); k.add(ball(1, 9, 6), '#5cb04f', { x: -.1, y: .1, z: .22, sx: .22, sy: .06, sz: .12, rz: -.3 }); }],
  ['밀짚모자', (k, c) => { k.add(cyl(1.12, 1.16, .07, 28), '#f3d68e', { y: .02 }); k.add(ball(1, 22, 14), '#f7dfa0', { y: .06, sx: .68, sy: .6, sz: .68 }); k.add(cyl(.69, .71, .17, 26), c, { y: .16 }); k.add(torus(1.13, .05, 6, 30), '#e2bd6a', { y: .02, rx: PI / 2 }); }],
  ['털모자', (k, c, d) => { k.add(ball(1, 22, 14), c, { y: .02, sx: .84, sy: .78, sz: .84, top: d }); k.add(torus(.78, .17, 9, 28), '#fffaf0', { y: .02, rx: PI / 2 }); k.add(ball(.25, 12, 9), '#fffaf0', { y: .88 }); }],
  ['고깔모자', (k, c) => { k.add(cone(.56, 1.25, 24), c, { y: .6 }); [[.2, .5], [2.2, .42], [4.1, .55], [1.2, .85], [3.3, .88], [5.3, .28]].forEach(([a, y]) => { const r = .56 * (1 - (y + .02) / 1.25); k.add(ball(.075, 8, 6), c === '#ffffff' ? '#f58bb0' : '#fffaf0', { x: S(a) * r, y, z: K(a) * r }); }); k.add(torus(.55, .07, 7, 24), '#fffaf0', { y: 0, rx: PI / 2 }); k.add(ball(.17, 12, 9), c === '#ffc83d' ? '#ff6f59' : '#ffc83d', { y: 1.26 }); }],
  ['왕관', (k, c) => { k.add(cyl(.58, .54, .24, 26), '#ffc83d', { y: .12, top: '#ffe08a' }); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; k.add(cone(.17, .4, 5), '#ffc83d', { x: S(a) * .5, y: .4, z: K(a) * .5, top: '#ffe9a8' }); k.add(ball(.075, 9, 7), c, { x: S(a) * .5, y: .62, z: K(a) * .5 }); k.add(ball(.07, 8, 6), c, { x: S(a) * .58, y: .13, z: K(a) * .58 }); } }],
  ['베레모', (k, c, d) => { k.add(ball(1, 24, 14), c, { x: .1, y: .12, sx: .98, sy: .34, sz: .92, rz: -.16, top: d }); k.add(torus(.6, .08, 7, 26), c, { y: -.02, rx: PI / 2 }); k.add(caps(.05, .12), c, { x: .13, y: .5, rz: -.2 }); }],
  ['새싹', (k, c, d) => { k.add(caps(.055, .3), '#7cc46f', { y: .18 }); [-1, 1].forEach(s => k.add(ball(1, 14, 9), c === '#ff6f59' ? '#5cb04f' : c, { x: s * .32, y: .5, sx: .34, sy: .09, sz: .2, rz: s * .5, top: c === '#ff6f59' ? '#a3dc7a' : d })); }],
  ['학사모', (k, c) => { k.add(cyl(.64, .68, .3, 24), c, { y: .06 }); k.add(rbox(1.5, .09, 1.5, .03), c, { y: .27, ry: .78 }); k.add(ball(.08, 8, 6), '#ffc83d', { y: .34 }); k.add(caps(.03, .5), '#ffc83d', { x: .42, y: .33, z: .3, rz: PI / 2, ry: -.6 }); k.add(cone(.09, .3, 8), '#ffc83d', { x: .74, y: .14, z: .52 }); }],
  ['별', (k, c, d) => { k.add(star(.44), c, { x: .1, y: .4, z: .06, rx: -.2, rz: -.12, top: d }); k.add(caps(.045, .1), '#fffaf0', { x: .06, y: .02 }); }],
];
/* 집에서 쉬는 모습의 머리 자리: [부분 이름, x, y, z, 머리 반지름, 바라보는 쪽] */
const E = PI / 2, SIT = {
  catnap: [['cat', -.24, .243, .11, .13]], puppy: [['dog', 0, .865, .07, .185]], hamster: [['ham', .12, .118, 0, .085, E]], rabbit: [['bn', 0, .645, .17, .11]], turtle: [['hd', .13, .136, 0, .085, E]], parrot: [['bird', 0, .52, .02, .105]], chicks: [1, 1.1, .9].map((s, i) => ['c' + i, 0, .308 * s, .05 * s, .076 * s]), hedge: [['hg', 0, .262, .19, .1]], ducks: [1, .56, .56, .56].map((s, i) => ['d' + i, 0, .343 * s, .118 * s, .066 * s]), snail: [['sn', .31, .315, 0, .07, E]], pengui: [['pg', 0, .765, 0, .165]], alpaca: [['al', 0, 1.47, .38, .13]], piggy: [['pig', 0, .515, .19, .165]], hive: [0, 1, 2].map(i => ['b' + i, 0, .026, .063, .034]), jelly: [1, .8, .65].map((s, i) => ['j' + i, 0, .135 * s, 0, .12 * s]), fish: [1.15, .95, .8].map((s, i) => ['f' + i, .035 * s, .06 * s, 0, .046 * s, E]),
};
const shade = (c, u) => '#' + new T.Color(c).lerp(new T.Color('#ffffff'), u).getHexString(), int = (v, m) => Math.min(m, Math.max(0, Math.trunc(+v) || 0));
const WORD = { turtle: '등딱지 색', parrot: '깃털 색', chicks: '깃털 색', ducks: '깃털 색', pengui: '깃털 색', hedge: '가시 색', snail: '껍데기 색', hive: '몸 색', jelly: '몸 색', piggy: '몸 색', fish: '비늘 색' }; MV.coatWord = id => WORD[id] || '털 색';
MV.COATS = COAT; MV.HATS = HATS.map(h => h[0]); MV.HATC = COLORS;
MV.petLook = l => Array.isArray(l) ? [int(l[0], 5), int(l[1], HATS.length - 1), int(l[2], COLORS.length - 1)] : [0, 0, 0];
MV.petLookOf = (h, id) => MV.petLook(h?.pets?.[id]?.l);
/* 모습 이름표(같은 모습이면 그림과 모양을 함께 씁니다) */
MV.petLookKey = l => { const [c, a, k] = MV.petLook(l); return `${c}.${a}.${a ? k : 0}`; };
/* 그 털 색으로 모양 만들기 */
MV.inCoat = (id, l, fn) => { const m = COAT[id]?.[MV.petLook(l)[0]]?.[1], was = MV.dyes; let D = null; if (m) { D = {}; for (const r in m) for (const c of (ROLE[id][r] || '').split(' ')) if (c) D[c] = m[r]; } MV.dyes = D; try { return fn(); } finally { MV.dyes = was; MV.mem = 0; } };
/* 털 색 단추에 칠할 색 */
MV.coatDots = (id, i) => { const m = COAT[id][i][1] || {}, R = ROLE[id], pick = r => [].concat(m[r] || (R[r] || '').split(' ')[0]), k = { catnap: 'as', puppy: 'ap', hamster: 'ao', rabbit: 'ar', turtle: 'ag', parrot: 'au', ducks: 'ac', snail: 'sp', pengui: 'as', alpaca: 'as', piggy: 'ad', hedge: 'sf', fish: 'abc', jelly: 'a', hive: 'a', chicks: 'a' }[id]; return [...k].flatMap(r => pick(r)).slice(0, 6); };
/* 장식 하나. r: 머리 반지름 */
MV.makeHat = (l, r) => { const [, a, c] = MV.petLook(l); if (!a) return null; const k = new Kit(), was = MV.dyes, col = COLORS[c][1]; MV.dyes = null; HATS[a][1](k, col, shade(col, col === '#ffffff' ? 0 : .38)); MV.dyes = was; const m = k.mesh(); m.scale.setScalar(r); m.name = 'hat'; return m; };
/* 집에서 쉬는 친구에게 장식 달기 */
MV.sitHats = (g, id, l) => (SIT[id] || []).forEach(([n, x, y, z, r, ry]) => { const h = MV.makeHat(l, r), p = h && g.getObjectByName(n); if (p) { h.position.set(x, y, z); h.rotation.y = ry || 0; p.add(h); } });
/* 창에 쓰는 그림: 장식 하나, 걷는 모습 */
MV.hatShot = (a, k) => MV.shot(`hat:${a}:${a ? k : 0}`, () => MV.makeHat([0, a, k], 1), 108, 90, .3);
MV.palShot = (id, l, w = 180, h = 150) => MV.shot(`pal:${id}:${MV.petLookKey(l)}:${w}`, () => { const g = new T.Group(); MV.makePal(id, l).m.forEach((m, i, L) => { m.g.position.set(L.length > 1 ? m.side * .8 : 0, 0, -m.back); m.step(id === 'hive' ? .2 : 1.1, 0, 99, 0); g.add(m.g); }); return g; }, w, h, .3);
})();
