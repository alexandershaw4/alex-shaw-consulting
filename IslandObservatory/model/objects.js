/** Ordered workshop objects and the simulator's hidden response rates.
 * Direct port of Island Observatory 0.7.0; rates are not supplied to the agent.
 */
export const WORKSHOP_OBJECTS = {
  items: {shell: {label: 'Shell', origin: 'driftwood_cove'}, wood: {label: 'Driftwood', origin: 'driftwood_cove'}, stone: {label: 'Basalt stone', origin: 'basalt_arch'}},
  surfaces: ['driftwood_cove', 'basalt_arch'], capacity: 2, rest_gain: 0.32,
};

const response = {
  driftwood_cove: {
    tap: {'shell': .58, 'wood': .21, 'stone': .30, 'shell,wood': .33, 'wood,shell': .82, 'shell,stone': .52, 'stone,shell': .90, 'wood,stone': .40, 'stone,wood': .25},
    rest: {'shell': .16, 'wood': .73, 'stone': .25, 'shell,wood': .86, 'wood,shell': .23, 'shell,stone': .16, 'stone,shell': .22, 'wood,stone': .41, 'stone,wood': .94},
  },
  basalt_arch: {
    tap: {'shell': .49, 'wood': .20, 'stone': .73, 'shell,wood': .25, 'wood,shell': .66, 'shell,stone': .76, 'stone,shell': .96, 'wood,stone': .42, 'stone,wood': .28},
    rest: {'shell': .11, 'wood': .55, 'stone': .29, 'shell,wood': .76, 'wood,shell': .17, 'shell,stone': .35, 'stone,shell': .10, 'wood,stone': .28, 'stone,wood': .83},
  },
};

export function initial_objects(spec) {
  return {carried: null, loose: Object.fromEntries(Object.entries(spec.items).map(([item, entry]) => [item, entry.origin])), arrangements: Object.fromEntries(spec.surfaces.map(surface => [surface, []]))};
}
export function is_object_action(action) { return action.startsWith('take:') || ['place', 'tap', 'rest'].includes(action); }
export function object_actions(spec, object_state, location) {
  if (!spec.surfaces.includes(location)) return [];
  const arrangement = object_state.arrangements[location], actions = [];
  if (object_state.carried == null) {
    const top = arrangement.length ? arrangement.at(-1) : null;
    for (const item of Object.keys(spec.items)) if (object_state.loose[item] === location || item === top) actions.push('take:' + item);
  } else if (arrangement.length < spec.capacity) actions.push('place');
  if (arrangement.length) actions.push('tap', 'rest');
  return actions;
}
export function apply_object_action(spec, object_state, location, action) {
  if (!is_object_action(action)) return object_state;
  if (!object_actions(spec, object_state, location).includes(action)) throw new Error(`Cannot ${action} at ${location} in this object state`);
  if (['tap', 'rest'].includes(action)) return object_state;
  let carried = object_state.carried;
  const loose = {...object_state.loose}, arrangements = Object.fromEntries(Object.entries(object_state.arrangements).map(([surface, arrangement]) => [surface, [...arrangement]]));
  if (action === 'place') { arrangements[location].push(carried); carried = null; }
  else {
    carried = action.slice(5);
    if (Object.hasOwn(loose, carried)) delete loose[carried]; else arrangements[location].pop();
  }
  return {carried, loose, arrangements};
}
export function arrangement_key(location, action, arrangement) { return `${location}:${action}:${arrangement.join(',')}`; }
export function object_outcome_probability(location, action, arrangement) {
  const value = response[location]?.[action]?.[arrangement.join(',')];
  if (value === undefined) throw new Error('Unknown workshop arrangement');
  return value;
}
