// Faithful browser port of Island Observatory v0.7.0.
import { Random } from './random.js';
import { WORKSHOP_OBJECTS, apply_object_action, initial_objects, is_object_action, object_outcome_probability } from './objects.js';
import { make_expanded_layout, make_grid } from './terrain.js';

export const _CONTEXTS = ["wet", "dry"];
export const _SITE_AVAILABILITY = {"wet": {"west_spring": 0.88, "east_spring": 0.38, "grove": 0.91}, "dry": {"west_spring": 0.36, "east_spring": 0.88, "grove": 0.82}};
export const _EXPANDED_SITE_AVAILABILITY = {"wet": {"west_spring": 0.88, "east_spring": 0.38, "grove": 0.91, "tidal_pools": 0.72, "rain_cistern": 0.91, "berry_heath": 0.62, "salt_marsh": 0.94}, "dry": {"west_spring": 0.36, "east_spring": 0.88, "grove": 0.82, "tidal_pools": 0.87, "rain_cistern": 0.46, "berry_heath": 0.88, "salt_marsh": 0.41}};
export const _SITE_PERSISTENCE = 0.58;
export const _SETTINGS = {"energy_drain": 0.035, "hydration_drain": 0.04, "move_energy": 0.012, "climb_energy": 0.012, "drink_gain": 0.42, "food_gain": 0.48, "look_accuracy": 0.88, "context_hazard": 0.035, "memory_half_life": 1.272466680220116, "healthy_energy": 0.55, "healthy_hydration": 0.55};
export const _LANDMARKS = {"valley": ["Valley", 0, -3, "landmark"], "ridge": ["Ridge", 0, 0, "landmark"], "west_spring": ["West Spring", -3, 0.5, "water"], "east_spring": ["East Spring", 3, 0.5, "water"], "grove": ["Grove", 0, 3, "food"]};
export const _LINKS = [["valley", "ridge"], ["valley", "west_spring"], ["valley", "east_spring"], ["ridge", "west_spring"], ["ridge", "east_spring"], ["ridge", "grove"], ["west_spring", "grove"], ["east_spring", "grove"]];
export const _LOOK_SITES = ["ridge"];
export const _CLASSIC_LOOK_TARGETS = {"ridge": ["west_spring", "east_spring"]};
export const _SITE_ACTIONS = {"water": "drink", "food": "forage"};

export function _height(x,z) {
  const foothills=0.16+0.25*Math.exp(-((x/5)**4+(z/5)**4));
  const ridge=2.28*Math.exp(-((x/2.05)**2+(z/0.97)**2));
  const west_spur=0.65*Math.exp(-(((x+2.35)/1)**2+((z+0.4)/0.75)**2));
  const east_spur=0.42*Math.exp(-(((x-2.25)/0.95)**2+((z+1.35)/0.82)**2));
  const grove=0.32*Math.exp(-(((x+0.4)/1.55)**2+((z-3.2)/1.25)**2));
  const valley=0.10*Math.exp(-((x/2)**2+((z+3.1)/1)**2));
  return Math.round((foothills+ridge+west_spur+east_spur+grove-valley)*1e6)/1e6;
}

export function _make_classic_layout() {
  const samples=Array.from({length:21},(_,i)=>(i-10)/2);
  const landmarks=Object.fromEntries(Object.entries(_LANDMARKS).map(([name,[label,x,z,kind]])=>[name,{label,position:[x,_height(x,z),z],kind}]));
  return {landmarks,links:_LINKS.map(link=>[...link]),start:'valley',settings:{..._SETTINGS},look_sites:[..._LOOK_SITES],terrain:make_grid(samples,_height)};
}

