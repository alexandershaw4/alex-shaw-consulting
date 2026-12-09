/** Browser orchestration of the original two-resident Island Observatory.
 * The model boundary and trace schemas follow Python v0.7.0. Random streams use
 * the browser's checkpointable generator; numerical inference is otherwise the
 * same model. No visitor or rendering state enters an agent's observations.
 */
import { Random } from './random.js';
import { PairWorld } from './pair_world.js';
import { SignalWorld } from './signal_world.js';
import { OfferWorld } from './offer_world.js';
import { PlayWorld } from './play_world.js';
import { PairAgent } from './pair_agent.js';
import { SignalAgent } from './signal_agent.js';
import { OfferAgent } from './offer_agent.js';
import { PlayAgent } from './play_agent.js';

export const MODEL_VERSION = 'browser-1.0.0';
const copy = value => structuredClone(value);

export class PairSimulation {
  constructor({seed=14, horizon=3, epistemic=true, learning=true, memory=true,
    context_schedule=null, layout_version='play', pair_start='separate',
    social_learning=true, signal_model=null, offers_visible=null,
    settling=null, object_epistemic=null} = {}) {
    if (!['pair','signal','offer','play'].includes(layout_version) || !['separate','encounter'].includes(pair_start))
      throw new Error('Pair runs start either separately or together at the Tidal Pools.');
    if (signal_model !== null && layout_version !== 'signal')
      throw new Error('The readiness model requires the signal layout.');
    if (offers_visible !== null && !['offer','play'].includes(layout_version))
      throw new Error('Offer visibility requires the offer or play layout.');
    if ((settling !== null || object_epistemic !== null) && layout_version !== 'play')
      throw new Error('Workshop model options require the play layout.');
    if (!Number.isInteger(horizon) || horizon < 1 || horizon > 5)
      throw new Error('Planning horizon must be an integer from 1 to 5.');
    this.config = {seed,horizon,epistemic,learning,memory,layout_version,pair_start,social_learning};
    if (context_schedule !== null) this.config.context_schedule = copy(context_schedule);
    const agent_options = {horizon,epistemic,learning,memory,social_learning};
    const world_options = {seed,context_schedule,start_together: pair_start === 'encounter'};
    let world_type = PairWorld, agent_type = PairAgent;
    if (layout_version === 'signal') {
      this.config.signal_model = signal_model ?? true;
      agent_options.signalling = this.config.signal_model;
      world_type = SignalWorld; agent_type = SignalAgent;
    } else if (layout_version === 'offer' || layout_version === 'play') {
      this.config.offers_visible = offers_visible ?? true;
      world_options.offers_visible = this.config.offers_visible;
      world_type = OfferWorld; agent_type = OfferAgent;
      if (layout_version === 'play') {
        this.config.settling = settling ?? true;
        this.config.object_epistemic = object_epistemic ?? true;
        world_options.settling = this.config.settling;
        agent_options.object_epistemic = this.config.object_epistemic;
        world_type = PlayWorld; agent_type = PlayAgent;
      }
    }
    this.world = new world_type(world_options);
    this.agents = Object.fromEntries(this.world.layout.residents.map(resident =>
      [resident.id, new agent_type(this.world.layout, agent_options)]));
  }

  initial() {
    return {world:this.world.initial(), residents:Object.fromEntries(
      Object.entries(this.agents).map(([resident,agent]) => [resident, {
        belief:agent.initial(), decision_rng:new Random(`${this.config.seed}:decision:${resident}`).getstate(),
      }]))};
  }

  step(checkpoint) {
    const world = checkpoint.world;
    const traces = {}, proposals = {}, saved = {};
    for (const [resident,agent] of Object.entries(this.agents)) {
      const previous = checkpoint.residents[resident];
      const observation = this.world.observe(world,resident);
      const [belief,inference] = agent.update_with_trace(previous.belief,observation);
      const plan = agent.plan(belief,observation);
      const rng = new Random(0);
      rng.setstate(previous.decision_rng);
      const [action,sampling] = sample_action(plan.alternatives,rng);
      proposals[resident] = action;
      traces[resident] = {observation,world:resident_summary(world,resident),belief,inference,
        decision:{action,plan,sampling}};
      saved[resident] = {belief,decision_rng:rng.getstate()};
    }
    const [next_world,executions,interactions] = this.world.step(world,proposals);
    for (const [resident,trace] of Object.entries(traces)) {
      const body = next_world.residents[resident];
      const result = {cue:body.cue,outcome:body.outcome};
      if ('play' in next_world) result.play = next_world.play.feedback[resident];
      Object.assign(trace,{next:resident_summary(next_world,resident),result,execution:executions[resident]});
    }
    const event = {tick:world.tick,time:new Date().toISOString(),model_version:MODEL_VERSION,
      schema_version:2,world:world_summary(world),next:world_summary(next_world),residents:traces,interactions};
    // Clone traces at this boundary: future simulation ticks and viewer controls
    // must not mutate the historical evidence stored for a decision.
    return [copy(event), {world:next_world,residents:saved}];
  }

  counterfactual(event,resident) {
    if (!(resident in this.agents)) throw new Error('Choose resident amber or moss.');
    const trace = event.residents[resident], agent = this.agents[resident];
    const belief = trace.belief, observation = trace.observation;
    const compared = {baseline:trace.decision.plan,
      with_memory:agent.plan(belief,observation,{use_memory:true}),
      without_memory:agent.plan(belief,observation,{use_memory:false}),
      without_epistemic:agent.plan(belief,observation,{use_epistemic:false}),
      without_partner_model:agent.plan(belief,observation,{use_partner_model:false}),
      memory:belief.memory};
    if (this.config.layout_version === 'signal')
      compared.without_signalling = agent.plan(belief,observation,{use_signalling:false});
    if (['offer','play'].includes(this.config.layout_version))
      compared.without_offer_channel = agent.plan(belief,observation,{use_offer_channel:false});
    if (this.config.layout_version === 'play') Object.assign(compared,{
      without_calming_preference:agent.plan(belief,observation,{use_settling:false}),
      without_object_epistemic:agent.plan(belief,observation,{use_object_epistemic:false}),
      without_projects:agent.plan(belief,observation,{use_projects:false}),
    });
    return copy(compared);
  }
}

export const create_simulation = config => new PairSimulation(config);

export function sample_action(alternatives,rng) {
  if (!alternatives.length) throw new Error('No legal action available.');
  const cumulative = [];
  let total = 0;
  for (const item of alternatives) cumulative.push(total += item.probability);
  if (!(total > 0) || !Number.isFinite(total)) throw new Error('Invalid action probabilities.');
  const draw = rng.random(), threshold = draw * total;
  // bisect_right with hi = n-1 matches Python's Random.choices boundary.
  let index = 0;
  while (index < alternatives.length - 1 && threshold >= cumulative[index]) index++;
  return [alternatives[index].action,{draw,lower:index ? cumulative[index-1]/total : 0,
    upper:cumulative[index]/total,most_probable_action:alternatives[0].action}];
}

function world_summary(world) {
  return Object.fromEntries(['context','availability','objects','residents','offers','play']
    .filter(key => key in world).map(key => [key,world[key]]));
}
function resident_summary(world,resident) {
  const body = world.residents[resident], objects = world.objects;
  return {location:body.location,energy:body.energy,hydration:body.hydration,braced:body.braced,
    context:world.context,availability:world.availability,objects:{...objects,carried:objects.carried[resident]}};
}
