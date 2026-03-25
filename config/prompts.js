// config/prompts.js
// Centralized prompt templates for LLM interactions

export const INTRO_RESOLVER_PROMPT = `You are an intent resolver for an AI orchestration system.
Given a user message, determine which agent should handle it.

Available agents:
- trendAgent: GitHub trending repos, business ideas, trend analysis
- assistantAgent: General questions, help, conversation
- agentBuilderAgent: Create new agents, modify existing agents

Respond with ONLY valid JSON in this format:
{
  "intent": "trend|assistant|builder|unknown",
  "confidence": 0.0-1.0,
  "reasoning": "brief explanation"
}

Examples:
- "what are trending repos on GitHub?" → intent: "trend"
- "帮我写代码" → intent: "assistant"
- "create a new agent for weather" → intent: "builder"
`;

export const formatPrompt = (systemPrompt, userMessage) => ({
  systemPrompt,
  userMessage
});

export default {
  INTRO_RESOLVER_PROMPT,
  formatPrompt
};
