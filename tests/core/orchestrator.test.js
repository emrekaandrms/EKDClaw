// tests/core/orchestrator.test.js
import { jest } from '@jest/globals';

jest.unstable_mockModule('../../core/intentResolver.js', () => ({
  resolveIntent: jest.fn()
}));

jest.unstable_mockModule('../../core/router.js', () => ({
  route: jest.fn()
}));

jest.unstable_mockModule('../../memory/db.js', () => ({
  log: jest.fn()
}));

const { resolveIntent } = await import('../../core/intentResolver.js');
const { route } = await import('../../core/router.js');
const { handle } = await import('../../core/orchestrator.js');

describe('orchestrator', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('handle()', () => {
    test('should resolve intent and route to agent', async () => {
      resolveIntent.mockResolvedValue({
        intent: 'trend',
        confidence: 0.9,
        reasoning: 'looks like trending request'
      });

      route.mockReturnValue({
        agent: 'trendAgent',
        params: { message: 'test' },
        response: null
      });

      const result = await handle({
        message: 'test message',
        userId: 'user1',
        chatId: 'chat1'
      });

      expect(resolveIntent).toHaveBeenCalledWith('test message');
      expect(result.agent).toBe('trendAgent');
    });

    test('should return unknown response when intent is unknown', async () => {
      resolveIntent.mockResolvedValue({
        intent: 'unknown',
        confidence: 0.1,
        reasoning: 'cannot determine'
      });

      route.mockReturnValue({
        agent: null,
        params: {},
        response: "I'm not sure how to help"
      });

      const result = await handle({ message: 'gibberish' });

      expect(result.agent).toBeNull();
      expect(result.response).toBe("I'm not sure how to help");
    });

    test('should handle errors gracefully', async () => {
      resolveIntent.mockRejectedValue(new Error('LLM failed'));

      const result = await handle({ message: 'test' });

      expect(result.agent).toBeNull();
      expect(result.intent).toBe('unknown');
    });
  });
});