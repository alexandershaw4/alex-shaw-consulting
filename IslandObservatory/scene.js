import * as THREE from "three";
import { OrbitControls } from "./vendor/OrbitControls.js";
import { WorkshopScene } from "./workshop-scene.js";
import { RESIDENT_COLORS } from "./pair-view.js";

const SEA_LEVEL = 0.245;
const EYE_HEIGHT = 0.48;
const SKY_COLOR = new THREE.Color("#acc5b9");
const DOWN = new THREE.Vector3(0, -1, 0);

const BIOME_COLORS = Object.fromEntries(Object.entries({
  alpine: "#868573", basalt: "#696c64", bluff: "#92906e", heath: "#a49a5c",
  marsh: "#587d62", meadow: "#80994e", ravine: "#7c8267", rocky_shore: "#928970",
  sandy_shore: "#b39a69", woodland: "#5e804c",
}).map(([name, color]) => [name, new THREE.Color(color)]));

function terrainBounds(terrain) {
  if (terrain.bounds) return terrain.bounds;
  const box = new THREE.Box3();
  for (const point of terrain.vertices) box.expandByPoint(new THREE.Vector3(...point));
  return { min: box.min.toArray(), max: box.max.toArray() };
}

function biomeAt(x, z, landmarks) {
  let biome;
  let nearest = Infinity;
  for (const landmark of landmarks) {
    const [lx, , lz] = landmark.position;
    const distance = (x - lx) ** 2 + (z - lz) ** 2;
    if (distance < nearest) {
      nearest = distance;
      biome = landmark.biome;
    }
  }
  return biome;
}

function seededRandom(seed) {
  // Park–Miller PRNG keeps decorative scenery stable between replays.
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function makeTerrain(world, seaLevel, heightRange) {
  const { vertices, indices } = world.terrain;
  const geometry = new THREE.BufferGeometry();
  const shore = new THREE.Color("#b39a69");
  const grass = new THREE.Color("#6c8449");
  const summit = new THREE.Color("#90906e");
  const landmarks = Object.values(world.landmarks);
  const colors = [];
  const random = seededRandom(1814);
  for (const [x, height, z] of vertices) {
    const biome = BIOME_COLORS[biomeAt(x, z, landmarks)];
    const field = grass.clone().lerp(biome ?? grass, 0.63);
    const shoreline = THREE.MathUtils.smoothstep(height, seaLevel, seaLevel + 0.32);
    const color = shore.clone().lerp(field, shoreline);
    const elevation = THREE.MathUtils.smoothstep(height, seaLevel + heightRange * 0.42, seaLevel + heightRange * 0.94);
    color.lerp(summit, elevation).multiplyScalar(0.81 + random() * 0.31);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices.flat(), 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 1,
    flatShading: true,
  }));
  mesh.receiveShadow = true;
  return mesh;
}

