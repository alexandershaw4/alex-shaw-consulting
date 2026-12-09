import { IslandScene } from "./scene.js";
import { renderCounterfactual, renderWalkthrough } from "./decision-view.js";
import { executionLabel, renderInteractions, renderResidentCards } from "./pair-view.js";
import { readJSON, request, ready, subscribe } from "./browser-client.js?build=20261209.2";

const element = (id) => document.getElementById(id);
const status = {
  world: null,
  scene: null,
  camera: "observer",
  live: true,
  first: 0,
  latest: null,
  event: null,
  pendingTick: null,
  interval: 10,
  request: 0,
  run: null,
  resident: null,
};

const number = new Intl.NumberFormat(undefined);
const clock = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "medium" });
const percent = (value) => Number.isFinite(value) ? Math.round(value * 100) + "%" : "—";
const score = (value) => Number.isFinite(value) ? value.toFixed(3) : "—";
const landmark = (id) => status.world.landmarks[id]?.label ?? id;
const objectLabel = (id) => status.world.objects?.items[id]?.label ?? id;
const resident = (id) => status.world.residents?.find((entry) => entry.id === id)?.label ?? id;
const capitalise = (word) => word ? word[0].toUpperCase() + word.slice(1) : "";
const tickText = (tick) => tick === null ? "—" : number.format(tick);
const comparisons = {
  memory: ["compare-memory", "comparison"],
  epistemic: ["compare-epistemic", "epistemic-comparison"],
  partner: ["compare-partner", "partner-comparison"],
  signal: ["compare-signal", "signal-comparison"],
  offer: ["compare-offer", "offer-comparison"],
  playInformation: ["compare-play-information", "play-information-comparison"],
  playSettling: ["compare-play-settling", "play-settling-comparison"],
  playProjects: ["compare-play-projects", "play-projects-comparison"],
};

function actionLabel(action) {
  if (!action) return "No action recorded";
  if (action.startsWith("move:")) return "Go to " + landmark(action.slice(5));
  if (action.startsWith("take:")) return "Take " + objectLabel(action.slice(5)).toLowerCase();
  if (action.startsWith("lift_if_ready:")) {
    const fallback = actionLabel(action.slice("lift_if_ready:".length));
    return "Lift if both ready, else " + fallback[0].toLowerCase() + fallback.slice(1);
  }
  if (action === "look") return "Inspect weather";
  if (action === "tap") return "Tap arrangement";
  if (action === "place") return "Place object";
  if (action === "brace") return "Brace by the cover";
  if (action === "lift") return "Lift the cover";
  if (action === "signal") return "Signal readiness";
  if (action === "offer") return "Offer a joint lift";
  if (action === "turn") return "Turn top object";
  if (action === "tap_soft") return "Tap softly";
  if (action === "tap_firm") return "Tap firmly";
  if (action === "listen") return "Listen";
  return capitalise(action);
}

function showStatus(text, kind = "") {
  const label = element("server-status");
  label.className = kind ? "status " + kind : "status";
  label.replaceChildren(document.createElement("i"), document.createTextNode(text));
}

function showNotice(text) {
  const notice = element("scene-notice");
  notice.hidden = !text;
  notice.textContent = text;
}

function renderControls() {
  const shown = status.pendingTick ?? status.event?.tick ?? status.latest ?? 0;
  const hasEvents = status.latest !== null;
  const range = element("replay-range");
  range.disabled = !hasEvents;
  range.min = status.first;
  range.max = status.latest ?? status.first;
  if (document.activeElement !== range || status.live) range.value = shown;
  range.setAttribute("aria-valuetext", "Observation " + shown);

  element("first-tick").textContent = hasEvents ? tickText(status.first) : "—";
  element("latest-tick").textContent = hasEvents ? tickText(status.latest) : "—";
  element("previous-tick").disabled = !hasEvents || shown <= status.first;
  element("next-tick").disabled = !hasEvents || shown >= status.latest;
  element("live-button").setAttribute("aria-pressed", String(status.live));
  for (const [button] of Object.values(comparisons)) element(button).disabled = status.event === null;
}

