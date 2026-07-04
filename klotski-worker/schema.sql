-- Table du classement Klotski.
-- time = secondes (réel, ex. 42.31) ; step = nombre de coups ; level = nom du plateau.
CREATE TABLE IF NOT EXISTS scores (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL,
  time       REAL    NOT NULL,
  step       INTEGER NOT NULL,
  level      TEXT    NOT NULL,
  created_at INTEGER NOT NULL   -- timestamp epoch en millisecondes
);

-- Index pour "meilleurs temps d'un plateau" (la requête principale du classement).
CREATE INDEX IF NOT EXISTS idx_scores_level_time ON scores (level, time);
