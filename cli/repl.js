// cli/repl.js
// Terminal REPL for AI Orchestrator

import * as readline from 'readline';
import { handle } from '../core/orchestrator.js';
import { showMainMenu, parseInput, getAgents } from './menu.js';
import { success, error, info, color, prompt } from './colors.js';

let selectedAgent = null;
let messageHistory = [];
let historyIndex = -1;

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: prompt('EKDClaw> ')
});

function addToHistory(msg) {
  messageHistory.push(msg);
  historyIndex = messageHistory.length;
}

function getHistoryItem(direction) {
  if (messageHistory.length === 0) return '';
  if (direction === 'up') {
    historyIndex = Math.max(0, historyIndex - 1);
  } else {
    historyIndex = Math.min(messageHistory.length, historyIndex + 1);
  }
  if (historyIndex === messageHistory.length) return '';
  return messageHistory[historyIndex];
}

function clearAndShowMenu() {
  process.stdout.write('\x1b[2J\x1b[H');
  showMainMenu();
}

async function handleCommand(cmd) {
  switch (cmd) {
    case 'help':
      console.log(color('\nCommands:', 'bold'));
      console.log('  /help     - Show this help');
      console.log('  /quit     - Exit REPL');
      console.log('  /agents   - List agents');
      console.log('  /clear    - Clear screen');
      console.log('  /history  - Show message history');
      console.log('  1-3       - Select agent');
      console.log('  0         - Direct mode (orchestrator decides)\n');
      return false;
    case 'quit':
      console.log(success('Goodbye!'));
      return true;
    case 'agents':
      console.log(color('\nAvailable agents:', 'bold'));
      getAgents().forEach((agent, i) => {
        const marker = selectedAgent === agent.id ? color(' ← ', 'green') : '   ';
        console.log(`${marker}${i + 1}. ${agent.name} - ${agent.desc}`);
      });
      console.log();
      if (selectedAgent) {
        console.log(info(`Current agent: ${selectedAgent}`));
      }
      return false;
    case 'clear':
      clearAndShowMenu();
      return false;
    case 'history':
      console.log(color('\nMessage history:', 'bold'));
      messageHistory.forEach((msg, i) => {
        console.log(`  ${i + 1}. ${msg.substring(0, 50)}${msg.length > 50 ? '...' : ''}`);
      });
      console.log();
      return false;
    default:
      console.log(error(`Unknown command: /${cmd}`));
      console.log(color('Type /help for available commands', 'dim'));
      return false;
  }
}

async function processInput(input) {
  const trimmed = input.trim();
  if (!trimmed) return;

  if (trimmed.startsWith('/')) {
    const shouldQuit = await handleCommand(trimmed.slice(1).toLowerCase());
    if (shouldQuit) {
      rl.close();
      return;
    }
    return;
  }

  addToHistory(trimmed);

  const num = parseInt(trimmed, 10);
  if (!isNaN(num) && num >= 0 && num <= 3) {
    const agents = getAgents();
    if (num === 0) {
      selectedAgent = null;
      console.log(info('Direct mode - orchestrator will route messages'));
    } else {
      selectedAgent = agents[num - 1].id;
      console.log(success(`Selected: ${agents[num - 1].name}`));
    }
    return;
  }

  console.log(color('\n⏳ Processing...', 'dim'));

  try {
    const context = { userId: 'cli-user', chatId: 'cli-chat' };
    if (selectedAgent) {
      context.forceAgent = selectedAgent;
    }
    const result = await handle({ message: trimmed, ...context });
    console.log(color('\n─────────────────────────────────────────', 'cyan'));
    console.log(color('Response:', 'bold'));
    console.log(result.response);
    console.log(color('─────────────────────────────────────────', 'cyan'));
    console.log(color(`[${result.agent || 'orchestrator'}] Intent: ${result.intent}`, 'dim'));
    console.log();
  } catch (err) {
    console.log(error(`Error: ${err.message}`));
  }
}

readline.emitKeypressEvents(process.stdin);
if (process.stdin.isTTY) {
  process.stdin.setRawMode(true);
}

process.stdin.on('keypress', (str, key) => {
  if (key.ctrl && key.name === 'c') {
    console.log('\n' + success('Goodbye!'));
    rl.close();
    process.exit(0);
  }
  if (key.name === 'up') {
    const item = getHistoryItem('up');
    if (item) { rl.line = item; rl.cursor = item.length; }
  }
  if (key.name === 'down') {
    const item = getHistoryItem('down');
    rl.line = item; rl.cursor = item.length;
  }
});

function startREPL() {
  console.log(color(`
╔═══════════════════════════════════════════╗
║   EKDClaw AI Orchestrator - Terminal     ║
║   Type /help for commands                ║
╚═══════════════════════════════════════════╝
`, 'cyan'));
  showMainMenu();
  rl.on('line', async (input) => {
    await processInput(input);
    rl.prompt();
  });
  rl.on('close', () => { process.exit(0); });
  rl.prompt();
}

startREPL();
export { startREPL };
