// Render only recorded inputs, inference and outputs. No separate explanation
// model is needed, and the observer's privileged world state never enters here.
import { executionLabel } from "./pair-view.js";

const percentage = (value) => Number.isFinite(value) ? Math.round(value * 100) + "%" : "—";
const decimal = (value) => Number.isFinite(value) ? value.toFixed(3) : "—";
const signed = (value) => (value > 0 ? "+" : "") + decimal(value);
const titleCase = (value) => value ? value[0].toUpperCase() + value.slice(1) : "";

function node(tag, content, className) {
  const element = document.createElement(tag);
  if (content !== undefined) element.textContent = content;
  if (className) element.className = className;
  return element;
}

function stage(title, ...content) {
  const item = node("li", undefined, "trace-stage");
  item.append(node("h3", title), ...content.filter(Boolean));
  return item;
}

function stackLabel(arrangement, objectLabel) {
  return arrangement?.length ? arrangement.map(objectLabel).join(" → ") : "";
}

function playResultText(result, labels, nextOrientation) {
  const { actionLabel, landmark, objectLabel } = labels;
  const stack = stackLabel(result.arrangement, objectLabel);
  const source = actionLabel(result.action) + " at " + landmark(result.site);
  const effects = [];
  if (result.action === "turn" && result.orientation) effects.push("tested with top object " + result.orientation);
  if (result.action === "turn" && nextOrientation && nextOrientation !== result.orientation) {
    effects.push("top object turned " + nextOrientation);
  }
  if (typeof result.tone === "boolean") effects.push(result.tone ? "heard a tone" : "no tone");
  if (typeof result.settled === "boolean") effects.push(result.settled ? "settling response" : "no settling response");
  return source + (stack ? " (" + stack + ")" : "") + (effects.length ? " · " + effects.join(" · ") : "") + ".";
}

function describeEvidence(observation, { landmark, objectLabel }) {
  if (observation.cue) return titleCase(observation.cue) + " weather cue";
  if (!observation.outcome) return "No new weather cue or resource result";
  const { site, success, action, arrangement } = observation.outcome;
  if (action === "tap" || action === "rest") {
    const stack = stackLabel(arrangement, objectLabel);
    const location = " at " + landmark(site) + (stack ? " (" + stack + ")" : "");
    if (action === "tap") return (success ? "Tap produced a tone" : "Tap produced no tone") + location;
    return (success ? "Rest restored energy" : "Rest restored no extra energy") + location;
  }
  if (action === "lift") {
    return (success ? "Both residents lifted the cover" : "The lift was unmatched") + " at " + landmark(site);
  }
  const resource = action === "drink" ? "water" : "food";
  return (success ? "Found " + resource : "Found no " + resource) + " at " + landmark(site);
}

function renderObservation(observation, labels) {
  const partner = observation.partner;
  const contact = Object.hasOwn(observation, "partner") ? node("p", partner
    ? "Saw " + labels.resident(partner.id) + " at " + labels.landmark(partner.location)
      + (partner.braced ? " in a braced stance." : ".")
    : "Other resident out of sight.", "trace-secondary") : null;
  const signal = observation.signalling;
  let readiness;
  if (signal?.ready || signal?.partner_ready) {
    const state = [];
    if (signal.ready) state.push("Own gesture active through tick " + labels.tickText(signal.expires_at));
    if (signal.partner_ready && partner) {
      state.push(labels.resident(partner.id) + "’s gesture visible through tick " + labels.tickText(signal.partner_expires_at));
    }
    readiness = node("p", state.join(" · ") + ".", "trace-signal");
  }
  const feedback = signal?.last_feedback;
  let response;
  if (feedback && (feedback.exposed || feedback.own_ready || feedback.own_action === "signal" || feedback.partner_action === "signal")) {
    const name = labels.resident(feedback.partner_id) ?? "The other resident";
    response = node("p", "Last shared tick · " + name + " "
      + (feedback.partner_action === "signal" ? "signalled readiness." : "proposed " + labels.actionLabel(feedback.partner_action).toLowerCase() + "."),
      "trace-signal");
  }
  const offers = observation.offers;
  let invitation;
  if (offers?.own || offers?.partner) {
    const items = [];
    if (offers.own) items.push("Own tentative offer for tick " + labels.tickText(offers.own.target_tick));
    if (offers.partner) items.push("Saw " + labels.resident(offers.partner.sender) + "’s tentative offer for tick "
      + labels.tickText(offers.partner.target_tick));
    invitation = node("p", items.join(" · ") + ".", "trace-signal");
  }
  const play = observation.play;
  const playObservation = Number.isFinite(play?.restlessness) ? node("p", "Restlessness " + percentage(play.restlessness)
    + (play.orientation ? " · top object " + play.orientation : "") + ".", "trace-play") : null;
  const lastPlay = play?.feedback ? node("p", "Previous workshop result · " + playResultText(play.feedback, labels),
    "trace-play") : null;
  return stage("Observation",
    node("p", describeEvidence(observation, labels) + "."),
    node("p", labels.landmark(observation.location) + " · Energy " + percentage(observation.energy)
      + " · Hydration " + percentage(observation.hydration), "trace-secondary"), contact, readiness, response, invitation, playObservation, lastPlay);
}

