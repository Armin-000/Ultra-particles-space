import * as THREE from "https://unpkg.com/three@0.160.0/build/three.module.js";

const container = document.getElementById("scene-container");
const shapeButtons = document.querySelectorAll(".shape-btn");

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x02030c, 0.07);

const camera = new THREE.PerspectiveCamera(
  52,
  container.clientWidth / container.clientHeight,
  0.1,
  160
);
camera.position.set(0, 0, 13);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
container.appendChild(renderer.domElement);

const light = new THREE.PointLight(0xffffff, 1.4, 120);
light.position.set(12, 10, 20);
scene.add(light);

const PARTICLE_COUNT = 45000;
const positions = new Float32Array(PARTICLE_COUNT * 3);
const pointGeometry = new THREE.BufferGeometry();
pointGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

const pointMaterial = new THREE.PointsMaterial({
  size: 0.03,
  sizeAttenuation: true,
  color: 0xffffff,
  transparent: true,
  opacity: 0.95,
  depthWrite: false
});

const points = new THREE.Points(pointGeometry, pointMaterial);
scene.add(points);

const bgGeometry = new THREE.BufferGeometry();
const bgCount = 4000;
const bgPositions = new Float32Array(bgCount * 3);
for (let i = 0; i < bgCount; i++) {
  const r = 40 + Math.random() * 80;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  bgPositions[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
  bgPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
  bgPositions[i * 3 + 2] = r * Math.cos(phi);
}
bgGeometry.setAttribute("position", new THREE.BufferAttribute(bgPositions, 3));
const bgMaterial = new THREE.PointsMaterial({
  size: 0.035,
  color: 0x9ca3af,
  transparent: true,
  opacity: 0.65,
  depthWrite: false
});
const bgPoints = new THREE.Points(bgGeometry, bgMaterial);
scene.add(bgPoints);

let targetRotX = 0.2;
let targetRotY = 0.7;
let currentRotX = targetRotX;
let currentRotY = targetRotY;

let targetZoom = 13;
let currentZoom = targetZoom;

let isDragging = false;
let lastX = 0;
let lastY = 0;

function onPointerDown(e) {
  isDragging = true;
  lastX = e.clientX ?? e.touches[0].clientX;
  lastY = e.clientY ?? e.touches[0].clientY;
}

function onPointerMove(e) {
  if (!isDragging) return;
  const clientX = e.clientX ?? e.touches[0].clientX;
  const clientY = e.clientY ?? e.touches[0].clientY;
  const dx = clientX - lastX;
  const dy = clientY - lastY;
  lastX = clientX;
  lastY = clientY;
  targetRotY += dx * 0.003;
  targetRotX += dy * 0.003;
}

function onPointerUp() {
  isDragging = false;
}

renderer.domElement.addEventListener("mousedown", onPointerDown);
window.addEventListener("mouseup", onPointerUp);
window.addEventListener("mousemove", onPointerMove);

renderer.domElement.addEventListener("touchstart", onPointerDown, { passive: true });
window.addEventListener("touchend", onPointerUp, { passive: true });
window.addEventListener("touchmove", onPointerMove, { passive: true });

window.addEventListener("wheel", (e) => {
  targetZoom += e.deltaY * 0.005;
  targetZoom = Math.max(7, Math.min(22, targetZoom));
});

const shapeTargets = {
  sphere: new Float32Array(PARTICLE_COUNT * 3),
  cube: new Float32Array(PARTICLE_COUNT * 3),
  torus: new Float32Array(PARTICLE_COUNT * 3),
  spiral: new Float32Array(PARTICLE_COUNT * 3)
};

function generateSphereTargets() {
  const arr = shapeTargets.sphere;
  const radius = 3.2;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const r = radius * (0.75 + Math.random() * 0.25);
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta);
    const z = r * Math.cos(phi);
    arr[i * 3 + 0] = x;
    arr[i * 3 + 1] = y;
    arr[i * 3 + 2] = z;
  }
}

function generateCubeTargets() {
  const arr = shapeTargets.cube;
  const size = 6.4;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const face = Math.floor(Math.random() * 3);
    const sign = Math.random() < 0.5 ? -1 : 1;
    let x, y, z;
    if (face === 0) {
      x = sign * size * 0.5;
      y = (Math.random() - 0.5) * size;
      z = (Math.random() - 0.5) * size;
    } else if (face === 1) {
      x = (Math.random() - 0.5) * size;
      y = sign * size * 0.5;
      z = (Math.random() - 0.5) * size;
    } else {
      x = (Math.random() - 0.5) * size;
      y = (Math.random() - 0.5) * size;
      z = sign * size * 0.5;
    }
    arr[i * 3 + 0] = x * 0.7;
    arr[i * 3 + 1] = y * 0.7;
    arr[i * 3 + 2] = z * 0.7;
  }
}

