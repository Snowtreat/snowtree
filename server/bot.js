/* Бот @snowtree_game_bot: ответы на сообщения (вебхук /tg) и оформление (/admin/setup).
   Тексты — на 6 языках игры; язык берём из Telegram (language_code). */

export const BOT = 'snowtree_game_bot';
export const GAME = 'https://snowtreat.github.io/snowtree/';
// картинка к приветствию — кадр из игры с надписями на языке игрока (img/promo-<язык>.jpg, снят с .claude/shot.html)
const pic = l => GAME + 'img/promo-' + l + '.jpg?v=1';
const LANGS = ['ru', 'uk', 'en', 'es', 'pt', 'id'];
export const lang = c => { c = String(c || '').slice(0, 2); return LANGS.includes(c) ? c : (c === 'be' || c === 'kk') ? 'ru' : 'en'; };

/* всё, что пишет бот */
const TXT = {
  name: { ru: 'Снежная ёлка 🎄', uk: 'Сніжна ялинка 🎄', en: 'Snow Tree 🎄', es: 'Árbol Nevado 🎄', pt: 'Árvore de Neve 🎄', id: 'Pohon Salju 🎄' },
  short: {
    ru: '🎄 Наряжай ёлку, собирай игрушки и играй в снежки с друзьями — новогодняя игра прямо в Telegram!',
    uk: '🎄 Прикрашай ялинку, збирай іграшки та грай у сніжки з друзями — новорічна гра просто в Telegram!',
    en: '🎄 Decorate your tree, collect ornaments and have snowball fights with friends — a holiday game in Telegram!',
    es: '🎄 Decora tu árbol, colecciona adornos y lanza bolas de nieve con amigos: ¡un juego navideño en Telegram!',
    pt: '🎄 Decore sua árvore, colecione enfeites e jogue bolas de neve com amigos — um jogo de Natal no Telegram!',
    id: '🎄 Hias pohonmu, kumpulkan hiasan, dan perang bola salju bersama teman — game Natal di Telegram!',
  },
  desc: {
    ru: '❄️ Добро пожаловать в Снежную ёлку!\n\n🎄 Вырасти свою ёлку от ростка до праздничной красавицы\n🎁 Собирай игрушки из 8 коллекций, открывай подарки и сундуки\n⚔️ Сражайся в снежки — с ботом или с друзьями вживую\n📅 Каждый день декабря — окошко адвент-календаря\n👥 Зови друзей — за них кристаллы и сундуки\n\nНажми «Играть» 👇',
    uk: '❄️ Ласкаво просимо до Сніжної ялинки!\n\n🎄 Виростити свою ялинку від паростка до святкової красуні\n🎁 Збирай іграшки з 8 колекцій, відкривай подарунки та скрині\n⚔️ Бийся в сніжки — з ботом або з друзями наживо\n📅 Щодня в грудні — віконце адвент-календаря\n👥 Клич друзів — за них кристали та скрині\n\nНатисни «Грати» 👇',
    en: '❄️ Welcome to Snow Tree!\n\n🎄 Grow your tree from a sprout into a festive beauty\n🎁 Collect ornaments from 8 collections, open gifts and chests\n⚔️ Snowball fights — against a bot or live with friends\n📅 A new advent calendar window every day of December\n👥 Invite friends to earn crystals and chests\n\nTap "Play" 👇',
    es: '❄️ ¡Bienvenido a Árbol Nevado!\n\n🎄 Haz crecer tu árbol de un brote a una belleza festiva\n🎁 Colecciona adornos de 8 colecciones, abre regalos y cofres\n⚔️ Peleas de bolas de nieve: contra un bot o en vivo con amigos\n📅 Una ventana del calendario de Adviento cada día de diciembre\n👥 Invita a amigos y gana cristales y cofres\n\nPulsa «Jugar» 👇',
    pt: '❄️ Bem-vindo ao Árvore de Neve!\n\n🎄 Faça sua árvore crescer de um broto até uma beleza festiva\n🎁 Colecione enfeites de 8 coleções, abra presentes e baús\n⚔️ Guerra de bolas de neve — contra um bot ou ao vivo com amigos\n📅 Uma janela do calendário do Advento todo dia de dezembro\n👥 Convide amigos e ganhe cristais e baús\n\nToque em "Jogar" 👇',
    id: '❄️ Selamat datang di Pohon Salju!\n\n🎄 Tumbuhkan pohonmu dari tunas hingga pohon pesta yang indah\n🎁 Kumpulkan hiasan dari 8 koleksi, buka hadiah dan peti\n⚔️ Perang bola salju — melawan bot atau langsung dengan teman\n📅 Jendela kalender Advent setiap hari di bulan Desember\n👥 Ajak teman dan dapatkan kristal serta peti\n\nKetuk "Main" 👇',
  },
  play: { ru: '🎄 Играть', uk: '🎄 Грати', en: '🎄 Play', es: '🎄 Jugar', pt: '🎄 Jogar', id: '🎄 Main' },
  invite: { ru: '👥 Позвать друга', uk: '👥 Покликати друга', en: '👥 Invite a friend', es: '👥 Invitar a un amigo', pt: '👥 Convidar um amigo', id: '👥 Ajak teman' },
  shareText: {
    ru: 'Наряжай со мной новогоднюю ёлку в «Снежной ёлке»! 🎄', uk: 'Прикрашай зі мною новорічну ялинку в «Сніжній ялинці»! 🎄',
    en: 'Decorate a Christmas tree with me in Snow Tree! 🎄', es: '¡Decora conmigo un árbol de Navidad en Árbol Nevado! 🎄',
    pt: 'Decore comigo uma árvore de Natal no Árvore de Neve! 🎄', id: 'Hias pohon Natal bersamaku di Pohon Salju! 🎄',
  },
  hi: {
    ru: 'Привет, {0}! ❄️\n\nТвоя ёлка уже ждёт игрушек. Наряжай её, открывай подарки, собирай коллекции и сражайся в снежки с друзьями.\n\nЖми «Играть» 👇',
    uk: 'Привіт, {0}! ❄️\n\nТвоя ялинка вже чекає на іграшки. Прикрашай її, відкривай подарунки, збирай колекції та бийся в сніжки з друзями.\n\nТисни «Грати» 👇',
    en: 'Hi, {0}! ❄️\n\nYour tree is waiting for ornaments. Decorate it, open gifts, complete collections and have snowball fights with friends.\n\nTap "Play" 👇',
    es: '¡Hola, {0}! ❄️\n\nTu árbol espera sus adornos. Decóralo, abre regalos, completa colecciones y lanza bolas de nieve con amigos.\n\nPulsa «Jugar» 👇',
    pt: 'Oi, {0}! ❄️\n\nSua árvore está esperando os enfeites. Decore, abra presentes, complete coleções e jogue bolas de neve com amigos.\n\nToque em "Jogar" 👇',
    id: 'Hai, {0}! ❄️\n\nPohonmu menunggu hiasan. Hias, buka hadiah, lengkapi koleksi, dan perang bola salju bersama teman.\n\nKetuk "Main" 👇',
  },
  help: {
    ru: '❓ Как играть\n\n🎁 Забирай подарки под ёлкой и бесплатный сундук на площади\n🎄 Вешай игрушки на ёлку — она растёт от Сияния\n⚔️ Дуэль: потяни пальцем назад и отпусти, как рогатку. Учитывай ветер!\n👥 Позвать друга на дуэль — в окне «Дуэль»\n📅 В декабре каждый день открывай окошко календаря',
    uk: '❓ Як грати\n\n🎁 Забирай подарунки під ялинкою та безкоштовну скриню на площі\n🎄 Вішай іграшки на ялинку — вона росте від Сяйва\n⚔️ Дуель: потягни пальцем назад і відпусти, як рогатку. Зважай на вітер!\n👥 Покликати друга на дуель — у вікні «Дуель»\n📅 У грудні щодня відкривай віконце календаря',
    en: '❓ How to play\n\n🎁 Collect gifts under the tree and the free chest in the square\n🎄 Hang ornaments on the tree — it grows with Glow\n⚔️ Duel: pull back with your finger and release like a slingshot. Mind the wind!\n👥 Challenge a friend in the Duel window\n📅 Open an advent calendar window every day in December',
    es: '❓ Cómo jugar\n\n🎁 Recoge los regalos bajo el árbol y el cofre gratis de la plaza\n🎄 Cuelga adornos en el árbol: crece con el Brillo\n⚔️ Duelo: tira hacia atrás con el dedo y suelta, como un tirachinas. ¡Ojo con el viento!\n👥 Reta a un amigo en la ventana «Duelo»\n📅 En diciembre abre cada día una ventana del calendario',
    pt: '❓ Como jogar\n\n🎁 Pegue os presentes sob a árvore e o baú grátis da praça\n🎄 Pendure enfeites na árvore — ela cresce com o Brilho\n⚔️ Duelo: puxe com o dedo e solte, como um estilingue. Cuidado com o vento!\n👥 Desafie um amigo na janela "Duelo"\n📅 Em dezembro abra uma janela do calendário todo dia',
    id: '❓ Cara bermain\n\n🎁 Ambil hadiah di bawah pohon dan peti gratis di alun-alun\n🎄 Gantung hiasan di pohon — pohon tumbuh dengan Cahaya\n⚔️ Duel: tarik ke belakang dengan jari lalu lepaskan seperti ketapel. Perhatikan angin!\n👥 Tantang teman di jendela "Duel"\n📅 Di bulan Desember buka jendela kalender setiap hari',
  },
  cmdStart: { ru: 'Начать игру', uk: 'Почати гру', en: 'Start the game', es: 'Empezar el juego', pt: 'Começar o jogo', id: 'Mulai permainan' },
  cmdHelp: { ru: 'Как играть', uk: 'Як грати', en: 'How to play', es: 'Cómo jugar', pt: 'Como jogar', id: 'Cara bermain' },
};
const t = (k, l, ...a) => (TXT[k][l] || TXT[k].en).replace(/\{(\d)\}/g, (_, i) => a[i]);

