/** Local invitations for a particular future joint-lift decision. */
import { PairWorld, _clamp } from './pair_world.js';
export class OfferWorld extends PairWorld {
  constructor({ seed = 14, context_schedule = null, start_together = false, offers_visible = true } = {}) {
    super({ seed, context_schedule, start_together });
    Object.assign(this.layout, { version: 'offer', offers: {
      site: this.layout.shared_task.site, lead_time: 2, offer_cost: 0.005, visible: offers_visible,
    } });
  }
  initial() {
    const state = super.initial();
    Object.assign(state, { offers: {}, offer_feedback: Object.fromEntries(this.resident_ids.map(resident => [resident, []])) });
    return state;
  }
  _other(resident) { return this.resident_ids.find(other => other !== resident); }
  _local(state, resident) { return state.residents[resident].location === this.layout.offers.site; }
  static _active_own(state, resident) {
    return Object.values(state.offers).find(offer => offer.sender === resident && offer.sender_abandoned_tick === null) ?? null;
  }
  _active_own(state, resident) { return OfferWorld._active_own(state, resident); }
  static _record(offer) {
    return Object.fromEntries(['id', 'sender', 'partner', 'site', 'created_tick', 'target_tick'].map(key => [key, offer[key]]));
  }
  _record(offer) { return OfferWorld._record(offer); }
  _received_action(action, seen) { return action === 'offer' && !seen ? 'wait' : action; }
  observe(state, resident) {
    const observation = super.observe(state, resident), own = this._active_own(state, resident);
    const peer_offer = Object.values(state.offers).find(offer => offer.partner === resident && offer.first_exposed_tick !== null) ?? null;
    const seen_last_send = peer_offer !== null && peer_offer.created_tick === state.tick - 1;
    const partner = observation.partner;
    if (partner !== null) partner.last_action = this._received_action(partner.last_action, seen_last_send);
    const feedback = observation.shared_task.last_partner_attempt;
    if (feedback !== null) feedback.action = this._received_action(feedback.action, seen_last_send);
    observation.offers = {
      visible: this.layout.offers.visible,
      can_offer: own === null && this.resident_ids.every(agent => this._local(state, agent)),
      own: own === null ? null : { ...this._record(own), exposed: own.first_exposed_tick !== null },
      partner: peer_offer === null ? null : { ...this._record(peer_offer), exposed: true },
      feedback: structuredClone(state.offer_feedback[resident]),
    };
    return observation;
  }
  _legal(state, resident, action) {
    if (action === 'offer') return this._active_own(state, resident) === null && this.resident_ids.every(agent => this._local(state, agent));
    return super._legal(state, resident, action);
  }
  _resolve_body(state, next_state, resident, execution, joint) {
    const body = super._resolve_body(state, next_state, resident, execution, joint);
    if (execution.status === 'executed' && execution.action === 'offer') {
      body.energy = _clamp(state.residents[resident].energy - this.layout.settings.energy_drain - this.layout.offers.offer_cost);
    }
    return body;
  }
  _offer_event(kind, offer) {
    return { type: kind, ...this._record(offer), visible: this.layout.offers.visible,
      participants: [offer.sender, offer.partner], exposed: offer.first_exposed_tick !== null,
      first_exposed_tick: offer.first_exposed_tick };
  }
  _track_departures(offer, next_state) {
    for (const role of ['sender', 'partner']) {
      const key = `${role}_abandoned_tick`;
      if (offer[key] === null && !this._local(next_state, offer[role])) offer[key] = next_state.tick;
    }
  }
  _resolve_offer(offer, state, executions, feedback, sent) {
    const sender = offer.sender, partner = offer.partner;
    const sender_local = this._local(state, sender), partner_local = this._local(state, partner);
    const sender_action = executions[sender].action, partner_action = executions[partner].action;
    const sender_lift = sender_action === 'lift' && executions[sender].status === 'executed';
    const partner_lift = partner_action === 'lift' && executions[partner].status === 'executed';
    const result = { ...this._offer_event('lift_offer_resolved', offer), sender_action, partner_action,
      sender_lift, partner_lift, joint: sender_lift && partner_lift,
      sender_present: sender_local, partner_present: partner_local,
      sender_abandoned: offer.sender_abandoned_tick !== null, partner_abandoned: offer.partner_abandoned_tick !== null,
      sender_abandoned_tick: offer.sender_abandoned_tick, partner_abandoned_tick: offer.partner_abandoned_tick };
    const local = { ...this._record(offer), role: 'sender', exposed: result.exposed,
      sender_action: sender_local ? sender_action : null, partner_action: partner_local ? partner_action : null,
      sender_present: sender_local, partner_present: partner_local };
    const observed_sends = new Set(Object.entries(sent).filter(([, record]) => record.first_exposed_tick !== null).map(([agent]) => agent));
    const abandoned = offer.sender_abandoned_tick;
    if (sender_local && (abandoned === null || abandoned > state.tick)) {
      const heard = this._received_action(local.partner_action, observed_sends.has(partner));
      feedback[sender].push({ ...local, partner_action: heard });
    }
    if (partner_local && result.exposed) {
      const heard = this._received_action(local.sender_action, observed_sends.has(sender));
      feedback[partner].push({ ...local, role: 'receiver', sender_action: heard });
    }
    return result;
  }
  step(state, proposals) {
    const [next_state, executions, interactions] = super.step(state, proposals);
    const offers = this.layout.offers, pending = {}, sent = {};
    const feedback = Object.fromEntries(this.resident_ids.map(resident => [resident, []]));
    for (const [resident, execution] of Object.entries(executions)) {
      if (execution.status !== 'executed' || execution.action !== 'offer') continue;
      const other = this._other(resident), created = state.tick;
      const exposed = offers.visible && this._local(next_state, other);
      const offer = { id: `${resident}:${created}`, sender: resident, partner: other, site: offers.site,
        created_tick: created, target_tick: created + offers.lead_time,
        first_exposed_tick: exposed ? next_state.tick : null, sender_abandoned_tick: null, partner_abandoned_tick: null };
      this._track_departures(offer, next_state);
      sent[resident] = offer; pending[offer.id] = offer;
      interactions.push({ ...this._offer_event('lift_offer', offer), energy_cost: offers.offer_cost });
    }
    for (const [key, previous] of Object.entries(state.offers)) {
      const offer = { ...previous };
      this._track_departures(offer, next_state);
      if (offer.target_tick === state.tick) {
        interactions.push(this._resolve_offer(offer, state, executions, feedback, sent));
        continue;
      }
      if (offers.visible && offer.first_exposed_tick === null && offer.sender_abandoned_tick === null && this._local(next_state, offer.partner)) {
        offer.first_exposed_tick = next_state.tick;
        interactions.push(this._offer_event('lift_offer_exposed', offer));
      }
      pending[key] = offer;
    }
    Object.assign(next_state, { offers: pending, offer_feedback: feedback });
    return [next_state, executions, interactions];
  }
}
