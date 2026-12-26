/* 같은 캐릭터로 다른 화면(앱, 웹, 다른 기기)에서 들어왔을 때. 서버는 마지막에 들어온 화면만 남기고 먼저 있던 화면에 twin을 보냅니다(net.js).
 * 이 화면을 보고 있던 중이면 안내를 띄우고 게임을 멈춥니다. 다른 앱을 보던 중이었으면 돌아왔을 때 저절로 이어집니다. */
(() => {
const MV = window.MV, { net } = MV, $ = id => document.getElementById(id), box = $('twin'); if (!box || !MV.game) return;
const show = on => { if (box.hidden !== on) return; box.hidden = !on; MV.game.paused = on; const ac = MV.audio(); if (on) { ac?.suspend().catch(() => {}); setTimeout(() => $('tw-go').focus({ preventScroll: true }), 60); } else ac?.resume().catch(() => {}); };
net.onTwin = show; $('tw-go').onclick = () => net.resume();
/* 안내가 떠 있는 동안에는 키보드로 뒤의 게임을 움직이지 않습니다 */
addEventListener('keydown', e => { if (!box.hidden) { e.stopImmediatePropagation(); if (!['Enter', ' ', 'Tab'].includes(e.key)) e.preventDefault(); else if (e.key === 'Tab') { e.preventDefault(); $('tw-go').focus(); } } }, true);
})();
