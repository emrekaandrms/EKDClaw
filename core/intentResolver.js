// core/intentResolver.js
// Resolves user message intent via LLM

import llm from '../tools/llm.tool.js';
import { INTRO_RESOLVER_PROMPT } from '../config/prompts.js';

function heuristicResolveIntent(message) {
  const text = String(message || '').toLowerCase();

  // Trend: GitHub repo / trending language
  if (/(trend|trending|github|repo|repos|repository|star|stars)/i.test(text)) {
    return {
      intent: 'trend',
      confidence: 0.6,
      reasoning: 'Keyword match for trend/repo request (LLM unavailable fallback)'
    };
  }

  // Builder: agent creation/build requests
  if (/(create|build|new|generate|make)\s+(a\s+)?(new\s+)?agent|agent\s+(builder|creation|builder)\b|create.*agent|modify.*agent|build.*agent|new.*agent|generate.*agent/i.test(text)) {
    return {
      intent: 'builder',
      confidence: 0.7,
      reasoning: 'Keyword match for agent creation/build request (LLM unavailable fallback)'
    };
  }

  // Default: general assistance
  return {
    intent: 'assistant',
    confidence: 0.4,
    reasoning: 'Defaulting to assistant intent (LLM unavailable fallback)'
  };
}

/**
 * Resolve intent from user message using LLM
 * @param {string} message - User's raw message
 * @returns {Promise<{intent: string, confidence: number, reasoning: string}>}
 */
export async function resolveIntent(message) {
  const heuristic = heuristicResolveIntent(message);

  try {
    const result = await llm.resolveIntent(message, INTRO_RESOLVER_PROMPT);

    const intent = result.intent || 'unknown';
    const confidence = result.confidence || 0;
    const reasoning = result.reasoning || '';

    // If LLM can't classify properly, fall back to heuristics
    if (!intent || intent === 'unknown') {
      return heuristic;
    }

    return { intent, confidence, reasoning };
  } catch (error) {
    console.error('Intent resolution failed:', error.message);
    return heuristic;
  }
}

export default { resolveIntent };