function renderCamera() {
  const eyeLevel = status.camera === "creature";
  for (const mode of ["observer", "follow", "creature"]) {
    element(mode + "-camera").setAttribute("aria-pressed", String(status.camera === mode));
  }
  element("scene-caption").textContent = !eyeLevel
    ? "Drag to orbit · Scroll to zoom"
    : "Drag to look around · See sensed cues under Beliefs";
  element("context-label").textContent = !eyeLevel
    ? status.event ? capitalise(status.event.world.context) + " conditions · world state" : "World state pending"
    : status.resident ? resident(status.resident) + "’s eye height" : "Tortoise eye height";
  status.scene?.setMode(status.camera);
}

function setMeter(name, value) {
  element(name + "-meter").value = value;
  element(name + "-value").textContent = percent(value);
}

function renderBeliefs(event) {
  const { dry_probability: dry } = event.belief;
  element("wet-value").textContent = percent(1 - dry);
  element("dry-value").textContent = percent(dry);
  element("wet-fill").style.width = percent(1 - dry);
  element("visible-label").textContent = event.observation.visible.map(landmark).join(", ") || "None";
  element("cue-label").textContent = capitalise(event.observation.cue) || "None";
  element("partner-readout").hidden = !status.resident;
  if (status.resident) {
    const partner = event.observation.partner;
    element("partner-label").textContent = partner
      ? resident(partner.id) + " at " + landmark(partner.location) + (partner.braced ? " · braced" : "")
      : "Out of sight";
  }
  const signalling = event.observation.signalling;
  element("signal-readout").hidden = !signalling;
  if (signalling) {
    const readyLabel = (ready, expiresAt) => {
      if (!ready) return "No active signal";
      return Number.isInteger(expiresAt) ? "Ready through tick " + tickText(expiresAt) : "Ready";
    };
    element("self-ready-label").textContent = readyLabel(signalling.ready, signalling.expires_at);
    element("partner-ready-label").textContent = event.observation.partner
      ? readyLabel(signalling.partner_ready, signalling.partner_expires_at) : "Out of sight";
  }
  const offers = event.observation.offers;
  element("offer-readout").hidden = !offers;
  if (offers) {
    const target = (offer) => "Tick " + tickText(offer.target_tick)
      + (event.tick === offer.target_tick ? " · due now" : "");
    element("self-offer-label").textContent = offers.own
      ? target(offers.own) + (offers.visible === false ? " · private" : "") : "None pending";
    element("partner-offer-label").textContent = offers.partner
      ? target(offers.partner) + " · " + resident(offers.partner.sender) : "None observed";
  }

  const parameters = Object.entries(event.belief.parameters ?? {});
  element("model-panel").hidden = parameters.length === 0;
  const rows = parameters.map(([site, contexts]) => {
    const means = ["wet", "dry"].map((context) => {
      const values = contexts[context];
      return Array.isArray(values) && values[0] + values[1] > 0
        ? percent(values[0] / (values[0] + values[1])) : "—";
    });
    const row = document.createElement("tr");
    [landmark(site), ...means].forEach((text) => {
      row.insertCell().textContent = text;
    });
    return row;
  });
  element("model-rows").replaceChildren(...rows);
}

function renderDecision(event) {
  const { action, plan } = event.decision;
  const chosen = plan.alternatives.find((alternative) => alternative.action === action);
  element("chosen-action").textContent = actionLabel(action);
  const execution = executionLabel(event.execution);
  element("execution-note").hidden = !execution;
  element("execution-note").textContent = execution;
  element("decision-confidence").textContent = percent(chosen?.probability);
  element("hydration-forecast").textContent = percent(chosen?.hydration_ok);
  const threshold = Number.isFinite(plan.hydration_threshold)
    ? " at or above " + percent(plan.hydration_threshold) : " above the model’s hydration threshold";
  element("hydration-forecast").title = "Predicted chance of remaining" + threshold
    + " over the displayed policy";
  element("horizon-label").textContent = plan.horizon + " moves ahead";
  const rows = plan.alternatives.map((alternative) => {
    const row = document.createElement("tr");
    row.classList.toggle("chosen", alternative.action === action);
    const cells = [
      actionLabel(alternative.action), percent(alternative.probability),
      score(alternative.efe), score(alternative.preference_cost),
      score(alternative.state_information), score(alternative.parameter_information),
    ];
    cells.forEach((text) => { row.insertCell().textContent = text; });
    return row;
  });
  element("policy-rows").replaceChildren(...rows);
  const sequence = element("policy-sequence");
  sequence.hidden = !chosen?.policy?.length;
  if (!sequence.hidden) sequence.textContent = "Selected action’s best policy · " + chosen.policy.map(actionLabel).join(" → ");
  element("decision-tick").textContent = (status.resident ? resident(status.resident) + " · " : "") + "Tick " + tickText(event.tick);
  renderWalkthrough(element("decision-walkthrough"), event, { actionLabel, landmark, objectLabel, resident, tickText });
}

