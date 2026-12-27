/* 하루에 모을 수 있는 점수를 정하는 익명 투표(src/poll.js). 투표하는 날에는 들어올 때 한 번 창을 띄우고, 그 뒤에는 ‘더 보기’에서 엽니다.
 * 끝날 때까지는 표가 어디로 몰렸는지 보여 주지 않고 몇 명이 했는지만 알려 줍니다. 다음 날부터 며칠 동안은 결과를 보여 줍니다. */
(() => {
const MV = window.MV, { net, ui, POLL } = MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, G = MV.game; if (!G || !POLL) return;
const pts = n => `${n.toLocaleString('ko-KR')}점`, now = () => Date.now() + (MV.clockGap || 0), KEY = 'math-village-poll', END = (POLL.d + 1) * 864e5 - 324e5;
const left = () => { const m = Math.max(1, Math.ceil((END - now()) / 6e4)); return m > 90 ? `${Math.round(m / 60)}시간` : `${m}분`; };
const open = () => net.poll.on && now() < END, over = () => !!net.poll.c && net.today() <= POLL.d + POLL.show; let pick = -1, busy = false;
MV.pollOn = () => open() || over();

const draw = () => {
  if (ui.busy() !== 'poll') return; const p = net.poll, L = $('pl-l'), can = open() && p.ok && !p.v; L.textContent = ''; $('pl-m').textContent = ''; $('pl-go').hidden = !can; $('pl-no').textContent = can ? '나중에 할게요' : '확인했어요'; $('pl-no').className = can ? 'plain' : 'main';
  if (p.c) {
    const sum = p.c.reduce((s, n) => s + n, 0), win = MV.chosen(p.c); L.removeAttribute('role'); $('pl-k').textContent = '익명 투표 결과'; $('pl-h').textContent = sum ? win === POLL.opts[0] ? `지금처럼 하루 ${pts(win)}으로 정해졌어요` : `이제 하루에 ${pts(win)}까지 모을 수 있어요!` : `하루 ${pts(win)} 그대로예요`; $('pl-s').textContent = sum ? `모두 ${sum}명이 투표해 주었어요. 고마워요!` : '투표한 사람이 없어서 바뀌지 않아요.';
    POLL.opts.forEach((o, i) => { const r = el('div', o === win && sum ? 'r win' : 'r'), b = el('i'); b.style.width = `${sum ? p.c[i] / sum * 100 : 0}%`; r.append(b, el('span', '', pts(o)), el('small', '', `${p.c[i]}표`)); L.append(r); }); $('pl-tip').textContent = '표가 가장 많은 점수가 12월 29일부터 하루에 모을 수 있는 점수예요. 표가 같으면 낮은 쪽으로 정해요.'; return;
  }
  $('pl-k').textContent = '오늘의 익명 투표'; $('pl-h').textContent = p.v ? '투표해 줘서 고마워요!' : '하루에 모을 수 있는 점수, 얼마가 좋을까요?';
  if (!open()) { $('pl-s').textContent = '투표가 끝났어요. 결과를 세고 있으니 잠시 뒤에 다시 열어 주세요.'; $('pl-tip').textContent = ''; return; }
  $('pl-s').textContent = p.v ? '결과는 내일 여기에서 알려 줄게요. 가장 많은 표를 받은 점수가 내일부터 바로 적용돼요.' : `지금은 하루 ${pts(POLL.opts[0])}까지예요. 가장 많은 표를 받은 점수가 내일부터 바로 적용돼요.`;
  if (can) { L.setAttribute('role', 'radiogroup'); L.setAttribute('aria-labelledby', 'pl-h'); POLL.opts.forEach((o, i) => { const b = el('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', pick === i); b.append(el('span', '', pts(o)), el('small', '', i ? `${(o - POLL.opts[0]).toLocaleString('ko-KR')}점 더` : '지금 그대로')); b.onclick = () => { if (busy) return; pick = i; [...L.children].forEach((x, j) => x.setAttribute('aria-checked', j === i)); $('pl-go').disabled = false; MV.sfx('pop'); }; L.append(b); }); $('pl-go').disabled = busy || pick < 0; $('pl-go').textContent = '투표하기'; }
  else $('pl-m').textContent = p.v ? `지금까지 ${p.n}명이 투표했어요` : '이번 투표는 투표가 시작되기 전에 만든 캐릭터만 할 수 있어요. 다음 투표에서 만나요!';
  $('pl-tip').textContent = can ? `누가 무엇을 골랐는지는 아무도 볼 수 없어요. 한 사람에 한 번이고, 투표한 뒤에는 바꿀 수 없어요. 표가 같으면 낮은 쪽으로 정해요. 밤 12시까지 ${left()} 남았어요.` : `밤 12시까지 ${left()} 남았어요.`;
};
MV.pollOpen = () => { ui.show('poll'); draw(); $('poll').scrollTop = 0; };
let late = 0; $('pl-go').onclick = () => { if (busy || pick < 0) return; if (!net.vote(pick)) { $('pl-m').textContent = '서버와 연결이 끊겼어요. 잠시 뒤에 다시 눌러 주세요.'; return; } busy = true; $('pl-go').disabled = true; $('pl-go').textContent = '보내는 중'; clearTimeout(late); late = setTimeout(() => { busy = false; draw(); if (!net.poll.v) $('pl-m').textContent = '아직 답이 없어요. 다시 눌러 주세요.'; }, 8000); };
$('pl-no').onclick = $('poll').querySelector('.x').onclick = ui.close;

/* 더 보기의 단추 */
const b = MV.hubAdd('<path d="M4 11h16v9H4z" fill="none"/><path d="M8 11V4h8v7M10 7.500h4M9 14.500h6" fill="none"/>'.replace(/00/g, ''), '익명 투표', () => MV.pollOpen()), label = () => { b.hidden = !MV.pollOn(); b.querySelector('span').textContent = net.poll.c ? '투표 결과' : '익명 투표'; }; label();
net.onPoll = did => { clearTimeout(late); busy = false; label(); draw(); if (did && ui.busy() === 'poll') { MV.sfx('ok'); if (!G.me.seat) G.me.avatar.emote('jump'); } };

/* 투표하는 날에는 들어올 때마다 아직 안 한 사람에게 한 번, 끝난 뒤에는 기기마다 한 번 결과를 알려 줍니다 */
let asked = false, seen = 0, quiet = 0, wait = 0; try { seen = +localStorage.getItem(KEY) || 0; } catch {}
MV.steps.push((dt, Z, mode) => {
  if ((wait -= dt) <= 0) { wait = 5; label(); if (net.poll.on && now() > END + 1500) net.vote(-1); }   // 화면을 켜 둔 채 밤 12시를 넘기면 결과를 물어봅니다
  const p = net.poll, ask = open() && p.ok && !p.v && !asked, tell = over() && seen !== POLL.d; if (mode !== 'play' || !net.id || !net.att || net.me.lost || !(ask || tell) || ui.busy() || MV.deco.on || Z.sea || (MV.gaze || 0) > 0) { quiet = 0; return; } if ((quiet += dt) < 2.2) return; quiet = 0;
  if (tell) { seen = POLL.d; try { localStorage.setItem(KEY, seen); } catch {} } else asked = true; MV.pollOpen(); MV.sfx('ok');
});
})();
