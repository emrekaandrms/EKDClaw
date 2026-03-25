// core/orchestrator.js
// Central execution manager - orchestrates the full message flow

import { resolveIntent } from './intentResolver.js';
import { route } from './router.js';
import { log } from '../memory/db.js';

// Agent cache
let agentCache = null;

/**
 * Load all agents from /agents directory
 */
async function loadAgents() {
  if (agentCache) return agentCache;

  agentCache = [];
  try {
    const { readdirSync } = await import('fs');
    const { join, dirname } = await import('path');
    const { fileURLToPath } = await import('url');

    const __dirname = dirname(fileURLToPath(import.meta.url));
    const agentsDir = join(__dirname, '../agents');

    const files = readdirSync(agentsDir).filter(f => f.endsWith('.agent.js'));

    for (const file of files) {
      const { default: agent } = await import(`../agents/${file}`);
      agentCache.push(agent);
    }

    console.log(`[Orchestrator] Loaded ${agentCache.length} agents`);
  } catch (error) {
    console.warn('[Orchestrator] Could not load agents:', error.message);
  }

  return agentCache;
}

/**
 * Get agent by name
 */
async function getAgent(name) {
  const agents = await loadAgents();
  return agents.find(a => a.name === name);
}

/**
 * Main orchestrator handler - processes a message through the full chain:
 * 1. Resolve intent via LLM
 * 2. Route to appropriate agent
 * 3. Execute agent and return result
 *
 * @param {Object} params
 * @param {string} params.message - User's message
 * @param {string} [params.userId] - Telegram user ID
 * @param {string} [params.chatId] - Telegram chat ID
 * @returns {Promise<{response: string, intent: string, agent: string}>}
 */
export async function handle({ message, userId = null, chatId = null }) {
  console.log(`[Orchestrator] Processing: "${message}"`);

  // Step 1: Resolve intent
  let intent = 'unknown';
  let confidence = 0;
  let reasoning = '';

  try {
    const resolved = await resolveIntent(message);
    intent = resolved.intent;
    confidence = resolved.confidence;
    reasoning = resolved.reasoning;
    console.log(`[Orchestrator] Intent resolved: ${intent} (${(confidence * 100).toFixed(0)}%) - ${reasoning}`);
  } catch (error) {
    console.error('[Orchestrator] Intent resolution failed:', error.message);
    log('error', `Intent resolution failed: ${error.message}`, 'orchestrator');
  }

  // Log to memory
  log('info', `Processing message: "${message}"`, 'orchestrator');

  // Step 2: Route to agent
  const { agent: agentName, response: fallbackResponse } = route({
    intent,
    originalMessage: message,
    context: { userId, chatId }
  });
  console.log(`[Orchestrator] Routed to: ${agentName}`);

  // Log routing decision
  log('info', `Routed to ${agentName} (intent: ${intent})`, 'orchestrator');

  // Step 3: Execute agent if found
  if (!agentName) {
    return {
      response: fallbackResponse,
      intent,
      agent: null
    };
  }

  try {
    const agent = await getAgent(agentName);
    if (!agent) {
      return {
        response: `Agent ${agentName} not found.`,
        intent,
        agent: agentName
      };
    }

    // Execute agent with context
    console.log(`[Orchestrator] Executing ${agentName}...`);
    log('info', `Executing ${agentName}`, 'orchestrator');

    const context = {
      message,
      userId,
      chatId,
      intent,
      timestamp: new Date().toISOString()
    };

    const response = await agent.run(context);

    return {
      response,
      intent,
      agent: agentName
    };

  } catch (error) {
    console.error(`[Orchestrator] Agent execution failed:`, error);
    log('error', `Agent ${agentName} failed: ${error.message}`, 'orchestrator');

    return {
      response: `❌ Agent execution failed: ${error.message}`,
      intent,
      agent: agentName
    };
  }
}

export default { handle };