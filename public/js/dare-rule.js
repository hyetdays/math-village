(() => {
/* 친구끼리 문제 내기. 서버와 게임이 같은 규칙을 씁니다(build.py가 public/js/dare-rule.js로 옮깁니다).
 * pt: 맞히면 두 사람이 받는 점수, day: 하루에 점수를 받는 횟수(낸 문제와 푼 문제를 따로 셈), tries: 답을 적어 볼 수 있는 횟수,
 * q·a: 문제와 답의 글자 수, wait: 풀어 볼지 대답을 기다리는 시간, make: 수락한 뒤 문제를 만드는 시간, solve: 푸는 시간
 * 차례(st). 지나가는 사람을 눌렀을 때: 0 물어봄 → 1 수락해서 문제를 만드는 중 → 3 푸는 중. 사람 목록에서: 2 문제를 먼저 보내고 물어봄 → 3 푸는 중 */
const DARE = { pt: 10, day: 5, tries: 3, q: 60, a: 14, wait: 9e4, make: 3e5, solve: 6e5 };
/* 답을 견주기 좋게: 빈칸과 자릿점을 빼고, 모양이 여러 가지인 기호를 하나로 */
const flat = s => String(s ?? '').normalize('NFC').replace(/[！-～]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/\s+/g, '').replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/[−–—]/g, '-').replace(/[*✕∙]/g, '×').replace(/루트/g, '√').replace(/^\+/, '').replace(/[.。?!]+$/, '').toLowerCase();
/* 수와 단위로 나누기. 분수는 값으로 봅니다 */
const split = s => { const m = /^(-?\d+(?:\.\d+)?|-?\.\d+)(?:\/(\d+(?:\.\d+)?))?([^\d]*)$/.exec(s); return m && (m[2] === undefined || +m[2]) ? [+m[1] / (m[2] === undefined ? 1 : +m[2]), m[3]] : null; };
/* 같은 답인가요? 56과 56개, 0.5와 1/2, 1,000과 1000은 같은 답으로 봅니다 */
const same = (x, y) => { const a = flat(x), b = flat(y); if (!a || !b) return false; if (a === b) return true; const p = split(a), q = split(b); return !!p && !!q && Math.abs(p[0] - q[0]) < 1e-9 * Math.max(1, Math.abs(p[0])) && (p[1] === q[1] || !p[1] || !q[1]); };
/* 글자 없이 식만 적은 문제(7 × 8 = ?)의 답. 셈할 수 없으면 null */
const calc = t => {
  const s = flat(t).replace(/[=은는]?[?□]*$/, '').replace(/[=은는]$/, ''); if (!/^[\d.+\-×÷/()²³√]+$/.test(s) || !/\d[²³]|√|[\d)²³][+\-×÷/]/.test(s)) return null; let i = 0; const bad = () => { throw 0; };
  const atom = () => { let v; if (s[i] === '(') { i++; v = sum(); if (s[i++] !== ')') bad(); } else if (s[i] === '√') { i++; v = Math.sqrt(atom()); } else if (s[i] === '-') { i++; return -atom(); } else { const m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (!m) bad(); i += m[0].length; v = +m[0]; } while (s[i] === '²' || s[i] === '³') v = s[i++] === '²' ? v * v : v * v * v; return v; };
  const frac = () => { let v = atom(); while (s[i] === '/') { i++; v /= atom(); } return v; }, term = () => { let v = frac(); for (;;) { if (s[i] === '×') { i++; v *= frac(); } else if (s[i] === '÷') { i++; v /= frac(); } else if (s[i] === '(' || s[i] === '√') v *= frac(); else return v; } }, sum = () => { let v = term(); while (s[i] === '+' || s[i] === '-') v = s[i++] === '+' ? v + term() : v - term(); return v; };
  try { const v = sum(); return i === s.length && Number.isFinite(v) ? Math.round(v * 1e9) / 1e9 : null; } catch { return null; }
};
Object.assign(window.MV, { DARE, sameAnswer: same, calc });
})();