function renderMemory(event) {
  const entries = Object.entries(event.belief.memory).sort((a, b) => b[1].tick - a[1].tick);
  const rows = entries.map(([site, memory]) => {
    const row = document.createElement("div");
    row.className = "memory-row";
    const label = document.createElement("span");
    label.textContent = landmark(site);
    const description = document.createElement("span");
    const food = status.world.landmarks[site].kind === "food";
    const outcome = food ? memory.success ? "Food found" : "No food" : memory.success ? "Water found" : "Dry";
    description.textContent = outcome + " · tick " + tickText(memory.tick);
    row.append(label, description);
    return row;
  });
  if (!rows.length) {
    const message = document.createElement("p");
    message.textContent = "No resource encounters are recorded in memory.";
    rows.push(message);
  }
  element("memory-list").replaceChildren(...rows);
}

function renderObjects(event) {
  const objects = event.observation.objects;
  element("workshop-panel").hidden = !objects;
  if (!objects) return;
  const model = Object.values(event.decision.plan.object_predictions ?? {});
  const entries = [["Carrying", objects.carried ? objectLabel(objects.carried) : "Nothing"]];
  for (const [site, arrangement] of Object.entries(objects.arrangements ?? {})) {
    if (!arrangement.length) continue;
    const predictions = model.filter((prediction) => prediction.site === site).map(({ action, mean }) => (
      (action === "tap" ? "Tone " : "Rest recovery ") + percent(mean)
    ));
    entries.push([landmark(site), arrangement.map(objectLabel).join(" → "), predictions]);
  }
  const loose = Object.entries(objects.loose ?? {}).map(([item, site]) => objectLabel(item) + " at " + landmark(site));
  if (loose.length) entries.push(["Loose", loose.join(" · ")]);
  const rows = entries.map(([label, value, predictions]) => {
    const row = document.createElement("div");
    const name = document.createElement("dt");
    name.textContent = label;
    const detail = document.createElement("dd");
    detail.textContent = value;
    if (predictions?.length) {
      const estimate = document.createElement("small");
      estimate.className = "workshop-estimate";
      estimate.textContent = "Model · " + predictions.join(" · ");
      detail.append(estimate);
    }
    row.append(name, detail);
    return row;
  });
  element("workshop-readout").replaceChildren(...rows);
}

