/* 출석 도장 카드: 하루에 한 번, 7칸을 채우면 새 카드. n번째 도장은 꼭짓점이 n개입니다. */
(() => {
const MV = window.MV, { net, ui, STAMPS } = MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const COLOR = ['#e8505b', '#e8780c', '#4a9d4f', '#1f8f8a', '#4f86e8', '#9a62c9', '#e39a00'], SAY = ['첫 번째 도장, 점 하나!', '두 번째 도장은 선분!', '세 번째 도장은 삼각형!', '네 번째 도장은 사각형!', '다섯 번째 도장은 오각형!', '여섯 번째 도장은 육각형!', '일곱 번째 도장은 칠각별!'];
const shape = n => {
  const c = COLOR[n - 1], at = (i, r = n === 7 ? 17 : 14) => { const a = i / n * Math.PI * 2 - Math.PI / 2 + (n === 4 ? Math.PI / 4 : n === 2 ? Math.PI / 4 : 0); return [(20 + r * Math.cos(a)).toFixed(1), (20 + (n === 3 ? 2 : 0) + r * Math.sin(a)).toFixed(1)]; }, P = Array.from({ length: n }, (_, i) => at(i)), dot = P.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="${c}" stroke="none"/>`).join('');
  const body = n === 1 ? `<circle cx="20" cy="20" r="6" fill="${c}" stroke="none"/><circle cx="20" cy="20" r="13" fill="none" stroke-width="2" stroke-dasharray="3 5"/>` : `<path d="M${(n === 7 ? P.map((_, i) => P[i * 3 % 7]) : P).map(p => p.join(' ')).join('L')}Z" fill="${n === 2 ? 'none' : c}" fill-opacity="${n === 7 ? 1 : .22}"${n === 7 ? ' stroke-width="2"' : ''}/>${n === 7 ? '' : dot}`;
  return `<svg viewBox="0 0 40 40" aria-hidden="true" stroke="${c}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
};
let busy = 0, got = 0, pop = false, asked = 0;
const done = () => !!net.att && net.att.last >= net.today(), old = () => (net.att?.n || 0) > 0 || net.me.pt > 0;
const draw = () => {
  $('b-day').hidden = !net.att || done(); if (ui.busy() !== 'day') return; const { n } = net.att, ok = done(), k = ok ? (n - 1) % 7 + 1 : n % 7, d = new Date(Date.now() + MV.clockGap + 324e5); $('dy-s').textContent = `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 ${'일월화수목금토'[d.getUTCDay()]}요일${n ? `, ${n}번 출석` : ''}`;
  const L = $('dy'); L.textContent = ''; STAMPS.forEach((p, i) => { const li = el('li', i < k ? 'on' : !ok && i === k ? 'now' : ''); li.innerHTML = shape(i + 1); li.prepend(el('span', '', !ok && i === k ? '오늘' : `${i + 1}번째`)); li.append(el('b', '', `${p}점`)); if (pop && i === k - 1) li.classList.add('hit'); li.setAttribute('aria-label', `${i + 1}번째 ${p}점, ${i < k ? '찍음' : '아직'}`); L.append(li); });
  pop = false; $('dy-m').textContent = got ? `${SAY[k - 1]} ${got}점을 받았어요` : ok ? '오늘 도장은 찍었어요' : k === 6 ? '이번 도장은 20점이에요!' : `오늘은 ${STAMPS[k]}점, 7번째에는 20점!`;
  const b = $('dy-go'); b.disabled = !!busy; b.textContent = busy ? '찍는 중이에요' : ok ? '내일 또 올게요' : '도장 찍기';
};
const open = () => { if (!net.att) return; got = 0; ui.show('day'); draw(); };
$('b-day').onclick = open; $('dy-open').onclick = open;
$('dy-go').onclick = () => {
  if (busy) return; if (done()) { ui.close(); return; } if (!net.stamp()) { ui.toast(net.why, 5000); return; } const t = busy = Date.now(); draw();
  setTimeout(() => { if (busy !== t) return; busy = 0; net.forget('stamp'); draw(); ui.toast('연결이 느려서 도장을 찍지 못했어요. 다시 눌러 주세요', 6000); }, 25000);
};
MV.stampOn = (how, p) => { if (how) { busy = 0; got = how === 'ok' ? p : 0; pop = !!got; if (got) { MV.sfx(got > 5 ? 'ok' : 'buy'); MV.game.me.avatar.emote('jump'); if (ui.busy() !== 'day') ui.toast(`출석 도장을 찍고 ${got}점을 받았어요!`, 5000); } } draw(); };
/* 들어오면 하루에 한 번 카드를 보여 줍니다. 처음 온 사람에게는 걷는 법을 먼저 알려 주고 나중에 말로만 알립니다. */
MV.stampHello = (again = 0) => {
  if (!net.att) { if (again < 12) setTimeout(() => MV.stampHello(again + 1), 500); return; } if (done() || asked === net.today()) return; asked = net.today();
  if (!old()) { setTimeout(() => { if (!done() && !document.body.classList.contains('title')) ui.toast('오늘의 출석 도장을 찍고 5점을 받아 보세요! 달력 단추를 누르면 돼요', 6000); }, 7600); return; }
  if (!ui.busy() && !document.body.classList.contains('title')) open();
};
let day = net.today(); setInterval(() => { if (day !== net.today()) { day = net.today(); got = 0; draw(); } else if (ui.busy() !== 'day') draw(); }, 20000); draw();
})();
