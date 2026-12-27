/* 노래방의 노래와 댄스실의 음악. 가락과 노랫말은 모두 이 게임을 위해 새로 지었습니다.
 * 노래 한 곡: 앞소리 2초 + 네 줄(한 줄에 여덟 글자, 4초) = 18초 */
(() => {
const MV = window.MV; if (!MV) return; const hz = m => 440 * Math.pow(2, (m - 69) / 12), DEG = [0, 60, 62, 64, 65, 67, 69, 71, 72, 74];
const PIE = '31415926535897932384626433832795'.split('').map(d => DEG[d]);   // 원주율의 숫자를 계이름으로: 1은 도, 2는 레, …, 8은 높은 도, 9는 높은 레
const even = [.5, .5, .5, .5, .5, .5, .5, .5], hop = [.7, .3, .5, .5, .7, .3, .5, .5], C = [48, 55, 60, 64], F = [53, 57, 60, 65], G = [55, 59, 62, 67], Am = [57, 60, 64, 69], Dm = [50, 57, 62, 65], Em = [52, 59, 64, 67];
MV.SONGS = [
  { n: '더하면 다음 수', c: '#ff8fab', r: even, w: ['하나하나더하면둘', '하나둘을더하면셋', '둘과셋은다섯되고', '셋과다섯여덟되네'], t: [67, 64, 67, 69, 65, 64, 62, 64, 67, 64, 67, 71, 69, 67, 65, 67, 72, 71, 69, 67, 69, 65, 67, 69, 71, 69, 67, 65, 64, 65, 62, 60], h: [C, G, Em, Am, F, Dm, G, C], tip: '앞의 두 수를 더하면 다음 수! 1, 1, 2, 3, 5, 8로 이어지는 피보나치 수예요' },
  { n: '끝없는 파이', c: '#7bd3f0', r: even, w: ['원을따라한바퀴를', '돌아보면삼점일사', '끝도없이이어지는', '동글동글파이파이'], t: PIE, d: '31415926535897932384626433832795', h: [C, G, C, G, F, Dm, C, G], tip: '이 노래의 가락은 원주율의 숫자예요. 3은 미, 1은 도, 4는 파…. 그대로 읽으면 3.14159265…!' },
  { n: '신나는 2단', c: '#ffc145', r: hop, w: ['이일은이이이는사', '이삼은육이사는팔', '이오는십이육십이', '이칠십사이팔십육'], t: [60, 64, 67, 67, 69, 67, 64, 67, 62, 65, 69, 69, 71, 69, 65, 69, 64, 67, 71, 72, 71, 69, 67, 64, 65, 69, 67, 65, 64, 62, 67, 60], h: [C, Am, Dm, F, Em, Am, F, C], tip: '2단은 2씩 뛰어 세기와 같아요. 2, 4, 6, 8, … 답이 모두 짝수예요' },
];
const INTRO = 2, LEN = 18, STEP = .5; MV.SONG_LEN = LEN;
/* u초일 때 몇 번째 글자인가(0에서 31, 노래 앞은 -1, 끝난 뒤는 32) */
const starts = s => s.on ||= Array.from({ length: 32 }, (_, i) => INTRO + Math.floor(i / 8) * 4 + s.r.slice(0, i % 8).reduce((a, b) => a + b, 0)); MV.songAt = (k, u) => { const s = starts(MV.SONGS[k]); if (u >= LEN) return 32; let n = -1; while (n < 31 && s[n + 1] <= u) n++; return n; };

/* ---------- 소리 ---------- */
const ready = () => { const ac = MV.audio(); return !MV.muted() && ac && ac.state === 'running' ? ac : null; };
let noise = null; const hiss = (ac, at, d, v, f) => { if (!noise || noise.sampleRate !== ac.sampleRate) { noise = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const l = noise.getChannelData(0); for (let i = 0; i < l.length; i++) l[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(); s.buffer = noise; b.type = 'highpass'; b.frequency.value = f; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0005, at + d); s.connect(b).connect(g).connect(ac.destination); s.start(at); s.stop(at + d + .02); };
const pluck = (ac, f, at, d, v, type = 'triangle') => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .012); g.gain.exponentialRampToValueAtTime(.0006, at + d); o.connect(g).connect(ac.destination); o.start(at); o.stop(at + d + .03); };
const kick = (ac, at, v = .2) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(130, at); o.frequency.exponentialRampToValueAtTime(42, at + .13); g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0006, at + .2); o.connect(g).connect(ac.destination); o.start(at); o.stop(at + .22); };
/* "라" 하고 부르는 목소리: 톱니파를 입 모양 소리길 세 개로 거르고, 길게 끌 때는 떨림을 줍니다 */
const la = (ac, f, at, d, v = .3) => {
  const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .97, at); o.frequency.linearRampToValueAtTime(f, at + .05); l.frequency.value = 5.6; lg.gain.setValueAtTime(0, at); lg.gain.linearRampToValueAtTime(f * .011, at + Math.min(.3, d)); l.connect(lg).connect(o.frequency);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .045); g.gain.setValueAtTime(v * .85, at + d * .7); g.gain.linearRampToValueAtTime(0, at + d); [[f * 1.02, 2, .5], [860, 7, .55], [1300, 9, .4], [2700, 9, .14]].forEach(([q, Q, a]) => { const b = ac.createBiquadFilter(), m = ac.createGain(); b.type = 'bandpass'; b.frequency.value = q; b.Q.value = Q; m.gain.value = a; o.connect(b).connect(m).connect(g); }); g.connect(ac.destination); [o, l].forEach(n => { n.start(at); n.stop(at + d + .03); });
};
/* 화면이 그려질 때마다 부릅니다. 앞으로 .2초 안에 날 소리를 미리 맞춰 둡니다. who: 노래하는 사람 수 */
let upto = 0, song = -1; MV.singOn = (k, u, who) => {
  const ac = ready(), end = u + .2; if (song !== k || upto > end + .05 || upto < u - .4) { song = k; upto = u; } if (!ac) { upto = end; return; } const S = MV.SONGS[k], on = starts(S), at = t => ac.currentTime + Math.max(0, t - u), inn = t => t >= upto && t < end;
  for (let i = 0; i < 4; i++) if (inn(i * STEP)) { hiss(ac, at(i * STEP), .05, .07, 5000); pluck(ac, hz(i === 3 ? 79 : 72), at(i * STEP), .2, .05, 'sine'); }
  S.t.forEach((m, i) => { if (!inn(on[i])) return; const d = S.r[i % 8] * (i % 8 === 7 ? 1.5 : .94); la(ac, hz(m), at(on[i]), d); if (who > 1) la(ac, hz(m > 67 ? m - 5 : m - 3), at(on[i]), d, .16); });
  for (let b = 0; b < 32; b++) { const t = INTRO + b * STEP; if (!inn(t)) continue; const h = S.h[Math.floor(b / 4)]; if (b % 2 === 0) { kick(ac, at(t), .13); pluck(ac, hz(h[b % 4 ? 1 : 0] - 12), at(t), .5, .11); } else hiss(ac, at(t), .06, .035, 6500); [1, 2, 3].forEach((j, q) => pluck(ac, hz(h[j] + 12), at(t + q * .04), .34, .018, 'sine')); }
  if (inn(LEN - .02)) [60, 64, 67, 72].forEach((m, i) => pluck(ac, hz(m), at(LEN + i * .05), 1.1, .06)); upto = end;
};
/* 댄스실의 음악: 서버 시각에 맞춘 1분에 120박자, 열여섯 박자마다 되풀이 */
let beatTo = 0; const BASS = [45, 45, 57, 45, 41, 41, 53, 41, 48, 48, 60, 48, 43, 43, 55, 47], TOP = [69, 0, 72, 76, 0, 74, 72, 0, 67, 0, 72, 76, 79, 0, 76, 74, 69, 0, 72, 77, 0, 76, 72, 0, 71, 0, 74, 79, 78, 0, 74, 71];
MV.danceOn = t => {
  const ac = ready(), end = t + .2; if (beatTo > end + .05 || beatTo < t - .4) beatTo = t; if (!ac) { beatTo = end; return; }
  for (let i = Math.ceil(beatTo * 4); i / 4 < end; i++) { const at = ac.currentTime + Math.max(0, i / 4 - t), q = i % 32, b = q >> 1; if (q % 2 === 0) { kick(ac, at, .17); pluck(ac, hz(BASS[b]), at, .3, .1, 'triangle'); } else { hiss(ac, at, .05, .05, 7000); pluck(ac, hz(BASS[b] + 12), at, .16, .05); } if (q % 4 === 2) hiss(ac, at, .12, .06, 1800); const m = TOP[q]; if (m) pluck(ac, hz(m), at, .26, .035, 'square'); } beatTo = end;
};
})();
