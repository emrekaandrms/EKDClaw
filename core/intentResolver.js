// core/intentResolver.js
// Resolves user message intent via LLM

import llm from '../tools/llm.tool.js';
import { INTRO_RESOLVER_PROMPT } from '../config/prompts.js';

/**
 * Resolve intent from user message using LLM
 * @param {string} message - User's raw message
 * @returns {Promise<{intent: string, confidence: number, reasoning: string}>}
 */
export async function resolveIntent(message) {
  try {
    const result = await llm.resolveIntent(message, INTRO_RESOLVER_PROMPT);

    return {
      intent: result.intent || 'unknown',
      confidence: result.confidence || 0,
      reasoning: result.reasoning || ''
    };
  } catch (error) {
    console.error('Intent resolution failed:', error.message);
    return {
      intent: 'unknown',
      confidence: 0,
      reasoning: `Error: ${error.message}`
    };
  }
}

export default { resolveIntent };
