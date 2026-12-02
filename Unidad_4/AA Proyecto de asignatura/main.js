import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// ==========================================
// 1. ESCENA, CÁMARA Y RENDERIZADOR
// ==========================================
const canvas = document.getElementById('canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090d16);
scene.fog = new THREE.FogExp2(0x090d16, 0.018);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 2.5, 7.8);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI / 2 - 0.05;
controls.target.set(0, 1.5, 2.2);

// ==========================================
// 2. ILUMINACIÓN MIXTA (GENERAL, SOL Y FOCALES)
// ==========================================
const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffffff, 1.4);
sunLight.position.set(10, 18, 12);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
const d = 18;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

function addSpotLight(x, y, z, tx, tz, color) {
  const spot = new THREE.SpotLight(color, 26, 24, Math.PI / 4.2, 0.45, 1.2);
  spot.position.set(x, y, z);
  spot.target.position.set(tx, 1, tz);
  spot.castShadow = true;
  scene.add(spot, spot.target);
}
addSpotLight(0, 6.5, 4.5, 0, 2.2, 0xffffff);       // Tótem institucional
addSpotLight(-7.5, 6.5, -2.5, -7.5, -5.3, 0x38bdf8); // Estación 1: Software
addSpotLight(-0.8, 6.5, -5.0, -0.8, -8.2, 0x34d399); // Estación 2: IoT y Robótica
addSpotLight(7.5, 6.5, -2.5, 7.5, -5.3, 0xa855f7);   // Estación 3: Ciberseguridad

// ==========================================
// 3. TEXTURAS PROCEDURALES Y ARQUITECTURA
// ==========================================
function createFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 508);
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 4, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWallTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#162032';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#243249';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 504, 248);
  ctx.strokeRect(4, 260, 504, 248);
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.02)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDeskTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSolarTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0f296e';
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 3;
  const cols = 6;
  const rows = 4;
  const cw = 512 / cols;
  const ch = 384 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      ctx.strokeRect(col * cw + 3, r * ch + 3, cw - 6, ch - 6);
      ctx.fillStyle = 'rgba(59, 130, 246, 0.18)';
      ctx.fillRect(col * cw + 6, r * ch + 6, cw - 12, ch - 12);
    }
  }
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 12;
  ctx.strokeRect(0, 0, 512, 384);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createServerRackTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 256, 512);

  // Marco metálico del rack
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 502);

  // 8 unidades de servidor (blades) con rejillas y LEDs
  for (let i = 0; i < 8; i++) {
    const y = 24 + i * 58;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(20, y, 216, 46);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, y, 216, 46);

    // Rejillas de ventilación
    ctx.fillStyle = '#0f172a';
    for (let v = 0; v < 10; v++) {
      ctx.fillRect(30 + v * 12, y + 10, 7, 26);
    }

    // LEDs de actividad
    ctx.fillStyle = i % 2 === 0 ? '#a855f7' : '#38bdf8';
    ctx.fillRect(175, y + 14, 14, 7);
    ctx.fillStyle = '#34d399';
    ctx.fillRect(198, y + 14, 14, 7);
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(175, y + 27, 37, 6);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createScreenTexture(title, subtitle, accentColor) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 300);

  ctx.fillStyle = accentColor;
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 120);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '20px sans-serif';
  ctx.fillText(subtitle, 256, 175);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '16px sans-serif';
  ctx.fillText('[ Haz clic para inspeccionar ]', 256, 250);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStationBanner(text, accentColor, x, y, z) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fillRect(0, 0, 768, 160);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 756, 148);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 384, 80);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 0.75),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
  );
  banner.position.set(x, y, z);
  scene.add(banner);
}

