// cli/menu.js
// Interactive menu system for terminal REPL

import { color, colors } from './colors.js';

const AGENTS = [
  { id: 'trendAgent', name: 'Trend Agent', desc: 'GitHub trending repos' },
  { id: 'assistantAgent', name: 'Assistant Agent', desc: 'General conversation' },
  { id: 'agentBuilderAgent', name: 'Agent Builder', desc: 'Create new agents' }
];

/**
 * Show main menu
 */
export function showMainMenu() {
  console.log('\n');
  console.log(color('═══════════════════════════════════════', 'cyan'));
  console.log(color('     EKDClaw AI Orchestrator - REPL', 'bold'));
  console.log(color('═══════════════════════════════════════', 'cyan'));
  console.log('\nAvailable agents:');
  console.log('\n');

  AGENTS.forEach((agent, i) => {
    const num = color(`[${i + 1}]`, 'yellow');
    const name = color(agent.name, 'green');
    const desc = color(`(${agent.desc})`, 'dim');
    console.log(`  ${num} ${name} ${desc}`);
  });

  console.log('\n  [0] Direct mode (no agent selected)');
  console.log(color('\n  Type a message to chat, or select an agent number.', 'dim'));
  console.log(color('  Commands: /help, /quit, /agents, /clear', 'dim'));
  console.log('\n' + color('─────────────────────────────────────────', 'cyan'));
  process.stdout.write('Select: ');
}

/**
 * Parse agent selection
 */
export function parseInput(input) {
  const trimmed = input.trim();

  if (trimmed.startsWith('/')) {
    const cmd = trimmed.slice(1).toLowerCase();
    return { type: 'command', value: cmd };
  }

  const num = parseInt(trimmed, 10);
  if (!isNaN(num)) {
    if (num === 0) {
      return { type: 'agent', value: null, label: 'Direct mode' };
    }
    if (num >= 1 && num <= AGENTS.length) {
      return { type: 'agent', value: AGENTS[num - 1].id, label: AGENTS[num - 1].name };
    }
  }

  return { type: 'message', value: trimmed };
}

/**
 * Get all available agents
 */
export function getAgents() {
  return [...AGENTS];
}

export default { showMainMenu, parseInput, getAgents };