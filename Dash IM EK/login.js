import { same, makeToken, json } from "../../lib/auth.js";
export async function onRequestPost({ request, env }) {
  if (!env.SESSION_SECRET || !env.USERS) return json({ error: "Server belum diatur (USERS / SESSION_SECRET)." }, 500);
  let b = {}, users = {};
  try { b = await request.json(); } catch {}
  try { users = JSON.parse(env.USERS); } catch { return json({ error: "Format USERS salah." }, 500); }
  const u = String(b.username || "").trim().toLowerCase(), p = String(b.password || "");
  const real = Object.prototype.hasOwnProperty.call(users, u) ? String(users[u]) : null;
  const ok = (await same(p, real ?? "\u0000tidak-ada")) && real !== null;
  if (!ok) { await new Promise(r => setTimeout(r, 800)); return json({ error: "Username atau password salah." }, 401); }
  const t = await makeToken(u, env.SESSION_SECRET);
  return json({ ok: true }, 200, { "Set-Cookie": `sesi=${t}; Path=/; Max-Age=28800; HttpOnly; Secure; SameSite=Strict` });
}