export function _subtract(a,b) {return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
export function _dot(a,b) {return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
export function _cross(a,b) {return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}

export function _segment_intersects_triangle(origin,direction,triangle) {
  const [corner,side_a,side_b]=triangle;
  const edge_a=_subtract(side_a,corner),edge_b=_subtract(side_b,corner);
  const normal_component=_cross(direction,edge_b);
  const determinant=_dot(edge_a,normal_component),epsilon=1e-9;
  if(Math.abs(determinant)<epsilon) return false;
  const from_corner=_subtract(origin,corner);
  const u=_dot(from_corner,normal_component)/determinant;
  if(u < -epsilon || u > 1+epsilon) return false;
  const opposite=_cross(from_corner,edge_a);
  const v=_dot(direction,opposite)/determinant;
  if(v < -epsilon || u+v > 1+epsilon) return false;
  const distance=_dot(edge_b,opposite)/determinant;
  return epsilon<distance && distance<1-epsilon;
}

export function _visibility(layout) {
  const {vertices,indices}=layout.terrain;
  const triangles=[];
  for(let offset=0;offset<indices.length;offset+=3) triangles.push(indices.slice(offset,offset+3).map(index=>vertices[index]));
  const result={};
  for(const [name,source] of Object.entries(layout.landmarks)) {
    const [x,y,z]=source.position,eye=[x,y+0.48,z];
    const visible=[];
    for(const [other,destination] of Object.entries(layout.landmarks)) {
      const [tx,ty,tz]=destination.position,target=[tx,ty+0.3,tz],ray=_subtract(target,eye);
      if(!triangles.some(triangle=>_segment_intersects_triangle(eye,ray,triangle))) visible.push(other);
    }
    result[name]=visible;
  }
  return result;
}

const geometry_cache=new Map();
export function _layout_geometry(version) {
  if(!geometry_cache.has(version)) {
    const layout=version==='classic'?_make_classic_layout():make_expanded_layout(_SETTINGS);
    geometry_cache.set(version,[layout,_visibility(layout)]);
  }
  return geometry_cache.get(version);
}

export class Island {
  constructor({seed=14,context_schedule=null,layout_version='expanded'}={}) {
    if(!['classic','expanded','workshop'].includes(layout_version)) throw new Error('Island layout version must be classic, expanded or workshop');
    this.seed=Math.trunc(Number(seed));
    if(!Number.isSafeInteger(this.seed)) throw new Error('Seed must be a safe integer');
    this.layout_version=layout_version;
    this._context_schedule=context_schedule===null?null:{...context_schedule};
    if(this._context_schedule!==null) for(const [tick,context] of Object.entries(this._context_schedule)) {
      if(!Number.isSafeInteger(Number(tick)) || Number(tick)<0 || !_CONTEXTS.includes(context)) throw new Error('Context schedules map nonnegative integer ticks to wet or dry');
    }
    const geometry_version=layout_version==='workshop'?'expanded':layout_version;
    const [layout,visibility]=_layout_geometry(geometry_version);
    this._visibility=visibility;
    this.layout=structuredClone(layout);
    if(layout_version==='workshop') Object.assign(this.layout,{version:'workshop',objects:structuredClone(WORKSHOP_OBJECTS)});
    this._object_spec=this.layout.objects??null;
    this._availability=layout_version==='classic'?_SITE_AVAILABILITY:_EXPANDED_SITE_AVAILABILITY;
    this._look_targets=this.layout.look_targets??_CLASSIC_LOOK_TARGETS;
    this._neighbors=Object.fromEntries(Object.keys(this.layout.landmarks).map(site=>[site,new Set()]));
    for(const [first,second] of this.layout.links) {this._neighbors[first].add(second);this._neighbors[second].add(first);}
  }

  initial() {
    const rng_state={seed:String(this.seed),counter:0};
    const rng=new Random(`${rng_state.seed}:0`);
    let context=rng.random()<0.5?'wet':'dry';
    if(this._context_schedule!==null) context=this._context_schedule[0]??context;
    const availability=Object.fromEntries(Object.entries(this._availability[context]).map(([site,chance])=>[site,rng.random()<chance]));
    const state={tick:0,location:this.layout.start,energy:0.76,hydration:0.74,context,availability,cue:null,outcome:null,rng:rng_state};
    if(this._object_spec!==null) state.objects=initial_objects(this._object_spec);
    return state;
  }

  observe(state) {
    const observation={tick:state.tick,location:state.location,energy:state.energy,hydration:state.hydration,visible:[...this._visibility[state.location]],cue:state.cue,outcome:structuredClone(state.outcome)};
    if(this._object_spec!==null) observation.objects=structuredClone(state.objects);
    return observation;
  }

  step(state,action) {
    const previous_location=state.location;
    let location=previous_location;
    const landmarks=this.layout.landmarks,settings=this.layout.settings;
    let energy=state.energy-settings.energy_drain,hydration=state.hydration-settings.hydration_drain;
    let objects=state.objects??null;
    if(action.startsWith('move:')) {
      location=action.slice(5);
      if(!this._neighbors[previous_location].has(location)) throw new Error(`Cannot move from ${previous_location} to ${location}`);
      const climb=landmarks[location].position[1]-landmarks[previous_location].position[1];
      energy-=settings.move_energy+settings.climb_energy*Math.max(0,climb);
    } else if(action==='look') {
      if(!this.layout.look_sites.includes(location)) throw new Error(`Cannot look from ${location}`);
    } else if(this._object_spec!==null && is_object_action(action)) {
      objects=apply_object_action(this._object_spec,objects,location,action);
    } else if(action!=='wait' && action!==_SITE_ACTIONS[landmarks[location].kind]) throw new Error(`Cannot ${action} at ${location}`);
    const tick=state.tick+1;
    const rng_state={seed:state.rng.seed,counter:state.rng.counter+1};
    const rng=new Random(`${rng_state.seed}:${rng_state.counter}`);
    const context_draw=rng.random(),cue_draw=rng.random();
    const previous_context=state.context;
    let context=previous_context;
    if(this._context_schedule!==null) context=this._context_schedule[tick]??previous_context;
    else if(context_draw<settings.context_hazard) context=previous_context==='wet'?'dry':'wet';
    const availability={};
    for(const [site,chance] of Object.entries(this._availability[context])) {
      const stay_draw=rng.random(),renew_draw=rng.random();
      availability[site]=context===previous_context && stay_draw<_SITE_PERSISTENCE?state.availability[site]:renew_draw<chance;
    }
    let outcome=null,cue=null;
    if(['drink','forage'].includes(action)) {
      const success=availability[location];
      outcome={action,site:location,success};
      if(success && action==='drink') hydration+=settings.drink_gain;
      if(success && action==='forage') energy+=settings.food_gain;
    } else if(action==='look') {
      if(this._look_targets[location].every(site=>this._visibility[location].includes(site))) cue=cue_draw<settings.look_accuracy?context:(context==='wet'?'dry':'wet');
    } else if(['tap','rest'].includes(action)) {
      const arrangement=objects.arrangements[location];
      const probability=object_outcome_probability(location,action,arrangement);
      const probe_rng=new Random(`${rng_state.seed}:${rng_state.counter}:workshop`);
      const success=probe_rng.random()<probability;
      outcome={action,site:location,success,arrangement:[...arrangement]};
      if(success && action==='rest') energy+=this._object_spec.rest_gain;
    }
    const next_state={tick,location,energy:Math.min(1,Math.max(0,energy)),hydration:Math.min(1,Math.max(0,hydration)),context,availability,cue,outcome,rng:rng_state};
    if(this._object_spec!==null) next_state.objects=structuredClone(objects);
    return next_state;
  }
}