function renderInference(event, { landmark, objectLabel, resident, actionLabel }) {
  const inference = event.inference ?? event.belief.trace;
  if (!inference || !Number.isFinite(inference.dry_probability_prior)) {
    return stage("Belief update",
      node("p", "Probability of dry conditions " + percentage(event.belief.dry_probability) + "."),
      node("p", "The recorded event has no prior or likelihood trace.", "trace-secondary"));
  }

  const prior = percentage(inference.dry_probability_prior);
  const posterior = percentage(inference.dry_probability_posterior);
  const heading = node("p", undefined, "trace-belief");
  heading.append(
    node("span", "Probability of dry conditions"),
    node("strong", prior + " prior → " + posterior + " posterior"),
  );

  const likelihood = inference.likelihood;
  const evidence = likelihood
    ? "The model gave this evidence a " + percentage(likelihood.dry) + " chance in dry conditions and "
      + percentage(likelihood.wet) + " in wet conditions."
    : "No new evidence to distinguish wet from dry at this step.";

  const updated = inference.parameter_update;
  let learning;
  if (updated?.changed) {
    const means = ["wet", "dry"].map((context) => {
      const mean = (parameters) => {
        const counts = parameters?.[context];
        return counts ? percentage(counts[0] / (counts[0] + counts[1])) : "—";
      };
      return titleCase(context) + " " + mean(updated.before) + " → " + mean(updated.after);
    });
    learning = node("p", "Learned availability at " + landmark(updated.site) + " changed. "
      + means.join(" · ") + ".", "trace-secondary");
  }
  const object = inference.object_update;
  let objectLearning;
  if (object) {
    const mean = (counts) => counts ? percentage(counts[0] / (counts[0] + counts[1])) : "—";
    const outcome = object.action === "tap" ? "producing a tone" : "restoring energy";
    const stack = stackLabel(object.arrangement, objectLabel);
    const probability = object.changed ? mean(object.before) + " → " + mean(object.after) : mean(object.after);
    objectLearning = node("p", "Estimated chance of " + outcome + " at " + landmark(object.site)
      + " (" + stack + ") " + probability + ".", "trace-secondary");
  }
  const partner = inference.partner_update;
  let partnerLearning;
  if (partner?.before?.length && partner?.after?.length) {
    const mean = (counts) => percentage(counts[0] / (counts[0] + counts[1]));
    const stance = partner.basis === "braced" ? "while braced" : "without bracing";
    partnerLearning = node("p", "Estimated chance that " + resident(partner.partner_id) + " attempts a lift "
      + stance + " · " + mean(partner.before) + " → " + mean(partner.after)
      + ". Observed action: " + actionLabel(partner.action) + ".", "trace-partner");
  }
  const signal = inference.signal_update;
  let signalLearning;
  if (signal?.before?.length && signal?.after?.length) {
    const mean = (counts) => percentage(counts[0] / (counts[0] + counts[1]));
    const action = signal.kind === "reciprocation" ? "responds with a gesture" : "attempts to lift after signalling";
    signalLearning = node("p", "Estimated chance that " + resident(signal.partner_id) + " " + action + " · "
      + mean(signal.before) + " → " + mean(signal.after) + ". Witnessed action: " + actionLabel(signal.action) + ".",
      "trace-signal");
  }
  const offerLearning = (inference.offer_updates ?? []).filter((update) => update.before?.length && update.after?.length)
    .map((update) => {
      const mean = (counts) => percentage(counts[0] / (counts[0] + counts[1]));
      const role = update.kind === "recipient_join" ? "received an offer" : "made an offer";
      return node("p", "Updated estimate that " + resident(update.partner_id) + " lifts after they " + role + " · "
        + mean(update.before) + " → " + mean(update.after) + ". Observed proposal: " + actionLabel(update.action) + ".",
        "trace-signal");
    });
  const playLearning = (inference.play_updates ?? []).filter((update) => update.before?.length && update.after?.length)
    .map((update) => {
      const counts = (values) => values.map((value) => Number(value.toFixed(2))).join(", ");
      const mean = (values) => percentage(values[0] / (values[0] + values[1]));
      return node("p", actionLabel(update.action) + " · " + (update.kind === "tone" ? "tone" : "settling")
        + " estimate " + mean(update.before) + " → " + mean(update.after) + " (Beta counts "
        + counts(update.before) + " → " + counts(update.after) + ").", "trace-play");
    });
  const projectLearning = [inference.previous_project_update, inference.project_update].filter((update) => update?.project)
    .map(({ event, project, reason }) => node("p", "Pending probe " + event + " · "
      + actionLabel(project.action) + " at " + landmark(project.site)
      + (project.orientation ? " with the top object " + project.orientation : "")
      + (reason ? " · " + reason : "") + ".", "trace-play"));
  return stage("Belief update", heading, node("p", evidence), learning, objectLearning, partnerLearning,
    signalLearning, ...offerLearning, ...playLearning, ...projectLearning);
}

