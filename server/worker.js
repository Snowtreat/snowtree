import { onUpdate, setup, hookSecret, notifyGift, notifyFriend } from './bot.js';
import { checkNick, tidyNick } from './nick.js';

/* Сервер «Снежной ёлки» — Cloudflare Worker + база D1.
   Что делает сейчас:
   • проверяет, что запрос пришёл из Telegram от настоящего игрока (подпись initData токеном бота);
   • запоминает игроков и кто кого пригласил;
   • засчитывает приглашённого друга после его первой дуэли;
   • отдаёт игроку число засчитанных друзей и список друзей в игре;
   • проводит дуэли с друзьями вживую (/live/…).
   Токен бота хранится в секрете BOT_TOKEN (wrangler secret put BOT_TOKEN), в коде его нет. */

const ORIGINS = ['https://snowtreat.github.io', 'http://localhost:8765', 'http://localhost:8766']; // localhost — для проверки на компьютере
const MAX_AGE = 7 * 24 * 3600; // initData старше недели не принимаем
let STATS = { t: 0 };
const pub = s => ({ online: s.online, total: s.total });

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
    if (req.method !== 'POST') return out({ ok: true, name: 'snowtree' });
    const path = new URL(req.url).pathname;
    const db = env.DB, now = Math.floor(Date.now() / 1000);

    /* онлайн и всего игроков; считаем не чаще раза в минуту (запрос по всей таблице) */
    const stats = async (full) => {
      if (!full && STATS.t > now - 60) return STATS;
      const r = await db.prepare(`SELECT COUNT(*) AS total, SUM(seen > ?1) AS online, SUM(seen > ?2) AS day, SUM(created > ?2) AS fresh FROM players`).bind(now - 300, now - 86400).first();
      STATS = { t: now, total: r.total | 0, online: Math.max(1, r.online | 0), day: r.day | 0, fresh: r.fresh | 0 };
      if (full) STATS.duels = ((await db.prepare(`SELECT COUNT(*) AS n FROM duels WHERE created > ?1 AND b_id IS NOT NULL`).bind(now - 86400).first()).n) | 0;
      return STATS;
    };

    /* сообщения боту от Telegram (вебхук). Чужие запросы отсекаем по секрету в заголовке */
    if (path === '/tg') {
      if (req.headers.get('X-Telegram-Bot-Api-Secret-Token') !== await hookSecret(env)) return new Response('no', { status: 403 });
      try { await onUpdate(env, await req.json(), stats); } catch (e) { console.log('tg', e && e.message); }
      return new Response('ok');
    }
    /* оформление бота: вызываю я (Claude) с ключом ADMIN_KEY после изменений текстов бота */
    if (path === '/admin/setup') {
      if (!env.ADMIN_KEY || req.headers.get('X-Admin-Key') !== env.ADMIN_KEY) return new Response('no', { status: 403 });
      return out(await setup(env, new URL(req.url).origin));
    }

    let body;
    try { body = await req.json(); } catch (e) { return out({ error: 'bad json' }, 400); }
    const user = await checkInit(body.initData || '', env.BOT_TOKEN);
    if (!user) return out({ error: 'auth' }, 401);

    const id = user.id;
    const name = String(user.first_name || user.username || 'Player').slice(0, 40);
    // имя для других игроков: ник (если выбран), иначе имя из Telegram
    // счётчик онлайна и игроков видит только владелец игры (OWNER_ID), остальным не отдаём
    const ownStats = async () => String(id) === String(env.OWNER_ID || '') ? pub(await stats()) : undefined;
    const dname = async () => ((await db.prepare(`SELECT nick FROM players WHERE id=?1`).bind(id).first()) || {}).nick || name;

    if (path === '/hello') {
      // новый игрок: запоминаем, кто пригласил (только при первом входе и не себя самого)
      let ref = parseInt(body.ref, 10);
      if (!Number.isFinite(ref) || ref <= 0 || ref === id) ref = null;
      const stage = Math.max(0, Math.min(4, parseInt(body.stage, 10) || 0));
      const nick = body.nick && !checkNick(body.nick) ? tidyNick(body.nick) : null;
      const tree = body.tree ? JSON.stringify(cleanTree(body.tree)) : null, lang = lang2(user.language_code);
      await db.prepare(`INSERT INTO players(id,name,ref,stage,created,seen,nick,tree,lang) VALUES(?1,?2,?3,?4,?5,?5,?6,?7,?8)
        ON CONFLICT(id) DO UPDATE SET name=?2, stage=?4, seen=?5, nick=COALESCE(?6,nick), tree=COALESCE(?7,tree), lang=?8`).bind(id, name, ref, stage, now, nick, tree, lang).run();
      // друзья: кто пригласил (новичку) и чью ссылку открыл (любому игроку)
      const p = await db.prepare(`SELECT ref, nick FROM players WHERE id=?1`).bind(id).first();
      await db.prepare(`UPDATE players SET nkey=?2 WHERE id=?1`).bind(id, skey((p && p.nick) || name)).run();
      if (p && p.ref) await addFriend(db, id, p.ref, now);
      const fr = parseInt(body.fr, 10); if (Number.isFinite(fr) && fr > 0 && fr !== id) await addFriend(db, id, fr, now);
      const tag = await ensureTag(db, id);
      return out({ ...(await me(db, id)), tag, gifts: await myGifts(db, id), stats: await ownStats() });
    }

    if (path === '/ping') {
      // игрок в игре: отметка «онлайн» (пишем не чаще раза в минуту)
      await db.prepare(`UPDATE players SET seen=?2 WHERE id=?1 AND seen < ?3`).bind(id, now, now - 60).run();
      // ёлка изменилась — сохраняем снимок, чтобы друзья видели её в гостях
      if (body.tree) { const ct = cleanTree(body.tree); await db.prepare(`UPDATE players SET tree=?2, stage=?3 WHERE id=?1`).bind(id, JSON.stringify(ct), ct.st).run(); }
      return out({ ok: true, gifts: await myGifts(db, id), stats: await ownStats() });
    }

    /* ===== Ёлки друзей: в гости и подарки ===== */
    if (path === '/friends') return out(await me(db, id));
    if (path === '/search') {
      // по номеру (#4821 или 4821) — точное совпадение; иначе — ники, начинающиеся с введённого
      const q = String(body.q || '').trim().slice(0, 20); let rows = [];
      const m = /^#?(\d{3,6})$/.exec(q);
      if (m) rows = (await db.prepare(`SELECT id, COALESCE(nick,name) AS n, tag, stage, seen FROM players WHERE tag=?1 AND id<>?2`).bind(+m[1], id).all()).results;
      else if (skey(q).length >= 2) rows = (await db.prepare(`SELECT id, COALESCE(nick,name) AS n, tag, stage, seen FROM players WHERE nkey LIKE ?1 AND id<>?2 AND tag IS NOT NULL ORDER BY seen DESC LIMIT 20`).bind(skey(q).replace(/[%_]/g, '') + '%', id).all()).results;
      const fr = new Set(((await db.prepare(`SELECT b FROM friends WHERE a=?1`).bind(id).all()).results).map(r => r.b));
      return out({ ok: true, res: rows.map(r => ({ id: r.id, n: r.n, tag: r.tag, st: r.stage | 0, f: fr.has(r.id), on: now - (r.seen || 0) < 300 })) });
    }
    if (path === '/friend/add') {
      const to = parseInt(body.to, 10);
      if (!Number.isFinite(to) || to === id) return out({ ok: false, error: 'bad' }, 400);
      const t = await db.prepare(`SELECT id, lang FROM players WHERE id=?1`).bind(to).first();
      if (!t) return out({ ok: false, error: 'nf' }, 404);
      const was = await isFriend(db, id, to);
      await addFriend(db, id, to, now);
      if (!was) { const myTag = await ensureTag(db, id); try { await notifyFriend(env, to, t.lang || 'en', (await dname()) + ' #' + myTag); } catch (e) { } }
      return out({ ...(await me(db, id)), added: true });
    }
    if (path === '/visit') {
      const to = await friendId(db, id, body.to);
      if (!to) return out({ ok: false, error: 'friend' }, 403);
      const f = await db.prepare(`SELECT COALESCE(nick,name) AS n, tree, stage FROM players WHERE id=?1`).bind(to).first();
      if (!f) return out({ ok: false, error: 'nf' }, 404);
      const g = await db.prepare(`SELECT 1 FROM gifts WHERE a=?1 AND b=?2 AND day=?3`).bind(id, to, dayN(now)).first();
      return out({ ok: true, n: f.n, tree: f.tree ? JSON.parse(f.tree) : { st: f.stage | 0, tr: [] }, gifted: !!g });
    }
    if (path === '/gift') {
      // раз в день каждому другу — одна игрушка на его ёлку (x,y — куда повесили, в % картинки ёлки)
      const to = await friendId(db, id, body.to), orn = String(body.orn || '').replace(/[^a-z0-9]/g, '').slice(0, 8);
      const gx = Math.max(0, Math.min(100, +body.x || 50)), gy = Math.max(0, Math.min(100, +body.y || 50));
      if (!orn || !to) return out({ ok: false, error: 'friend' }, 403);
      const r = await db.prepare(`INSERT OR IGNORE INTO gifts(a,b,orn,x,y,day,created) VALUES(?1,?2,?3,?4,?5,?6,?7)`).bind(id, to, orn, gx, gy, dayN(now), now).run();
      if (!r.meta.changes) return out({ ok: false, error: 'daily' });
      const f = await db.prepare(`SELECT lang FROM players WHERE id=?1`).bind(to).first();
      try { await notifyGift(env, to, (f && f.lang) || 'en', await dname()); } catch (e) { }
      return out({ ok: true });
    }
    if (path === '/gift/seen') {
      const ids = (Array.isArray(body.ids) ? body.ids : []).map(v => parseInt(v, 10)).filter(Number.isFinite).slice(0, 50);
      for (const g of ids) await db.prepare(`UPDATE gifts SET seen=1 WHERE id=?1 AND b=?2`).bind(g, id).run();
      return out({ ok: true });
    }

    if (path === '/nick') {
      const why = checkNick(body.nick);
      if (why) return out({ ok: false, error: why });
      const nick = tidyNick(body.nick);
      await db.prepare(`UPDATE players SET nick=?2, nkey=?3 WHERE id=?1`).bind(id, nick, skey(nick)).run();
      return out({ ok: true, nick });
    }
    if (path === '/duel') {
      // сыграна дуэль: при первой — друг засчитывается пригласившему
      await db.prepare(`UPDATE players SET duels=duels+1, counted=CASE WHEN ref IS NOT NULL THEN 1 ELSE counted END, seen=?2 WHERE id=?1`).bind(id, now).run();
      return out(await me(db, id));
    }

    /* ===== Дуэль с другом вживую =====
       A создаёт вызов (/live/new) и ждёт; B открывает ссылку (/live/join) — бой начинается.
       Броски по очереди: шот № 0, 2, 4… — A, № 1, 3, 5… — B. Каждый игрок сам считает, попал ли он,
       и отправляет итог броска (/live/shot): o = номер сбитой игрушки 0..4, -1 промах, -2 не успел.
       Оба раз в ~секунду спрашивают /live/poll: новые броски + не пропал ли соперник. */
    if (path.startsWith('/live/')) {
      const code = String(body.code || '');
      if (!/^[a-z0-9]{6,12}$/.test(code)) return out({ error: 'code' }, 400);
      const info = JSON.stringify(cleanInfo(body.info));

      if (path === '/live/new') {
        const seed = Math.floor(Math.random() * 2 ** 31);
        const r = await db.prepare(`INSERT OR IGNORE INTO duels(code,a_id,a_name,a_info,seed,state,shots,a_seen,created) VALUES(?1,?2,?3,?4,?5,'wait','[]',?6,?6)`)
          .bind(code, id, await dname(), info, seed, now).run();
        if (!r.meta.changes) return out({ error: 'exists' }, 409);
        return out({ ok: true });
      }

      const d = await db.prepare(`SELECT * FROM duels WHERE code=?1`).bind(code).first();
      if (!d) return out({ error: 'nf' }, 404);
      const me = d.a_id === id ? 'a' : d.b_id === id ? 'b' : null;

      if (path === '/live/join') {
        if (me === 'a') return out(view(d, 'a', now));
        if (me === 'b') return out(view(d, 'b', now));
        // вызов ждёт, а его автор был на связи последние 2 минуты (пока он отправлял ссылку, игра могла быть свёрнута)
        if (d.state !== 'wait' || now - d.a_seen > 120) return out({ error: 'gone' }, 410);
        const r = await db.prepare(`UPDATE duels SET b_id=?2,b_name=?3,b_info=?4,state='play',b_seen=?5 WHERE code=?1 AND state='wait'`)
          .bind(code, id, await dname(), info, now).run();
        if (!r.meta.changes) return out({ error: 'gone' }, 410);
        await addFriend(db, id, d.a_id, now); // сыграли дуэль — теперь друзья
        return out(view(await db.prepare(`SELECT * FROM duels WHERE code=?1`).bind(code).first(), 'b', now));
      }

      if (!me) return out({ error: 'not yours' }, 403);
      const seenCol = me === 'a' ? 'a_seen' : 'b_seen';

      if (path === '/live/poll') {
        // отметку «на связи» пишем не чаще раза в 4 с — экономим записи в базу
        if (now - (d[seenCol] || 0) >= 4) { await db.prepare(`UPDATE duels SET ${seenCol}=?2 WHERE code=?1`).bind(code, now).run(); d[seenCol] = now; }
        return out(view(d, me, now));
      }

      if (path === '/live/shot') {
        if (d.state !== 'play') return out({ error: 'state' }, 409);
        const shots = JSON.parse(d.shots || '[]'), i = parseInt(body.i, 10), o = parseInt(body.o, 10);
        if (i !== shots.length) return out(view(d, me, now)); // уже записан (повторная отправка) или не по порядку
        if ((i % 2 === 0) !== (me === 'a') || !(o >= -2 && o <= 4)) return out({ error: 'turn' }, 409);
        shots.push(o);
        await db.prepare(`UPDATE duels SET shots=?2, ${seenCol}=?3 WHERE code=?1 AND shots=?4`).bind(code, JSON.stringify(shots), now, d.shots).run();
        d.shots = JSON.stringify(shots); d[seenCol] = now;
        return out(view(d, me, now));
      }

      if (path === '/live/end') {
        // бой окончен (или отменён ожидающим) — дальше вызов не открыть
        const res = ['win', 'lose', 'draw', 'left', 'cancel'].includes(body.res) ? body.res : 'end';
        await db.prepare(`UPDATE duels SET state='done', res=COALESCE(res,?2) WHERE code=?1`).bind(code, me + ':' + res).run();
        return out({ ok: true });
      }
    }

    return out({ error: 'not found' }, 404);
  },
};

