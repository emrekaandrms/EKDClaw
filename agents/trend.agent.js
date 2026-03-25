// agents/trend.agent.js
// Agent that fetches and analyzes GitHub trending repos

import { getTrending } from '../tools/github.tool.js';
import llm from '../tools/llm.tool.js';
import { saveAgentOutput } from '../memory/db.js';

const AGENT_NAME = 'trendAgent';

/**
 * Format trending repos as readable text
 */
function formatRepos(repos) {
  if (!repos || repos.length === 0) {
    return 'No trending repositories found.';
  }

  return repos.map((repo, i) => `
📌 #${i + 1} ${repo.name}
👤 ${repo.author}
⭐ ${repo.stars.toLocaleString()} stars
💬 ${repo.description || 'No description'}
🔗 ${repo.url}
${repo.language ? `🛠️ ${repo.language}` : ''}
  `.trim()).join('\n\n');
}

/**
 * Generate insights from trending repos using LLM
 */
async function generateInsights(repos) {
  const prompt = `Analyze these trending GitHub repositories and provide:
1. Key trends or patterns you notice
2. Potential business opportunities or use cases
3. Interesting observations about what's popular

Repositories:
${formatRepos(repos)}

Provide a concise analysis (3-5 bullet points).`;

  const result = await llm.call({
    prompt,
    systemPrompt: 'You are a tech trend analyst. Provide concise, actionable insights.'
  });

  return result.text;
}

/**
 * Main agent run function
 */
export async function run(context = {}) {
  const { message, language } = context;

  console.log(`[${AGENT_NAME}] Fetching trending repos...`);

  try {
    // Determine language filter from message
    let langFilter = null;
    if (language) {
      langFilter = language;
    } else if (message && /python/i.test(message)) {
      langFilter = 'Python';
    } else if (message && /javascript|js/i.test(message)) {
      langFilter = 'JavaScript';
    } else if (message && /rust/i.test(message)) {
      langFilter = 'Rust';
    } else if (message && /go/i.test(message)) {
      langFilter = 'Go';
    }

    // Fetch trending repos
    const repos = await getTrending(langFilter, 10);

    // Format for display
    let response = `🔥 <b>Trending Repos${langFilter ? ` (${langFilter})` : ''}</b>\n\n`;
    response += formatRepos(repos);

    // Add insights
    try {
      const insights = await generateInsights(repos);
      response += `\n\n💡 <b>Insights:</b>\n${insights}`;
    } catch (err) {
      console.warn(`[${AGENT_NAME}] Could not generate insights:`, err.message);
    }

    // Save to memory
    saveAgentOutput(AGENT_NAME, JSON.stringify({ repos: repos.length, timestamp: new Date().toISOString() }));

    return response;

  } catch (error) {
    console.error(`[${AGENT_NAME}] Error:`, error.message);
    return `❌ Failed to fetch trending repos: ${error.message}`;
  }
}

// Agent definition
const agent = {
  name: AGENT_NAME,
  description: 'Fetches and analyzes GitHub trending repositories',
  trigger: 'manual', // Can be 'cron' for scheduled runs
  schedule: null,
  tools: ['github.tool', 'llm.tool'],
  run
};

export default agent;