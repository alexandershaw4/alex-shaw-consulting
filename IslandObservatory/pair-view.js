export const RESIDENT_COLORS = { amber: "#e9b377", moss: "#a6d8a2" };

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

export function executionLabel(execution) {
  if (!execution || execution.status === "applied" || execution.status === "executed") return "";
  const reason = execution.reason;
  if (execution.status === "contested") return "Blocked by a competing action";
  if (!reason) return "Action blocked";
  return "Blocked · " + String(reason).replaceAll("_", " ");
}

function interactionLabel(interaction, { resident, landmark, objectLabel }) {
  const names = (interaction.participants ?? []).map(resident).join(" and ");
  const where = interaction.site ? " at " + landmark(interaction.site) : "";
  if (interaction.type === "lift_offer") {
    const sender = resident(interaction.sender) ?? "A resident";
    return sender + " offered a lift for tick " + interaction.target_tick + where
      + (interaction.exposed ? " · seen by " + resident(interaction.partner)
        : interaction.visible ? " · unseen so far" : " · private offer");
  }
  if (interaction.type === "lift_offer_exposed") {
    return resident(interaction.partner) + " saw " + resident(interaction.sender) + "’s lift offer for tick "
      + interaction.target_tick + where;
  }
  if (interaction.type === "lift_offer_resolved") {
    const sender = resident(interaction.sender);
    const partner = resident(interaction.partner);
    const result = interaction.joint ? sender + " and " + partner + " both lifted"
      : interaction.sender_lift ? sender + " lifted alone"
        : interaction.partner_lift ? partner + " lifted alone" : "No lift";
    return "Offer due at tick " + interaction.target_tick + " · " + result;
  }
  if (interaction.type === "joint_lift") return (names || "Both residents") + " lifted the cover together" + where;
  if (interaction.type === "solo_lift") return (names || "A resident") + " tried lifting alone" + where;
  if (interaction.type === "readiness_signal") {
    const audience = (interaction.receivers ?? []).map(resident).join(" and ");
    const sender = resident(interaction.sender) ?? "A resident";
    return sender + " signalled readiness" + where + (audience ? " · " + audience + " could see it" : " · no recipient remained at the cover");
  }
  if (interaction.type === "readiness_cleared") {
    const sender = resident(interaction.sender) ?? "A resident";
    const reasons = { left: "left the cover", lift: "attempted a lift", expired: "the timer expired" };
    return sender + "’s readiness ended · " + (reasons[interaction.reason] ?? "signal cleared");
  }
  if (interaction.type === "contention") {
    const winners = (interaction.winners ?? []).map(resident).join(" and ");
    const action = interaction.action;
    const item = action?.startsWith("take:") ? action.slice(5) : null;
    const kind = item ? "Competing claims for " + objectLabel(item).toLowerCase()
      : action === "forage" ? "Competing for food" : action === "drink" ? "Competing for water" : "Competing placements";
    return kind + where + (winners ? " · " + winners + " succeeded" : "");
  }
  return String(interaction.type ?? "Shared event").replaceAll("_", " ") + where;
}

export function renderResidentCards(container, definitions, event, selected, labels, onSelect) {
  const previousFocus = document.activeElement?.dataset.resident;
  const cards = definitions.map((definition) => {
    const actor = event.residents[definition.id];
    const card = node("button", undefined, "resident-card");
    card.type = "button";
    card.dataset.resident = definition.id;
    card.setAttribute("aria-pressed", String(definition.id === selected));
    card.style.setProperty("--resident-color", RESIDENT_COLORS[definition.appearance] ?? "#c4dc97");
    const avatar = node("span", definition.label[0], "resident-avatar");
    avatar.setAttribute("aria-hidden", "true");
    const detail = executionLabel(actor.execution);
    const offer = actor.observation.offers?.own;
    const readiness = offer ? " · Offer for tick " + offer.target_tick : actor.observation.signalling?.ready ? " · Ready" : "";
    card.append(avatar,
      node("strong", definition.label, "resident-name"),
      node("span", labels.landmark(actor.observation.location), "resident-place"),
      node("span", labels.actionLabel(actor.decision.action) + (detail ? " · " + detail : "") + readiness, "resident-action"),
      node("span", labels.percent(actor.observation.energy) + " energy · " + labels.percent(actor.observation.hydration) + " hydration", "resident-reserves"));
    card.addEventListener("click", () => onSelect(definition.id));
    return card;
  });
  container.replaceChildren(...cards);
  if (previousFocus) cards.find((card) => card.dataset.resident === previousFocus)?.focus({ preventScroll: true });
}

export function renderInteractions(container, interactions, labels) {
  const events = interactions ?? [];
  container.hidden = !events.length;
  if (!events.length) {
    container.replaceChildren();
    return;
  }
  container.replaceChildren(node("strong", "Shared events"), ...events.map((entry) =>
    node("span", interactionLabel(entry, labels),
      /^(readiness_|lift_offer)/.test(entry.type) ? "shared-badge signal-badge" : "shared-badge")));
}
