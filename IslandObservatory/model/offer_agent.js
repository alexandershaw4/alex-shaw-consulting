/** Time-specific lift invitations and separately learned local role models. */
import { _clip } from './agent.js';
import { PairAgent, _PRESENCE_PERSISTENCE } from './pair_agent.js';
const _PRIOR_COUNTS = [3, 2];
const _COMMITMENT_WEIGHT = 2;
const _RATE_NAMES = ['recipient_join', 'sender_follow_through'];

export class OfferAgent extends PairAgent {
  constructor(layout, options = {}) {
    super(layout, options);
    this.offer_spec = layout.offers;
  }
  initial() { return {...super.initial(), offer_parameters: {}}; }
  _offer_counts(belief, peer_id, kind) {
    return [...(belief.offer_parameters[peer_id]?.[kind] ?? _PRIOR_COUNTS)];
  }
  _rates(belief, peer_id) {
    const rates = {};
    for (const kind of _RATE_NAMES) {
      const counts = this._offer_counts(belief, peer_id, kind), total = counts[0] + counts[1];
      const mean = counts[0] / total;
      rates[kind] = {counts, probability: mean, sd: Math.sqrt(mean * (1 - mean) / (total + 1))};
    }
    return rates;
  }
  _update(belief, observation, trace = null) {
    const witnessed = {};
    const valid_tick = observation.tick === belief.tick + 1;
    const feedback_records = this.offer_spec.visible && valid_tick ? observation.offers.feedback : [];
    for (const feedback of feedback_records) {
      if (feedback.exposed !== true || !feedback.sender_present || !feedback.partner_present ||
          feedback.target_tick !== belief.tick || feedback.id in witnessed) continue;
      const from_sender = feedback.role === 'sender';
      const peer_id = from_sender ? feedback.partner : feedback.sender;
      const action = from_sender ? feedback.partner_action : feedback.sender_action;
      if (action !== null) witnessed[feedback.id] = [from_sender ? 'recipient_join' : 'sender_follow_through', peer_id, action];
    }
    let physical_observation = observation;
    if (Object.keys(witnessed).length) {
      physical_observation = {...observation, shared_task: {...observation.shared_task, last_partner_attempt: null}};
    }
    const updated = super._update(belief, physical_observation, trace), updates = [];
    for (const [offer_id, [kind, peer_id, action]] of Object.entries(witnessed)) {
      const before = this._offer_counts(updated, peer_id, kind), after = [...before];
      if (this.social_learning) {
        after[action === 'lift' ? 0 : 1] += 1;
        const parameters = updated.offer_parameters;
        const categories = {...(parameters[peer_id] ?? {}), [kind]: after};
        updated.offer_parameters = {...parameters, [peer_id]: categories};
      }
      updates.push({kind, offer_id, partner_id: peer_id, action, before, after,
        changed: before[0] !== after[0] || before[1] !== after[1]});
    }
    if (trace !== null && updates.length) {
      trace.offer_updates = updates;
      if (observation.outcome?.action === 'lift') {
        const forecast_update = updates.find(update => update.kind === 'sender_follow_through') ?? updates[0];
        const before = forecast_update.before;
        trace.evidence_probability = before[forecast_update.action === 'lift' ? 0 : 1] / (before[0] + before[1]);
      }
    }
    return updated;
  }
  _legal_actions(location, objects) {
    const actions = super._legal_actions(location, objects);
    return objects !== null && objects._lookahead === 0 && objects._offer.can_offer ? [...actions, 'offer'] : actions;
  }
  _is_due(offer, tick) { return offer !== null && offer.target_tick === tick; }
  _action_log_priors(actions, objects) {
    if (objects === null || !actions.includes('lift')) return super._action_log_priors(actions, objects);
    const transaction = objects._offer;
    if (!this._is_due(transaction.own, transaction.tick)) return super._action_log_priors(actions, objects);
    const normalizer = Math.log(actions.length - 1 + _COMMITMENT_WEIGHT);
    return actions.map(action => (action === 'lift' ? Math.log(_COMMITMENT_WEIGHT) : 0) - normalizer);
  }
  _objects_after(objects, location, action) {
    const updated = super._objects_after(objects, location, action), transaction = objects._offer;
    const tick = transaction.tick;
    let own = transaction.own;
    if (action.startsWith('move:') || (own !== null && this._is_due(own, tick))) own = null;
    else if (action === 'offer') own = {target_tick: tick + this.offer_spec.lead_time, exposed: null};
    return {...updated, _offer: {...transaction, tick: tick + 1, own}};
  }
  _rollout_body_after(body, action, positive, objects) {
    const ordinary = super._rollout_body_after(body, action, positive, objects);
    return action === 'offer' ? {...ordinary, energy: _clip(ordinary.energy - this.offer_spec.offer_cost)} : ordinary;
  }
  _due_expectation(transaction) {
    if (!transaction.visible) return null;
    const tick = transaction.tick;
    let kind;
    if (this._is_due(transaction.partner, tick)) kind = 'sender_follow_through';
    else if (this._is_due(transaction.own, tick) && transaction.own.exposed !== false) {
      if (transaction.own.exposed !== true && tick === transaction.root_tick) return null;
      kind = 'recipient_join';
    } else return null;
    return [transaction.rates[kind].probability, kind];
  }
  _future_lift(belief, objects) {
    const expectation = this._due_expectation(objects._offer);
    if (expectation === null || !objects._pair.co_located) return super._future_lift(belief, objects);
    return expectation[0] * _PRESENCE_PERSISTENCE ** objects._lookahead;
  }
  _forecast(belief, body, policy, rollout, use_memory, objects = null) {
    const forecast = super._forecast(belief, body, policy, rollout, use_memory, objects);
    if (objects === null) return forecast;
    let projected = objects;
    if (policy.includes('lift')) {
      for (let i = 0; i < policy.length; i++) {
        const action = policy[i], step = i + 1;
        if (action === 'lift') {
          forecast.lift = this._forecast_extra_signal(belief, body, action, step, projected);
          break;
        }
        projected = this._objects_after(projected, body.location, action);
        if (action.startsWith('move:')) body = {...body, location: action.slice(5)};
      }
    }
    if (policy[0] === 'offer') this._offer_forecast(forecast, belief, policy, objects);
    return forecast;
  }
  _offer_forecast(forecast, belief, policy, objects) {
    const transaction = objects._offer, lead = this.offer_spec.lead_time;
    const target = transaction.tick + lead, presence = _PRESENCE_PERSISTENCE ** lead;
    const due_lift = policy.length > lead && policy[lead] === 'lift';
    let conditional = transaction.rates.recipient_join.probability;
    if (!transaction.visible) conditional = super._future_lift(belief, {...objects, _lookahead: lead}) / presence;
    forecast.offer = {target_tick: target, lift_step: due_lift ? lead + 1 : null,
      presence_probability: presence, partner_lift_probability: presence * conditional,
      conditional_partner_lift_probability: conditional, visible: transaction.visible};
  }
  plan(belief, observation, options = {}) {
    if (belief.tick < observation.tick) belief = this.update(belief, observation);
    const tick = observation.tick, offers = observation.offers;
    const visible = this.offer_spec.visible && options.use_offer_channel !== false;
    const peer_id = this._local_context(observation).partner_id;
    const learned = this.social_learning && options.use_partner_model !== false;
    const rates = this._rates(belief, visible && learned ? peer_id : null);
    let own = offers.own;
    if (own !== null && !visible) own = {...own, exposed: false};
    const transaction = {tick, root_tick: tick, visible, can_offer: offers.can_offer,
      own, partner: visible ? offers.partner : null, rates};
    const objects = {...observation.objects, _offer: transaction};
    const plan = super.plan(belief, {...observation, objects}, options), prediction = plan.partner_prediction;
    const expectation = this._due_expectation(transaction);
    if (expectation !== null && prediction.co_located) {
      const [probability, kind] = expectation;
      Object.assign(prediction, {probability, conditional_probability: probability, counts: rates[kind].counts, prediction_basis: kind});
    }
    plan.offers = {enabled: true, visible, can_offer: offers.can_offer, own, partner: transaction.partner,
      own_target_due: this._is_due(own, tick), received_target_due: this._is_due(transaction.partner, tick),
      ...rates, prior_counts: [..._PRIOR_COUNTS], own_commitment_log_weight: Math.log(_COMMITMENT_WEIGHT)};
    return plan;
  }
}