function makeSea(seaLevel, span) {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      elapsed: { value: 0 },
      shallow: { value: new THREE.Color("#478978") },
      deep: { value: new THREE.Color("#345d5c") },
      glint: { value: new THREE.Color("#96beaa") },
      haze: { value: SKY_COLOR },
      islandSpan: { value: span },
    },
    vertexShader: `
      varying vec3 worldPoint;
      void main() {
        vec4 p = modelMatrix * vec4(position, 1.0);
        worldPoint = p.xyz;
        gl_Position = projectionMatrix * viewMatrix * p;
      }
    `,
    fragmentShader: `
      uniform float elapsed;
      uniform float islandSpan;
      uniform vec3 shallow, deep, glint, haze;
      varying vec3 worldPoint;
      void main() {
        vec2 p = worldPoint.xz;
        float waviness = 0.8 * sin(p.x * 0.91 + p.y * 0.57) + 0.3 * sin(p.x * 2.5);
        float wave = sin(p.x * 1.6 + p.y * 7.9 + 0.62 * elapsed + waviness);
        float wind = sin(p.x * 0.83 - p.y * 0.84 + 0.21 * elapsed + sin(p.y * 1.9));
        float ripple = smoothstep(0.78, 1.0, wave) * smoothstep(-0.45, 0.86, wind) * 0.14;
        vec3 base = mix(shallow, deep, smoothstep(islandSpan * 0.28, islandSpan * 1.32, length(p)));
        vec3 surface = mix(base, glint, ripple);
        float fog = smoothstep(islandSpan * 0.96, islandSpan * 4.6, distance(worldPoint, cameraPosition));
        gl_FragColor = vec4(mix(surface, haze, fog), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(span * 15, span * 15), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = seaLevel;
  return mesh;
}

function material(color) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.86, flatShading: true });
}

function ellipsoid(geometry, surface, scale, position) {
  const mesh = new THREE.Mesh(geometry, surface);
  mesh.scale.set(...scale);
  mesh.position.set(...position);
  mesh.castShadow = true;
  return mesh;
}

function makeShell(moss) {
  const ringCount = 4;
  const sectors = 10;
  const points = [];
  for (let ring = 0; ring <= ringCount; ring++) {
    const tilt = Math.PI * ring / (2 * ringCount);
    for (let sector = 0; sector < sectors; sector++) {
      const angle = 2 * Math.PI * sector / sectors;
      points.push([
        Math.cos(angle) * Math.cos(tilt) * 0.34,
        0.20 + Math.sin(tilt) * 0.36,
        Math.sin(angle) * Math.cos(tilt) * 0.46 - 0.04,
      ]);
    }
  }
  const shades = moss ? ["#426c53", "#629378", "#98ae73", "#507f66", "#709568"] : ["#a05d35", "#c68844", "#dfab58", "#c47c43", "#ac693e"];
  const palette = shades.map((color) => new THREE.Color(color));
  const vertices = [];
  const colors = [];
  const seams = [];
  for (let ring = 0; ring < ringCount; ring++) {
    for (let sector = 0; sector < sectors; sector++) {
      const start = ring * sectors + sector;
      const next = ring * sectors + (sector + 1) % sectors;
      const a = points[start], b = points[next], c = points[start + sectors], d = points[next + sectors];
      const color = palette[(ring * 3 + sector * 2) % palette.length];
      const face = ring === ringCount - 1 ? [a, c, b] : [a, c, b, b, c, d];
      for (const point of face) {
        vertices.push(...point);
        colors.push(color.r, color.g, color.b);
      }
      for (const point of [a, b, a, c]) {
        seams.push(point[0] * 1.013, 0.20 + (point[1] - 0.20) * 1.013, (point[2] + 0.04) * 1.013 - 0.04);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const shell = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    side: THREE.DoubleSide, flatShading: true, roughness: 0.72, vertexColors: true,
  }));
  shell.castShadow = true;
  const lines = new THREE.BufferGeometry();
  lines.setAttribute("position", new THREE.Float32BufferAttribute(seams, 3));
  shell.add(new THREE.LineSegments(lines, new THREE.LineBasicMaterial({ color: moss ? "#344d42" : "#764c38", transparent: true, opacity: 0.8 })));
  return shell;
}

function makeTortoise(appearance) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  const shape = new THREE.IcosahedronGeometry(1, 2);
  const moss = appearance === "moss";
  const skin = material(moss ? "#92a881" : "#a89960");
  const scales = material(moss ? "#617955" : "#777449");
  const rim = material(moss ? "#83a06c" : "#cc9854");
  const eye = material("#27291f");
  const glint = material("#e0dac3");
  body.add(ellipsoid(shape, rim, [0.342, 0.090, 0.464], [0, 0.217, -0.04]));
  body.add(makeShell(moss));
  body.add(ellipsoid(shape, scales, [0.065, 0.07, 0.115], [0, 0.20, -0.49]));
  const head = new THREE.Group();
  head.position.set(0, 0.28, 0.30);
  head.add(ellipsoid(shape, scales, [0.092, 0.083, 0.20], [0, 0, 0.115]));
  head.add(ellipsoid(shape, skin, [0.138, 0.106, 0.151], [0, 0.032, 0.248]));
  for (const side of [-1, 1]) {
    head.add(ellipsoid(shape, eye, [0.026, 0.030, 0.027], [0.114 * side, 0.065, 0.282]));
    head.add(ellipsoid(shape, glint, [0.009, 0.009, 0.009], [0.125 * side, 0.074, 0.294]));
  }
  body.add(head);
  const feet = [];
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const foot = new THREE.Group();
      foot.position.set(0.22 * side, 0.19, 0.238 * end - 0.044);
      foot.add(ellipsoid(shape, scales, [0.087, 0.115, 0.087], [0.047 * side, -0.075, 0]));
      foot.add(ellipsoid(shape, skin, [0.089, 0.050, 0.111], [0.068 * side, -0.153, 0.019]));
      feet.push({ foot, phase: side * end });
      body.add(foot);
    }
  }
  root.add(body);
  return { root, body, feet, head, event: null, motion: null, pose: null };
}

function makeReadinessMarker() {
  const marker = new THREE.Group();
  const tint = new THREE.MeshBasicMaterial({ color: "#ffda8b" });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.134, 0.014, 8, 24), tint);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.043, 12, 8), tint);
  marker.position.y = 0.84;
  marker.visible = false;
  marker.add(ring, dot);
  return marker;
}

function makeSharedCover(world, heightAt) {
  const [x, , z] = world.landmarks[world.shared_task.site].position;
  const group = new THREE.Group();
  group.position.set(x + 0.02, heightAt(x + 0.02, z + 0.57), z + 0.57);
  const base = ellipsoid(new THREE.CylinderGeometry(0.49, 0.53, 0.12, 8), material("#7d8171"), [1, 1, 0.83], [0, 0.07, 0]);
  const cover = ellipsoid(new THREE.CylinderGeometry(0.41, 0.49, 0.12, 8), material("#a4997f"), [1, 1, 0.82], [0, 0.19, 0]);
  const handle = ellipsoid(new THREE.CapsuleGeometry(0.055, 0.28, 2, 6), material("#625a49"), [1, 1, 1], [0, 0.27, 0]);
  handle.rotation.z = Math.PI / 2;
  group.add(base, cover, handle);
  return { group, cover, handle };
}

function growTree(x, y, z, height, treeParts, random) {
  const tree = new THREE.Group();
  tree.position.set(x, y, z);
  tree.rotation.y = random() * Math.PI * 2;
  const trunkHeight = height * 0.65;
  tree.add(ellipsoid(treeParts.cylinder, treeParts.trunk, [
    height * 0.045, trunkHeight, height * 0.045,
  ], [0, trunkHeight / 2, 0]));
  for (let layer = 0; layer < 3; layer++) {
    const width = height * (0.25 - layer * 0.045);
    const foliage = treeParts.leaf[(layer + Math.floor(random() * 3)) % 3];
    tree.add(ellipsoid(treeParts.cone, foliage, [width, height * 0.56, width], [
      (random() - 0.5) * 0.09,
      height * (0.45 + layer * 0.19),
      (random() - 0.5) * 0.09,
    ]));
  }
  return tree;
}

function populateTerrain(scene, world, heightAt, bounds, seaLevel) {
  const random = seededRandom(7703);
  const treeParts = {
    cylinder: new THREE.CylinderGeometry(0.65, 1, 1, 5),
    cone: new THREE.ConeGeometry(1, 1, 7),
    trunk: material("#695441"),
    leaf: [material("#3b6242"), material("#456846"), material("#65784c")],
  };
  const stone = new THREE.DodecahedronGeometry(1, 0);
  const stoneMaterials = ["#a2a28a", "#818978", "#747868"].map(material);
  const grassMaterials = ["#688148", "#889855", "#a1a663"].map(material);
  const landmarks = Object.values(world.landmarks);
  const landmarkPoints = landmarks.map(({ position }) => position);
  const routes = world.links.map(([a, b]) => [world.landmarks[a].position, world.landmarks[b].position]);
  const width = bounds.max[0] - bounds.min[0];
  const depth = bounds.max[2] - bounds.min[2];
  const scatterCount = Math.min(940, Math.round(width * depth * 2));
  for (let index = 0; index < scatterCount; index++) {
    const x = random() * (width - 0.4) + bounds.min[0] + 0.2;
    const z = random() * (depth - 0.4) + bounds.min[2] + 0.2;
    const height = heightAt(x, z);
    if (height <= seaLevel + 0.065) continue;
    if (landmarkPoints.some(([lx, , lz]) => Math.hypot(x - lx, z - lz) < 0.72)) continue;
    if (routes.some(([a, b]) => distanceToRoute(x, z, a, b) < 0.32)) continue;

    const biome = biomeAt(x, z, landmarks);
    const inGrove = biome === "woodland" || (!biome && z > 1.1 && Math.abs(x) < 3.1);
    const rocky = ["alpine", "basalt", "bluff", "ravine", "rocky_shore"].includes(biome);
    const marsh = biome === "marsh";
    const choice = random();
    if (choice < (inGrove ? 0.66 : rocky || marsh ? 0.04 : 0.23) && height < seaLevel + 2.5) {
      scene.add(growTree(x, height, z, 0.67 + random() * 0.86, treeParts, random));
    } else if (choice > (rocky ? 0.43 : 0.82)) {
      const size = 0.08 + random() * (rocky ? 0.31 : 0.15);
      const rock = ellipsoid(stone, stoneMaterials[index % 3], [size, size * 0.65, size * 0.78], [x, height, z]);
      rock.rotation.y = random() * Math.PI;
      scene.add(rock);
    } else {
      const size = 0.045 + random() * 0.09;
      const tall = marsh ? 3.5 : 1.6;
      scene.add(ellipsoid(treeParts.cone, grassMaterials[index % 3], [size, size * tall, size], [x, height + size * 0.5, z]));
    }
  }
  return stone;
}

function distanceToRoute(x, z, a, b) {
  const dx = b[0] - a[0];
  const dz = b[2] - a[2];
  const length = dx * dx + dz * dz;
  if (!length) return Math.hypot(x - a[0], z - a[2]);
  const progress = THREE.MathUtils.clamp(((x - a[0]) * dx + (z - a[2]) * dz) / length, 0, 1);
  return Math.hypot(x - a[0] - progress * dx, z - a[2] - progress * dz);
}

function makeRoutes(scene, world, heightAt) {
  const routeMaterial = new THREE.LineDashedMaterial({
    color: "#e3c795", dashSize: 0.110, gapSize: 0.096, transparent: true, opacity: 0.64,
  });
  const activeMaterial = new THREE.LineDashedMaterial({
    color: "#f3e7a4", dashSize: 0.15, gapSize: 0.064,
  });
  const group = new THREE.Group();
  for (const [first, second] of world.links) {
    const [x1, , z1] = world.landmarks[first].position;
    const [x2, , z2] = world.landmarks[second].position;
    const points = [];
    for (let index = 0; index <= 48; index++) {
      const t = index / 48;
      const x = THREE.MathUtils.lerp(x1, x2, t);
      const z = THREE.MathUtils.lerp(z1, z2, t);
      points.push(new THREE.Vector3(x, heightAt(x, z) + 0.025, z));
    }
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), routeMaterial);
    line.userData.endpoints = [first, second];
    line.computeLineDistances();
    group.add(line);
  }
  scene.add(group);
  return { group, routeMaterial, activeMaterial };
}

function makeLandmarkScenery(scene, world, heightAt, stone) {
  const markers = {};
  const stoneSurface = material("#969b84");
  const basin = new THREE.CircleGeometry(0.38, 22);
  const berry = new THREE.IcosahedronGeometry(1, 0);
  const leaf = material("#526740");
  for (const [key, landmark] of Object.entries(world.landmarks)) {
    const [x, y, z] = landmark.position;
    if (landmark.kind === "water") {
      const basinMaterial = material("#697f72");
      const pool = new THREE.Mesh(basin, basinMaterial);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(x, y + 0.065, z);
      scene.add(pool);
      for (let i = 0; i < 11; i++) {
        const angle = i * 2 * Math.PI / 11;
        const rockX = x + Math.cos(angle) * 0.385;
        const rockZ = z + Math.sin(angle) * 0.385;
        const rock = ellipsoid(stone, stoneSurface, [0.106, 0.084, 0.107], [rockX, Math.max(y + 0.05, heightAt(rockX, rockZ)), rockZ]);
        rock.rotation.y = angle;
        scene.add(rock);
      }
      markers[key] = { material: basinMaterial, available: "#5fb9a5", dry: "#82765b", neutral: "#6e8575" };
    } else if (landmark.kind === "food") {
      const berryMaterial = material("#916a64");
      for (let i = 0; i < 5; i++) {
        const angle = i * 2 * Math.PI / 5;
        const bushX = x + Math.cos(angle) * 0.58;
        const bushZ = z + Math.sin(angle) * 0.58;
        const height = heightAt(bushX, bushZ);
        scene.add(ellipsoid(berry, leaf, [0.18, 0.19, 0.14], [bushX, height + 0.12, bushZ]));
        scene.add(ellipsoid(berry, berryMaterial, [0.067, 0.062, 0.055], [bushX + 0.08, height + 0.265, bushZ]));
      }
      markers[key] = { material: berryMaterial, available: "#b87055", dry: "#776f58", neutral: "#8f7460" };
    } else if (landmark.biome === "basalt") {
      const column = new THREE.CylinderGeometry(0.72, 1.0, 1, 6);
      const basalt = material("#5d625b");
      for (const side of [-1, 1]) {
        const footX = x + 0.46 * side;
        const footY = heightAt(footX, z);
        scene.add(ellipsoid(column, basalt, [0.20, 0.95, 0.22], [footX, footY + 0.48, z]));
      }
      const lintel = ellipsoid(column, basalt, [0.20, 1.12, 0.25], [x, y + 0.89, z]);
      lintel.rotation.z = Math.PI / 2 + 0.07;
      scene.add(lintel);
    } else if (landmark.biome === "sandy_shore") {
      const timber = new THREE.CylinderGeometry(0.75, 1, 1, 6);
      const log = ellipsoid(timber, material("#9a7f60"), [0.13, 0.93, 0.12], [x + 0.28, y + 0.12, z + 0.22]);
      log.rotation.set(Math.PI / 2, 0, 0.56);
      scene.add(log);
    }
  }
  return markers;
}

function makeHeightSampler(world, terrain, bounds, seaLevel) {
  // Both shipped maps use a regular X/Z grid and the same triangle diagonal as
  // the authoritative heightfield. Keep exact ray casting for other meshes.
  const vertices = world.terrain.vertices;
  const columns = vertices.findIndex((vertex) => vertex[2] !== vertices[0][2]);
  const rows = columns > 0 ? vertices.length / columns : 0;
  const stepX = (bounds.max[0] - bounds.min[0]) / (columns - 1);
  const stepZ = (bounds.max[2] - bounds.min[2]) / (rows - 1);
  const regular = columns > 1 && Number.isInteger(rows) && rows > 1
    && vertices.every(([x, , z], index) => (
      Math.abs(x - (bounds.min[0] + (index % columns) * stepX)) < 1e-6
      && Math.abs(z - (bounds.min[2] + Math.floor(index / columns) * stepZ)) < 1e-6
    ));
  if (regular && world.terrain.indices[1] === columns) {
    return (x, z) => {
      const row = Math.min(rows - 2, Math.max(0, Math.floor((z - bounds.min[2]) / stepZ)));
      const col = Math.min(columns - 2, Math.max(0, Math.floor((x - bounds.min[0]) / stepX)));
      const u = THREE.MathUtils.clamp((x - bounds.min[0]) / stepX - col, 0, 1);
      const v = THREE.MathUtils.clamp((z - bounds.min[2]) / stepZ - row, 0, 1);
      const first = row * columns + col;
      const a = vertices[first][1], b = vertices[first + 1][1];
      const c = vertices[first + columns][1], d = vertices[first + columns + 1][1];
      return u + v <= 1 ? a * (1 - u - v) + b * u + c * v : d * (u + v - 1) + b * (1 - v) + c * (1 - u);
    };
  }
  const ray = new THREE.Raycaster();
  const origin = new THREE.Vector3();
  return (x, z) => {
    ray.set(origin.set(x, bounds.max[1] + 2, z), DOWN);
    return ray.intersectObject(terrain, false)[0]?.point.y ?? seaLevel;
  };
}

export class IslandScene {
  constructor(element, world) {
    this.element = element;
    this.world = world;
    this.mode = "observer";
    this.event = null;
    const bounds = terrainBounds(world.terrain);
    this.span = Math.max(bounds.max[0] - bounds.min[0], bounds.max[2] - bounds.min[2]);
    this.seaLevel = world.terrain.water_level ?? SEA_LEVEL;
    this.center = new THREE.Vector3(
      (bounds.min[0] + bounds.max[0]) / 2,
      this.seaLevel + (bounds.max[1] - this.seaLevel) * 0.13,
      (bounds.min[2] + bounds.max[2]) / 2,
    );
    this.clockStart = performance.now();
    this.reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.projectedPoint = new THREE.Vector3();
    this.markerRotation = new THREE.Quaternion();
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.domElement.setAttribute("aria-label", world.residents ? "3D island, Amber and Moss" : "3D island and tortoise");
    this.element.append(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = SKY_COLOR;
    this.scene.fog = new THREE.Fog(SKY_COLOR, this.span * 1.2, this.span * 4.3);
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.035, this.span * 13);
    this.camera.position.copy(this.center).add(new THREE.Vector3(-0.715, 0.71, -1.045).multiplyScalar(this.span));

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(this.center);
    this.controls.enableDamping = true;
    this.controls.enablePan = false;
    this.controls.minDistance = this.span * 0.35;
    this.controls.maxDistance = this.span * 2.8;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.03;
    this.controls.update();

    this.scene.add(new THREE.HemisphereLight("#e7f1db", "#52746a", 2.07));
    const sun = new THREE.DirectionalLight("#fff1d0", 3.02);
    sun.position.set(-0.7 * this.span, 1.2 * this.span, -0.6 * this.span);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = sun.shadow.camera.bottom = -0.8 * this.span;
    sun.shadow.camera.right = sun.shadow.camera.top = 0.8 * this.span;
    sun.shadow.camera.far = this.span * 4;
    sun.shadow.normalBias = 0.023;
    this.scene.add(sun);

    const terrain = makeTerrain(world, this.seaLevel, bounds.max[1] - this.seaLevel);
    this.scene.add(terrain);
    terrain.updateMatrixWorld();
    this.heightAt = makeHeightSampler(world, terrain, bounds, this.seaLevel);
    this.sea = makeSea(this.seaLevel, this.span);
    this.scene.add(this.sea);
    const stone = populateTerrain(this.scene, world, this.heightAt, bounds, this.seaLevel);
    this.routes = makeRoutes(this.scene, world, this.heightAt);
    this.markers = makeLandmarkScenery(this.scene, world, this.heightAt, stone);
    this.definitions = world.residents ?? [{ id: "resident" }];
    this.selected = this.definitions[0].id;
    this.creatures = {};
    for (const definition of this.definitions) {
      const creature = makeTortoise(definition.appearance);
      creature.root.visible = false;
      creature.root.position.set(...world.landmarks[world.start].position);
      if (world.signalling || world.offers) {
        creature.readinessMarker = makeReadinessMarker();
        creature.root.add(creature.readinessMarker);
      }
      this.scene.add(creature.root);
      this.creatures[definition.id] = creature;
    }
    this.workshop = world.objects ? new WorkshopScene(this.scene, this.creatures, world, this.heightAt) : null;
    this.sharedCover = world.shared_task ? makeSharedCover(world, this.heightAt) : null;
    if (this.sharedCover) this.scene.add(this.sharedCover.group);

    this.labels = Object.entries(world.landmarks).map(([key, { label, position }]) => {
      const element = document.createElement("span");
      element.className = "landmark-tag";
      element.textContent = label;
      element.hidden = true;
      element.setAttribute("aria-hidden", "true");
      this.element.append(element);
      return { key, element, width: 16 + label.length * 6.1,
        position: new THREE.Vector3(...position).add(new THREE.Vector3(0, 0.53, 0)) };
    });
    if (world.residents) for (const definition of world.residents) {
      const tag = document.createElement("span");
      tag.className = "landmark-tag resident-tag";
      tag.textContent = definition.label;
      tag.style.setProperty("--resident-color", RESIDENT_COLORS[definition.appearance] ?? "#c4dc97");
      tag.hidden = true;
      tag.setAttribute("aria-hidden", "true");
      this.element.append(tag);
      this.creatures[definition.id].label = tag;
    }
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.element);
    this.animationFrame = requestAnimationFrame((time) => this.animate(time));
  }

  resize() {
    const { clientWidth, clientHeight } = this.element;
    if (!clientWidth || !clientHeight) return;
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.fov = this.mode === "creature" ? 63 : this.camera.aspect < 1 ? 58 : 44;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(clientWidth, clientHeight, false);
  }

  get creature() { return this.creatures[this.selected]; }

  updateResidentVisibility() {
    const seenPartner = this.creature.event?.observation.partner?.id;
    for (const [id, creature] of Object.entries(this.creatures)) {
      creature.root.visible = Boolean(creature.event) && (this.mode !== "creature" || id === seenPartner);
      const focus = this.creature.event?.observation;
      const own = creature.event?.observation;
      const observed = this.mode === "creature"
        ? id === seenPartner && (focus?.signalling?.partner_ready || focus?.offers?.partner?.sender === id)
        : own?.signalling?.ready || own?.offers?.own;
      const gesture = this.mode !== "creature" && ["signal", "offer"].includes(creature.pose?.action);
      if (creature.readinessMarker) creature.readinessMarker.visible = Boolean(observed || gesture);
    }
  }

  selectResident(id) {
    const key = id ?? this.definitions[0].id;
    if (!this.creatures[key] || this.selected === key) return;
    this.selected = key;
    if (this.mode === "creature") this.pointFromCreature();
    this.updateResidentVisibility();
    this.updateRoutes();
    this.updateObjects();
  }

  setMode(mode) {
    if (mode === this.mode) return;
    if (this.mode === "observer") {
      this.savedObserverPosition = this.camera.position.clone();
      this.savedObserverTarget = this.controls.target.clone();
    }
    this.mode = mode;
    this.routes.group.visible = mode !== "creature";
    this.updateResidentVisibility();
    if (mode === "creature") {
      this.controls.enableZoom = false;
      this.controls.minDistance = 0.04;
      this.controls.maxDistance = 0.04;
      this.controls.maxPolarAngle = Math.PI - 0.08;
      this.pointFromCreature();
    } else if (mode === "follow") {
      this.controls.enableZoom = true;
      this.controls.minDistance = 1.3;
      this.controls.maxDistance = 10;
      this.controls.maxPolarAngle = Math.PI / 2 - 0.03;
      this.followTarget = this.creature.root.position.clone().add(new THREE.Vector3(0, 0.26, 0));
      this.controls.target.copy(this.followTarget);
      const offset = new THREE.Vector3(-2.3, 1.5, -2.6);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.creature.root.rotation.y + Math.PI / 2);
      this.camera.position.copy(this.followTarget).add(offset);
      this.controls.update();
    } else {
      this.controls.enableZoom = true;
      this.controls.minDistance = this.span * 0.35;
      this.controls.maxDistance = this.span * 2.8;
      this.controls.maxPolarAngle = Math.PI / 2 - 0.03;
      this.camera.position.copy(this.savedObserverPosition);
      this.controls.target.copy(this.savedObserverTarget);
      this.controls.update();
    }
    this.updateMarkers();
    this.updateObjects();
    this.resize();
  }

  pointFromCreature() {
    const { event, root } = this.creature;
    const key = event?.observation.location ?? this.world.start;
    const source = root.position.clone();
    const nextLocation = event?.next?.location;
    const target = this.world.landmarks[nextLocation === key ? "ridge" : nextLocation] ?? this.world.landmarks.ridge;
    const direction = new THREE.Vector3(...target.position).sub(source);
    direction.y *= 0.4;
    if (direction.lengthSq() < 1e-8) direction.set(0, -0.12, 1);
    direction.normalize().multiplyScalar(0.04);
    source.y += EYE_HEIGHT;
    this.camera.position.copy(source);
    this.controls.target.copy(source).add(direction);
    this.controls.update();
  }

  updateMarkers() {
    for (const [site, marker] of Object.entries(this.markers)) {
      const available = this.event?.world?.availability?.[site];
      const color = this.mode === "creature" || available === undefined
        ? marker.neutral
        : available ? marker.available : marker.dry;
      marker.material.color.set(color);
    }
  }

  updateObjects() {
    if (!this.workshop || !this.event) return;
    if (this.mode === "creature" && this.event.residents) {
      const objects = this.creature.event?.observation.objects;
      this.workshop.setState(objects ? { ...objects, carried: { [this.selected]: objects.carried } } : null,
        this.creature.event?.observation.play?.orientation);
    } else {
      this.workshop.setState(this.event.residents
        ? this.event.world.objects : this.event.observation.objects ?? this.event.world?.objects,
        this.event.world?.play?.orientation);
    }
  }

  setEvent(event, animateMovement, selected) {
    this.event = event;
    const residents = event.residents ?? { resident: event };
    const coLocated = this.definitions.length > 1 && new Set(Object.values(residents).map((actor) => actor.observation.location)).size === 1;
    let changedFocusPlace = false;
    for (const [id, actor] of Object.entries(residents)) {
      const creature = this.creatures[id];
      if (!creature) continue;
      if (id === this.selected) changedFocusPlace = creature.event?.observation.location !== actor.observation.location;
      const spread = coLocated ? (id === this.definitions[0].id ? -0.46 : 0.46) : 0;
      this.setResidentEvent(creature, actor, animateMovement, spread);
    }
    this.selectResident(selected);
    this.updateObjects();
    this.updateResidentVisibility();
    if (this.mode === "creature" && changedFocusPlace) this.pointFromCreature();
    this.updateRoutes();
    this.updateMarkers();
    this.liftDisplay = event.interactions?.some((entry) => entry.type === "joint_lift")
      ? { start: animateMovement && !this.reduceMotion ? performance.now() : null } : null;
  }

  setResidentEvent(creature, event, animateMovement, spread) {
    const previous = creature.event;
    creature.event = event;
    const { position } = this.world.landmarks[event.observation.location];
    const target = new THREE.Vector3(...position);
    if (spread) {
      target.x += spread;
      target.y = this.heightAt(target.x, target.z);
    }
    const { root } = creature;
    const movement = target.clone().sub(root.position);
    if (previous && movement.lengthSq() > 0.005) {
      root.rotation.y = Math.atan2(movement.x, movement.z);
      if (animateMovement && !this.reduceMotion) {
        const distance = Math.hypot(movement.x, movement.z);
        creature.motion = { from: root.position.clone(), target, start: performance.now(),
          duration: Math.min(1800, 530 + 175 * distance), distance };
      } else {
        creature.motion = null;
        root.position.copy(target);
      }
    } else {
      creature.motion = null;
      root.position.copy(target);
    }
    const { location } = event.observation;
    const execution = event.execution;
    const action = execution ? execution.status === "executed" ? execution.action ?? event.decision.action : null : event.decision.action;
    const deck = ["tap", "tap_soft", "tap_firm", "turn", "listen"].includes(action)
      ? this.workshop?.surfacePosition(location) : null;
    const cover = action === "brace" || action === "lift" ? this.sharedCover?.group.position : null;
    creature.pose = {
      action,
      direction: deck ? Math.atan2(deck[0] - target.x, deck[2] - target.z)
        : cover ? Math.atan2(cover.x - target.x, cover.z - target.z) : null,
      animate: animateMovement,
      started: null,
    };
  }

  updateRoutes() {
    const event = this.creature.event;
    if (!event) return;
    const { location } = event.observation;
    const destination = event.next?.location;
    for (const line of this.routes.group.children) {
      const pair = line.userData.endpoints;
      line.material = destination !== location && pair.includes(location) && pair.includes(destination)
        ? this.routes.activeMaterial : this.routes.routeMaterial;
    }
  }

  renderLabels() {
    const { clientWidth, clientHeight } = this.element;
    const current = this.creature.event?.observation.location;
    const destination = this.creature.event?.next?.location;
    const labels = this.labels.slice().sort((a, b) => (
      (b.key === current ? 2 : b.key === destination ? 1 : 0) - (a.key === current ? 2 : a.key === destination ? 1 : 0)
    ));
    const placed = [];
    for (const [id, creature] of Object.entries(this.creatures)) {
      const label = creature.label;
      if (!label) continue;
      this.projectedPoint.copy(creature.root.position);
      const signalling = creature.readinessMarker?.visible;
      this.projectedPoint.y += signalling ? 1.05 : 0.78;
      this.projectedPoint.project(this.camera);
      const { x, y, z } = this.projectedPoint;
      label.hidden = this.mode === "creature" || !creature.root.visible || z < -1 || z > 1 || Math.abs(x) > 0.96 || Math.abs(y) > 0.9;
      if (label.hidden) continue;
      const left = (x + 1) / 2 * clientWidth;
      const top = (1 - y) / 2 * clientHeight;
      const topWithClearance = placed.some((tag) => Math.abs(tag.x - left) < 50 && Math.abs(tag.y - top) < 21)
        ? top - 22 : top;
      placed.push({ x: left, y: topWithClearance, width: 42 });
      label.classList.toggle("active", id === this.selected);
      label.classList.toggle("signalling", Boolean(signalling));
      label.style.left = left + "px";
      label.style.top = topWithClearance + "px";
    }
    for (const label of labels) {
      const active = current === label.key;
      const nearby = this.mode !== "follow" || active || label.key === destination
        || label.position.distanceTo(this.creature.root.position) < 5;
      if (this.mode === "creature" || !nearby) {
        label.element.hidden = true;
        continue;
      }
      this.projectedPoint.copy(label.position);
      if (active && this.definitions.length === 1) this.projectedPoint.y += 0.4;
      this.projectedPoint.project(this.camera);
      const { x, y, z } = this.projectedPoint;
      if (z < -1 || z > 1 || Math.abs(x) > 0.92 || Math.abs(y) > 0.86) {
        label.element.hidden = true;
        continue;
      }
      const left = (x + 1) / 2 * clientWidth;
      const top = (1 - y) / 2 * clientHeight;
      if (placed.some((other) => Math.abs(other.x - left) < (other.width + label.width) / 2 + 5 && Math.abs(other.y - top) < 23)) {
        label.element.hidden = true;
        continue;
      }
      placed.push({ x: left, y: top, width: label.width });
      label.element.hidden = false;
      label.element.classList.toggle("active", active);
      label.element.style.left = left + "px";
      label.element.style.top = top + "px";
    }
  }

  animate(time) {
    this.animationFrame = requestAnimationFrame((nextTime) => this.animate(nextTime));
    this.sea.material.uniforms.elapsed.value = this.reduceMotion ? 0 : (time - this.clockStart) / 1000;
    for (const creature of Object.values(this.creatures)) {
      this.animateResident(creature, time);
      const marker = creature.readinessMarker;
      if (marker?.visible) {
        const ring = marker.children[0];
        creature.root.getWorldQuaternion(this.markerRotation).invert();
        ring.quaternion.copy(this.markerRotation).multiply(this.camera.quaternion);
      }
    }
    if (this.sharedCover) {
      const start = this.liftDisplay?.start;
      const height = !this.liftDisplay ? 0
        : start === null ? 0.24 : 0.30 * Math.max(0, Math.sin(Math.PI * Math.min(1, (time - start) / 1200)));
      this.sharedCover.cover.position.y = 0.19 + height;
      this.sharedCover.handle.position.y = 0.27 + height;
    }
    if (this.mode === "follow") {
      const offset = this.creature.root.position.clone().add(new THREE.Vector3(0, 0.26, 0)).sub(this.followTarget);
      this.followTarget.add(offset);
      this.camera.position.add(offset);
      this.controls.target.add(offset);
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.renderLabels();
  }

  animateResident(creature, time) {
    const { root, body, feet, head, pose } = creature;
    let gait = 0;
    let stride = 0;
    if (creature.motion) {
      const { start, duration, distance, from, target } = creature.motion;
      const progress = Math.min(1, (time - start) / duration);
      gait = Math.PI * 2 * progress * distance * 1.8;
      stride = Math.sin(Math.PI * progress) ** 0.3;
      root.position.lerpVectors(from, target, progress);
      const { x, z } = root.position;
      root.position.y = this.heightAt(x, z);
      if (progress === 1) {
        root.position.copy(target);
        creature.motion = null;
      }
    }
    const rest = !creature.motion && (pose?.action === "rest" || pose?.action === "brace");
    const tap = !creature.motion && ["tap", "tap_soft", "tap_firm", "turn", "lift"].includes(pose?.action);
    const listen = !creature.motion && pose?.action === "listen";
    const signal = !creature.motion && (pose?.action === "signal" || (pose?.action === "offer" && this.mode !== "creature"));
    if (!creature.motion && pose?.direction != null) root.rotation.y = pose.direction;
    let dip = 0;
    if (tap) {
      if (pose.animate && !this.reduceMotion && pose.started === null) pose.started = time;
      const elapsed = pose.started === null ? null : time - pose.started;
      dip = elapsed === null ? 0.8 : Math.max(0, Math.sin(Math.PI * Math.min(1, elapsed / 950)));
    }
    for (const { foot, phase } of feet) {
      foot.rotation.x = Math.sin(gait) * stride * phase * 0.46;
      foot.position.y = rest ? 0.225 : 0.19;
    }
    body.position.y = Math.abs(Math.sin(gait)) * stride * 0.035 - (rest ? 0.046 : 0);
    head.position.set(0, signal || listen ? 0.37 : 0.28, 0.30 + dip * 0.04);
    head.rotation.x = Math.sin(gait * 0.5) * stride * 0.13 + dip * 0.38
      + (rest ? 0.10 : 0) - (signal || listen ? 0.17 : 0);
  }

  dispose() {
    cancelAnimationFrame(this.animationFrame);
    this.resizeObserver.disconnect();
    this.controls.dispose();
    const geometries = new Set();
    const materials = new Set();
    this.scene.traverse((object) => {
      if (object.geometry) geometries.add(object.geometry);
      if (object.material) materials.add(object.material);
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    this.routes.routeMaterial.dispose();
    this.routes.activeMaterial.dispose();
    this.renderer.dispose();
    this.element.replaceChildren();
  }
}
