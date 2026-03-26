import { jest } from '@jest/globals';

// Mock llm.tool.js before importing intentResolver
const resolveIntentMock = jest.fn();

jest.unstable_mockModule('../../tools/llm.tool.js', () => ({
  default: {
    resolveIntent: resolveIntentMock
  }
}));

const { resolveIntent } = await import('../../core/intentResolver.js');

describe('intentResolver', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('fallbacks to trend intent when llm throws', async () => {
    resolveIntentMock.mockRejectedValue(new Error('network blocked'));

    const result = await resolveIntent('github trending repos and stars');

    expect(result.intent).toBe('trend');
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.reasoning).toBeDefined();
  });

  test('fallbacks to assistant intent when llm returns unknown', async () => {
    resolveIntentMock.mockResolvedValue({
      intent: 'unknown',
      confidence: 0,
      reasoning: ''
    });

    const result = await resolveIntent('yarın sınav var motivasyon ver');

    expect(result.intent).toBe('assistant');
    expect(result.confidence).toBeGreaterThan(0);
  });

  test('uses llm intent when it returns a known intent', async () => {
    resolveIntentMock.mockResolvedValue({
      intent: 'builder',
      confidence: 0.85,
      reasoning: 'matches builder prompt'
    });

    const result = await resolveIntent('create a new agent for weather');

    expect(result.intent).toBe('builder');
    expect(result.confidence).toBe(0.85);
  });
});

