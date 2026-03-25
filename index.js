// index.js
// Entry point - starts the AI Orchestrator system

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { handle } from './core/orchestrator.js';
import { init as initTelegram, send, close as closeTelegram } from './tools/telegram.tool.js';
import { init as initMemory, close as closeMemory, setPref, getAllPrefs } from './memory/db.js';
import { start as startScheduler, stop as stopScheduler } from './scheduler/cron.js';

console.log('🤖 EKDClaw AI Orchestrator starting...');

// Validate required env vars
const required = ['MINIMAX_API_KEY'];
const missing = required.filter(key => !process.env[key]);

if (missing.length > 0) {
  console.warn(`⚠️  Missing env vars: ${missing.join(', ')}`);
  console.warn('   Create .env file from .env.example');
}

// Initialize memory
initMemory();

// Initialize scheduler (will load agents when they exist)
startScheduler().catch(err => console.warn('[Scheduler] Start warning:', err.message));

// Web server for API
const app = express();
app.use(cors());
app.use(express.json());

// Serve static files
const __dirname = dirname(fileURLToPath(import.meta.url));
app.use(express.static(join(__dirname, 'public')));

// API endpoint
app.post('/api/message', async (req, res) => {
  try {
    const { message, userId = 'web-user', chatId = 'web-chat' } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'message is required' });
    }
    const result = await handle({ message, userId, chatId });
    res.json(result);
  } catch (error) {
    console.error('[API] Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Start web server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🌐 Web UI running at http://localhost:${PORT}`);
});

// Initialize Telegram bot if token provided
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

if (TELEGRAM_BOT_TOKEN) {
  initTelegram(TELEGRAM_BOT_TOKEN, async ({ chatId, userId, text }) => {
    try {
      console.log(`[Telegram] Processing: "${text}"`);

      // Handle commands
      if (text === '/start' || text === '/help') {
        await send(chatId, `
🤖 <b>EKDClaw AI Orchestrator</b>

Available commands:
/start - Show this help
/help - Show this help
/trending - Get trending GitHub repos
/agents - List available agents

Or just chat naturally and I'll route to the right agent!
        `.trim());
        return;
      }

      if (text === '/agents') {
        await send(chatId, `
📋 <b>Available Agents:</b>

• trendAgent - GitHub trending repos, business ideas
• assistantAgent - General questions, help, conversation
• agentBuilderAgent - Create new agents dynamically
        `.trim());
        return;
      }

      // Handle preference commands
      if (text.startsWith('/setpref ')) {
        const parts = text.slice(9).split(' ');
        if (parts.length >= 2) {
          const key = parts[0];
          const value = parts.slice(1).join(' ');
          setPref(String(userId), key, value);
          await send(chatId, `✅ Set <code>${key}</code> = <code>${value}</code>`);
        } else {
          await send(chatId, 'Usage: /setpref key value');
        }
        return;
      }

      if (text === '/getprefs') {
        const prefs = getAllPrefs(String(userId));
        if (Object.keys(prefs).length === 0) {
          await send(chatId, 'No preferences set. Use /setpref key value');
        } else {
          const prefList = Object.entries(prefs)
            .map(([k, v]) => `• <code>${k}</code>: <code>${v}</code>`)
            .join('\n');
          await send(chatId, `📋 Your preferences:\n${prefList}`);
        }
        return;
      }

      // Process message through orchestrator
      const result = await handle({
        message: text,
        userId: String(userId),
        chatId: String(chatId)
      });

      // Send response back to Telegram
      await send(chatId, result.response);
    } catch (error) {
      console.error('[Telegram] Error processing message:', error);
      await send(chatId, `❌ Error: ${error.message}`);
    }
  });

  console.log('[Telegram] Bot is polling for messages...');
} else {
  console.warn('⚠️  TELEGRAM_BOT_TOKEN not set - Telegram bot disabled');
  console.log('   Set TELEGRAM_BOT_TOKEN in .env to enable Telegram integration');

  // Run test harness without Telegram
  async function test() {
    console.log('\n🧪 Testing orchestrator (no Telegram)...\n');

    const result = await handle({
      message: 'what are trending repos on github?',
      userId: 'test-user',
      chatId: 'test-chat'
    });

    console.log('\n📤 Result:', JSON.stringify(result, null, 2));
  }

  test().catch(console.error);
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down...');
  closeTelegram();
  closeMemory();
  stopScheduler();
  process.exit(0);
});

export { closeTelegram, closeMemory, stopScheduler };
