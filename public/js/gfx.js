/* 화면이 검게 나올 때 스스로 고치기
 * 휴대폰에서는 메모리가 모자라거나 다른 앱에 다녀오면 3D 그리기가 끊길 수 있습니다. 끊긴 채로 있거나 화면이 온통 검으면 있던 자리로 새로고침하고,
 * 그래도 되풀이되면 그 기기에서만 하루 동안 가볍게 그립니다(main.js의 MV.low). */
(() => {
const MV = window.MV, { ui, net } = MV, G = MV.game; if (!G) return;
const KEY = 'math-village-gfx', LOG = 'mv-gfx', cv = G.gl.domElement; let going = false;
/* 최근 10분 동안 고친 횟수. 처음이면 새로고침만, 두 번째부터는 한 단계씩 가볍게. 네 번을 넘으면 멈추고 알려 줍니다 */
const fix = why => {
  if (going) return; going = true; let l = []; try { l = JSON.parse(sessionStorage.getItem(LOG) || '[]').filter(t => Date.now() - t < 6e5); } catch {}
  if (l.length > 3) { ui.toast('3D 화면이 잘 나오지 않아요. 다른 앱이나 창을 닫고 다시 들어와 주세요', 9000); return; }
  l.push(Date.now()); const low = Math.min(2, Math.max(MV.low, l.length - 1)); try { sessionStorage.setItem(LOG, JSON.stringify(l)); if (low) localStorage.setItem(KEY, `${low}|${Date.now()}`); } catch { return; }
  net.trouble?.(why, low); ui.toast('화면을 다시 불러올게요', 3000); setTimeout(() => { MV.keepPlace?.(); location.reload(); }, 700);
};
/* 끊겼을 때: 3초 안에 저절로 돌아오지 않으면 다시 불러옵니다 */
const check = () => { if (!document.hidden && G.gl.getContext().isContextLost()) fix('lost'); };
cv.addEventListener('webglcontextlost', () => setTimeout(check, 3000));
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(check, 3000); });
/* 검은 화면 찾기: 3초마다 화면의 가로줄 셋을 읽어, 거의 까만 점이 60%를 넘는 일이 세 번 이어지면 고칩니다 */
let wait = 4, dark = 0, buf = null; const inky = gl => {
  const c = gl.getContext(), w = c.drawingBufferWidth, h = c.drawingBufferHeight; if (!w || c.isContextLost()) return false; if (!buf || buf.length !== w * 4) buf = new Uint8Array(w * 4); let n = 0;
  for (const y of [.3, .5, .68]) { c.readPixels(0, Math.floor(h * y), w, 1, c.RGBA, c.UNSIGNED_BYTE, buf); for (let i = 0; i < buf.length; i += 4) if (buf[i] + buf[i + 1] + buf[i + 2] < 24) n++; } return n / (w * 3) > .6;
};
MV.inky = () => inky(G.gl);
MV.drawn = (gl, dt) => { if ((wait -= dt) > 0 || MV.photo?.on) return; wait = 3; dark = inky(gl) ? dark + 1 : 0; if (dark > 2) fix('dark'); };
})();
