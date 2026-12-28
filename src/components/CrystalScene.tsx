import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { computeCrystalTransform, computeScrollRatio } from '../utils/studioLogic';

interface OrbitCubeMeta {
  mesh: THREE.Mesh;
  baseAngle: number;
  radius: number;
  baseY: number;
  speed: number;
  spinX: number;
  spinY: number;
  bobPhase: number;
}

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

function createBrushedMetalBumpTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    const rand = createSeededRandom(4099);
    for (let y = 0; y < size; y++) {
      const shade = Math.floor(110 + rand() * 36);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, size, 1);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) {
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

export function CrystalScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) {
      return;
    }
    const mountNode: HTMLDivElement = container;

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      container.setAttribute('data-webgl-status', 'unavailable');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const canvasEl = renderer.domElement;
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.style.display = 'block';
    canvasEl.setAttribute('aria-hidden', 'true');
    container.appendChild(canvasEl);
    container.setAttribute('data-webgl-status', 'ready');

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0A1428, 0.032);

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 0, 9.2);

    // Studio reflection environment so high-metalness gold facets reflect crisply
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRenderTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Warm golden key paired with cool navy fill and light navy-green hacking rim
    const hemiLight = new THREE.HemisphereLight(0xa8cbff, 0x092429, 0.72);
    scene.add(hemiLight);

    const keyDirLight = new THREE.DirectionalLight(0xfff0c2, 1.55);
    keyDirLight.position.set(6, 7, 8);
    scene.add(keyDirLight);

    const goldPointLight = new THREE.PointLight(0xE6CC8A, 62, 38, 1.7);
    goldPointLight.position.set(5, 4.5, 6);
    scene.add(goldPointLight);

    const cyberGreenRimLight = new THREE.PointLight(0x2EC4B6, 52, 38, 1.7);
    cyberGreenRimLight.position.set(-6.5, -2.8, 5);
    scene.add(cyberGreenRimLight);

    // Procedural brushed metal bump texture
    const bumpMap = createBrushedMetalBumpTexture();

    // Materials: golden, light golden, and light navy-green / hacking green accents
    const goldFacetMat = new THREE.MeshPhysicalMaterial({
      color: 0xE6CC8A,
      metalness: 0.92,
      roughness: 0.18,
      flatShading: true,
      emissive: 0x3f2d08,
      emissiveIntensity: 0.45,
      clearcoat: 0.35,
      clearcoatRoughness: 0.22,
      bumpMap,
      bumpScale: 0.015,
    });

    const lightGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xF4E2B0,
      metalness: 0.88,
      roughness: 0.22,
      flatShading: true,
      emissive: 0x5c4412,
      emissiveIntensity: 0.38,
      clearcoat: 0.25,
      bumpMap,
      bumpScale: 0.012,
    });

    const navyGreenCubeMat = new THREE.MeshStandardMaterial({
      color: 0x2EC4B6,
      metalness: 0.78,
      roughness: 0.38,
      flatShading: true,
      emissive: 0x1FB6C9,
      emissiveIntensity: 0.48,
      bumpMap,
      bumpScale: 0.018,
    });

    const innerRadiantMat = new THREE.MeshStandardMaterial({
      color: 0xF4E2B0,
      metalness: 0.4,
      roughness: 0.22,
      emissive: 0xE6CC8A,
      emissiveIntensity: 0.85,
      flatShading: true,
    });

    const wireShellMat = new THREE.MeshBasicMaterial({
      color: 0x1FB6C9,
      wireframe: true,
      transparent: true,
      opacity: 0.34,
    });

    const ringCyberMat = new THREE.MeshStandardMaterial({
      color: 0x2EC4B6,
      metalness: 0.65,
      roughness: 0.28,
      emissive: 0x1FB6C9,
      emissiveIntensity: 0.95,
      transparent: true,
      opacity: 0.88,
    });

    // Composite crystal cluster group
    const clusterGroup = new THREE.Group();
    scene.add(clusterGroup);

    const coreGeo = new THREE.IcosahedronGeometry(1.75, 1);
    const coreMesh = new THREE.Mesh(coreGeo, goldFacetMat);
    clusterGroup.add(coreMesh);

    const innerHeartGeo = new THREE.OctahedronGeometry(0.95, 0);
    const innerHeartMesh = new THREE.Mesh(innerHeartGeo, innerRadiantMat);
    clusterGroup.add(innerHeartMesh);

    const wireGeo = new THREE.IcosahedronGeometry(2.32, 1);
    const wireMesh = new THREE.Mesh(wireGeo, wireShellMat);
    clusterGroup.add(wireMesh);

    const outerRingGeo = new THREE.TorusGeometry(2.78, 0.022, 10, 76);
    const outerRingMesh = new THREE.Mesh(outerRingGeo, ringCyberMat);
    outerRingMesh.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0);
    clusterGroup.add(outerRingMesh);

    const innerRingGeo = new THREE.TorusGeometry(2.48, 0.016, 10, 68);
    const innerRingMesh = new THREE.Mesh(innerRingGeo, ringCyberMat);
    innerRingMesh.rotation.set(-Math.PI * 0.28, Math.PI * 0.42, 0.3);
    clusterGroup.add(innerRingMesh);

    // 14 deterministic orbiting metallic cubes in gold, light gold, and navy-green
    const rand = createSeededRandom(202607);
    const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
    const orbitCubes: OrbitCubeMeta[] = [];

    for (let i = 0; i < 14; i++) {
      const size = 0.2 + rand() * 0.38;
      const mat =
        i % 3 === 0 ? navyGreenCubeMat : i % 3 === 1 ? lightGoldMat : goldFacetMat;
      const cube = new THREE.Mesh(unitBoxGeo, mat);
      cube.scale.setScalar(size);

      const baseAngle = (i / 14) * Math.PI * 2 + rand() * 0.35;
      const radius = 2.65 + rand() * 1.25;
      const baseY = (rand() - 0.5) * 3.2;
      const speed = (i % 2 === 0 ? 1 : -1) * (0.14 + rand() * 0.22);

      cube.position.set(Math.cos(baseAngle) * radius, baseY, Math.sin(baseAngle) * radius);
      clusterGroup.add(cube);

      orbitCubes.push({
        mesh: cube,
        baseAngle,
        radius,
        baseY,
        speed,
        spinX: 0.3 + rand() * 0.65,
        spinY: 0.25 + rand() * 0.55,
        bobPhase: rand() * Math.PI * 2,
      });
    }

    // Subtle ambient cyber-emerald & gold dust field
    const particleCount = 84;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (rand() - 0.5) * 20;
      particlePositions[i * 3 + 1] = (rand() - 0.5) * 14;
      particlePositions[i * 3 + 2] = -3 - rand() * 10;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0x2EC4B6,
      size: 0.045,
      transparent: true,
      opacity: 0.38,
      sizeAttenuation: true,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Initial placement based on current viewport & scroll
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentScrollRatio = computeScrollRatio(window.scrollY, window.innerHeight);
    let viewportWidth = window.innerWidth;
    let lastStage = '';

    const initialTransform = computeCrystalTransform(currentScrollRatio, viewportWidth);
    clusterGroup.position.set(initialTransform.x, initialTransform.y, 0);
    clusterGroup.scale.setScalar(initialTransform.scale);
    container.setAttribute('data-scroll-stage', initialTransform.scrollStage);
    lastStage = initialTransform.scrollStage;

    const handleResize = () => {
      viewportWidth = window.innerWidth;
      const height = Math.max(window.innerHeight, 1);
      camera.aspect = viewportWidth / height;
      camera.updateProjectionMatrix();
      renderer.setSize(viewportWidth, height, false);
      currentScrollRatio = computeScrollRatio(window.scrollY, height);
    };

    const handleScroll = () => {
      currentScrollRatio = computeScrollRatio(window.scrollY, window.innerHeight);
      const nextOpacity = (1 - currentScrollRatio * 0.34).toFixed(2);
      mountNode.style.opacity = nextOpacity;
    };

    const handlePointerMove = (e: PointerEvent) => {
      targetMouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      targetMouseY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let disposed = false;
    let rafId = 0;
    let timerId = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            timerId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            timerId = window.setTimeout(cb, 80);
          }
        };
        timerId = window.setTimeout(poll, 5);
      } else {
        timerId = window.setTimeout(cb, 90);
      }
    }

    function tick() {
      if (disposed) {
        return;
      }

      const dt = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();
      const motionScale = reducedMotion ? 0.15 : 1;

      coreMesh.rotation.y = elapsed * 0.28 * motionScale;
      coreMesh.rotation.x = elapsed * 0.14 * motionScale;

      innerHeartMesh.rotation.y = -elapsed * 0.42 * motionScale;
      innerHeartMesh.rotation.z = elapsed * 0.25 * motionScale;

      wireMesh.rotation.y = -elapsed * 0.16 * motionScale;
      wireMesh.rotation.x = elapsed * 0.09 * motionScale;

      outerRingMesh.rotation.z = elapsed * 0.18 * motionScale;
      innerRingMesh.rotation.z = -elapsed * 0.22 * motionScale;

      for (let i = 0; i < orbitCubes.length; i++) {
        const item = orbitCubes[i];
        const angle = item.baseAngle + elapsed * item.speed * motionScale;
        item.mesh.position.set(
          Math.cos(angle) * item.radius,
          item.baseY + Math.sin(elapsed * 0.9 + item.bobPhase) * 0.26 * motionScale,
          Math.sin(angle) * item.radius
        );
        item.mesh.rotation.x = elapsed * item.spinX * motionScale;
        item.mesh.rotation.y = elapsed * item.spinY * motionScale;
      }

      dustPoints.rotation.y = elapsed * 0.02 * motionScale;

      // Exponential damping for mouse tilt and scroll shrink-to-corner
      const dampFactor = 5.5;
      clusterGroup.rotation.y = THREE.MathUtils.damp(
        clusterGroup.rotation.y,
        targetMouseX * 0.48,
        dampFactor,
        dt
      );
      clusterGroup.rotation.x = THREE.MathUtils.damp(
        clusterGroup.rotation.x,
        targetMouseY * 0.3,
        dampFactor,
        dt
      );

      const targetTransform = computeCrystalTransform(currentScrollRatio, viewportWidth);
      const nextScale = THREE.MathUtils.damp(
        clusterGroup.scale.x,
        targetTransform.scale,
        6.5,
        dt
      );
      clusterGroup.scale.setScalar(nextScale);
      clusterGroup.position.x = THREE.MathUtils.damp(
        clusterGroup.position.x,
        targetTransform.x,
        6.5,
        dt
      );
      clusterGroup.position.y = THREE.MathUtils.damp(
        clusterGroup.position.y,
        targetTransform.y,
        6.5,
        dt
      );

      if (targetTransform.scrollStage !== lastStage) {
        lastStage = targetTransform.scrollStage;
        mountNode.setAttribute('data-scroll-stage', lastStage);
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);

      coreGeo.dispose();
      innerHeartGeo.dispose();
      wireGeo.dispose();
      outerRingGeo.dispose();
      innerRingGeo.dispose();
      unitBoxGeo.dispose();
      dustGeo.dispose();

      goldFacetMat.dispose();
      lightGoldMat.dispose();
      navyGreenCubeMat.dispose();
      innerRadiantMat.dispose();
      wireShellMat.dispose();
      ringCyberMat.dispose();
      dustMat.dispose();
      bumpMap.dispose();
      envRenderTarget.dispose();

      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="crystal-canvas"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    />
  );
}
