# Physical balance comparison — v0.4

The balanced-learning arm did not meet all four predeclared numerical criteria. These measurements do not establish the specified improvement in walking reliability.

The added balance controller is a **supplied fast postural reflex**, not learned balance. It uses sensed gravity, body motion and support to adjust expected joint positions; the existing proprioceptive HH currents, spikes, antagonistic muscles and physical joints produce the correction. The HH membrane equations and physical plant are unchanged across the three arms.

## Confirmation measurements

Matched confirmation seeds: 29, 43, 71, 101. Duration: 90 simulated seconds per seed and arm. Development seed 17 is excluded.

| Controller | All falls | All-origin falls / walking min | Non-fall forward progress (m/s) | Pose-qualified forward progress (m/s) | Time upright | Time standing |
|---|---:|---:|---:|---:|---:|---:|
| v0.3 · no posture reflex · learning | 37 | 7.17 | 0.076 | 0.055 | 89.3% | 8.3% |
| v0.4 · supplied posture reflex · learning | 24 | 4.22 | 0.054 | 0.038 | 82.9% | 1.3% |
| v0.4 · supplied posture reflex · updating + information value off | 6 | 2.51 | 0.019 | 0.011 | 98.5% | 58.7% |

All-origin fall rate changed from 7.17 to 4.22 per walking minute (-41.2%). Completed non-fall signed progress changed from 0.0760 to 0.0537 m/s; pose-qualified progress changed from 0.0547 to 0.0384 m/s. Time upright changed from 89.3% to 82.9% (-6.4 percentage points). Fewer counted falls alongside reduced forward progress and reduced upright time do not establish better balance.

The primary fall metric counts **all falls, including falls originating during standing**, divided by walking exposure in minutes. It is undefined when there is no walking exposure. The progress metric is the signed forward displacement from completed, full-horizon non-fall walking bouts divided by **total simulated run time**. It excludes standing, interrupted falling bouts and reset jumps; backward movement stays negative. Time upright is measured independently from body pose. The separately reported pose-qualified progress requires a completed non-fall walking bout with maximum tilt below 0.65 rad and minimum height above 0.45 m throughout the bout; signed distance is again divided by total run time. It is stricter than merely completing a bout without a counted fall.

## Predeclared checks

| Prospective criterion | Required | Measured | Met? |
|---|---:|---:|:---:|
| Fall rate relative to v0.3 | ≤ 50% | 58.8% | No |
| Forward progress relative to v0.3 | ≥ 80% | 70.7% | No |
| Signed non-fall forward progress | ≥ 0.030 m/s | 0.054 m/s | Yes |
| Time spent walking | ≥ 50% | 94.9% | Yes |

All four criteria must pass. Standing still or making tiny movements cannot meet the walking-exposure and forward-progress requirements. This small deterministic simulation comparison is not a statistical guarantee of robustness.

The balanced arm with updating and information value disabled measures what the supplied posture scaffold can do without those two mechanisms. Any additional contribution of learned movement predictions must be assessed against that arm; a reduction in falls alone does not show that balance was learned.

After a fall the apparatus restores the initial stance and records the reset. This is not learned self-righting. Movement remains within a supplied rhythmic action family, together with a stand/settle option.

## Original seed 101: persistent tilted blockage

The balanced-learning arm recorded 1 fall, but its upright time was 55.0% versus 91.3% for v0.3. Between sampled times 67.5 and 89.5 s, world-space forward position changed by only 0.0118 m. Late completed bouts had maximum tilt between 1.125 and 1.153 rad. These observations show that low counted falls can coexist with a persistently tilted, almost stationary body.

Persistent tilted blockage is consistent with the trajectory. Contact with the lane object is a plausible cause, but object pose/contact was not recorded in these original frames, so causal attribution is an inference. The interpretation is not that every instantaneous tilt remained below a fall/reset threshold. This original failure remains part of the primary comparison.

## Separate development-only feedback probe

Seed 17, 30 simulated seconds per arm. Both arms receive the same predeclared rhythm sequence with movement updating and information value disabled; only postural feedback is toggled in the same v0.4 implementation. This probe is development evidence and does not replace or add seeds to the confirmation comparison.

| Controller | All falls | All-origin falls / walking min | Non-fall forward progress (m/s) | Pose-qualified forward progress (m/s) | Time upright | Time standing |
|---|---:|---:|---:|---:|---:|---:|
| Same forced rhythms · posture feedback off | 3 | 6.43 | 0.094 | 0.028 | 89.5% | 0.0% |
| Same forced rhythms · posture feedback on | 2 | 4.21 | 0.057 | 0.016 | 93.9% | 0.0% |

## Exploratory open-lane probe after the original results

The controller was frozen and a separate environment was tested with seeds 113, 127 for 60 s per arm. The lane object was moved to z = 4.0 m, with this placement reapplied after every reset in both arms. This is a changed-environment exploratory probe, not a replacement for the failed original confirmation.

| Controller | All falls | All-origin falls / walking min | Non-fall forward progress (m/s) | Pose-qualified forward progress (m/s) | Time upright | Time standing |
|---|---:|---:|---:|---:|---:|---:|
| Open lane · v0.3 without posture reflex | 16 | 9.41 | 0.101 | 0.066 | 86.2% | 7.4% |
| Open lane · v0.4 supplied posture reflex | 11 | 6.00 | 0.092 | 0.035 | 91.7% | 2.9% |

In this probe, the all-origin fall-rate ratio was 63.7% and completed non-fall signed progress retained 90.8% of the old controller's value. The balanced controller still recorded 11 falls over 120 simulated seconds. These descriptive measurements do not establish reliable locomotion, learned balance or a passed prospective confirmation. The pose-qualified column remains separate from completed non-fall progress.

Complete per-seed observations, settings and source hashes: [balance-benchmark.json](./balance-benchmark.json). Compact pooled measurements: [balance-summary.json](./balance-summary.json).
