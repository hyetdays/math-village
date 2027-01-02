/* 밤 9시 행사의 시각과 별똥별: 앞으로 3년 동안 날마다 확인합니다 */
import { DOME, SHOWERS, domeAt, domeDay, showerOf, meteors } from '../src/dome.js';
const bad = m => { console.error('천문대 행사 오류:', m); process.exit(1); }, D = 864e5; let lo = 99, hi = 0, many = 0;
for (let i = 0, t = Date.UTC(2027, 0, 2, 3); i < 1100; i++, t += D) {
  const at = domeAt(t), k = new Date(at + 324e5); if (k.getUTCHours() !== DOME.hour || k.getUTCMinutes()) bad('시작 시각 ' + k.toISOString()); if (domeAt(at - 1) !== at || domeAt(at + DOME.long - 1) !== at || domeAt(at + DOME.long) !== at + D) bad('다음 시각'); if (domeDay(at) !== domeDay(t)) bad('날짜');
  const a = meteors(at), b = meteors(at + 5e4), big = a.l.filter(q => q.big), old = a.l.filter(q => !q.big); if (JSON.stringify(a) !== JSON.stringify(b)) bad('사람마다 다름'); if (big.length !== a.n) bad('개수'); if (a.n < 5 || a.n > 20 || a.many !== !!showerOf(at) || (a.many ? a.n < 13 : a.n > 11)) bad('개수 범위 ' + a.n); big.forEach((q, j) => { if (q.u < DOME.from + 2500 || q.u > DOME.to - 2200) bad('세는 시간 밖'); if (j && q.u - big[j - 1].u < 1100) bad('너무 붙음 ' + (q.u - big[j - 1].u)); }); if (old.some(q => q.u > DOME.from - 11e3 || q.u < DOME.open)) bad('세기 전 것이 섞임'); if (!a.many) { lo = Math.min(lo, a.n); hi = Math.max(hi, a.n); } else many++;
}
if (many !== 3 * SHOWERS.length && many !== 3 * SHOWERS.length + 1 && many !== 3 * SHOWERS.length + 2) bad('유성우 날 ' + many);
console.log(`밤 9시 행사 확인 완료: 보통 날은 별똥별 ${lo}~${hi}개, 유성우 날은 해마다 ${SHOWERS.length}일`);
