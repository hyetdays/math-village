/* 관리자의 입장 알림: 누가 마을에 들어오면 이 기기에만 알림이 옵니다. 관리자 코드를 넣은 뒤 사람 목록에서 켭니다.
 * 이름은 누구나 똑같이 지을 수 있어서 이름이 아니라 관리자 코드로 확인합니다. 한 번 켜 두면 다음부터는 코드를 넣지 않아도 알림이 옵니다. */
(() => {
const MV = window.MV, { net, ui } = MV, b = document.getElementById('rg-open'), can = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; let sub = null, busy = false, late = 0;
const draw = () => { b.hidden = !(net.admin || sub); b.textContent = busy ? '켜는 중이에요' : sub ? '입장 알림 끄기' : '입장 알림 켜기'; b.disabled = busy; }, stop = t => { clearTimeout(late); busy = false; draw(); if (t) ui.toast(t, 8000); };
const reg = () => navigator.serviceWorker.ready, look = async () => { if (!can) return; try { const r = await navigator.serviceWorker.getRegistration('/'); sub = Notification.permission === 'granted' && await r?.pushManager.getSubscription() || null; } catch {} draw(); };
const b64 = v => btoa(String.fromCharCode(...new Uint8Array(v))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), raw = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const off = async () => { const s = sub; sub = null; draw(); net.ring({ off: s.endpoint }); try { await s.unsubscribe(); } catch {} ui.toast('입장 알림을 껐어요'); };
/* 막혀 있을 때의 안내. 휴대폰 설정에서 앱 알림을 켜도, 브라우저가 사이트마다 따로 적어 둔 ‘차단’이 남아 있으면 물어보지도 않고 막습니다 */
const UA = navigator.userAgent, SITE = location.host, KIND = /iPhone|iPad|iPod/.test(UA) ? 'ios' : /SamsungBrowser/i.test(UA) ? 'galaxy' : /Android/i.test(UA) ? 'chrome' : 'pc', PHONE = w => `휴대폰의 ‘설정’ → ‘애플리케이션’에서 ${w}의 알림이 켜져 있는지도 봐 주세요.`, HOW = {
  galaxy: ['‘삼성 인터넷’ 앱을 열고 아래쪽의 줄 세 개 단추 → ‘설정’을 눌러요.', '‘사이트 및 다운로드’ → ‘사이트 알림’을 눌러요. ‘알림’이라고 적힌 휴대폰도 있어요.', `오른쪽 위의 점 세 개 → ‘허용 또는 차단된 사이트’에서 ${SITE}를 찾아 목록에서 지워요.`, PHONE('‘삼성 인터넷’과 ‘수학 마을’')],
  chrome: ['크롬을 열고 오른쪽 위의 점 세 개 → ‘설정’ → ‘사이트 설정’ → ‘알림’을 눌러요.', `차단된 사이트 가운데 ${SITE}를 눌러 알림을 허용해요.`, PHONE('‘크롬’과 ‘수학 마을’')],
  ios: ['홈 화면에 추가한 수학 마을 앱으로 열어야 해요. 사파리 화면에서는 켤 수 없어요.', '아이폰의 ‘설정’ → ‘알림’ → ‘수학 마을’에서 ‘알림 허용’을 켜요.'], pc: ['주소창 왼쪽 끝의 단추를 눌러요.', '알림을 ‘허용’으로 바꿔요.'] };
const guide = p => {
  const L = document.getElementById('rh-ol'); L.textContent = ''; document.getElementById('rh-s').textContent = p === 'default' ? '허용할지 아직 고르지 않았어요. ‘다시 켜 보기’를 누르고 ‘허용’을 골라 주세요. 묻는 창이 안 뜨면 아래처럼 해 주세요.' : `${KIND === 'galaxy' ? '삼성 인터넷' : KIND === 'chrome' ? '크롬' : '브라우저'}에 이 사이트의 알림이 ‘차단’으로 적혀 있어요. 앱 알림을 켜도 이것이 남아 있으면 막혀요.`;
  HOW[KIND].forEach(t => { const li = document.createElement('li'); li.textContent = t; L.append(li); }); ui.show('ringhelp');
};
document.getElementById('rh-go').onclick = () => b.onclick();
/* 설정을 바꾸고 돌아오면 바로 이어서 켭니다 */
navigator.permissions?.query({ name: 'notifications' }).then(s => { s.onchange = () => { if (s.state === 'granted' && ui.busy() === 'ringhelp' && !busy) b.onclick(); }; }).catch(() => {});
b.onclick = async () => {
  if (busy) return; if (sub) { off(); return; } if (!can) { ui.toast('이 화면에서는 알림을 받을 수 없어요. 홈 화면에 설치한 수학 마을 앱에서 켜 주세요', 8000); return; }
  busy = true; draw(); let p = 'denied'; try { p = await Notification.requestPermission(); } catch {} if (p !== 'granted') { stop(); guide(p); return; } if (ui.busy() === 'ringhelp') ui.close();
  late = setTimeout(() => stop('연결이 느려서 켜지 못했어요. 다시 눌러 주세요'), 25000); if (!net.ring({})) stop('아직 서버와 연결되지 않았어요. 잠시 뒤에 다시 눌러 주세요');
};
let mine = null; net.onRing = async m => {
  if (m.k) { try { const r = await reg(), old = await r.pushManager.getSubscription(); if (old) await old.unsubscribe(); mine = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw(m.k) }); net.ring({ sub: { ep: mine.endpoint, p: b64(mine.getKey('p256dh')), a: b64(mine.getKey('auth')) } }); } catch (e) { if (e?.name === 'NotAllowedError') { stop(); guide('denied'); } else stop('휴대폰의 알림 서버와 이어지지 않아서 켜지 못했어요. 인터넷을 확인하고 다시 눌러 주세요'); } return; }
  if (m.w === 'ok') { sub = mine; stop('입장 알림을 켰어요! 시험 알림이 오는지 확인해 주세요'); MV.sfx('ok'); } else { try { await mine?.unsubscribe(); } catch {} stop('알림을 보내지 못했어요. 잠시 뒤에 다시 켜 주세요'); }
};
/* 게임을 보고 있을 때는 게임 안에 띄웁니다 */
if (can) navigator.serviceWorker.addEventListener('message', e => { const d = e.data?.ring; if (d) { ui.toast(`${MV.veil ? MV.veil(String(d.n || '친구')) : d.n} 님이 들어왔어요`, 4000); MV.sfx('pop'); } });
const was = net.onAdmin; net.onAdmin = () => { was?.(); draw(); }; document.getElementById('b-people').addEventListener('click', look); draw(); look();
})();
