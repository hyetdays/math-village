/* ‘더 보기’ 창: 가끔 쓰는 단추를 이름과 함께 한곳에 모읍니다. 원래 있던 단추를 그대로 옮겨 와서 하는 일은 같습니다.
 * 늘 떠 있는 것은 섬 이름, 다른 섬 가기, 사람, 지도, 더 보기, 화면 돌리기, 내 점수, 말하기뿐이고, 선물·방명록·출석은 볼 것이 있을 때만 나옵니다. */
(() => {
const MV = window.MV, { ui } = MV, $ = id => document.getElementById(id), KEY = 'math-village-more', box = $('hu'), I = (...p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p.join('')}</svg>`;
const put = (b, name) => { b.removeAttribute('aria-label'); b.classList.add('hu'); b.type = 'button'; const s = document.createElement('span'); s.textContent = name; b.append(s); box.append(b); return b; }, make = (icon, name, f) => { const b = document.createElement('button'); b.className = 'tool'; b.innerHTML = icon; b.onclick = f; return put(b, name); };
put($('b-photo'), '사진 찍기'); put($('b-pal'), '동물 친구'); put($('b-look'), '캐릭터 바꾸기'); make(I('<path d="M9 4.5L4 7.200l1.800 4 2.200-.8V20h8v-9.600l2.200.8 1.800-4-5-2.700c-.6 1.800-1.700 2.600-3 2.600s-2.400-.8-3-2.600z" fill="none"/>'.replace(/00/g, '')), '내 옷장', () => MV.wearOpen('me'));
const sky = make($('b-sky').querySelector('svg').outerHTML, '섬 전체 보기', () => $('b-sky').click()); make($('b-day').querySelector('svg').outerHTML.replace('<path', '<path fill="none"'), '출석 도장', () => $('dy-open').click()); put($('b-share'), '친구 초대'); make(I('<path d="M3 20h18M5 20v-7h6v7M13 20V8h6v12" fill="none"/>', '<path d="M5 9.500h6M15 4.500h2" fill="none"/>'.replace(/00/g, '')), '다 함께 짓기', () => MV.worksOpen());
make(I('<path d="M12 3l2.200 6.800L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200z"/>'.replace(/00/g, '')), '새 소식', () => MV.news()); put($('b-sound'), '소리'); put($('b-help'), '놀이 방법'); MV.hubAdd = (paths, name, f) => { const b = make(I(paths), name, f); box.prepend(b); return b; };
{ const t = document.createElement('span'); t.textContent = '가까이 보기'; $('b-sky').append(t); }   // 멀리 보는 동안에만 화면에 나와서 되돌립니다
/* 고르면 이 창을 먼저 닫고 그 단추가 할 일을 합니다 */
box.addEventListener('click', e => { if (e.target.closest('button')) ui.close(); }, true);
let seen = true; try { seen = !!localStorage.getItem(KEY); } catch {} const know = () => { if (seen) return; seen = true; delete $('b-more').dataset.fresh; try { localStorage.setItem(KEY, '1'); } catch {} };
if (!seen) $('b-more').dataset.fresh = 1; $('b-more').onclick = () => { know(); const b = $('b-sky'); sky.hidden = b.hidden; sky.lastChild.textContent = b.getAttribute('aria-label'); ui.show('hub'); };
/* 자리가 바뀐 것을 기기마다 한 번만 알려 줍니다. 다른 창이 모두 닫히고 조용해졌을 때 */
let told = seen, quiet = 0; MV.steps.push((dt, Z, mode) => { if (told) return; if (mode !== 'play' || !MV.net.att || ui.busy() || MV.deco.on || Z.sea || $('toast').classList.contains('on')) { quiet = 0; return; } if ((quiet += dt) < 5) return; told = true; if (!seen) ui.toast('사진 찍기, 동물 친구, 캐릭터 바꾸기는 오른쪽 위 노란 단추 ‘더 보기’에 모여 있어요', 7000); });
})();
