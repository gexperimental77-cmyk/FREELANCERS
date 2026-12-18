import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { clamp, smooth } from './motion.js';
import './style.css';

gsap.registerPlugin(ScrollTrigger);

const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const forcedReducedMotion = new URLSearchParams(window.location.search).get('reducedMotion') === '1';
const reducedMotion = reduceMotionQuery.matches || forcedReducedMotion;
const isMobile = window.matchMedia('(max-width: 720px)').matches;
const story = document.querySelector('#story');
const profilePanel = document.querySelector('#profilePanel');
const chapterPanel = document.querySelector('#chapterPanel');
const chapterCounter = document.querySelector('#chapterCounter');
const chapterTitle = document.querySelector('#chapterTitle');
const chapterText = document.querySelector('#chapterText');
const chapterSkills = document.querySelector('#chapterSkills');
const progressBar = document.querySelector('#progressBar');
const progressLabel = document.querySelector('#progressLabel');
const progressTrack = document.querySelector('.build-progress');
const sceneCaptionText = document.querySelector('#sceneCaptionText');
const canvas = document.querySelector('#networkScene');

const chapters = [
  { title: 'Support from diagnosis to resolution.', text: 'Ibrar brings 4+ years of network and desktop support experience across India and the UAE.', skills: ['4+ years', 'Remote & on-site'], caption: 'PROFILE · UAE' },
  { title: 'Trusted across 100+ client accounts.', text: 'Incident dashboards, recurring network faults, client communication and end-to-end case ownership.', skills: ['100+ accounts', 'L1 support'], caption: 'CLIENT SUPPORT · 100+' },
  { title: '200+ visits in the field.', text: 'Typically 15–20 site visits each month, installing and supporting routers, switches and access points.', skills: ['200+ visits', 'Field support'], caption: 'ON-SITE EXPERIENCE' },
  { title: 'Networking and switching.', text: 'LAN/WAN, VLANs, 802.1Q trunking, port security, STP, EtherChannel and switch-port troubleshooting.', skills: ['LAN/WAN', 'VLANs · STP'], caption: 'NETWORKING SKILLS' },
  { title: 'Routing and IP services.', text: 'Inter-VLAN and static routing, OSPF basics, ACLs, NAT, DHCP scopes, DNS and IPv4/IPv6.', skills: ['Routing', 'DHCP · DNS'], caption: 'IP SERVICES' },
  { title: 'Desktop and hardware support.', text: 'Windows install and recovery, driver setup, hardware diagnostics, virus removal and peripherals.', skills: ['Windows support', 'Hardware'], caption: 'DESKTOP SUPPORT' },
  { title: 'Working on a UAE data-center project.', text: 'At ALEC, Ibrar supports ELV network work for the UAE AI Campus and coordinates with site engineers.', skills: ['ALEC', 'Network Technician'], caption: 'CURRENT ROLE · UAE' },
  { title: 'Root cause first.', text: 'Resolved IP and DHCP issues without replacement hardware and restored a VLAN outage at zero hardware cost.', skills: ['Fault isolation', 'Cost-conscious fixes'], caption: 'PROVEN RESULTS' },
  { title: 'Learning across IT.', text: 'CCNA training, ADCA, desktop support training, prompt engineering and a Commerce intermediate qualification.', skills: ['CCNA · ADCA', 'Ongoing learning'], caption: 'EDUCATION & TRAINING' },
  { title: 'Clear handovers. Better support.', text: 'End-to-end ownership, team coordination, documentation, fluent English, native Hindi and a drive to keep learning.', skills: ['Communication', 'Documentation'], caption: 'PROFILE HIGHLIGHTS' },
];

let scene = null;
let camera = null;
let renderer = null;
let rack = null;
let equipment = {};
let cableRoutes = [];
let packetMarkers = [];
let animationFrame = 0;
let scrollProgress = 0;
let activeChapter = -1;
let scrollTrigger = null;
let fallbackMode = false;
const sceneProgress = { value: 0 };

const RACK_X = 0.72;
const DEVICE_Z = 0.23;
const RACK_HEIGHT = 3.45;

function makeMaterial(color, metalness = 0.25, roughness = 0.5, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });
}

