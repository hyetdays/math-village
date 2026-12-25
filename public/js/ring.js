/* 관리자의 입장 알림: 누가 마을에 들어오면 이 기기에만 알림이 옵니다. 관리자 코드를 넣은 뒤 사람 목록에서 켭니다.
 * 이름은 누구나 똑같이 지을 수 있어서 이름이 아니라 관리자 코드로 확인합니다. 한 번 켜 두면 다음부터는 코드를 넣지 않아도 알림이 옵니다. */
(() => {
const MV = window.MV, { net, ui } = MV, b = document.getElementById('rg-open'), can = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; let sub = null, busy = false, late = 0;
const draw = () => { b.hidden = !(net.admin || sub); b.textContent = busy ? '켜는 중이에요' : sub ? '입장 알림 끄기' : '입장 알림 켜기'; b.disabled = busy; }, stop = t => { clearTimeout(late); busy = false; draw(); if (t) ui.toast(t, 8000); };
const reg = () => navigator.serviceWorker.ready, look = async () => { if (!can) return; try { const r = await navigator.serviceWorker.getRegistration('/'); sub = Notification.permission === 'granted' && await r?.pushManager.getSubscription() || null; } catch {} draw(); };
const b64 = v => btoa(String.fromCharCode(...new Uint8Array(v))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), raw = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const off = async () => { const s = sub; sub = null; draw(); net.ring({ off: s.endpoint }); try { await s.unsubscribe(); } catch {} ui.toast('입장 알림을 껐어요'); };
b.onclick = async () => {
  if (busy) return; if (sub) { off(); return; } if (!can) { ui.toast('이 화면에서는 알림을 받을 수 없어요. 홈 화면에 설치한 수학 마을 앱에서 켜 주세요', 8000); return; }
  busy = true; draw(); let p = 'denied'; try { p = await Notification.requestPermission(); } catch {}
  if (p !== 'granted') { stop('알림이 막혀 있어요. 휴대폰 설정의 앱 알림에서 수학 마을(또는 쓰는 브라우저)을 켜고 다시 눌러 주세요'); return; }
  late = setTimeout(() => stop('연결이 느려서 켜지 못했어요. 다시 눌러 주세요'), 25000); if (!net.ring({})) stop('아직 서버와 연결되지 않았어요. 잠시 뒤에 다시 눌러 주세요');
};
let mine = null; net.onRing = async m => {
  if (m.k) { try { const r = await reg(), old = await r.pushManager.getSubscription(); if (old) await old.unsubscribe(); mine = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw(m.k) }); net.ring({ sub: { ep: mine.endpoint, p: b64(mine.getKey('p256dh')), a: b64(mine.getKey('auth')) } }); } catch { stop('이 기기에서 알림을 켜지 못했어요. 크롬이나 삼성 인터넷으로 설치한 앱에서 다시 해 주세요'); } return; }
  if (m.w === 'ok') { sub = mine; stop('입장 알림을 켰어요! 시험 알림이 오는지 확인해 주세요'); MV.sfx('ok'); } else { try { await mine?.unsubscribe(); } catch {} stop('알림을 보내지 못했어요. 잠시 뒤에 다시 켜 주세요'); }
};
/* 게임을 보고 있을 때는 게임 안에 띄웁니다 */
if (can) navigator.serviceWorker.addEventListener('message', e => { const d = e.data?.ring; if (d) { ui.toast(`${MV.veil ? MV.veil(String(d.n || '친구')) : d.n} 님이 들어왔어요`, 4000); MV.sfx('pop'); } });
const was = net.onAdmin; net.onAdmin = () => { was?.(); draw(); }; document.getElementById('b-people').addEventListener('click', look); draw(); look();
})();
