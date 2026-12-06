// Logika API-ja za mečeve, odvojena od Netlify Blobs da bi mogla da se testira.
// Svaki meč je jedan blob: ključ = id meča, vrednost = JSON reda.

const ID_RE = /^[A-Za-z0-9-]{1,64}$/;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });

const time = (row) => Date.parse(row?.datum) || 0;

export async function handleMecevi(req, store) {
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

  return json({ error: "Metoda nije podržana" }, 405);
}
