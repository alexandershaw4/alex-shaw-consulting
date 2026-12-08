# Walking comparison — v0.3

Matched seeds [17, 29, 43] and physical parameters; baseline v0.2, v0.3 learning, and v0.3 without learning each run for 90 s. A separate 30 s fresh-body evaluation compares trained v0.3 memory with an initial v0.3 model, with updating and information value disabled in both. Falls alone cannot establish improved walking: non-fall forward walking progress and standing exposure are reported alongside falls.

Seeds: 17, 29, 43. Continuous runs: 90 simulated seconds per seed. Fresh-body evaluations: 30 simulated seconds per seed.

| Controller | All falls | Walking falls / walking min | Completed non-fall progress (m/s) | Time upright | Time standing |
|---|---:|---:|---:|---:|---:|
| Previous v0.2 learner | 28 | 6.60 | 0.085 | 89.0% | 0.0% |
| Updated v0.3 learner | 32 | 7.57 | 0.084 | 87.9% | 5.5% |
| Updated, learning disabled | 14 | 3.53 | 0.038 | 94.8% | 52.8% |
| Trained model, fresh body | 9 | 6.00 | 0.078 | 89.5% | 4.4% |
| Untrained model, fresh body | 5 | 3.15 | 0.034 | 94.5% | 53.2% |

The progress metric sums signed forward displacement from completed full-horizon walking bouts that do not end in a fall, divided by total run time. It excludes standing, falls and reset jumps. This benchmark uses the same definition across both versions; the app's stricter live upright-progress metric also checks maximum tilt and minimum height. Time upright is measured independently from body pose.

The trained-model evaluation and untrained-model evaluation use fresh bodies, matched seeds and disabled updating and information value. They isolate the effect of retained learned predictions under that evaluation protocol. A model that stands still cannot establish better walking through low fall counts alone.

This is a small deterministic simulation comparison. The implementation learns within a supplied rhythmic action family; no rhythm is given a favourable empirical score or designated a winning gait. The same HH membranes, neural current gains, muscles, articulated mechanics and environment parameters are used across arms.

The primary result does not establish improved walking reliability. The updated learner maintains almost the same completed non-fall progress as the previous version while falling slightly more often. Trained memory produces more movement than the untrained model, with a movement-versus-risk trade-off.

Interpret the measured trade-off: Fewer falls alone are not sufficient. Check stable forward speed, completed walking bouts, upright fraction and standing exposure; the three matched seeds are a small experiment rather than a statistical guarantee.

The complete observations and source hashes are in [walking-benchmark.json](./walking-benchmark.json).

## Exploratory longer run

An additional unchanged 300 s run at seed 17 gives the same qualitative result: fall counts plateau rather than showing clear reliable-walking learning. It supplements the primary comparison and does not replace it.

| Simulated period | Falls | Non-fall progress (m/s) | Time upright |
|---|---:|---:|---:|
| 0–100 s | 10 | 0.080 | 89.5% |
| 100–200 s | 11 | 0.060 | 88.6% |
| 200–300 s | 10 | 0.078 | 89.5% |

Forward prediction MAE was 0.179 m versus 0.234 m for the fixed zero-movement prediction. Nominal95% intervals covered92/99 completed-bout outcomes; these intervals exclude falls and do not establish unconditional safety calibration. Raw data: [walking-long-run.json](./walking-long-run.json).
