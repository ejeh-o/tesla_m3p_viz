import "./styles.css";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const canvas = document.querySelector("#scene");
const stage = document.querySelector(".stage");

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(stage.clientWidth, stage.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xdde4e8, 8, 24);

const camera = new THREE.PerspectiveCamera(
  42,
  stage.clientWidth / stage.clientHeight,
  0.1,
  100,
);
camera.position.set(6.4, 2.55, 6.8);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.9, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.minDistance = 3.4;
controls.maxDistance = 9.2;
controls.maxPolarAngle = Math.PI * 0.49;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.32;

const env = new THREE.PMREMGenerator(renderer);
const environment = env.fromScene(new RoomEnvironment(renderer), 0.04).texture;
scene.environment = environment;

const paint = new THREE.MeshPhysicalMaterial({
  color: 0x8f9395,
  metalness: 0.82,
  roughness: 0.28,
  clearcoat: 1,
  clearcoatRoughness: 0.16,
});
const darkPaint = new THREE.MeshPhysicalMaterial({
  color: 0x17191b,
  metalness: 0.45,
  roughness: 0.42,
  clearcoat: 0.65,
});
const glass = new THREE.MeshPhysicalMaterial({
  color: 0x24292d,
  metalness: 0,
  roughness: 0.12,
  transmission: 0.36,
  transparent: true,
  opacity: 0.5,
  clearcoat: 1,
});
const roofGlass = new THREE.MeshPhysicalMaterial({
  color: 0x101418,
  metalness: 0.05,
  roughness: 0.08,
  transparent: true,
  opacity: 0.72,
  clearcoat: 1,
});
const whiteSeat = new THREE.MeshPhysicalMaterial({
  color: 0xf5f4ee,
  roughness: 0.52,
  sheen: 0.35,
});
const tireMat = new THREE.MeshStandardMaterial({ color: 0x080809, roughness: 0.72 });
const wheelMat = new THREE.MeshStandardMaterial({ color: 0x161719, metalness: 0.6, roughness: 0.34 });
const redMat = new THREE.MeshStandardMaterial({ color: 0xc52119, metalness: 0.2, roughness: 0.36 });
const lightMat = new THREE.MeshStandardMaterial({
  color: 0xf8fbff,
  emissive: 0xf2f6ff,
  emissiveIntensity: 1.2,
});
const amberMat = new THREE.MeshStandardMaterial({
  color: 0xff6a20,
  emissive: 0xff3d16,
  emissiveIntensity: 0.9,
});

function roundedBox(size, radius, material, position, scale = [1, 1, 1]) {
  const geometry = new RoundedBoxGeometry(size[0], size[1], size[2], 7, radius);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function addPanelLine(group, x, z, height = 0.78) {
  const line = roundedBox([0.025, height, 0.018], 0.006, darkPaint, [x, 0.98, z]);
  group.add(line);
}

function makeSeat(x, z, rotation = 0) {
  const seat = new THREE.Group();
  const cushion = roundedBox([0.45, 0.12, 0.46], 0.06, whiteSeat, [x, 0.98, z]);
  const back = roundedBox([0.45, 0.7, 0.12], 0.08, whiteSeat, [x - 0.08, 1.34, z - 0.11]);
  const headrest = roundedBox([0.28, 0.24, 0.1], 0.07, whiteSeat, [x - 0.19, 1.78, z - 0.12]);
  back.rotation.z = -0.18;
  headrest.rotation.z = -0.18;
  seat.add(cushion, back, headrest);
  seat.rotation.y = rotation;
  return seat;
}

function makeWheel(x, z) {
  const wheel = new THREE.Group();
  wheel.position.set(x, 0.52, z);

  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.11, 18, 72), tireMat);
  tire.castShadow = true;
  wheel.add(tire);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.075, 64), wheelMat);
  rim.rotation.x = Math.PI / 2;
  wheel.add(rim);

  for (let i = 0; i < 10; i += 1) {
    const spoke = roundedBox([0.08, 0.5, 0.055], 0.025, wheelMat, [0, 0, 0.04]);
    spoke.position.x = Math.cos((i / 10) * Math.PI * 2) * 0.11;
    spoke.position.y = Math.sin((i / 10) * Math.PI * 2) * 0.11;
    spoke.rotation.z = (i / 10) * Math.PI * 2 + 0.14;
    wheel.add(spoke);
  }

  const center = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 36), darkPaint);
  center.rotation.x = Math.PI / 2;
  wheel.add(center);

  const caliper = roundedBox([0.1, 0.26, 0.08], 0.025, redMat, [0.23, -0.03, z > 0 ? -0.035 : 0.035]);
  caliper.rotation.z = -0.28;
  wheel.add(caliper);

  for (let i = 0; i < 36; i += 1) {
    const tread = roundedBox([0.018, 0.12, 0.035], 0.004, darkPaint, [0, 0, 0]);
    tread.position.x = Math.cos((i / 36) * Math.PI * 2) * 0.43;
    tread.position.y = Math.sin((i / 36) * Math.PI * 2) * 0.43;
    tread.rotation.z = (i / 36) * Math.PI * 2;
    wheel.add(tread);
  }

  return wheel;
}