function renderPlay(event) {
  const play = event.decision.plan.play;
  const observation = event.observation.play;
  element("compare-play-projects").hidden = !play?.project;
  element("restlessness-readout").hidden = !Number.isFinite(observation?.restlessness);
  if (Number.isFinite(observation?.restlessness)) setMeter("restlessness", observation.restlessness);
  element("play-panel").hidden = !play;
  if (!play) return;

  const memory = element("project-readout");
  const project = play.project;
  const row = document.createElement("div");
  row.className = "project-card";
  const primary = document.createElement("p");
  if (project) {
    const title = document.createElement("strong");
    title.textContent = actionLabel(project.action) + " · " + capitalise(play.project_status ?? "pending");
    primary.append(title);
    const detail = document.createElement("p");
    detail.textContent = landmark(project.site) + " · remembered at tick " + tickText(project.created_tick)
      + (project.orientation ? " · top " + project.orientation : "");
    row.append(primary, detail);
    if (project.arrangement?.length) {
      const objects = document.createElement("p");
      objects.textContent = project.arrangement.map(objectLabel).join(" → ");
      row.append(objects);
    }
  } else {
    primary.textContent = "No pending probe.";
    row.append(primary);
  }
  if (observation?.orientation) {
    const orientation = document.createElement("p");
    orientation.textContent = "Observed top object · " + observation.orientation;
    row.append(orientation);
  }
  memory.replaceChildren(row);

  const profiles = play.profiles ?? [];
  const entries = Array.isArray(profiles) ? profiles : Object.values(profiles);
  element("play-profiles-panel").hidden = !entries.length;
  element("play-profiles").replaceChildren(...entries.map((profile) => {
    const line = document.createElement("div");
    line.className = "play-profile";
    const label = document.createElement("strong");
    label.textContent = actionLabel(profile.action) + (profile.orientation ? " · top " + profile.orientation : "");
    const counts = document.createElement("span");
    const scores = [];
    if (Number.isFinite(profile.tone?.probability)) scores.push("Tone " + percent(profile.tone.probability));
    if (Number.isFinite(profile.calming?.probability)) scores.push("Settling " + percent(profile.calming.probability));
    counts.textContent = scores.join(" · ");
    line.append(label, counts);
    return line;
  }));
}

function closeComparisons() {
  for (const [button, panel] of Object.values(comparisons)) {
    element(panel).hidden = true;
    element(button).setAttribute("aria-expanded", "false");
  }
}

function selectResident(id) {
  if (!status.event?.residents?.[id] || id === status.resident) return;
  status.resident = id;
  closeComparisons();
  renderEvent();
  status.scene?.selectResident(id);
}

function renderEvent() {
  const shared = status.event;
  const pair = Boolean(shared.residents);
  if (pair && !shared.residents[status.resident]) {
    status.resident = status.world.residents?.[0]?.id ?? Object.keys(shared.residents)[0];
  }
  if (!pair) status.resident = null;
  const event = pair ? { ...shared.residents[status.resident], tick: shared.tick, time: shared.time,
    signal: shared.interactions?.find((entry) => entry.type === "readiness_signal" && entry.sender === status.resident),
    ownOffer: shared.interactions?.find((entry) => entry.type === "lift_offer" && entry.sender === status.resident),
    offerResolutions: shared.interactions?.filter((entry) => entry.type === "lift_offer_resolved"
      && (entry.sender === status.resident || entry.partner === status.resident)),
    playResult: shared.residents[status.resident].result?.play ?? shared.next?.play?.feedback?.[status.resident],
    nextRestlessness: shared.next?.play?.restlessness?.[status.resident],
    nextOrientation: shared.next?.play?.orientation,
  } : shared;
  element("pair-panel").hidden = !pair;
  element("partner-comparison-panel").hidden = !pair;
  element("signal-comparison-panel").hidden = event.decision.plan.signalling?.enabled !== true;
  element("offer-comparison-panel").hidden = !event.observation.offers;
  element("play-comparison-panel").hidden = !event.decision.plan.play;
  element("intro-copy").textContent = pair
    ? "Follow Amber and Moss as they explore, learn and act on the same island."
    : "Follow a tortoise as it explores, remembers and adapts.";
  if (pair) {
    const labels = { resident, landmark, objectLabel, actionLabel, percent };
    renderResidentCards(element("resident-cards"), status.world.residents, shared, status.resident, labels, selectResident);
    renderInteractions(element("shared-events"), shared.interactions, labels);
  }
  element("tick-label").textContent = tickText(event.tick);
  element("replay-time").textContent = clock.format(new Date(event.time));
  element("location-label").textContent = (pair ? resident(status.resident) + " · " : "") + landmark(event.observation.location);
  setMeter("energy", event.observation.energy);
  setMeter("hydration", event.observation.hydration);
  renderBeliefs(event);
  renderDecision(event);
  renderMemory(event);
  renderObjects(event);
  renderPlay(event);
  renderCamera();
  renderControls();
}

