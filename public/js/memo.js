/* 문제 창의 풀이 메모장: 손가락, 펜, 마우스로 쓰거나 타자로 칩니다. 접었다 펴도 남아 있고, 새 문제가 나오면 새 종이가 됩니다. 이 기기 밖으로는 나가지 않습니다. */
(() => {
const MV = window.MV, { ui } = MV, $ = id => document.getElementById(id), P = $('q-pad'), C = $('qp-c'), T = $('qp-t'), box = $('qp-in'), g = C.getContext('2d'), KEY = 'math-village-memo', INK = ['#2b3f48', '#d9472f', '#3a6fd8'], NAME = ['검정 연필', '빨강 연필', '파랑 연필'];
let on = false, L = [], cur = null, id = null, tool = 0, W = 0, big = false, type = false, pen = false; try { on = localStorage.getItem(KEY) === '1'; } catch {}
/* 획: { c: 0~2 연필, 3 지우개, p: [x, y, …] } 가로 너비를 1로 봅니다. { all: 1 }은 모두 지우기(되돌릴 수 있게 남깁니다) */
const style = c => { g.globalCompositeOperation = c === 3 ? 'destination-out' : 'source-over'; g.strokeStyle = g.fillStyle = INK[c] || '#000'; g.lineWidth = c === 3 ? 26 : 2.6; g.lineCap = g.lineJoin = 'round'; };
const stroke = s => { const p = s.p, n = p.length; style(s.c); g.beginPath(); if (n < 4) { g.arc(p[0] * W, p[1] * W, g.lineWidth / 2, 0, 7); g.fill(); return; } g.moveTo(p[0] * W, p[1] * W); for (let i = 2; i < n - 2; i += 2) g.quadraticCurveTo(p[i] * W, p[i + 1] * W, (p[i] + p[i + 2]) / 2 * W, (p[i + 1] + p[i + 3]) / 2 * W); g.lineTo(p[n - 2] * W, p[n - 1] * W); g.stroke(); };
const paint = () => { g.clearRect(0, 0, C.width, C.height); let from = 0; L.forEach((s, i) => { if (s.all) from = i + 1; }); for (let i = from; i < L.length; i++) stroke(L[i]); if (cur) stroke(cur); tools(); };
const fit = () => { const w = box.clientWidth, h = box.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (!w || !h || type) return; if (C.width !== Math.round(w * d) || C.height !== Math.round(h * d)) { C.width = Math.round(w * d); C.height = Math.round(h * d); } g.setTransform(d, 0, 0, d, 0, 0); W = w; paint(); };
const blank = () => !L.length || !!L[L.length - 1].all, tools = () => { $('qp-undo').disabled = !L.length; $('qp-all').disabled = blank(); $('qp-pens').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === tool)); };
/* 쓰기. 펜을 쓰는 동안에는 손바닥이 닿아도 쓰지 않습니다 */
const add = e => { const r = C.getBoundingClientRect(), p = cur.p, x = (e.clientX - r.left) / W, y = (e.clientY - r.top) / W, n = p.length; if (n && Math.hypot(x - p[n - 2], y - p[n - 1]) * W < 1.2) return; p.push(+x.toFixed(4), +y.toFixed(4)); };
C.onpointerdown = e => { if (e.pointerType === 'pen') pen = true; if (cur || e.button || (pen && e.pointerType === 'touch')) return; e.preventDefault(); document.activeElement?.blur?.(); id = e.pointerId; try { C.setPointerCapture(id); } catch {} cur = { c: tool, p: [] }; add(e); stroke(cur); };
C.onpointermove = e => { if (!cur || e.pointerId !== id) return; e.preventDefault(); const l = e.getCoalescedEvents?.() || []; (l.length ? l : [e]).forEach(add); if (cur.c === 3 || cur.p.length < 40) paint(); else { const p = cur.p, n = Math.max(0, p.length - 14); stroke({ c: cur.c, p: p.slice(n - n % 2) }); } };
const up = e => { if (!cur || e.pointerId !== id) return; L.push(cur); cur = null; if (L.length > 900) L.shift(); paint(); }; C.onpointerup = C.onpointercancel = up; C.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
/* 연필과 지우개 */
[...INK, ''].forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; if (c) { b.className = 'dot'; b.style.setProperty('--c', c); b.setAttribute('aria-label', NAME[i]); b.title = NAME[i]; } else b.textContent = '지우개'; b.onclick = () => { tool = i; tools(); }; $('qp-pens').append(b); });
$('qp-undo').onclick = () => { L.pop(); paint(); }; $('qp-all').onclick = () => { if (!blank()) { L.push({ all: 1 }); if (tool === 3) tool = 0; paint(); MV.sfx('page'); } };
const view = () => { P.hidden = !on; P.classList.toggle('big', big); P.classList.toggle('type', type); $('q-memo').setAttribute('aria-expanded', on); C.hidden = type; T.hidden = !type; $('qp-tool').hidden = type; $('qp-big').textContent = big ? '작게' : '크게'; $('qp-hand').setAttribute('aria-pressed', !type); $('qp-type').setAttribute('aria-pressed', type); if (on) fit(); };
const turn = v => { on = v; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch {} view(); MV.sfx('page'); if (on) P.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
$('q-memo').onclick = () => turn(!on); $('qp-x').onclick = () => { turn(false); $('q-memo').focus({ preventScroll: true }); };
$('qp-big').onclick = () => { big = !big; view(); P.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; $('qp-hand').onclick = () => { type = false; view(); }; $('qp-type').onclick = () => { type = true; view(); T.focus({ preventScroll: true }); };
T.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); T.blur(); } });
addEventListener('keydown', e => { if (on && !type && ui.busy() === 'quiz' && (e.ctrlKey || e.metaKey) && !e.shiftKey && e.code === 'KeyZ' && document.activeElement?.tagName !== 'INPUT') { e.preventDefault(); $('qp-undo').click(); } });
new ResizeObserver(() => { if (on && !P.hidden) fit(); }).observe(box);
/* 새 문제가 나오면 새 종이 */
const quiz = ui.quiz; ui.quiz = (...a) => { L = []; cur = null; T.value = ''; pen = false; if (tool === 3) tool = 0; quiz(...a); view(); };
})();