function createPedestal(x, z, accentColor) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.95, 0.25, 32),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 })
  );
  base.position.y = 0.125;
  base.receiveShadow = true;
  base.castShadow = true;

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.025, 12, 48),
    new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.7 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.25;

  group.add(base, ring);
  scene.add(group);
}

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(34, 34),
  new THREE.MeshStandardMaterial({ map: createFloorTexture(), roughness: 0.7, metalness: 0.15 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const wallMat = new THREE.MeshStandardMaterial({ map: createWallTexture(), roughness: 0.65, metalness: 0.25 });
const backWall = new THREE.Mesh(new THREE.BoxGeometry(32, 5.5, 0.4), wallMat);
backWall.position.set(0, 2.75, -10.8);
backWall.receiveShadow = true;
scene.add(backWall);

createStationBanner('1. LAB. SOFTWARE Y APPS', '#38bdf8', -8.5, 3.6, -5.5);
createStationBanner('2. TALLER IOT Y ROBÓTICA', '#34d399', 0, 3.6, -8.5);
createStationBanner('3. CENTRO DE DATOS Y CIBERSEGURIDAD', '#a855f7', 8.5, 3.6, -5.5);

// ==========================================
// 4. REGISTRO DE INTERACTIVIDAD Y TÓTEM 3D
// ==========================================
const interactiveObjects = [];
function registerInteractive(object3D, tag, title, desc) {
  object3D.userData = { tag, title, desc };
  interactiveObjects.push(object3D);
}

async function buildInstitutionalTotem() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1400;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1024, 1400);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, 976, 1352);

  const loadImg = (src) =>
    new Promise((res) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = src;
    });

  const [logoInst, logoCarr] = await Promise.all([
    loadImg('./logos/institucion.png'),
    loadImg('./logos/carrera.png'),
  ]);

  if (logoInst) ctx.drawImage(logoInst, 75, 65, 235, 235);
  if (logoCarr) ctx.drawImage(logoCarr, 714, 65, 235, 235);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ENTORNO VIRTUAL INTERACTIVO 3D', 512, 385);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText('Ángel David Pinto Itza', 512, 490);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '30px sans-serif';
  const lines = [
    'Carrera: Ingeniería en Sistemas Computacionales',
    'Semestre y Grupo: 3er Semestre · Grupo A',
    'Asignatura: Graficación / Entornos Virtuales',
    'Docente: Paloma Gongora Sabido', 
  ];
  lines.forEach((txt, idx) => ctx.fillText(txt, 512, 590 + idx * 75));

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 2.9, 0.25),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.25 })
  );
  body.position.set(0, 1.55, 2.2);
  body.castShadow = true;

  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(1.95, 2.75),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25 })
  );
  plate.position.set(0, 1.55, 2.33);

  scene.add(body, plate);
  registerInteractive(
    plate,
    'Ficha Técnica',
    'Identidad Institucional',
    'Proyecto EVI 3D desarrollado por Ángel David Pinto Itza (3er Semestre, Grupo A - Ing. en Sistemas Computacionales).'
  );
}
buildInstitutionalTotem();

const holoRing = new THREE.Mesh(
  new THREE.TorusGeometry(0.65, 0.04, 16, 48),
  new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.8 })
);
holoRing.rotation.x = Math.PI / 2;
holoRing.position.set(0, 3.4, 2.2);
scene.add(holoRing);

// Materiales compartidos de hardware
const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.2 });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.15 });
const deskSurfaceMat = new THREE.MeshStandardMaterial({ map: createDeskTexture(), metalness: 0.35, roughness: 0.45 });

// ==========================================
// 5. ESTRUCTURAS DETALLADAS DE LAS 3 ESTACIONES
// ==========================================

// --- ESTACIÓN 1: LAB. DE SOFTWARE DETALLADA (-8.5, 0, -5.5) ---
const st1 = new THREE.Group();
st1.position.set(-8.5, 0, -5.5);

const desk1 = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 1.6), deskSurfaceMat);
desk1.position.y = 0.9;
desk1.castShadow = true;
desk1.receiveShadow = true;
st1.add(desk1);

// Tira LED frontal azul del escritorio
const desk1Trim = new THREE.Mesh(
  new THREE.BoxGeometry(4.82, 0.035, 0.04),
  new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9 })
);
desk1Trim.position.set(0, 0.9, 0.81);
st1.add(desk1Trim);

