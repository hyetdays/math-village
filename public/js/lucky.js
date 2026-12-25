/* 깜짝 2배 (서버 버전). 언제 터질지는 서버만 알고, 맞힌 사람의 화면에만 보입니다.
 * 놀이 방법과 새 소식에는 일부러 적지 않습니다. */
(() => {
const MV = window.MV, ui = MV.ui, net = MV.net, $ = id => document.getElementById(id), won = n => n.toLocaleString('ko-KR');
const clear = () => { document.querySelectorAll('.lucky').forEach(e => e.classList.remove('lucky')); document.querySelectorAll('.shh').forEach(e => e.remove()); };
MV.luckOff = () => { clear(); MV.ateOff?.(); };   // 새 문제를 열 때
const stars = box => { for (let i = 0; i < 24; i++) { const n = document.createElement('span'), a = i / 24 * 6.283, r = 120 + Math.random() * 230; n.className = 'fly'; n.setAttribute('aria-hidden', 'true'); n.textContent = i % 4 ? '★' : '×2'; n.style.cssText = `left:50%;top:50%;color:${['#ffc94d', '#ff9f43', '#ffe08a'][i % 3]};--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r - 80}px;--a:${Math.random() * 500 - 250}deg;z-index:9`; box.append(n); setTimeout(() => n.remove(), 1400); } };
/* m.p: 두 배로 오른 점수, m.x: 더 오른 만큼 */
net.onLucky = m => {
  const p = Math.floor(+m.p || 0), x = Math.floor(+m.x || 0); if (!(x > 0)) return; const now = ui.busy(), end = now === 'quiz' ? $('q-end') : now === 'otter' ? $('ot-end') : null; clear();
  setTimeout(() => MV.play([[784, 0, .3, .09], [1047, .1, .3, .09], [1319, .2, .3, .09], [1568, .3, .7, .11], [2093, .42, .8, .07]]), 260);
  if (end && !end.hidden && !end.classList.contains('no')) {
    const t = end.querySelector('b'), s = end.querySelector('p'), first = s.firstChild; end.classList.add('lucky'); t.textContent = `깜짝 2배! +${won(p)}점`;
    if (first?.nodeType === 3) first.data = first.data.replace(/모두 [\d,]+점/, `모두 ${won(net.me.pt)}점`); const q = document.createElement('p'); q.className = 'shh'; q.textContent = '쉿! 이 행운은 나만 볼 수 있어요'; t.after(q); stars($(now)); return;
  }
  MV.game.plus?.(`+${x}`); ui.toast(`깜짝 2배! 방금 맞힌 문제로 ${won(x)}점을 더 받았어요. 쉿, 나만 아는 행운이에요`, 6000);
};
})();
