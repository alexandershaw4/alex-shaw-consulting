/** Reproducible browser streams. Deliberately independent of CPython's MT19937.
 * The complete state is a uint32; JSON checkpoints restore the next draw exactly.
 * Stream labels keep ecology, action sampling and contention independent.
 */
function hash(seed) {
  let h = 2166136261;
  for (const character of String(seed)) {
    h ^= character.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class Random {
  constructor(seed = 14) { this.state = hash(seed); }
  random() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  getstate() { return this.state; }
  setstate(state) {
    if (!Number.isInteger(state) || state < 0 || state > 0xffffffff) {
      throw new Error('Invalid browser random state. Import a browser checkpoint.');
    }
    this.state = state >>> 0;
  }
  randrange(n) {
    if (!Number.isInteger(n) || n < 1) throw new Error('Invalid random range');
    return Math.floor(this.random() * n);
  }
  choice(values) { return values[this.randrange(values.length)]; }
  shuffle(values) {
    for (let i = values.length - 1; i > 0; i--) {
      const j = this.randrange(i + 1);
      [values[i], values[j]] = [values[j], values[i]];
    }
  }
}
