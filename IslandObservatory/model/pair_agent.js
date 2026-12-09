/** Local partner model for each resident; ported from Island Observatory 0.7.0. */
import { Agent, Body, _clip } from './agent.js';

const _PRIOR_COUNTS = [1.0, 3.0];
const _FIXED_LIFT_RATE = 0.25;
export const _PRESENCE_PERSISTENCE = 0.55;
const _SOCIAL_ACTIONS = ['brace', 'lift'];

export class PairAgent extends Agent {
  constructor(layout, options = {}) {
    super(layout, options);
    this.shared_task = layout.shared_task;
    this.social_learning = (options.social_learning ?? true) && this.learning;
  }
  initial() {
    return {...super.initial(), partner_parameters: {}, partner_context: null};
  }
  _counts(belief, partner_id, basis) {
    return [...(belief.partner_parameters[partner_id]?.[basis] ?? _PRIOR_COUNTS)];
  }
  _local_context(observation) {
    const partner = observation.partner;
    const site = this.shared_task.site;
    const co_located = Boolean(partner && observation.location === site && partner.location === site);
    const basis = co_located ? (partner.braced ? 'braced' : 'unbraced') : (partner ? 'not_here' : 'not_visible');
    return {partner_id: partner ? partner.id : null, observed: partner !== null,
      co_located, braced: partner ? partner.braced : null, basis};
  }
  _update(belief, observation, trace = null) {
    const outcome = observation.outcome;
    const lift_outcome = outcome !== null && outcome.action === 'lift';
    const physical_observation = lift_outcome ? {...observation, outcome: null} : observation;
    const updated = super._update(belief, physical_observation, trace);
    if (observation.tick <= belief.tick) return updated;
    updated.partner_context = this._local_context(observation);
    if (trace !== null && lift_outcome) trace.evidence = {kind: 'social', ...outcome};
    const previous = belief.partner_context;
    const attempt = observation.shared_task.last_partner_attempt;
    if (previous === null || !previous.co_located || attempt === null ||
        observation.tick !== belief.tick + 1 || attempt.id !== previous.partner_id) return updated;
    const partner_id = attempt.id, basis = previous.basis;
    const before = this._counts(belief, partner_id, basis), after = [...before];
    const lifted = attempt.action === 'lift';
    if (this.social_learning) {
      after[lifted ? 0 : 1] += 1;
      const categories = belief.partner_parameters[partner_id] ?? {};
      updated.partner_parameters = {...belief.partner_parameters, [partner_id]: {...categories, [basis]: after}};
    }
    if (trace !== null) {
      trace.partner_update = {partner_id, basis, action: attempt.action, before, after,
        changed: before[0] !== after[0] || before[1] !== after[1]};
      if (lift_outcome) trace.evidence_probability = before[lifted ? 0 : 1] / (before[0] + before[1]);
    }
    return updated;
  }
  _legal_actions(location, objects) {
    const actions = super._legal_actions(location, objects);
    if (location !== this.shared_task.site) return actions;
    return objects !== null && objects._pair.co_located ? [...actions, 'brace', 'lift'] : [...actions, 'brace'];
  }
  _objects_after(objects, location, action) {
    const next_objects = super._objects_after(objects, location, action);
    return {...next_objects, _pair: objects._pair, _lookahead: objects._lookahead + 1,
      _self_braced: action === 'brace'};
  }
  _rollout_body_after(body, action, positive, objects) {
    const ordinary = super._body_after(body, action, positive);
    if (!_SOCIAL_ACTIONS.includes(action)) return ordinary;
    let effort = this.shared_task[`${action}_cost`];
    if (action === 'lift' && objects && objects._self_braced) effort = this.shared_task.braced_lift_cost;
    let energy = body.energy - this.settings.energy_drain - effort;
    if (action === 'lift' && positive) energy += this.shared_task.lift_gain;
    return Body(ordinary.location, _clip(energy), ordinary.hydration);
  }
  _partner_prediction(belief, context, use_partner_model) {
    let counts = null, conditional = null;
    if (context.co_located) {
      counts = this._counts(belief, context.partner_id, context.basis);
      conditional = use_partner_model ? counts[0] / (counts[0] + counts[1]) : _FIXED_LIFT_RATE;
    }
    return {...context, probability: conditional ?? 0, conditional_probability: conditional,
      fixed_probability: _FIXED_LIFT_RATE, counts, learned_model: use_partner_model};
  }
  _future_lift(belief, objects) {
    const context = objects._pair;
    if (!context.co_located) return 0;
    const elapsed = objects._lookahead;
    const basis = elapsed === 0 ? context.basis : 'unbraced';
    const counts = this._counts(belief, context.partner_id, basis);
    const probability = context.learned_model ? counts[0] / (counts[0] + counts[1]) : _FIXED_LIFT_RATE;
    return probability * _PRESENCE_PERSISTENCE ** elapsed;
  }
  _extra_positive_probability(belief, action, objects) {
    if (action !== 'lift' || objects === null) return null;
    return this._future_lift(belief, objects);
  }
  _forecast_extra_signal(belief, body, action, step, objects) {
    if (action !== 'lift' || objects === null) return null;
    return {kind: 'social', step, site: body.location, action: 'lift', positive_label: 'joint lift',
      negative_label: 'unmatched lift', positive_probability: this._future_lift(belief, objects),
      energy_cost: objects._self_braced ? this.shared_task.braced_lift_cost : this.shared_task.lift_cost};
  }
  _forecast(belief, body, policy, rollout, use_memory, objects = null) {
    const forecast = super._forecast(belief, body, policy, rollout, use_memory, objects);
    if (policy.includes('lift')) {
      const step = policy.indexOf('lift') + 1;
      const task_body = {...body, location: this.shared_task.site};
      const braced = step === 1 ? objects._self_braced : policy[step - 2] === 'brace';
      const lift_objects = {...objects, _lookahead: step - 1, _self_braced: braced};
      forecast.lift = this._forecast_extra_signal(belief, task_body, 'lift', step, lift_objects);
    }
    return forecast;
  }
  plan(belief, observation, options = {}) {
    if (belief.tick < observation.tick) belief = this.update(belief, observation);
    const use_partner_model = this.social_learning && options.use_partner_model !== false;
    const context = this._local_context(observation);
    const prediction = this._partner_prediction(belief, context, use_partner_model);
    const objects = {...observation.objects, _pair: prediction, _lookahead: 0,
      _self_braced: observation.shared_task.braced};
    const plan = super.plan(belief, {...observation, objects}, options);
    return {...plan, partner_prediction: prediction};
  }
}
