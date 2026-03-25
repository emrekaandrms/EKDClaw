// tests/agents/assistant.agent.test.js
import { jest } from '@jest/globals';

jest.unstable_mockModule('../../tools/llm.tool.js', () => ({
  default: { call: jest.fn() }
}));

jest.unstable_mockModule('../../memory/db.js', () => ({
  getPref: jest.fn(),
  getAllPrefs: jest.fn(),
  getLogs: jest.fn(),
  getAgentOutputs: jest.fn(),
  saveAgentOutput: jest.fn()
}));

const { default: llm } = await import('../../tools/llm.tool.js');
const { getPref, getAllPrefs, getLogs, getAgentOutputs, saveAgentOutput } = await import('../../memory/db.js');
const { run, default: agent } = await import('../../agents/assistant.agent.js');

describe('assistant.agent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should have correct agent definition', () => {
    expect(agent.name).toBe('assistantAgent');
    expect(agent.trigger).toBe('manual');
  });

  test('should call LLM with context', async () => {
    getAllPrefs.mockReturnValue({});
    getLogs.mockReturnValue([]);
    getAgentOutputs.mockReturnValue([]);
    llm.call.mockResolvedValue({ text: 'Hello! How can I help?' });

    await run({ message: 'hello', userId: 'user1' });

    expect(llm.call).toHaveBeenCalledWith(
      expect.objectContaining({
        prompt: expect.stringContaining('hello'),
        systemPrompt: expect.any(String)
      })
    );
  });

  test('should include user preferences in context', async () => {
    getAllPrefs.mockReturnValue({ theme: 'dark', lang: 'en' });
    getLogs.mockReturnValue([]);
    getAgentOutputs.mockReturnValue([]);
    llm.call.mockResolvedValue({ text: 'response' });

    await run({ message: 'hi', userId: 'user1' });

    expect(getAllPrefs).toHaveBeenCalledWith('user1');
  });

  test('should save output to memory', async () => {
    getAllPrefs.mockReturnValue({});
    getLogs.mockReturnValue([]);
    getAgentOutputs.mockReturnValue([]);
    llm.call.mockResolvedValue({ text: 'response' });

    await run({ message: 'hello', userId: 'user1' });

    expect(saveAgentOutput).toHaveBeenCalledWith(
      'assistantAgent',
      expect.stringContaining('"response":')
    );
  });

  test('should handle LLM errors gracefully', async () => {
    getAllPrefs.mockReturnValue({});
    getLogs.mockReturnValue([]);
    getAgentOutputs.mockReturnValue([]);
    llm.call.mockRejectedValue(new Error('LLM failed'));

    const result = await run({ message: 'hello' });

    expect(result).toContain('error');
  });
});
