/* 놀이 방법 창. 처음 온 사람에게는 저절로 열리고, 그 뒤로는 물음표 단추로 엽니다. */
(() => {
const MV = window.MV, { ui, net } = MV, H = window.HELP, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, KEY = 'math-village-help', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let at = 0, fresh = false, seen = true; try { seen = localStorage.getItem(KEY) === '1'; } catch {}
H.forEach((h, i) => { const b = el('button', '', h.t); b.type = 'button'; b.onclick = () => { at = i; draw(); MV.sfx('pop'); }; $('hp-tabs').append(b); });
const pic = h => {
  if (!h.img) return null; const src = `/help/${h.img}.webp`; if (!h.v || calm) { const i = el('img'); i.src = src; i.alt = h.alt; return i; }
  const v = el('video'); Object.assign(v, { muted: true, loop: true, autoplay: true, playsInline: true, poster: src, src: `/help/${h.img}.mp4` }); v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-label', h.alt); v.setAttribute('role', 'img'); v.play?.().catch(() => {}); return v;
};
const wipe = () => { const v = $('hp-pic').querySelector('video'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } $('hp-pic').textContent = ''; };
const draw = () => {
  const h = H[at], last = at === H.length - 1, box = $('hp-pic'), p = pic(h); [...$('hp-tabs').children].forEach((b, i) => { b.setAttribute('aria-pressed', i === at); if (i === at) $('hp-tabs').scrollLeft = b.offsetLeft - ($('hp-tabs').clientWidth - b.offsetWidth) / 2; }); wipe(); box.hidden = !p; if (p) box.append(p);
  $('hp-t').textContent = h.h; const u = $('hp-s'); u.textContent = ''; h.s.forEach(q => { const s = typeof q === 'function' ? q(MV) : q; /* 시설이 지어진 다음에만 나오는 안내 */ if (s) u.append(el('li', '', typeof s === 'string' ? s : MV.touch ? s.touch : s.pc)); }); $('hp-tip').hidden = !h.tip; $('hp-tip').textContent = (h.tip || '').replace('{하루}', MV.capText());
  $('hp-p').hidden = !at; $('hp-n').textContent = last ? '놀러 가기' : `다음: ${H[at + 1].t}`; $('help').scrollTop = 0;
};
const stop = () => { wipe(); if (fresh) { fresh = false; setTimeout(() => ui.toast(MV.touch ? '가고 싶은 곳을 톡 눌러 보세요. 가운데 카페부터 들어가 볼까요?' : '가고 싶은 곳을 마우스로 눌러 보세요. 가운데 카페부터 들어가 볼까요?', 6500), 250); } };
MV.help = id => { at = Math.max(0, H.findIndex(h => h.id === id)); ui.show('help'); draw(); try { localStorage.setItem(KEY, '1'); } catch {} seen = true; };
new MutationObserver(() => { if ($('help').hidden) stop(); }).observe($('help'), { attributes: true, attributeFilter: ['hidden'] });
$('hp-n').onclick = () => { if (at === H.length - 1) ui.close(); else { at++; draw(); MV.sfx('page'); } }; $('hp-p').onclick = () => { at--; draw(); MV.sfx('page'); };
$('b-help').onclick = () => { MV.help('walk'); document.activeElement?.blur?.(); }; $('hp-open').onclick = () => MV.help('walk');
/* 처음 온 사람인가요? 점수도 집도 없고, 설명을 본 적도 없을 때 */
MV.newcomer = () => !seen && !net.me.pt && !net.me.home; 
/* 처음 들어온 사람에게는 놀이 방법을 먼저 볼지 물어봅니다. 보겠다고 하면 첫 장부터 열고, 바로 놀겠다고 하거나 닫으면 걷는 법만 짧게 알려 줍니다. 대답하면 다시 묻지 않습니다 */
MV.helpHello = () => { if (!MV.newcomer() || ui.busy() || document.body.classList.contains('title')) return; $('hl-h').textContent = `${net.me.n || '친구'}님, 어서 오세요!`; try { $('hl-pic').src = MV.shot('hello-boss', () => { const a = new MV.Avatar({ sp: 90, fur: 0, top: 1, sym: 7, acc: 0 }); a.emote('wave', true); for (let i = 0; i < 12; i++) a.update(.05, 0, false); return a.root; }, 200, 200, .1); } catch { $('hl-pic').hidden = true; } ui.show('hello'); };
$('hl-yes').onclick = () => { fresh = true; MV.help('walk'); }; $('hl-no').onclick = () => ui.close();
new MutationObserver(() => { if (!$('hello').hidden || seen) return; seen = true; try { localStorage.setItem(KEY, '1'); } catch {} fresh = true; stop(); }).observe($('hello'), { attributes: true, attributeFilter: ['hidden'] });
})();
