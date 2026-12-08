# The embodied learner — v0.5 walking foundation

Alex Shaw / CPNS Lab · 7 December 2026.

This version separates learning which movement to request from the immediate problem of supporting a physical body. A supplied controller distributes support across the feet, checks whether a foot can be lifted and recruits actual Hodgkin–Huxley motor neurons to move the joints. An explicit active-inference planner learns the consequences of its movement requests within that scaffold.

The first task is walking along a clear lane. The frozen held-out tests show stable physical stepping, with zero falls/resets and 100% strict upright time in four 120 s runs. All four runs remain below the predeclared 0.04 m/s speed target, so the complete walking criterion is not met. Measured results belong in [the walking foundation report](./LOCOMOTION_RESULTS.md), with the raw observations and source hashes alongside it. Earlier negative results remain available below.

The support estimate retains a previously measured stance contact for at most 60 ms only while that foot remains within 12 mm of the flat floor. Swing feet and contacts never measured are excluded. This permits a downward muscle request through brief near-floor bounce; it cannot create a ground force. Raw physics contacts still gate new releases and all reported swing, clearance, touchdown and progress measurements.

## Measured status

- Four held-out runs, 480 s total: zero falls/resets, 100% strict upright exposure, 380 measured foot cycles and 12.877 m signed forward travel. Speeds range from 0.0194 to 0.0301 m/s.
- A separate unchanged 600 s run at seed 347: zero falls/resets, 100% strict upright exposure, 459 measured foot cycles and 16.020 m signed forward travel.
- On fresh matched bodies at seeds 307 and 311, with updating and information value disabled in both arms, retained movement memory produced 0.03322 m/s versus 0.01983 m/s from the initial model, about 67.5% more progress. This isolates a retained-memory effect in two cases; the support controller and anatomy are supplied in both.

The current result is a stable, cautious crawl. The unchanged speed target is still unmet; the positive stability and memory results do not turn it into a passed speed validation. Standing and zero-HH-current controls confirm that standing alone is not walking, and physical stepping requires neural recruitment.

## Components and their roles

| Component | What it does | Supplied or learned? |
|---|---|---|
| Articulated body | Four legs, eight physical revolute joints, gravity, tendons and real floor contact | Supplied anatomy and mechanics |
| Support allocation | Distributes desired vertical support and pitch/roll moments across sensed contacts, subject to nominal muscle capacity | Supplied feedback control |
| Footstep coordination | Shifts support, permits a foot to lift, requests a swing and waits for sensed touchdown | Supplied contact and geometry rules |
| Muscle recruitment | Converts requested joint moments into input-current pulses for sixteen antagonistic HH compartments | Supplied nominal muscle inverse and activation feedback |
| HH circuit and muscles | Integrated membrane spikes recruit muscle activation; opposing muscles apply equal and opposite joint torques | Simulated biophysics, with unchanged governing equations |
| Movement and fall models | Predicts outcomes and fall risk from the requested rhythm and sensed body context | Learned Bayesian models |
| Expected free energy | Compares supplied rhythmic requests and stand/settle using predicted consequences and information | Explicit numerical planner using learned predictions |

The joint-response model remains diagnostic. The learned whole-body model affects action selection. This prototype does not claim that the full Bayesian planner emerges from the HH circuit.

## The body was redesigned explicitly

The earlier body had little extension reserve and limited sustained active moment. The new nominal anatomy is recorded rather than hidden inside a gain change:

| Parameter | Legacy body | Walking foundation |
|---|---:|---:|
| Hip passive rest angle | 0.25 rad | 0.40 rad |
| Knee passive rest angle | −0.50 rad | −0.80 rad |
| Hip / knee tendon stiffness | 8 / 8 Nm/rad | 4 / 4 Nm/rad |
| Maximum isometric muscle moment | 2.8 Nm | 6.0 Nm |

The moderate crouch leaves room to extend a supporting leg. More compliant tendons allow swing and weight transfer. The larger nominal actuator is explicit sizing: the HH activation filter sustains roughly 0.603 activation in the development measurement, so a nominal maximum is not a continuously available joint moment. Force-length and velocity dependence reduce capacity further. The support allocator uses a conservative nominal activation capacity of 0.54.

The HH membrane equations, spike-to-activation law and muscle/contact equations are unchanged. Their anatomical parameters have changed, so v0.5 is not a pure controller ablation on the v0.4 body. Experimental muscle weakness, ground friction and payload remain separate hidden interventions; the controller uses nominal anatomy rather than reading those true values.

## From support to a physical step

The controller asks how much upward support and pitch/roll correction are needed. A bounded least-squares allocation shares that request across the feet actually touching the floor:

$$
\min_f \|W(Af-w^*)\|^2+\lambda\|f-f_0\|^2,
\qquad f_{\min}\leq f\leq f_{\max}.
$$

Here, `w*` is the desired support and body moment, `A` describes the contact geometry and the force bounds account for nominal joint capacity. These are desired quantities, not forces applied to the torso. Contact geometry maps them into requested joint moments.

A foot is considered for lifting from its rhythmic phase request and how far it has fallen behind the body. There is no fixed four-leg order or stored winning gait. Before release, the other three feet must form a support triangle containing the sensed capture point with margin, and their force allocation must be feasible. The capture point approximates where the moving body needs support:

$$
c=p_{\mathrm{COM}}+\sqrt{h/g}\,v_{\mathrm{body}}.
$$

The coordinator can shift weight, wait or reconsider the candidate. A supplied smooth swing trajectory is converted into joint expectations through two-link kinematics. Actual joints are never assigned those positions. The present body has sagittal hip/knee hinges, without an invented sideways hip actuator.

## Requested torque still has to pass through HH spikes

The recruitment mechanism first subtracts the known passive tendon moment from the requested total moment:

$$
\tau^*_{\mathrm{active}}=\tau^*_{\mathrm{joint}}-\tau_{\mathrm{passive}},
\qquad
\tau_{\mathrm{passive}}=\mathrm{clip}[-k(q-q_0)-d\dot q,-8,8].
$$

A nominal inverse of the opposing muscle model gives desired activations. Each compartment accumulates the difference between desired and measured activation in an error budget. When the budget exceeds its threshold, it receives a 40 µA/cm² input pulse; otherwise its input is zero. Activation requests are bounded at 0.62. This pulse-density recruitment accommodates the HH firing-rate threshold without manufacturing spikes or writing membrane voltage.

The membrane remains the canonical conductance model:

$$
C\dot V=I_{\mathrm{input}}-g_{\mathrm{Na}}m^3h(V-E_{\mathrm{Na}})
-g_{\mathrm K}n^4(V-E_{\mathrm K})-g_L(V-E_L).
$$

HH integration uses steps no larger than 0.025 ms. In this motor circuit, activation decays with a 25 ms time constant and each integrated spike adds 0.22, bounded at one. The physical moment is then:

$$
\tau_{\mathrm{active}}=s\tau_{\max}
\left(a_+f_{L,+}f_{V,+}-a_-f_{L,-}f_{V,-}\right).
$$

The true strength multiplier `s` belongs to the physical world and is hidden from the controller. Only the resulting muscle moments and passive tendons act on the joints. Floor contact moves the torso. There is no direct torso support/propulsion force, kinematic limb animation or mechanical torque bypass around the neurons.

## What the agent learns

The existing 65-feature Bayesian model combines the requested rhythm with sensed joint angles and velocities, foot contacts, body motion, posture, phase and current motor state. It predicts a fixed 2.4 s movement horizon. Its coefficients learn outcomes of the **whole supplied support-and-stepping system**, rather than unconstrained muscle patterns.

Completed non-fall bouts update conditional displacement, instability and effort predictions. A fall or interruption records its actual exposure and updates the separate contextual fall model; shortened displacement is not treated as a completed horizon. Adaptive prediction noise and observed 95% interval coverage are diagnostics, not guarantees of calibration.

Expected free energy combines predicted outcome costs with information value:

$$
G(a)=\mathbb{E}[C(\mathrm{progress},\mathrm{instability},\mathrm{effort},\mathrm{fall})]
-\lambda I(\mathrm{future\ evidence};\mathrm{model}\mid a).
$$

Stand/settle is evaluated alongside rhythmic requests. The footstep gate can delay or reshape an unsafe request. Standing time, signed physical progress and actual foot cycles are measured separately. No movement-learning advantage or learned-balance claim follows from supplying this scaffold.

## The physical validation

The declared held-out protocol uses seeds **211, 223, 227 and 229**, each for **120 simulated seconds**. Every run must meet every criterion; a pooled average cannot rescue a failed run.

| Criterion | Required in each run |
|---|---|
| Falls and apparatus resets | Zero of both |
| Strict upright exposure | At least 99% of total time with tilt ≤0.25 rad and torso height ≥0.55 m |
| Signed forward movement while upright | At least 0.04 m/s, divided by total elapsed time |
| Net forward displacement | At least 4.8 m over 120 s |
| Physical stepping | At least 24 complete swings, including at least two for each leg |
| A counted swing | At least 2 cm floor clearance, 30 ms off contact and subsequent sensed touchdown |
| Direct torso force | Below the numerical audit bound of 10⁻⁷ N |

The first second receives no progress or foot-cycle credit but remains in time denominators. Reset jumps receive no movement credit. Each seed supplies recorded initial horizontal velocity perturbations within ±0.02 m/s and angular velocity perturbations within ±0.03 rad/s. There are no continuous external pushes.

Development-only controls use seed 17: a 10 s standing trial and a 30 s walking request with HH input currents disabled. Standing should fail the progress/foot-cycle criteria; disabling recruitment checks whether physical walking depends on the neural pathway. Results and causal-control outcomes must be inspected before a success claim.

## Reproduce and inspect

```bash
npm ci
npm test
npm run dev
```

Development runs are explicitly separate from held-out confirmation:

```bash
node scripts/validate-locomotion.mjs --seeds 17 --duration 60 --output validation/locomotion-development.json
npm run validate:locomotion
node scripts/validate-locomotion.mjs --controls
node scripts/report-locomotion.mjs
npm run build
```

The validator records source hashes at the beginning and end, seeded initial conditions, actual foot events, physical frames and per-run gates. The reporter checks complete held-out inputs, unchanged sources and the corresponding controls. It must report a failed run as failed.

The main implementation is in `locomotion-world.js`, `support-controller.js`, `footstep-coordinator.js`, `swing-kinematics.js`, `muscle-recruiter.js` and `locomotion-session.js` under `src/`. The unchanged movement model is in `src/movement-model.js`; strict observations and gates are in `src/locomotion-validation.js`.

Memories carry both `controllerVersion` and an anatomy signature containing rest angles, tendon stiffness and nominal muscle moment. A memory from another body/controller is rejected. Importing a compatible memory preserves the current physical body and motor phase rather than replaying an old motor state.

## Historical results remain visible

The [v0.4 balance comparison](./BALANCE_RESULTS.md) failed its prospective gates: fewer counted falls came with lower upright time and lower pose-qualified progress. The later clear-lane probe was exploratory and also did not establish reliable walking. The [v0.3 walking comparison](./WALKING_RESULTS.md) retains its negative result. These reports concern earlier bodies/controllers and do not validate the new foundation.

The separate [body-versus-object causal assay](./causal-assay.html) remains available. Obstacle navigation, manipulation, broader learned movement sequences and learning the support controller itself remain later experiments.