const materials = {
  frame: makeMaterial('#3b4a58', 0.78, 0.31),
  rail: makeMaterial('#72818e', 0.78, 0.29),
  darkSteel: makeMaterial('#1b2732', 0.62, 0.42),
  shadowMetal: makeMaterial('#111a23', 0.4, 0.52),
  face: makeMaterial('#1b2833', 0.52, 0.4),
  faceHighlight: makeMaterial('#354957', 0.48, 0.36),
  black: makeMaterial('#05090e', 0.2, 0.3),
  portInside: makeMaterial('#080e14', 0.35, 0.27),
  gold: makeMaterial('#b88b43', 0.7, 0.25),
  cyan: makeMaterial('#25d8e8', 0.2, 0.25, { emissive: '#0c7890', emissiveIntensity: 1.4 }),
  green: makeMaterial('#64f2b1', 0.1, 0.24, { emissive: '#168957', emissiveIntensity: 1.5 }),
  amber: makeMaterial('#ffbd63', 0.1, 0.25, { emissive: '#955216', emissiveIntensity: 1.1 }),
  vent: makeMaterial('#070c11', 0.4, 0.5),
};

function addBox(parent, width, height, depth, material, x, y, z, castShadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addCylinder(parent, radiusTop, radiusBottom, height, material, x, y, z, segments = 12) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function addCanvasLabel(parent, text, x, y, z, width = 0.42, height = 0.08) {
  const canvasEl = document.createElement('canvas');
  canvasEl.width = 640;
  canvasEl.height = 128;
  const ctx = canvasEl.getContext('2d');
  ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
  ctx.fillStyle = '#c7dce8';
  ctx.font = '600 48px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textBaseline = 'middle';
  ctx.fillText(text.toUpperCase(), 12, 65);
  const texture = new THREE.CanvasTexture(canvasEl);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  plane.position.set(x, y, z);
  parent.add(plane);
  return plane;
}

function addRackFrame() {
  const group = new THREE.Group();
  group.position.x = RACK_X;
  scene.add(group);

  const outerX = 0.94;
  const innerX = 0.79;
  const frontZ = 0.64;
  const backZ = -0.63;
  const midY = RACK_HEIGHT / 2;
  const postHeight = RACK_HEIGHT;

  // Four structural uprights, joined by a square top and base.
  for (const x of [-outerX, outerX]) {
    for (const z of [frontZ, backZ]) {
      addBox(group, 0.075, postHeight, 0.085, materials.frame, x, midY, z);
    }
  }
  for (const z of [frontZ, backZ]) {
    addBox(group, outerX * 2, 0.075, 0.085, materials.rail, 0, 0.07, z);
    addBox(group, outerX * 2, 0.075, 0.085, materials.rail, 0, RACK_HEIGHT - 0.06, z);
    for (const x of [-innerX, innerX]) {
      addBox(group, 0.055, postHeight - 0.18, 0.07, materials.rail, x, midY, z === frontZ ? z - 0.09 : z + 0.09);
    }
  }
  // Side ties and low-profile side skins; the open front stays visible.
  for (const y of [0.35, 0.9, 1.45, 2.0, 2.55, 3.1]) {
    addBox(group, 0.06, 0.07, 1.06, materials.frame, -outerX + 0.04, y, 0);
    addBox(group, 0.06, 0.07, 1.06, materials.frame, outerX - 0.04, y, 0);
  }
  const panelMaterial = makeMaterial('#101b26', 0.56, 0.46, { transparent: true, opacity: 0.34, side: THREE.DoubleSide });
  for (const x of [-outerX + 0.025, outerX - 0.025]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.025, 2.72, 1.06), panelMaterial);
    panel.position.set(x, 1.74, -0.01);
    group.add(panel);
  }
  // Forty-two visible rack positions in each front rail.
  const holeGeo = new THREE.BoxGeometry(0.022, 0.026, 0.012);
  const holeMat = materials.black;
  const holes = new THREE.InstancedMesh(holeGeo, holeMat, 84);
  const matrix = new THREE.Object3D();
  let holeIndex = 0;
  for (let unit = 0; unit < 42; unit += 1) {
    const y = 0.18 + unit * 0.075;
    for (const x of [-innerX, innerX]) {
      matrix.position.set(x, y, frontZ + 0.043);
      matrix.updateMatrix();
      holes.setMatrixAt(holeIndex, matrix.matrix);
      holeIndex += 1;
    }
  }
  group.add(holes);

  // Braced feet and a load-bearing base shelf.
  for (const x of [-0.73, 0.73]) {
    for (const z of [-0.45, 0.45]) {
      addBox(group, 0.22, 0.09, 0.2, materials.darkSteel, x, 0.015, z);
      addCylinder(group, 0.058, 0.062, 0.085, materials.shadowMetal, x, -0.075, z, 16);
    }
  }
  addBox(group, 1.66, 0.055, 1.12, materials.darkSteel, 0, 0.14, 0, false);

  // Front mounting tabs, top brace and a small rack identifier.
  addBox(group, 1.5, 0.09, 0.07, materials.faceHighlight, 0, RACK_HEIGHT - 0.02, frontZ - 0.05);
  addCanvasLabel(group, 'RACK 01 / ALEC NETWORK', -0.51, RACK_HEIGHT - 0.015, frontZ + 0.005, 0.7, 0.075);

  // Fixed cable-management combs on the inside right rail.
  const combX = 0.67;
  addBox(group, 0.1, 2.7, 0.18, materials.darkSteel, combX, 1.85, 0.22);
  for (let y = 0.62; y < 3.02; y += 0.14) {
    addBox(group, 0.22, 0.022, 0.06, materials.rail, combX - 0.045, y, 0.31);
  }

  // Rear vertical PDU, fully inside the rack and visible at the side.
  addBox(group, 0.12, 2.35, 0.12, materials.face, 0.71, 1.78, -0.35);
  for (let i = 0; i < 12; i += 1) {
    const y = 0.75 + i * 0.185;
    addBox(group, 0.055, 0.05, 0.012, materials.black, 0.71, y, -0.281, false);
    addCylinder(group, 0.012, 0.012, 0.012, i % 4 === 0 ? materials.cyan : materials.shadowMetal, 0.71, y, -0.267, 8);
  }

  // Cable managers and blanking panels fill otherwise unused rack spaces.
  createCableManager(group, 2.48);
  createCableManager(group, 1.02);
  createBlankingPanel(group, 0.55, 'BLANK / AIRFLOW');
  createBlankingPanel(group, 0.28, 'SERVICE BAY');
  return group;
}