export async function tg(env, method, data) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  return r.json().catch(() => ({ ok: false }));
}

/* секрет вебхука выводим из токена — Telegram присылает его в заголовке, так чужие запросы отсекаются */
export async function hookSecret(env) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hook:' + env.BOT_TOKEN));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
}

const keyboard = (l, uid) => ({
  inline_keyboard: [
    [{ text: t('play', l), web_app: { url: GAME } }],
    [{ text: t('invite', l), url: 'https://t.me/share/url?url=' + encodeURIComponent(`https://t.me/${BOT}?startapp=r${uid}`) + '&text=' + encodeURIComponent(t('shareText', l)) }],
  ],
});

/* друг повесил игрушку на ёлку — сообщаем получателю (если он когда-то нажимал «Старт» у бота) */
const GIFT_MSG = {
  ru: '🎁 {0} повесил(а) тебе игрушку на ёлку! Загляни 👀', uk: '🎁 {0} повісив(ла) тобі іграшку на ялинку! Заглянь 👀',
  en: '🎁 {0} hung an ornament on your tree! Take a look 👀', es: '🎁 ¡{0} colgó un adorno en tu árbol! Échale un vistazo 👀',
  pt: '🎁 {0} pendurou um enfeite na sua árvore! Dá uma olhada 👀', id: '🎁 {0} menggantung hiasan di pohonmu! Lihat yuk 👀',
};
const FRIEND_MSG = {
  ru: '🎄 {0} добавил(а) тебя в друзья! Заходи друг к другу в гости и дарите игрушки 🎁', uk: '🎄 {0} додав(ла) тебе в друзі! Заходьте одне до одного в гості й даруйте іграшки 🎁',
  en: '🎄 {0} added you as a friend! Visit each other and gift ornaments 🎁', es: '🎄 ¡{0} te agregó como amigo! Visitaos y regalaos adornos 🎁',
  pt: '🎄 {0} adicionou você como amigo! Visitem um ao outro e troquem enfeites 🎁', id: '🎄 {0} menambahkanmu sebagai teman! Saling berkunjung dan beri hiasan 🎁',
};
export async function notifyFriend(env, to, l, fromName) {
  const L = FRIEND_MSG[l] ? l : 'en';
  return tg(env, 'sendMessage', { chat_id: to, text: FRIEND_MSG[L].replace('{0}', fromName), reply_markup: { inline_keyboard: [[{ text: t('play', L), web_app: { url: GAME } }]] } });
}
export async function notifyGift(env, to, l, fromName) {
  const L = GIFT_MSG[l] ? l : 'en';
  return tg(env, 'sendMessage', { chat_id: to, text: GIFT_MSG[L].replace('{0}', fromName), reply_markup: { inline_keyboard: [[{ text: t('play', L), web_app: { url: GAME } }]] } });
}

