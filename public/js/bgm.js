/* 배경 음악 틀기: 곡은 music.js가 만들고, 여기서는 장소와 시간에 맞는 곡을 골라 부드럽게 바꿔 줍니다. */
(() => {
const MV = window.MV, { ui } = MV, $ = id => document.getElementById(id), base = document.currentScript.src.replace(/[^/]*$/, '');
const NAME = { day: '오늘도 한 걸음', night: '별을 세는 밤', cafe: '거품 라떼 보사노바', home: '우리 집 왈츠', film0: '별빛 아래 왈츠', film1: '세모 별로 가는 길', film2: '로켓 래그' }, KEY = 'math-village-sound';
const set = { music: true, vol: 50, fx: true }; try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) { set.music = s.music !== false; set.fx = s.fx !== false; set.vol = Math.min(100, Math.max(5, +s.vol || 50)); } else if (MV.muted()) set.music = set.fx = false; } catch {} MV.setMuted(!set.fx);
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch {} };
let want = '', now = null, worker = null, asked = '', broken = false; const done = new Map(), spot = new Map();   // done: 만들어 둔 곡(2개까지), spot: 곡마다 듣던 자리

const title = () => { $('snd-n').textContent = now ? `지금 나오는 곡: ${NAME[now.key.split('-')[0]]}` : ''; };
/* 지금 있는 곳에 맞는 곡. 낮의 마을은 계절마다 가락을 맡은 악기가 다릅니다. */
const pick = () => { const z = MV.game.zoneId(), q = MV.filmNear?.() && MV.filmNow(); if (q) return q.u > 41.2 ? '' : 'film' + q.f; return z === 'c' || MV.shelterAt?.(z) || MV.hallAt(z) || MV.workAt?.(z) || MV.wearAt?.(z) ? 'cafe' : MV.obsAt?.(z) ? 'night' : MV.homeAt(z) ? 'home' : MV.daylight(MV.game.hour()).glow > .5 ? 'night' : 'day-' + MV.season(); };
const level = () => MV.game.me.zone.loud?.() ? 0 : (set.vol / 100) ** 2 * (['quiz', 'books', 'book'].includes(ui.busy()) ? .4 : 1);
const stop = fade => { if (!now) return; const { src, g, key, t0, off, len } = now, t = MV.audio().currentTime; spot.set(key, Math.max(0, off + t - t0) % len); g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, fade / 3); src.stop(t + fade + .1); now = null; };
const start = key => {
  const ac = MV.audio(), buf = done.get(key); if (!ac || !buf) return; stop(1.1); done.delete(key); done.set(key, buf); const src = ac.createBufferSource(), g = ac.createGain(), film = /^film/.test(key), fu = film ? MV.filmNow?.()?.u ?? 99 : 0, off = film ? Math.max(0, fu - 3) % buf.duration : spot.get(key) || 0, t = ac.currentTime + (film ? Math.max(.03, 3 - fu) : .25); src.buffer = buf; src.loop = !film; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(level() * (film ? 1.25 : 1), t, film ? .03 : .6); src.connect(g).connect(ac.destination); src.start(t, off); now = { src, g, key, t0: t, off, len: buf.duration, lv: level() };
  title();
};
const ask = key => {
  if (asked || broken) return; try { worker ||= Object.assign(new Worker(base + 'music.js'), { onmessage: got, onerror: () => { broken = true; asked = ''; } }); asked = key; const [song, season] = key.split('-'); worker.postMessage({ key, song, look: { season } }); } catch { broken = true; }
};
const got = e => { const { key, L, R, sr, bad } = e.data; asked = ''; const ac = MV.audio(); if (bad || !ac) { broken = !!bad; return; } try { const b = ac.createBuffer(2, L.length, sr); b.copyToChannel(L, 0); b.copyToChannel(R, 1); done.set(key, b); } catch { broken = true; return; } while (done.size > 2) { const old = [...done.keys()].find(k => k !== key && k !== now?.key); if (!old) break; done.delete(old); } tune(); };
const tune = () => {
  const ac = MV.audio(); if (!ac || document.hidden) return; if (!set.music) { stop(.3); want = ''; return; } if (ac.state !== 'running') return;
  want = pick(); if (!want) { stop(.8); return; } if (now?.key === want) { const v = level(); if (v !== now.lv) { now.lv = v; now.g.gain.cancelScheduledValues(ac.currentTime); now.g.gain.setTargetAtTime(v, ac.currentTime, .25); } return; } if (done.has(want)) start(want); else ask(want);
};
MV.bgm = { set, tune, state: () => ({ want, now: now?.key || null, made: [...done.keys()], broken, lv: now?.lv || 0 }) };
setInterval(tune, 600);
/* 다른 화면으로 가면 쉬고, 돌아오면 이어서 틉니다. 소리는 화면을 한 번 누른 다음부터 낼 수 있습니다. */
document.addEventListener('visibilitychange', () => { const ac = MV.audio(); if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().then(tune).catch(() => {}); });
['pointerup', 'click', 'keydown'].forEach(t => addEventListener(t, () => { if (MV.audio()?.state !== 'running') { MV.wakeAudio(); setTimeout(tune, 80); } }, { passive: true }));

/* ---------- 소리 창 ---------- */
const show = () => { const off = !set.music && !set.fx; document.body.classList.toggle('mute', off); [['snd-m', set.music], ['snd-f', set.fx]].forEach(([id, on]) => { $(id).setAttribute('aria-checked', on); $(id).lastChild.textContent = on ? '켜짐' : '꺼짐'; }); $('snd-v').value = set.vol; $('snd-v').disabled = !set.music; $('snd-p').hidden = !set.music || broken; title(); };
$('b-sound').onclick = () => { ui.show('snd'); show(); };
$('snd-m').onclick = () => { set.music = !set.music; keep(); show(); tune(); MV.sfx('pop'); }; $('snd-f').onclick = () => { set.fx = !set.fx; MV.setMuted(!set.fx); keep(); show(); MV.sfx('pop'); };
$('snd-v').oninput = () => { set.vol = +$('snd-v').value; keep(); tune(); }; show();
})();
