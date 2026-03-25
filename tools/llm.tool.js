// tools/llm.tool.js
// MiniMax API wrapper - handles all LLM calls

const MINIMAX_API_URL = 'https://api.minimax.chat/v1/text/chatcompletion_v2';

class LlmTool {
  constructor() {
    this.apiKey = process.env.MINIMAX_API_KEY;
  }

  /**
   * Call MiniMax API
   * @param {Object} params
   * @param {string} params.prompt - User prompt
   * @param {string} [params.systemPrompt] - System prompt
   * @param {boolean} [params.jsonMode] - Return parsed JSON
   * @returns {Promise<{text: string}|Object>}
   */
  async call({ prompt, systemPrompt = '', jsonMode = false }) {
    if (!this.apiKey) {
      throw new Error('MINIMAX_API_KEY not set in environment');
    }

    const messages = [];
    if (systemPrompt) {
      messages.push({ role: 'system', name: 'system', content: systemPrompt });
    }
    messages.push({ role: 'user', name: 'user', content: prompt });

    const response = await fetch(MINIMAX_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: 'MiniMax-Text-01',
        messages,
        response_format: jsonMode ? { type: 'json_object' } : { type: 'text' }
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`MiniMax API error: ${response.status} - ${error}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || '';

    if (jsonMode) {
      try {
        return JSON.parse(text);
      } catch {
        throw new Error(`Failed to parse JSON response: ${text}`);
      }
    }

    return { text };
  }

  /**
   * Quick intent check - wraps llm.call with intent resolver prompt
   * @param {string} userMessage
   * @param {string} systemPrompt
   * @returns {Promise<Object>}
   */
  async resolveIntent(userMessage, systemPrompt) {
    return this.call({
      prompt: userMessage,
      systemPrompt,
      jsonMode: true
    });
  }
}

// Singleton export
const llmTool = new LlmTool();
export default llmTool;
