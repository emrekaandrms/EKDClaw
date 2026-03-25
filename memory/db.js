// memory/db.js
// SQLite database wrapper - centralized memory for all agents

import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_PATH = process.env.DB_PATH || './memory/orchestrator.db';

let db = null;

/**
 * Initialize the database connection and create tables
 */
export function init() {
  if (db) return db;

  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  // Load and execute schema
  const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf-8');
  db.exec(schema);

  console.log(`[Memory] Database initialized at ${DB_PATH}`);
  return db;
}

/**
 * Get the database instance
 */
export function get() {
  if (!db) {
    return init();
  }
  return db;
}

// --- Log operations ---

export function log(level, message, agent = null) {
  const stmt = get().prepare(
    'INSERT INTO logs (level, message, agent) VALUES (?, ?, ?)'
  );
  return stmt.run(level, message, agent);
}

export function getLogs(limit = 100, agent = null) {
  let query = 'SELECT * FROM logs';
  const params = [];
  if (agent) {
    query += ' WHERE agent = ?';
    params.push(agent);
  }
  query += ' ORDER BY timestamp DESC LIMIT ?';
  params.push(limit);
  return get().prepare(query).all(...params);
}

// --- Preference operations ---

export function setPref(userId, key, value) {
  const stmt = get().prepare(
    'INSERT OR REPLACE INTO preferences (user_id, key, value) VALUES (?, ?, ?)'
  );
  return stmt.run(userId, key, value);
}

export function getPref(userId, key) {
  const stmt = get().prepare(
    'SELECT value FROM preferences WHERE user_id = ? AND key = ?'
  );
  const row = stmt.get(userId, key);
  return row ? row.value : null;
}

export function getAllPrefs(userId) {
  const stmt = get().prepare('SELECT key, value FROM preferences WHERE user_id = ?');
  const rows = stmt.all(userId);
  return Object.fromEntries(rows.map(r => [r.key, r.value]));
}

// --- Agent output operations ---

export function saveAgentOutput(agent, output) {
  const stmt = get().prepare(
    'INSERT INTO agent_outputs (agent, output) VALUES (?, ?)'
  );
  return stmt.run(agent, output);
}

export function getAgentOutputs(agent, limit = 50) {
  const stmt = get().prepare(
    'SELECT * FROM agent_outputs WHERE agent = ? ORDER BY timestamp DESC LIMIT ?'
  );
  return stmt.all(agent, limit);
}

// --- Cleanup ---

export function close() {
  if (db) {
    db.close();
    db = null;
  }
}

export default { init, get, log, getLogs, setPref, getPref, getAllPrefs, saveAgentOutput, getAgentOutputs, close };