// 4 patas metálicas y travesaño
[
  [-2.25, -0.65],
  [2.25, -0.65],
  [-2.25, 0.65],
  [2.25, 0.65],
].forEach(([lx, lz]) => {
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.12), darkMetalMat);
  leg.position.set(lx, 0.45, lz);
  leg.castShadow = true;
  st1.add(leg);
});

const screensData = [
  { x: -1.15, title: 'Sistemas Web', sub: 'HTML5 · CSS3 · JS · Three.js', desc: 'Desarrollo Frontend y Backend con APIs REST, bases de datos relacionales y despliegue en la nube.' },
  { x: 0.25,  title: 'Apps Móviles', sub: 'Android · Kotlin / Flutter', desc: 'Aplicaciones móviles nativas e híbridas conectadas a servicios en tiempo real.' },
  { x: 1.65,  title: 'Videojuegos 3D', sub: 'Motores Gráficos · WebGL', desc: 'Programación de físicas, shaders, iluminación y experiencias interactivas multiplataforma.' },
];

screensData.forEach((item) => {
  // Base y cuello del monitor
  const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.28), darkMetalMat);
  standBase.position.set(item.x, 0.985, -0.15);
  const standNeck = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.06), chromeMat);
  standNeck.position.set(item.x, 1.15, -0.2);

  // Pantalla
  const monitor = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.78, 0.07),
    new THREE.MeshStandardMaterial({ map: createScreenTexture(item.title, item.sub, '#38bdf8'), roughness: 0.2 })
  );
  monitor.position.set(item.x, 1.56, -0.14);
  monitor.castShadow = true;

  // Tapete, teclado y mouse frente a cada pantalla
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.01, 0.34), darkMetalMat);
  pad.position.set(item.x, 0.975, 0.35);

  const keyboard = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.025, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 })
  );
  keyboard.position.set(item.x - 0.06, 0.99, 0.35);

  const mouse = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.028, 0.13),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4 })
  );
  mouse.position.set(item.x + 0.26, 0.99, 0.36);

  st1.add(standBase, standNeck, monitor, pad, keyboard, mouse);
  registerInteractive(monitor, 'Estación 1 · Software', item.title, item.desc);
});

// Gabinete PC Workstation con ventiladores RGB en el extremo izquierdo del escritorio
const pcCase = new THREE.Mesh(
  new THREE.BoxGeometry(0.34, 0.62, 0.58),
  new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.75, roughness: 0.25 })
);
pcCase.position.set(-2.08, 1.28, -0.05);
pcCase.castShadow = true;
st1.add(pcCase);

const pcFans = [];
[1.12, 1.28, 1.44].forEach((fy) => {
  const fanRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.062, 0.012, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.2 })
  );
  fanRing.position.set(-2.08, fy, 0.25);

  const fanBlade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.018, 0.01), chromeMat);
  fanBlade.position.set(-2.08, fy, 0.255);
  st1.add(fanRing, fanBlade);
  pcFans.push(fanBlade);
});
scene.add(st1);

// --- ESTACIÓN 2: TALLER DE IOT Y ROBÓTICA DETALLADA (0, 0, -8.5) ---
const st2 = new THREE.Group();
st2.position.set(0, 0, -8.5);

const workTable = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 1.8), deskSurfaceMat);
workTable.position.y = 0.9;
workTable.castShadow = true;
workTable.receiveShadow = true;
st2.add(workTable);

const tableTrim = new THREE.Mesh(
  new THREE.BoxGeometry(4.22, 0.035, 0.04),
  new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 0.9 })
);
tableTrim.position.set(0, 0.9, 0.91);
st2.add(tableTrim);

[
  [-1.95, -0.75],
  [1.95, -0.75],
  [-1.95, 0.75],
  [1.95, 0.75],
].forEach(([lx, lz]) => {
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 0.14), darkMetalMat);
  leg.position.set(lx, 0.45, lz);
  leg.castShadow = true;
  st2.add(leg);
});

const armGreenMat = new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.45, roughness: 0.25 });
const armAccentMat = new THREE.MeshStandardMaterial({ color: 0x34d399, metalness: 0.5, roughness: 0.2 });

const robotPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.16, 28), darkMetalMat);
robotPedestal.position.set(-1.0, 1.05, 0);
robotPedestal.castShadow = true;
st2.add(robotPedestal);

const robotYaw = new THREE.Group();
robotYaw.position.set(-1.0, 1.13, 0);

const turretDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.12, 24), armAccentMat);
turretDisc.position.y = 0.06;
robotYaw.add(turretDisc);

const shoulderServo = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.34, 20), chromeMat);
shoulderServo.rotation.x = Math.PI / 2;
shoulderServo.position.y = 0.18;
robotYaw.add(shoulderServo);

const shoulderJoint = new THREE.Group();
shoulderJoint.position.set(0, 0.18, 0);

[-0.12, 0.12].forEach((sz) => {
  const strut = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.05), armGreenMat);
  strut.position.set(0, 0.36, sz);
  strut.castShadow = true;
  shoulderJoint.add(strut);
});

const elbowServo = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 20), chromeMat);
elbowServo.rotation.x = Math.PI / 2;
elbowServo.position.y = 0.72;
shoulderJoint.add(elbowServo);

const elbowJoint = new THREE.Group();
elbowJoint.position.set(0, 0.72, 0);

const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.11, 0.11), armAccentMat);
forearm.position.set(0.33, 0, 0);
forearm.castShadow = true;
elbowJoint.add(forearm);

const wristCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 16), darkMetalMat);
wristCollar.rotation.z = Math.PI / 2;
wristCollar.position.set(0.68, 0, 0);
elbowJoint.add(wristCollar);

const clawL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.03), chromeMat);
clawL.position.set(0.82, 0, 0.06);
clawL.rotation.y = -0.18;

const clawR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.03), chromeMat);
clawR.position.set(0.82, 0, -0.06);
clawR.rotation.y = 0.18;

elbowJoint.add(clawL, clawR);
shoulderJoint.add(elbowJoint);
robotYaw.add(shoulderJoint);
st2.add(robotYaw);

registerInteractive(
  robotYaw,
  'Estación 2 · Robótica e IoT',
  'Brazo Robótico Articulado (3 GDL)',
  'Manipulador industrial con servomotores digitales, cinemática multi-eje y pinza de precisión controlada por microcontrolador.'
);

const iotBox = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 0.45), darkMetalMat);
iotBox.position.set(0.55, 1.05, 0.35);
iotBox.castShadow = true;

const iotLed1 = new THREE.Mesh(
  new THREE.SphereGeometry(0.025, 12, 12),
  new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.5 })
);
iotLed1.position.set(0.38, 1.14, 0.48);

const iotLed2 = new THREE.Mesh(
  new THREE.SphereGeometry(0.025, 12, 12),
  new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.5 })
);
iotLed2.position.set(0.46, 1.14, 0.48);

const iotAntenna = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.36, 12), chromeMat);
iotAntenna.position.set(0.78, 1.28, 0.22);
st2.add(iotBox, iotLed1, iotLed2, iotAntenna);

const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.08, 20), darkMetalMat);
mastBase.position.set(1.25, 1.01, -0.15);

const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.4, 16), chromeMat);
mast.position.set(1.25, 1.67, -0.15);
mast.castShadow = true;

const solarPanel = new THREE.Mesh(
  new THREE.BoxGeometry(0.85, 0.04, 0.58),
  new THREE.MeshStandardMaterial({ map: createSolarTexture(), metalness: 0.65, roughness: 0.2 })
);
solarPanel.position.set(1.25, 2.22, -0.05);
solarPanel.rotation.x = 0.42;
solarPanel.castShadow = true;

const anemometerGroup = new THREE.Group();
anemometerGroup.position.set(1.25, 2.42, -0.15);
for (let i = 0; i < 3; i++) {
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 8), chromeMat);
  arm.rotation.z = Math.PI / 2;
  const cup = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 12), armAccentMat);
  cup.position.x = 0.11;
  const blade = new THREE.Group();
  blade.add(arm, cup);
  blade.rotation.y = (i * Math.PI * 2) / 3;
  anemometerGroup.add(blade);
}
st2.add(mastBase, mast, solarPanel, anemometerGroup);