/* сообщение пользователя боту */
export async function onUpdate(env, upd, stats) {
  const m = upd.message;
  if (!m || !m.from || m.chat.type !== 'private') return;
  const l = lang(m.from.language_code), uid = m.from.id, text = String(m.text || '');
  const name = String(m.from.first_name || '').slice(0, 40) || '🙂';

  if (text.startsWith('/start')) {
    // ссылка t.me/<бот>?start=r<id> — запоминаем, кто пригласил (только новому игроку)
    const ref = /^\/start r(\d+)/.exec(text);
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare(`INSERT OR IGNORE INTO players(id,name,ref,created,seen) VALUES(?1,?2,?3,?4,?4)`)
      .bind(uid, name, ref && +ref[1] !== uid ? +ref[1] : null, now).run();
    // кнопка меню в этом чате — на языке игрока
    await tg(env, 'setChatMenuButton', { chat_id: uid, menu_button: { type: 'web_app', text: t('play', l), web_app: { url: GAME } } });
    return tg(env, 'sendPhoto', { chat_id: uid, photo: pic(l), caption: t('hi', l, name), reply_markup: keyboard(l, uid) });
  }
  if (text.startsWith('/stats') && String(uid) === String(env.OWNER_ID || '')) {
    const s = await stats(true);
    return tg(env, 'sendMessage', { chat_id: uid, text: `📊 Игроков всего: ${s.total}\n🟢 Онлайн (5 мин): ${s.online}\n📅 Заходили за сутки: ${s.day}\n🆕 Новых за сутки: ${s.fresh}\n⚔️ Дуэлей с друзьями за сутки: ${s.duels}` });
  }
  if (text.startsWith('/help')) return tg(env, 'sendMessage', { chat_id: uid, text: t('help', l), reply_markup: keyboard(l, uid) });
  return tg(env, 'sendMessage', { chat_id: uid, text: t('short', l), reply_markup: keyboard(l, uid) });
}

