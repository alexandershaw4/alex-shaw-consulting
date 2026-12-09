/** Shared tactile/auditory workshop and private bodily restlessness. */
import { OfferWorld } from './offer_world.js';
import { _clamp, _rng } from './pair_world.js';
export const _PLAY_ACTIONS = ['turn', 'tap_soft', 'tap_firm', 'listen'];
export const _PLAY = { site: 'driftwood_cove', actions: [..._PLAY_ACTIONS], restlessness_drift: 0.035,
  settle_gain: 0.22, restlessness_target: 0.40, fidget_cost: 0 };
const _TAP_RESPONSE = {
  tap_soft: {
    shell: { up: [0.75, 0.65], down: [0.28, 0.41] },
    wood: { up: [0.25, 0.56], down: [0.53, 0.73] },
    stone: { up: [0.43, 0.43], down: [0.64, 0.58] },
  },
  tap_firm: {
    shell: { up: [0.88, 0.40], down: [0.48, 0.57] },
    wood: { up: [0.48, 0.38], down: [0.67, 0.52] },
    stone: { up: [0.77, 0.60], down: [0.45, 0.41] },
  },
};
const _SUPPORT = { shell: [0.02, -0.05], wood: [-0.05, 0.06], stone: [0.08, -0.02] };
export function play_orientation(before_stack, after_stack, orientation, action) {
  if (!after_stack.length) return null;
  if (!before_stack.length || after_stack.at(-1) !== before_stack.at(-1)) return 'up';
  if (action === 'turn') return orientation === 'down' ? 'up' : 'down';
  return orientation;
}
export function _response(action, arrangement, orientation, context) {
  if (action === 'turn') return [null, orientation === 'up' ? 0.44 : 0.55];
  if (action === 'listen') return context === 'wet' ? [0.73, 0.51] : [0.40, 0.39];
  let [tone, settle] = _TAP_RESPONSE[action][arrangement.at(-1)][orientation];
  if (arrangement.length > 1) {
    const [tone_shift, settle_shift] = _SUPPORT[arrangement.at(-2)];
    tone += tone_shift; settle += settle_shift;
  }
  return [_clamp(tone), _clamp(settle)];
}
export class PlayWorld extends OfferWorld {
  constructor({ seed = 14, context_schedule = null, start_together = false, offers_visible = true, settling = true } = {}) {
    super({ seed, context_schedule, start_together, offers_visible });
    Object.assign(this.layout, { version: 'play', play: { ...structuredClone(_PLAY), settling } });
  }
  initial() {
    const state = super.initial();
    state.play = { orientation: null,
      restlessness: Object.fromEntries(this.resident_ids.map(resident => [resident, 0.45])),
      feedback: Object.fromEntries(this.resident_ids.map(resident => [resident, null])) };
    return state;
  }
  observe(state, resident) {
    const observation = super.observe(state, resident), play = state.play;
    observation.play = { restlessness: play.restlessness[resident],
      orientation: observation.visible.includes(this.layout.play.site) ? play.orientation : null,
      feedback: structuredClone(play.feedback[resident]) };
    return observation;
  }
  _legal(state, resident, action) {
    if (_PLAY_ACTIONS.includes(action)) {
      const site = this.layout.play.site, present = state.residents[resident].location === site;
      return present && (action === 'listen' || state.objects.arrangements[site].length > 0);
    }
    return super._legal(state, resident, action);
  }
  _resolve_body(state, next_state, resident, execution, joint) {
    const body = super._resolve_body(state, next_state, resident, execution, joint);
    if (execution.status === 'executed' && _PLAY_ACTIONS.includes(execution.action)) body.energy = _clamp(body.energy - this.layout.play.fidget_cost);
    return body;
  }
  step(state, proposals) {
    const [next_state, executions, interactions] = super.step(state, proposals);
    const settings = this.layout.play, site = settings.site;
    const stack = state.objects.arrangements[site], previous = state.play;
    const feedback = {}, restlessness = {};
    let turns = 0;
    for (const [resident, execution] of Object.entries(executions)) {
      const action = execution.action;
      let settled = false;
      feedback[resident] = null;
      if (execution.status === 'executed' && _PLAY_ACTIONS.includes(action)) {
        const [tone_chance, settle_chance] = _response(action, stack, previous.orientation, state.context);
        const draw = _rng(next_state, `${resident}:play`), tone_draw = draw.random(), settle_draw = draw.random();
        settled = settle_draw < settle_chance;
        feedback[resident] = { action, site, arrangement: [...stack], orientation: previous.orientation,
          tone: tone_chance === null ? null : tone_draw < tone_chance, settled };
        if (action === 'turn') turns++;
      }
      restlessness[resident] = _clamp(previous.restlessness[resident] + settings.restlessness_drift - (settled ? settings.settle_gain : 0));
    }
    const next_stack = next_state.objects.arrangements[site];
    const orientation = play_orientation(stack, next_stack, previous.orientation, turns % 2 ? 'turn' : 'wait');
    next_state.play = { orientation, restlessness, feedback };
    return [next_state, executions, interactions];
  }
}
