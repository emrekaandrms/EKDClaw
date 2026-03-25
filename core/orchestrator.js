// core/orchestrator.js
// Central execution manager - orchestrates the full message flow

import { resolveIntent } from './intentResolver.js';
import { route } from './router.js';
import { log } from '../memory/db.js';

/**
 * Main orchestrator handler - processes a message through the full chain:
 * 1. Resolve intent via LLM
 * 2. Route to appropriate agent
 * 3. Return routing info (agents execute separately in later phases)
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
  const { intent, confidence, reasoning } = await resolveIntent(message);
  console.log(`[Orchestrator] Intent resolved: ${intent} (${(confidence * 100).toFixed(0)}%) - ${reasoning}`);

  // Log to memory
  log('info', `Processing message: "${message}"`, 'orchestrator');

  // Step 2: Route to agent
  const { agent, response: fallbackResponse } = route({
    intent,
    originalMessage: message,
    context: { userId, chatId }
  });
  console.log(`[Orchestrator] Routed to: ${agent}`);

  // Log routing decision
  log('info', `Routed to ${agent} (intent: ${intent})`, 'orchestrator');

  // Step 3: Return routing info (agent execution comes in later phases)
  if (!agent) {
    return {
      response: fallbackResponse,
      intent,
      agent: null
    };
  }

  return {
    response: `[Routing complete] Would dispatch to ${agent} with: "${message}"`,
    intent,
    agent
  };
}

export default { handle };