const SCORE_TERMS = [
  ["Preference cost", "preference_cost"],
  ["Information about conditions", "state_information"],
  ["Information about model parameters", "parameter_information"],
  ["Expected free energy", "efe"],
];

function comparisonOfPolicies(chosen, alternate, actionLabel) {
  const table = node("table", undefined, "trace-scores");
  const head = table.createTHead().insertRow();
  for (const label of ["Score term", actionLabel(chosen.action), actionLabel(alternate.action), "Difference"]) {
    const th = node("th", label);
    th.scope = "col";
    head.append(th);
  }
  const body = table.createTBody();
  const terms = SCORE_TERMS.slice();
  if (Number.isFinite(chosen.object_information) || Number.isFinite(alternate.object_information)) {
    terms.splice(3, 0, ["Of which, information about objects", "object_information"]);
  }
  if (Number.isFinite(chosen.play_information) || Number.isFinite(alternate.play_information)) {
    terms.splice(terms.length - 1, 0, ["Of which, workshop test information", "play_information"]);
  }
  if (Number.isFinite(chosen.settling_cost) || Number.isFinite(alternate.settling_cost)) {
    terms.splice(1, 0, ["Of preference cost, bodily reserves", "bodily_preference_cost"],
      ["Of preference cost, restlessness", "settling_cost"]);
  }
  for (const [label, key] of terms) {
    const row = body.insertRow();
    const th = node("th", label);
    th.scope = "row";
    row.append(th);
    const observed = chosen[key];
    const comparison = alternate[key];
    for (const value of [decimal(observed), decimal(comparison), signed(observed - comparison)]) {
      row.append(node("td", value));
    }
  }
  const wrapper = node("div", undefined, "table-scroll");
  wrapper.append(table);
  return wrapper;
}