registerInteractive(
  solarPanel,
  'Estación 2 · IoT Agroclimático',
  'Estación Agroclimática Autónoma',
  'Sistema autosustentable con panel fotovoltaico, sensor de velocidad de viento y transmisión de datos por protocolo MQTT.'
);
scene.add(st2);

// --- ESTACIÓN 3: CENTRO DE DATOS Y CIBERSEGURIDAD DETALLADA (8.5, 0, -5.5) ---
const st3 = new THREE.Group();
st3.position.set(8.5, 0, -5.5);

const rackFrontMat = new THREE.MeshStandardMaterial({
  map: createServerRackTexture(),
  metalness: 0.6,
  roughness: 0.3,
});
const rackSideMat = new THREE.MeshStandardMaterial({
  color: 0x0f172a,
  metalness: 0.8,
  roughness: 0.25,
});

// Racks con cara frontal texturizada (bahías + LEDs) y módulo superior de enfriamiento
[-1.35, 1.35].forEach((rx, idx) => {
  const materials = [
    rackSideMat, // derecha
    rackSideMat, // izquierda
    rackSideMat, // arriba
    rackSideMat, // abajo
    rackFrontMat, // frente con servidores y LEDs
    rackSideMat, // atrás
  ];
  const rack = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.45, 0.92), materials);
  rack.position.set(rx, 1.225, 0);
  rack.castShadow = true;
  rack.receiveShadow = true;

  // Unidad superior de enfriamiento
  const cooler = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.78), chromeMat);
  cooler.position.set(rx, 2.53, 0);

  st3.add(rack, cooler);
  registerInteractive(
    rack,
    'Estación 3 · Infraestructura',
    `Servidor Cloud Nodo 0${idx + 1}`,
    'Clúster de alta disponibilidad con servidores blade, redundancia de energía, virtualización y respaldo cifrado.'
  );
});

// Puente superior de fibra óptica conectando ambos racks
const cableBridge = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.1, 0.38), darkMetalMat);
cableBridge.position.set(0, 2.66, 0);
cableBridge.castShadow = true;

const fiberLine = new THREE.Mesh(
  new THREE.BoxGeometry(3.7, 0.03, 0.04),
  new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x9333ea, emissiveIntensity: 1.2 })
);
fiberLine.position.set(0, 2.66, 0.2);
st3.add(cableBridge, fiberLine);

// Núcleo central de cifrado con doble anillo giroscópico
const firewallShield = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.3, 0.09, 100, 16),
  new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0x7e22ce, emissiveIntensity: 0.8, metalness: 0.6, roughness: 0.2 })
);
firewallShield.position.set(0, 1.45, 0.2);

const gyroRing1 = new THREE.Mesh(
  new THREE.TorusGeometry(0.55, 0.018, 12, 48),
  new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9 })
);
gyroRing1.position.set(0, 1.45, 0.2);

const gyroRing2 = new THREE.Mesh(
  new THREE.TorusGeometry(0.66, 0.015, 12, 48),
  new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x9333ea, emissiveIntensity: 0.9 })
);
gyroRing2.position.set(0, 1.45, 0.2);

st3.add(firewallShield, gyroRing1, gyroRing2);

registerInteractive(
  firewallShield,
  'Estación 3 · Ciberseguridad',
  'Firewall Perimetral y Cifrado TLS',
  'Inspección profunda de paquetes (DPI), detección de intrusos y protección multicapa contra ataques DDoS.'
);

// Paquetes de datos cifrados orbitando entre los servidores
const dataPackets = [];
[0x38bdf8, 0xc084fc, 0x34d399].forEach((col) => {
  const pkt = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 16, 16),
    new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.3 })
  );
  st3.add(pkt);
  dataPackets.push(pkt);
});
scene.add(st3);

// ==========================================
// 6. BASES SEPARADAS Y MODELOS 3D (.GLB)
// ==========================================
const THREE_MODELS_URL = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/';

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/libs/draco/gltf/');

const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

const mixers = [];

