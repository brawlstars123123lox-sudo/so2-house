export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(200).send('Bot is active');

  const BOT_TOKEN = '9184224992:AAHsftebR7m9W9LzJx8NcxqdwICFs1JUvso';
  const SUPABASE_URL = 'https://' + 'zordbemzkebskunqxzrr.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_0P2u4lX1cqqrwfVQWFZBPA_Pa6M2kvD';
  const WEBAPP_URL = 'https://' + 'so2-house.vercel.app/';

  const msg = req.body?.message;
  if (!msg || !msg.text) return res.status(200).send('ok');

  const chatId = msg.chat.id;
  const text = msg.text.trim();

  if (text === '/start' || text === '/top') {
    let topText = 'Пока нет игроков в рейтинге.';
    try {
      const resp = await fetch(`${SUPABASE_URL}/rest/v1/players?select=username,elo&order=elo.desc&limit=5`, {
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }
      });
      const players = await resp.json();
      if (Array.isArray(players) && players.length > 0) {
        topText = players.map((p, i) => `${i + 1}. <b>${p.username}</b> — ${p.elo} ELO`).join('\n');
      }
    } catch (e) {}

    const welcomeMsg =
      `🔥 <b>Добро пожаловать в SO2 HOUSE!</b>\n\n` +
      `📖 <b>Как играть:</b>\n` +
      `1. Нажми кнопку <b>«⚔️ Открыть SO2 HOUSE»</b> ниже и укажи свой ID из Standoff 2.\n` +
      `2. Запусти поиск соперника, забаньте карты по очереди и создайте дуэль 1v1 2v2 5v5.\n` +
      `3. После матча впиши свои убийства/смерти и прикрепи скриншот финала.\n` +
      `4. За каждые <b>3 победы</b> открывай бесплатный кейс со скинами (вывод от 50 G)!\n\n` +
      `⚖️ <b>Правила лиги:</b>\n` +
      `• Запрещены читы, эмуляторы и перелив ELO.\n` +
      `• Обман со скриншотами карается обнулением и баном.\n\n` +
      `🏆 <b>Топ-5 игроков прямо сейчас:</b>\n${topText}`;

    const tgApiUrl = 'https://api.telegram.' + 'org/bot' + BOT_TOKEN + '/sendMessage';
    await fetch(tgApiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: welcomeMsg,
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [[{ text: '⚔️ Открыть SO2 FACEIT', web_app: { url: WEBAPP_URL } }]]
        }
      })
    });
  }

  res.status(200).send('ok');
}