function createCableManager(parent, y) {
  addBox(parent, 1.55, 0.13, 0.2, materials.face, 0, y, DEVICE_Z);
  addBox(parent, 1.5, 0.025, 0.035, materials.faceHighlight, 0, y + 0.025, DEVICE_Z + 0.12);
  const loopMaterial = makeMaterial('#394c5d', 0.72, 0.35);
  for (let i = 0; i < 12; i += 1) {
    const x = -0.67 + i * 0.122;
    const points = [
      new THREE.Vector3(x - 0.035, y + 0.02, DEVICE_Z + 0.11),
      new THREE.Vector3(x - 0.03, y + 0.12, DEVICE_Z + 0.17),
      new THREE.Vector3(x + 0.03, y + 0.12, DEVICE_Z + 0.17),
      new THREE.Vector3(x + 0.035, y + 0.02, DEVICE_Z + 0.11),
    ];
    const curve = new THREE.CatmullRomCurve3(points);
    parent.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.012, 5, false), loopMaterial));
  }
}

function createBlankingPanel(parent, y, label) {
  addBox(parent, 1.55, 0.16, 0.52, materials.face, 0, y, 0.07);
  addBox(parent, 0.02, 0.09, 0.02, materials.rail, -0.71, y, 0.34, false);
  addBox(parent, 0.02, 0.09, 0.02, materials.rail, 0.71, y, 0.34, false);
  addCanvasLabel(parent, label, -0.48, y, 0.342, 0.55, 0.055);
}

const equipmentDefinitions = [
  { id: 'patch', kind: 'PATCH PANEL', model: 'CAT6 / 12P', y: 2.77, ports: 12, start: 0.215, end: 0.305, led: '#64f2b1' },
  { id: 'switchA', kind: 'SWITCH 01', model: 'L2 / VLAN ACCESS', y: 2.29, ports: 16, start: 0.31, end: 0.40, led: '#25d8e8' },
  { id: 'switchB', kind: 'SWITCH 02', model: 'L2 / DISTRIBUTION', y: 1.81, ports: 16, start: 0.405, end: 0.495, led: '#64f2b1' },
  { id: 'router', kind: 'ROUTER', model: 'WAN / GATEWAY', y: 1.33, ports: 6, start: 0.50, end: 0.59, led: '#ffbd63' },
];

