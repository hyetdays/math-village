/* 수학 마을 배경 음악
 * 가락, 화음, 악기 소리까지 모두 이 게임을 위해 새로 만든 것입니다. 녹음된 음원이나 남의 곡은 쓰지 않습니다.
 * 이 파일은 화면이 버벅이지 않도록 따로 도는 일꾼(Worker)에서 곡 하나를 통째로 계산해 bgm.js에 넘깁니다.
 *
 * 가락 적는 법: 'E5:2'는 미를 8분음표 2개 길이로, '-:2'는 그만큼 쉼. |로 마디를 나눕니다. */
(() => {
const SR = 32000, TAU = Math.PI * 2;
const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const midi = s => { const m = /^([A-G][#b]?)(\d)$/.exec(s); if (!m) throw new Error('음 이름: ' + s); return PC[m[1]] + 12 * (+m[2] + 1); }, hz = n => 440 * 2 ** ((n - 69) / 12);
const KIND = { '': [0, 4, 7], 6: [0, 4, 7, 9], maj7: [0, 4, 7, 11], 7: [0, 4, 7, 10], m: [0, 3, 7], m7: [0, 3, 7, 10], m6: [0, 3, 7, 9], dim7: [0, 3, 6, 9], sus: [0, 5, 7, 10] };
const chord = s => { const m = /^([A-G][#b]?)(maj7|m7|m6|dim7|sus|m|7|6)?(?:\/([A-G][#b]?))?$/.exec(s); if (!m) throw new Error('화음: ' + s); const r = PC[m[1]]; return { root: r, bass: m[3] ? PC[m[3]] : r, pcs: KIND[m[2] || ''].map(i => (r + i) % 12), fifth: (r + (KIND[m[2] || ''][2])) % 12 }; };

/* ---------- 곡 ---------- */
const SONGS = {
  /* 낮의 마을: 우쿨렐레와 통통 튀는 가락 */
  day: { bpm: 104, beats: 4, swing: .57,
    chords: 'C|G/B|Am7|Em7|Fmaj7|C/E|Dm7|G7| C|G/B|Am7|Em7|Fmaj7|C/E|Dm7 G7|C| F|G|Em7|Am7|Dm7|G7|C|C7| F|Fm6|C/E|A7|Dm7|G7|C|Gsus G7',
    tune: `E5:2 G5:2 E5:1 D5:1 C5:2|D5:3 B4:3 G4:2|C5:2 E5:2 C5:1 B4:1 A4:2|B4:3 G4:3 -:2|A4:2 C5:2 F5:1 E5:1 C5:2|E5:3 C5:3 G4:2|A4:2 D5:2 F5:1 E5:1 D5:2|B4:3 D5:3 -:2|
      E5:2 G5:2 E5:1 D5:1 C5:2|D5:3 B4:3 D5:2|C5:2 E5:2 A5:1 G5:1 E5:2|G5:3 E5:3 -:2|A4:2 C5:2 F5:1 E5:1 C5:2|E5:2 G5:2 E5:2 C5:2|D5:2 F5:1 E5:1 D5:2 B4:2|C5:5 -:3|
      A5:3 G5:1 F5:2 E5:2|G5:3 F5:1 D5:4|G5:3 E5:1 B4:2 D5:2|C5:4 E5:2 -:2|F5:3 E5:1 D5:2 C5:2|B4:2 D5:2 G5:2 F5:2|E5:6 -:2|C5:1 D5:1 E5:1 G5:1 A5:2 G5:2|
      A5:3 C6:1 A5:2 F5:2|G#5:3 F5:1 D5:2 C5:2|G5:3 E5:1 C5:2 E5:2|C#5:2 E5:2 A5:2 G5:2|F5:2 D5:2 E5:1 F5:1 A5:2|G5:2 F5:1 E5:1 D5:2 B4:2|C5:4 E5:1 G5:3|C6:3 -:5` },
  /* 밤의 마을: 오르골 자장가 */
  night: { bpm: 74, beats: 4, swing: .5,
    chords: 'Fmaj7|C/E|Dm7|Am7|Bbmaj7|F/A|Gm7|Csus C7| Fmaj7|C/E|Dm7|Am7|Bbmaj7|Bbm6|F/C C7|F',
    tune: `C5:4 A4:2 C5:2|G4:6 -:2|A4:4 F4:2 A4:2|E4:6 -:2|D5:4 C5:2 A4:2|C5:4 F4:2 A4:2|Bb4:3 A4:1 G4:2 D4:2|G4:5 -:3|
      C5:4 F5:2 E5:2|D5:2 C5:2 G4:4|A4:4 D5:2 C5:2|E5:4 C5:2 -:2|D5:4 F5:2 D5:2|C#5:4 Bb4:2 G4:2|A4:2 C5:2 E5:2 G4:2|F4:6 -:2` },
  /* 수학 카페: 살랑이는 보사노바 */
  cafe: { bpm: 116, beats: 4, swing: .5,
    chords: 'Fmaj7|D7|Gm7|C7|Am7|D7|Gm7 C7|F6| Fmaj7|D7|Gm7|C7|Am7|D7|Gm7 C7|F6| Bbmaj7|Bdim7|Am7|D7|Gm7|C7|F6|C7| Fmaj7|D7|Gm7|C7|Am7|D7|Gm7 C7|F6',
    tune: `A4:3 C5:1 E5:2 D5:2|C5:3 A4:1 F#4:4|Bb4:3 D5:1 F5:2 D5:2|E5:3 Bb4:1 G4:4|C5:2 E5:2 G5:2 E5:2|F#5:3 D5:1 C5:2 A4:2|Bb4:2 D5:2 E5:2 G5:2|F5:3 C5:1 A4:4|
      A4:3 C5:1 E5:2 D5:2|C5:3 A4:1 F#4:2 A4:2|Bb4:3 D5:1 F5:2 D5:2|E5:3 G5:1 E5:4|C5:2 E5:2 G5:3 E5:1|F#5:3 D5:1 A4:4|Bb4:2 D5:2 G5:2 E5:2|F5:5 -:3|
      D5:2 F5:2 A5:3 F5:1|G#5:4 F5:2 D5:2|G5:3 E5:1 C5:4|F#5:2 A5:2 C6:2 A5:2|Bb5:3 A5:1 G5:2 D5:2|E5:2 G5:2 Bb5:2 G5:2|A5:4 F5:4|-:2 G5:2 E5:2 C5:2|
      A4:3 C5:1 E5:2 D5:2|C5:3 A4:1 F#4:4|Bb4:3 D5:1 F5:2 D5:2|E5:3 Bb4:1 G4:4|C5:2 E5:2 G5:2 A5:2|F#5:3 D5:1 C5:4|D5:2 G5:2 E5:2 C5:2|F5:5 -:3` },
  /* 집 안: 포근한 왈츠 */
  home: { bpm: 100, beats: 3, swing: .5,
    chords: 'G|D/F#|Em7|Bm7|C|G/B|Am7|D7| G|D/F#|Em7|G7|C|Cm6|G/D D7 D7|G| C|D|Bm7|Em|Am7|D7|G|G7| C|D|Bm7|E7|Am7|D7|G|D7',
    tune: `B4:2 D5:2 G5:2|F#5:3 E5:1 D5:2|E5:2 G5:2 B5:2|A5:3 F#5:1 D5:2|E5:2 G5:1 E5:1 C5:2|D5:4 B4:2|C5:2 E5:1 D5:1 C5:2|A4:2 D5:4|
      B4:2 D5:2 G5:2|A5:3 G5:1 F#5:2|G5:2 E5:2 B4:2|B4:2 D5:2 F5:2|E5:3 D5:1 C5:2|D#5:3 D5:1 C5:2|B4:2 D5:1 C5:1 A4:2|G4:4 -:2|
      G5:4 E5:2|F#5:4 D5:2|D5:2 F#5:2 A5:2|G5:4 B4:2|C5:2 E5:2 A5:2|F#5:3 E5:1 D5:2|B5:4 G5:2|F5:4 D5:2|
      E5:2 G5:2 C6:2|A5:4 F#5:2|F#5:2 D5:2 B4:2|G#5:4 E5:2|A5:3 G5:1 E5:2|F#5:2 A5:2 C6:2|B5:4 G5:2|A5:2 F#5:2 D5:2` },
  /* 별빛 영화관의 영화 음악 셋. 장면과 박자가 맞도록 되풀이하지 않고 처음부터 끝까지 한 번 나옵니다.
   * 솔솔랜드: 재즈 피아노 왈츠. 한 박자 0.5초라서 춤(한 박자에 60도)과 꼭 맞습니다 */
  film0: { bpm: 120, beats: 3, swing: .6,
    chords: 'Fmaj7|Dm7|Gm7|C7|Am7|Dm7|Gm7|C7| Bbmaj7|Bbm6|Am7|D7|Gm7|C7|Am7|D7| Bbmaj7|C7|Am7|Dm7|Gm7|C7|F6|F6',
    tune: `E5:3 C5:1 D5:2|F5:4 A5:2|G5:3 D5:1 F5:2|E5:6|G5:3 E5:1 A5:2|F5:4 D5:2|Bb5:2 A5:1 F5:1 D5:2|G5:4 -:2|
      D5:2 F5:2 A5:2|G5:3 F5:1 Db5:2|C5:2 E5:2 G5:2|F#5:4 A5:2|Bb5:3 A5:1 G5:2|E5:2 D5:2 Bb4:2|C5:4 E5:2|F#5:2 A5:2 C6:2|
      D6:4 A5:2|Bb5:2 G5:2 E5:2|C6:4 G5:2|A5:2 F5:2 D5:2|Bb4:2 D5:2 G5:2|F5:2 E5:2 G5:2|A5:6|F5:6` },
  /* 삼티: 외롭게 시작해서 하늘로 날아오르는 모험 */
  film1: { bpm: 96, beats: 4, swing: .5,
    chords: 'Am7|Fmaj7|Dm7|G7| C|G/B|Am7|Em7|Fmaj7|C/E|Dm7|G7| C|C',
    tune: `A4:3 C5:1 E5:4|C5:3 A4:1 F4:4|D5:3 C5:1 A4:4|B4:4 D5:2 G5:2|
      G5:3 E5:1 C5:2 G5:2|A5:2 G5:2 D5:4|E5:3 A5:1 C6:2 A5:2|B5:3 G5:1 E5:4|F5:2 A5:2 C6:2 F5:2|G5:3 E5:1 C5:4|D5:2 F5:2 A5:3 G5:1|B5:2 A5:2 G5:2 D5:2|
      C5:2 E5:2 G5:2 C6:2|C6:8` },
  /* 달달나라 여행: 무성 영화를 틀 때 극장에서 치던 것 같은 통통 튀는 피아노 */
  film2: { bpm: 120, beats: 4, swing: .5,
    chords: 'G|G|D7|D7|G|E7|A7|D7| C|C#dim7|G/D|E7|A7|D7|G|D7| G|G',
    tune: `D5:1 G5:2 B5:1 A5:2 G5:2|B5:1 A5:2 G5:1 E5:2 D5:2|F#5:1 A5:2 C6:1 B5:2 A5:2|A5:3 F#5:3 D5:2|D5:1 G5:2 B5:1 D6:2 B5:2|G#5:1 B5:2 D6:1 E6:4|C#6:1 A5:2 G5:1 E5:2 C#5:2|D5:2 F#5:2 A5:4|
      E5:1 G5:2 C6:1 E6:2 C6:2|E6:1 C#6:2 Bb5:1 G5:4|B5:1 D6:2 B5:1 G5:2 D5:2|E5:1 G#5:2 B5:1 D6:4|C#6:2 B5:1 A5:1 G5:2 E5:2|F#5:1 A5:1 C6:2 A5:2 F#5:2|G5:1 B5:2 D6:1 B5:2 G5:2|A5:2 F#5:2 D5:2 F#5:2|
      G5:2 D5:1 B4:1 G4:2 G5:2|G5:2 -:6` },
};
const read = S => {
  const per = S.beats * 2, bars = S.tune.split('|').map(b => b.trim()), chords = S.chords.split('|').map(b => b.trim().split(/\s+/).map(chord)); if (bars.length !== chords.length) throw new Error(`마디 수: ${bars.length}, ${chords.length}`); const notes = [];
  bars.forEach((b, i) => { let at = 0; b.split(/\s+/).forEach(t => { const [p, d] = t.split(':'); if (p !== '-') notes.push({ bar: i, at, d: +d, n: midi(p) }); at += +d; }); if (at !== per) throw new Error(`${i + 1}째 마디 길이: ${at}`); });
  return { per, bars: bars.length, chords, notes };
};

/* ---------- 악기 ---------- 음 하나의 소리를 계산합니다 */
const rnd = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const make = (sec, f) => { const n = Math.ceil(sec * SR), b = new Float32Array(n); f(b, n); const w = Math.min(n, 400); for (let i = 0; i < w; i++) b[n - 1 - i] *= i / w; return b; };
const parts = (sec, f, list, att = .002) => make(sec, (b, n) => list.forEach(([m, a, k]) => { const w = TAU * f * m / SR; if (f * m > SR * .45) return; const e = Math.exp(-k / SR); let g = a; for (let i = 0; i < n; i++) { b[i] += Math.sin(w * i) * g * Math.min(1, i / SR / att); g *= e; } }));
const pluck = (sec, f, bright, loss, seed) => make(sec, (b, n) => {   // 줄 튕기는 소리: 짧은 잡음이 줄을 따라 돌면서 사라집니다
  const r = rnd(seed), P = SR / f - .5, D = Math.floor(P), fr = P - D, c = (1 - fr) / (1 + fr), line = new Float32Array(D + 1); let lp = 0, m = 0; for (let i = 0; i <= D; i++) { lp += (r() * 2 - 1 - lp) * bright; line[i] = lp; m += lp; } m /= D + 1; for (let i = 0; i <= D; i++) line[i] -= m;
  let p = 0, last = 0, ax = 0, ay = 0, h = 0; for (let i = 0; i < n; i++) { const x = line[p], y = (x + last) * .5 * loss; last = x; const q = c * y + ax - c * ay; ax = y; ay = q; line[p] = q; p = (p + 1) % D; h += (x - h) * .5; b[i] = h * Math.min(1, i / 40); }
});
const INST = {
  mar: f => parts(1.1, f, [[1, .8, 5.2], [3.93, .26, 17], [9.2, .07, 45]]),
  bell: f => parts(2.4, f, [[1, .62, 2.3], [2, .16, 4.2], [5.41, .1, 11], [8.93, .035, 20]], .001),
  kal: f => parts(1.6, f, [[1, .7, 3.6], [2, .12, 7], [6.27, .12, 26]]),
  vib: f => make(2.2, (b, n) => { const w = TAU * f / SR; for (let i = 0; i < n; i++) { const t = i / SR; b[i] = (Math.sin(w * i) * .66 * Math.exp(-1.9 * t) + (f * 4 < 14000 ? Math.sin(w * 4 * i) * .15 * Math.exp(-7 * t) : 0)) * (1 - .16 * (1 - Math.cos(TAU * 4.6 * t)) / 2) * Math.min(1, t / .004); } }),
  /* 피아노: 줄이 뻣뻣해서 배음이 조금씩 높고, 높은 배음일수록 빨리 사라집니다. 두 줄이 살짝 어긋나 울립니다 */
  piano: f => { const k = Math.sqrt(f / 262), B = .00035, l = []; for (let m = 1; m <= 9; m++) { const p = m * Math.sqrt(1 + B * m * m), a = [.62, .36, .2, .15, .085, .06, .035, .025, .015][m - 1] * (m > 1 ? Math.min(1, 1.5 / k) : 1); l.push([p, a, 1.15 * k + m * .55 * k], [p * 1.0011, a * .55, .8 * k + m * .5 * k]); } const b = parts(1.9, f, l, .003), r = rnd(11); let lp = 0; for (let i = 0; i < 700; i++) { lp += (r() * 2 - 1 - lp) * .3; b[i] += lp * .16 * (1 - i / 700) ** 2; } return b; },
  uke: (f, d, s) => pluck(.9, f, .55, .988, 7 + s), gtr: (f, d, s) => pluck(1.5, f, .3, .994, 31 + s),
  flute: (f, d) => make(d + .14, (b, n) => { const r = rnd(5); let ph = 0, nz = 0; for (let i = 0; i < n; i++) { const t = i / SR, v = Math.min(1, Math.max(0, (t - .18) / .3)); ph += TAU * f * (1 + .0032 * v * Math.sin(TAU * 5.1 * t)) / SR; nz += (r() * 2 - 1 - nz) * .25; const e = Math.min(1, t / .055) * Math.min(1, Math.max(0, d + .12 - t) / .12); b[i] = (Math.sin(ph) * .5 + Math.sin(ph * 2) * .075 + Math.sin(ph * 3) * .03 + nz * .018) * e * (.9 + .1 * v); } }),
  pad: (f, d) => make(d + .9, (b, n) => { [[1, .3], [1.003, .22], [.997, .22], [2.001, .06]].forEach(([m, a], j) => { const w = TAU * f * m / SR; for (let i = 0; i < n; i++) b[i] += Math.sin(w * i + j) * a; }); for (let i = 0; i < n; i++) { const t = i / SR; b[i] *= Math.min(1, t / .6) * Math.min(1, Math.max(0, d + .9 - t) / .9); } }),
  bass: (f, d) => make(d + .08, (b, n) => { const w = TAU * f / SR; for (let i = 0; i < n; i++) { const t = i / SR, x = Math.sin(w * i) + .5 * Math.sin(w * 2 * i) * Math.exp(-3 * t) + .2 * Math.sin(w * 3 * i) * Math.exp(-7 * t); b[i] = Math.tanh(x * .9) * .8 * Math.exp(-1.5 * t) * Math.min(1, t / .007) * Math.min(1, Math.max(0, d + .07 - t) / .07); } }),
};
const noise = (sec, lo, hi, k, seed, att = .001) => make(sec, (b, n) => { const r = rnd(seed); let a = 0, c = 0; for (let i = 0; i < n; i++) { const x = r() * 2 - 1; a += (x - a) * hi; c += (a - c) * lo; const t = i / SR; b[i] = (a - c) * Math.exp(-k * t) * Math.min(1, t / att); } });
const DRUM = {
  shake: () => noise(.09, .75, .97, 62, 3, .006), brush: () => noise(.2, .35, .8, 24, 9, .012), snap: () => { const a = noise(.12, .22, .5, 48, 4), b = parts(.12, 1450, [[1, .22, 70]]); return a.map((x, i) => x * .9 + (b[i] || 0)); },
  kick: () => make(.22, (b, n) => { let p = 0; for (let i = 0; i < n; i++) { const t = i / SR; p += TAU * (52 + 70 * Math.exp(-t * 38)) / SR; b[i] = Math.sin(p) * Math.exp(-t * 17) * Math.min(1, t / .003); } }),
  wood: () => parts(.12, 940, [[1, .6, 55], [1.52, .3, 70]]), rim: () => parts(.07, 1720, [[1, .4, 95], [.62, .3, 80]]),
  sleigh: () => { const a = noise(.16, .8, .98, 30, 12, .004), b = parts(.2, 1000, [[4.21, .1, 26], [5.43, .09, 30], [6.79, .08, 34], [8.13, .06, 38]]); return a.map((x, i) => x * .3 + (b[i] || 0)); },
};

/* ---------- 연주 ---------- */
const render = (name, look = {}) => {
  const S = SONGS[name], M = read(S), beat = 60 / S.bpm, bar = beat * S.beats, N = Math.round(bar * M.bars * SR), L = new Float32Array(N), R = new Float32Array(N), wL = new Float32Array(N), wR = new Float32Array(N), one = new Map(), r = rnd(77), sec = d => d * beat / 2;
  let part = 'lead'; const time = (b, e) => b * bar + (Math.floor(e / 2) + (e % 2 ? S.swing : 0)) * beat + (e % 1) * 0;
  /* 소리 하나를 곡 위에 얹습니다. 끝을 넘으면 앞으로 돌아가므로 되풀이해도 끊기지 않습니다. */
  const put = (snd, t, v, pan, wet) => { if (look.only && look.only !== part) return; let i = Math.round((t + (r() - .5) * .009) * SR); i = ((i % N) + N) % N; const a = v * (.93 + r() * .14), l = a * Math.cos((pan + 1) * Math.PI / 4) * 1.414, q = a * Math.sin((pan + 1) * Math.PI / 4) * 1.414; for (let k = 0; k < snd.length; k++) { const x = snd[k]; L[i] += x * l; R[i] += x * q; if (wet) { wL[i] += x * l * wet; wR[i] += x * q * wet; } if (++i === N) i = 0; } };
  const get = (inst, n, d = 0, s = 0) => { const k = `${inst},${n},${d.toFixed(3)},${s}`; if (!one.has(k)) one.set(k, INST[inst](hz(n), d, s)); return one.get(k); }, hit = d => { if (!one.has(d)) one.set(d, DRUM[d]()); return one.get(d); };
  const play = (inst, n, b, e, d, v, pan = 0, wet = .2) => put(get(inst, n, ['flute', 'pad', 'bass'].includes(inst) ? sec(d) * .96 : 0, inst === 'uke' || inst === 'gtr' ? Math.floor(r() * 3) : 0), time(b, e), v, pan, wet), drum = (d, b, e, v, pan = 0) => put(hit(d), time(b, e), v, pan, .06);
  const at = (b, e) => { const c = M.chords[b]; return c[Math.min(c.length - 1, Math.floor(e / (M.per / c.length)))]; }, low = (pc, a) => { let n = pc; while (n < a) n += 12; return n; };
  /* 화음 쌓기: 앞의 화음에서 손가락을 가장 적게 움직이는 자리를 고릅니다 */
  const shapes = new Map(); let prev = null; const voice = (c, lo, hi, cnt) => { const key = c.pcs + '/' + c.bass; let best = null, bs = 1e9; const all = []; for (let n = lo; n <= hi; n++) if (c.pcs.includes(n % 12)) all.push(n); const go = (i, got) => { if (got.length === cnt) { if (new Set(got.map(n => n % 12)).size < Math.min(cnt, c.pcs.length)) return; let s = got.some((n, j) => j && n - got[j - 1] < 2) ? 6 : 0; s += prev ? got.reduce((q, n, j) => q + Math.abs(n - prev[j]), 0) : Math.abs(got[0] - lo - 3); if (s < bs) { bs = s; best = got; } return; } for (let j = i; j < all.length; j++) go(j + 1, [...got, all[j]]); }; go(0, []); if (best) prev = best; shapes.set(key, best); return best || all.slice(0, cnt); };
  const strum = (inst, c, b, e, v, pan, up, lo = 60, hi = 76, cnt = 4) => { const n = voice(c, lo, hi, cnt), t0 = time(b, e); (up ? [...n].reverse() : n).forEach((m, i) => put(get(inst, m, 0, i % 3), t0 + i * (up ? .009 : .013), v * (up ? .78 : 1), pan + i * .05, .14)); };

  const under = (n, c) => { for (let m = n - 3; m > n - 10; m--) if (c.pcs.includes(m % 12)) return m; return 0; };
  if (name === 'day') {
    const se = look.season || 'summer', lead = { spring: ['flute', .34], summer: ['mar', .5], autumn: ['kal', .5], winter: ['bell', .4] }[se];
    M.notes.forEach(o => { play(lead[0], o.n, o.bar, o.at, o.d, lead[1] * (o.at % 4 === 0 ? 1.08 : .96), .06, .3); if (se === 'spring') play('kal', o.n, o.bar, o.at, o.d, .16, .2, .3); if (se === 'winter') play('mar', o.n - 12, o.bar, o.at, o.d, .16, -.08, .2); if (o.bar >= 16 && o.d >= 3) { const h = under(o.n, at(o.bar, o.at)); if (h) play(se === 'spring' ? 'mar' : 'kal', h, o.bar, o.at, o.d, .17, .34, .3); } });
    part = 'back'; for (let b = 0; b < M.bars; b++) {
      const hi = b >= 16; [[0, 1, 0], [2, .72, 0], [3, .6, 1], [5, .62, 1], [6, .78, 0], [7, .5, 1]].forEach(([e, v, up]) => strum('uke', at(b, e), b, e, .4 * v, -.3, up));
      const c = at(b, 0), c2 = at(b, 4), n = low(c.bass, 36); play('bass', n, b, 0, 3, .33, 0, .03); if (M.chords[b].length > 1) play('bass', low(c2.bass, 36), b, 4, 3, .31, 0, .03); else { let q = low(c.fifth, 36); if (q > n + 9) q -= 12; play('bass', q < 35 ? n + 12 : q, b, 4, 2, .29, 0, .03); const nx = low(at((b + 1) % M.bars, 0).bass, 36); play('bass', nx > n ? Math.max(n, nx - 2) === nx - 2 && c.pcs.includes((nx - 2) % 12) ? nx - 2 : n : n, b, 7, 1, .24, 0, .03); }
      for (let e = 0; e < 8; e++) drum(se === 'winter' ? 'sleigh' : 'shake', b, e, (e % 2 ? .1 : e % 4 === 2 ? .17 : .12) * (se === 'winter' ? .8 : 1), .38); drum('kick', b, 0, .34); drum('kick', b, 4, .24); [2, 6].forEach(e => drum('snap', b, e, .085, -.14)); if (se === 'summer' || hi) { drum('wood', b, 3, .06, .5); drum('wood', b, b % 4 === 3 ? 7 : 5, .05, .5); }
      if (hi) [0, 1, 2, 3, 4, 5, 6, 7].forEach(e => { const v = at(b, e).pcs; play('kal', low(v[[0, 1, 2, 1, 3, 2, 1, 2][e] % v.length], 72), b, e, 1, .055, .45, .35); });
    }
  }
  if (name === 'night') {
    M.notes.forEach(o => { play('bell', o.n + 12, o.bar, o.at, o.d, .4 * (o.at ? .92 : 1), .08, .5); play('kal', o.n, o.bar, o.at, o.d, .1, -.1, .4); });
    part = 'back'; for (let b = 0; b < M.bars; b++) { const cs = M.chords[b], w = M.per / cs.length; cs.forEach((c, i) => { voice(c, 53, 70, 4).forEach((n, j) => play('pad', n, b, i * w, w, .095, (j - 1.5) * .3, .3)); play('bass', low(c.bass, 36), b, i * w, w * .7, .26, 0, .05); }); for (let e = 0; e < 8; e++) { const c = at(b, e), v = [...c.pcs].map(p => low(p, 57)).sort((x, y) => x - y); play('kal', e === 0 ? low(c.bass, 48) : v[[0, 1, 2, 3, 2, 3, 2, 1][e] % v.length] + (e === 4 ? 12 : 0), b, e, 1, .12 * (e % 4 === 0 ? 1.15 : .85), -.22 + e * .05, .45); } if (b % 4 === 3) [5, 6, 7].forEach((e, i) => play('bell', low(at(b, e).pcs[i], 84), b, e, 1, .055, .5, .7)); }
  }
  if (name === 'cafe') {
    M.notes.forEach(o => { play('vib', o.n, o.bar, o.at, o.d, .4 * (o.at % 4 === 0 ? 1.05 : .95), .1, .3); if (o.bar >= 16 && o.bar < 24) play('flute', o.n, o.bar, o.at, o.d, .1, -.1, .4); });
    part = 'back'; for (let b = 0; b < M.bars; b++) {
      (b % 2 ? [1, 4, 7] : [0, 3, 6]).forEach((e, i) => { const n = voice(at(b, e), 55, 72, 3 + 1), t0 = time(b, e); n.forEach((m, j) => put(get('gtr', m, 0, j % 3), t0 + j * .004, .42 * (i ? .9 : 1), -.28 + j * .05, .16)); });
      const c = at(b, 0), c2 = at(b, 4), n = low(c.bass, 36); play('bass', n, b, 0, 3, .33, 0, .03); play('bass', n, b, 3, 1, .2, 0, .03); let q = low(M.chords[b].length > 1 ? c2.bass : c.fifth, 36); if (q > n + 8) q -= 12; if (q < 34) q += 12; play('bass', q, b, 4, 3, .3, 0, .03); play('bass', q, b, 7, 1, .18, 0, .03);
      for (let e = 0; e < 8; e++) drum('shake', b, e, e % 2 ? .075 : .115, .35); [0, 4].forEach(e => drum('kick', b, e, .2)); (b % 2 ? [2, 5] : [0, 3, 6]).forEach(e => drum('rim', b, e, .1, -.3)); [2, 6].forEach(e => drum('brush', b, e, .07, .12));
    }
  }
  if (name === 'home') {
    M.notes.forEach(o => { const B = o.bar >= 16; play(B ? 'kal' : 'bell', o.n, o.bar, o.at, o.d, (B ? .46 : .36) * (o.at ? .92 : 1.04), .06, .4); if (B) play('bell', o.n + 12, o.bar, o.at, o.d, .06, .2, .5); if (B && o.d >= 4) { const h = under(o.n, at(o.bar, o.at)); if (h) play('kal', h, o.bar, o.at, o.d, .2, .3, .4); } });
    part = 'back'; for (let b = 0; b < M.bars; b++) { const c = at(b, 0); play('bass', low(c.bass, 36), b, 0, 3, .3, 0, .04); play('gtr', low(c.bass, 48), b, 0, 2, .42, -.2, .2); [2, 4].forEach((e, i) => { const n = voice(at(b, e), 57, 73, 3); n.forEach((m, j) => put(get('uke', m, 0, j), time(b, e) + j * .009, .42 * (i ? .82 : 1), -.3 + j * .07, .2)); }); drum('kick', b, 0, .16); [2, 4].forEach((e, i) => drum('brush', b, e, i ? .045 : .065, .2)); if (b >= 16) [1, 3, 5].forEach((e, i) => play('mar', low(c.pcs[(i + 1) % c.pcs.length], 67), b, e, 1, .07, .4, .3)); }
  }

  const end = M.bars - 1;
  if (name === 'film0') {
    M.notes.forEach(o => { play('piano', o.n, o.bar, o.at, o.d, .5 * (o.at ? .9 : 1.06), .08, .34); if (o.bar >= 16 && o.bar < 22) play('vib', o.n + (o.n < 76 ? 12 : 0), o.bar, o.at, o.d, .09, .3, .5); if (o.bar >= 8 && o.d >= 3) { const h = under(o.n, at(o.bar, o.at)); if (h) play('piano', h, o.bar, o.at, o.d, .2, .12, .34); } });
    part = 'back'; for (let b = 0; b < M.bars; b++) { const c = at(b, 0), n = low(c.bass, 36); play('bass', n, b, 0, b === end ? 6 : 4, .34, 0, .05); if (b < end - 1) { const q = low(c.fifth, 36); play('bass', q > n + 9 ? q - 12 : q, b, 4, 2, .17, 0, .05); } const v = voice(c, 55, 72, 4); (b >= end - 1 ? [0] : b % 2 ? [2, 4] : [2, 5]).forEach((e, i) => v.forEach((m, j) => put(get('piano', m), time(b, e) + j * (b >= end - 1 ? .05 : .004), .2 * (i ? .8 : 1), -.26 + j * .05, .3))); if (b >= 8 && b < end - 1) v.slice(1).forEach((m, j) => play('pad', m + 12 > 79 ? m : m + 12, b, 0, 6, .035, (j - 1) * .4, .5)); if (b < end - 1) { drum('brush', b, 0, .05, .2); drum('brush', b, 2, .085, .2); drum('brush', b, 4, .06, .2); drum('shake', b, 5, .035, .3); } }
    [[end, 0, 84], [end, 1, 88], [end, 2, 91], [end, 3, 96]].forEach(([b, e, n]) => play('bell', n, b, e, 1, .09, .3, .7));
  }
  if (name === 'film1') {
    M.notes.forEach(o => { const fly = o.bar >= 4; play(fly ? 'flute' : 'kal', o.n, o.bar, o.at, o.d, fly ? .4 : .5, .06, .4); if (fly) play('bell', o.n + 12 > 91 ? o.n : o.n + 12, o.bar, o.at, o.d, .12, .25, .5); });
    part = 'back'; for (let b = 0; b < M.bars; b++) { const fly = b >= 4, c = at(b, 0); play('bass', low(c.bass, 36), b, 0, fly ? 3 : 7, .3, 0, .05); voice(c, 53, 70, 4).forEach((n, j) => play('pad', n, b, 0, 8, fly ? .085 : .07, (j - 1.5) * .3, .35)); if (b === end) continue; const v = [...c.pcs].map(p => low(p, 60)).sort((x, y) => x - y); for (let e = 0; e < 8; e++) if (fly || e % 2 === 0) play(fly ? 'mar' : 'bell', v[[0, 1, 2, 3, 2, 1, 2, 1][e] % v.length] + (fly && e === 3 ? 12 : 0), b, e, 1, fly ? .15 : .06, -.25 + e * .06, .35); if (fly) { play('bass', low(c.fifth, 36), b, 4, 3, .22, 0, .05); drum('kick', b, 0, .26); drum('kick', b, 4, .2); [2, 6].forEach(e => drum('snap', b, e, .06, -.14)); for (let e = 1; e < 8; e += 2) drum('shake', b, e, .07, .35); } }
  }
  if (name === 'film2') {
    M.notes.forEach(o => { play('piano', o.n, o.bar, o.at, Math.max(1, o.d), .5 * (o.at % 4 ? .94 : 1.06), .1, .2); if (o.d >= 2 && o.bar < end) play('piano', o.n - 12, o.bar, o.at, o.d, .2, .06, .2); });
    part = 'back'; for (let b = 0; b < end; b++) { const c = at(b, 0), n = low(c.bass, 36), q = low(c.fifth, 31); [[0, n], [4, q < 31 ? q + 12 : q]].forEach(([e, m], i) => { play('piano', m, b, e, 2, .42, -.2, .14); play('piano', m + 12, b, e, 2, .2, -.2, .14); void i; }); voice(c, 55, 70, 3).forEach((m, j) => [2, 6].forEach(e => put(get('piano', m), time(b, e) + j * .003, .25, -.14 + j * .05, .16))); [2, 6].forEach(e => drum('wood', b, e, .035, .4)); } [43, 55, 59, 62, 67].forEach(n => play('piano', n, end, 0, 6, .3, 0, .3)); [55, 67, 71, 79].forEach(n => play('piano', n, end, 2, 4, .28, 0, .3));
  }

  /* 울림: 크기가 다른 메아리 여섯 개를 섞습니다. 앞부분을 한 번 더 돌려 되풀이할 때도 이어지게 합니다. */
  const room = (src, sizes, dst, g) => { const T0 = Math.min(N, SR * 3); sizes.forEach((z, q) => { const D = Math.round(z * SR), line = new Float32Array(D), k = .001 ** (z / 1.5); let p = 0, lp = 0; for (let i = -T0; i < N; i++) { const x = src[i < 0 ? i + N : i], y = line[p]; lp += (y - lp) * .55; line[p] = x + lp * k; if (++p === D) p = 0; if (i >= 0) dst[i] += y * g * (q % 2 ? -1 : 1); } }); };
  room(wL, [.0297, .0371, .0411, .0437, .0533, .0671], R, .16); room(wR, [.0311, .0353, .0419, .0461, .0547, .0653], L, .16);
  /* 다듬기: 아주 낮은 소리를 빼고, 튀는 소리를 부드럽게 누르고, 크기를 맞춥니다 */
  [L, R].forEach(b => { let y = 0, x0 = b[N - SR]; const k = Math.exp(-TAU * 38 / SR); for (let i = N - SR; i < N; i++) { y = k * (y + b[i] - x0); x0 = b[i]; } for (let i = 0; i < N; i++) { const x = b[i]; y = k * (y + x - x0); x0 = x; b[i] = y; } }); let e = 0; for (let i = 0; i < N; i++) e += L[i] * L[i] + R[i] * R[i]; const g = look.only ? 1 : .115 / Math.sqrt(e / N / 2); for (let i = 0; i < N; i++) { L[i] = Math.tanh(L[i] * g * 1.15) / 1.15; R[i] = Math.tanh(R[i] * g * 1.15) / 1.15; }
  return { L, R, sr: SR };
};
const api = { SONGS, read, render, chord, midi, INST, DRUM, hz, SR };
if (typeof module !== 'undefined') module.exports = api;
else if (typeof WorkerGlobalScope !== 'undefined') self.onmessage = e => { const { key, song, look } = e.data; try { const m = render(song, look); self.postMessage({ key, sr: m.sr, L: m.L, R: m.R }, [m.L.buffer, m.R.buffer]); } catch (x) { self.postMessage({ key, bad: String(x) }); } };
})();
