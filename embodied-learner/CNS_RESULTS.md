# CNS causal and physical validation

**The development acceptance checks passed.** The new circuit causally changes decoded body estimates, policy evaluation and actual muscle-current pulses while preserving walking and the resource task in these tested conditions. This is not held-out evidence of a general performance gain.

There are 60 new HH cells—28 sensory afferents, 16 spinal interneurons and 16 recurrent central cells—alongside 16 existing HH motor cells, 76 in total. Four body channels (forward/lateral velocity, roll and pitch) are fixed opponent decodes of actual central spikes. Their duplicate speed, tilt, horizontal velocity and roll/pitch-rate features also use the neural path. The numerical Bayesian movement model and EFE planner remain separate; raw height, joints, contacts, compass, vertical/yaw signals and the supplied safety/support controller remain explicit scaffolding. The neural code and connectivity are supplied, not learned here.

## Causal checks

- With identical sensory/efference input, sensory and central lesions silence the actual targeted HH populations and change decoded estimates and policy context. The central lesion changes unsaturated policy probabilities by up to 0.0004447. Quiet lesions remain on the neural path; they do not select raw-sensor fallback.
- Blocking 24 actual central-to-central conductance connections while retaining the designed rate/current pathways changes decoded estimates. Explicit recurrent synapses contribute.
- Holding neural activity fixed while varying the raw versions of the coded channels leaves their policy features unchanged, within numerical roundoff. Declared uncoded geometry/safety inputs remain supplied.
- A matched 3 s **forced-standing perturbation control** establishes the spinal path: silencing spinal cells changes actual HH motor-current pulses and changes torso position by up to 3.24 mm. External torso force remains zero. This is a causal interaction control, not an autonomous task demonstration.
- A 0.4 s sensory signal-block followed by restoration stops and resumes actual afferent spikes and changes central readouts under a fixed generative cue. Readouts show ripple and lag; this does not demonstrate optimal Bayesian inference or calibrated uncertainty. Activity/confidence is not posterior precision.
- With CNS disabled, currents, physical trajectories, action probabilities and resource ledgers exactly match the frozen v0.6 constructor over the 3.2 s regression in both task modes.

## Matched physical walking

Both arms use the same supplied body, floor friction 1.1, seeded physical perturbations and policy RNG seeds. These are two development acceptance seeds, not a held-out benchmark. Strict upright means torso tilt ≤0.25 rad and height ≥0.55 m.

| Seed | Controller | Falls / resets | Strict upright | Signed upright speed (m/s) | Qualified foot cycles |
|---:|---|---:|---:|---:|---:|
| 17 | Frozen v0.6 | 0 / 0 | 100.00% | 0.03173 | 49 |
| 17 | CNS enabled | 0 / 0 | 100.00% | 0.03159 | 50 |
| 29 | Frozen v0.6 | 0 / 0 | 100.00% | 0.03096 | 54 |
| 29 | CNS enabled | 0 / 0 | 100.00% | 0.03836 | 49 |

Pooled speed is 0.03498 m/s with CNS versus 0.03135 m/s for the frozen baseline (111.58% of baseline progress). The declared preservation gates pass: zero falls/resets, at least 99% strict upright time, real foot clearance/flight/recontact, at least 2 cycles per leg, speed at least 0.015 m/s and at least 80% of baseline. Both CNS runs remain below the historical 0.04 m/s target.

## Matched resource task

One unforced seed 17 encounter uses the default patch at 4.5 m and runs for 240 s, including time standing after reserve completion. Both arms remain 100% strictly upright, with zero falls/resets, finite conserved resource stock and no external torso forces.

| Controller | First patch contact | First transfer | Reserve full |
|---|---:|---:|---:|
| Frozen v0.6 | 134.38 s | 137.19 s | 139.13 s |
| CNS enabled | 102.01 s | 103.92 s | 105.83 s |

These point comparisons do not establish a general neural benefit. Causal contribution and preserved behavior are the supported conclusions.

## Separate exact live-page check

The deployed configuration uses friction 1.0 and no initial velocity perturbation, so it is reported separately. Its unforced seed 17 CNS encounter reaches the patch at 124.39 s, begins transfer at 127.60 s and fills the reserve at **129.54 s**. It remains in the patch for another 12 s, with zero falls/resets, 100% strict upright time, minimum torso height 0.749 m and maximum tilt 0.1725 rad. Stock 0.323035 plus consumed 0.676965 equals 1.

## Engagement, performance and provenance

Every recorded/current policy decision in the CNS physical trials uses neural context. The only raw fallback is the declared initial 0.35 s HH settling period; no subsequent fallback is observed. Raw safety/geometry channels are listed above and in the JSON protocol.

- CNS walking seed 17: 76 total HH cells; 99.42% neural-active time, 25/25 neural-context decisions; 60 simulated seconds in 30.85 wall seconds.
- CNS walking seed 29: 76 total HH cells; 99.42% neural-active time, 25/25 neural-context decisions; 60 simulated seconds in 31.88 wall seconds.

Headless wall times were measured during concurrent testing/build activity and are not browser frame-rate claims. All matched start/end source hashes agree, the frozen baseline hashes verify, and the separate live-page run shares the same core hashes. Four new causal/regression tests pass.

Reproduce the matched suite with `node scripts/validate-cns.mjs --all`; run bounded causal checks with `node --test tests/cns-validation.test.js`. The raw matched and separate live-page JSON files retain measurements and provenance.

Downloads: [matched raw data](cns-benchmark.json), [compact summary](cns-summary.json), [separate live-page data](cns-live-default.json).