function buildEquipment(definition) {
  const group = new THREE.Group();
  const width = 1.56;
  const height = definition.id === 'patch' ? 0.22 : 0.25;
  const depth = 0.68;
  group.position.set(RACK_X, definition.y, DEVICE_Z + 0.82);
  group.visible = false;
  scene.add(group);

  addBox(group, width, height, depth, materials.darkSteel, 0, 0, 0);
  addBox(group, width - 0.035, height - 0.026, 0.036, materials.face, 0, 0, depth / 2 + 0.009);
  // Rack ears and recessed fasteners make the chassis read as mounted equipment.
  for (const x of [-0.765, 0.765]) {
    addBox(group, 0.065, height * 0.94, 0.095, materials.rail, x, 0, 0.27);
    for (const y of [-height * 0.3, height * 0.3]) {
      addCylinder(group, 0.014, 0.014, 0.01, materials.black, x, y, 0.325, 10);
      addCylinder(group, 0.006, 0.006, 0.012, materials.rail, x, y, 0.331, 8);
    }
  }

  const faceZ = depth / 2 + 0.03;
  addCanvasLabel(group, definition.model, -0.58, -height * 0.28, faceZ + 0.015, 0.43, 0.045);
  // Main status indicators, restrained and physically tied to each faceplate.
  for (let i = 0; i < 3; i += 1) {
    const ledMat = i === 0 ? (definition.led === '#ffbd63' ? materials.amber : materials.green) : (i === 1 ? materials.cyan : materials.shadowMetal);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), ledMat);
    led.position.set(-0.65 + i * 0.05, height * 0.22, faceZ + 0.024);
    group.add(led);
  }
  // Vent slots, console port and an engraved faceplate seam.
  for (let i = 0; i < 7; i += 1) {
    addBox(group, 0.022, 0.075, 0.012, materials.vent, 0.46 + i * 0.031, 0, faceZ + 0.018, false);
  }
  addBox(group, 0.055, 0.062, 0.016, materials.black, 0.68, -0.015, faceZ + 0.018, false);
  addBox(group, 1.24, 0.008, 0.012, materials.faceHighlight, 0, -height * 0.05, faceZ + 0.016, false);

  const spacing = definition.ports > 10 ? 1.26 / (definition.ports - 1) : 0.205;
  const portWidth = definition.ports > 10 ? 0.052 : 0.09;
  const portPositions = [];
  for (let i = 0; i < definition.ports; i += 1) {
    const x = definition.ports > 10
      ? -((definition.ports - 1) * spacing) / 2 + i * spacing
      : -((definition.ports - 1) * spacing) / 2 + i * spacing;
    const portY = height * 0.16;
    addBox(group, portWidth, 0.10, 0.02, materials.rail, x, portY, faceZ + 0.018, false);
    addBox(group, portWidth * 0.72, 0.076, 0.014, materials.portInside, x, portY, faceZ + 0.03, false);
    // One visible contact bar and one adjacent link LED per port.
    addBox(group, portWidth * 0.52, 0.007, 0.008, materials.gold, x, portY - 0.022, faceZ + 0.04, false);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.006, 7, 6), i % 5 === 0 ? materials.green : materials.cyan);
    led.position.set(x + portWidth * 0.55, portY + 0.065, faceZ + 0.04);
    group.add(led);
    portPositions.push(new THREE.Vector3(x, portY, faceZ + 0.046));
  }

  // Router-specific WAN/SFP sockets are visibly larger and isolated at the face edge.
  if (definition.id === 'router') {
    for (let i = 0; i < 4; i += 1) {
      const x = 0.28 + i * 0.105;
      addBox(group, 0.088, 0.105, 0.022, materials.black, x, -0.045, faceZ + 0.03, false);
      addBox(group, 0.062, 0.052, 0.014, materials.cyan, x, -0.045, faceZ + 0.045, false);
      portPositions.push(new THREE.Vector3(x, -0.045, faceZ + 0.052));
    }
  }

  return {
    ...definition,
    group,
    y: definition.y,
    targetZ: DEVICE_Z,
    startZ: DEVICE_Z + 0.82,
    portPositions,
  };
}

function worldPort(device, index) {
  const local = device.portPositions[index];
  return new THREE.Vector3(RACK_X + local.x, device.y + local.y, device.targetZ + local.z);
}

