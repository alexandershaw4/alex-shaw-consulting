/** Workshop exploration, learned sensory outcomes and persistent project memory. */
import { Body, Rollout, _beta_predictive, _clip, _entropy } from './agent.js';
import { arrangement_key } from './objects.js';
import { OfferAgent } from './offer_agent.js';
import { play_orientation } from './play_world.js';
const _TESTS = ['tap_soft', 'tap_firm'];
const _PRIOR = [1, 1];
const _PROJECT_WEIGHT = 1.5;
const _SETTLING_WEIGHT = 0.45;
const same = (a, b) => a.length === b.length && a.every((value, i) => value === b[i]);
export function PlayBody(location, energy, hydration, restlessness, settling) {
  return {location, energy, hydration, restlessness, settling};
}

export class PlayAgent extends OfferAgent {
  constructor(layout, options = {}) {
    super(layout, options);
    this.play_spec = layout.play;
    this.play_site = this.play_spec.site;
    this.play_actions = [...this.play_spec.actions];
    this.object_epistemic = options.object_epistemic ?? true;
  }
  initial() {
    return {...super.initial(), play_parameters: {}, tone_features: {}, project: null, project_status: null};
  }
  _test_key(action, arrangement, orientation) {
    if (action === 'listen') return arrangement_key(this.play_site, 'listen:none', []);
    return arrangement_key(this.play_site, `${action}:${orientation || 'none'}`, arrangement);
  }
  _feature(action, arrangement, orientation) {
    if (action === 'listen') return 'listen';
    const top = arrangement.length ? arrangement.at(-1) : 'empty';
    return `${action}:${top}:${orientation || 'none'}`;
  }
  _row(before, effective) {
    const [mean, expected_entropy] = _beta_predictive(...effective, 0, 0);
    return {counts: before, effective_counts: [...effective], probability: mean,
      sd: Math.sqrt(mean * (1 - mean) / (effective[0] + effective[1] + 1)),
      information: Math.max(0, _entropy(mean) - expected_entropy)};
  }
  _profile(belief, action, arrangement, orientation) {
    const key = this._test_key(action, arrangement, orientation);
    const learned = belief.play_parameters[key] ?? {};
    const calming_counts = [...(learned.calming ?? _PRIOR)];
    let tone = null;
    if (action !== 'turn') {
      const tone_counts = [...(learned.tone ?? _PRIOR)];
      const pooled = belief.tone_features[this._feature(action, arrangement, orientation)] ?? _PRIOR;
      const additional = [pooled[0] - tone_counts[0], pooled[1] - tone_counts[1]];
      const total = additional[0] + additional[1], strength = Math.min(total, 2);
      const effective = total ? tone_counts.map((count, i) => count + strength * additional[i] / total) : [...tone_counts];
      tone = this._row(tone_counts, effective);
    }
    const calming = this._row(calming_counts, [...calming_counts]);
    return {key, action, arrangement: [...arrangement], orientation, tone, calming};
  }
  _record_probe(belief, profile, tone, settled) {
    const {key, action, arrangement, orientation} = profile;
    const updated_counts = {...(belief.play_parameters[key] ?? {})};
    let features = belief.tone_features;
    const updates = [];
    for (const [kind, outcome] of [['tone', tone], ['calming', settled]]) {
      if (outcome === null) continue;
      const before = [...(updated_counts[kind] ?? _PRIOR)], after = [...before];
      if (this.learning) {
        const index = outcome ? 0 : 1;
        after[index] += 1;
        updated_counts[kind] = after;
        if (kind === 'tone') {
          const feature = this._feature(action, arrangement, orientation);
          const pooled = [...(features[feature] ?? _PRIOR)];
          pooled[index] += 1;
          features = {...features, [feature]: pooled};
        }
      }
      updates.push({kind, key, action, arrangement, orientation, outcome, before, after,
        changed: before[0] !== after[0] || before[1] !== after[1]});
    }
    if (!this.learning) return [belief, updates];
    return [{...belief, play_parameters: {...belief.play_parameters, [key]: updated_counts}, tone_features: features}, updates];
  }
  _workshop_information(profile) {
    return profile.calming.information + (profile.tone !== null ? profile.tone.information : 0);
  }
  _matches(project, arrangement, orientation) {
    return same(project.arrangement, arrangement) && project.orientation === orientation;
  }
  _update_project(belief, observation, trace) {
    const observed = observation.play, at_site = observation.location === this.play_site;
    const visible = at_site || observation.visible.includes(this.play_site);
    const arrangement = observation.objects.arrangements[this.play_site];
    const {orientation, feedback} = observed;
    let project = belief.project, status = belief.project_status, event = null, reason = null;
    if (project !== null) {
      if (feedback && feedback.action === project.action && this._matches(project, feedback.arrangement, feedback.orientation)) {
        event = 'completed'; reason = 'matching probe observed';
      } else if (visible && !this._matches(project, arrangement, orientation)) {
        event = 'abandoned'; reason = 'visible arrangement or orientation changed';
      } else if (at_site && status === 'paused') {
        event = 'resumed'; reason = 'returned to the workshop';
      } else if (!at_site && status === 'active') {
        event = 'paused'; reason = 'left the workshop';
      }
      let next_project;
      if (event === 'completed' || event === 'abandoned') { next_project = null; status = null; }
      else { next_project = project; status = at_site ? 'active' : 'paused'; }
      if (event && trace !== null) trace.project_update = {event, reason, project};
      project = next_project;
    }
    if (feedback && feedback.action === 'turn' && at_site && arrangement.length &&
        same(arrangement, feedback.arrangement) && orientation !== feedback.orientation) {
      const profiles = _TESTS.map(action => this._profile(belief, action, arrangement, orientation));
      const target = profiles.reduce((best, row) => this._workshop_information(row) > this._workshop_information(best) ? row : best);
      project = {site: this.play_site, arrangement: [...arrangement], orientation,
        action: target.action, created_tick: observation.tick - 1, motivation: 'reduce test uncertainty'};
      status = 'active';
      if (trace !== null) {
        if (event !== null) trace.previous_project_update = trace.project_update;
        trace.project_update = {event: 'started', reason: 'observed turn changed orientation', project};
      }
    }
    return {...belief, project, project_status: status};
  }
  _update(belief, observation, trace = null) {
    let updated = super._update(belief, observation, trace);
    if (observation.tick <= belief.tick) return updated;
    const feedback = observation.play.feedback;
    if (feedback !== null) {
      const profile = {action: feedback.action, arrangement: feedback.arrangement, orientation: feedback.orientation};
      profile.key = this._test_key(profile.action, profile.arrangement, profile.orientation);
      let updates;
      [updated, updates] = this._record_probe(updated, profile, feedback.tone, feedback.settled);
      if (trace !== null) trace.play_updates = updates;
    }
    return this.memory ? this._update_project(updated, observation, trace) : updated;
  }
  _legal_actions(location, objects) {
    const actions = super._legal_actions(location, objects);
    if (location !== this.play_site || objects === null) return actions;
    return objects.arrangements[this.play_site].length ? [...actions, ...this.play_actions] : [...actions, 'listen'];
  }
  _action_log_priors(actions, objects) {
    const priors = super._action_log_priors(actions, objects);
    const project = objects !== null ? objects._play.project : null;
    if (project === null || !actions.includes(project.action)) return priors;
    const normalizer = Math.log(actions.length - 1 + _PROJECT_WEIGHT);
    return actions.map(action => (action === project.action ? Math.log(_PROJECT_WEIGHT) : 0) - normalizer);
  }
  _objects_after(objects, location, action) {
    const updated = super._objects_after(objects, location, action), play = objects._play;
    const before = objects.arrangements[this.play_site], after = updated.arrangements[this.play_site];
    const orientation = play_orientation(before, after, play.orientation, action);
    let project = play.project;
    if (project !== null && (!this._matches(project, after, orientation) || action === project.action)) project = null;
    return {...updated, _play: {...play, orientation, project}};
  }
  _planning_body(observation, objects) {
    const ordinary = super._planning_body(observation, objects);
    return PlayBody(ordinary.location, ordinary.energy, ordinary.hydration, observation.play.restlessness, objects._play.settling);
  }
  _rollout_body_after(body, action, positive, objects) {
    const ordinary_body = Body(body.location, body.energy, body.hydration);
    let ordinary = super._rollout_body_after(ordinary_body, action, positive, objects);
    let restlessness = body.restlessness + this.play_spec.restlessness_drift;
    if (this.play_actions.includes(action)) {
      ordinary = {...ordinary, energy: _clip(ordinary.energy - this.play_spec.fidget_cost)};
      if (positive) restlessness -= this.play_spec.settle_gain;
    }
    return PlayBody(ordinary.location, ordinary.energy, ordinary.hydration, _clip(restlessness), body.settling);
  }
  _settling_cost(body) {
    if (!body.settling) return 0;
    const target = this.play_spec.restlessness_target;
    const excess = Math.max(0, (body.restlessness - target) / (1 - target));
    return _SETTLING_WEIGHT * excess ** 2 + 0.025 * body.restlessness ** 2;
  }
  _preference_cost(body) { return super._preference_cost(body) + this._settling_cost(body); }
  _object_information_enabled(objects) { return objects._play.object_epistemic; }
  _rollout(belief, body, policy, use_memory, use_epistemic = null, objects = null) {
    if (policy.length === 0 || !this.play_actions.includes(policy[0]))
      return super._rollout(belief, body, policy, use_memory, use_epistemic, objects);
    const action = policy[0], remaining = policy.slice(1), tick = belief.tick + 1;
    const dry = this._context_prior(belief, tick), play = objects._play;
    const profile = this._profile(belief, action, objects.arrangements[this.play_site], play.orientation);
    const calming = profile.calming.probability, tone = profile.tone;
    const tone_outcomes = tone === null ? [[null, 1]] : [[true, tone.probability], [false, 1 - tone.probability]];
    const credit = use_epistemic === null ? this.epistemic : use_epistemic;
    const information = this.learning && credit && play.object_epistemic ? this._workshop_information(profile) : 0;
    const following_objects = this._objects_after(objects, body.location, action);
    const following_belief = this._assimilate(belief, tick, dry, {use_memory});
    const totals = Object.fromEntries(Rollout._fields.map(field => [field, 0]));
    for (const field of ['parameter_information', 'object_information', 'play_information']) totals[field] = information;
    for (const [settled, calm_mass] of [[true, calming], [false, 1 - calming]]) {
      const following_body = this._rollout_body_after(body, action, settled, objects);
      for (const [rang, tone_mass] of tone_outcomes) {
        const probability = calm_mass * tone_mass;
        const [learned] = this._record_probe(following_belief, profile, rang, settled);
        const future = this._rollout(learned, following_body, remaining, use_memory, use_epistemic, following_objects);
        totals.preference_cost += probability * this._preference_cost(following_body);
        totals.settling_cost += probability * this._settling_cost(following_body);
        for (const field of Rollout._fields) {
          if (field !== 'hydration_ok' || following_body.hydration >= this.settings.healthy_hydration)
            totals[field] += probability * future[field];
        }
      }
    }
    return Rollout(totals);
  }
  _alternative_fields(rollout) {
    return {settling_cost: rollout.settling_cost, play_information: rollout.play_information,
      bodily_preference_cost: rollout.preference_cost - rollout.settling_cost};
  }
  _forecast(belief, body, policy, rollout, use_memory, objects = null) {
    const forecast = super._forecast(belief, body, policy, rollout, use_memory, objects);
    let projected = objects;
    forecast.first_step.restlessness = this._rollout_body_after(body, policy[0], false, objects).restlessness;
    forecast.terminal.restlessness = rollout.terminal_restlessness;
    for (let i = 0; i < policy.length; i++) {
      const action = policy[i], step = i + 1;
      if (this.play_actions.includes(action)) {
        const play = projected._play;
        const profile = this._profile(belief, action, projected.arrangements[this.play_site], play.orientation);
        const {tone, calming} = profile;
        forecast.play = {...profile, step, tone_probability: tone ? tone.probability : null,
          calming_probability: calming.probability, information: this._workshop_information(profile)};
        if (step === 1) {
          const settled = this._rollout_body_after(body, action, true, objects);
          const failed = forecast.first_step.restlessness, probability = calming.probability;
          forecast.first_step.restlessness = probability * settled.restlessness + (1 - probability) * failed;
        }
        break;
      }
      projected = this._objects_after(projected, body.location, action);
      if (action.startsWith('move:')) body = {...body, location: action.slice(5)};
    }
    return forecast;
  }
  plan(belief, observation, options = {}) {
    if (belief.tick < observation.tick) belief = this.update(belief, observation);
    const observed = observation.play;
    const settling = options.use_settling ?? this.play_spec.settling;
    const epistemic = options.use_object_epistemic ?? this.object_epistemic;
    const project = this.memory && options.use_projects !== false ? belief.project : null;
    const orientation = observed.orientation;
    const objects = {...observation.objects, _play: {settling, object_epistemic: epistemic, orientation, project}};
    const plan = super.plan(belief, {...observation, objects}, options);
    const arrangement = objects.arrangements[this.play_site];
    let profiles = [];
    if (observation.location === this.play_site || observation.visible.includes(this.play_site))
      profiles = (arrangement.length ? this.play_actions : ['listen']).map(action => this._profile(belief, action, arrangement, orientation));
    plan.play = {enabled: true, settling, restlessness: observed.restlessness,
      restlessness_target: this.play_spec.restlessness_target, object_epistemic: epistemic,
      project, project_status: project ? belief.project_status : null, project_prior_weight: _PROJECT_WEIGHT, profiles};
    return plan;
  }
}