function cargarModeloEnBase(rutaRelativa, x, z, escala, rotY, colorBase, info) {
  createPedestal(x, z, colorBase);

  gltfLoader.load(
    THREE_MODELS_URL + rutaRelativa,
    (gltf) => {
      const modelo = gltf.scene;
      modelo.scale.set(escala, escala, escala);
      modelo.rotation.y = rotY;
      modelo.position.set(x, 0, z);

      modelo.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(modelo);
      modelo.position.y = 0.25 - box.min.y;

      modelo.traverse((c) => {
        if (c.isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
        }
      });

      scene.add(modelo);

      if (info) {
        registerInteractive(modelo, info.tag, info.title, info.desc);
      }

      if (gltf.animations && gltf.animations.length > 0) {
        const mixer = new THREE.AnimationMixer(modelo);
        mixer.clipAction(gltf.animations[0]).play();
        mixers.push(mixer);
      }
    },
    undefined,
    (err) => console.error('Error cargando modelo:', rutaRelativa, err)
  );
}

// FIGURA 1 (Estación 1: Software y Videojuegos)
cargarModeloEnBase(
  'LittlestTokyo.glb',
  -4.6,
  -5.0,
  0.0036,
  -0.35,
  0x38bdf8,
  {
    tag: 'Estación 1 · Videojuegos y Gráficos 3D',
    title: 'Escenario Interactivo 3D',
    desc: 'Maqueta poligonal animada por fotogramas clave (keyframes) e iluminación en tiempo real.',
  }
);

// FIGURA 2 (Estación 2: Taller IoT y Robótica)
cargarModeloEnBase(
  'RobotExpressive/RobotExpressive.glb',
  -3.3,
  -7.8,
  0.46,
  0.35,
  0x34d399,
  {
    tag: 'Estación 2 · Robótica',
    title: 'Robot Articulado Autónomo',
    desc: 'Modelo 3D articulado con cinemática inversa, sensores de proximidad y control embebido.',
  }
);

// FIGURA 3 (Estación 3: Centro de Datos y Ciberseguridad)
cargarModeloEnBase(
  'Xbot.glb',
  5.4,
  -5.0,
  1.1,
  0.35,
  0xa855f7,
  {
    tag: 'Estación 3 · Seguridad Física y Lógica',
    title: 'Centinela de Ciberseguridad IA',
    desc: 'Monitoreo autónomo de infraestructura crítica, análisis de amenazas y control de acceso.',
  }
);

// ==========================================
// 7. NAVEGACIÓN DUAL (LIBRE WASD + RECORRIDO GUIADO)
// ==========================================
const TOUR_STOPS = [
  { pos: new THREE.Vector3(0, 2.3, 6.2), target: new THREE.Vector3(0, 1.6, 2.2) },
  { pos: new THREE.Vector3(-7.2, 2.4, -0.2), target: new THREE.Vector3(-7.2, 1.3, -5.3) },
  { pos: new THREE.Vector3(-0.8, 2.4, -3.2), target: new THREE.Vector3(-0.8, 1.3, -8.2) },
  { pos: new THREE.Vector3(7.4, 2.4, -0.2), target: new THREE.Vector3(7.4, 1.3, -5.3) },
];

let guidedActive = false;
let autoTourTimer = null;
let currentStop = 0;
const keys = {};

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
    guidedActive = false;
    stopAutoTour();
  }
});
window.addEventListener('keyup', (e) => (keys[e.code] = false));

function goToStop(index) {
  currentStop = index;
  guidedActive = true;
  document.querySelectorAll('.stations-nav .btn').forEach((b, i) => {
    b.classList.toggle('active', i === index);
  });
}

function stopAutoTour() {
  if (autoTourTimer) {
    clearInterval(autoTourTimer);
    autoTourTimer = null;
    document.getElementById('btn-auto-tour').textContent = '▶ Recorrido Guiado';
  }
}

document.querySelectorAll('.stations-nav .btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    stopAutoTour();
    goToStop(Number(btn.dataset.stop));
  });
});