function createCableRoute(fromDevice, fromPort, toDevice, toPort, type, index) {
  const start = worldPort(fromDevice, fromPort);
  const end = worldPort(toDevice, toPort);
  const side = RACK_X + 0.81 + (index % 4) * 0.034;
  const midY = (start.y + end.y) * 0.5 + (index % 2 === 0 ? 0.065 : -0.045);
  const outZ = Math.max(start.z, end.z) + 0.19 + (index % 3) * 0.026;
  const controlPoints = [
    start,
    new THREE.Vector3(start.x + 0.075, start.y + 0.01, outZ - 0.06),
    new THREE.Vector3(side, start.y + 0.035, outZ),
    new THREE.Vector3(side + 0.025, midY, outZ + 0.015),
    new THREE.Vector3(side, end.y - 0.025, outZ),
    new THREE.Vector3(end.x + 0.06, end.y, outZ - 0.055),
    end,
  ];
  const curve = new THREE.CatmullRomCurve3(controlPoints, false, 'centripetal', 0.42);
  const tubeRadius = type === 'fiber' ? 0.018 : 0.014;
  const geometry = new THREE.TubeGeometry(curve, 56, tubeRadius, 7, false);
  const material = type === 'fiber'
    ? makeMaterial(index % 2 ? '#78b7ff' : '#9e8dff', 0.16, 0.3, { emissive: '#283da0', emissiveIntensity: 0.7 })
    : makeMaterial(index % 2 ? '#1eafcf' : '#31d0df', 0.1, 0.38, { emissive: '#075466', emissiveIntensity: 0.35 });
  geometry.setDrawRange(0, 0);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  return { mesh, geometry, curve, type, start: 0, index, indexCount: geometry.index.count };
}

function addDataPackets() {
  cableRoutes.forEach((route, routeIndex) => {
    if (routeIndex % 2 !== 0) return;
    for (let i = 0; i < 2; i += 1) {
      const color = route.type === 'fiber' ? (i === 0 ? '#d4f1ff' : '#84afff') : (i === 0 ? '#e5ffff' : '#8df6ea');
      const packetMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.8, roughness: 0.22, metalness: 0.1 });
      const packet = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), packetMat);
      packet.visible = false;
      scene.add(packet);
      packetMarkers.push({ mesh: packet, route, offset: i * 0.47 + routeIndex * 0.09 });
    }
  });
}

function addEnvironment() {
  scene.background = new THREE.Color('#050a11');
  scene.fog = new THREE.FogExp2('#050a11', 0.026);

  const ambient = new THREE.HemisphereLight('#b7e1ff', '#101926', 1.55);
  scene.add(ambient);
  const key = new THREE.DirectionalLight('#d2edff', 2.8);
  key.position.set(-3.5, 6.5, 5.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);
  const cyanRim = new THREE.PointLight('#23bfe0', 42, 9, 2);
  cyanRim.position.set(2.8, 3.4, -0.6);
  scene.add(cyanRim);
  const coolFill = new THREE.PointLight('#447fff', 25, 8, 2);
  coolFill.position.set(-3.8, 1.8, 1.4);
  scene.add(coolFill);
  const topLight = new THREE.PointLight('#96dfff', 20, 7, 2);
  topLight.position.set(0.2, 5.0, 1.8);
  scene.add(topLight);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), makeMaterial('#07101a', 0.44, 0.58));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.17;
  floor.receiveShadow = true;
  scene.add(floor);
  const grid = new THREE.GridHelper(36, 48, '#144153', '#0b2532');
  grid.position.y = -0.15;
  for (const material of Array.isArray(grid.material) ? grid.material : [grid.material]) {
    material.transparent = true;
    material.opacity = 0.24;
  }
  scene.add(grid);

  // Dark aisle wall, fine vertical ribs and architectural cyan guide strips.
  addBox(scene, 16, 9, 0.18, makeMaterial('#080f19', 0.2, 0.68), 0, 3.4, -2.6, false);
  const ribMat = makeMaterial('#122232', 0.5, 0.45);
  for (let x = -6; x <= 6; x += 0.55) {
    addBox(scene, 0.018, 6.4, 0.035, ribMat, x, 3.2, -2.48, false);
  }
  for (const x of [-3.05, 3.05]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.025, 5.5, 0.04), materials.cyan);
    strip.position.set(x, 2.8, -2.43);
    scene.add(strip);
  }
  // Low-level floor reflections, kept subtle so the rack stays dominant.
  for (const x of [-2.1, 2.1]) {
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 3.5), new THREE.MeshBasicMaterial({ color: '#0f4e65', transparent: true, opacity: 0.15, side: THREE.DoubleSide }));
    glow.rotation.x = -Math.PI / 2;
    glow.position.set(x, -0.155, 0.15);
    scene.add(glow);
  }
}

