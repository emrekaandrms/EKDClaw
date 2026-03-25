// tests/memory/db.test.js

// Use in-memory database for tests
process.env.DB_PATH = ':memory:';

const dbModule = await import('../../memory/db.js');
const { init, log, getLogs, setPref, getPref, getAllPrefs, saveAgentOutput, getAgentOutputs, close, get } = dbModule;

describe('memory/db', () => {
  beforeAll(() => {
    init();
  });

  afterAll(() => {
    close();
  });

  beforeEach(() => {
    // Clear tables between tests
    const db = get();
    db.exec('DELETE FROM logs');
    db.exec('DELETE FROM preferences');
    db.exec('DELETE FROM agent_outputs');
  });

  describe('log()', () => {
    test('should insert a log entry', () => {
      const result = log('info', 'test message', 'testAgent');
      expect(result.changes).toBe(1);
    });

    test('should retrieve logs in descending order', () => {
      // Insert with explicit timestamps to ensure distinct ordering
      const db = get();
      db.prepare("INSERT INTO logs (timestamp, level, message, agent) VALUES (?, 'info', 'first', 'agent')").run('2024-01-01 00:00:00');
      db.prepare("INSERT INTO logs (timestamp, level, message, agent) VALUES (?, 'info', 'second', 'agent')").run('2024-01-02 00:00:00');

      const logs = getLogs(10, 'agent');

      expect(logs.length).toBe(2);
      expect(logs[0].message).toBe('second');
      expect(logs[1].message).toBe('first');
    });

    test('should filter logs by agent', () => {
      log('info', 'agent1 log', 'agent1');
      log('info', 'agent2 log', 'agent2');

      const logs = getLogs(10, 'agent1');

      expect(logs.length).toBe(1);
      expect(logs[0].message).toBe('agent1 log');
    });
  });

  describe('preferences', () => {
    test('should set and get a preference', () => {
      setPref('user1', 'theme', 'dark');
      const value = getPref('user1', 'theme');
      expect(value).toBe('dark');
    });

    test('should replace existing preference', () => {
      setPref('user1', 'theme', 'dark');
      setPref('user1', 'theme', 'light');
      const value = getPref('user1', 'theme');
      expect(value).toBe('light');
    });

    test('should return null for non-existent preference', () => {
      const value = getPref('user1', 'nonexistent');
      expect(value).toBeNull();
    });

    test('should get all preferences for user', () => {
      setPref('user1', 'theme', 'dark');
      setPref('user1', 'lang', 'en');
      const prefs = getAllPrefs('user1');
      expect(prefs.theme).toBe('dark');
      expect(prefs.lang).toBe('en');
    });
  });

  describe('agent outputs', () => {
    test('should save and retrieve agent output', () => {
      saveAgentOutput('trendAgent', '{"repos": 10}');
      const outputs = getAgentOutputs('trendAgent');
      expect(outputs.length).toBe(1);
      expect(outputs[0].output).toBe('{"repos": 10}');
    });

    test('should limit agent outputs', () => {
      for (let i = 0; i < 10; i++) {
        saveAgentOutput('agent', `output ${i}`);
      }
      const outputs = getAgentOutputs('agent', 5);
      expect(outputs.length).toBe(5);
    });
  });
});