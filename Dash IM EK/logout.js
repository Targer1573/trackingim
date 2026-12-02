import { json } from "../../lib/auth.js";
export async function onRequestPost() {
  return json({ ok: true }, 200, { "Set-Cookie": "sesi=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict" });
}
