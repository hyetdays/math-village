/* 휴대폰 알림(웹 푸시) 보내기. 표준(RFC 8291, 8292)대로 내용을 잠그고 서버가 서명해서, 기기의 알림 서버로 보냅니다.
 * 열쇠는 처음 쓸 때 서버가 스스로 만들어 저장소에만 둡니다. 따로 넣을 값은 없습니다. */
const te = new TextEncoder(), C = crypto.subtle;
export const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), raw = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const join = (...l) => { const o = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { o.set(x, i); i += x.length; } return o; };
const hkdf = async (salt, ikm, info, n) => new Uint8Array(await C.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await C.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));

/* 서버의 열쇠 한 쌍: { pub: 기기에 알려 주는 것, jwk: 서명할 때 쓰는 것 } */
export const makeKeys = async () => { const k = await C.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); return { pub: b64(await C.exportKey('raw', k.publicKey)), jwk: await C.exportKey('jwk', k.privateKey) }; };
/* 받을 곳이 올바른지: https이고, 숫자 주소나 안쪽 주소가 아니고, 열쇠 길이가 맞아야 합니다. loose는 시험할 때만 */
export const goodSub = (s, loose) => {
  try { const u = new URL(s.ep); if (s.ep.length > 700 || (!loose && (u.protocol !== 'https:' || u.port || !/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(u.hostname) || /\.(local|internal|localhost)$/.test(u.hostname)))) return null; const p = raw(s.p), a = raw(s.a); return p.length === 65 && p[0] === 4 && a.length === 16 ? { ep: s.ep, p: b64(p), a: b64(a) } : null; } catch { return null; }
};
export const seal = async (sub, msg) => {
  const ua = raw(sub.p), auth = raw(sub.a), me = await C.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), pub = new Uint8Array(await C.exportKey('raw', me.publicKey)), salt = crypto.getRandomValues(new Uint8Array(16));
  const both = new Uint8Array(await C.deriveBits({ name: 'ECDH', public: await C.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, me.privateKey, 256)), ikm = await hkdf(auth, both, join(te.encode('WebPush: info\0'), ua, pub), 32);
  const key = await C.importKey('raw', await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']), iv = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const body = new Uint8Array(await C.encrypt({ name: 'AES-GCM', iv }, key, join(te.encode(JSON.stringify(msg)), new Uint8Array([2])))); return join(salt, new Uint8Array([0, 0, 16, 0, 65]), pub, body);
};
const sign = async (keys, ep) => {
  const h = b64(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))), p = b64(te.encode(JSON.stringify({ aud: new URL(ep).origin, exp: Math.floor(Date.now() / 1000) + 36000, sub: 'https://github.com/hyetdays/math-village' })));
  return `${h}.${p}.${b64(await C.sign({ name: 'ECDSA', hash: 'SHA-256' }, await C.importKey('jwk', keys.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']), te.encode(`${h}.${p}`)))}`;
};
/* 돌려주는 값: [결과, 상태 번호]. 'ok' 보냄, 'gone' 그 기기가 알림을 껐거나 앱을 지움(다시 보내지 않아야 함), 'no' 이번에는 못 보냄 */
export const push = async (keys, sub, msg) => {
  try { const r = await fetch(sub.ep, { method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(10000), headers: { authorization: `vapid t=${await sign(keys, sub.ep)}, k=${keys.pub}`, 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '1800', urgency: 'high' }, body: await seal(sub, msg) }); r.body?.cancel(); return [r.status === 404 || r.status === 410 ? 'gone' : r.ok ? 'ok' : 'no', r.status]; } catch (e) { return ['no', String(e?.name || '')]; }
};
