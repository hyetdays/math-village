/* 서버 버전에만 있는 화면: 링크 공유, 이어하기 코드, 관리자 */
(() => {
const MV = window.MV, { net, ui } = MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const copy = async (t, done) => { try { await navigator.clipboard.writeText(t); ui.toast(done); } catch { ui.toast(t, 9000); } };
$('b-share').onclick = async () => { const url = MV.link(); if (navigator.share && MV.touch) { try { await navigator.share({ title: '수학 마을', text: '수학 마을에서 같이 놀자!', url }); } catch {} } else copy(url, '링크를 복사했어요. 친구에게 보내 주세요'); document.activeElement?.blur?.(); };

/* 캐릭터 만들기 창 아래의 이어하기 코드 */
const show = () => { $('cd-me').textContent = net.code(); }; show();
$('cd-copy').onclick = () => copy(net.code(), '이어하기 코드를 복사했어요. 메모해 두세요');
const mode = adm => { $('cd-form').hidden = adm; $('ad-form').hidden = !adm; $('cd-h').textContent = adm ? '관리자 코드 넣기' : '다른 코드로 이어하기'; for (const k of ['cd', 'ad']) { $(k + '-in').value = ''; $(k + '-msg').textContent = ''; } eye(false); $(adm ? 'ad-in' : 'cd-in').focus(); };
const eye = on => { $('ad-in').type = on ? 'text' : 'password'; $('ad-eye').textContent = on ? '가리기' : '보기'; $('ad-eye').setAttribute('aria-pressed', on); };
$('cd-open').onclick = () => { ui.show('codes'); mode(false); };
$('cd-ad').onclick = () => mode(true); $('ad-back').onclick = () => mode(false); $('ad-eye').onclick = () => { eye($('ad-in').type === 'password'); $('ad-in').focus(); };
$('cd-form').onsubmit = e => {
  e.preventDefault(); const v = $('cd-in').value.trim(); if (!v) return;
  if (net.useCode(v)) { $('cd-msg').textContent = '불러오는 중이에요'; location.reload(); return; }
  $('cd-msg').textContent = '코드를 다시 확인해 주세요. 영어와 숫자 10자리예요';
};
/* 관리자 코드는 이어하기 코드와 칸을 나눕니다. 한 칸에 두면 휴대폰이 대문자로 바꾸고, 10자리 코드는 새 캐릭터로 바뀌어 버립니다. */
net.onNoAdmin = m => { $('ad-msg').textContent = m.w ? '여러 번 틀려서 잠깐 잠겼어요. 1분 뒤에 다시 해 주세요' : '코드가 달라요. ‘보기’를 눌러 대문자, 소문자까지 똑같은지 봐 주세요'; };
net.onAdmin = () => { if (ui.busy() === 'codes') ui.close(); ui.toast(net.cases.length ? `관리자로 확인됐어요. 신고가 ${net.cases.length}건 있어요. 사람 목록에서 볼 수 있어요` : '관리자로 확인됐어요. 사람 목록에서 입장 알림을 켜거나, 친구의 기록을 이어 줄 수 있어요', 7000); };
$('ad-form').onsubmit = e => {
  e.preventDefault(); const v = $('ad-in').value.trim(); if (!v) return;
  $('ad-msg').textContent = net.admin ? '이미 관리자로 확인됐어요' : net.beAdmin(v) ? '확인하는 중이에요' : '아직 서버와 연결되지 않았어요';
};
/* 관리자는 순위와 사람 목록에서 기록을 지울 수 있습니다. 두 번 눌러야 지워집니다. */
MV.rowExtra = (li, id) => { if (!net.admin || !id || id === net.id) return; const b = el('button', 'wipe', '지우기'); b.onclick = () => { if (b.dataset.sure) { net.remove(id); li.remove(); ui.toast('기록을 지웠어요'); } else { b.dataset.sure = 1; b.textContent = '정말 지우기'; } }; li.append(b); };
})();
