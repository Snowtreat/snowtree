/* Сервер «Снежного шара» — Cloudflare Worker + база D1.
   Что делает сейчас:
   • проверяет, что запрос пришёл из Telegram от настоящего игрока (подпись initData токеном бота);
   • запоминает игроков и кто кого пригласил;
   • засчитывает приглашённого друга после его первой дуэли;
   • отдаёт игроку число засчитанных друзей и список друзей в игре.
   Токен бота хранится в секрете BOT_TOKEN (wrangler secret put BOT_TOKEN), в коде его нет. */

const ORIGINS = ['https://snowtreat.github.io', 'http://localhost:8765'];
const MAX_AGE = 7 * 24 * 3600; // initData старше недели не принимаем

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };
    const out = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return out({ ok: true, name: 'snowglobe' });

    let body;
    try { body = await req.json(); } catch (e) { return out({ error: 'bad json' }, 400); }
    const user = await checkInit(body.initData || '', env.BOT_TOKEN);
    if (!user) return out({ error: 'auth' }, 401);

    const path = new URL(req.url).pathname;
    const db = env.DB, now = Math.floor(Date.now() / 1000), id = user.id;
    const name = String(user.first_name || user.username || 'Player').slice(0, 40);

    if (path === '/hello') {
      // новый игрок: запоминаем, кто пригласил (только при первом входе и не себя самого)
      let ref = parseInt(body.ref, 10);
      if (!Number.isFinite(ref) || ref <= 0 || ref === id) ref = null;
      const stage = Math.max(0, Math.min(4, parseInt(body.stage, 10) || 0));
      await db.prepare(`INSERT INTO players(id,name,ref,stage,created,seen) VALUES(?1,?2,?3,?4,?5,?5)
        ON CONFLICT(id) DO UPDATE SET name=?2, stage=?4, seen=?5`).bind(id, name, ref, stage, now).run();
      return out(await me(db, id));
    }

    if (path === '/duel') {
      // сыграна дуэль: при первой — друг засчитывается пригласившему
      await db.prepare(`UPDATE players SET duels=duels+1, counted=CASE WHEN ref IS NOT NULL THEN 1 ELSE counted END, seen=?2 WHERE id=?1`).bind(id, now).run();
      return out(await me(db, id));
    }

    return out({ error: 'not found' }, 404);
  },
};

/* что игра получает о себе: сколько друзей засчитано и кто они */
async function me(db, id) {
  const { results } = await db.prepare(`SELECT name, stage, counted FROM players WHERE ref=?1 ORDER BY created LIMIT 100`).bind(id).all();
  return { ok: true, invites: results.filter(r => r.counted).length, friends: results.map(r => ({ n: r.name, st: r.stage, ok: !!r.counted })) };
}

/* проверка подписи Telegram: https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app */
async function checkInit(initData, token) {
  if (!initData || !token) return null;
  const p = new URLSearchParams(initData);
  const hash = p.get('hash');
  if (!hash) return null;
  p.delete('hash');
  const check = [...p.entries()].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const enc = new TextEncoder();
  const hmac = async (key, data) => {
    const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(data)));
  };
  const secret = await hmac(enc.encode('WebAppData'), token);
  const sig = [...await hmac(secret, check)].map(b => b.toString(16).padStart(2, '0')).join('');
  if (sig !== hash) return null;
  const age = Math.floor(Date.now() / 1000) - (parseInt(p.get('auth_date'), 10) || 0);
  if (age > MAX_AGE) return null;
  try { const u = JSON.parse(p.get('user') || 'null'); return u && Number.isFinite(u.id) ? u : null; } catch (e) { return null; }
}
