/** Local, interruptible readiness protocol with conditional EFE rollouts. */
import { Rollout, _clip } from './agent.js';
import { PairAgent, _PRESENCE_PERSISTENCE } from './pair_agent.js';
const _SIGNAL_PRIORS = {reciprocation: [3, 2], follow_through: [3, 1]};
const _CONDITIONAL = 'lift_if_ready:';

export class SignalAgent extends PairAgent {
  constructor(layout, options = {}) {
    super(layout, options);
    this.protocol = layout.signalling;
    this.signalling = options.signalling ?? true;
  }
  initial() { return {...super.initial(), signal_parameters: {}}; }
  _signal_counts(belief, partner_id, kind) {
    return [...(belief.signal_parameters[partner_id]?.[kind] ?? _SIGNAL_PRIORS[kind])];
  }
  _protocol_rates(belief, partner_id) {
    const rates = {};
    for (const kind of Object.keys(_SIGNAL_PRIORS)) {
      const counts = this._signal_counts(belief, partner_id, kind), total = counts[0] + counts[1];
      const probability = counts[0] / total;
      rates[kind] = {counts, probability, sd: Math.sqrt(probability * (1 - probability) / (total + 1))};
    }
    return rates;
  }
  _update(belief, observation, trace = null) {
    const feedback = observation.signalling.last_feedback;
    const updated = super._update(belief, observation, trace), previous = belief.partner_context;
    if (!this.signalling || feedback === null || !feedback.own_ready || observation.tick !== belief.tick + 1 ||
        previous === null || !previous.co_located || previous.partner_id !== feedback.partner_id) return updated;
    const partner_id = feedback.partner_id, both_ready = feedback.partner_ready;
    const kind = both_ready ? 'follow_through' : 'reciprocation';
    const action = feedback.partner_action, expected = both_ready ? 'lift' : 'signal';
    const before = this._signal_counts(belief, partner_id, kind), after = [...before];
    if (this.social_learning) {
      after[action === expected ? 0 : 1] += 1;
      const categories = belief.signal_parameters[partner_id] ?? {};
      updated.signal_parameters = {...belief.signal_parameters, [partner_id]: {...categories, [kind]: after}};
    }
    if (trace !== null) {
      trace.signal_update = {kind, partner_id, action, before, after,
        changed: before[0] !== after[0] || before[1] !== after[1]};
      if (both_ready && observation.outcome?.action === 'lift')
        trace.evidence_probability = before[action === expected ? 0 : 1] / (before[0] + before[1]);
    }
    return updated;
  }
  _own_ready(protocol) { return protocol.expires_at !== null && protocol.tick <= protocol.expires_at; }
  _peer_ready(protocol) { return protocol.partner_expires_at !== null && protocol.tick <= protocol.partner_expires_at; }
  _legal_actions(location, objects) {
    let actions = super._legal_actions(location, objects);
    if (!objects || !('_protocol' in objects) || location !== this.protocol.site || !actions.includes('lift')) return actions;
    const protocol = objects._protocol;
    if (protocol.presence <= 0) return actions.filter(action => action !== 'lift');
    actions = [...actions];
    if (protocol.pending !== null && this._own_ready(protocol)) {
      actions = actions.filter(action => action !== 'lift');
      actions.push(...['wait', 'forage'].map(fallback => _CONDITIONAL + fallback));
    }
    if (objects._lookahead === 0 && protocol.can_signal) actions.push('signal');
    return actions;
  }
  _objects_after(objects, location, action) {
    const updated = super._objects_after(objects, location, action), protocol = objects._protocol;
    if (protocol === undefined || protocol === null) return updated;
    const tick = protocol.tick + 1;
    let presence = protocol.presence * _PRESENCE_PERSISTENCE;
    let expires_at = protocol.expires_at, pending = null;
    if (action.startsWith('move:')) { expires_at = null; presence = 0; }
    else if (action === 'lift' || action.startsWith(_CONDITIONAL)) expires_at = null;
    else if (location === this.protocol.site && this._own_ready(protocol) && !this._peer_ready(protocol)) pending = protocol.presence;
    if (action === 'signal') expires_at = protocol.tick + this.protocol.duration;
    return {...updated, _protocol: {...protocol, tick, expires_at, presence, pending}};
  }
  _branch_readiness(protocol, rates) {
    const presence = protocol.pending, reciprocation = rates.reciprocation.probability;
    const acknowledged = presence * reciprocation;
    const responsive = {...protocol, pending: null, presence: 1,
      partner_expires_at: protocol.tick + this.protocol.duration - 1};
    const still_here = presence * (1 - reciprocation) * _PRESENCE_PERSISTENCE;
    const silent = {...protocol, pending: null, presence: still_here / (1 - acknowledged)};
    return [acknowledged, responsive, silent];
  }
  _rollout(belief, body, policy, use_memory, use_epistemic = null, objects = null) {
    const protocol = objects?._protocol;
    if (protocol === undefined || protocol === null || policy.length === 0)
      return super._rollout(belief, body, policy, use_memory, use_epistemic, objects);
    if (protocol.pending !== null) {
      const [probability, responsive, silent] = this._branch_readiness(protocol, protocol.rates);
      const with_reply = this._rollout(belief, body, policy, use_memory, use_epistemic, {...objects, _protocol: responsive});
      const without_reply = this._rollout(belief, body, policy, use_memory, use_epistemic, {...objects, _protocol: silent});
      return Rollout(Object.fromEntries(Rollout._fields.map(field =>
        [field, probability * with_reply[field] + (1 - probability) * without_reply[field]])));
    }
    const first = policy[0];
    if (first.startsWith(_CONDITIONAL)) {
      const action = this._own_ready(protocol) && this._peer_ready(protocol) ? 'lift' : first.slice(_CONDITIONAL.length);
      policy = [action, ...policy.slice(1)];
    }
    return super._rollout(belief, body, policy, use_memory, use_epistemic, objects);
  }
  _rollout_body_after(body, action, positive, objects) {
    const ordinary = super._rollout_body_after(body, action, positive, objects);
    return action === 'signal' ? {...ordinary, energy: _clip(ordinary.energy - this.protocol.signal_cost)} : ordinary;
  }
  _future_lift(belief, objects) {
    const protocol = objects._protocol;
    if (protocol === undefined || protocol === null) return super._future_lift(belief, objects);
    if (this._own_ready(protocol) && this._peer_ready(protocol)) return protocol.presence * protocol.rates.follow_through.probability;
    const original_presence = _PRESENCE_PERSISTENCE ** objects._lookahead;
    return super._future_lift(belief, objects) / original_presence * protocol.presence;
  }
  _forecast(belief, body, policy, rollout, use_memory, objects = null) {
    const forecast = super._forecast(belief, body, policy, rollout, use_memory, objects), protocol = objects?._protocol;
    if (protocol === undefined || protocol === null) return forecast;
    delete forecast.lift;
    let projected = objects;
    const began_with_signal = policy[0] === 'signal';
    for (let i = 0; i < policy.length; i++) {
      const step = i + 1, action = policy[i], contingent = action.startsWith(_CONDITIONAL);
      if (contingent || action === 'lift') {
        const projected_protocol = projected._protocol;
        if (!contingent) forecast.lift = this._forecast_extra_signal(belief, body, action, step, projected);
        if (!began_with_signal) break;
        const mutual_readiness = contingent ? this._branch_readiness(projected_protocol, protocol.rates)[0] :
          (this._peer_ready(projected_protocol) ? projected_protocol.presence : 0);
        forecast.signal_protocol = {
          reciprocation_probability: protocol.rates.reciprocation.probability,
          follow_through_probability: protocol.rates.follow_through.probability,
          mutual_readiness_probability: mutual_readiness, lift_step: step,
          condition: contingent ? 'both ready' : null, fallback_action: contingent ? action.slice(_CONDITIONAL.length) : null};
        break;
      }
      projected = this._objects_after(projected, body.location, action);
      if (action.startsWith('move:')) body = {...body, location: action.slice(5)};
    }
    return forecast;
  }
  plan(belief, observation, options = {}) {
    if (belief.tick < observation.tick) belief = this.update(belief, observation);
    const signal = observation.signalling, enabled = this.signalling && options.use_signalling !== false;
    const context = this._local_context(observation);
    const learned_protocol = this.social_learning && options.use_partner_model !== false;
    const rates = this._protocol_rates(belief, learned_protocol ? context.partner_id : null);
    if (enabled) {
      const protocol = {...signal, tick: observation.tick, rates, presence: Number(context.co_located), pending: null};
      observation = {...observation, objects: {...observation.objects, _protocol: protocol}};
    }
    const plan = super.plan(belief, observation, options), partner = plan.partner_prediction;
    if (enabled && context.co_located && signal.ready && signal.partner_ready) {
      const rate = rates.follow_through;
      Object.assign(partner, {probability: rate.probability, conditional_probability: rate.probability,
        counts: rate.counts, readiness_basis: 'both ready', learned_model: learned_protocol, prediction_basis: 'follow_through'});
    }
    plan.signalling = {enabled, can_signal: enabled && signal.can_signal, ready: enabled && signal.ready,
      partner_ready: enabled && signal.partner_ready, expires_at: enabled ? signal.expires_at : null,
      partner_expires_at: enabled ? signal.partner_expires_at : null, partner_id: context.partner_id,
      ...rates, lift_probability: partner.probability, approach: 'predictive readiness', learned_model: enabled && learned_protocol};
    return plan;
  }
}
