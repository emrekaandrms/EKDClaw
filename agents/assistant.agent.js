// agents/assistant.agent.js
// General-purpose conversational agent with memory access

import llm from '../tools/llm.tool.js';
import { getPref, getAllPrefs, getLogs, getAgentOutputs, saveAgentOutput } from '../memory/db.js';

const AGENT_NAME = 'assistantAgent';

const SYSTEM_PROMPT = `You are a helpful AI assistant in the EKDClaw AI Orchestrator system.

You have access to:
- Memory: user preferences and past interactions
- Agent outputs: results from other agents (like trend analysis)
- Tools: you can use the LLM to answer questions

Guidelines:
- Be concise and helpful
- Reference user preferences when relevant
- Summarize agent outputs when asked
- Be conversational but informative
- If you don't know something, say so
`;

const CONTEXT_PROMPT = `
Current user context:
{context}

Recent agent outputs:
{recentOutputs}

User preferences:
{preferences}
`;

/**
 * Build context string from memory
 */
function buildContext(userId) {
  if (!userId) return 'No user context available.';

  const prefs = getAllPrefs(userId);
  const logs = getLogs(10, 'orchestrator');
  const outputs = getAgentOutputs(null, 5);

  let context = `User ID: ${userId}\n`;

  if (Object.keys(prefs).length > 0) {
    context += `Preferences: ${JSON.stringify(prefs)}\n`;
  } else {
    context += 'Preferences: none set\n';
  }

  let recentOutputs = 'No recent agent outputs.\n';
  if (outputs.length > 0) {
    recentOutputs = outputs.map(o =>
      `[${o.timestamp}] ${o.agent}: ${o.output.substring(0, 100)}...`
    ).join('\n');
  }

  let recentLogs = 'No recent logs.\n';
  if (logs.length > 0) {
    recentLogs = logs.slice(0, 5).map(l =>
      `[${l.level}] ${l.message}`
    ).join('\n');
  }

  return CONTEXT_PROMPT
    .replace('{context}', context)
    .replace('{recentOutputs}', recentOutputs)
    .replace('{preferences}', JSON.stringify(prefs, null, 2));
}

/**
 * Main agent run function
 */
export async function run(context = {}) {
  const { message, userId, chatId } = context;

  console.log(`[${AGENT_NAME}] Processing: "${message}"`);

  try {
    // Build context from memory
    const memoryContext = buildContext(userId);

    // Combine system prompt with context
    const fullPrompt = `${SYSTEM_PROMPT}\n\n${memoryContext}\n\nUser: ${message}`;

    // Call LLM
    const result = await llm.call({
      prompt: fullPrompt,
      systemPrompt: SYSTEM_PROMPT
    });

    const response = result.text;

    // Save to memory
    saveAgentOutput(AGENT_NAME, JSON.stringify({
      message: message.substring(0, 100),
      response: response.substring(0, 100),
      timestamp: new Date().toISOString()
    }));

    return response;

  } catch (error) {
    console.error(`[${AGENT_NAME}] Error:`, error.message);
    return `❌ I encountered an error: ${error.message}`;
  }
}

// Agent definition
const agent = {
  name: AGENT_NAME,
  description: 'General-purpose conversational assistant with memory access',
  trigger: 'manual',
  schedule: null,
  tools: ['llm.tool'],
  run
};

export default agent;