/** Finite-horizon active inference, translated from Island Observatory 0.7.0.
 * Context-specific Beta learning, decaying encounter memory, conditional policy
 * rollouts and information gain retain the Python model's equations and order.
 */
import {apply_object_action, arrangement_key, object_actions} from './objects.js';

export const CONTEXTS = ['wet', 'dry'];
export const OBJECT_TESTS = ['tap', 'rest'];

class BodyValue {
  constructor(location, energy, hydration) { Object.assign(this, {location, energy, hydration}); }
  *[Symbol.iterator]() { yield this.location; yield this.energy; yield this.hydration; }
  _replace(changes) { return Object.assign(Object.create(Object.getPrototypeOf(this)), this, changes); }
}
export function Body(location, energy, hydration) { return new BodyValue(location, energy, hydration); }
Body._fields = ['location', 'energy', 'hydration'];
class RolloutValue {
  _replace(changes) { return Object.assign(Object.create(Object.getPrototypeOf(this)), this, changes); }
}
export function Rollout(...args) {
  const fields = Rollout._fields;
  const values = args.length === 1 && typeof args[0] === 'object' ? args[0] : Object.fromEntries(fields.map((field, index) => [field, args[index] ?? 0]));
  return Object.assign(new RolloutValue(), Object.fromEntries(fields.map(field => [field, values[field] ?? 0])));
}
Rollout._fields = ['preference_cost', 'state_information', 'parameter_information', 'hydration_ok', 'terminal_energy', 'terminal_hydration', 'object_information', 'settling_cost', 'play_information', 'terminal_restlessness'];
export class Signal {
  constructor(positive_by_context, retained, last, expected_entropy_by_context) { Object.assign(this, {positive_by_context, retained, last, expected_entropy_by_context}); }
  likelihoods(positive) { return positive ? this.positive_by_context : this.positive_by_context.map(value => 1 - value); }
}
export function _context_average(dry_probability, wet_value, dry_value) { return (1 - dry_probability) * wet_value + dry_probability * dry_value; }
export function _entropy(probability) {
  if (probability <= 0 || probability >= 1) return 0;
  return -probability * Math.log(probability) - (1 - probability) * Math.log(1 - probability);
}
export function _clip(reserve) { return Math.min(1, Math.max(0, reserve)); }
export function _beta_predictive(alpha, beta, retained, last) {
  const total = alpha + beta, mean = alpha / total;
  const variance = mean * (1 - mean) / (total + 1);
  const skew_offset = 2 * (beta - alpha) / (total * (total + 2));
  const distance = Math.sqrt(skew_offset ** 2 + 4 * variance);
  const lower = (skew_offset - distance) / 2, upper = (skew_offset + distance) / 2;
  const lower_weight = upper / distance;
  const observed_mean = retained * last + (1 - retained) * mean;
  const low_entropy = _entropy(observed_mean + (1 - retained) * lower);
  const high_entropy = _entropy(observed_mean + (1 - retained) * upper);
  return [observed_mean, lower_weight * low_entropy + (1 - lower_weight) * high_entropy];
}
function deep_equal(a, b) {
  if (a === b) return true;
  if (a == null || b == null || typeof a !== 'object' || typeof b !== 'object') return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(key => Object.hasOwn(b, key) && deep_equal(a[key], b[key]));
}