function renderRollout(plan, chosen, alternate, labels) {
  const { actionLabel, landmark, objectLabel, resident, tickText } = labels;
  const sequence = chosen.policy?.length
    ? node("p", chosen.policy.map(actionLabel).join(" → "), "trace-sequence")
    : null;
  const policyDescription = "Most probable " + plan.horizon + "-move policy starting with "
    + actionLabel(chosen.action) + ".";
  const signal = chosen.forecast?.first_signal;
  let signalText;
  if (signal && Number.isFinite(signal.positive_probability)) {
    const stack = signal.kind === "object" ? " (" + stackLabel(signal.arrangement, objectLabel) + ")" : "";
    const forecast = signal.kind === "object"
      ? signal.action === "tap" ? "producing a tone" : "restoring energy"
      : "yielding “" + signal.positive_label + "”";
    signalText = node("p", "Under this sequence, step " + signal.step + " at " + landmark(signal.site)
      + stack + " has a " + percentage(signal.positive_probability) + " chance of " + forecast + ".", "trace-secondary");
  }
  const prediction = plan.partner_prediction;
  let partnerText;
  if (prediction && Number.isFinite(prediction.probability)) {
    const name = resident(prediction.partner_id) ?? "The other resident";
    let text;
    if (prediction.basis === "not_visible") text = name + " was out of sight";
    else if (prediction.basis === "not_here") text = "The two residents were not together at the cover";
    else if (prediction.prediction_basis === "recipient_join") text = name + " had seen the due lift offer";
    else if (prediction.prediction_basis === "sender_follow_through") text = name + " had made the due lift offer";
    else if (prediction.readiness_basis === "both ready") text = "Both residents’ readiness gestures were active at the cover";
    else text = name + (prediction.braced ? " was seen braced at the cover" : " was seen unbraced at the cover");
    text += ". Modelled chance of a joint lift now " + percentage(prediction.probability) + ".";
    if (prediction.learned_model && prediction.counts?.length === 2) {
      text += " Learned Beta counts " + prediction.counts.map(decimal).join(", ") + ".";
    }
    partnerText = node("p", text, "trace-partner");
  }
  const lift = chosen.forecast?.lift;
  const liftText = lift && signal?.kind !== "social" && Number.isFinite(lift.positive_probability)
    ? node("p", "Under this policy, a joint lift on step " + lift.step + " has a "
      + percentage(lift.positive_probability) + " chance.", "trace-partner") : null;
  const signalling = plan.signalling;
  const send = plan.alternatives.find(({ action }) => action === "signal");
  const protocol = send?.forecast?.signal_protocol;
  let signalForecast;
  if (protocol && Number.isFinite(protocol.reciprocation_probability)) {
    const details = [(chosen.action === "signal" ? "This policy" : "Signal alternative")
      + " · predicted chance of a return gesture if the partner remains at the cover "
      + percentage(protocol.reciprocation_probability)];
    if (Number.isFinite(protocol.mutual_readiness_probability)) {
      details.push("chance both gestures are active at the lift decision " + percentage(protocol.mutual_readiness_probability));
    }
    if (Number.isFinite(protocol.follow_through_probability)) {
      details.push("chance partner attempts a lift given both gestures are active " + percentage(protocol.follow_through_probability));
    }
    if (Number.isInteger(protocol.lift_step) && protocol.fallback_action) {
      details.push("step " + protocol.lift_step + " lifts if both gestures are active, otherwise "
        + actionLabel(protocol.fallback_action).toLowerCase());
    }
    signalForecast = node("p", details.join(" · ") + ".", "trace-signal");
  } else if (chosen.action === "signal" && Number.isFinite(signalling?.reciprocation?.probability)) {
    signalForecast = node("p", "Current model · chance of a return gesture if the partner remains at the cover "
      + percentage(signalling.reciprocation.probability) + ".", "trace-signal");
  }
  const alreadyReady = signalling?.ready && signalling.partner_ready && Number.isFinite(signalling.follow_through?.probability)
    ? node("p", "Both gestures active · estimated chance of partner attempting a lift "
      + percentage(signalling.follow_through.probability)
      + (Number.isFinite(signalling.follow_through.sd) ? " (posterior SD " + percentage(signalling.follow_through.sd) + ")" : "")
      + ".", "trace-signal") : null;
  const offerCandidate = plan.alternatives.find(({ action }) => action === "offer");
  const offer = offerCandidate?.forecast?.offer;
  const forecastOffer = offer ? node("p",
    (chosen.action === "offer" ? "This policy" : "Offer alternative") + " · tentative lift at tick " + tickText(offer.target_tick)
    + ". Model estimates the other resident’s presence at " + percentage(offer.presence_probability)
    + " and a lift attempt at " + percentage(offer.conditional_partner_lift_probability) + " if present"
    + " (" + percentage(offer.partner_lift_probability) + " including presence)."
    + (offer.lift_step == null ? " This representative sequence has no lift attempt." : ""),
    "trace-signal") : null;
  const offerModel = plan.offers;
  const offerBasis = prediction?.prediction_basis;
  const rate = offerBasis ? offerModel?.[offerBasis] : null;
  const due = rate && Number.isFinite(rate.probability) ? node("p", "Offer due · inferred probability of a partner lift if present "
    + percentage(rate.probability) + (Number.isFinite(rate.sd) ? " (posterior SD " + percentage(rate.sd) + ")" : "")
    + ". Each resident still chooses independently.", "trace-signal") : null;
  const provisionalIntent = offerModel?.own_target_due && Number.isFinite(offerModel.own_commitment_log_weight)
    ? node("p", "Own tentative offer due · lifting receives a "
      + Number(Math.exp(offerModel.own_commitment_log_weight).toFixed(2))
      + "× prior weight if available. The action remains an independent choice.", "trace-signal") : null;
  const play = chosen.forecast?.play;
  const forecastPlay = play ? node("p", "Workshop step " + play.step + " · " + actionLabel(play.action)
    + (play.orientation ? " · top object " + play.orientation : "")
    + (Number.isFinite(play.tone_probability) ? " · " + percentage(play.tone_probability) + " chance of a tone" : "")
    + (Number.isFinite(play.calming_probability) ? " · " + percentage(play.calming_probability)
      + " chance of settling" : "") + ".", "trace-play") : null;
  const project = plan.play?.project;
  const projectWeight = plan.play?.project_prior_weight;
  const projectBias = project && plan.play.project_status === "active" && Number.isFinite(projectWeight)
    ? node("p", "Pending probe · " + actionLabel(project.action) + " gets a " + projectWeight
      + "× prior weight when the remembered setup is available.", "trace-play") : null;
  const context = alternate
    ? comparisonOfPolicies(chosen, alternate, actionLabel)
    : node("p", "Expected free energy " + decimal(chosen.efe) + ".", "trace-secondary");
  const reserves = [chosen, alternate].filter((option) => option?.forecast?.terminal).map((option) => {
    const { energy, hydration, restlessness } = option.forecast.terminal;
    return actionLabel(option.action) + " " + percentage(energy) + " energy, " + percentage(hydration) + " hydration"
      + (Number.isFinite(restlessness) ? ", " + percentage(restlessness) + " restlessness" : "");
  });
  const reserveText = reserves.length
    ? node("p", "Expected reserves at the end of each sequence · " + reserves.join(" · ") + ".", "trace-secondary")
    : null;
  const explanation = plan.epistemic_enabled === false
    ? "This run scores preference cost alone."
    : "Information gains reduce expected free energy. Lower scores favour a policy.";
  return stage("Policy rollout", node("p", policyDescription), sequence, partnerText, signalText, liftText, signalForecast, alreadyReady,
    forecastOffer, due, provisionalIntent, forecastPlay, projectBias,
    context, reserveText, node("p", explanation, "trace-secondary"));
}