function makeCar() {
  const car = new THREE.Group();

  const shellShape = new THREE.Shape();
  shellShape.moveTo(-2.72, 0.45);
  shellShape.bezierCurveTo(-2.86, 0.72, -2.64, 1.0, -2.12, 1.12);
  shellShape.bezierCurveTo(-1.22, 1.26, -0.42, 1.26, 0.5, 1.2);
  shellShape.bezierCurveTo(1.34, 1.17, 2.28, 1.1, 2.74, 0.96);
  shellShape.bezierCurveTo(2.94, 0.72, 2.78, 0.5, 2.42, 0.42);
  shellShape.lineTo(-2.72, 0.45);

  const shellGeometry = new THREE.ExtrudeGeometry(shellShape, {
    depth: 1.64,
    bevelEnabled: true,
    bevelSegments: 8,
    bevelSize: 0.055,
    bevelThickness: 0.09,
    curveSegments: 28,
  });
  shellGeometry.translate(0, 0, -0.82);
  const shell = new THREE.Mesh(shellGeometry, paint);
  shell.castShadow = true;
  shell.receiveShadow = true;
  car.add(shell);

  const rocker = roundedBox([4.95, 0.2, 1.72], 0.08, darkPaint, [-0.05, 0.5, 0]);
  car.add(rocker);

  const hoodHighlight = roundedBox([1.58, 0.035, 1.1], 0.03, paint, [1.47, 1.23, 0]);
  hoodHighlight.rotation.z = -0.1;
  car.add(hoodHighlight);

  const rearDeck = roundedBox([0.92, 0.05, 1.18], 0.03, paint, [-2.04, 1.24, 0]);
  rearDeck.rotation.z = 0.08;
  car.add(rearDeck);

  const blackSill = roundedBox([4.55, 0.12, 1.7], 0.045, darkPaint, [-0.08, 0.6, 0]);
  car.add(blackSill);

  const cabin = roundedBox([2.18, 0.5, 1.28], 0.16, glass, [-0.48, 1.55, 0]);
  cabin.scale.set(1, 0.92, 0.98);
  cabin.rotation.z = -0.04;
  car.add(cabin);

  const roof = roundedBox([1.92, 0.09, 1.16], 0.08, roofGlass, [-0.58, 1.84, 0]);
  roof.rotation.z = -0.04;
  car.add(roof);

  const windshield = roundedBox([0.66, 0.065, 1.14], 0.04, glass, [0.77, 1.53, 0]);
  windshield.rotation.z = -0.62;
  car.add(windshield);

  const backlight = roundedBox([0.64, 0.065, 1.1], 0.04, glass, [-1.65, 1.51, 0]);
  backlight.rotation.z = 0.52;
  car.add(backlight);

  for (const z of [-0.842, 0.842]) {
    const sideGlassShape = new THREE.Shape();
    sideGlassShape.moveTo(-1.56, 1.32);
    sideGlassShape.lineTo(-1.08, 1.78);
    sideGlassShape.bezierCurveTo(-0.42, 1.98, 0.2, 1.84, 0.82, 1.43);
    sideGlassShape.lineTo(0.62, 1.28);
    sideGlassShape.lineTo(-1.44, 1.2);
    sideGlassShape.lineTo(-1.56, 1.32);
    const sideGlass = new THREE.Mesh(new THREE.ShapeGeometry(sideGlassShape, 24), glass);
    sideGlass.position.z = z;
    sideGlass.castShadow = true;
    car.add(sideGlass);

    for (const x of [-0.86, -0.08, 0.64]) {
      const pillar = roundedBox([0.035, 0.56, 0.035], 0.01, darkPaint, [x, 1.48, z * 1.004]);
      pillar.rotation.z = x > 0.3 ? -0.38 : x < -0.5 ? 0.28 : -0.04;
      car.add(pillar);
    }
  }

  car.add(makeSeat(0.27, 0.34, 0.02), makeSeat(0.27, -0.34, 0.02));
  car.add(makeSeat(-0.72, 0.34, 0.02), makeSeat(-0.72, -0.34, 0.02));

  const dash = roundedBox([0.62, 0.14, 1.04], 0.05, darkPaint, [0.78, 1.2, 0]);
  const display = roundedBox([0.09, 0.46, 0.62], 0.025, new THREE.MeshStandardMaterial({ color: 0xf1f3f4, roughness: 0.25 }), [0.5, 1.34, 0]);
  display.rotation.y = Math.PI / 2;
  const steering = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 10, 36), darkPaint);
  steering.position.set(0.68, 1.29, 0.38);
  steering.rotation.y = Math.PI / 2;
  car.add(dash, display, steering);

  const spoiler = roundedBox([0.66, 0.055, 1.18], 0.025, darkPaint, [-2.34, 1.35, 0]);
  spoiler.rotation.z = 0.14;
  car.add(spoiler);

  const frontLip = roundedBox([0.38, 0.08, 1.48], 0.035, darkPaint, [2.78, 0.55, 0]);
  car.add(frontLip);

  const frontLightLeft = roundedBox([0.34, 0.035, 0.42], 0.018, lightMat, [2.36, 1.1, 0.48]);
  frontLightLeft.rotation.z = -0.13;
  const frontLightRight = frontLightLeft.clone();
  frontLightRight.position.z = -0.46;
  car.add(frontLightLeft, frontLightRight);

  const rearLightLeft = roundedBox([0.24, 0.075, 0.4], 0.022, amberMat, [-2.58, 1.05, 0.47]);
  rearLightLeft.rotation.z = 0.08;
  const rearLightRight = rearLightLeft.clone();
  rearLightRight.position.z = -0.47;
  car.add(rearLightLeft, rearLightRight);

  for (const z of [-0.86, 0.86]) {
    const mirror = roundedBox([0.22, 0.1, 0.17], 0.05, paint, [0.78, 1.35, z]);
    car.add(mirror);
    const cameraPod = roundedBox([0.11, 0.1, 0.2], 0.032, darkPaint, [1.05, 1.08, z * 0.99]);
    car.add(cameraPod);
    addPanelLine(car, 0.9, z * 0.93, 0.68);
    addPanelLine(car, -0.13, z * 0.93, 0.72);
    addPanelLine(car, -1.24, z * 0.93, 0.62);

    for (const x of [0.32, -0.76]) {
      const handle = roundedBox([0.36, 0.045, 0.035], 0.018, darkPaint, [x, 1.12, z * 0.93]);
      car.add(handle);
    }
  }

  car.add(
    makeWheel(1.62, 0.87),
    makeWheel(1.62, -0.87),
    makeWheel(-1.7, 0.87),
    makeWheel(-1.7, -0.87),
  );

  return car;
}