document.getElementById('btn-auto-tour').addEventListener('click', (e) => {
  if (autoTourTimer) {
    stopAutoTour();
    guidedActive = false;
  } else {
    goToStop(0);
    e.target.textContent = '⏸ Detener Recorrido';
    autoTourTimer = setInterval(() => {
      goToStop((currentStop + 1) % TOUR_STOPS.length);
    }, 5000);
  }
});

// ==========================================
// 8. INTERACCIÓN AL APUNTAR Y HACER CLIC
// ==========================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const infoCard = document.getElementById('info-card');

document.getElementById('close-card').addEventListener('click', () => {
  infoCard.classList.add('hidden');
});

renderer.domElement.addEventListener('pointermove', (event) => {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveObjects, true);
  renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
});

renderer.domElement.addEventListener('click', (event) => {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveObjects, true);

  if (hits.length > 0) {
    let target = hits[0].object;
    while (target && !target.userData.title) {
      target = target.parent;
    }
    if (target) {
      document.getElementById('card-tag').textContent = target.userData.tag;
      document.getElementById('card-title').textContent = target.userData.title;
      document.getElementById('card-desc').textContent = target.userData.desc;
      infoCard.classList.remove('hidden');
    }
  }
});

// ==========================================
// 9. BUCLE DE ANIMACIÓN MATEMÁTICA
// ==========================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  const t = clock.getElapsedTime();

  mixers.forEach((m) => m.update(delta));

  // Tótem
  holoRing.position.y = 3.45 + Math.sin(t * 2.5) * 0.12;
  holoRing.rotation.z = t * 0.8;

  // Estación 1: Ventiladores del gabinete PC
  pcFans.forEach((fan, idx) => {
    fan.rotation.z = t * (8 + idx);
  });

  // Estación 2: Brazo robótico, pinza y anemómetro
  robotYaw.rotation.y = Math.sin(t * 1.1) * 0.85;
  shoulderJoint.rotation.z = Math.sin(t * 1.6) * 0.22 - 0.1;
  elbowJoint.rotation.z = Math.cos(t * 1.6) * 0.35 - 0.25;
  const gripOffset = 0.055 + Math.sin(t * 3.2) * 0.025;
  clawL.position.z = gripOffset;
  clawR.position.z = -gripOffset;
  anemometerGroup.rotation.y = t * 3.5;

  // Estación 3: Núcleo de cifrado, giroscopios y paquetes de datos
  firewallShield.rotation.x = t * 1.1;
  firewallShield.rotation.y = t * 1.4;
  firewallShield.position.y = 1.45 + Math.sin(t * 3) * 0.08;

  gyroRing1.rotation.x = t * 1.2;
  gyroRing1.rotation.y = t * 0.7;
  gyroRing2.rotation.y = -t * 1.1;
  gyroRing2.rotation.z = t * 0.8;

  dataPackets.forEach((pkt, i) => {
    const angle = t * 2.1 + (i * Math.PI * 2) / dataPackets.length;
    pkt.position.set(
      Math.cos(angle) * 1.85,
      1.45 + Math.sin(angle * 2) * 0.28,
      Math.sin(angle) * 0.85
    );
  });

  // Navegación
  if (guidedActive) {
    const stop = TOUR_STOPS[currentStop];
    camera.position.lerp(stop.pos, 2.5 * delta);
    controls.target.lerp(stop.target, 2.5 * delta);
  } else {
    const speed = 6 * delta;
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();

    if (keys['KeyW'] || keys['ArrowUp']) {
      camera.position.addScaledVector(forward, speed);
      controls.target.addScaledVector(forward, speed);
    }
    if (keys['KeyS'] || keys['ArrowDown']) {
      camera.position.addScaledVector(forward, -speed);
      controls.target.addScaledVector(forward, -speed);
    }
    if (keys['KeyD'] || keys['ArrowRight']) {
      camera.position.addScaledVector(right, speed);
      controls.target.addScaledVector(right, speed);
    }
    if (keys['KeyA'] || keys['ArrowLeft']) {
      camera.position.addScaledVector(right, -speed);
      controls.target.addScaledVector(right, -speed);
    }
  }

  controls.update();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
