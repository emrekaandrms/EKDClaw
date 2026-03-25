// tools/telegram.tool.js
// Telegram bot wrapper - send and receive messages

import TelegramBot from 'node-telegram-bot-api';

let bot = null;

/**
 * Initialize the Telegram bot
 * @param {string} token - Telegram bot token from @BotFather
 * @param {Function} onMessage - Callback for incoming messages (chatId, userId, text)
 */
export function init(token, onMessage) {
  if (bot) {
    console.log('[Telegram] Bot already initialized');
    return bot;
  }

  bot = new TelegramBot(token, { polling: true });

  bot.on('message', (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    const text = msg.text || '';

    // Ignore non-text messages
    if (!text) return;

    console.log(`[Telegram] Message from ${userId} in ${chatId}: "${text}"`);

    if (onMessage) {
      onMessage({ chatId, userId, text });
    }
  });

  bot.on('polling_error', (error) => {
    console.error('[Telegram] Polling error:', error.message);
  });

  console.log('[Telegram] Bot initialized and polling');
  return bot;
}

/**
 * Send a message to a Telegram chat
 * @param {number|string} chatId - Chat ID to send to
 * @param {string} text - Message text
 * @param {Object} [options] - Optional Telegram message options
 */
export function send(chatId, text, options = {}) {
  if (!bot) {
    throw new Error('Telegram bot not initialized');
  }

  return bot.sendMessage(chatId, text, {
    parse_mode: 'HTML',
    ...options
  });
}

/**
 * Send a reply to a message
 * @param {number|string} chatId - Chat ID
 * @param {number} messageId - Message ID to reply to
 * @param {string} text - Reply text
 * @param {Object} [options] - Optional Telegram message options
 */
export function reply(chatId, messageId, text, options = {}) {
  if (!bot) {
    throw new Error('Telegram bot not initialized');
  }

  return bot.sendMessage(chatId, text, {
    parse_mode: 'HTML',
    reply_to_message_id: messageId,
    ...options
  });
}

/**
 * Get the bot instance
 */
export function getBot() {
  return bot;
}

/**
 * Close the bot connection
 */
export function close() {
  if (bot) {
    bot.stopPolling();
    bot = null;
    console.log('[Telegram] Bot closed');
  }
}

export default { init, send, reply, getBot, close };