function getCameraKeyframes() {
  const extra = isMobile ? 3.2 : 0;
  const shift = isMobile ? -0.38 : 0;
  return [
    { p: 0, pos: [0.02 + shift, 1.78, 6.7 + extra], target: [0.67 + shift, 1.73, 0] },
    { p: 0.20, pos: [0.2 + shift, 1.58, 5.55 + extra], target: [0.72 + shift, 1.82, 0] },
    { p: 0.44, pos: [0.92 + shift, 1.44, 5.05 + extra], target: [0.72 + shift, 1.84, 0] },
    { p: 0.68, pos: [0.26 + shift, 1.32, 5.0 + extra], target: [0.72 + shift, 1.75, 0] },
    { p: 0.84, pos: [-0.12 + shift, 2.08, 5.95 + extra], target: [0.72 + shift, 1.7, 0] },
    { p: 1, pos: [0.02 + shift, 1.7, 6.1 + extra], target: [0.72 + shift, 1.72, 0] },
  ];
}

function sampleCamera(progress) {
  const frames = getCameraKeyframes();
  let left = frames[0];
  let right = frames[frames.length - 1];
  for (let i = 0; i < frames.length - 1; i += 1) {
    if (progress >= frames[i].p && progress <= frames[i + 1].p) {
      left = frames[i];
      right = frames[i + 1];
      break;
    }
  }
  const t = smooth((progress - left.p) / Math.max(0.0001, right.p - left.p));
  const pos = new THREE.Vector3(...left.pos).lerp(new THREE.Vector3(...right.pos), t);
  const target = new THREE.Vector3(...left.target).lerp(new THREE.Vector3(...right.target), t);
  camera.position.copy(pos);
  camera.lookAt(target);
}

function setChapter(progress) {
  const index = Math.min(chapters.length - 1, Math.floor(progress * chapters.length));
  if (index === activeChapter) return;
  activeChapter = index;
  const chapter = chapters[index];
  chapterCounter.textContent = `${String(index + 1).padStart(2, '0')} / 10`;
  chapterTitle.textContent = chapter.title;
  chapterText.textContent = chapter.text;
  chapterSkills.replaceChildren(...chapter.skills.map((label) => {
    const tag = document.createElement('span');
    tag.textContent = label;
    return tag;
  }));
  sceneCaptionText.textContent = chapter.caption;
}

function setEquipment(progress, forceFinal = false) {
  for (const device of Object.values(equipment)) {
    const localProgress = forceFinal ? 1 : clamp((progress - device.start) / (device.end - device.start));
    device.group.visible = forceFinal || progress >= device.start;
    const arrival = smooth(localProgress);
    device.group.position.z = device.startZ + (device.targetZ - device.startZ) * arrival;
  }
}

function revealRoutes(progress, forceFinal = false) {
  for (const route of cableRoutes) {
    const isFiber = route.type === 'fiber';
    const start = isFiber ? 0.72 : 0.61;
    const end = isFiber ? 0.82 : 0.72;
    const reveal = forceFinal ? 1 : smooth((progress - start) / (end - start));
    route.mesh.visible = reveal > 0.001;
    route.geometry.setDrawRange(0, Math.floor(route.indexCount * reveal));
  }
  const packetProgress = forceFinal ? 0 : clamp((progress - 0.84) / 0.16);
  for (const packet of packetMarkers) {
    const on = packetProgress > 0.015;
    packet.mesh.visible = on;
    if (on) {
      const t = (packetProgress * 2.4 + packet.offset) % 1;
      packet.mesh.position.copy(packet.route.curve.getPointAt(t));
    }
  }
}

function updateProgressUI(progress) {
  const percent = Math.round(progress * 100);
  progressBar.style.transform = `scaleX(${progress})`;
  progressTrack.setAttribute('aria-valuenow', String(percent));
  const current = Math.min(10, Math.floor(progress * 10) + 1);
  progressLabel.innerHTML = `${progress < 0.04 ? 'SCROLL TO EXPLORE' : 'PROFILE HIGHLIGHT'} <b>${String(current).padStart(2, '0')} — 10</b>`;
  profilePanel.style.opacity = String(1 - smooth((progress - 0.035) / 0.16));
  profilePanel.style.transform = `translate3d(${-72 * smooth(progress / 0.2)}px, ${-50 + 8 * smooth(progress / 0.2)}%, 0)`;
  const panelAlpha = smooth((progress - 0.105) / 0.08);
  chapterPanel.style.opacity = String(panelAlpha);
  chapterPanel.style.transform = `translate3d(0, ${18 * (1 - panelAlpha)}px, 0)`;
  profilePanel.inert = progress > 0.13;
  chapterPanel.inert = progress < 0.13;
  setChapter(progress);
}

