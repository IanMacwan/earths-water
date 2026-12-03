import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { COMETS } from './data.js';

// grand tack positions from walsh et al. (2011), t goes 0 to 1, distances in au

const RESONANCE = 1.31; // saturn/jupiter distance ratio in 2:3 resonance
const clamp = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (x) => clamp(x) * clamp(x) * (3 - 2 * clamp(x));
const inwardProgress = (t) => (t - 0.08) / 0.34;
const outwardProgress = (t) => (t - 0.52) / 0.38;

export function jupiterAt(t) {
  if (t < 0.42) return lerp(3.5, 1.5, smooth(inwardProgress(t)));
  if (t < 0.52) return 1.5;
  return lerp(1.5, 5.4, smooth(outwardProgress(t)));
}

export function saturnAt(t) {
  if (t < 0.42) return lerp(4.5, 1.5 * RESONANCE, smooth((inwardProgress(t) - 0.35) / 0.65));
  return jupiterAt(t) * RESONANCE;
}

// paths are hand-made to match the paper, not simulated
function makeBodies() {
  const bodies = [];
  for (let i = 0; i < 900; i += 1) {
    const r = lerp(0.6, 3, Math.sqrt(Math.random()));
    const scattered = Math.random() < 0.14;
    let kickAt = 0.42; // when jupiter passes this body
    for (let s = 0.08; s < 0.42; s += 0.005) {
      if (jupiterAt(s) < r + 0.25) {
        kickAt = s;
        break;
      }
    }
    bodies.push({
      rocky: true,
      r,
      fate: scattered ? (Math.random() < 0.25 ? 'implanted' : 'scattered') : 'pushed',
      angle: Math.random() * Math.PI * 2,
      offset: 0.4 + Math.random() * 1.6,
      belt: lerp(2.1, 2.8, Math.random()),
      kickAt,
    });
  }
  for (let i = 0; i < 700; i += 1) {
    const r = lerp(4, 13, Math.random());
    const roll = Math.random();
    bodies.push({
      rocky: false,
      r,
      fate: roll < 0.16 ? 'implanted' : roll < 0.3 ? 'crossing' : 'stays',
      angle: Math.random() * Math.PI * 2,
      belt: lerp(2.7, 3.3, Math.random()),
      crossA: lerp(1.8, 3.2, Math.random()),
      crossQ: lerp(0.75, 1.25, Math.random()),
      kickAt: lerp(0.55, 0.82, clamp((r - 4) / 9 + (Math.random() - 0.5) * 0.3)),
    });
  }
  return bodies;
}

function orbitAt(b, t) {
  const kick = smooth((t - b.kickAt) / 0.05);
  if (b.rocky) {
    const pushed = Math.min(b.r, Math.max(0.45, jupiterAt(Math.min(t, 0.52)) - 0.5));
    if (b.fate === 'pushed') return { a: pushed, e: 0, glow: 1 };
    const before = Math.min(b.r, jupiterAt(Math.min(t, b.kickAt)) - 0.5);
    const a = lerp(before, jupiterAt(t) + b.offset, kick);
    if (b.fate === 'implanted') return { a: lerp(a, b.belt, smooth(outwardProgress(t) * 1.4 - 0.2)), e: 0.12 * kick, glow: 1 };
    return { a, e: 0.12 * kick, glow: 1 - 0.65 * smooth(outwardProgress(t)) };
  }
  if (b.fate === 'implanted') return { a: lerp(b.r, b.belt, kick), e: 0.05 * kick, glow: 1 };
  if (b.fate === 'crossing') return { a: lerp(b.r, b.crossA, kick), e: (1 - b.crossQ / b.crossA) * kick, glow: 1 };
  return { a: b.r + 0.8 * smooth(outwardProgress(t)), e: 0, glow: 0.8 };
}

const scale = (au) => 10 * Math.sqrt(au); // sqrt scale so the inner planets are visible
const SPEED = 0.35;
const HOME = new THREE.Vector3(0, 44, 58);

function ellipsePoint(a, e, angle, phase = 0) {
  const r = scale((a * (1 - e * e)) / (1 + e * Math.cos(angle - phase)));
  return new THREE.Vector3(Math.cos(angle) * r, 0, -Math.sin(angle) * r);
}

function sphere(radius, color, lit = true) {
  const Material = lit ? THREE.MeshLambertMaterial : THREE.MeshBasicMaterial;
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 16), new Material({ color }));
}

