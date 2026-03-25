// tests/cli/repl.test.js
import { parseInput, getAgents } from '../../cli/menu.js';

describe('cli/menu', () => {
  describe('parseInput()', () => {
    test('should parse command input', () => {
      const result = parseInput('/help');
      expect(result.type).toBe('command');
      expect(result.value).toBe('help');
    });

    test('should parse agent selection (1)', () => {
      const result = parseInput('1');
      expect(result.type).toBe('agent');
      expect(result.value).toBe('trendAgent');
    });

    test('should parse agent selection (2)', () => {
      const result = parseInput('2');
      expect(result.type).toBe('agent');
      expect(result.value).toBe('assistantAgent');
    });

    test('should parse agent selection (3)', () => {
      const result = parseInput('3');
      expect(result.type).toBe('agent');
      expect(result.value).toBe('agentBuilderAgent');
    });

    test('should parse direct mode (0)', () => {
      const result = parseInput('0');
      expect(result.type).toBe('agent');
      expect(result.value).toBeNull();
    });

    test('should parse message input', () => {
      const result = parseInput('hello world');
      expect(result.type).toBe('message');
      expect(result.value).toBe('hello world');
    });

    test('should trim whitespace', () => {
      const result = parseInput('  1  ');
      expect(result.type).toBe('agent');
      expect(result.value).toBe('trendAgent');
    });
  });

  describe('getAgents()', () => {
    test('should return all agents', () => {
      const agents = getAgents();
      expect(agents).toHaveLength(3);
      expect(agents[0].id).toBe('trendAgent');
      expect(agents[1].id).toBe('assistantAgent');
      expect(agents[2].id).toBe('agentBuilderAgent');
    });
  });
});