function updateScene(progress, forceFinal = false) {
  scrollProgress = clamp(progress);
  sampleCamera(scrollProgress);
  setEquipment(scrollProgress, forceFinal);
  revealRoutes(scrollProgress, forceFinal);
  if (!fallbackMode) updateProgressUI(scrollProgress);
  if (rack) rack.rotation.y = 0.014 * Math.sin(scrollProgress * Math.PI * 1.6);
}

function initializeScene() {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.3 : 1.65));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 80);
    addEnvironment();
    rack = addRackFrame();
    for (const definition of equipmentDefinitions) equipment[definition.id] = buildEquipment(definition);

    cableRoutes = [
      createCableRoute(equipment.patch, 0, equipment.switchA, 2, 'cat6', 0),
      createCableRoute(equipment.patch, 1, equipment.switchA, 5, 'cat6', 1),
      createCableRoute(equipment.patch, 2, equipment.switchA, 8, 'cat6', 2),
      createCableRoute(equipment.patch, 6, equipment.switchB, 3, 'cat6', 3),
      createCableRoute(equipment.patch, 7, equipment.switchB, 6, 'cat6', 4),
      createCableRoute(equipment.patch, 8, equipment.switchB, 9, 'cat6', 5),
      createCableRoute(equipment.switchA, 14, equipment.switchB, 14, 'cat6', 6),
      createCableRoute(equipment.router, 6, equipment.switchA, 12, 'fiber', 7),
      createCableRoute(equipment.router, 7, equipment.switchA, 13, 'fiber', 8),
      createCableRoute(equipment.router, 8, equipment.switchB, 12, 'fiber', 9),
      createCableRoute(equipment.router, 9, equipment.switchB, 13, 'fiber', 10),
    ];
    addDataPackets();
    sampleCamera(0);
    updateScene(0, reducedMotion);

    const resize = () => {
      if (!renderer || !camera) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.matchMedia('(max-width: 720px)').matches ? 1.3 : 1.65));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      sampleCamera(scrollProgress);
    };
    window.addEventListener('resize', resize, { passive: true });

    const render = () => {
      animationFrame = window.requestAnimationFrame(render);
      if (document.visibilityState === 'visible') renderer.render(scene, camera);
    };
    render();

    if (!reducedMotion) {
      const driveSceneProgress = gsap.quickTo(sceneProgress, 'value', {
        duration: 0.42,
        ease: 'power3.out',
        onUpdate: () => updateScene(sceneProgress.value),
      });
      scrollTrigger = ScrollTrigger.create({
        trigger: story,
        start: 'top top',
        end: 'bottom bottom',
        invalidateOnRefresh: true,
        onUpdate: (self) => driveSceneProgress(self.progress),
        onRefresh: (self) => driveSceneProgress(self.progress),
      });
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        const requested = Number(new URLSearchParams(window.location.search).get('p'));
        if (Number.isFinite(requested) && window.location.search.includes('p=')) {
          const p = clamp(requested);
          window.scrollTo({ top: story.offsetTop + (story.scrollHeight - window.innerHeight) * p, behavior: 'instant' });
          sceneProgress.value = p;
          updateScene(p);
          driveSceneProgress(p);
          ScrollTrigger.update();
        }
      });
    } else {
      // Accessible reduced-motion view: profile still leads; finished rack is static behind it.
      updateScene(0, true);
      document.documentElement.classList.add('prefers-reduced-motion');
    }
  } catch (error) {
    console.error('Three.js scene could not initialize:', error);
    fallbackMode = true;
    document.querySelector('#webglFallback').hidden = false;
    canvas.hidden = true;
    document.documentElement.classList.add('webgl-unavailable');
    document.querySelector('#beginBuild').disabled = true;
  }
}

initializeScene();

function scrollToStoryProgress(progress, behavior = reduceMotion ? 'instant' : 'smooth') {
  const top = story.offsetTop + (story.scrollHeight - window.innerHeight) * clamp(progress);
  window.scrollTo({ top, behavior });
}

document.querySelector('#beginBuild').addEventListener('click', () => scrollToStoryProgress(0.14));

// The assistant is intentionally a guided FAQ based only on supplied résumé facts.
const assistantDialog = document.querySelector('#assistantDialog');
const chatForm = document.querySelector('#chatForm');
const chatInput = document.querySelector('#chatInput');
const transcript = document.querySelector('#chatTranscript');

function openAssistant() {
  if (!assistantDialog.open) assistantDialog.showModal();
  window.setTimeout(() => chatInput.focus(), 60);
}

