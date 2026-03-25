// index.js
// Entry point - starts the system

import 'dotenv/config';
import { handle } from './core/orchestrator.js';

console.log('🤖 EKDClaw AI Orchestrator starting...');

// Validate required env vars
const required = ['MINIMAX_API_KEY'];
const missing = required.filter(key => !process.env[key]);

if (missing.length > 0) {
  console.warn(`⚠️  Missing env vars: ${missing.join(', ')}`);
  console.warn('   Create .env file from .env.example');
}

// Test the orchestrator chain
async function test() {
  console.log('\n🧪 Testing orchestrator with sample message...\n');

  const result = await handle({
    message: 'what are trending repos on github?',
    userId: 'test-user',
    chatId: 'test-chat'
  });

  console.log('\n📤 Result:', JSON.stringify(result, null, 2));
}

test().catch(console.error);

export { handle };
