// tests/tools/llm.tool.test.js
import { jest } from '@jest/globals';

global.fetch = jest.fn();

describe('llm.tool', () => {
  let llmTool;

  beforeEach(async () => {
    jest.resetModules();
    delete process.env.MINIMAX_API_KEY;
    process.env.MINIMAX_API_KEY = 'test-api-key';
    global.fetch.mockReset();
    ({ default: llmTool } = await import('../../tools/llm.tool.js'));
  });

  afterEach(() => {
    delete process.env.MINIMAX_API_KEY;
  });

  describe('call()', () => {
    test('should make a successful API call', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: 'test response' } }]
        })
      });

      const result = await llmTool.call({ prompt: 'hello' });

      expect(result.text).toBe('test response');
      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.minimax.io/v1/text/chatcompletion_v2',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-api-key'
          })
        })
      );
    });

    test('should throw error when API key is missing', async () => {
      // Directly manipulate apiKey since module caching can persist despite resetModules
      const originalApiKey = llmTool.apiKey;
      llmTool.apiKey = undefined;

      await expect(llmTool.call({ prompt: 'test' }))
        .rejects.toThrow('MINIMAX_API_KEY not set in environment');

      llmTool.apiKey = originalApiKey;
    });

    test('should throw error on API failure', async () => {
      global.fetch.mockResolvedValue({
        ok: false,
        status: 400,
        text: () => Promise.resolve('Invalid API key')
      });

      await expect(llmTool.call({ prompt: 'test' }))
        .rejects.toThrow('MiniMax API error: 400');
    });

    test('should throw when MiniMax base_resp indicates error', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          base_resp: {
            status_code: 2049,
            status_msg: 'invalid api key'
          }
        })
      });

      await expect(llmTool.call({ prompt: 'test' }))
        .rejects.toThrow('invalid api key');
    });

    test('should parse JSON when jsonMode is true', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: '{"intent":"trend","confidence":0.9}' } }]
        })
      });

      const result = await llmTool.call({ prompt: 'test', jsonMode: true });

      expect(result.intent).toBe('trend');
      expect(result.confidence).toBe(0.9);
    });

    test('should include system prompt when provided', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: 'response' } }]
        })
      });

      await llmTool.call({
        prompt: 'user message',
        systemPrompt: 'system message'
      });

      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          body: expect.stringContaining('"content":"system message"')
        })
      );
    });
  });

  describe('resolveIntent()', () => {
    test('should call with jsonMode true', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: '{"intent":"trend"}' } }]
        })
      });

      await llmTool.resolveIntent('test message', 'system prompt');

      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          body: expect.stringContaining('"model":"M2-her"')
        })
      );
    });
  });
});