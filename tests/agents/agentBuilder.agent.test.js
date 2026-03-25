// tests/agents/agentBuilder.agent.test.js
import { jest } from '@jest/globals';

jest.unstable_mockModule('../../tools/llm.tool.js', () => ({
  default: { call: jest.fn() }
}));

jest.unstable_mockModule('../../memory/db.js', () => ({
  saveAgentOutput: jest.fn()
}));

jest.unstable_mockModule('fs', () => ({
  writeFileSync: jest.fn(),
  readdirSync: jest.fn().mockReturnValue(['trend.agent.js']),
  existsSync: jest.fn().mockReturnValue(false)
}));

const { default: llm } = await import('../../tools/llm.tool.js');
const { saveAgentOutput } = await import('../../memory/db.js');
const { writeFileSync, existsSync } = await import('fs');
const { run, default: agent } = await import('../../agents/agentBuilder.agent.js');

describe('agentBuilder.agent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    existsSync.mockReturnValue(false);
  });

  test('should have correct agent definition', () => {
    expect(agent.name).toBe('agentBuilderAgent');
    expect(agent.trigger).toBe('manual');
  });

  test('should generate agent definition via LLM', async () => {
    llm.call.mockResolvedValue({
      name: 'weatherAgent',
      description: 'Fetch weather data',
      trigger: 'manual',
      schedule: null,
      tools: ['scraper'],
      run: async function(context = {}) { return 'Weather data'; }
    });

    const result = await run({ message: 'I want you to create a weather agent' });

    expect(result).toContain('weatherAgent');
    expect(result).toContain('created successfully');
    expect(writeFileSync).toHaveBeenCalledWith(
      expect.stringContaining('weatherAgent.agent.js'),
      expect.any(String),
      'utf-8'
    );
  });

  test('should reject duplicate agent names', async () => {
    existsSync.mockReturnValue(true);

    const result = await run({ message: 'I want you to create weatherAgent' });

    expect(result).toContain('already exists');
    expect(writeFileSync).not.toHaveBeenCalled();
  });

  test('should handle empty request', async () => {
    const result = await run({ message: 'create agent' });

    expect(result).toContain('Please specify');
  });

  test('should handle LLM errors', async () => {
    llm.call.mockRejectedValue(new Error('LLM failed'));

    const result = await run({ message: 'I want you to create an agent' });

    expect(result).toContain('Failed to create');
  });

  test('should validate generated agent has name and run', async () => {
    llm.call.mockResolvedValue({
      name: 'testAgent'
      // missing run function
    });

    const result = await run({ message: 'I want you to create test agent' });

    expect(result).toContain('Failed to create');
  });
});
