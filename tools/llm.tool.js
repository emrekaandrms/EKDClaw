// tools/llm.tool.js
// MiniMax API wrapper - handles all LLM calls

// MiniMax Chat API endpoint (per MiniMax docs)
// https://platform.minimax.io/docs/api-reference/text-chat
const MINIMAX_API_URL = 'https://api.minimax.io/v1/text/chatcompletion_v2';
const MINIMAX_MODEL = 'MiniMax-M2.7';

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
      // Doc suggests system messages support richer role setup.
      messages.push({ role: 'system', name: 'MiniMax AI', content: systemPrompt });
    }
    messages.push({ role: 'user', name: 'User', content: prompt });

    const response = await fetch(MINIMAX_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: MINIMAX_MODEL,
        messages,
        // JSON handling is driven by the prompt.
        // (MiniMax docs for chatcompletion_v2 do not show response_format.)
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`MiniMax API error: ${response.status} - ${error}`);
    }

    const data = await response.json();

    // Check for API-level errors
    if (data.error) {
      throw new Error(`MiniMax API error: ${data.error.message || JSON.stringify(data.error)}`);
    }

    // MiniMax sometimes returns HTTP 200 but includes error info in base_resp
    const baseStatusCode = data.base_resp?.status_code;
    const baseStatusMsg = data.base_resp?.status_msg;
    if (typeof baseStatusCode !== 'undefined' && baseStatusCode !== 0) {
      throw new Error(`MiniMax API error: ${baseStatusCode} - ${baseStatusMsg || 'unknown error'}`);
    }

    // MiniMax API response format: choices[0].text (not message.content)
    // Also try OpenAI format for compatibility
    const text = data.choices?.[0]?.message?.content
      || data.choices?.[0]?.text
      || data.choices?.[0]?.content
      || '';

    if (!text) {
      console.error('[LLM] Empty response from API, raw data:', JSON.stringify(data).substring(0, 500));
    }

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
