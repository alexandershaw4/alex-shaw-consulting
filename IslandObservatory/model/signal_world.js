/** Optional local readiness marks for the pair island. */
import { PairWorld, _clamp } from './pair_world.js';
const _SIGNALLING = { site: 'tidal_pools', duration: 3, signal_cost: 0.005 };
export class SignalWorld extends PairWorld {
  constructor(options = {}) {
    super(options);
    Object.assign(this.layout, { version: 'signal', signalling: { ..._SIGNALLING } });
  }
  initial() {
    const state = super.initial();
    for (const body of Object.values(state.residents)) Object.assign(body, { ready_until: null, last_signal_feedback: null });
    return state;
  }
  _local(state) {
    return Object.values(state.residents).every(body => body.location === this.layout.signalling.site);
  }
  observe(state, resident) {
    const observation = super.observe(state, resident), body = state.residents[resident];
    const other = this.resident_ids.find(peer => peer !== resident), here = this._local(state);
    const partner_expiry = here ? state.residents[other].ready_until : null;
    observation.signalling = {
      ready: body.ready_until !== null, partner_ready: partner_expiry !== null,
      expires_at: body.ready_until, partner_expires_at: partner_expiry, can_signal: here,
      last_feedback: structuredClone(body.last_signal_feedback),
    };
    return observation;
  }
  _legal(state, resident, action) {
    return action === 'signal' ? this._local(state) : super._legal(state, resident, action);
  }
  _resolve_body(state, next_state, resident, execution, joint) {
    const body = super._resolve_body(state, next_state, resident, execution, joint);
    if (execution.status === 'executed' && execution.action === 'signal') {
      body.energy = _clamp(state.residents[resident].energy - this.layout.settings.energy_drain - this.layout.signalling.signal_cost);
    }
    return body;
  }
  step(state, proposals) {
    const [next_state, executions, interactions] = super.step(state, proposals);
    const signing = this.layout.signalling, site = signing.site;
    const previously_local = this._local(state), still_local = this._local(next_state);
    for (const resident of this.resident_ids) {
      const other = this.resident_ids.find(peer => peer !== resident);
      const body = next_state.residents[resident], before = state.residents[resident], peer_before = state.residents[other];
      const action = proposals[resident], performed = executions[resident].status === 'executed';
      let expiry = before.ready_until, feedback = null;
      if (previously_local) {
        const partner_ready = peer_before.ready_until !== null;
        feedback = { partner_id: other, partner_action: proposals[other], own_ready: expiry !== null,
          partner_ready, own_action: action, exposed: partner_ready };
      }
      if (action === 'signal' && performed) {
        expiry = state.tick + signing.duration;
        const receivers = still_local ? [other] : [];
        interactions.push({ type: 'readiness_signal', site, sender: resident, receivers,
          participants: [resident, ...receivers], delivered: receivers.length > 0,
          expires_at: expiry, energy_cost: signing.signal_cost });
      } else if (expiry !== null) {
        let reason = null;
        if (body.location !== site) reason = 'left';
        else if (action === 'lift' && performed) reason = 'lift';
        else if (next_state.tick > expiry) reason = 'expired';
        if (reason !== null) {
          interactions.push({ type: 'readiness_cleared', site, sender: resident, participants: [resident], reason, expires_at: expiry });
          expiry = null;
        }
      }
      Object.assign(body, { ready_until: expiry, last_signal_feedback: feedback });
    }
    return [next_state, executions, interactions];
  }
}
