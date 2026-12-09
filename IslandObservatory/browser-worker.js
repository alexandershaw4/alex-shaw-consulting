import { PairSimulation, MODEL_VERSION } from './model/simulation.js';
import { BrowserStore } from './browser-store.js';

const FORMAT = 'island-observatory-browser';
const FORMAT_VERSION = 1;
// Release identity is independent of model/checkpoint compatibility. Keep this
// literal in the shipped source so diagnostics identify the bytes that ran.
export const BUILD_ID = '20261209.2';
const copy = value => structuredClone(value);
const store = new BrowserStore();
let simulation, run, timer, initialised = false, fatal = null;
let queue = Promise.resolve();
let releaseLock;
const finiteInteger = (n, min = 0, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= min && n <= max;
const assert = (condition, message) => { if (!condition) throw new Error(message); };

// Lifetime identities are independent of the model's seeded random streams.
// randomUUID is restricted to secure contexts, while getRandomValues also
// works on plain HTTP. Keep startup, reset and import available in both.
function newRunId() {
  const crypto = globalThis.crypto;
  if (typeof crypto?.randomUUID === 'function') return crypto.randomUUID();
  if (typeof crypto?.getRandomValues === 'function') {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
  }
  // This is a local record identifier, never an authentication credential.
  return `island-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

function validateValues(value, depth = 0, budget = {remaining: 2000000}) {
  assert(depth < 70 && --budget.remaining >= 0, 'Checkpoint is too large or deeply nested.');
  if (typeof value === 'number') assert(Number.isFinite(value), 'Checkpoint contains a non-finite number.');
  else if (Array.isArray(value)) for (const entry of value) validateValues(entry, depth + 1, budget);
  else if (value && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value)) {
      assert(!['__proto__', 'prototype', 'constructor'].includes(key), 'Checkpoint contains an unsupported object key.');
      validateValues(entry, depth + 1, budget);
    }
  } else assert(value === null || ['string','boolean'].includes(typeof value), 'Checkpoint contains unsupported data.');
}

export function validateConfig(config) {
  assert(config && typeof config === 'object' && !Array.isArray(config), 'Choose a valid Island configuration.');
  const allowed = ['seed','horizon','epistemic','learning','memory','layout_version','pair_start','social_learning','context_schedule','signal_model','offers_visible','settling','object_epistemic'];
  for (const key of Object.keys(config)) assert(allowed.includes(key), `Unsupported configuration setting: ${key}`);
  if ('seed' in config) assert((typeof config.seed === 'string' && config.seed.length <= 256) || Number.isSafeInteger(config.seed), 'Seed must be a short string or an integer.');
  if ('horizon' in config) assert(finiteInteger(config.horizon, 1, 3), 'Browser planning horizon must be between 1 and 3.');
  for (const key of ['epistemic','learning','memory','social_learning','signal_model','offers_visible','settling','object_epistemic'])
    if (key in config && config[key] !== null) assert(typeof config[key] === 'boolean', `${key} must be enabled or disabled.`);
  if (config.context_schedule !== null && config.context_schedule !== undefined) {
    assert(typeof config.context_schedule === 'object' && !Array.isArray(config.context_schedule), 'Invalid weather schedule.');
    for (const [tick, context] of Object.entries(config.context_schedule))
      assert(/^\d+$/.test(tick) && finiteInteger(Number(tick)) && ['wet','dry'].includes(context), 'Invalid weather schedule.');
  }
  // The model constructor validates mode-specific settings and defaults.
  return new PairSimulation(config);
}

function validateCheckpoint(checkpoint, candidate) {
  validateValues(checkpoint);
  assert(checkpoint && checkpoint.world && checkpoint.residents, 'This file has no complete world and agent checkpoint.');
  const world = checkpoint.world;
  assert(finiteInteger(world.tick), 'Checkpoint tick is invalid.');
  assert(['wet','dry'].includes(world.context), 'Checkpoint weather is invalid.');
  const ids = Object.keys(candidate.agents);
  assert(Object.keys(checkpoint.residents).length === ids.length, 'Checkpoint must contain both tortoises.');
  for (const id of ids) {
    const record = checkpoint.residents[id], body = world.residents?.[id];
    assert(record?.belief && body, `Checkpoint is missing ${id}.`);
    assert(finiteInteger(record.decision_rng, 0, 0xffffffff), 'This file uses an incompatible random state. Import a browser checkpoint.');
    assert(body.location in candidate.world.layout.landmarks, `${id} has an invalid location.`);
    for (const reserve of ['energy','hydration']) assert(typeof body[reserve] === 'number' && body[reserve] >= 0 && body[reserve] <= 1, `${id} has an invalid ${reserve} reserve.`);
    const belief = record.belief;
    assert(finiteInteger(belief.tick, -1) && belief.tick <= world.tick, `${id} has an invalid belief tick.`);
    assert(typeof belief.dry_probability === 'number' && belief.dry_probability >= 0 && belief.dry_probability <= 1, `${id} has an invalid weather belief.`);
    assert(belief.memory && typeof belief.memory === 'object', `${id} is missing its encounter memory.`);
  }
  // Execute a complete disposable tick before touching the current saved
  // lifetime. This checks mode-specific inference and physical state together.
  const [event, next] = candidate.step(copy(checkpoint));
  validateValues(event); validateValues(next);
  for (const trace of Object.values(event.residents))
    assert(trace.decision.plan.alternatives?.length && trace.decision.plan.alternatives.every(entry => entry.probability >= 0 && entry.probability <= 1), 'Checkpoint produces an invalid action distribution.');
}

function validateExport(data) {
  assert(data && data.format === FORMAT && data.format_version === FORMAT_VERSION && data.model_version === MODEL_VERSION,
    'Choose a checkpoint exported by this browser Island Observatory. Python databases and NDJSON logs cannot be resumed here.');
  validateValues(data.config);
  const candidate = validateConfig(data.config);
  validateCheckpoint(data.checkpoint, candidate);
  assert(Array.isArray(data.events), 'Checkpoint history is missing.');
  let previous = -1;
  for (const event of data.events) {
    validateValues(event);
    assert(finiteInteger(event.tick) && event.tick === previous + 1 || previous === -1 && finiteInteger(event.tick), 'Checkpoint history is not in consecutive tick order.');
    assert(event.tick < data.checkpoint.world.tick && event.residents?.amber && event.residents?.moss && event.world && event.next, 'Checkpoint history contains an invalid observation.');
    assert(typeof event.time === 'string' && Number.isFinite(Date.parse(event.time)), 'Checkpoint history has an invalid timestamp.');
    for (const id of ['amber','moss']) assert(event.residents[id].observation && event.residents[id].belief && event.residents[id].decision?.plan?.alternatives?.length, 'Checkpoint history has an incomplete decision.');
    previous = event.tick;
  }
  assert(data.events.length === 0 || previous === data.checkpoint.world.tick - 1, 'Checkpoint history does not end at the saved world.');
  return candidate;
}

async function lockLifetime() {
  if (!navigator.locks) return false;
  return new Promise((resolve, reject) => {
    navigator.locks.request('island-observatory-lifetime-v1', {mode: 'exclusive', ifAvailable: true}, async lock => {
      if (!lock) { reject(new Error('This Island lifetime is already open in another tab. Close that tab, then reload this page.')); return; }
      resolve(true);
      await new Promise(release => { releaseLock = release; });
    }).catch(reject);
  });
}

async function status() {
  if (!run) return {run_id:null, latest_tick:null, first_tick:0, paused:true, build_id:BUILD_ID, error:fatal};
  return {run_id:run.run_id, config:run.config, latest_tick:run.checkpoint.world.tick - 1 < 0 ? null : run.checkpoint.world.tick - 1,
    first_tick:(await store.firstTick()) ?? run.checkpoint.world.tick, interval:run.interval,
    updated_at:run.updated_at, paused:run.paused, storage:store.mode, storage_reason:store.reason,
    history_limited:store.mode !== 'persistent', model_version:MODEL_VERSION, build_id:BUILD_ID, error:fatal};
}
async function broadcast() { postMessage({type:'status', status:await status()}); }
function stopTimer() { clearTimeout(timer); timer = undefined; }
function schedule() {
  stopTimer();
  if (!run || run.paused || fatal) return;
  timer = setTimeout(() => {
    enqueue(async () => {
      if (!run.paused && !fatal) await advance();
      schedule();
    }).catch(error => fail(error));
  }, run.interval * 1000);
}
function enqueue(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}
async function fail(error) {
  stopTimer();
  fatal = error?.message || String(error);
  if (run) run.paused = true;
  postMessage({type:'error', message:fatal});
  await broadcast();
}
async function advance() {
  const previous = run;
  const [event, checkpoint] = simulation.step(copy(run.checkpoint));
  validateValues(checkpoint);
  const next = {...run, checkpoint, updated_at:event.time};
  try { await store.append(previous, next, event); }
  catch (error) {
    throw new Error(`The Island paused because its next observation could not be saved: ${error.message}. The previous checkpoint is intact. Export it before retrying.`);
  }
  run = next;
  await broadcast();
  return event;
}

async function initialise() {
  if (initialised) return status();
  const persist = await lockLifetime();
  await store.open({persist});
  const saved = await store.load();
  if (saved) {
    assert(saved.model_version === MODEL_VERSION, 'Saved Island uses a different model version. Export it from its original version before starting here.');
    simulation = validateConfig(saved.config);
    validateCheckpoint(saved.checkpoint, simulation);
    run = {...saved, paused:true};
    await store.update(run);
  } else {
    simulation = validateConfig({layout_version:'play',seed:14,horizon:3});
    run = {run_id:newRunId(), model_version:MODEL_VERSION, config:simulation.config,
      checkpoint:simulation.initial(), interval:1.5, paused:false, updated_at:null};
    await store.replace(run);
  }
  initialised = true;
  await broadcast();
  schedule();
  return status();
}

async function handle(command, payload = {}) {
  if (command === 'init') return initialise();
  assert(initialised, 'Island is still starting.');
  switch (command) {
    case 'status': return status();
    case 'world': return simulation.world.layout;
    case 'event': {
      assert(finiteInteger(payload.tick), 'Invalid observation tick.');
      const event = await store.event(payload.tick);
      assert(event, 'This observation is not available.');
      return event;
    }
    case 'history': return {events:await store.history(Math.max(0, payload.start ?? 0), Math.max(1,Math.min(500,payload.limit ?? 120)))};
    case 'counterfactual': {
      const event = await store.event(payload.tick);
      assert(event, 'This observation is not available.');
      return simulation.counterfactual(event, payload.resident ?? 'amber');
    }
    case 'pause':
    case 'resume': {
      if (command === 'resume') assert(!fatal, 'Export a checkpoint and reload before resuming after an error.');
      stopTimer();
      const next = {...run,paused:command === 'pause'};
      await store.update(next); run = next;
      schedule(); await broadcast(); return status();
    }
    case 'step': {
      assert(run.paused && !fatal, 'Pause the Island before advancing one observation.');
      return advance();
    }
    case 'speed': {
      assert(typeof payload.interval === 'number' && Number.isFinite(payload.interval) && payload.interval >= 0.05 && payload.interval <= 60, 'Choose an observation interval between 0.05 and 60 seconds.');
      const next = {...run,interval:payload.interval};
      await store.update(next); run = next;
      schedule(); await broadcast(); return status();
    }
    case 'new': {
      const candidate = validateConfig(payload.config ?? {});
      const next = {run_id:newRunId(), model_version:MODEL_VERSION, config:candidate.config,
        checkpoint:candidate.initial(), interval:run.interval, paused:false, updated_at:null};
      validateCheckpoint(next.checkpoint,candidate);
      await store.replace(next);
      simulation = candidate; run = next; fatal = null;
      schedule(); await broadcast(); return status();
    }
    case 'exportCheckpoint': return {format:FORMAT,format_version:FORMAT_VERSION,model_version:MODEL_VERSION,
      exported_at:new Date().toISOString(), config:copy(run.config),checkpoint:copy(run.checkpoint),events:await store.all()};
    case 'importCheckpoint': {
      const candidate = validateExport(payload.data);
      const next = {run_id:newRunId(),model_version:MODEL_VERSION,config:candidate.config,
        checkpoint:copy(payload.data.checkpoint),interval:run.interval,paused:true,
        updated_at:payload.data.events.at(-1)?.time ?? null};
      await store.replace(next,payload.data.events);
      stopTimer(); simulation = candidate; run = next; fatal = null;
      await broadcast(); return status();
    }
    case 'exportLog': return (await store.all()).map(event => JSON.stringify(event)).join('\n') + '\n';
    default: throw new Error(`Unknown Island request: ${command}`);
  }
}

self.onmessage = event => {
  const {id,command,payload} = event.data;
  enqueue(() => handle(command,payload)).then(
    result => postMessage({id,result}),
    async error => {
      postMessage({id,error:error?.message || String(error)});
      if (['init','step','pause','resume','speed'].includes(command)) await fail(error);
    },
  );
};
