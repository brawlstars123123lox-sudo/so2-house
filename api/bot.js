export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(200).send('Bot is active');

   const BOT_TOKEN = '9184224992:AAHsftebR7m9W9LzJx8NcxqdwICFs1JUvso';
  const SUPABASE_URL = 'https://' + 'zordbewzkebskunqxirr.supabase.co';
 const SUPABASE_KEY = 'sb_publishable_0P2u4lX1cqqrvfVQWFZBPA_Pa6M2kvD';
  const WEBAPP_URL = 'https://' + 'so2-house.vercel.app/';
  const TG_API = 'https://api.telegram.' + 'org/bot' + BOT_TOKEN;

  async function buildStartMessage() {
     let topText = 'Пока нет игроков в рейтинге.';
    try {
      const resp = await fetch(`${SUPABASE_URL}/rest/v1/players?select=username,elo&order=elo.desc&limit=5`, {
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, Accept: 'application/json' }
      });
      const raw = await resp.text();
      let players = null;
      try { players = JSON.parse(raw); } catch (_) {}
      if (Array.isArray(players) && players.length > 0) {
        topText = players.map((p, i) => `${i + 1}. <b>${p.username}</b> — ${p.elo} ELO`).join('\n');
      } else if (!resp.ok) {
        topText = `Ошибка БД (${resp.status}): ${raw.slice(0, 120)}`;
      } else {
        topText = `Пустой ответ (${resp.status}): ${raw.slice(0, 120)}`;
      }
    } catch (e) {
      topText = `Ошибка запроса: ${e.message}`;
    }


    return (
      `🔥 <b>Добро пожаловать в SO2 HOUSE!</b>\n\n` +
      `Соревновательная лига Standoff 2 с рейтингом ELO, пати 1v1 / 2v2 / 5v5, кейсами и призовым фондом сезона.\n\n` +
      `🏆 <b>Топ-5 игроков прямо сейчас:</b>\n${topText}`
    );
  }

  const mainKeyboard = {
    inline_keyboard: [
      [{ text: '⚔️ Открыть SO2 HOUSE', web_app: { url: WEBAPP_URL } }],
      [
        { text: '📖 Инструкция', callback_data: 'show_guide' },
        { text: '⚖️ Правила', callback_data: 'show_rules' }
      ]
    ]
  };

  const backKeyboard = {
    inline_keyboard: [
      [{ text: '⚔️ Открыть SO2 HOUSE', web_app: { url: WEBAPP_URL } }],
      [{ text: '⬅️ Назад в меню', callback_data: 'back_start' }]
    ]
  };

  const cb = req.body?.callback_query;
  if (cb) {
    const chatId = cb.message.chat.id;
    const messageId = cb.message.message_id;
    const data = cb.data;

    await fetch(`${TG_API}/answerCallbackQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ callback_query_id: cb.id })
    });

    let newText = '';
    let markup = backKeyboard;

    if (data === 'show_guide') {
      newText =
        `📖 <b>Как играть в SO2 HOUSE:</b>\n\n` +
        `1. Нажми <b>«⚔️ Открыть SO2 HOUSE»</b> и введи свой игровой ID из Standoff 2.\n` +
        `2. Выбери режим (<b>1v1</b>, <b>2v2</b> или <b>5v5</b>), при желании собери друзей в пати и нажми <b>«Найти матч»</b>.\n` +
        `3. Когда матч найдётся, капитаны по очереди вычеркивают карты, затем создают закрытое лобби в Standoff 2 по ID капитана соперников.\n` +
        `4. После окончания матча впиши свои <b>убийства и смерти (K/D)</b>, прикрепи <b>скриншот финальной таблицы</b> и нажми «Победа» или «Поражение».\n` +
        `5. За каждые <b>3 победы</b> открывай бесплатный кейс со скинами — продавай дроп и выводи голду от <b>50 G</b>!\n` +
        `6. Приглашай друзей по реферальной ссылке во вкладке «Друзья» и получай <b>+10 G</b> за каждого новичка.`;
    } else if (data === 'show_rules') {
      newText =
        `⚖️ <b>Правила лиги SO2 HOUSE:</b>\n\n` +
        `• <b>Запрещены читы и стороннее ПО</b> — перманентный бан аккаунта и обнуление рейтинга.\n` +
        `• <b>Запрещены эмуляторы (ПК)</b> — игра проводится строго с мобильных устройств.\n` +
        `• <b>Запрещён перелив ELO и договорные матчи</b> — обнуление статистики и блокировка.\n` +
        `• <b>Честные скриншоты</b> — за попытку подделать скриншот или ложно нажать «Победа» при поражении выдаётся бан.\n` +
        `• <b>Спорные матчи</b> — если оба капитана нажали «Победа», матч уходит на ручную проверку админу по прикреплённым скриншотам.\n` +
        `• <b>Время на лобби</b> — на создание игры и отправку результата даётся 35 минут.`;
    } else if (data === 'back_start') {
      newText = await buildStartMessage();
      markup = mainKeyboard;
    }

      if (newText) {
      const hasPhoto = Boolean(cb.message.photo);
      const editMethod = hasPhoto ? 'editMessageCaption' : 'editMessageText';
      const editPayload = hasPhoto
        ? { chat_id: chatId, message_id: messageId, caption: newText, parse_mode: 'HTML', reply_markup: markup }
        : { chat_id: chatId, message_id: messageId, text: newText, parse_mode: 'HTML', reply_markup: markup };

      await fetch(`${TG_API}/${editMethod}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editPayload)
      });
    }

    return res.status(200).send('ok');
  }

  const msg = req.body?.message;
  if (!msg || !msg.text) return res.status(200).send('ok');

  const chatId = msg.chat.id;
  const text = msg.text.trim();

  if (text === '/start' || text === '/top') {
    const welcomeMsg = await buildStartMessage();
    const photoRes = await fetch(`${TG_API}/sendPhoto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        photo: 'https://raw.githubusercontent.' + 'com/brawlstars123123lox-sudo/so2-house/main/welcome.jpg',
        caption: welcomeMsg,
        parse_mode: 'HTML',
        reply_markup: mainKeyboard
      })
    });
    if (!photoRes.ok) {
      await fetch(`${TG_API}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: welcomeMsg,
          parse_mode: 'HTML',
          reply_markup: mainKeyboard
        })
      });
    }
  }


  res.status(200).send('ok');
}
