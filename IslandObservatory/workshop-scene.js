import * as THREE from "three";

const surface = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.88, flatShading: true });

function part(group, geometry, material, position, scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function shell() {
  // Scallop-shaped fan, with alternating ridges sculpted into the mesh.
  const vertices = [];
  const indices = [];
  const colors = [];
  const rows = 5;
  const columns = 16;
  const cream = new THREE.Color("#efd4a1");
  const shadow = new THREE.Color("#b97f5b");
  for (let row = 0; row <= rows; row++) {
    const reach = 0.05 + (row / rows) * 0.95;
    for (let column = 0; column <= columns; column++) {
      const angle = (column / columns - 0.5) * 2.75;
      const ridge = column % 2 ? 0.022 : 0;
      const x = Math.sin(angle) * reach * 0.235;
      const z = Math.cos(angle) * reach * 0.37 - 0.19;
      const y = 0.018 + Math.sin(Math.PI * reach) * 0.082 + ridge;
      vertices.push(x, y, z);
      const color = cream.clone().lerp(shadow, (column % 2 ? 0 : 0.21) + (1 - reach) * 0.22);
      colors.push(color.r, color.g, color.b);
      if (row < rows && column < columns) {
        const a = row * (columns + 1) + column;
        const b = a + columns + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, vertexColors: true, roughness: 0.63 });
  const group = new THREE.Group();
  part(group, geometry, material, [0, 0.012, 0]);
  return { group, height: 0.10 };
}

function driftwood() {
  const group = new THREE.Group();
  const wood = surface("#b29774");
  const branch = part(group, new THREE.CylinderGeometry(0.052, 0.089, 0.53, 7), wood, [0, 0.089, 0]);
  branch.rotation.z = Math.PI / 2 - 0.07;
  const twig = part(group, new THREE.CylinderGeometry(0.018, 0.045, 0.23, 5), wood, [0.08, 0.119, 0.035]);
  twig.rotation.set(Math.PI / 3, 0, -0.43);
  const grain = part(group, new THREE.CylinderGeometry(0.012, 0.019, 0.43, 5), surface("#735e4c"), [0.01, 0.125, 0.047]);
  grain.rotation.z = Math.PI / 2 - 0.09;
  return { group, height: 0.17 };
}

function basaltStone() {
  const group = new THREE.Group();
  const rock = part(group, new THREE.DodecahedronGeometry(1, 0), surface("#555d59"), [0, 0.10, 0], [0.19, 0.12, 0.154]);
  rock.rotation.set(0.13, 0.46, -0.09);
  const fleck = part(group, new THREE.IcosahedronGeometry(1, 0), surface("#80847a"), [0.058, 0.156, 0.046], [0.067, 0.008, 0.021]);
  fleck.rotation.y = -0.32;
  return { group, height: 0.21 };
}

const MAKE_ITEM = { shell, wood: driftwood, stone: basaltStone };
const LOOSE_OFFSETS = { shell: [-0.56, 0.37], wood: [0.31, -0.50], stone: [-0.42, -0.49] };

/** Projects recorded workshop state onto the terrain and resident. */
export class WorkshopScene {
  constructor(scene, creatures, layout, heightAt) {
    this.scene = scene;
    this.creatures = creatures;
    this.landmarks = layout.landmarks;
    this.heightAt = heightAt;
    this.playSite = layout.play?.site;
    this.platforms = {};
    this.items = {};

    const platform = new THREE.CylinderGeometry(0.47, 0.51, 0.10, 8);
    const paleSlate = surface("#aa9c80");
    const darkSlate = surface("#7f8272");
    for (const site of layout.objects.surfaces) {
      const [x, , z] = this.landmarks[site].position;
      const xOffset = site === "basalt_arch" ? 0.88 : 0.68;
      const zOffset = 0.32;
      const deckX = x + xOffset;
      const deckZ = z + zOffset;
      const base = heightAt(deckX, deckZ) + 0.08;
      part(scene, platform, site === "basalt_arch" ? darkSlate : paleSlate, [deckX, base, deckZ], [1.12, 1, 0.88]);
      this.platforms[site] = [deckX, base + 0.05, deckZ];
    }

    for (const id of Object.keys(layout.objects.items)) {
      const make = MAKE_ITEM[id];
      if (!make) continue;
      const item = make();
      item.group.visible = false;
      this.scene.add(item.group);
      this.items[id] = item;
    }
  }

  setState(objects, orientation) {
    for (const { group } of Object.values(this.items)) group.visible = false;
    if (!objects) return;

    for (const [id, site] of Object.entries(objects.loose ?? {})) {
      const item = this.items[id];
      const landmark = this.landmarks[site];
      if (!item || !landmark) continue;
      const [offsetX, offsetZ] = LOOSE_OFFSETS[id];
      const x = landmark.position[0] + offsetX;
      const z = landmark.position[2] + offsetZ;
      this.show(item, this.scene, [x, this.heightAt(x, z) + 0.015, z], 0.39);
    }

    for (const [site, arrangement] of Object.entries(objects.arrangements ?? {})) {
      const platform = this.platforms[site];
      if (!platform) continue;
      let [x, y, z] = platform;
      for (const [index, id] of arrangement.entries()) {
        const item = this.items[id];
        if (!item) continue;
        this.show(item, this.scene, [x + index * 0.054, y + 0.006, z - index * 0.045], -0.4 + index * 0.8);
        if (site === this.playSite && index === arrangement.length - 1 && orientation === "down") {
          item.group.rotateX(Math.PI);
          item.group.position.y += item.height;
        }
        y += item.height * 0.85;
      }
    }

    const inventory = objects.carried && typeof objects.carried === "object"
      ? objects.carried : { resident: objects.carried };
    for (const [id, item] of Object.entries(inventory)) {
      if (this.items[item] && this.creatures[id]) {
        this.show(this.items[item], this.creatures[id].body, [0, 0.585, -0.05], 0.45);
      }
    }
  }

  surfacePosition(site) {
    return this.platforms[site] ?? null;
  }

  show(item, parent, position, rotation) {
    const { group } = item;
    if (group.parent !== parent) parent.add(group);
    group.position.set(...position);
    group.rotation.set(0, rotation, 0);
    group.visible = true;
  }
}
