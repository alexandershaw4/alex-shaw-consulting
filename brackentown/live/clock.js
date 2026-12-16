// The public run is independent of page loads, local saves and optional LLMs.
// Called with the same engine in the Pages build and in each spectator tab.
function publicClock(Ou, hi, Bs, Vp) {
  const epoch = Date.parse('2026-12-16T11:50:00Z'), seed = 0xa1ec2026;
  const tickAt = ms => Math.max(0, (ms - epoch) * 3 / 2000);
  function start() {
    const state = Ou(seed);
    hi(state);
    Bs(state);
    return {epoch, seed, tick:0, state};
  }
  function check(snap) {
    if (snap.epoch !== epoch || snap.seed !== seed || !Number.isSafeInteger(snap.tick)
        || snap.tick < 0 || Math.round(snap.state.t * 20) !== snap.tick
        || snap.state.paused !== false || snap.state.speed !== 1
        || !snap.state.lab.review || !snap.state.chronicle)
      throw Error('Incompatible shared life. Please refresh the page.');
    return snap;
  }
  function advance(snap, target) {
    if (!Number.isSafeInteger(target) || target < snap.tick) throw Error('Invalid public time');
    while (snap.tick < target) {
      Vp(snap.state, 0.05);
      snap.tick++;
    }
  }
  return {start, check, advance, tickAt, epoch, seed};
}