function generateTorusTargets() {
  const arr = shapeTargets.torus;
  const R = 3.4;
  const r = 1.2;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const u = Math.random() * 2 * Math.PI;
    const v = Math.random() * 2 * Math.PI;
    const rr = r * (0.7 + Math.random() * 0.4);
    const x = (R + rr * Math.cos(v)) * Math.cos(u);
    const y = (R + rr * Math.cos(v)) * Math.sin(u);
    const z = rr * Math.sin(v);
    arr[i * 3 + 0] = x;
    arr[i * 3 + 1] = y;
    arr[i * 3 + 2] = z;
  }
}

function generateSpiralTargets() {
  const arr = shapeTargets.spiral;
  const turns = 7;
  const height = 7;
  const radius = 1.2;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const t = (i / PARTICLE_COUNT) * Math.PI * 2 * turns;
    const rnd = (Math.random() - 0.5) * 0.8;
    const x = Math.cos(t) * (radius + rnd);
    const z = Math.sin(t) * (radius + rnd);
    const y = ((i / PARTICLE_COUNT) - 0.5) * height * 2.1 + (Math.random() - 0.5) * 0.9;
    arr[i * 3 + 0] = x * 2.2;
    arr[i * 3 + 1] = y;
    arr[i * 3 + 2] = z * 2.2;
  }
}

generateSphereTargets();
generateCubeTargets();
generateTorusTargets();
generateSpiralTargets();

const currentTarget = {
  array: shapeTargets.sphere,
  shape: "sphere"
};

for (let i = 0; i < PARTICLE_COUNT; i++) {
  positions[i * 3 + 0] = shapeTargets.sphere[i * 3 + 0] + (Math.random() - 0.5) * 6.0;
  positions[i * 3 + 1] = shapeTargets.sphere[i * 3 + 1] + (Math.random() - 0.5) * 6.0;
  positions[i * 3 + 2] = shapeTargets.sphere[i * 3 + 2] + (Math.random() - 0.5) * 6.0;
}
pointGeometry.attributes.position.needsUpdate = true;

let transitionPhase = 0;
let lastShapeChangeTime = performance.now();

function setShape(shape) {
  if (!shapeTargets[shape]) return;
  currentTarget.array = shapeTargets[shape];
  currentTarget.shape = shape;

  shapeButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.shape === shape);
  });

  transitionPhase = 1;
  lastShapeChangeTime = performance.now();

  pointMaterial.size = 0.04;
  pointMaterial.opacity = 0.35;
}

shapeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const shape = btn.dataset.shape;
    setShape(shape);
  });
});

function onWindowResize() {
  const w = container.clientWidth;
  const h = container.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}
window.addEventListener("resize", onWindowResize);

let lastTime = performance.now();

function animate() {
  const now = performance.now();
  const delta = (now - lastTime) / 1000;
  lastTime = now;

  targetRotY += 0.05 * delta;
  currentRotX += (targetRotX - currentRotX) * 0.08;
  currentRotY += (targetRotY - currentRotY) * 0.08;

  const radius = currentZoom;
  camera.position.x = radius * Math.sin(currentRotY) * Math.cos(currentRotX);
  camera.position.y = radius * Math.sin(currentRotX);
  camera.position.z = radius * Math.cos(currentRotY) * Math.cos(currentRotX);
  camera.lookAt(0, 0, 0);

  currentZoom += (targetZoom - currentZoom) * 0.08;

  const timeSinceChange = (now - lastShapeChangeTime) / 1000;
  if (timeSinceChange > 1.4) {
    transitionPhase = 0;
  }

  const baseLerpSpeed = 3.2;
  const boost = transitionPhase > 0 ? 1.8 : 0;
  const lerpSpeed = baseLerpSpeed + boost;
  const t = 1 - Math.exp(-lerpSpeed * delta);

  const targetArray = currentTarget.array;

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;
    let tx = targetArray[i3 + 0];
    let ty = targetArray[i3 + 1];
    let tz = targetArray[i3 + 2];

    if (transitionPhase > 0) {
      const noiseAmp = 0.4;
      const noise = noiseAmp * Math.sin(now * 0.006 + i * 0.37);
      tx += (Math.random() - 0.5) * noise;
      ty += (Math.random() - 0.5) * noise;
      tz += (Math.random() - 0.5) * noise;
    }

    positions[i3 + 0] += (tx - positions[i3 + 0]) * t;
    positions[i3 + 1] += (ty - positions[i3 + 1]) * t;
    positions[i3 + 2] += (tz - positions[i3 + 2]) * t;
  }
  pointGeometry.attributes.position.needsUpdate = true;

  const puls = 0.16 * Math.sin(now * 0.0016) + 0.9;
  pointMaterial.opacity += (puls - pointMaterial.opacity) * 0.06;
  const targetSize = transitionPhase > 0 ? 0.032 : 0.03;
  pointMaterial.size += (targetSize - pointMaterial.size) * 0.1;

  points.rotation.y += 0.18 * delta;
  points.rotation.x += 0.05 * delta;

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();
onWindowResize();
