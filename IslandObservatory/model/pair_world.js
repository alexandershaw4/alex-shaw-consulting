/** Simultaneous two-resident island dynamics and resident-specific observations. */
import { Random } from './random.js';
import { is_object_action, object_actions, object_outcome_probability } from './objects.js';
import { Island } from './world.js';

export const _RESIDENTS = [
  { id: 'amber', label: 'Amber', appearance: 'amber' },
  { id: 'moss', label: 'Moss', appearance: 'moss' },
];
export const _SHARED_TASK = {
  site: 'tidal_pools', label: 'Shellfish cover', lift_gain: 0.58,
  lift_cost: 0.055, braced_lift_cost: 0.012, brace_cost: 0.015,
};
const _RESOURCE_ACTIONS = { water: 'drink', food: 'forage' };
export const _clamp = reserve => Math.min(1, Math.max(0, reserve));
export const _object_view = (objects, resident) => ({ ...objects, carried: objects.carried[resident] });
export function _rng(state, purpose) {
  const key = state.rng;
  return new Random(`${key.seed}:${key.counter}:pair:${purpose}`);
}

export class PairWorld {
  constructor({ seed = 14, context_schedule = null, start_together = false } = {}) {
    this._island = new Island({ seed, context_schedule, layout_version: 'workshop' });
    this.start_together = start_together;
    this.resident_ids = _RESIDENTS.map(r => r.id);
    this.layout = {
      ...this._island.layout, version: 'pair', residents: structuredClone(_RESIDENTS),
      shared_task: { ..._SHARED_TASK },
    };
  }
  initial() {
    const island = this._island.initial();
    const site = this.layout.shared_task.site;
    const starts = Object.fromEntries(this.resident_ids.map(id => [id, site]));
    let energy = 0.42, hydration = 0.82;
    if (!this.start_together) {
      starts.amber = island.location;
      energy = island.energy; hydration = island.hydration;
    }
    return {
      tick: island.tick, context: island.context, availability: island.availability, rng: island.rng,
      residents: Object.fromEntries(this.resident_ids.map(id => [id, {
        location: starts[id], energy, hydration, cue: null, outcome: null, contention: null,
        last_action: null, last_location: null, braced: false,
      }])),
      objects: { ...island.objects, carried: Object.fromEntries(this.resident_ids.map(id => [id, null])) },
    };
  }
  observe(state, resident) {
    const body = state.residents[resident];
    const partner_id = this.resident_ids.find(id => id !== resident);
    const partner = state.residents[partner_id];
    const visible = this._island._visibility[body.location];
    const visible_before = this._island._visibility[body.last_location] ?? [];
    let partner_observation = null;
    if (visible.includes(partner.location)) {
      partner_observation = {
        id: partner_id, location: partner.location, braced: partner.braced,
        last_action: visible_before.includes(partner.last_location) ? partner.last_action : null,
      };
    }
    const objects = state.objects;
    const site = this.layout.shared_task.site;
    return {
      tick: state.tick, location: body.location, energy: body.energy, hydration: body.hydration,
      visible: [...visible], cue: body.cue, outcome: structuredClone(body.outcome),
      contention: structuredClone(body.contention), partner: partner_observation,
      shared_task: {
        site, can_brace: body.location === site,
        can_lift: body.location === site && partner.location === site,
        braced: body.braced,
        last_partner_attempt: body.last_location === site && partner.last_location === site
          ? { id: partner_id, action: partner.last_action } : null,
      },
      objects: {
        carried: objects.carried[resident],
        loose: Object.fromEntries(Object.entries(objects.loose).filter(([, location]) => visible.includes(location))),
        arrangements: Object.fromEntries(Object.entries(objects.arrangements).map(([location, arrangement]) => [location, visible.includes(location) ? [...arrangement] : []])),
        visible_surfaces: Object.keys(objects.arrangements).filter(location => visible.includes(location)),
      },
    };
  }
  _legal(state, resident, action) {
    const location = state.residents[resident].location;
    if (action === 'wait') return true;
    if (action.startsWith('move:')) return this._island._neighbors[location].has(action.slice(5));
    if (action === 'look') return this.layout.look_sites.includes(location);
    const site = this.layout.shared_task.site;
    if (action === 'brace') return location === site;
    if (action === 'lift') return Object.values(state.residents).every(body => body.location === site);
    if (is_object_action(action)) {
      return object_actions(this.layout.objects, _object_view(state.objects, resident), location).includes(action);
    }
    return action === _RESOURCE_ACTIONS[this.layout.landmarks[location].kind];
  }
  _advance_ecology(state) {
    const first = this.resident_ids[0], body = state.residents[first];
    const advanced = this._island.step({
      tick: state.tick, context: state.context, availability: state.availability, rng: state.rng,
      location: body.location, energy: body.energy, hydration: body.hydration,
      objects: _object_view(state.objects, first),
    }, 'wait');
    return Object.fromEntries(['tick', 'context', 'availability', 'rng'].map(key => [key, advanced[key]]));
  }
  _resolve_claims(state, next_state, executions) {
    const claims = new Map(), objects = state.objects;
    for (const [resident, execution] of Object.entries(executions)) {
      if (execution.status !== 'executed') continue;
      const action = execution.action, site = state.residents[resident].location;
      if (action.startsWith('take:') || action === 'place' ||
          (['drink', 'forage'].includes(action) && next_state.availability[site])) {
        const key = JSON.stringify([site, action]);
        if (!claims.has(key)) claims.set(key, { site, action, claimants: [] });
        claims.get(key).claimants.push(resident);
      }
    }
    const interactions = [], placement_order = {};
    const ordered_claims = [...claims.values()].sort((a, b) => a.site < b.site ? -1 : a.site > b.site ? 1 : a.action < b.action ? -1 : a.action > b.action ? 1 : 0);
    for (const { site, action, claimants } of ordered_claims) {
      const capacity = action === 'place' ? this.layout.objects.capacity - objects.arrangements[site].length : 1;
      const ordered = [...claimants].sort();
      if (ordered.length > 1) _rng(next_state, `${site}:${action}`).shuffle(ordered);
      const winners = ordered.slice(0, capacity), losers = ordered.slice(capacity);
      if (action === 'place') placement_order[site] = winners;
      for (const resident of losers) executions[resident].status = 'contested';
      if (losers.length) interactions.push({ type: 'contention', site, action, participants: [...claimants].sort(), winners, losers });
    }
    return [interactions, placement_order];
  }
  _update_objects(state, executions, placement_order) {
    const objects = structuredClone(state.objects);
    for (const [resident, execution] of Object.entries(executions)) {
      const action = execution.action;
      if (execution.status !== 'executed' || !action.startsWith('take:')) continue;
      const site = state.residents[resident].location, item = action.slice(5);
      if (Object.hasOwn(objects.loose, item)) delete objects.loose[item];
      else objects.arrangements[site].pop();
      objects.carried[resident] = item;
    }
    for (const [site, residents] of Object.entries(placement_order)) {
      for (const resident of residents) {
        objects.arrangements[site].push(objects.carried[resident]);
        objects.carried[resident] = null;
      }
    }
    return objects;
  }
  _resolve_body(state, next_state, resident, execution, joint) {
    const body = state.residents[resident];
    let location = body.location;
    const settings = this.layout.settings, landmarks = this.layout.landmarks, shared_task = this.layout.shared_task;
    let energy = body.energy - settings.energy_drain, hydration = body.hydration - settings.hydration_drain;
    const action = execution.action, performed = execution.status === 'executed';
    let cue = null, outcome = null, contention = null;
    if (execution.status === 'contested') {
      contention = { action, site: location };
    } else if (performed && action.startsWith('move:')) {
      location = action.slice(5);
      const climb = landmarks[location].position[1] - landmarks[body.location].position[1];
      energy -= settings.move_energy + settings.climb_energy * Math.max(0, climb);
    } else if (performed && action === 'look') {
      const targets = this._island._look_targets[location];
      if (targets.every(site => this._island._visibility[location].includes(site))) {
        cue = next_state.context;
        if (_rng(next_state, `${resident}:cue`).random() >= settings.look_accuracy) cue = cue === 'wet' ? 'dry' : 'wet';
      }
    } else if (performed && ['drink', 'forage'].includes(action)) {
      const success = next_state.availability[location];
      outcome = { action, site: location, success };
      if (success && action === 'drink') hydration += settings.drink_gain;
      if (success && action === 'forage') energy += settings.food_gain;
    } else if (performed && ['tap', 'rest'].includes(action)) {
      const arrangement = state.objects.arrangements[location];
      const probability = object_outcome_probability(location, action, arrangement);
      const success = _rng(next_state, `${resident}:workshop`).random() < probability;
      outcome = { action, site: location, success, arrangement: [...arrangement] };
      if (success && action === 'rest') energy += this.layout.objects.rest_gain;
    } else if (performed && action === 'brace') {
      energy -= shared_task.brace_cost;
    } else if (performed && action === 'lift') {
      energy -= shared_task[body.braced ? 'braced_lift_cost' : 'lift_cost'];
      if (joint) energy += shared_task.lift_gain;
      outcome = { action, site: location, success: joint, joint };
    }
    return { location, energy: _clamp(energy), hydration: _clamp(hydration), cue, outcome, contention,
      last_action: action, last_location: body.location, braced: performed && action === 'brace' };
  }
  step(state, proposals) {
    const keys = Object.keys(proposals).sort();
    if (keys.length !== this.resident_ids.length || keys.some((key, index) => key !== [...this.resident_ids].sort()[index])) {
      throw new Error('Supply exactly one action per resident');
    }
    if (Object.values(proposals).some(action => typeof action !== 'string')) throw new Error('Each resident action must be a string');
    const executions = Object.fromEntries(this.resident_ids.map(resident => [resident, {
      action: proposals[resident], status: this._legal(state, resident, proposals[resident]) ? 'executed' : 'invalid',
    }]));
    const next_state = this._advance_ecology(state);
    const [interactions, placement_order] = this._resolve_claims(state, next_state, executions);
    const lifters = Object.entries(executions).filter(([, execution]) => execution.status === 'executed' && execution.action === 'lift').map(([resident]) => resident);
    const joint = lifters.length === 2;
    if (lifters.length) interactions.push({ type: joint ? 'joint_lift' : 'solo_lift', site: this.layout.shared_task.site, participants: lifters, success: joint });
    next_state.objects = this._update_objects(state, executions, placement_order);
    next_state.residents = {};
    for (const [resident, execution] of Object.entries(executions)) {
      const body = this._resolve_body(state, next_state, resident, execution, joint);
      next_state.residents[resident] = body;
      execution.cue = body.cue;
      execution.outcome = structuredClone(body.outcome);
      if (body.contention !== null) execution.contention = { ...body.contention };
    }
    return [next_state, executions, interactions];
  }
}
