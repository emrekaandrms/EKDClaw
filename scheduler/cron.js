// scheduler/cron.js
// Cron scheduler - loads agent schedules and prevents duplicate executions

import cron from 'node-cron';
import { get } from '../memory/db.js';

// Track running jobs to prevent duplicates
const runningJobs = new Map();

/**
 * Agent loader - imports all agents from /agents directory
 * @returns {Promise<Array>} Array of agent objects
 */
export async function loadAgents() {
  const agents = [];
  try {
    const { readdirSync } = await import('fs');
    const { join, dirname } = await import('path');
    const { fileURLToPath } = await import('url');

    const __dirname = dirname(fileURLToPath(import.meta.url));
    const agentsDir = join(__dirname, '../agents');

    const files = readdirSync(agentsDir).filter(f => f.endsWith('.agent.js'));

    for (const file of files) {
      const { default: agent } = await import(`../agents/${file}`);
      agents.push(agent);
    }
  } catch (error) {
    console.warn('[Scheduler] No agents directory or agents found:', error.message);
  }
  return agents;
}

/**
 * Schedule an agent if it has a schedule defined
 */
export function scheduleAgent(agent) {
  if (!agent.schedule || agent.trigger !== 'cron') {
    return null;
  }

  // Prevent duplicate schedules
  if (runningJobs.has(agent.name)) {
    console.log(`[Scheduler] Agent ${agent.name} already scheduled`);
    return null;
  }

  if (!cron.validate(agent.schedule)) {
    console.error(`[Scheduler] Invalid cron expression for ${agent.name}: ${agent.schedule}`);
    return null;
  }

  const job = cron.schedule(agent.schedule, async () => {
    console.log(`[Scheduler] Running ${agent.name} at ${new Date().toISOString()}`);

    // Check if already running (prevent overlaps)
    if (runningJobs.get(agent.name + '_running')) {
      console.log(`[Scheduler] ${agent.name} already running, skipping`);
      return;
    }

    runningJobs.set(agent.name + '_running', true);

    try {
      const context = { scheduled: true, lastRun: new Date().toISOString() };
      await agent.run(context);
      console.log(`[Scheduler] ${agent.name} completed successfully`);
    } catch (error) {
      console.error(`[Scheduler] ${agent.name} failed:`, error.message);
    } finally {
      runningJobs.set(agent.name + '_running', false);
    }
  });

  runningJobs.set(agent.name, job);
  console.log(`[Scheduler] Scheduled ${agent.name} with cron: ${agent.schedule}`);

  return job;
}

/**
 * Start the scheduler - load all agents and schedule them
 */
export async function start() {
  console.log('[Scheduler] Starting...');

  const agents = await loadAgents();
  console.log(`[Scheduler] Loaded ${agents.length} agents`);

  for (const agent of agents) {
    scheduleAgent(agent);
  }

  console.log('[Scheduler] Started');
}

/**
 * Stop all scheduled jobs
 */
export function stop() {
  for (const [name, job] of runningJobs) {
    if (job && typeof job.stop === 'function') {
      job.stop();
      console.log(`[Scheduler] Stopped ${name}`);
    }
  }
  runningJobs.clear();
}

export default { loadAgents, scheduleAgent, start, stop };
