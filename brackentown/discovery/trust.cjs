// node tests/trust.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const code = fs.readFileSync(path.join(__dirname, 'reliability.js'), 'utf8');
const lu = target => ({
  fish: 'search', mine: 'search', auction: 'trade', neighbours: 'help', inn: 'help'
})[target];
const trust = vm.runInNewContext(code + '\nmossTrust', {lu});
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-12, x + ' vs ' + y);
const row = (s, who = 'Moss', where = 'search') =>
  trust.summary(s).find(r => r.origin === who && r.domain === where);
const fish = {origin: 'Moss', id: 1, target: 'fish', n: 29};
const opposite = {...fish, origin: 'Qwen', id: 2};
const sample = () => ({
  t: 7534, lab: {rules: [fish, opposite], record: [{id: 'fish', yes: true}]}
});

// Imported history alone cannot influence new priors.
const s = sample();
assert.equal(trust.summary(s).length, 6);
assert.ok(trust.summary(s).every(r => r.n === 0 && !r.mean && r.factor === 1));
assert.equal(trust.prior(s, 'Moss', 'fish', 0.32), 0.32);
assert.ok(!s.lab.trust);
trust.observe(s, fish, 0.8, 0.4, true);
trust.observe(s, opposite, 0.2, 0.4, true);
close(row(s).mean, 1);
close(row(s, 'Qwen').mean, -1);
close(row(s).factor, 2 ** (1 / 25));
const p = trust.prior(s, 'Moss', 'mine', 0.32);
close(p / (1 - p), row(s).factor * 0.32 / 0.68);
assert.ok(trust.prior(s, 'Qwen', 'fish', 0.32) < 0.32);
for (const [origin, target] of [['Moss','auction'], ['Qwen','inn'], ['other','fish']]) {
  assert.equal(trust.prior(s, origin, target, 0.32), 0.32);
}
// Duplicate events remain idempotent even after a round trip through JSON.
const restored = JSON.parse(JSON.stringify(s));
trust.observe(restored, fish, 0.8, 0.4, true);
assert.deepEqual(trust.summary(restored), trust.summary(s));
for (let i = 0; i < 20; i++) {
  restored.t++;
  trust.observe(restored, fish, 0.2, 0.6, false);
}
assert.equal(row(restored).n, 8);
close(row(restored).mean, 1);
assert.equal(row(s).n, 1);

// A broad and a local rule on the same event yield one pooled forecast.
function pooled(reverse) {
  const a = {...fish, id: 3, target: 'neighbours'};
  const b = {...fish, id: 4, target: 'inn'};
  const s = {t: 60, lab: {rules: [a, b]}};
  const parts = [[a, 0.1], [b, 0.7]];
  for (const [rule, p] of reverse ? parts.reverse() : parts) {
    trust.observe(s, rule, p, 0.8, false);
  }
  const v = row(s, 'Moss', 'help');
  assert.equal(v.n, 1);
  close(v.mean, Math.log2(0.6 / 0.2));
  close(v.factor, 2 ** (1 / 25));
  return v;
}
close(pooled(false).mean, pooled(true).mean);

// Endpoint forecasts, bounded prior influence and long-run state size.
for (const alt of [0, 1]) {
  const s = sample();
  for (let id = 1; id <= 2000; id++) {
    s.t++;
    const r = {...fish, target: 'auction', id};
    s.lab.rules = [r];
    trust.observe(s, r, alt, 1 - alt, true);
  }
  const v = row(s, 'Moss', 'trade');
  assert.equal(v.n, 2000);
  assert.ok(Number.isFinite(v.mean));
  assert.equal(v.factor, alt ? 1.25 : 0.8);
  assert.equal(Object.keys(s.lab.trust.counts).length, 1);
}
console.log('Source reliability checks passed.');