function showEvent(event) {
  const previous = status.event;
  status.event = event;
  if (event.tick !== previous?.tick) closeComparisons();
  renderEvent();
  status.scene?.setEvent(event, status.live && previous?.tick === event.tick - 1, status.resident);
}

async function seek(tick, live = false) {
  status.live = live;
  if (tick === null) {
    renderControls();
    return;
  }
  const request = ++status.request;
  status.pendingTick = tick;
  renderControls();
  try {
    if (status.event?.tick === tick) return;
    const event = await readJSON("/api/ticks/" + tick);
    if (request === status.request) showEvent(event);
  } catch (error) {
    if (request === status.request) element("replay-time").textContent = "Observation unavailable · " + error.message;
  } finally {
    if (request === status.request) {
      status.pendingTick = null;
      renderControls();
    }
  }
}

async function compareDecision(kind, button, result) {
  const tick = status.event?.tick;
  const id = status.resident;
  if (tick === undefined) return;
  if (!result.hidden) {
    result.hidden = true;
    button.setAttribute("aria-expanded", "false");
    return;
  }
  await seek(tick);

  result.hidden = false;
  button.setAttribute("aria-expanded", "true");
  result.textContent = "Comparing policy probabilities at tick " + tickText(tick) + "…";
  try {
    const query = id ? "?resident=" + encodeURIComponent(id) : "";
    const plans = await readJSON("/api/counterfactual/" + tick + query);
    if (status.event?.tick === tick && status.resident === id && !result.hidden) renderCounterfactual(result, plans, kind, actionLabel);
  } catch (error) {
    if (status.event?.tick === tick && status.resident === id && !result.hidden) result.textContent = "Comparison unavailable · " + error.message;
  }
}

async function poll() {
  try {
    const health = await readJSON("/api/status");
    if (status.run !== null && status.run !== health.run_id) {
      status.event = null;
      status.resident = null;
      status.live = true;
      status.pendingTick = null;
      status.request++;
      status.scene?.dispose();
      status.scene = null;
      status.world = null;
    }
    status.run = health.run_id;
    status.first = health.first_tick ?? 0;
    status.latest = health.latest_tick ?? null;
    status.interval = health.interval;
    if (!health.run_id) {
      showStatus("Starting island");
      showNotice("Preparing Amber and Moss’s island…");
      renderControls();
      return;
    }
    if (!status.world) {
      status.world = await readJSON("/api/world");
      try {
        status.scene = new IslandScene(element("scene"), status.world);
        showNotice("");
        for (const mode of ["observer", "follow", "creature"]) element(mode + "-camera").disabled = false;
      } catch {
        showNotice("3D view unavailable on this device. The timeline and readings are still available.");
        for (const mode of ["observer", "follow", "creature"]) element(mode + "-camera").disabled = true;
      }
    }
    renderRuntime(health);

    if (status.live && status.latest !== status.event?.tick && status.pendingTick === null) {
      await seek(status.latest, true);
    }
    renderControls();
  } catch (error) {
    showStatus("Island paused", "stale");
    if (!status.world) showNotice(error.message || "Unable to start the island on this device.");
  } finally {
    const delay = Math.min(5000, Math.max(1000, status.interval * 420 || 2000));
    setTimeout(poll, delay);
  }
}

for (const mode of ["observer", "follow", "creature"]) {
  element(mode + "-camera").addEventListener("click", () => { status.camera = mode; renderCamera(); });
}
element("replay-range").addEventListener("change", (event) => seek(Number(event.currentTarget.value)));
element("previous-tick").addEventListener("click", () => seek((status.pendingTick ?? status.event?.tick ?? status.latest) - 1));
element("next-tick").addEventListener("click", () => seek((status.pendingTick ?? status.event?.tick ?? status.latest) + 1));
element("live-button").addEventListener("click", () => seek(status.latest, true));
for (const [kind, [button, panel]] of Object.entries(comparisons)) {
  element(button).addEventListener("click", (event) => compareDecision(kind, event.currentTarget, element(panel)));
}
function notice(message, error = false) {
  const panel = element("runtime-notice");
  panel.hidden = !message;
  panel.textContent = message || "";
  panel.classList.toggle("error", error);
}

