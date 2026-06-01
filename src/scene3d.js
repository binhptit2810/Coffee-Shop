import * as THREE from 'three';

let scene, camera, renderer;
let pillars = [];
let lanterns = [];
let particles, particleCount = 600;
let particlePositions, particleVelocities;
let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;
let scrollProgress = 0;

const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

export function init3DScene() {
  const canvas = document.getElementById('bg-canvas-3d');
  if (!canvas) return;

  // Scene Setup
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060607);
  
  // Fog for cinematic depth (ambient mist)
  scene.fog = new THREE.FogExp2(0x060607, 0.018);

  // Camera Setup
  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 1000);
  camera.position.set(0, 2, 25);

  // Renderer Setup
  renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;

  // Ambient Lighting (very faint warm brown tone)
  const ambientLight = new THREE.AmbientLight(0x1a120c, 1.2);
  scene.add(ambientLight);

  // Key Spotlight (ambient golden wash)
  const mainSpot = new THREE.SpotLight(0xffb84d, 8, 100, Math.PI / 4, 0.8, 1);
  mainSpot.position.set(0, 30, 10);
  mainSpot.castShadow = true;
  scene.add(mainSpot);

  // Create Virtual Shoji Pillars and Hanging Lights
  createCoffeeShopSpace();

  // Create Floating Golden Dust Particles
  createDustParticles();

  // Event Listeners
  window.addEventListener('resize', onWindowResize);
  document.addEventListener('mousemove', onMouseMove);

  // Start Animation Loop
  animate();
}

function createCoffeeShopSpace() {
  // Materials
  const woodMaterial = new THREE.MeshStandardMaterial({
    color: 0x18100b, // Dark charcoal wood
    roughness: 0.8,
    metalness: 0.1
  });

  const glowingPaperMaterial = new THREE.MeshBasicMaterial({
    color: 0xffdf9e, // Volumetric soft warm yellow
  });

  // 1. Generate columns (pillars) in a grid to form the 3D space depth
  const columnGeom = new THREE.BoxGeometry(0.8, 16, 0.8);

  for (let i = 0; i < 18; i++) {
    const col = new THREE.Mesh(columnGeom, woodMaterial);
    
    // Position columns randomly but organized in depth lanes (z: -10 to -80)
    const side = i % 2 === 0 ? 1 : -1;
    const x = side * (8 + Math.random() * 12);
    const z = -10 - (Math.floor(i / 2) * 8);
    const y = 3 + Math.random() * 2; // slightly offset vertically

    col.position.set(x, y, z);
    scene.add(col);
    pillars.push(col);

    // 2. Attach a glowing lantern to every second column
    if (i % 3 === 0) {
      // Lantern body (cylinder)
      const lanternGeom = new THREE.CylinderGeometry(0.3, 0.3, 1.5, 8);
      const lantern = new THREE.Mesh(lanternGeom, glowingPaperMaterial);
      lantern.position.set(x - (side * 0.8), y + 2, z);
      scene.add(lantern);
      lanterns.push(lantern);

      // Faint Pointlight at lantern position to glow up the nearby pillars
      const pointLight = new THREE.PointLight(0xff9f1a, 2.5, 12, 1.5);
      pointLight.position.set(x - (side * 0.8), y + 2, z);
      scene.add(pointLight);

      // Wooden support hanger
      const hangerGeom = new THREE.BoxGeometry(1.2, 0.15, 0.15);
      const hanger = new THREE.Mesh(hangerGeom, woodMaterial);
      hanger.position.set(x - (side * 0.4), y + 2.7, z);
      scene.add(hanger);
    }
  }

  // 3. Shoji lattice panel grid in the far back
  const shojiGridGeom = new THREE.BoxGeometry(50, 20, 0.2);
  const shojiGridMat = new THREE.MeshStandardMaterial({
    color: 0x080809,
    roughness: 0.95
  });
  const shojiBg = new THREE.Mesh(shojiGridGeom, shojiGridMat);
  shojiBg.position.set(0, 4, -90);
  scene.add(shojiBg);
}

function createDustParticles() {
  const particleGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const velocities = [];

  for (let i = 0; i < particleCount; i++) {
    // Spread in a large bounding box
    positions[i * 3] = (Math.random() - 0.5) * 45;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 25 + 2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 80;

    // Slow drifting velocity
    velocities.push({
      x: (Math.random() - 0.5) * 0.015,
      y: (Math.random() * 0.01) + 0.005, // always drift slowly up
      z: (Math.random() - 0.5) * 0.015
    });
  }

  particlePositions = positions;
  particleVelocities = velocities;

  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  // Circular soft particle texture using Canvas code procedurally
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
  grad.addColorStop(0, 'rgba(255, 220, 150, 1)');
  grad.addColorStop(1, 'rgba(255, 220, 150, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 16);

  const texture = new THREE.CanvasTexture(canvas);

  const particleMaterial = new THREE.PointsMaterial({
    size: 0.35,
    map: texture,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

function onMouseMove(event) {
  mouseX = (event.clientX - windowHalfX) / 80;
  mouseY = (event.clientY - windowHalfY) / 80;
}

export function handle3DScroll(scrollProgressPercent) {
  scrollProgress = scrollProgressPercent;
}

function animate() {
  requestAnimationFrame(animate);

  // 1. Mouse Parallax interpolation
  targetX += (mouseX - targetX) * 0.05;
  targetY += (mouseY - targetY) * 0.05;

  // 2. Camera movement logic based on Scroll + Mouse Parallax
  // Camera sinks down on Y, moves forward on Z as we scroll
  const cameraScrollY = 2 - (scrollProgress * 15);
  const cameraScrollZ = 25 - (scrollProgress * 22);

  camera.position.x = targetX * 1.5;
  camera.position.y += (cameraScrollY + (-targetY) - camera.position.y) * 0.08;
  camera.position.z += (cameraScrollZ - camera.position.z) * 0.08;
  
  // Look slightly down/sideways as we scroll
  camera.lookAt(targetX * 0.3, -scrollProgress * 6, -15);

  // 3. Animate Dust particles
  const positions = particles.geometry.attributes.position.array;

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    const velocity = particleVelocities[i];

    // Apply movement
    positions[i3] += velocity.x;
    positions[i3 + 1] += velocity.y;
    positions[i3 + 2] += velocity.z;

    // Reset particle if it drifts too high or out of boundary
    if (positions[i3 + 1] > 18) {
      positions[i3 + 1] = -10;
      positions[i3] = (Math.random() - 0.5) * 45;
    }
  }
  particles.geometry.attributes.position.needsUpdate = true;

  // 4. Subtle Lantern swaying animation (traditional Japanese wind sway)
  const time = Date.now() * 0.001;
  lanterns.forEach((lat, index) => {
    lat.rotation.z = Math.sin(time + index) * 0.03;
    lat.rotation.x = Math.cos(time * 0.8 + index) * 0.02;
  });

  // Render Scene
  renderer.render(scene, camera);
}
