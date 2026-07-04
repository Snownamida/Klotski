/**
 * klotski-worker — classement de Klotski (华容道) sur Cloudflare Worker + D1.
 *
 * Remplace l'ancien backend Google Apps Script (lent, instable, sans validation).
 *
 *   GET  /api/scores           → tous les records (tous plateaux), triés par temps
 *   GET  /api/scores?level=…   → records d'un plateau
 *   POST /api/scores           → soumet un record { name, time, step, level }
 *   GET  /healthz              → "ok"
 *
 * Le frontend garde ses fonctions globales (add_record / get_records /
 * show_records) ; seul l'appel réseau change.
 */

// Les 4 plateaux valides (liste blanche : bloque les niveaux inventés).
export const LEVELS = ["横刀立马", "横竖皆将", "指挥若定", "兵分三路"];

// Garde-fous : un classement n'a de sens qu'avec des valeurs plausibles.
const MAX_NAME = 24;
const MAX_TIME = 100000; // secondes
const MAX_STEP = 100000;
const QUERY_LIMIT = 500; // records renvoyés au plus (par plateau ou au total)

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(data, { status = 200 } = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS },
  });
}

/**
 * Valide et normalise un record soumis (fonction pure, testée).
 * @returns {{ok:true, value:{name,time,step,level}} | {ok:false, error:string}}
 */
export function validateScore(body) {
  if (!body || typeof body !== "object") return { ok: false, error: "corps invalide" };

  // name : retire les caractères de contrôle, borne la longueur, défaut "anonymous".
  let name = typeof body.name === "string" ? body.name : "";
  name = [...name].filter((c) => c.codePointAt(0) >= 32 && c.codePointAt(0) !== 127).join("").trim();
  if (!name) name = "anonymous";
  name = name.slice(0, MAX_NAME);

  const time = Number(body.time);
  if (!Number.isFinite(time) || time <= 0 || time > MAX_TIME)
    return { ok: false, error: "temps invalide" };

  const step = Number(body.step);
  if (!Number.isInteger(step) || step <= 0 || step > MAX_STEP)
    return { ok: false, error: "nombre de coups invalide" };

  const level = typeof body.level === "string" ? body.level : "";
  if (!LEVELS.includes(level)) return { ok: false, error: "plateau inconnu" };

  return { ok: true, value: { name, time, step, level } };
}

async function handleGet(request, env) {
  const level = new URL(request.url).searchParams.get("level");
  const stmt =
    level != null
      ? env.DB.prepare(
          "SELECT name, time, step, level, created_at FROM scores WHERE level = ? ORDER BY time ASC LIMIT ?",
        ).bind(level, QUERY_LIMIT)
      : env.DB.prepare(
          "SELECT name, time, step, level, created_at FROM scores ORDER BY time ASC LIMIT ?",
        ).bind(QUERY_LIMIT);

  const { results } = await stmt.all();
  // Format objet (le frontend lit .name/.time/.step/.level/.date).
  const records = results.map((r) => ({
    name: r.name,
    time: r.time,
    step: r.step,
    level: r.level,
    date: r.created_at,
  }));
  return json(records);
}

async function handlePost(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "JSON invalide" }, { status: 400 });
  }

  const v = validateScore(body);
  if (!v.ok) return json({ ok: false, error: v.error }, { status: 400 });

  const { name, time, step, level } = v.value;
  await env.DB.prepare(
    "INSERT INTO scores (name, time, step, level, created_at) VALUES (?, ?, ?, ?, ?)",
  )
    .bind(name, time, step, level, Date.now())
    .run();

  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

    const path = new URL(request.url).pathname.replace(/\/+$/, "") || "/";

    if (path === "/healthz") {
      return new Response("ok", { headers: { "Content-Type": "text/plain; charset=utf-8", ...CORS } });
    }
    if (path === "/api/scores") {
      if (request.method === "GET") return handleGet(request, env);
      if (request.method === "POST") return handlePost(request, env);
      return json({ ok: false, error: "méthode non autorisée" }, { status: 405 });
    }
    return json({ ok: false, error: "not found", path }, { status: 404 });
  },
};
