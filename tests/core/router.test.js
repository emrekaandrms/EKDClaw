// tests/core/router.test.js
import { route, KNOWN_AGENTS } from '../../core/router.js';

describe('router', () => {
  describe('route()', () => {
    test('should route trend intent to trendAgent', () => {
      const result = route({
        intent: 'trend',
        originalMessage: 'show me trending repos',
        context: {}
      });
      expect(result.agent).toBe('trendAgent');
      expect(result.params.message).toBe('show me trending repos');
    });

    test('should route assistant intent to assistantAgent', () => {
      const result = route({
        intent: 'assistant',
        originalMessage: 'hello',
        context: {}
      });
      expect(result.agent).toBe('assistantAgent');
    });

    test('should route builder intent to agentBuilderAgent', () => {
      const result = route({
        intent: 'builder',
        originalMessage: 'create an agent',
        context: {}
      });
      expect(result.agent).toBe('agentBuilderAgent');
    });

    test('should return null agent for unknown intent', () => {
      const result = route({
        intent: 'unknown',
        originalMessage: 'gibberish',
        context: {}
      });
      expect(result.agent).toBeNull();
      expect(result.response).toBeDefined();
    });

    test('should pass context in params', () => {
      const result = route({
        intent: 'trend',
        originalMessage: 'test',
        context: { userId: '123', chatId: '456' }
      });
      expect(result.params.userId).toBe('123');
      expect(result.params.chatId).toBe('456');
    });
  });

  describe('KNOWN_AGENTS', () => {
    test('should include all expected agents', () => {
      expect(KNOWN_AGENTS).toContain('trendAgent');
      expect(KNOWN_AGENTS).toContain('assistantAgent');
      expect(KNOWN_AGENTS).toContain('agentBuilderAgent');
      expect(KNOWN_AGENTS).toHaveLength(3);
    });
  });
});
