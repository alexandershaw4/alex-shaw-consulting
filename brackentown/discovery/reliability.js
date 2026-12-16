// Inserted inside Naturalist's simulation closure. lu maps a target to its domain.
const mossTrust = (() => {
  const origins = ["Moss", "Qwen"];
  const domains = ["search", "trade", "help"];
  const maxPerRule = 8;
  const neutralCount = 24;
  const valid = p => Number.isFinite(p) && p >= 0 && p <= 1;

  // Report untrimmed log-score differences. Only the prior adjustment uses
  // clipped scores and neutral pseudo-observations to temper sparse evidence.
  function stats(state, origin, domain) {
    const group = state.lab?.trust?.groups?.[origin + "/" + domain];
    const n = group?.n || 0;
    const mean = n ? group.bits / n : 0;
    const change = n ? group.trimmedBits / (n + neutralCount) : 0;
    const factor = Math.min(1.25, Math.max(0.8, 2 ** change));
    return {origin, domain, n, mean, factor};
  }

  function prior(state, origin, target, defaultPrior) {
    const domain = lu(target);
    if (!origins.includes(origin) || !domains.includes(domain)) return defaultPrior;
    const {factor} = stats(state, origin, domain);
    if (factor === 1) return defaultPrior;
    const adjusted = defaultPrior * factor;
    return adjusted / (1 - defaultPrior + adjusted);
  }

  // Called only for live, original proposals before learning the target outcome.
  // Imported and replayed evidence never contributes. A long-lived rule gets
  // at most eight prospective forecasts, even if it has hundreds of visits.
  function observe(state, rule, alt, base, yes) {
    const {origin, target, id} = rule;
    const domain = lu(target);
    if (!origins.includes(origin) || !domains.includes(domain) ||
        !Number.isSafeInteger(id) || !Number.isFinite(state.t) ||
        !valid(alt) || !valid(base) || typeof yes !== "boolean") return;

    const trust = state.lab.trust ??= {groups: {}, counts: {}};
    if ((trust.counts[id] || 0) >= maxPerRule) return;
    const key = origin + "/" + domain;
    const group = trust.groups[key] ??= {n: 0, bits: 0, trimmedBits: 0};
    const trim = value => Math.min(1, Math.max(-1, value));

    // One physical outcome per simulation time. Pool same-source predictions
    // first, replacing the provisional score if another rule covers this event.
    if (!group.last || state.t > group.last.t) {
      group.last = {t: state.t, ids: [], sum: 0, bits: 0};
      group.n++;
    }
    const last = group.last;
    if (state.t !== last.t || last.ids.includes(id)) return;
    last.ids.push(id);
    last.sum += alt;
    const prob = p => Math.max(1e-12, yes ? p : 1 - p);
    const bits = Math.log2(prob(last.sum / last.ids.length) / prob(base));
    group.bits += bits - last.bits;
    group.trimmedBits += trim(bits) - trim(last.bits);
    last.bits = bits;

    // IDs are unique within a life. Pruning leaves aggregate evidence intact.
    if (!(id in trust.counts) && Array.isArray(state.lab.rules)) {
      const kept = new Set(state.lab.rules.map(r => r.id));
      for (const old of Object.keys(trust.counts)) {
        if (!kept.has(Number(old))) delete trust.counts[old];
      }
    }
    trust.counts[id] = (trust.counts[id] || 0) + 1;
  }

  function summary(state) {
    return origins.flatMap(origin => domains.map(domain => stats(state, origin, domain)));
  }

  return {prior, observe, summary};
})();