function loop(points, color, opacity = 1) {
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  return new THREE.LineLoop(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
}

function circle(color, opacity) {
  const points = [];
  for (let i = 0; i < 160; i += 1) points.push(new THREE.Vector3(Math.cos((i / 160) * Math.PI * 2), 0, Math.sin((i / 160) * Math.PI * 2)));
  return loop(points, color, opacity);
}

export function createSolarSystem(root, labelRoot, onCometClick) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor('#111820');
  root.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 600);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 16;
  controls.maxDistance = 160;
  controls.maxPolarAngle = Math.PI * 0.48;

  scene.add(new THREE.AmbientLight('#ffffff', 0.35));
  scene.add(new THREE.PointLight('#fff2e0', 3, 0, 0));

  const sun = sphere(2.1, '#e7b98e', false);
  const earth = sphere(0.75, '#6f9ec0');
  const jupiter = sphere(1.6, '#c9b9a3');
  const saturn = sphere(1.3, '#d8c7a0');
  const earthOrbit = circle('#52616d', 1);
  const jupiterOrbit = circle('#c9b9a3', 0.4);
  const saturnOrbit = circle('#d8c7a0', 0.25);
  earthOrbit.scale.setScalar(scale(1));
  scene.add(sun, earth, jupiter, saturn, earthOrbit, jupiterOrbit, saturnOrbit);

  const bodies = makeBodies();
  const positions = new Float32Array(bodies.length * 3);
  const colors = new Float32Array(bodies.length * 3);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const points = new THREE.Points(geometry, new THREE.PointsMaterial({ size: 0.4, vertexColors: true }));
  points.frustumCulled = false;
  scene.add(points);
  const background = new THREE.Color('#111820');
  const palette = { rocky: new THREE.Color('#a38f78'), icy: new THREE.Color('#7fb3c9'), crossing: new THREE.Color('#b5e2f0') };

  // invisible bigger sphere makes comets easier to click
  const comets = COMETS.map((data) => {
    const orbitPoints = [];
    for (let i = 0; i < 160; i += 1) orbitPoints.push(ellipsePoint(data.orbit.a, data.orbit.e, (i / 160) * Math.PI * 2, data.orbit.phase));
    const orbit = loop(orbitPoints, '#b87552', 0.4);
    const nucleus = sphere(0.32, '#b87552', false);
    const hitArea = new THREE.Mesh(new THREE.SphereGeometry(1.7, 12, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
    hitArea.userData.id = data.id;
    scene.add(orbit, nucleus, hitArea);
    return { data, orbit, nucleus, hitArea, angle: data.orbit.phase };
  });

  const labels = [
    ['Sun', sun], ['proto-Earth', earth], ['Jupiter', jupiter], ['Saturn', saturn],
    ...comets.map((c) => [c.data.short, c.nucleus]),
    ...[1, 1.5, 3.5, 5.4, 13].map((au) => [`${au} AU`, { position: new THREE.Vector3(scale(au), 0, 1.2) }]),
  ].map(([text, object]) => {
    const el = document.createElement('span');
    el.className = 'scene-label';
    el.textContent = text;
    labelRoot.append(el);
    return { el, object };
  });

  let t = 0;
  let time = 0;
  let selected = null;
  const clock = new THREE.Clock();

  function update(dt) {
    time += dt;
    const place = (mesh, au, phase) => {
      const angle = phase + time * SPEED * au ** -1.5;
      mesh.position.set(Math.cos(angle) * scale(au), 0, -Math.sin(angle) * scale(au));
    };
    place(earth, 1, 0.9);
    place(jupiter, jupiterAt(t), 2.2);
    place(saturn, saturnAt(t), 4.4);
    jupiterOrbit.scale.setScalar(scale(jupiterAt(t)));
    saturnOrbit.scale.setScalar(scale(saturnAt(t)));

    bodies.forEach((b, i) => {
      const { a, e, glow } = orbitAt(b, t);
      const p = ellipsePoint(a, e, b.angle + time * SPEED * a ** -1.5);
      positions.set([p.x, 0, p.z], i * 3);
      const base = b.rocky ? palette.rocky : b.fate === 'crossing' && e > 0.2 ? palette.crossing : palette.icy;
      const c = background.clone().lerp(base, glow);
      colors.set([c.r, c.g, c.b], i * 3);
    });
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;

    for (const c of comets) {
      const { a, e, phase } = c.data.orbit;
      const r = (a * (1 - e * e)) / (1 + e * Math.cos(c.angle - phase));
      c.angle += (dt * SPEED * Math.sqrt(a * (1 - e * e))) / (r * r); // faster near the sun
      c.nucleus.position.copy(ellipsePoint(a, e, c.angle, phase));
      c.hitArea.position.copy(c.nucleus.position);
      c.nucleus.scale.setScalar(c.data.id === selected ? 1.6 : 1);
      c.orbit.material.opacity = c.data.id === selected ? 0.95 : 0.4;
    }
  }

  function placeLabels() {
    const { clientWidth: w, clientHeight: h } = renderer.domElement;
    for (const { el, object } of labels) {
      const p = object.position.clone().project(camera);
      el.style.display = p.z > 1 ? 'none' : '';
      el.style.transform = `translate(${(p.x * 0.5 + 0.5) * w + 8}px, ${(-p.y * 0.5 + 0.5) * h - 6}px)`;
    }
  }

  function resize() {
    renderer.setSize(root.clientWidth, root.clientHeight, false);
    camera.aspect = root.clientWidth / root.clientHeight;
    camera.updateProjectionMatrix();
  }

  function resetView() {
    camera.position.copy(HOME).multiplyScalar(Math.max(1, 1.15 / camera.aspect)); // zoom out on narrow screens
    controls.target.set(0, 0, 0);
  }

  function animate() {
    requestAnimationFrame(animate);
    update(Math.min(clock.getDelta(), 0.1));
    controls.update();
    renderer.render(scene, camera);
    placeLabels();
  }

  // click (not drag) selects a comet
  let down = null;
  renderer.domElement.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    const pointer = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(comets.map((c) => c.hitArea))[0];
    if (hit) onCometClick(hit.object.userData.id);
  });

  new ResizeObserver(resize).observe(root);
  resize();
  resetView();
  animate();

  return {
    setTime: (value) => (t = value),
    selectComet: (id) => (selected = id),
    resetView,
  };
}
