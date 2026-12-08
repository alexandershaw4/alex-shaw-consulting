# Resource encounters — v0.6

8 December 2026. These are development checks after tuning the resource task, not held-out evidence of generalization. The prior v0.5 walking reports retain their own source hashes and task.

Both runs use fresh Bayesian movement models, default body and patch at (4.5, 0), actual HH-driven muscles and Rapier contacts. No action was forced and no memory was imported. Every request still uses the same support and footstep controller.

| Seed | First patch contact | First resource transfer | Reserve full | Falls / resets | Remaining stock | Neural spikes |
|---|---:|---:|---:|---:|---:|---:|
| 17 | 108.50 s | 110.82 s | 112.74 s | 0 / 0 | 32.6% | 38,707 |
| 29 | 171.00 s | 174.68 s | 176.65 s | 0 / 0 | 31.3% | 64,775 |

Both animals remained within the patch for the 12-second follow-up after replenishment. Stock plus consumed stock remained equal to the starting inventory. Maximum directly applied torso force was zero in both runs. The final source hashes matched throughout each run and matched between runs; full frame observations and hashes are in [resource-results.json](./resource-results.json).

## Supplied resource mechanics and preferences

A finite patch replenishes an abstract reserve. Transfer requires continuous occupancy for at least 0.6 s, strict upright pose (tilt ≤0.25 rad and height ≥0.55 m), at least three raw floor contacts, 150 ms averaged horizontal speed magnitude ≤0.025 m/s and instantaneous speed ≤0.075 m/s. The speed sensor averages magnitude so opposite motions cannot cancel. Replenishment is at most 0.35 reserve units/s; reserve is bounded at one. Consumption is credited from measured physical timesteps, never from predicted arrival. This is an abstract feeding/charging affordance, without a mouth or digestion model.

The planner evaluates learned Gaussian body-displacement predictions and a supplied approximate patch/dwell/stock observation model. Its slow-speed forecast is capped by the integrated Gaussian probability, avoiding optimistic credit from a coarse quadrature node. Actual physical eligibility is checked independently.

Inside the actual patch, a supplied stillness preference additionally penalizes `60 × [(amplitude/0.6) × (frequency/0.9)]²` for the requested rhythmic drive. It is independent of phase pattern and action identity. This is an explicit motor-intent preference, not a learned energy estimate or a stored good gait. Stand/settle remains in the same softmax action comparison; no action is forced on arrival. Lower-precision development probes sometimes walked through the patch, which motivated the stronger stillness preference. Those probes are retained under validation/.

The body, HH membrane equations, muscle laws, support allocation, footstep rules and continuous-walking scores were preserved. The API defaults to walking only; the live page explicitly selects resource visits. New encounter is an external apparatus reset that restores stock while retaining learned movement models.

## Spike view

All 16 raster rows use actual recorded HH upward zero-millivolt crossings. Reading the raster changes neither motor dynamics nor voltage-recording flags. The display retains a selected voltage view and a selected-neuron highlight in the raster.

## Reproduction

Run `node scripts/validate-resource.mjs` for the unforced two-seed task. Run `npm test` for neural, physical, resource and planner regressions. Resource-specific tests include fast/outside/downed/unsupported/depleted controls, finite stock, temporal dwell, visit/reset bookkeeping, true HH-supported transfer and unchanged walking when the task is disabled. Search, steering, a mouth and digestion are outside the present task.