function renderSample(decision, chosen, labels) {
  const { actionLabel } = labels;
  const top = decision.plan.alternatives[0];
  const logged = decision.sampling;
  const topAction = logged?.most_probable_action ?? top.action;
  const summary = node("p", undefined, "trace-selected");
  summary.append(node("strong", actionLabel(decision.action) + " · " + percentage(chosen.probability)));
  if (topAction !== decision.action) {
    const best = decision.plan.alternatives.find(({ action }) => action === topAction);
    summary.append(document.createTextNode(" · Most probable action " + actionLabel(topAction) + " (" + percentage(best?.probability) + ")"));
  }

  const selection = logged && Number.isFinite(logged.draw)
    ? "A uniform draw of " + decimal(logged.draw) + " landed in this action’s interval from "
      + decimal(logged.lower) + " to " + decimal(logged.upper) + "."
    : "The action was sampled from the distribution over first moves.";
  const threshold = decision.plan.hydration_threshold;
  const forecast = Number.isFinite(chosen.hydration_ok) && Number.isFinite(threshold)
    ? node("p", "Under the sequence shown above, the model forecasts a "
      + percentage(chosen.hydration_ok) + " chance of keeping hydration at or above "
      + percentage(threshold) + " throughout the rollout.", "trace-secondary")
    : null;
  return stage("Action sampled", summary, node("p", selection, "trace-secondary"), forecast);
}

