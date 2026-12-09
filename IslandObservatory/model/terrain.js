// Faithful browser port of Island Observatory v0.7.0.
export const _WATER_LEVEL = 0.1;
export const _EXPANDED_LANDMARKS = {"valley": ["Fern Hollow", 0, -3.5, "landmark", "meadow", "A sheltered fern meadow below the central slopes."], "ridge": ["Crown Ridge", 0, 0, "landmark", "alpine", "The exposed summit, with views across both spring valleys."], "west_spring": ["Basalt Spring", -4.5, -0.5, "water", "ravine", "A freshwater seep in the shadow of the western ravine."], "east_spring": ["Willow Spring", 4.5, 1, "water", "woodland", "A spring at the foot of the eastern heath."], "grove": ["Cedar Grove", 0.5, 4, "food", "woodland", "A sheltered woodland with a patch of edible plants."], "tidal_pools": ["Tidal Pools", -5, -6, "food", "rocky_shore", "Rock pools along the southwest shore offer shellfish."], "driftwood_cove": ["Driftwood Cove", -0.5, -7, "landmark", "sandy_shore", "A sandy inlet where driftwood collects."], "rain_cistern": ["Rain Cistern", 5.5, -4.5, "water", "meadow", "A rock basin that collects rain on the southeast headland."], "berry_heath": ["Berry Heath", 6, 4, "food", "heath", "Berry shrubs cover an open slope above Willow Spring."], "north_bluff": ["North Bluff", 2.5, 7, "landmark", "bluff", "A coastal weather lookout above the northern headland."], "salt_marsh": ["Salt Marsh", 6.5, 6.5, "food", "marsh", "A low reed bed with edible shoots and seeds."], "basalt_arch": ["Basalt Arch", -5.5, 4.5, "landmark", "basalt", "A dark outcrop on the trail between the ravine and the grove."]};
export const _EXPANDED_LINKS = [["valley", "ridge"], ["valley", "west_spring"], ["valley", "rain_cistern"], ["valley", "driftwood_cove"], ["ridge", "west_spring"], ["ridge", "east_spring"], ["ridge", "grove"], ["east_spring", "rain_cistern"], ["east_spring", "berry_heath"], ["east_spring", "grove"], ["west_spring", "tidal_pools"], ["west_spring", "basalt_arch"], ["grove", "basalt_arch"], ["grove", "north_bluff"], ["rain_cistern", "driftwood_cove"], ["driftwood_cove", "tidal_pools"], ["north_bluff", "berry_heath"], ["north_bluff", "salt_marsh"], ["berry_heath", "salt_marsh"]];
export const _EXPANDED_LOOK_TARGETS = {"ridge": ["west_spring", "east_spring"], "north_bluff": ["berry_heath", "salt_marsh"]};

export function make_grid(samples, height) {
  const side=samples.length;
  const vertices=samples.flatMap(z=>samples.map(x=>[x,height(x,z),z]));
  const indices=[];
  for(let row=0;row<side-1;row++) for(let col=0;col<side-1;col++) {
    const corner=row*side+col;
    indices.push(corner,corner+side,corner+1,corner+1,corner+side,corner+side+1);
  }
  return {vertices,indices};
}

export function _hill(x,z,center_x,center_z,width_x,width_z,height) {
  return height*Math.exp(-(((x-center_x)/width_x)**2+((z-center_z)/width_z)**2));
}

export function _expanded_height(x,z) {
  const angle=Math.atan2(z,x);
  let shore=9.65+0.65*Math.sin(3*angle+0.4)+0.45*Math.cos(5*angle-0.7);
  shore+=0.25*Math.sin(7*angle+1.1)-2*Math.exp(-(((angle+1.63)/0.36)**2));
  const inland=shore-Math.hypot(x,z);
  const coastal_slope=_WATER_LEVEL+0.73*Math.tanh(0.48*inland);
  const dry_ground=Math.max(0,Math.min(1,inland/1.2));
  const crown=_hill(x,z,0,0,2.95,1.55,3.75);
  const bluff=_hill(x,z,2.5,7,1.42,1.18,2.66);
  const western_wall=_hill(x,z,-5.2,2.2,1.22,2.25,2.12);
  const cedar_slope=_hill(x,z,-2.2,4.2,2.1,2.15,1.17);
  const heath=_hill(x,z,6,3.85,1.58,1.74,1.35);
  const southeast_spur=_hill(x,z,4.45,-2.5,1.55,1.25,0.83);
  const fern_basin=_hill(x,z,0,-3.5,2.35,1.72,0.45);
  const spring_gully=_hill(x,z,-4.5,-0.5,1,1.1,0.44);
  const marsh=_hill(x,z,6.45,6.5,1.1,1.1,0.26);
  const ground=0.1*Math.sin(1.4*x+0.7*z)*Math.cos(1.23*z-0.42*x);
  let elevation=crown+bluff+western_wall+cedar_slope+heath+southeast_spur;
  elevation+=ground-fern_basin-spring_gully-marsh;
  return Math.round((coastal_slope+dry_ground*elevation)*1e6)/1e6;
}

export function make_expanded_layout(settings) {
  const samples=Array.from({length:45},(_,i)=>(i-22)/2);
  const terrain=make_grid(samples,_expanded_height);
  const heights=terrain.vertices.map(vertex=>vertex[1]);
  terrain.bounds={min:[samples[0],Math.min(...heights),samples[0]],max:[samples.at(-1),Math.max(...heights),samples.at(-1)]};
  terrain.water_level=_WATER_LEVEL;
  const landmarks=Object.fromEntries(Object.entries(_EXPANDED_LANDMARKS).map(([name,[label,x,z,kind,biome,description]])=>[name,{label,position:[x,_expanded_height(x,z),z],kind,biome,description}]));
  return {version:'expanded',landmarks,links:_EXPANDED_LINKS.map(link=>[...link]),start:'valley',settings:{...settings},look_sites:Object.keys(_EXPANDED_LOOK_TARGETS),look_targets:structuredClone(_EXPANDED_LOOK_TARGETS),terrain};
}
