/* 기본 인사말을 누르면 나는 귀여운 전자음. 말의 글자마다 소리 하나씩, 말할 때의 높낮이를 따라 짧은 가락으로 냅니다. 소리 파일 없이 그 자리에서 만듭니다.
 * 같은 동물은 늘 같은 소리로 말하도록 캐릭터 번호로 높이와 소리결을 정합니다. 말한 글이 인사말과 같으면 소리가 나므로 서버가 따로 전할 것은 없습니다. */
(() => {
const MV = window.MV, key = t => String(t || '').replace(/[\s.,!?~…]/g, ''), last = new Map(); let live = 0;
/* 글자마다 [높이(반음), 길이(초), 끝에서 미끄러지는 반음, 떨림] */
const TUNE = {
  '안녕!': [[0, .11], [7, .26, 3]], '반가워!': [[2, .1], [5, .1], [10, .26, 2]], '고마워!': [[5, .12], [9, .12], [7, .3, 0, 1]], '잘 가!': [[9, .14], [4, .36, -2, 1]],
  '같이 풀자!': [[0, .1], [0, .1], [7, .11], [12, .24, 2]], '정답!': [[5, .1], [12, .34]], '음…': [[-4, .5, 3, 1]], '힌트 줘!': [[2, .11], [2, .11], [6, .28, 6]],
  '최고야!': [[4, .1], [7, .1], [12, .3, 0, 1]], '축하해!': [[4, .11], [7, .11], [12, .28, 2]], '좋아!': [[5, .1], [12, .22, 2]], 'ㅋㅋㅋㅋㅋ': [[10, .055], [7, .055], [10, .055], [7, .055], [5, .1, -2]], '하하하!': [[9, .11, -2], [7, .11, -2], [5, .2, -3]], '히히': [[12, .09, 2], [14, .15, -3]], '새해 복 많이 받아!': [[0, .11], [4, .11], [7, .16], [4, .1], [5, .1], [9, .12], [12, .3, 0, 1]],
};
const at = Object.fromEntries(Object.entries(TUNE).map(([k, v]) => [key(k), v])), BASE = [68, 72, 66, 74, 70, 64, 73], who = look => { const s = Math.max(0, Math.floor(look?.sp || 0)); return { b: BASE[(s * 5 + 1) % BASE.length], w: (s * 3 + Math.floor(s / 5)) % 3 }; };
const hz = n => 440 * 2 ** ((n - 69) / 12);
/* 소리결. o: 소리 내는 곳, out: 나가는 곳, t: 시작, d: 길이, f·g: 시작과 끝 높이, w: 동물마다 다른 0~2 */
const STYLE = {
  /* 뿅뿅: 아래에서 톡 튀어 오르는 동그란 소리 */
  pop(ac, out, t, d, f, g, w, wob) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), a = ac.createGain(), a2 = ac.createGain(), lp = ac.createBiquadFilter(); o.type = 'triangle'; o2.type = ['square', 'sine', 'sawtooth'][w]; lp.type = 'lowpass'; lp.frequency.value = Math.min(5200, f * 4.5); a2.gain.value = [.16, .4, .12][w];
    [[o, 1], [o2, w === 1 ? 2 : 1.004]].forEach(([q, m]) => { q.frequency.setValueAtTime(f * m * .62, t); q.frequency.exponentialRampToValueAtTime(f * m, t + .045); q.frequency.setValueAtTime(f * m, t + d * .55); q.frequency.exponentialRampToValueAtTime(g * m, t + d); }); if (wob) shake(ac, [o, o2], t, d, f * .022, 7.5);
    env(a, t, d, .9, .012); o.connect(lp); o2.connect(a2).connect(lp); lp.connect(a).connect(out); [o, o2].forEach(q => { q.start(t); q.stop(t + d + .09); });
  },
  /* 또로롱: 작은 종이나 실로폰 */
  bell(ac, out, t, d, f, g, w, wob) {
    const L = Math.max(.34, d * 1.7), a = ac.createGain(); env(a, t, L, .8, .004, 1); [[1, 1], [[3.01, 2, 4][w], .32], [[5.4, 6.2, 7.1][w], .1]].forEach(([m, v], i) => { const o = ac.createOscillator(), k = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * m, t); if (g !== f) o.frequency.exponentialRampToValueAtTime(g * m, t + d); k.gain.setValueAtTime(v, t); if (i) k.gain.exponentialRampToValueAtTime(.001, t + L * .5); if (wob && !i) shake(ac, [o], t, L, f * .012, 6); o.connect(k).connect(a); o.start(t); o.stop(t + L + .05); }); a.connect(out);
  },
  /* 삐리삐리: 작은 로봇이 재잘거리는 소리 */
  robo(ac, out, t, d, f, g, w, wob) {
    const o = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), a = ac.createGain(), bp = ac.createBiquadFilter(); o.type = 'square'; m.type = 'sine'; m.frequency.value = [32, 44, 26][w]; mg.gain.value = f * .06; m.connect(mg).connect(o.frequency); o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f * .9, t + .04); o.frequency.exponentialRampToValueAtTime(f, t + .07); o.frequency.exponentialRampToValueAtTime(g, t + d); if (wob) shake(ac, [o], t, d, f * .03, 9);
    bp.type = 'bandpass'; bp.Q.value = 1.1; bp.frequency.setValueAtTime(f * 1.2, t); bp.frequency.linearRampToValueAtTime(f * 2.8, t + d * .6); env(a, t, d, .75, .008); o.connect(bp).connect(a).connect(out); [o, m].forEach(q => { q.start(t); q.stop(t + d + .09); });
  },
};
const env = (a, t, d, v, up, ring) => { a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + up); if (!ring) a.gain.setValueAtTime(v * .92, t + d * .6); a.gain.exponentialRampToValueAtTime(.001, t + d + (ring ? 0 : .07)); };
const shake = (ac, l, t, d, v, r) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = r; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .4); o.connect(g); l.forEach(q => g.connect(q.frequency)); o.start(t); o.stop(t + d + .1); };
/* 가락 하나를 t부터 냅니다. 끝나는 시각을 돌려줍니다 */
MV.chirp = (ac, out, t, text, look, style = 'pop') => { const l = at[key(text)], { b, w } = who(look); if (!l) return 0; l.forEach(([n, d, s = 0, wob]) => { STYLE[style](ac, out, t, d, hz(b + n), hz(b + n + s), w, wob); t += d + .022; }); return t + .1; };
/* text: 말한 글, look: 말한 캐릭터, far: 떨어진 거리(멀수록 작게), id: 같은 사람이 연달아 누를 때 겹치지 않게. 인사말이면 참 */
MV.voice = (text, look, far = 0, id = 'me') => {
  const ac = MV.audio(); if (!at[key(text)] || !ac || MV.muted() || document.hidden || far > 26) return false; const now = performance.now(); if (now - (last.get(id) || -9e9) < 450 || live > 4 || ac.state !== 'running') return true; if (last.size > 60) last.clear(); last.set(id, now);
  const g = ac.createGain(), t = ac.currentTime + .02; g.gain.value = .2 * Math.max(.12, 1 - Math.max(0, far - 4) / 24); g.connect(ac.destination); live++; const end = MV.chirp(ac, g, t, text, look); setTimeout(() => { live--; g.disconnect(); }, (end - t) * 1000 + 300); return true;
};
})();
