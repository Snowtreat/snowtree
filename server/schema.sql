-- база игроков «Снежной ёлки»
-- ref — кто пригласил; counted=1 — друг сыграл первую дуэль и засчитан пригласившему
CREATE TABLE IF NOT EXISTS players(
  id INTEGER PRIMARY KEY,
  name TEXT,
  ref INTEGER,
  counted INTEGER NOT NULL DEFAULT 0,
  duels INTEGER NOT NULL DEFAULT 0,
  stage INTEGER NOT NULL DEFAULT 0,
  created INTEGER,
  seen INTEGER,
  nick TEXT
);
CREATE INDEX IF NOT EXISTS idx_players_ref ON players(ref);

-- дуэли с друзьями вживую: state wait → play → done; shots — JSON-массив итогов бросков по очереди (A, B, A, B…)
CREATE TABLE IF NOT EXISTS duels(
  code TEXT PRIMARY KEY,
  a_id INTEGER, a_name TEXT, a_info TEXT, a_seen INTEGER,
  b_id INTEGER, b_name TEXT, b_info TEXT, b_seen INTEGER,
  seed INTEGER, state TEXT, shots TEXT, res TEXT, created INTEGER
);
CREATE INDEX IF NOT EXISTS idx_duels_created ON duels(created);

-- база уже создана раньше? поле ника добавлялось так (один раз):
-- ALTER TABLE players ADD COLUMN nick TEXT;
