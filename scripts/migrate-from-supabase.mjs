// Jednokratno: prebacuje sve mečeve iz Supabase u Netlify bazu (čuva id i datum).
// Pokretanje: node scripts/migrate-from-supabase.mjs [https://zapisnik.itliganis.rs]
const SUPABASE_URL = "https://ygkimzcbxdufthylhojs.supabase.co";
const SUPABASE_KEY = "sb_publishable_2bBUQ9RCCPNRwqiopCBkbA_ovfkyaPW";
const target = (process.argv[2] || "https://zapisnik.itliganis.rs").replace(/\/$/, "");

const res = await fetch(`${SUPABASE_URL}/rest/v1/mecevi?select=*&order=datum.asc`, {
  headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
});
if (!res.ok) throw new Error(`Supabase: ${res.status} ${await res.text()}`);
const rows = await res.json();
console.log(`Supabase: ${rows.length} mečeva`);

for (const row of rows) {
  const r = await fetch(`${target}/api/mecevi`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(row),
  });
  if (!r.ok) throw new Error(`${row.id}: ${r.status} ${await r.text()}`);
  console.log(`✓ ${row.datum?.slice(0, 10)} ${row.home_tim} – ${row.away_tim}`);
}

const check = await (await fetch(`${target}/api/mecevi?limit=1000`)).json();
console.log(`Netlify baza sada ima ${check.length} mečeva.`);
