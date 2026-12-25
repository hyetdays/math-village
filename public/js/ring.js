/* 관리자의 입장 알림: 누가 마을에 들어오면 이 기기에만 알림이 옵니다. 관리자 코드를 넣은 뒤 사람 목록에서 켭니다.
 * 이름은 누구나 똑같이 지을 수 있어서 이름이 아니라 관리자 코드로 확인합니다. 한 번 켜 두면 다음부터는 코드를 넣지 않아도 알림이 옵니다. */
(() => {
const MV = window.MV, { net, ui } = MV, b = document.getElementById('rg-open'), can = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; let sub = null, busy = '', late = 0, run = 0;
const KEY = 'math-village-ring', done = on => { try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch {} }, was1 = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };   // 서버에 등록까지 끝난 기기인지
const draw = () => { b.hidden = !(net.admin || sub); b.textContent = busy || (sub ? '입장 알림 끄기' : '입장 알림 켜기'); b.disabled = !!busy; }, stop = t => { clearTimeout(late); busy = ''; draw(); if (t) ui.toast(t, 12000); };
/* 지금 무엇을 기다리는지 단추에 적고, 너무 오래 걸리면 멈춥니다. 멈춘 까닭을 알 수 있게 괄호 안에 몇 번째에서 멈췄는지 적습니다 */
const step = (t, ms, f) => { clearTimeout(late); busy = t; draw(); late = setTimeout(f, ms); };
const reg = () => navigator.serviceWorker.ready, look = async () => { if (!can) return; try { const r = await navigator.serviceWorker.getRegistration('/'); sub = was1() && Notification.permission === 'granted' && await r?.pushManager.getSubscription() || null; } catch {} draw(); };
const b64 = v => btoa(String.fromCharCode(...new Uint8Array(v))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), raw = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const off = async () => { const s = sub; sub = null; done(false); draw(); net.ring({ off: s.endpoint }); try { await s.unsubscribe(); } catch {} ui.toast('입장 알림을 껐어요'); };
/* 막혀 있을 때의 안내. 크롬은 사이트마다 따로 적어 둔 ‘차단’이 남아 있으면 묻지 않고 막습니다. 삼성 인터넷으로 설치한 앱은 앱 알림을 허용해도 묻는 창이 뜨지 않거나 알림이 오지 않는 문제가 알려져 있어서(SamsungInternet/support 123번), 크롬에서 켜도록 안내합니다 */
const UA = navigator.userAgent, SITE = location.host, KIND = /iPhone|iPad|iPod/.test(UA) ? 'ios' : /SamsungBrowser/i.test(UA) ? 'galaxy' : /Android/i.test(UA) ? 'chrome' : 'pc', PHONE = w => `휴대폰의 ‘설정’ → ‘애플리케이션’에서 ${w}의 알림이 켜져 있는지도 봐 주세요.`, HOW = {
  galaxy: ['아래 ‘이어하기 코드 복사’를 눌러요.', `‘크롬에서 열기’를 눌러요. 안 열리면 크롬 앱을 열고 주소창에 ${SITE}를 적어요.`, '크롬에서 ‘다른 코드로 이어하기’를 눌러 복사한 코드를 붙여 넣고 마을로 들어가요.', '관리자 코드를 넣고, 사람 목록에서 ‘입장 알림 켜기’를 누른 다음 ‘허용’을 골라요.'],
  chrome: ['크롬을 열고 오른쪽 위의 점 세 개 → ‘설정’ → ‘사이트 설정’ → ‘알림’을 눌러요.', `차단된 사이트 가운데 ${SITE}를 눌러 알림을 허용해요.`, PHONE('‘크롬’과 ‘수학 마을’')],
  ios: ['홈 화면에 추가한 수학 마을 앱으로 열어야 해요. 사파리 화면에서는 켤 수 없어요.', '아이폰의 ‘설정’ → ‘알림’ → ‘수학 마을’에서 ‘알림 허용’을 켜요.'], pc: ['주소창 왼쪽 끝의 단추를 눌러요.', '알림을 ‘허용’으로 바꿔요.'] };
const guide = p => {
  const L = document.getElementById('rh-ol'); L.textContent = ''; document.getElementById('rh-s').textContent = KIND === 'galaxy' ? '삼성 인터넷으로 설치한 앱에서는 휴대폰 설정에서 알림을 허용해도 켜지지 않을 때가 있어요. 크롬에서 한 번만 켜 두면 알림이 와요. 게임은 지금 쓰는 앱에서 그대로 하면 돼요.' : p === 'default' ? '허용할지 아직 고르지 않았어요. ‘다시 켜 보기’를 누르고 ‘허용’을 골라 주세요. 묻는 창이 안 뜨면 아래처럼 해 주세요.' : `${KIND === 'chrome' ? '크롬' : '브라우저'}에 이 사이트의 알림이 ‘차단’으로 적혀 있어요. 앱 알림을 켜도 이것이 남아 있으면 막혀요.`; document.getElementById('rh-h').textContent = KIND === 'galaxy' ? '크롬에서 켜 주세요' : '알림이 막혀 있어요'; document.getElementById('rh-ch').hidden = KIND !== 'galaxy'; document.getElementById('rh-n').hidden = KIND === 'galaxy'; document.getElementById('rh-go').className = KIND === 'galaxy' ? 'plain' : 'main';
  HOW[KIND].forEach(t => { const li = document.createElement('li'); li.textContent = t; L.append(li); }); ui.show('ringhelp');
};
document.getElementById('rh-go').onclick = () => b.onclick();
document.getElementById('rh-copy').onclick = async e => { try { await navigator.clipboard.writeText(net.code()); e.target.textContent = '코드를 복사했어요'; } catch { ui.toast(net.code(), 9000); } };
document.getElementById('rh-open').href = `intent://${SITE}/#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent('https://play.google.com/store/apps/details?id=com.android.chrome')};end`;
/* 설정을 바꾸고 돌아오면 바로 이어서 켭니다 */
navigator.permissions?.query({ name: 'notifications' }).then(s => { s.onchange = () => { if (s.state === 'granted' && ui.busy() === 'ringhelp' && !busy) b.onclick(); }; }).catch(() => {});
b.onclick = async () => {
  if (busy) return; if (sub) { off(); return; } if (!can) { ui.toast('이 화면에서는 알림을 받을 수 없어요. 홈 화면에 설치한 수학 마을 앱에서 켜 주세요', 8000); return; }
  /* 묻는 창이 뜨지 않은 채 멈추는 휴대폰이 있어서, 12초 동안 답이 없으면 안내를 띄웁니다. 그 뒤에라도 허용하면 이어서 켭니다 */
  const n = ++run; let p = 'denied'; if (Notification.permission !== 'granted') { step('‘허용’을 눌러 주세요', 12000, () => { stop(); guide('default'); }); try { p = await Notification.requestPermission(); } catch {} } else p = 'granted'; if (n !== run) return; if (p !== 'granted') { stop(); guide(p); return; } if (ui.busy() === 'ringhelp') ui.close();
  step('1/3 서버에 묻는 중', 12000, () => stop('서버가 대답하지 않아요. 앱을 닫았다가 다시 열고, 관리자 코드를 넣은 뒤 눌러 주세요 (1번에서 멈춤)')); if (!net.ring({})) stop('아직 서버와 연결되지 않았어요. 잠시 뒤에 다시 눌러 주세요');
};
let mine = null, old1 = null; net.onRing = async m => {
  if (m.k) { step('2/3 휴대폰과 잇는 중', 45000, () => stop('휴대폰의 알림 서버가 대답하지 않아요. 앱을 완전히 닫았다가 다시 열어 주세요 (2번에서 멈춤)')); try {
    const r = await reg(), old = await r.pushManager.getSubscription(), same = old?.options?.applicationServerKey && b64(old.options.applicationServerKey) === m.k; if (old && !same) await old.unsubscribe(); const join = () => r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw(m.k) });
    mine = same ? old : await join().catch(async e => { if (e?.name === 'NotAllowedError') throw e; await new Promise(f => setTimeout(f, 2500)); return join(); }); step('3/3 시험 알림 보내는 중', 20000, () => stop('시험 알림을 보내지 못했어요. 잠시 뒤에 다시 눌러 주세요 (3번에서 멈춤)')); net.ring({ sub: { ep: mine.endpoint, p: b64(mine.getKey('p256dh')), a: b64(mine.getKey('auth')) } }); } catch (e) { if (e?.name === 'NotAllowedError') { stop(); guide('denied'); } else stop(`휴대폰의 알림 서버와 이어지지 않아서 켜지 못했어요. 인터넷을 확인하고 다시 눌러 주세요 (2번에서 멈춤, ${e?.name || '모름'})`); } return; }
  if (m.w === 'quiet') { sub = old1; done(true); draw(); return; }
  if (m.w === 'ok') { sub = mine; done(true); stop('입장 알림을 켰어요! 시험 알림이 오는지 확인해 주세요'); MV.sfx('ok'); } else { try { await mine?.unsubscribe(); } catch {} stop(`시험 알림을 보내지 못했어요. 잠시 뒤에 다시 켜 주세요 (3번에서 멈춤, ${m.c || m.w})`); }
};
/* 게임을 보고 있을 때는 게임 안에 띄웁니다 */
if (can) navigator.serviceWorker.addEventListener('message', e => { const d = e.data?.ring; if (d) { ui.toast(`${MV.veil ? MV.veil(String(d.n || '친구')) : d.n} 님이 들어왔어요`, 4000); MV.sfx('pop'); } });
/* 켜다가 끊겼거나 이미 켜 둔 기기에서 관리자로 확인되면, 조용히 한 번 더 등록합니다. 일부러 끈 기기는 받을 곳이 지워져 있어서 다시 켜지지 않습니다 */
const was = net.onAdmin; net.onAdmin = async () => { was?.(); draw(); if (!can || Notification.permission !== 'granted') return; try { old1 = await (await navigator.serviceWorker.getRegistration('/'))?.pushManager.getSubscription(); if (old1 && !busy) net.ring({ sub: { ep: old1.endpoint, p: b64(old1.getKey('p256dh')), a: b64(old1.getKey('auth')) }, q: 1 }); } catch {} }; document.getElementById('b-people').addEventListener('click', look); draw(); look();
})();
