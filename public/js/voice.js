/* 기본 인사말을 귀여운 목소리로 말하기. 목소리는 컴퓨터가 만든 것(음성 합성)이고 voice 폴더에 다섯 가지가 있습니다. 한 파일에 인사말이 차례로 들어 있습니다(voice-data.js의 [시작, 길이]).
 * 같은 동물은 늘 같은 목소리로 말하도록 캐릭터 번호로 목소리와 높이를 정합니다. 말한 글이 인사말과 같으면 소리가 나므로 서버가 따로 전할 것은 없습니다. */
(() => {
const MV = window.MV, V = MV.VOICE; if (!V) return; const bufs = {}, last = new Map(), key = t => String(t || '').replace(/[\s.,!?~…]/g, ''), at = Object.fromEntries(V.say.map((t, i) => [key(t), i])); at['음'] = V.say.indexOf('음…'); let live = 0;
const RATE = [1, 1.09, .94, 1.16, 1.04, .9, 1.12], who = look => { const s = Math.max(0, Math.floor(look?.sp || 0)); return { v: V.kind[(s * 3 + Math.floor(s / 5)) % V.kind.length], r: RATE[(s * 5 + 1) % RATE.length] }; };
const load = v => bufs[v] ||= fetch(`/voice/${v}.mp3?1`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => MV.audio().decodeAudioData(b, ok, no))).catch(() => { delete bufs[v]; return null; });
MV.voiceOf = who; MV.voiceReady = look => { if (MV.audio() && !MV.muted()) load(who(look).v); };
/* t: 말한 글, look: 말한 캐릭터, far: 떨어진 거리(멀수록 작게), id: 같은 사람이 연달아 누를 때 겹치지 않게. 소리를 냈으면 참 */
MV.voice = (t, look, far = 0, id = 'me') => {
  const i = at[key(t)], ac = MV.audio(); if (i === undefined || !ac || MV.muted() || document.hidden || far > 26) return false; const now = performance.now(); if (now - (last.get(id) || -9e9) < 500 || live > 4) return true; last.set(id, now); if (last.size > 60) last.clear();
  const { v, r } = who(look); live++; load(v).then(b => {
    if (!b || ac.state !== 'running' || performance.now() - now > 2500) { live--; return; }
    const [s, d] = V.at[v][i], n = ac.createBufferSource(), g = ac.createGain(); n.buffer = b; n.playbackRate.value = r * (.98 + Math.random() * .04); g.gain.value = .85 * Math.max(.12, 1 - Math.max(0, far - 4) / 24); n.connect(g).connect(ac.destination); n.onended = () => { live--; }; n.start(0, s, d);
  }); return true;
};
})();