const platform = new THREE.Mesh(
  new THREE.CylinderGeometry(3.7, 3.9, 0.18, 128),
  new THREE.MeshStandardMaterial({
    color: 0xd5d9dc,
    metalness: 0.32,
    roughness: 0.44,
  }),
);
platform.position.y = 0.08;
platform.receiveShadow = true;
scene.add(platform);

const platformTrim = new THREE.Mesh(
  new THREE.TorusGeometry(3.72, 0.025, 10, 160),
  new THREE.MeshStandardMaterial({ color: 0x202528, metalness: 0.6, roughness: 0.28 }),
);
platformTrim.rotation.x = Math.PI / 2;
platformTrim.position.y = 0.19;
scene.add(platformTrim);

const car = makeCar();
car.position.y = 0.16;
car.rotation.y = 0.72;
car.scale.setScalar(0.86);
scene.add(car);

const keyLight = new THREE.DirectionalLight(0xffffff, 3.6);
keyLight.position.set(4, 7, 5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 18;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xd9efff, 1.7);
rimLight.position.set(-5, 3, -4);
scene.add(rimLight);

const fillLight = new THREE.HemisphereLight(0xffffff, 0x252525, 2.1);
scene.add(fillLight);

function resize() {
  const { clientWidth, clientHeight } = stage;
  camera.aspect = clientWidth / clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(clientWidth, clientHeight);
}

const observer = new ResizeObserver(resize);
observer.observe(stage);

function tick() {
  controls.update();
  platform.rotation.y += 0.0015;
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

tick();
