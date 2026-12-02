import { readUser, json } from "../../lib/auth.js";
import { DATA_IM, DATA_PDO } from "../../lib/data.js";
export async function onRequestGet({ request, env }) {
  if (!env.SESSION_SECRET) return json({ error: "Server belum diatur." }, 500);
  const user = await readUser(request, env.SESSION_SECRET);
  if (!user) return json({ error: "Belum login." }, 401);
  return json({ user, im: DATA_IM, pdo: DATA_PDO });
}
