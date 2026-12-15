# Warehouse Scout validation

This is a first research prototype. The exact decision assay, physical locomotion checks and warehouse missions establish different things and are reported separately.

## Exact inference and evidence checks

The JavaScript exact finite assay reproduces the earlier Python result: recursive belief planning has expected verification success 0.91 versus 0.75 for fixed action sequences with replanning after actual observations. Assigned energy is 0.90 versus 0.15, respectively. These are exact expectations in a four-state decision model, not success rates measured in the warehouse.

The shared criterion and matched prospective horizon are tested. Additional tests cover posterior normalization, joint reinterpretation of missing detections, uninformative or unavailable views, identified-label learning, target reset, validated memory import, absorbing certified success, task urgency, hypothetical-origin travel cost, known-map route distances and expected return cost.

## Purely legged development checks

The purely legged development model has 84 HH compartments: 60 inherited sensory/spinal/central compartments and 24 motor compartments. Four added physical hip-yaw joints extend the original eight hip/knee joints. These checks concern that model; the first release uses the wheel-footed variant selected during development. Both variants retain a numerical search planner.

The deterministic three-waypoint development assay reached each waypoint within 0.18 m. It completed in 72.27 simulated seconds with 96 foot cycles, zero falls, zero apparatus resets, no applied chassis propulsion/support forces and no numerical navigation torque on the torso. Strict upright time was 100%; minimum torso height was 0.749 m and maximum tilt was 0.145 rad. Final reserve was 0.9449 after 826.98 J of effective expenditure from the supplied 15 kJ reserve capacity.

Runtime module hashes matched before and after this run. Raw observations and provenance are in `tests/robot-validation-result.json`; reproduce with `node tests/robot-validation.mjs`.

The causal motor-silencing check distinguishes upright physical stepping from passive sliding. In an eight-second development control, the intact robot made 0.484 m of strict upright progress and 14 foot cycles. With HH motor input disabled, strict upright progress and foot cycles were both zero. Raw passive displacement is excluded from the walking claim.

The motor HH lookup implementation retains integration steps at most 0.025 ms. Its reference check matches spike count with maximum membrane-voltage difference below 0.1 mV in the tested input condition. This is an implementation convergence check, not evidence of biological fidelity beyond the supplied model.

The dashboard uses the HH implementation's 0.1 ms membrane samples and recorded zero-crossing timestamps over a 500 ms display window. Plotting is separate from inference; total spike counters retain integrated event counts.

## Development mission failure and body choice

The initial legged seed-17 mission failed at 880.98 simulated seconds. It completed seven observations, obtained two candidate detections in bay B3 and reached target probability 0.9913, but could not complete the tight physical verification approach beside the shelf. It had no falls and did not count interrupted navigation as success. The frozen-source result is retained in `validation/seed17-before-navigation-fix.json`.

Subsequent legged pivot work improved bounded turns, but tight-route execution remained the limiting engineering issue. The user selected a wheel-footed HH robot to prioritize search and reasoning. The incomplete pure-leg close-approach fixture is retained separately and is not a passed return test. Release mission results must be attributed to the wheel-footed variant rather than the earlier body.

## Physiology and learning limits

Reserve and fatigue are explicit effective models. The wheel-footed release has a supplied reserve capacity of 2,000 J; the slower pure-leg development body retains 15,000 J. Expenditure includes basal, activation and positive mechanical-work terms. Fatigue reduces muscle/drive force. Dock replenishment requires physical occupancy and low speed. Exhaustion removes motor recruitment.

The planner uses current bodily condition, learned travel-cost estimates and a declared conservative reserve supervisor. It does not yet propagate a complete fatigue/metabolic state through every hypothetical branch. Learned movement costs are estimates rather than calibrated guarantees.

Detector parameters are learned only from independently identified examples. An unknown-target miss cannot label its own target absence. A declared detector-condition intervention resets condition uncertainty while withholding the new hidden value.

## Wheel-footed release body

The release adds four physical wheel hinges and eight opposing HH drive compartments. It has 92 HH compartments in total, 32 motor/drive compartments and 16 physical joints. The original articulated leg-support muscles remain active. Wheel drive is a robotic actuator transduction from HH spikes, not a claim that the tyres are biological muscles. Wheel speed control, steering geometry and stance posture control are supplied.

Wheel positions and rotations are read from rigid-body physics. Axle torques act on both the wheel and its parent leg, and floor contact produces locomotion. The torso receives no direct navigation force or prescribed pose update.

The focused shelf regression physically reached the close inspection view in 8.37 simulated seconds, then performed a 180-degree turn and returned to the central aisle in 11.35 seconds. It had no falls, a clear target view and unchanged source during execution. Raw results are in `validation/wheel-navigation-close-return.json`. This focused development run preceded the release reserve-capacity change; the final mission uses the 2 kJ variant.

## Complete release mission

The unforced seed-17 recursive-planner mission passed with the final wheel-footed body and 2 kJ reserve. The robot received eight physical observations, verified the target in bay B3 at 39.58 simulated seconds and physically reached the dock at 64.83 seconds. It had zero falls and 81.8% reserve remaining. The run contained nine high-level decisions and 16.54 m of measured body travel. There were 92 integrated HH cells, 16 physical joints and 389,466 integrated spikes by completion.

All runtime source hashes matched before and after the run for the initial release. The raw report is `validation/seed17-recursive.json`. Its 44.06 wall seconds are an executor measurement, not a guarantee of browser speed. This is one completed encounter, not the exact decision assay's 91% success result and not a general search-performance benchmark.

A second bounded encounter, seed 29, independently placed the target in B1. It verified the can at 19.35 simulated seconds and physically returned to the dock at 32.52 seconds, with zero falls and 90.0% reserve remaining. It used five high-level decisions, four physical observations and 6.21 m of measured body travel. Runtime source hashes again matched; raw results are in `validation/seed29-recursive.json`. These two encounters exercise different placements and do not establish a statistical success rate.

The wheel unit controls also pass: silencing wheel HH drive cells removes their spikes and drive torque and changes signed commanded progress. The unpowered wheels remain physically free to roll, so passive displacement is not called powered locomotion. A separate wheel-turn check completes 90-degree and 180-degree turns with less than 0.20 m translation and no falls. The complete automated suite contains 27 checks across the inference model, session/evidence, leg foundation and wheel body.

## Browser and build checks

The target-feedback revision changes presentation only: a default viewer-only reveal, a through-occlusion target beacon, and explicit verification/return/completion/failure feedback. Physics, sensing, inference and navigation module hashes still match both archived release missions. The feedback mapping was checked against both completed mission records and unsuccessful-return states, including the case where a can was verified but the mission did not finish. Showing the observer marker does not update robot beliefs.

The production bundle builds successfully. Browser inspection verifies the interface loads, but the available test browser reports WebGL disabled and cannot create a graphics context. Three-dimensional rendering and interactive end-to-end visual checks therefore remain unverified in that environment. A WebGL2-capable browser is required for the 3D view.

Physical simulation and Bayesian updates are validated headlessly, independently of rendering. Requested speed multipliers can be limited by computation; the simulation clock reports actual simulated time. The current robot is a cautious crawler.

## Scope of conclusions

The checks support an integrated prototype with real HH motor actuation, physical turning, evidence-sensitive beliefs and a recursive planner. They do not establish learned gait, neural implementation of the whole planner, learned pixel recognition, full metabolism or a general search advantage over other POMDP or reinforcement-learning methods. A broader matched multi-seed warehouse comparison remains a separate experiment.
