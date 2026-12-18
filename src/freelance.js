import * as THREE from 'three';
import './freelance.css';

const packageSelect = document.querySelector('#packageSelect');
const inquiryForm = document.querySelector('#projectRequest');
const sceneCanvas = document.querySelector('#serviceScene');
const visualFrame = sceneCanvas?.closest('.visual-frame');
const hero = document.querySelector('.service-hero');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarsePointer = window.matchMedia('(pointer: coarse)').matches;

for (const link of document.querySelectorAll('[data-package]')) {
  link.addEventListener('click', () => {
    if (!packageSelect) return;
    packageSelect.value = link.dataset.package;
    packageSelect.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

if (inquiryForm) {
  inquiryForm.addEventListener('submit', (event) => {
    if (!inquiryForm.reportValidity()) event.preventDefault();
  });
}

function buildServiceScene() {
  if (!sceneCanvas || !visualFrame) return;

  let renderer;
  let frameId = 0;
  let inView = true;
  let pageVisible = document.visibilityState === 'visible';
  let pointerX = 0;
  let pointerY = 0;
  let scrollDepth = 0;
  let elapsed = 0;
  let renderedFirstFrame = false;
  let resizeObserver;
  const floaters = [];

  try {
    renderer = new THREE.WebGLRenderer({
      canvas: sceneCanvas,
      alpha: false,
      antialias: true,
      powerPreference: 'low-power',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#e9efe8');
    scene.fog = new THREE.Fog('#e9efe8', 10, 24);

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(4.7, 3.1, 7.2);
    camera.lookAt(0, 1.05, 0);

    const ambient = new THREE.HemisphereLight('#ffffff', '#a5bba9', 2.25);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight('#fff4dc', 3.1);
    keyLight.position.set(-3.6, 7, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(768, 768);
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.00035;
    scene.add(keyLight);
    const greenRim = new THREE.PointLight('#9de5ae', 34, 10, 2);
    greenRim.position.set(3.7, 4.3, -2.2);
    scene.add(greenRim);
    const warmFill = new THREE.PointLight('#ffc897', 13, 8, 2);
    warmFill.position.set(-4, 2.1, 3.8);
    scene.add(warmFill);

    const standard = (color, roughness = 0.55, metalness = 0.08) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const mat = {
      base: standard('#123e30', 0.3, 0.52),
      edge: standard('#274c3d', 0.28, 0.68),
      screen: standard('#082d24', 0.3, 0.2),
      screenTop: standard('#174b38', 0.42, 0.12),
      paper: standard('#f8f8ef', 0.68, 0.02),
      white: standard('#ffffff', 0.5, 0.04),
      muted: standard('#c0d0c3', 0.78, 0),
      green: standard('#34a36b', 0.4, 0.1),
      lime: standard('#d8f27a', 0.34, 0.08),
      orange: standard('#ef805e', 0.4, 0.08),
      dark: standard('#17382d', 0.45, 0.12),
      key: standard('#446857', 0.44, 0.2),
      stage: standard('#d2dfd3', 0.52, 0.24),
      stageEdge: standard('#a9c0ad', 0.36, 0.4),
    };

    const rig = new THREE.Group();
    scene.add(rig);

    function box(parent, width, height, depth, material, x, y, z, castShadow = true) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    }

    function screenBar(parent, width, height, material, x, y, z = 0.13) {
      return box(parent, width, height, 0.018, material, x, y, z, false);
    }

    // A floating circular plinth gives the laptop a grounded, gallery-like base.
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.28, 2.38, 0.24, 64), mat.stage);
    plinth.position.set(0, 0.18, 0.05);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    rig.add(plinth);
    const plinthRim = new THREE.Mesh(new THREE.CylinderGeometry(2.39, 2.39, 0.055, 64), mat.stageEdge);
    plinthRim.position.set(0, 0.07, 0.05);
    rig.add(plinthRim);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(3.1, 64), new THREE.MeshBasicMaterial({ color: '#dce7dd', transparent: true, opacity: 0.82 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.035;
    rig.add(ground);

    // Laptop base and keyboard, modeled from low-poly 3D parts.
    box(rig, 3.25, 0.13, 2.12, mat.edge, 0, 0.34, 0.42);
    box(rig, 3.12, 0.035, 1.98, mat.base, 0, 0.421, 0.42, false);
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.98, 20), mat.edge);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, 0.48, -0.61);
    hinge.castShadow = true;
    rig.add(hinge);
    for (let row = 0; row < 4; row += 1) {
      for (let column = 0; column < 13; column += 1) {
        const key = box(rig, column === 0 || column === 12 ? 0.14 : 0.155, 0.018, 0.105, mat.key, -0.98 + column * 0.163, 0.451, -0.34 + row * 0.16, false);
        key.receiveShadow = false;
      }
    }
    box(rig, 0.74, 0.018, 0.38, mat.edge, 0, 0.45, 0.91, false);
    box(rig, 0.62, 0.009, 0.29, mat.muted, 0, 0.461, 0.91, false);

    // Open screen plus layered miniature business landing-page UI.
    const display = new THREE.Group();
    display.position.set(0, 1.49, -0.7);
    display.rotation.x = -0.12;
    rig.add(display);
    box(display, 3.2, 2.12, 0.15, mat.edge, 0, 0, 0);
    box(display, 3.03, 1.94, 0.025, mat.screen, 0, 0, 0.085, false);
    screenBar(display, 2.98, 0.17, mat.screenTop, 0, 0.83, 0.108);
    screenBar(display, 0.18, 0.055, mat.lime, -1.26, 0.83, 0.123);
    screenBar(display, 0.28, 0.035, mat.muted, 0.72, 0.83, 0.123);
    screenBar(display, 0.24, 0.035, mat.muted, 1.12, 0.83, 0.123);
    screenBar(display, 0.2, 0.035, mat.muted, 1.42, 0.83, 0.123);
    screenBar(display, 1.27, 0.13, mat.paper, -0.72, 0.49, 0.122);
    screenBar(display, 1.0, 0.1, mat.lime, -0.88, 0.31, 0.122);
    screenBar(display, 1.16, 0.04, mat.muted, -0.78, 0.12, 0.122);
    screenBar(display, 0.88, 0.035, mat.muted, -0.92, -0.015, 0.122);
    screenBar(display, 0.72, 0.12, mat.green, -1.05, -0.28, 0.122);
    box(display, 1.02, 0.88, 0.025, mat.screenTop, 0.81, 0.1, 0.119, false);
    box(display, 0.73, 0.4, 0.04, mat.orange, 0.81, 0.22, 0.148, false);
    box(display, 0.82, 0.08, 0.025, mat.lime, 0.81, -0.2, 0.151, false);
    screenBar(display, 0.7, 0.034, mat.muted, 0.81, -0.39, 0.15);
    screenBar(display, 0.52, 0.034, mat.muted, 0.72, -0.52, 0.15);
    const cameraDot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), mat.dark);
    cameraDot.position.set(0, 1.045, 0.078);
    display.add(cameraDot);

    // Floating service cards and orbiting geometric accents add visible depth.
    function floatingTile(x, y, z, accent, phase, tilt) {
      const tile = new THREE.Group();
      tile.position.set(x, y, z);
      tile.rotation.set(-0.09, tilt, 0.025);
      rig.add(tile);
      box(tile, 0.92, 0.72, 0.09, mat.white, 0, 0, 0);
      box(tile, 0.67, 0.13, 0.025, accent, 0, 0.2, 0.063, false);
      box(tile, 0.53, 0.038, 0.025, mat.muted, -0.045, 0.045, 0.064, false);
      box(tile, 0.41, 0.038, 0.025, mat.muted, -0.105, -0.085, 0.064, false);
      box(tile, 0.28, 0.12, 0.035, accent, -0.18, -0.245, 0.064, false);
      floaters.push({ group: tile, y, phase, tilt });
      return tile;
    }
    floatingTile(-2.02, 2.05, -0.26, mat.lime, 0.4, 0.13);
    floatingTile(2.04, 2.25, -0.68, mat.orange, 1.9, -0.16);

    const orbit = new THREE.Group();
    orbit.position.set(1.82, 1.0, 0.9);
    rig.add(orbit);
    const torus = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.026, 12, 64), mat.green);
    torus.rotation.set(0.7, 0.4, 0.2);
    orbit.add(torus);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 20), mat.lime);
    bead.position.set(0.43, 0.12, 0.07);
    bead.castShadow = true;
    orbit.add(bead);
    const orangeOrb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 18), mat.orange);
    orangeOrb.position.set(-1.95, 0.73, 0.78);
    orangeOrb.castShadow = true;
    rig.add(orangeOrb);

    const clock = new THREE.Clock();
    function renderFrame() {
      renderer.render(scene, camera);
      if (!renderedFirstFrame && visualFrame.clientWidth > 0 && visualFrame.clientHeight > 0 && renderer.info.render.calls > 0) {
        renderedFirstFrame = true;
        visualFrame.dataset.threeReady = 'true';
      }
    }

    const resize = () => {
      const width = visualFrame.clientWidth;
      const height = visualFrame.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      if (width < 400) camera.position.set(3.7, 3.1, 8.5);
      else camera.position.set(4.7, 3.1, 7.2);
      camera.lookAt(0, 1.05, 0);
      camera.updateProjectionMatrix();
      if (reduceMotion || !inView || !pageVisible) renderFrame();
    };

    function draw() {
      if (!renderer) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      elapsed += delta;
      if (!reduceMotion) {
        const targetY = -0.08 + pointerX * 0.12 + scrollDepth * 0.18;
        const targetX = pointerY * 0.055;
        rig.rotation.y = THREE.MathUtils.damp(rig.rotation.y, targetY, 4.2, delta);
        rig.rotation.x = THREE.MathUtils.damp(rig.rotation.x, targetX, 4.2, delta);
        for (const floater of floaters) {
          floater.group.position.y = floater.y + Math.sin(elapsed * 1.15 + floater.phase) * 0.065;
          floater.group.rotation.y = floater.tilt + Math.sin(elapsed * 0.5 + floater.phase) * 0.05;
        }
        orbit.rotation.y += delta * 0.32;
        orangeOrb.position.y = 0.73 + Math.sin(elapsed * 1.3) * 0.08;
      }
      renderFrame();
      if (!reduceMotion && inView && pageVisible) frameId = window.requestAnimationFrame(draw);
      else frameId = 0;
    }

    function start() {
      if (!reduceMotion && inView && pageVisible && !frameId) frameId = window.requestAnimationFrame(draw);
      else if (reduceMotion) draw();
    }

    const bounds = hero.getBoundingClientRect();
    const scrollHandler = () => {
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      const travel = Math.max(1, hero.offsetHeight + window.innerHeight);
      scrollDepth = THREE.MathUtils.clamp((window.innerHeight - rect.top) / travel, 0, 1);
      if (reduceMotion && inView) renderer.render(scene, camera);
    };
    window.addEventListener('scroll', scrollHandler, { passive: true });
    scrollHandler();
    window.addEventListener('resize', resize, { passive: true });
    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(visualFrame);
    }

    if (!coarsePointer && !reduceMotion) {
      visualFrame.addEventListener('pointermove', (event) => {
        const rect = visualFrame.getBoundingClientRect();
        pointerX = THREE.MathUtils.clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
        pointerY = THREE.MathUtils.clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
      });
      visualFrame.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; });
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (inView) start();
        else if (frameId) {
          window.cancelAnimationFrame(frameId);
          frameId = 0;
        }
      }, { rootMargin: '120px' });
      observer.observe(visualFrame);
      window.addEventListener('pagehide', () => observer.disconnect(), { once: true });
    }

    document.addEventListener('visibilitychange', () => {
      pageVisible = document.visibilityState === 'visible';
      if (pageVisible) start();
      else if (frameId) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
      }
    });

    resize();
    renderFrame();
    start();
    window.addEventListener('pagehide', () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      renderer?.dispose();
    }, { once: true });
  } catch (error) {
    console.warn('Freelance 3D preview unavailable; showing the image fallback.', error);
    if (renderer) renderer.dispose();
    sceneCanvas.hidden = true;
    visualFrame.removeAttribute('data-three-ready');
  }
}

const tiltCards = document.querySelectorAll('.package-card, .included-grid article, .process-steps article');
if (!coarsePointer && !reduceMotion) {
  for (const card of tiltCards) {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = THREE.MathUtils.clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
      const y = THREE.MathUtils.clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
      card.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 7}deg) translateZ(8px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  }
}

buildServiceScene();
