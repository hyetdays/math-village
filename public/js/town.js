/* 여러 마을: 사람이 많아지면 서버가 새 마을을 엽니다. 여기서는 몇 번 마을인지 보여 주고, 다른 마을로 이사하게 합니다. */
(() => {
const MV = window.MV, { net, ui } = MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
let list = null, busy = 0, full = false, told = false, call = 0;
MV.link = () => `${location.origin}/${net.town ? `?v=${net.town.v}` : ''}`;   // 이 링크로 처음 온 친구는 나와 같은 마을로 옵니다
const mine = () => net.town?.v || 1, title = v => `${v}번 마을`;

const draw = () => {
  if (ui.busy() !== 'towns') return; const u = $('tw'); u.textContent = ''; $('tw-s').textContent = full ? `지금 ${title(mine())}이 꽉 찼어요. 자리가 나면 저절로 들어가요` : call ? `친구는 ${title(call)}에서 기다려요. 지금 여기는 ${title(mine())}이에요` : `지금 여기는 ${title(mine())}이에요`; if (!list) { u.append(el('li', 'none', '불러오는 중이에요')); return; }
  [...list].sort((a, b) => (b.v === call) - (a.v === call) || a.v - b.v).forEach(t => {
    const li = el('li', t.v === mine() ? 'me' : t.v === call ? 'call' : ''), d = el('div'), here = t.v === mine(); d.append(el('b', '', title(t.v)), el('span', '', `지금 ${t.on}명, 집 ${t.homes}채`)); li.append(d);
    if (here) li.append(el('em', '', '내가 사는 마을')); else { const b = el('button', t.v === call ? 'main' : 'plain', busy === t.v ? '이사하는 중' : t.ok ? '이사하기' : '꽉 찼어요'); b.type = 'button'; b.disabled = !!busy || !t.ok; b.onclick = () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '정말 이사하기'; return; } go(t.v); }; li.append(b); } u.append(li);
  });
};
const go = async v => {
  busy = v; draw(); let r = null; try { r = await net.join(v, true); } catch {} if (r?.v === v) { ui.toast(`${title(v)}로 이사했어요!`, 4000); location.replace(`/?v=${v}`); return; }
  busy = 0; draw(); ui.toast({ soon: '방금 이사했어요. 3분쯤 뒤에 다시 할 수 있어요', full: '그 마을에 빈자리가 없어요. 조금 뒤에 다시 해 주세요' }[r?.why] || '연결이 느려서 이사하지 못했어요. 다시 해 주세요', 6000); MV.sfx('no');
};
const open = async () => { list = null; ui.show('towns'); draw(); try { const r = await fetch('/towns'); list = await r.json(); } catch { list = null; ui.toast('마을 목록을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요', 5000); } draw(); };
$('tw-open').onclick = () => { full = false; open(); };

/* 몇 번 마을에 들어왔는지 정해졌을 때 */
MV.townOn = t => { const many = t.n > 1; $('tw-open').hidden = !many; $('rank-h').textContent = many ? `${title(t.v)} 순위` : '순위'; if (full && ui.busy() === 'towns') { full = false; ui.close(); } };
MV.townFull = () => { if (full || !(net.town?.n > 1)) return; full = true; open(); };
MV.townBack = () => { if (full) { full = false; if (ui.busy() === 'towns') ui.close(); } };
/* 놀이를 시작했을 때: 친구 링크의 마을과 내 마을이 다르면 알려 줍니다 */
MV.townHello = () => {
  const t = net.town; if (told || !t) return; told = true; let seen = ''; try { seen = sessionStorage.getItem('mv-call') || ''; sessionStorage.setItem('mv-call', String(t.want || '')); } catch {}
  if (t.want && t.want !== t.v && t.old && seen !== String(t.want)) { call = t.want; open(); return; }
  if (!t.old && t.want) setTimeout(() => ui.toast(`친구가 있는 ${title(t.want)}이 꽉 차서 ${title(t.v)}로 왔어요`, 6000), 1500);
};
new MutationObserver(() => { if ($('towns').hidden) call = 0; }).observe($('towns'), { attributes: true, attributeFilter: ['hidden'] });
if (net.town) MV.townOn(net.town);
})();
