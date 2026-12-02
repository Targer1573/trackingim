// Fungsi bantu login: cookie sesi bertanda tangan (HMAC-SHA256)
const enc = new TextEncoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function hmac(secret, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}
// Perbandingan teks yang tidak bocor lewat waktu proses
export async function same(a, b) {
  const [x, y] = await Promise.all([hmac("cmp", a), hmac("cmp", b)]);
  let d = x.length ^ y.length;
  for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ (y.charCodeAt(i) || 0);
  return d === 0;
}
export async function makeToken(user, secret, jam = 8) {
  const body = `${b64(enc.encode(user))}.${Date.now() + jam * 36e5}`;
  return `${body}.${await hmac(secret, body)}`;
}
export async function readUser(request, secret) {
  const m = (request.headers.get("Cookie") || "").match(/(?:^|;\s*)sesi=([^;]+)/);
  if (!m) return null;
  const [u, exp, sig] = m[1].split(".");
  if (!u || !exp || !sig || Date.now() > +exp) return null;
  if (!(await same(sig, await hmac(secret, `${u}.${exp}`)))) return null;
  try { return atob(u.replace(/-/g, "+").replace(/_/g, "/")); } catch { return null; }
}
export const json = (obj, status = 200, extra = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...extra } });
