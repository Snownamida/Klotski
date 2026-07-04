/**
 * Migration ponctuelle : récupère les records de l'ancien backend Google Apps
 * Script et génère `seed.sql` à importer dans D1.
 *
 *   node migrate.mjs
 *   wrangler d1 execute klotski-scores --remote --file=seed.sql
 *
 * Ancien format renvoyé : [[name, time, step, timestamp_ms, level], ...]
 */
import { writeFileSync } from "node:fs";

const OLD =
  "https://script.google.com/macros/s/AKfycbwvUkbD3iT6RODq0hg1ZddMhCaWoMP9eZJnE0f6CqY9C2Wc_9aw-4_rXJlfcQYTgzeEJA/exec?fun=get_records";
const LEVELS = ["横刀立马", "横竖皆将", "指挥若定", "兵分三路"];
const esc = (s) => String(s).replace(/'/g, "''");

const res = await fetch(OLD, { redirect: "follow" });
const text = await res.text();
let records;
try {
  records = JSON.parse(text);
} catch {
  console.error("Réponse non-JSON (200 premiers caractères) :\n" + text.slice(0, 200));
  process.exit(1);
}

let kept = 0,
  skipped = 0;
// NB : pas de BEGIN TRANSACTION/COMMIT — D1 les refuse (utiliser l'API JS).
const out = ["-- Données migrées depuis l'ancien Google Apps Script"];
for (const r of records) {
  const [name, time, step, ts, level] = r;
  const t = Number(time),
    s = parseInt(step, 10),
    c = Number(ts);
  if (!LEVELS.includes(level) || !Number.isFinite(t) || t <= 0 || !Number.isInteger(s) || s <= 0 || !Number.isFinite(c)) {
    skipped++;
    continue;
  }
  out.push(
    `INSERT INTO scores (name, time, step, level, created_at) VALUES ('${esc(name || "anonymous")}', ${t}, ${s}, '${esc(level)}', ${c});`,
  );
  kept++;
}
writeFileSync("seed.sql", out.join("\n") + "\n");
console.log(`总记录 ${records.length}，可迁移 ${kept}，跳过(脏数据) ${skipped}`);
