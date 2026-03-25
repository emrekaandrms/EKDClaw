// tests/agents/trend.agent.test.js
import { jest } from '@jest/globals';

jest.unstable_mockModule('../../tools/github.tool.js', () => ({
  getTrending: jest.fn()
}));

jest.unstable_mockModule('../../tools/llm.tool.js', () => ({
  default: { call: jest.fn() }
}));

jest.unstable_mockModule('../../memory/db.js', () => ({
  saveAgentOutput: jest.fn()
}));

const { getTrending } = await import('../../tools/github.tool.js');
const { default: llm } = await import('../../tools/llm.tool.js');
const { saveAgentOutput } = await import('../../memory/db.js');
const { run, default: agent } = await import('../../agents/trend.agent.js');

describe('trend.agent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should have correct agent definition', () => {
    expect(agent.name).toBe('trendAgent');
    expect(agent.trigger).toBe('manual');
    expect(agent.tools).toContain('github.tool');
  });

  test('should fetch and format trending repos', async () => {
    getTrending.mockResolvedValue([
      {
        name: 'test-repo',
        author: 'user',
        stars: 1000,
        description: 'A great repo',
        url: 'https://github.com/user/test-repo',
        language: 'JavaScript'
      }
    ]);

    llm.call.mockResolvedValue({ text: 'Insight text' });

    const result = await run({ message: 'show trends' });

    expect(result).toContain('test-repo');
    expect(result).toContain('1,000');
    expect(result).toContain('Insight text');
    expect(getTrending).toHaveBeenCalled();
  });

  test('should detect language from message', async () => {
    getTrending.mockResolvedValue([]);
    llm.call.mockResolvedValue({ text: '' });

    await run({ message: 'show me Python repos' });

    expect(getTrending).toHaveBeenCalledWith('Python', 10);
  });

  test('should handle errors gracefully', async () => {
    getTrending.mockRejectedValue(new Error('API failed'));

    const result = await run({ message: 'show trends' });

    expect(result).toContain('Failed to fetch');
    expect(result).toContain('API failed');
  });

  test('should save output to memory', async () => {
    getTrending.mockResolvedValue([{ name: 'repo', author: 'u', stars: 1, description: '', url: '', language: null }]);
    llm.call.mockResolvedValue({ text: 'insights' });

    await run({ message: 'trends' });

    expect(saveAgentOutput).toHaveBeenCalledWith(
      'trendAgent',
      expect.stringContaining('"repos":1')
    );
  });
});
