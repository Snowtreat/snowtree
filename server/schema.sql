-- база игроков «Снежного шара»
-- ref — кто пригласил; counted=1 — друг сыграл первую дуэль и засчитан пригласившему
CREATE TABLE IF NOT EXISTS players(
  id INTEGER PRIMARY KEY,
  name TEXT,
  ref INTEGER,
  counted INTEGER NOT NULL DEFAULT 0,
  duels INTEGER NOT NULL DEFAULT 0,
  stage INTEGER NOT NULL DEFAULT 0,
  created INTEGER,
  seen INTEGER
);
CREATE INDEX IF NOT EXISTS idx_players_ref ON players(ref);
