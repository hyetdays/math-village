/* 게임이 새로워져서 저절로 새로고침할 때, 있던 자리를 적어 두었다가 그 자리로 바로 돌아옵니다 */
(() => {
const MV = window.MV, { net, ui } = MV, KEY = 'mv-back', G = MV.game; if (!G) return;
MV.keepPlace = () => { if (G.mode !== 'play') return; const m = G.me, V = G.village, s = m.seat, at = m.zone.sea ? { zone: MV.isleZone(V.town), ...V.dock } : { zone: m.zone.id, v: V.town, x: s ? s.ox : m.x, z: s ? s.oz : m.z, ry: m.ry }; try { sessionStorage.setItem(KEY, JSON.stringify({ ...at, t: Date.now() })); } catch {} };
let at = null; try { at = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY); } catch {}
if (!at || Date.now() - at.t > 12e4 || !net.me.n || !MV.goodZone(at.zone) || ![at.x, at.z, at.ry].every(Number.isFinite)) return;
MV.cameBack = true;   // 새로 온 것이 아니라 저절로 새로고침된 것
const end = Date.now() + 15000, go = () => {
  if (G.mode === 'play' || ui.busy() || Date.now() > end) return; if (!net.id) { setTimeout(go, 200); return; }
  const h = MV.homeAt(at.zone); if (h && !net.homes.has(h)) at = null; if (at?.zone === 'c' && at.v > 1 && at.v <= MV.openIsles(net.homes.keys())) G.village.setTown(at.v); G.enter(at || undefined); setTimeout(() => ui.toast('새로워진 마을에 돌아왔어요!', 3500), 500);
}; setTimeout(go, 300);
})();
