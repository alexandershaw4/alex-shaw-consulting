# Walking foundation physical validation

Result: **the held-out walking criterion was not met** (0/4 runs). Each run is assessed separately; pooled averages cannot turn a failed run into a pass.

Measured across 4 held-out runs: 0 falls, 0 resets, 100.00% strict upright time and 380 qualified physical foot cycles. Upright signed forward speeds range from 0.0194 to 0.0301 m/s against the unchanged 0.04 m/s target.

The controller is a supplied contact-wrench and foot-placement scaffold. It recruits antagonistic muscles through integrated Hodgkin–Huxley neurons; support targets do not directly move the torso. The v0.5 body uses explicit anatomical sizing: rest angles hip 0.4 rad / knee -0.8 rad, tendon stiffness hip 4 / knee 4 Nm/rad and maximum isometric muscle moment 6 Nm. The object remains outside the walking lane through resets. This experiment tests physical walking, not acquisition of the controller or a learned-gait advantage.

The prospective protocol uses seeds 211, 223, 227, 229 for 120 s each, with recorded, seeded initial torso horizontal velocities within ±0.02 m/s and angular velocities within ±0.03 rad/s. No continuous external pushes are used. The first 1 s earns no progress or stepping credit but remains in the total elapsed-time denominator.

Each run must have zero falls and resets; at least 99.00% of total time with tilt ≤0.25 rad and torso height ≥0.55 m; signed world-forward motion while upright ≥0.04 m/s; net forward displacement ≥4.8 m; at least 24 actual swing/touchdown cycles, with ≥2 per leg. A foot cycle needs ≥2 cm floor clearance, ≥30 ms off contact and recontact. Reset jumps receive no movement credit.
The observer uses raw physics contacts throughout. Short-lived near-floor contact continuity in the controller earns no stepping or contact-exposure credit in the measurements.

| Seed | Falls / resets | Strict upright | Upright signed progress (m/s) | Net forward (m) | Swings by leg | Standing selected | Passed? |
|---:|---:|---:|---:|---:|---|---:|:---:|
| 211 | 0 / 0 | 100.00% | 0.0299 | 3.583 | 21 / 18 / 28 / 31 | 0.00% | No |
| 223 | 0 / 0 | 100.00% | 0.0280 | 3.355 | 20 / 20 / 31 / 28 | 2.00% | No |
| 227 | 0 / 0 | 100.00% | 0.0194 | 2.333 | 12 / 15 / 20 / 30 | 4.00% | No |
| 229 | 0 / 0 | 100.00% | 0.0301 | 3.606 | 23 / 19 / 34 / 30 | 0.00% | No |

Unmet criteria: Seed 211: uprightForwardProgress, usefulNetDistance. Seed 223: uprightForwardProgress, usefulNetDistance. Seed 227: uprightForwardProgress, usefulNetDistance. Seed 229: uprightForwardProgress, usefulNetDistance.

Development ablations (seed 17; excluded from held-out confirmation):

| Condition | Duration | Falls / resets | Strict upright | Upright progress (m/s) | Swings | HH spikes | Walking passed? |
|---|---:|---:|---:|---:|---:|---:|:---:|
| stand | 10 s | 0 / 0 | 100.00% | -0.000 | 0 | 1304 | No |
| hh-off | 30 s | 0 / 0 | 2.97% | 0.000 | 0 | 0 | No |

Ablation checks: **passed**. Standing must remain stable yet fail the walking criterion. Disabling all HH motor currents must leave no recruitment and fail walking. These ablations prevent stability alone or passive sliding from being called a walking result.

## Supplementary ten-minute run

The same frozen body/controller completed a separate 600 s run, seed 347, with **0 falls and 0 resets**, 100.00% strict upright time, 16.020 m forward travel and 459 qualified physical foot cycles. Upright signed speed was 0.02670 m/s, still below 0.04 m/s. This supports a stable crawling foundation in this clear-lane condition; it does not change the primary failed speed/distance verdict.

## Separate retained-memory evaluation

The prespecified seed 211 checkpoint was compared with an initial model on fresh bodies with matched mechanical initial conditions and policy seeds 307/311, 60 s per run. Learning and information value were disabled in both arms; learned-weight hashes remained unchanged. Anatomy, supplied contact/footstep controller and HH muscle actuation were identical.

| Retained model | Total evaluated time | Falls / resets | Strict upright | Upright forward speed | Physical foot cycles |
|---|---:|---:|---:|---:|---:|
| Trained memory | 120 s | 0 / 0 | 100.00% | 0.03322 m/s | 104 |
| Initial memory | 120 s | 0 / 0 | 100.00% | 0.01983 m/s | 62 |

Trained memory produced 67.5% greater pooled signed forward progress; both paired seeds improved. This is descriptive evidence that retained learned movement/hazard memory improved high-level choices within the supplied controller on these two seeds. It does not show that balance or gait generation was learned, or establish general robustness. Both arms still missed 0.04 m/s, and the primary validation verdict remains unchanged.

Physical-source hash guard: unchanged during every run. Reproduce with `node scripts/validate-locomotion.mjs`, then `node scripts/validate-locomotion.mjs --controls` and `node scripts/report-locomotion.mjs`.