export class Agent {
  constructor(layout, {horizon = 3, precision = 5, epistemic = true, learning = true, memory = true} = {}) {
    if (horizon < 1 || precision < 0) throw new Error('The horizon must be positive and precision must be non-negative.');
    Object.assign(this, {horizon, precision, epistemic, learning, memory});
    this.settings = layout.settings; this.landmarks = layout.landmarks; this.objects = layout.objects ?? null;
    this.resources = Object.fromEntries(Object.entries(this.landmarks).filter(([, landmark]) => ['water', 'food'].includes(landmark.kind)).map(([site, landmark]) => [site, landmark.kind]));
    this.look_sites = new Set(layout.look_sites);
    this.actions = Object.fromEntries(Object.keys(this.landmarks).map(site => [site, ['wait']]));
    for (const [start, destination] of layout.links) { this.actions[start].push('move:' + destination); this.actions[destination].push('move:' + start); }
    for (const [site, resource] of Object.entries(this.resources)) this.actions[site].push(resource === 'water' ? 'drink' : 'forage');
    for (const site of this.look_sites) this.actions[site].push('look');
    const cache = new Map();
    this._policies = (location, horizon) => {
      const key = `${location}:${horizon}`;
      if (!cache.has(key)) cache.set(key, this._policies_from(location, horizon));
      return cache.get(key);
    };
  }
  initial() {
    const belief = {tick: -1, dry_probability: .5, seen: {}, memory: {}, parameters: Object.fromEntries(Object.keys(this.resources).map(site => [site, {wet: [1, 1], dry: [1, 1]}]))};
    if (this.objects !== null) belief.affordance_parameters = {};
    return belief;
  }
  _context_prior(belief, tick) {
    const elapsed = tick - Math.max(0, belief.tick);
    const persistence = (1 - 2 * this.settings.context_hazard) ** elapsed;
    return .5 + (belief.dry_probability - .5) * persistence;
  }
  _retention(belief, site, tick, use_memory) {
    const entry = use_memory ? belief.memory[site] : null;
    if (entry == null) return [0, 0];
    const age = Math.max(1, tick - entry.tick);
    const persistence = .5 ** (age / this.settings.memory_half_life);
    return [persistence * (1 - this.settings.context_hazard) ** age, Number(entry.success)];
  }
  _signal(belief, site, action, tick, use_memory) {
    if (action === 'look') { const accuracy = this.settings.look_accuracy; return new Signal([1 - accuracy, accuracy], 0, 0, [0, 0]); }
    const [retained, last] = this._retention(belief, site, tick, use_memory);
    const wet = _beta_predictive(...belief.parameters[site].wet, retained, last);
    const dry = _beta_predictive(...belief.parameters[site].dry, retained, last);
    return new Signal([wet[0], dry[0]], retained, last, [wet[1], dry[1]]);
  }
  _affordance(belief, site, action, arrangement) {
    const key = arrangement_key(site, action, arrangement), known = belief.affordance_parameters[key];
    return [key, known ?? {site, action, arrangement: [...arrangement], counts: [1, 1]}];
  }
  _learn_affordance(belief, key, affordance, positive) {
    if (!this.learning) return belief;
    const counts = [...affordance.counts]; counts[positive ? 0 : 1] += 1;
    return {...belief, affordance_parameters: {...belief.affordance_parameters, [key]: {...affordance, counts}}};
  }
  _assimilate(belief, tick, dry_prior, {signal = null, positive = false, resource = null, use_memory} = {}) {
    const result = {...belief, tick, dry_probability: dry_prior};
    if (signal === null) return result;
    const [wet_likelihood, dry_likelihood] = signal.likelihoods(positive);
    const evidence = _context_average(dry_prior, wet_likelihood, dry_likelihood);
    const dry_posterior = dry_prior * dry_likelihood / evidence;
    result.dry_probability = dry_posterior;
    if (resource === null) return result;
    if (this.learning) {
      const counts = belief.parameters[resource], updated_counts = {};
      const retained_likelihood = signal.retained * (positive ? signal.last : 1 - signal.last);
      const weights = [1 - dry_posterior, dry_posterior], likelihoods = [wet_likelihood, dry_likelihood];
      for (let i = 0; i < CONTEXTS.length; i++) {
        const context = CONTEXTS[i], likelihood = likelihoods[i];
        const fresh_weight = Math.max(0, likelihood - retained_likelihood) / likelihood;
        const updated = [...counts[context]]; updated[positive ? 0 : 1] += weights[i] * fresh_weight;
        updated_counts[context] = updated;
      }
      result.parameters = {...belief.parameters, [resource]: updated_counts};
    }
    if (use_memory) result.memory = {...belief.memory, [resource]: {tick, success: positive}};
    return result;
  }
  update(belief, observation) { return this._update(belief, observation); }
  update_with_trace(belief, observation) {
    const trace = {}, updated = this._update(belief, observation, trace);
    return [updated, trace];
  }
  _update(belief, observation, trace = null) {
    const tick = observation.tick;
    if (trace !== null) Object.assign(trace, {tick, previous_tick: belief.tick, assimilated: tick > belief.tick, dry_probability_previous: belief.dry_probability, dry_probability_prior: null, dry_probability_posterior: belief.dry_probability, evidence: null, likelihood: null, evidence_probability: null, parameter_update: null, memory_update: null});
    if (tick <= belief.tick) return {...belief};
    const dry_prior = this._context_prior(belief, tick), outcome = observation.outcome, cue = observation.cue;
    let signal = null, positive = false, resource = null, object_evidence = null;
    if (outcome != null) {
      positive = outcome.success;
      if (this.objects !== null && OBJECT_TESTS.includes(outcome.action)) object_evidence = this._affordance(belief, outcome.site, outcome.action, outcome.arrangement);
      else { resource = outcome.site; signal = this._signal(belief, resource, outcome.action, tick, this.memory); }
    } else if (cue != null) {
      signal = this._signal(belief, observation.location, 'look', tick, this.memory); positive = cue === 'dry';
    }
    let updated = this._assimilate(belief, tick, dry_prior, {signal, positive, resource, use_memory: this.memory});
    let key, affordance;
    if (object_evidence !== null) { [key, affordance] = object_evidence; updated = this._learn_affordance(updated, key, affordance, positive); }
    const seen = Object.fromEntries(observation.visible.map(site => [site, tick])); seen[observation.location] = tick;
    updated.seen = {...belief.seen, ...seen};
    if (trace !== null) {
      trace.dry_probability_prior = dry_prior; trace.dry_probability_posterior = updated.dry_probability;
      if (signal !== null) { const [wet, dry] = signal.likelihoods(positive); trace.likelihood = {wet, dry}; trace.evidence_probability = _context_average(dry_prior, wet, dry); }
      if (object_evidence !== null) {
        const before = affordance.counts, after = (updated.affordance_parameters[key] ?? affordance).counts;
        trace.evidence = {kind: 'object', ...outcome};
        trace.evidence_probability = before[positive ? 0 : 1] / (before[0] + before[1]);
        trace.object_update = {...this._change(affordance.site, before, after), key, action: affordance.action, arrangement: affordance.arrangement};
      } else if (resource !== null) {
        trace.evidence = {kind: 'resource', ...outcome};
        trace.parameter_update = this._change(resource, belief.parameters[resource], updated.parameters[resource]);
        trace.memory_update = this._change(resource, belief.memory[resource] ?? null, updated.memory[resource] ?? null);
        trace.memory_update.retention_weight = signal.retained;
      } else if (cue != null) trace.evidence = {kind: 'cue', cue, site: observation.location};
    }
    return updated;
  }
  static _change(site, before, after) { return {site, before, after, changed: !deep_equal(before, after)}; }
  _change(site, before, after) { return Agent._change(site, before, after); }
  _policies_from(location, horizon, objects = null) {
    if (horizon === 0) return [[[], 0]];
    const actions = this._legal_actions(location, objects), priors = this._action_log_priors(actions, objects), policies = [];
    for (let i = 0; i < actions.length; i++) {
      const action = actions[i], action_log_prior = priors[i];
      const destination = action.startsWith('move:') ? action.slice(5) : location;
      let continuations;
      if (objects === null) continuations = this._policies(destination, horizon - 1);
      else continuations = this._policies_from(destination, horizon - 1, this._objects_after(objects, location, action));
      for (const [continuation, continuation_prior] of continuations) policies.push([[action, ...continuation], action_log_prior + continuation_prior]);
    }
    return policies;
  }
  _action_log_priors(actions, objects) { return actions.map(() => -Math.log(actions.length)); }
  _legal_actions(location, objects) { return objects !== null ? [...this.actions[location], ...object_actions(this.objects, objects, location)] : this.actions[location]; }
  _objects_after(objects, location, action) { return apply_object_action(this.objects, objects, location, action); }
  _body_after(body, action, positive) {
    let {location, energy, hydration} = body;
    energy -= this.settings.energy_drain; hydration -= this.settings.hydration_drain;
    if (action.startsWith('move:')) {
      const destination = action.slice(5), height = this.landmarks[destination].position[1] - this.landmarks[location].position[1];
      energy -= this.settings.move_energy + this.settings.climb_energy * Math.max(0, height); location = destination;
    } else if (positive && action === 'drink') hydration += this.settings.drink_gain;
    else if (positive && action === 'forage') energy += this.settings.food_gain;
    else if (positive && action === 'rest') energy += this.objects.rest_gain;
    return new Body(location, _clip(energy), _clip(hydration));
  }
  _rollout_body_after(body, action, positive, objects) { return this._body_after(body, action, positive); }
  _preference_cost(body) {
    let cost = 0;
    for (const [reserve, healthy] of [[body.energy, this.settings.healthy_energy], [body.hydration, this.settings.healthy_hydration]]) {
      const deficit = Math.max(0, (healthy - reserve) / healthy), severe = Math.max(0, (.15 - reserve) / .15);
      cost += 1.4 * deficit ** 2 + 1.5 * severe ** 2 + .10 * (1 - reserve) ** 2;
    }
    return cost;
  }
  _settling_cost(body) { return 0; }
  _object_information_enabled(objects) { return true; }
  _rollout(belief, body, policy, use_memory, use_epistemic = null, objects = null) {
    if (!policy.length) return new Rollout(0, 0, 0, 1, body.energy, body.hydration, 0, 0, 0, body.restlessness ?? 0);
    use_epistemic = use_epistemic === null ? this.epistemic : use_epistemic;
    const action = policy[0], remaining = policy.slice(1), tick = belief.tick + 1, dry_prior = this._context_prior(belief, tick);
    let signal = null, resource = null, object_evidence = null, state_information = 0, parameter_information = 0, object_information = 0, outcomes;
    if (['look', 'drink', 'forage'].includes(action)) {
      resource = action !== 'look' ? body.location : null;
      signal = this._signal(belief, body.location, action, tick, use_memory);
      const [wet, dry] = signal.positive_by_context, [wet_entropy, dry_entropy] = signal.expected_entropy_by_context;
      const p_positive = _context_average(dry_prior, wet, dry);
      outcomes = [[true, p_positive], [false, 1 - p_positive]];
      if (use_epistemic) {
        const conditional_entropy = (1 - dry_prior) * _entropy(wet) + dry_prior * _entropy(dry);
        state_information = Math.max(0, _entropy(p_positive) - conditional_entropy);
        if (resource !== null && this.learning) {
          const model_entropy = (1 - dry_prior) * wet_entropy + dry_prior * dry_entropy;
          parameter_information = Math.max(0, conditional_entropy - model_entropy);
        }
      }
    } else if (objects !== null && OBJECT_TESTS.includes(action)) {
      const arrangement = objects.arrangements[body.location];
      object_evidence = this._affordance(belief, body.location, action, arrangement);
      const [p_positive, expected_entropy] = _beta_predictive(...object_evidence[1].counts, 0, 0);
      outcomes = [[true, p_positive], [false, 1 - p_positive]];
      if (use_epistemic && this.learning && this._object_information_enabled(objects)) { object_information = Math.max(0, _entropy(p_positive) - expected_entropy); parameter_information = object_information; }
    } else {
      const extra_probability = this._extra_positive_probability(belief, action, objects);
      outcomes = extra_probability === null ? [[false, 1]] : [[true, extra_probability], [false, 1 - extra_probability]];
    }
    const next_objects = objects === null ? null : this._objects_after(objects, body.location, action);
    let preference_cost = 0, hydration_ok = 0, terminal_energy = 0, terminal_hydration = 0, settling_cost = 0, play_information = 0, terminal_restlessness = 0;
    for (const [positive, probability] of outcomes) {
      if (probability === 0) continue;
      const next_body = this._rollout_body_after(body, action, positive, objects);
      let next_belief = this._assimilate(belief, tick, dry_prior, {signal, positive, resource, use_memory});
      if (object_evidence !== null) next_belief = this._learn_affordance(next_belief, object_evidence[0], object_evidence[1], positive);
      const future = this._rollout(next_belief, next_body, remaining, use_memory, use_epistemic, next_objects);
      preference_cost += probability * (this._preference_cost(next_body) + future.preference_cost);
      state_information += probability * future.state_information;
      parameter_information += probability * future.parameter_information;
      object_information += probability * future.object_information;
      terminal_energy += probability * future.terminal_energy;
      terminal_hydration += probability * future.terminal_hydration;
      settling_cost += probability * (this._settling_cost(next_body) + future.settling_cost);
      play_information += probability * future.play_information;
      terminal_restlessness += probability * future.terminal_restlessness;
      if (next_body.hydration >= this.settings.healthy_hydration) hydration_ok += probability * future.hydration_ok;
    }
    return new Rollout(preference_cost, state_information, parameter_information, hydration_ok, terminal_energy, terminal_hydration, object_information, settling_cost, play_information, terminal_restlessness);
  }
  _extra_positive_probability(belief, action, objects) { return null; }
  _forecast(belief, body, policy, rollout, use_memory, objects = null) {
    const first_body = this._rollout_body_after(body, policy[0], false, objects);
    let first_energy = first_body.energy, first_hydration = first_body.hydration, first_signal = null;
    for (let index = 0; index < policy.length; index++) {
      const step = index + 1, action = policy[index]; let positive;
      if (['look', 'drink', 'forage'].includes(action)) {
        const tick = belief.tick + step, dry_prior = this._context_prior(belief, tick), signal = this._signal(belief, body.location, action, tick, use_memory);
        const [wet, dry] = signal.positive_by_context;
        positive = _context_average(dry_prior, wet, dry);
        first_signal = {step, site: body.location, kind: action === 'look' ? 'cue' : 'resource', positive_label: action === 'look' ? 'dry' : 'success', negative_label: action === 'look' ? 'wet' : 'failure', dry_probability_prior: dry_prior, positive_probability: positive, positive_by_context: {wet, dry}};
      } else if (objects !== null && OBJECT_TESTS.includes(action)) {
        const arrangement = objects.arrangements[body.location], [key, affordance] = this._affordance(belief, body.location, action, arrangement), [alpha, beta] = affordance.counts;
        positive = alpha / (alpha + beta);
        first_signal = {step, site: body.location, kind: 'object', action, arrangement: [...arrangement], key, positive_label: action === 'tap' ? 'rings' : 'comfortable', negative_label: action === 'tap' ? 'quiet' : 'uncomfortable', positive_probability: positive};
      } else {
        first_signal = this._forecast_extra_signal(belief, body, action, step, objects);
        if (first_signal !== null) positive = first_signal.positive_probability;
        else {
          const next_body = this._rollout_body_after(body, action, false, objects);
          if (objects !== null) objects = this._objects_after(objects, body.location, action);
          body = next_body; continue;
        }
      }
      if (step === 1) {
        const successful_body = this._rollout_body_after(body, action, true, objects);
        first_energy = (1 - positive) * first_energy + positive * successful_body.energy;
        first_hydration = (1 - positive) * first_hydration + positive * successful_body.hydration;
      }
      break;
    }
    return {first_step: {energy: first_energy, hydration: first_hydration}, terminal: {energy: rollout.terminal_energy, hydration: rollout.terminal_hydration}, first_signal};
  }
  _forecast_extra_signal(belief, body, action, step, objects) { return null; }
  _site_predictions(belief, use_memory) {
    const predictions = {}, tick = belief.tick + 1, dry_prior = this._context_prior(belief, tick);
    for (const site of Object.keys(this.resources)) {
      const [retained, last] = this._retention(belief, site, tick, use_memory), means = {};
      for (const context of CONTEXTS) {
        const [alpha, beta] = belief.parameters[site][context], mean = alpha / (alpha + beta), sd = Math.sqrt(mean * (1 - mean) / (alpha + beta + 1));
        means[context] = {mean, sd};
      }
      const fresh_mean = (1 - dry_prior) * means.wet.mean + dry_prior * means.dry.mean;
      predictions[site] = {...means, success_probability: retained * last + (1 - retained) * fresh_mean, memory_weight: retained};
    }
    return predictions;
  }
  _object_predictions(belief, objects) {
    const predictions = {};
    for (const [site, arrangement] of Object.entries(objects.arrangements)) {
      if (!arrangement.length) continue;
      for (const action of OBJECT_TESTS) {
        const [key, affordance] = this._affordance(belief, site, action, arrangement), [alpha, beta] = affordance.counts;
        const mean = alpha / (alpha + beta), sd = Math.sqrt(mean * (1 - mean) / (alpha + beta + 1));
        predictions[key] = {...affordance, mean, sd};
      }
    }
    return predictions;
  }
  plan(belief, observation, {use_memory = null, use_epistemic = null} = {}) {
    if (belief.tick < observation.tick) belief = this.update(belief, observation);
    use_memory = use_memory === null ? this.memory : use_memory;
    use_epistemic = use_epistemic === null ? this.epistemic : use_epistemic;
    const objects = this.objects !== null ? observation.objects ?? null : null, body = this._planning_body(observation, objects);
    const policies = objects === null ? this._policies(body.location, this.horizon) : this._policies_from(body.location, this.horizon, objects);
    const scored = [];
    for (const [policy, log_prior] of policies) {
      const rollout = this._rollout(belief, body, policy, use_memory, use_epistemic, objects);
      const efe = rollout.preference_cost - rollout.state_information - rollout.parameter_information;
      scored.push([log_prior - this.precision * efe, policy, log_prior, efe, rollout]);
    }
    const highest = scored.reduce((max, item) => Math.max(max, item[0]), -Infinity), marginal_weights = new Map(), representatives = new Map();
    scored.sort((a, b) => b[0] - a[0]);
    for (const [log_weight, policy, log_prior, efe, rollout] of scored) {
      const action = policy[0], weight = Math.exp(log_weight - highest);
      marginal_weights.set(action, (marginal_weights.get(action) ?? 0) + weight);
      if (!representatives.has(action)) representatives.set(action, [weight, policy, log_prior, efe, rollout]);
    }
    const total_weight = [...marginal_weights.values()].reduce((a, b) => a + b, 0), alternatives = [];
    for (const [action, marginal_weight] of marginal_weights) {
      const [weight, policy, log_prior, efe, rollout] = representatives.get(action);
      const alternative = {action, probability: marginal_weight / total_weight, policy: [...policy], policy_prior: Math.exp(log_prior), policy_probability: weight / total_weight, efe, preference_cost: rollout.preference_cost, state_information: rollout.state_information, parameter_information: rollout.parameter_information, hydration_ok: rollout.hydration_ok, forecast: this._forecast(belief, body, policy, rollout, use_memory, objects)};
      if (objects !== null) alternative.object_information = rollout.object_information;
      Object.assign(alternative, this._alternative_fields(rollout)); alternatives.push(alternative);
    }
    alternatives.sort((a, b) => b.probability - a.probability);
    const plan = {horizon: this.horizon, precision: this.precision, policy_count: scored.length, epistemic_enabled: use_epistemic, alternatives, hydration_threshold: this.settings.healthy_hydration, site_predictions: this._site_predictions(belief, use_memory)};
    if (objects !== null) plan.object_predictions = this._object_predictions(belief, objects);
    return plan;
  }
  _planning_body(observation, objects) { return new Body(observation.location, observation.energy, observation.hydration); }
  _alternative_fields(rollout) { return {}; }
}