function renderRuntime(health) {
  element("build-label").textContent = `Build 20261209.2 · simulation ${health.build_id || "not started"}`;
  const paused = health.paused;
  showStatus(health.error ? "Needs attention" : paused ? "Paused" : "Island running", health.error ? "stale" : paused ? "" : "online");
  element("pause-simulation").textContent = paused ? "Run island" : "Pause island";
  element("pause-simulation").dataset.paused = String(paused);
  element("pause-simulation").setAttribute("aria-pressed", String(!paused));
  element("step-simulation").disabled = !paused;
  const speed = element("simulation-speed");
  if (document.activeElement !== speed && [...speed.options].some(option => Number(option.value) === health.interval)) speed.value = String(health.interval);
  const modeNames = {pair:"Shared island",signal:"Readiness signals",offer:"Lift offers",play:"Shore workshop"};
  element("lifetime-label").textContent = `${modeNames[health.config?.layout_version] || "Two residents"} · seed ${health.config?.seed ?? "14"}`;
  const storage = health.storage;
  const persistent = storage === "indexeddb" || storage === "persistent" || storage === true;
  element("save-status").textContent = persistent ? "Saved on this device" : "Session only · export a save to keep it";
  if (health.error) notice(health.error, true);
  else if (!persistent) notice("This browser cannot save this lifetime locally. Export a save before closing the page.");
}

async function control(command, payload = {}) {
  try {
    notice("");
    return await request(command, payload);
  } catch (error) {
    notice(error.message, true);
    throw error;
  }
}

function download(data, type, filename) {
  const blob = data instanceof Blob ? data : new Blob([typeof data === "string" ? data : JSON.stringify(data)], {type});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

element("pause-simulation").addEventListener("click", async () => {
  try { await control(element("pause-simulation").dataset.paused === "true" ? "resume" : "pause"); } catch {}
});
element("step-simulation").addEventListener("click", async () => {
  try {
    await control("step");
    status.live = true;
  } catch {}
});
element("simulation-speed").addEventListener("change", async (event) => {
  try { await control("speed", {interval:Number(event.target.value)}); } catch {}
});
element("export-checkpoint").addEventListener("click", async () => {
  try { download(await control("exportCheckpoint"), "application/json", "island-lifetime.json"); } catch {}
});
element("export-log").addEventListener("click", async () => {
  try { download(await control("exportLog"), "application/x-ndjson", "island-ticks.ndjson"); } catch {}
});
element("import-checkpoint").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    if (file.size > 200 * 1024 * 1024) throw new Error("This save is too large to load here (maximum 200 MB).");
    const data = JSON.parse(await file.text());
    if (!window.confirm("Replace the current local lifetime with this save? Export the current lifetime first if you want to keep it.")) return;
    await control("importCheckpoint", {data});
    status.live = true;
    notice("Lifetime restored and paused. Select Run island to continue.");
  } catch (error) { notice(error.message, true); }
  finally { event.target.value = ""; }
});
const newDialog = element("new-lifetime-dialog");
element("new-lifetime").addEventListener("click", () => newDialog.showModal());
element("cancel-new-lifetime").addEventListener("click", () => newDialog.close());
element("new-lifetime-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const values = new FormData(event.target);
  const config = {
    seed:Number(values.get("seed")), layout_version:values.get("layout_version"), horizon:3,
    epistemic:values.has("epistemic"), learning:values.has("learning"), memory:values.has("memory"),
    pair_start:"separate", social_learning:true,
  };
  try {
    await control("new", {config});
    newDialog.close();
    status.live = true;
  } catch {}
});
subscribe((message) => {
  if (message.type === "status") renderRuntime(message.status);
  else if (message.type === "error") notice(message.message, true);
});
ready.then(() => {
  for (const id of ["pause-simulation", "new-lifetime", "export-checkpoint", "export-log", "simulation-speed", "import-checkpoint"]) element(id).disabled = false;
  poll();
}).catch((error) => { showStatus("Unable to start", "stale"); notice(error.message, true); showNotice(error.message); });