/* что известно игроку о поединке: соперник, броски, на связи ли соперник */
function view(d, me, now) {
  const other = me === 'a' ? 'b' : 'a';
  return {
    ok: true, me, state: d.state, seed: d.seed, res: d.res || null, shots: JSON.parse(d.shots || '[]'),
    opp: d[other + '_id'] ? { n: d[other + '_name'], info: JSON.parse(d[other + '_info'] || '{}') } : null,
    gone: d.state === 'play' && now - (d[other + '_seen'] || 0) > 30,
  };
}

/* ёлка игрока для боя: 5 игрушек, этап, герой, скин — проверяем формат, чтобы не хранить мусор */
function cleanInfo(x) {
  x = x && typeof x === 'object' ? x : {};
  const ids = (Array.isArray(x.ids) ? x.ids : []).slice(0, 5).map(s => String(s).replace(/[^a-z0-9]/g, '').slice(0, 8));
  return { ids, st: Math.max(0, Math.min(4, parseInt(x.st, 10) || 0)), hero: x.hero === 'f' ? 'f' : 'm', skin: x.skin === 'ice' ? 'ice' : '' };
}

/* что игра получает о себе: сколько друзей засчитано и кто они */
async function me(db, id) {
  const inv = await db.prepare(`SELECT COUNT(*) AS n FROM players WHERE ref=?1 AND counted=1`).bind(id).first();
  const now = Math.floor(Date.now() / 1000);
  const { results } = await db.prepare(`SELECT p.id, COALESCE(p.nick, p.name) AS name, p.tag, p.stage, p.ref, p.counted, p.seen,
      (SELECT 1 FROM gifts g WHERE g.a=?1 AND g.b=p.id AND g.day=?2) AS gifted
    FROM friends f JOIN players p ON p.id=f.b WHERE f.a=?1 ORDER BY p.seen DESC LIMIT 100`).bind(id, dayN(now)).all();
  return { ok: true, invites: inv ? inv.n : 0, friends: results.map(r => ({ id: r.id, n: r.name, tag: r.tag, st: r.stage, ok: r.ref === id ? !!r.counted : undefined, g: !!r.gifted, on: now - (r.seen || 0) < 300 })) };
}
/* номер игрока: 4 цифры (1000–9999), у каждого свой; когда кончатся — 5 цифр */
async function ensureTag(db, id) {
  const p = await db.prepare(`SELECT tag FROM players WHERE id=?1`).bind(id).first(); if (p && p.tag) return p.tag;
  for (let i = 0; i < 40; i++) { const t = i < 30 ? 1000 + Math.floor(Math.random() * 9000) : 10000 + Math.floor(Math.random() * 90000);
    const r = await db.prepare(`UPDATE players SET tag=?2 WHERE id=?1 AND tag IS NULL AND NOT EXISTS (SELECT 1 FROM players WHERE tag=?2)`).bind(id, t).run();
    if (r.meta.changes) return t; const again = await db.prepare(`SELECT tag FROM players WHERE id=?1`).bind(id).first(); if (again && again.tag) return again.tag; }
  return null;
}
/* ключ для поиска: нижний регистр, ё→е (SQLite сам не умеет нижний регистр для кириллицы) */
const skey = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim().slice(0, 40);
const dayN = now => Math.floor((now + 2 * 3600) / 86400); // «сутки» по Киеву (UTC+2)
const lang2 = c => { c = String(c || '').slice(0, 2); return ['ru', 'uk', 'en', 'es', 'pt', 'id'].includes(c) ? c : 'en'; };
async function addFriend(db, a, b, now) {
  if (!b || a === b) return; const ex = await db.prepare(`SELECT 1 FROM players WHERE id=?1`).bind(b).first(); if (!ex) return;
  await db.prepare(`INSERT OR IGNORE INTO friends(a,b,created) VALUES(?1,?2,?3)`).bind(a, b, now).run();
  await db.prepare(`INSERT OR IGNORE INTO friends(a,b,created) VALUES(?1,?2,?3)`).bind(b, a, now).run();
}
/* id друга по присланному номеру. Старые версии игры обрезали длинные Telegram ID до 32 бит — узнаём друга и по такому «обрезку» */
async function friendId(db, a, raw) { const n = parseInt(raw, 10); if (!Number.isFinite(n)) return 0; const { results } = await db.prepare(`SELECT b FROM friends WHERE a=?1`).bind(a).all(); const f = results.find(r => r.b === n) || results.find(r => (r.b | 0) === (n | 0)); return f ? f.b : 0; }
const isFriend = async (db, a, b) => !!(Number.isFinite(b) && await db.prepare(`SELECT 1 FROM friends WHERE a=?1 AND b=?2`).bind(a, b).first());
async function myGifts(db, id) {
  const { results } = await db.prepare(`SELECT g.id AS i, g.orn AS o, g.x, g.y, COALESCE(p.nick, p.name) AS n FROM gifts g JOIN players p ON p.id=g.a WHERE g.b=?1 AND g.seen=0 ORDER BY g.id LIMIT 20`).bind(id).all();
  return results;
}
/* снимок ёлки для гостей: этап, игрушки [id,x,y], верхушка, гирлянда, скин, герой */
function cleanTree(t) {
  t = t && typeof t === 'object' ? t : {}; const sid = v => String(v || '').replace(/[^a-z0-9]/g, '').slice(0, 8), num = v => Math.max(-10, Math.min(110, Math.round((+v || 0) * 10) / 10));
  return { st: Math.max(0, Math.min(4, parseInt(t.st, 10) || 0)), tr: (Array.isArray(t.tr) ? t.tr : []).slice(0, 40).filter(Array.isArray).map(o => [sid(o[0]), num(o[1]), num(o[2])]).filter(o => o[0]),
    tp: sid(t.tp), gar: sid(t.gar), sk: t.sk === 'ice' ? 'ice' : '', hero: t.hero === 'f' ? 'f' : 'm' };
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
