# klotski-worker

Classement de Klotski (华容道) sur **Cloudflare Worker + D1**. Remplace l'ancien
backend Google Apps Script (lent, instable, et qui renvoyait 403 en anonyme).

## API

| Route | Description |
|---|---|
| `GET /api/scores` | tous les records `{name, time, step, level, date}`, triés par temps |
| `GET /api/scores?level=横刀立马` | records d'un plateau |
| `POST /api/scores` | soumet `{name, time, step, level}` (validation serveur) |
| `GET /healthz` | `ok` |

Validation serveur (ce qui manquait avant) : plateau en liste blanche, temps et
coups bornés, nom nettoyé/tronqué. Bloque le remplissage de données bidon.

## Déploiement (CLI — recommandé, car D1)

```bash
npm install
npx wrangler login                                   # une fois (autorisation navigateur)
npx wrangler d1 create klotski-scores                # copier database_id → wrangler.toml
npx wrangler d1 execute klotski-scores --remote --file=schema.sql
npx wrangler deploy
```

L'URL du Worker (`klotski-worker.<sous-domaine>.workers.dev`) est déjà référencée
par le frontend (`scripts/score.js`).

## Migration des anciennes données

L'ancien endpoint Apps Script refuse l'accès anonyme (403). Exporter les données
depuis un compte autorisé (ouvrir l'URL `…/exec?fun=get_records` dans le
navigateur connecté, ou la Google Sheet source), puis :

```bash
node migrate.mjs                                      # génère seed.sql
npx wrangler d1 execute klotski-scores --remote --file=seed.sql
```

## Tests

```bash
npm test        # valide la logique de validation (fonctions pures)
```
