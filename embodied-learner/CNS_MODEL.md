# A spiking sensory and central layer

The v0.7 experiment adds Hodgkin–Huxley sensory compartments, spinal interneurons and a recurrent body-state observer to the articulated animal. The observer contributes estimates to policy evaluation; spinal activity contributes bounded joint-torque requests. The supplied walking scaffold remains available as an explicit alternate observation/control mode.

This is a hybrid computational model. Its Bayesian movement learner, expected-free-energy calculation, phase basis, inverse kinematics and contact-aware support allocator are numerical algorithms. A complete probabilistic world model or planner has not been implemented in HH membranes.

| Population | Compartments | Role |
|---|---:|---|
| Sensory afferents | 28 | Opposing stretch channels for eight joints, four foot-contact channels and opposing channels for four body quantities |
| Spinal interneurons | 16 | Opposing reflex channels for eight joints |
| Central observer | 16 | Eight signed error cells and eight signed body-state cells |
| Existing motor units | 16 | Antagonistic muscle recruitment at eight joints |

There are 76 HH compartments altogether. These are supplied toy populations, not a reconstruction of an animal's cell types or anatomy.

## What passes through spikes

```mermaid
flowchart TD
  S["Physical sensations"] --> A["HH sensory populations"]
  A --> C["Recurrent HH body observer"]
  A --> I["HH spinal interneurons"]
  C --> P["Numerical policy evaluation"]
  P --> T["Support and limb requests"]
  T --> I
  I --> M["HH motor neurons and muscles"]
  T --> M
  M --> S
```

Peripheral transduction maps measured joint stretch, ground contact, body velocity and posture into receptor currents. Those currents are supplied observation mechanisms, just as the body geometry is supplied. Central estimates must be decoded from the actual central spike trains. No separate numerical posterior is computed and then painted onto these neurons.

The neural observation channels are forward velocity, lateral velocity, roll and pitch. In neural mode, policy-context fields that duplicate these channels are derived from the neural readout as well. Raw joint positions, foot contacts, height and other explicitly retained safety measurements remain available to the numerical walking scaffold. The raw reference values displayed in the inspector are diagnostic ground truth for comparison; they are not silently blended into the neural estimate.

Compass heading, vertical velocity and yaw rate remain numerical geometry/sensor channels. The visible resource position and patch geometry also remain numerical observations. This experiment adds neural body-state processing; it does not add a spiking visual system or a neural resource/world representation.

The first warm-up interval and any numerical failure use a reported fallback state. Experimental lesions do not silently restore the missing neural signal through a raw-sensor substitute. Turning the CNS off deliberately selects the original supplied controller and observation path. Movement memories from different observation modes are kept separate.

## Membranes, transmission and readout

Each new compartment follows the same classical sodium, potassium and leak-current equations:

$$
C\dot V=I_{\rm receptor/descending}+g_E(E_E-V)+g_I(E_I-V)
-120m^3h(V-50)-36n^4(V+77)-0.3(V+54.4).
$$

Voltage is in mV, current density in µA/cm² and conductance in mS/cm², with capacitance 1 µF/cm². Excitatory and inhibitory reversal potentials are 0 and −80 mV. Synaptic conductance decays exponentially and increases only when a connected presynaptic membrane produces an upward zero-millivolt crossing. Newly released transmitter reaches its target on a later integration step. Spikes do not reset voltage.

Gate integration uses steps no larger than 0.025 ms. The new population kernel accelerates gate calculations with an interpolated lookup table; the original motor-neuron integrator remains unchanged. Tests compare the new implementation with that reference and check synaptic causality, order independence and integration convergence.

Filtered spikes provide a rate code:

$$
\dot r_i=-r_i/\tau_r+\sum_k\delta(t-t_i^k)/\tau_r,
\qquad \hat x=D\,r.
$$

The default rate filter has a 0.2 s time constant. Each body's signed scalar is read from an opposing central pair, scaled by 0.25 m/s for either velocity channel or 0.4 rad for either posture channel, with a supplied 24 Hz opponent span. Receptor current uses a tonic 25 µA/cm² plus or minus ten times the normalized sensation, bounded to 0–40 µA/cm². This operating range was measured with the simulated HH membrane and avoids using its firing threshold as a linear analogue code. The estimate still has finite-rate ripple and delay.

The designed comparison pathway uses decoded afferent evidence, the current central readout and a supplied prediction cue. The velocity cue is the current learned bout-displacement prediction divided by its 2.4 s horizon; posture cues prefer a level body. These change the currents of error and state HH cells. Actual error-cell readouts are kept separate from the numerical innovations used to drive those cells. Policy evaluation consumes the resulting neural body context at the bout decision points.

The fixed decoding rule, receptor gains, recurrent connectivity and reflex bounds are engineering choices. They do not establish learned anatomy, biological cell-type specificity or an exact implementation of Bayesian inference. The observer is a small conductance-based state estimator; the learned probabilistic model consumes its outputs in separate numerical computation.

The circuit also includes supplied rate-to-current comparison pathways: filtered afferent and central spike rates determine additional currents in error, state and spinal populations. Thus not every effective connection is resolved into an explicit conductance synapse or an additional biological interneuron. The explicit conductance projections respect their assigned excitatory/inhibitory types; the entire hybrid circuit is not claimed to obey Dale's principle. Both these abstract pathways and the explicit recurrent synapses participate in the observer.

Spinal outputs modify requested joint moments before the existing recruitment mechanism. The physical path remains input current → HH spike → muscle activation → equal and opposite limb torques → ground contact. No CNS output applies force directly to the torso, sets joint positions or animates a gait.

The default additional spinal request is bounded to ±0.03 Nm per joint and additionally limited by remaining nominal active muscle capacity. This is a small contribution alongside the supplied support and swing requests. Initial neural rate-code settling uses an explicitly reported 0.35 s fallback interval. Lesions retain the neural observation mode; existing spikes and filtered rates are allowed to decay rather than being erased.

## What the experiments establish

The relevant tests are causal: blocking sensory transmission must change central estimates; changing central activity must change the context supplied to policy evaluation; blocking spinal activity must change neural motor input or physical response. A short sensory interruption tests how the observer behaves when evidence disappears. Because the supplied support scaffold remains active, a lesion does not have to cause a fall to establish a contribution.

Walking preservation and resource use are checked separately on real articulated bodies. These development checks test whether the added circuit preserves useful behavior and contributes causally. They do not establish that it improves walking, learns its own synaptic architecture or replaces the whole controller. Recorded v0.5/v0.6 evidence belongs to the original source versions. The frozen v0.6 simulation is retained for matched comparisons.

See [the current CNS results](./CNS_RESULTS.md) for measured outcomes, source hashes, conditions and limitations.

## Related primary work

- [Boerlin, Machens and Denève (2013), Predictive Coding of Dynamical Variables in Balanced Spiking Networks](https://doi.org/10.1371/journal.pcbi.1003258). This derives predictive computation with integrate-and-fire neurons; substituting HH cells does not automatically preserve the derivation.
- [Schwemmer et al. (2015), Constructing Precisely Computing Networks with Biophysical Spiking Neurons](https://doi.org/10.1523/JNEUROSCI.4951-14.2015). This extends spike-based computation to biophysical membranes and finite synapses with specific compensating mechanisms. The present toy observer is inspired by that direction, not a reproduction of its computational equivalence.
- [Rybak et al. (2006), Modelling spinal circuitry involved in locomotor pattern generation](https://doi.org/10.1113/jphysiol.2006.118711). This motivates separating afferent, interneuron and motor pathways in a supplied locomotor circuit.
