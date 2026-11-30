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

-- ёлки друзей: снимок ёлки игрока (JSON) и язык для сообщений бота
-- ALTER TABLE players ADD COLUMN tree TEXT;
-- ALTER TABLE players ADD COLUMN lang TEXT;
-- дружба хранится в обе стороны (a → b и b → a)
CREATE TABLE IF NOT EXISTS friends(a INTEGER, b INTEGER, created INTEGER, PRIMARY KEY(a, b));
-- подарки: a повесил(а) игрушку orn на ёлку b; одна в сутки (day) на каждую пару
CREATE TABLE IF NOT EXISTS gifts(id INTEGER PRIMARY KEY AUTOINCREMENT, a INTEGER, b INTEGER, orn TEXT, x REAL, y REAL, day INTEGER, created INTEGER, seen INTEGER NOT NULL DEFAULT 0, UNIQUE(a, b, day));
CREATE INDEX IF NOT EXISTS idx_gifts_b ON gifts(b, seen);

-- номер игрока (#4821) и ключ поиска по нику
-- ALTER TABLE players ADD COLUMN tag INTEGER;
-- ALTER TABLE players ADD COLUMN nkey TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_players_tag ON players(tag);
CREATE INDEX IF NOT EXISTS idx_players_nkey ON players(nkey);
