// Logika API-ja za mečeve, odvojena od Netlify Blobs da bi mogla da se testira.
// Svaki meč je jedan blob: ključ = id meča, vrednost = JSON reda.

import { createHash, timingSafeEqual } from "node:crypto";

const ID_RE = /^[A-Za-z0-9-]{1,64}$/;
const ADMIN_HEADER = "x-admin-password";

const sha = (s) => createHash("sha256").update(String(s)).digest();

// null = lozinka u redu; inače Response sa greškom
function checkAdmin(req, adminPassword) {
  if (!adminPassword) return json({ error: "Admin lozinka nije podešena na serveru" }, 503);
  let given = req.headers.get(ADMIN_HEADER);
  try { given = given && decodeURIComponent(given); } catch { given = null; }
  if (!given || !timingSafeEqual(sha(given), sha(adminPassword))) {
    return json({ error: "Pogrešna lozinka" }, 401);
  }
  return null;
}

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });

const time = (row) => Date.parse(row?.datum) || 0;

export async function handleMecevi(req, store, { adminPassword } = {}) {
  const url = new URL(req.url);

  if (req.method === "GET") {
    const limit = Math.min(Math.max(parseInt(url.searchParams.get("limit"), 10) || 100, 1), 1000);
    const { blobs } = await store.list();
    const rows = (await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })))).filter(Boolean);
    rows.sort((a, b) => time(b) - time(a));
    return json(rows.slice(0, limit));
  }

  if (req.method === "POST") {
    let body;
    try { body = await req.json(); } catch { return json({ error: "Neispravan JSON" }, 400); }
    if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "Neispravan meč" }, 400);
    const id = body.id ?? crypto.randomUUID();
    if (!ID_RE.test(id)) return json({ error: "Neispravan id" }, 400);
    const row = { ...body, id, datum: body.datum || new Date().toISOString() };
    await store.setJSON(id, row);
    return json([row], 201);
  }

  if (req.method === "PATCH") {
    // Ispravka iz istorije šalje lozinku; čuvanje zaključanog meča ne.
    if (req.headers.has(ADMIN_HEADER)) {
      const denied = checkAdmin(req, adminPassword);
      if (denied) return denied;
    }
    const id = url.searchParams.get("id");
    if (!id || !ID_RE.test(id)) return json({ error: "Neispravan id" }, 400);
    const existing = await store.get(id, { type: "json" });
    if (!existing) return json({ error: "Meč nije pronađen" }, 404);
    let body;
    try { body = await req.json(); } catch { return json({ error: "Neispravan JSON" }, 400); }
    const row = { ...existing, ...body, id, datum: existing.datum };
    await store.setJSON(id, row);
    return json([row]);
  }

  if (req.method === "DELETE") {
    const denied = checkAdmin(req, adminPassword);
    if (denied) return denied;
    const id = url.searchParams.get("id");
    if (!id || !ID_RE.test(id)) return json({ error: "Neispravan id" }, 400);
    const existing = await store.get(id, { type: "json" });
    if (!existing) return json({ error: "Meč nije pronađen" }, 404);
    await store.delete(id);
    return json({ ok: true, id });
  }

  return json({ error: "Metoda nije podržana" }, 405);
}