export function renderWalkthrough(container, event, labels) {
  const { decision } = event;
  const chosen = decision.plan.alternatives.find(({ action }) => action === decision.action);
  if (!chosen) {
    container.replaceChildren(node("p", "This observation has no recorded policy for the sampled action.", "panel-description"));
    return;
  }
  const alternate = decision.plan.alternatives.find(({ action }) => action !== decision.action);
  const trace = node("ol", undefined, "trace-list");
  trace.setAttribute("role", "list");
  trace.append(
    renderObservation(event.observation, labels),
    renderInference(event, labels),
    renderRollout(decision.plan, chosen, alternate, labels),
    renderSample(decision, chosen, labels),
  );
  const result = event.result;
  const before = event.observation.objects;
  const after = event.next?.objects;
  let resultText;
  const blocked = executionLabel(event.execution);
  if (blocked) {
    resultText = blocked + ".";
  } else if (event.playResult) {
    resultText = playResultText(event.playResult, labels, event.nextOrientation);
  } else if (result?.cue || result?.outcome) {
    resultText = describeEvidence(result, labels) + ".";
  } else if (decision.action === "signal" && event.signal) {
    const { receivers, expires_at: expiresAt } = event.signal;
    const audience = (receivers ?? []).map(labels.resident).join(" and ");
    resultText = "Sent a readiness gesture, active through tick " + labels.tickText(expiresAt) + ". "
      + (audience ? audience + " could see it." : "No recipient remained at the cover.");
  } else if (decision.action === "offer" && event.ownOffer) {
    const offer = event.ownOffer;
    resultText = "Offered a tentative lift for tick " + labels.tickText(offer.target_tick) + ". "
      + (offer.exposed ? labels.resident(offer.partner) + " saw it."
        : offer.visible ? "The partner had yet to see it." : "The offer was private.");
  } else if (decision.action === "brace" && event.next?.braced !== false) {
    resultText = "Braced by the cover.";
  } else if (before && after) {
    if (decision.action.startsWith("take:") && after.carried) {
      resultText = "Now carrying " + labels.objectLabel(after.carried).toLowerCase() + ".";
    } else if (decision.action === "place" && before.carried && !after.carried) {
      const site = event.next.location;
      const stack = stackLabel(after.arrangements[site], labels.objectLabel);
      resultText = labels.landmark(site) + " arrangement now holds " + stack + ".";
    }
  }
  if (resultText) trace.append(stage("Observed result", node("p", resultText)));
  if (event.playResult && Number.isFinite(event.nextRestlessness)) {
    trace.lastElementChild.append(node("p", "Restlessness " + percentage(event.observation.play?.restlessness) + " → "
      + percentage(event.nextRestlessness) + ".", "trace-play"));
  }
  if (result?.outcome?.action === "lift" && Number.isFinite(event.next?.energy)) {
    trace.lastElementChild.append(node("p", "Energy " + percentage(event.observation.energy) + " → "
      + percentage(event.next.energy) + ".", "trace-secondary"));
  }
  if (event.offerResolutions?.length) {
    const outcomes = event.offerResolutions.map((offer) => {
      const describe = (id, action, present) => labels.resident(id) + (present
        ? " proposed " + labels.actionLabel(action) : " was away from the cover");
      const summary = "Offer for tick " + labels.tickText(offer.target_tick) + " · "
        + describe(offer.sender, offer.sender_action, offer.sender_present)
        + " · " + describe(offer.partner, offer.partner_action, offer.partner_present)
        + ". " + (offer.joint ? "Joint lift completed." : "No joint lift.");
      return node("p", summary, "trace-signal");
    });
    trace.append(stage("Offer outcome", ...outcomes, node("p", "Observer record for the scheduled tick.", "trace-secondary")));
  }
  container.replaceChildren(trace);
}

