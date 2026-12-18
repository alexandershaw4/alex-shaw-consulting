// Venue dimensions use the street renderer's metres. The shared simulation stores
// tenths of that scale. Keep these poses separate from Moss's route and clock.
const indoorVisits = new Set((
  "home bakery studio netloft aquarium inn spa dye lodge observatory forge " +
  "sawmill herbalist museum library theatre news cafe kiln tailor tea post " +
  "cloth florist arcade barn mill creamery hen tramstop skydeck"
).split(" "));
const counterVisits = new Set("hoops sweets lemonade spice bazaar chowder auction beachbar".split(" "));
const openPlots = new Set([...I3, "carousel", "wheel", "busker"]);
const visitPlots = new Map(Ki.filter(plot => plot.id).map(plot => [plot.id, plot]));
const harbourDoors = {home: -19.95, bakery: -6.3, studio: 8.25};
function visitAnchor(id) {
  const site = ct[id];
  if (!site) return null;
  const plot = visitPlots.get(id);
  const side = plot?.side || site.side || 1;
  if (indoorVisits.has(id)) {
    const harbour = Object.hasOwn(harbourDoors, id);
    const doorSide = harbour ? -1 : side;
    const wall = harbour ? -7 : plot.z;
    // The existing door panel projects slightly from the main facade.
    return {indoor:true, x:harbour ? harbourDoors[id] : plot.x,
            z:wall, face:doorSide, portal:wall - doorSide * (harbour ? .24 : .27)};
  }
  if (counterVisits.has(id) && plot) {
    return {x:plot.x + .34, z:plot.z - side * 1.10, face:side};
  }
  if (plot && openPlots.has(id)) {
    // Keep clear of each plot's central place-name post or ride machinery.
    return {x:plot.x + 1.24, z:plot.z + side * 1.02, face:side};
  }
  if (["west","east","pier"].includes(id)) {
    return {x:site.x * 10, z:Math.min(9.27, site.z * 10 + 1.13), face:1};
  }
  if (id === "garden") return {x:site.x * 10 + .35, z:site.z * 10, yaw:Math.PI};
  if (id === "well") return {x:site.x * 10 + .15, z:site.z * 10 - .34, face:1};
  if (plot) return {x:plot.x + .58, z:plot.z - side * 1.14, face:side};
  return {x:site.x * 10, z:site.z * 10, face:side};
}
function sampleVisitPose(state, position) {
  const plan = state.plan;
  if (plan?.stage !== "touch") return null;
  const site = ct[plan.id], anchor = visitAnchor(plan.id);
  if (!anchor || !site) return null;
  const fraction = position.visitFraction ?? 1;
  const remaining = Math.min(site.secs, plan.remaining + .05 * (1 - fraction));
  const elapsed = site.secs - remaining;
  const exit = remaining < elapsed;
  const near = Math.min(elapsed, remaining);
  const phase = Math.min(1, Math.max(0, near / .23));
  const blend = phase * phase * (3 - 2 * phase);
  const fromX = position.x * 10, fromZ = position.z * 10;
  const endZ = anchor.z + (anchor.indoor ? anchor.face * .40 : 0);
  const inside = !!anchor.indoor && phase >= .94;
  const facing = anchor.yaw ?? (Math.PI / 2 * anchor.face);
  const yaw = anchor.indoor && exit && phase < .98 ? facing + Math.PI : facing;
  // Open before crossing and close behind him. The same curve runs in reverse
  // on the way out. A resumed checkpoint can be sampled at any point.
  const opening = anchor.indoor ? Math.min(1, near / .055, Math.max(0,(.43-near)/.13)) : 0;
  return {x:fromX + blend*(anchor.x-fromX), z:fromZ + blend*(endZ-fromZ),
          anchor, inside, opening, yaw, moving:phase < 1 && Math.abs(endZ-fromZ)+Math.abs(anchor.x-fromX)>.08};
}
// A single reusable opening is placed over the current shop's existing door.
// At rest the scene uses the original facade.
function makeVisitDoor(scene) {
  const opening = new rt(new $t(1.03,2.16),
      new yn({color:0x251e1a, side:jt, toneMapped:false}));
  opening.name = "Open venue doorway";
  opening.visible = false;
  scene.add(opening);
  return function updateDoor(visit) {
    opening.visible = !!visit && visit.opening > .01;
    if (!opening.visible) return;
    const {anchor, opening:amount} = visit;
    opening.scale.x = amount;
    opening.position.set(anchor.x + anchor.face * (1 - amount) * .515,
                         xt(anchor.x,anchor.z) + 1.15, anchor.portal);
  };
}