document.querySelector('#openAssistant').addEventListener('click', openAssistant);
document.querySelector('#openAssistantFloat').addEventListener('click', openAssistant);

function addChatMessage(text, role) {
  const bubble = document.createElement('p');
  bubble.className = `chat-message ${role === 'user' ? 'user-message' : 'assistant-message'}`;
  bubble.textContent = text;
  transcript.append(bubble);
  transcript.scrollTop = transcript.scrollHeight;
}

function answerFromPortfolio(question) {
  const q = question.toLowerCase();
  if (/skill|vlan|routing|switch|network|cable|fiber|dhcp|dns|technical/.test(q)) {
    return 'Ibrar’s skills cover LAN/WAN, routers and switches, VLANs, 802.1Q, port security, STP, EtherChannel, inter-VLAN/static routing, OSPF basics, ACLs, NAT, DHCP/DNS, IPv4/IPv6 and subnetting. He also uses ping, tracert, ipconfig and cable testing; supports Windows, drivers, software, hardware repairs, virus removal and peripherals; and has experience in L1 support, incident monitoring, documentation, MS Office, data entry, prompt engineering, basic frontend and chatbot development.';
  }
  if (/achievement|result|outage|referral|cost|success/.test(q)) {
    return 'Ibrar resolved recurring IP conflicts and DHCP pool exhaustion across 100+ accounts without unplanned hardware replacement, restored a VLAN-misconfiguration outage at zero hardware cost, and completed a school-site deployment that led to a client referral for a 20-PC project.';
  }
  if (/experience|work|ale[cx]|job|role|project|client|site|installation/.test(q)) {
    return 'Ibrar has 4+ years of hands-on support experience, 100+ client accounts and 200+ site visits (typically 15–20 per month). His roles are Network Technician — ELV Systems at ALEC (UAE, May 2026–present); Network Support Engineer at Techno (part-time/freelance, Mar 2025–Apr 2026); Founder of Zenithic (freelance web development and IT services, 2025; paused); freelance Computer Hardware & Software Technician (2023–2024); and part-time Desktop Support Technician at The Computer Institute / Flystacks Infotech Pvt. Ltd. (Feb 2022–Feb 2023).';
  }
  if (/cert|ccna|adca|education|training/.test(q)) {
    return 'The résumé lists CCNA training at Hubnet Institute (Jan–Mar 2025, Grade A); ADCA at FTIC (Apr 2023, Grade A); Desktop Support Training at ITHUB Training Center (2022); Prompt Engineering at SkillNova Institute (Apr–Jul 2025); and Intermediate (10+2) Commerce through the Bihar School Examination Board (2024, 1st Division). The full résumé is downloadable in the CV section.';
  }
  if (/language|speak|strength|interest|chess|nationality|visa|location|personal|objective|gulf|hobby|about/.test(q)) {
    return 'Ibrar is based in the UAE, is an Indian national and holds a UAE employment visa. He speaks fluent English and native Hindi. His strengths include root-cause analysis, end-to-end ownership, client communication, team coordination, fast learning and clear documentation; his interests are chess, exploring new technologies and building tools. His résumé objective is a support role in the Gulf.';
  }
  if (/contact|email|phone|reach|hire|call/.test(q)) {
    return 'You can contact Ibrar at ik4237505@gmail.com or call +971 54 742 4939. Use the Contact section to open your email or phone app.';
  }
  if (/resume|résumé|cv|download/.test(q)) {
    return 'The full résumé is available as a PDF from the CV section or the Download CV links in the profile and footer.';
  }
  return 'I can help with verified details about Ibrar’s five roles, skills, achievements, education and training, languages, personal details, strengths, interests, résumé and contact information. Try one of the suggested questions below.';
}

function askQuestion(question) {
  const clean = question.trim();
  if (!clean) return;
  addChatMessage(clean, 'user');
  addChatMessage(answerFromPortfolio(clean), 'assistant');
}

chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  askQuestion(chatInput.value);
  chatInput.value = '';
});

document.querySelectorAll('[data-question]').forEach((button) => {
  button.addEventListener('click', () => askQuestion(button.dataset.question));
});

assistantDialog.addEventListener('click', (event) => {
  if (event.target === assistantDialog) assistantDialog.close();
});

window.addEventListener('pagehide', () => {
  if (animationFrame) window.cancelAnimationFrame(animationFrame);
  if (scrollTrigger) scrollTrigger.kill();
  if (renderer) renderer.dispose();
});