const PLAY_COMPARISONS = {
  playInformation: ["without_object_epistemic", "Without object information gain",
    "The second plan drops the expected value of learning about objects and workshop responses."],
  playSettling: ["without_calming_preference", "Without the calming preference",
    "The second plan drops the preference for lower restlessness. The physical state and observations stay the same."],
  playProjects: ["without_projects", "Without the pending probe",
    "The second plan drops the prior weight from the pending probe and keeps the same learned probabilities."],
};

export function renderCounterfactual(container, plans, kind, actionLabel) {
  const play = PLAY_COMPARISONS[kind];
  const baseline = kind === "memory" ? plans.with_memory : plans.baseline ?? plans.with_memory;
  const scenario = play ? plans[play[0]] : kind === "partner" ? plans.without_partner_model
    : kind === "offer" ? plans.without_offer_channel
      : kind === "signal" ? plans.without_signalling : kind === "epistemic" ? plans.without_epistemic : plans.without_memory;
  if (!baseline?.alternatives?.length || !scenario?.alternatives?.length) {
    container.textContent = "This run has no recorded comparison for this setting.";
    return;
  }

  const labels = play ? ["Recorded settings", play[1]] : kind === "partner" ? ["Recorded settings", "Fixed partner model"]
    : kind === "offer" ? ["Recorded settings", "Private offers only"]
      : kind === "signal" ? ["Recorded settings", "Without signalling"]
        : kind === "epistemic" ? ["Recorded settings", "Without information gain"] : ["With recall", "Without recall"];
  const rows = [baseline, scenario].map((plan, index) => {
    const top = plan.alternatives[0];
    const line = node("p", labels[index] + " ");
    line.append(node("strong", actionLabel(top.action) + " · " + percentage(top.probability)));
    return line;
  });

  const note = play ? "Most probable first moves at the same checkpoint. " + play[2] : kind === "partner"
    ? "Most probable first moves at the same checkpoint. The second plan uses a fixed partner response probability."
    : kind === "offer" ? "Most probable first moves at the same checkpoint. The second plan keeps private intentions and removes delivery and reception."
      : kind === "signal" ? "Most probable first moves at the same checkpoint. The second plan cannot use or predict readiness gestures."
        : kind === "epistemic" ? "Most probable first moves at the same checkpoint. The second plan omits both kinds of expected information gain."
          : "Most probable first moves with the same current beliefs and learned parameters.";
  container.replaceChildren(...rows, node("p", note));
  if (kind === "memory") return;

  const table = node("table", undefined, "counterfactual-scores");
  const head = table.createTHead().insertRow();
  for (const text of ["First action", "Recorded", labels[1]]) {
    const th = node("th", text);
    th.scope = "col";
    head.append(th);
  }
  const scores = new Map(scenario.alternatives.map(({ action, probability }) => [action, probability]));
  const body = table.createTBody();
  for (const { action, probability } of baseline.alternatives) {
    const row = body.insertRow();
    const comparison = scores.has(action) ? percentage(scores.get(action)) : "Unavailable";
    for (const text of [actionLabel(action), percentage(probability), comparison]) row.append(node("td", text));
  }
  const wrapper = node("div", undefined, "table-scroll");
  wrapper.append(table);
  container.append(wrapper);
}