/* оформление бота: имя, описания, команды на 6 языках, кнопка меню, вебхук */
export async function setup(env, origin) {
  const res = {};
  res.webhook = await tg(env, 'setWebhook', { url: origin + '/tg', secret_token: await hookSecret(env), allowed_updates: ['message'], drop_pending_updates: true });
  for (const l of [...LANGS, '']) {
    const k = l || 'en', lc = l ? { language_code: l } : {};
    res['name_' + k + (l ? '' : '_def')] = (await tg(env, 'setMyName', { name: TXT.name[k], ...lc })).ok;
    res['short_' + k + (l ? '' : '_def')] = (await tg(env, 'setMyShortDescription', { short_description: TXT.short[k], ...lc })).ok;
    res['desc_' + k + (l ? '' : '_def')] = (await tg(env, 'setMyDescription', { description: TXT.desc[k], ...lc })).ok;
    res['cmd_' + k + (l ? '' : '_def')] = (await tg(env, 'setMyCommands', { commands: [{ command: 'start', description: TXT.cmdStart[k] }, { command: 'help', description: TXT.cmdHelp[k] }], ...lc })).ok;
  }
  res.menu = (await tg(env, 'setChatMenuButton', { menu_button: { type: 'web_app', text: TXT.play.en, web_app: { url: GAME } } })).ok;
  res.info = await tg(env, 'getWebhookInfo', {});
  return res;
}
