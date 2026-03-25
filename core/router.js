// core/router.js
// Routes resolved intents to appropriate agents

/**
 * Known agents and their names
 */
export const KNOWN_AGENTS = ['trendAgent', 'assistantAgent', 'agentBuilderAgent'];

/**
 * Default response when intent is unknown
 */
const UNKNOWN_RESPONSE = {
  agent: null,
  response: "I'm not sure how to help with that. Try asking about trends, using me as an assistant, or creating a new agent."
};

/**
 * Route an intent to the appropriate agent
 * @param {Object} params
 * @param {string} params.intent - Resolved intent name
 * @param {string} params.originalMessage - The user's original message
 * @param {Object} [params.context] - Additional context (userId, chatId, etc)
 * @returns {Object} - { agent, params }
 */
export function route({ intent, originalMessage, context = {} }) {
  switch (intent) {
    case 'trend':
      return {
        agent: 'trendAgent',
        params: { message: originalMessage, ...context }
      };
    case 'assistant':
      return {
        agent: 'assistantAgent',
        params: { message: originalMessage, ...context }
      };
    case 'builder':
      return {
        agent: 'agentBuilderAgent',
        params: { message: originalMessage, ...context }
      };
    default:
      return UNKNOWN_RESPONSE;
  }
}

export default { route, KNOWN_AGENTS };