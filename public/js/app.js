/* 홈 화면 앱: 설치 단추와 기기별 안내, 앱으로 열었을 때의 뒤로 가기 */
(() => {
const MV = window.MV, { net, ui } = MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const UA = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), kakao = /KAKAOTALK/i.test(UA), inapp = kakao || /Instagram|FBAN|FBAV|\bLine\/|NAVER\(inapp|DaumApps|Threads/i.test(UA), galaxy = /SamsungBrowser/i.test(UA), droid = /Android/i.test(UA);
const app = MV.asApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; let ask = null, tab = '';
if ('serviceWorker' in navigator) addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });

/* ---------- 설치 안내 ---------- 저장: 아이폰의 앱과, 카카오톡 같은 앱 안의 브라우저는 저장하는 곳이 따로라서 코드로 이어야 합니다 */
const HOW = {
  ios: ['아이폰, 아이패드', ['사파리에서 공유 단추를 눌러요. 네모에서 화살표가 위로 나오는 모양이에요. 안 보이면 점 세 개를 먼저 눌러요.', '‘홈 화면에 추가’를 골라요. 안 보이면 ‘더 보기’를 눌러요.', '‘추가’를 누르면 홈 화면에 수학 마을이 생겨요.'], '아이폰은 앱과 사파리가 기록을 따로 저장해요. 코드를 복사해 두었다가 앱을 처음 열 때 넣으면 쓰던 캐릭터로 이어져요.'],
  galaxy: ['갤럭시 (삼성 인터넷)', ['아래쪽의 줄 세 개 단추를 눌러요.', '‘현재 페이지 추가’를 누르고 ‘홈 화면’을 골라요.', '‘추가’를 누르면 홈 화면에 수학 마을이 생겨요.'], ''],
  chrome: ['크롬', ['오른쪽 위의 점 세 개를 눌러요.', '‘홈 화면에 추가’나 ‘앱 설치’를 골라요.', '‘설치’를 누르면 홈 화면에 수학 마을이 생겨요.'], ''],
  pc: ['컴퓨터', ['크롬이나 엣지로 수학 마을을 열어요.', '주소창 오른쪽 끝의 설치 단추를 눌러요. 화면에 화살표가 있는 모양이에요.', '‘설치’를 누르면 바탕 화면에서 바로 열 수 있어요.'], ''],
};
const mine = ios ? 'ios' : galaxy ? 'galaxy' : droid ? 'chrome' : 'pc';
const draw = () => {
  if (ui.busy() !== 'app') return; const direct = !!ask && tab === mine, stuck = inapp && tab === mine, [, steps, note] = HOW[tab]; $('ap-tabs').textContent = '';
  for (const k in HOW) { const b = el('button', '', HOW[k][0]); b.type = 'button'; b.setAttribute('aria-pressed', k === tab); b.onclick = () => { tab = k; draw(); }; $('ap-tabs').append(b); }
  $('ap-now').hidden = !direct; $('ap-out').hidden = !stuck; $('ap-open').hidden = !kakao; $('ap-ol').hidden = direct || stuck; $('ap-ol').textContent = ''; steps.forEach(t => $('ap-ol').append(el('li', '', t)));
  $('ap-outp').textContent = kakao ? '지금은 카카오톡 안에서 열려 있어서 설치할 수 없어요. 아래 단추로 원래 브라우저에서 연 다음 설치해 주세요.' : `지금은 다른 앱 안에서 열려 있어서 설치할 수 없어요. 화면의 점 세 개를 누르고 ‘${ios ? '외부 브라우저에서 열기' : '브라우저에서 열기'}’를 고른 다음 설치해 주세요.`;
  const say = stuck ? '브라우저마다 기록을 따로 저장해요. 코드를 복사해 두었다가 새로 연 곳에 넣으면 쓰던 캐릭터로 이어져요.' : note; $('ap-code').hidden = !say || !net.me.n; $('ap-note').textContent = say; $('ap-c').textContent = net.code();
};
const open = () => { tab = mine; ui.show('app'); draw(); }; $('b-app').onclick = open; $('b-app').hidden = app;
$('ap-copy').onclick = async () => { try { await navigator.clipboard.writeText(net.code()); ui.toast('코드를 복사했어요. 앱을 열고 붙여 넣어 주세요', 4500); } catch { ui.toast(net.code(), 9000); } };
$('ap-open').onclick = () => { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent((MV.link?.() || location.origin + '/') + '#code'); };
$('ap-now').onclick = async () => { const e = ask; if (!e) return; ask = null; e.prompt(); try { await e.userChoice; } catch {} draw(); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; draw(); });
addEventListener('appinstalled', () => { ask = null; $('b-app').hidden = true; if (ui.busy() === 'app') ui.close(); ui.toast('설치했어요! 홈 화면에서 수학 마을을 찾아보세요', 6000); MV.sfx('ok'); });
/* 앱을 처음 열었거나 카카오톡에서 넘어왔는데(#code) 기록이 없으면 쓰던 코드를 넣을 수 있게 */
if ((app || location.hash === '#code') && !net.me.n) { $('ap-hi').hidden = false; $('ap-hi').querySelector('button').onclick = () => $('cd-open').click(); }

/* 조금 놀아 본 사람에게 한 번만 알려 줍니다 */
const KEY = 'math-village-app'; let told = app, t = 0; try { told ||= localStorage.getItem(KEY) === '1'; } catch {}
if (MV.touch && !told) MV.steps.push((dt, Z, mode) => { if (told || mode !== 'play' || !net.id || ui.busy() || $('toast').classList.contains('on')) return; t += dt; if (t < 240) return; told = true; try { localStorage.setItem(KEY, '1'); } catch {} ui.toast('수학 마을을 앱으로 설치할 수 있어요! 옷 모양 단추를 누르고 ‘앱으로 설치하기’를 골라 보세요', 8000); });

/* ---------- 앱의 뒤로 가기 ---------- 창이 열려 있으면 창만 닫고, 아니면 두 번 눌러야 나갑니다 */
if (!app) return; const G = MV.game; let armed = false, last = 0; const arm = () => { armed = true; history.pushState({ mv: 1 }, ''); };
MV.steps.push((dt, Z, mode) => { if (!armed && mode === 'play') arm(); });
addEventListener('popstate', () => {
  armed = false; if (ui.busy() === 'photo') $('ph-x').click(); else if (ui.busy()) ui.close(); else if (!$('say').hidden) ui.sayPanel(false); else if (MV.deco.on) MV.deco.close(); else if (G.mode !== 'play') { return; } else if (performance.now() - last < 2500) { history.back(); return; } else { last = performance.now(); ui.toast('한 번 더 누르면 수학 마을에서 나가요', 2400); }
  arm();
});
})();
