// Leave the Naturalist save untouched. Only the default game reads it and
// only if this edition has no save. Replay imports never reach this path.
const mossOriginalKey = "lantern.bracken.naturalist.v1";
let mossCanSave = true;
function mossFreshLife() {
  const seed = new Uint32Array(1);
  if (globalThis.crypto?.getRandomValues) crypto.getRandomValues(seed);
  else seed[0] = Math.random() * 4294967296;
  return Ou(seed[0]);
}
function mossStart() {
  const current = Oo.get(No);
  const raw = current ?? Oo.get(mossOriginalKey);
  if (raw == null) return;
  try {
    const life = JSON.parse(raw);
    if (life?.version !== 5 || !life.pos || !life.body || !life.mind ||
        !life.coast || !Array.isArray(life.log)) throw Error("Unknown town format");
    hi(life);
    // Preserve the agent even when an old rolling replay needs reconstruction.
    if (life.chronicle && !og(life.chronicle)) delete life.chronicle;
    if (!xp(life) || (life.lab.review && life.lab.review.version !== 1))
      throw Error("Unknown notebook format");
    mossReview.init(life);
    Bs(life);
    Oe = life;
    Sr = {...life.pos};
    if (current === null) {
      const saved = Oo.set(No, JSON.stringify(life));
      Af = saved;
      In(saved ? "Moss is back. His earlier save is still available." :
        "Moss is back, but storage is full. Export progress from Settings.");
    }
  } catch (error) {
    // Never silently replace a life that this build could not interpret.
    mossCanSave = false;
    Af = false;
    In("Could not open your save. This session is temporary. The saved life is untouched.");
    console.warn("Cannot migrate the previous Bracken save.",error.message);
  }
}
