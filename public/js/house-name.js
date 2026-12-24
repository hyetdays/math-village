/* 집 이름 짓기: 내 집 표지판의 ‘내 집 고치기’와 섬 지도에서 엽니다. 이름은 문패, 지도, 섬 목록, 집 안 왼쪽 위에 나옵니다. */
(() => {
const MV = window.MV, { net, ui } = MV, $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const IDEAS = ['별빛 하우스', '파이 공작소', '비밀 기지', '햇살 다락방', '구구단 농장', '포근한 굴뚝집', '수학 연구소', '낮잠 연구소'];
const owner = () => `${net.me.n}네 집`, now = () => net.me.home?.nm || '';
const draw = () => { const v = MV.cleanHomeName($('hn-in').value), raw = $('hn-in').value.trim(); $('hn-b').textContent = v || `${net.me.n}네`; $('hn-o').textContent = v ? owner() : '집'; $('hn-c').textContent = `${$('hn-in').value.length}/10`; $('hn-m').textContent = v.includes('**') && !raw.includes('**') ? '쓸 수 없는 말은 **로 가려져요' : ''; $('hn-go').disabled = !v || v === now(); $('hn-x').hidden = !now(); };
MV.nameHouse = () => { if (!net.me.home?.plot || MV.hush?.()) return; ui.show('hname'); $('hn-in').value = now(); draw(); if (!MV.touch) $('hn-in').focus(); };
IDEAS.forEach(t => { const b = el('button', '', t); b.type = 'button'; b.onclick = () => { $('hn-in').value = t; draw(); MV.sfx('pop'); }; $('hn-l').append(b); }); $('hn-in').oninput = draw;
const save = nm => { if (!net.setHome({ ...net.me.home, nm })) { $('hn-m').textContent = net.why || '지금은 바꿀 수 없어요. 잠시 뒤 다시 해 주세요'; return; } ui.close(); MV.sfx('ok'); MV.game.me.avatar.emote('jump'); ui.toast(nm ? `문패에 새 이름을 걸었어요! ${nm}` : `문패를 ‘${owner()}’으로 돌려놓았어요`, 5000); };
$('hn-form').onsubmit = e => { e.preventDefault(); const v = MV.cleanHomeName($('hn-in').value); if (v && v !== now()) save(v); }; $('hn-x').onclick = () => save('');
$('bd-nm').querySelector('button').onclick = () => MV.nameHouse();
const old = ui.build; ui.build = plot => { old(plot); const h = net.me.home; $('bd-nm').hidden = !h?.plot; $('bd-nm').querySelector('b').textContent = h?.nm || owner(); };
/* 새 홈트 기구: 내 집에 들어왔을 때 한 번만 알려 줍니다 */
const FIT = 'math-village-fit'; let fit = false, ft = 0; try { fit = localStorage.getItem(FIT) === '1'; } catch {}
MV.steps.push((dt, Z, mode) => { if (fit || mode !== 'play' || ui.busy() || MV.deco.on || !Z.plot || Z.plot !== net.me.home?.plot || $('toast').classList.contains('on')) return; ft += dt; if (ft < 6) return; fit = true; try { localStorage.setItem(FIT, '1'); } catch {} ui.toast('가게에 홈트 기구가 들어왔어요! 꾸미기의 ‘홈트’ 칸에서 골라 집에서 운동해 보세요', 7000); });
/* 이미 집이 있는 사람에게 한 번만 알려 줍니다 */
const KEY = 'math-village-house-name'; let told = false, t = 0; try { told = localStorage.getItem(KEY) === '1'; } catch {}
MV.steps.push((dt, Z, mode) => { if (told || mode !== 'play' || !net.id || ui.busy() || !net.me.home?.plot || $('toast').classList.contains('on')) return; t += dt; if (t < 25) return; told = true; try { localStorage.setItem(KEY, '1'); } catch {} if (!now()) ui.toast('이제 집에 이름을 지어 줄 수 있어요! 내 집 표지판에서 ‘내 집 고치기’를 눌러 보세요', 7500); });
})();
