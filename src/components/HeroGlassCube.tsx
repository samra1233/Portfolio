import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/**
 * Exact mathematical isometric angles producing a symmetrical hexagon
 * silhouette with the front top/bottom vertices aligned vertically.
 */
const ISO_ROT_X = Math.atan(Math.SQRT1_2); // ~35.264 deg
const ISO_ROT_Y = Math.PI / 4; // 45 deg

const OUTER_SIZE = 2.32;
const INNER_SIZE = 1.46;

interface EdgeTuple {
  start: THREE.Vector3;
  end: THREE.Vector3;
}

function buildCubeEdges(size: number): { corners: THREE.Vector3[]; edges: EdgeTuple[] } {
  const h = size / 2;
  const corners = [
    new THREE.Vector3(-h, -h, -h),
    new THREE.Vector3(h, -h, -h),
    new THREE.Vector3(h, h, -h),
    new THREE.Vector3(-h, h, -h),
    new THREE.Vector3(-h, -h, h),
    new THREE.Vector3(h, -h, h),
    new THREE.Vector3(h, h, h),
    new THREE.Vector3(-h, h, h),
  ];

  const pairs: Array<[number, number]> = [
    [0, 1], [1, 2], [2, 3], [3, 0], // back face
    [4, 5], [5, 6], [6, 7], [7, 4], // front face
    [0, 4], [1, 5], [2, 6], [3, 7], // depth connectors
  ];

  const edges = pairs.map(([a, b]) => ({
    start: corners[a],
    end: corners[b],
  }));

  return { corners, edges };
}

function createTubeEdgeGroup(
  size: number,
  radius: number,
  tubeMat: THREE.Material,
  highlightMat: THREE.Material,
  cornerMat: THREE.Material,
  disposables: THREE.BufferGeometry[],
): THREE.Group {
  const group = new THREE.Group();
  const { corners, edges } = buildCubeEdges(size);

  const unitCylinder = new THREE.CylinderGeometry(radius, radius, 1, 14, 1);
  const unitHighlight = new THREE.CylinderGeometry(radius * 0.28, radius * 0.28, 1, 8, 1);
  const cornerSphere = new THREE.SphereGeometry(radius * 1.18, 12, 12);
  disposables.push(unitCylinder, unitHighlight, cornerSphere);

  const up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3();
  const mid = new THREE.Vector3();
  const quat = new THREE.Quaternion();

  edges.forEach(({ start, end }) => {
    dir.subVectors(end, start);
    const len = dir.length();
    mid.addVectors(start, end).multiplyScalar(0.5);
    quat.setFromUnitVectors(up, dir.clone().normalize());

    // Thick crystal/acrylic edge rod
    const rod = new THREE.Mesh(unitCylinder, tubeMat);
    rod.position.copy(mid);
    rod.quaternion.copy(quat);
    rod.scale.set(1, len, 1);
    rod.renderOrder = 3;
    group.add(rod);

    // Inner bright specular core filament simulating cut glass edge refraction
    const filament = new THREE.Mesh(unitHighlight, highlightMat);
    filament.position.copy(mid);
    filament.quaternion.copy(quat);
    filament.scale.set(1, len, 1);
    filament.renderOrder = 4;
    group.add(filament);
  });

  // Smooth corner joints so rods fuse cleanly at every vertex
  corners.forEach((pt) => {
    const joint = new THREE.Mesh(cornerSphere, cornerMat);
    joint.position.copy(pt);
    joint.renderOrder = 4;
    group.add(joint);
  });

  return group;
}

export default function HeroGlassCube() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let isSoftwareGl = false;
    try {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) {
        setFallbackActive(true);
        return;
      }
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      setFallbackActive(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('data-testid', 'editorial-glass-cube-canvas');
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 40);
    camera.position.set(0, 0, 9.35);

    // Studio environment map for realistic crisp glass edge reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.03);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // High-contrast studio lighting tuned to pop crystal edges over deep crimson
    const hemi = new THREE.HemisphereLight(0xffffff, 0x7f1316, 1.15);
    scene.add(hemi);

    const keyTopLeft = new THREE.DirectionalLight(0xffffff, 3.1);
    keyTopLeft.position.set(-4.5, 6.2, 5.5);
    scene.add(keyTopLeft);

    const rimTopRight = new THREE.DirectionalLight(0xfff6ec, 2.2);
    rimTopRight.position.set(5.2, 3.2, -2.8);
    scene.add(rimTopRight);

    const crimsonBounce = new THREE.DirectionalLight(0xd9383c, 1.4);
    crimsonBounce.position.set(2.0, -5.5, 3.5);
    scene.add(crimsonBounce);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    // Outer frame acrylic glass tube material
    const outerTubeMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.1,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 1.0,
      envMapIntensity: 2.2,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    });

    // Razor-sharp inner white filament edge highlight
    const outerHighlightMat = new THREE.MeshBasicMaterial({
      color: 0xfefbf6,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
    });

    // Inner cube translucent glass faces (cream letters clearly visible through cube)
    const innerGlassFaceMat = new THREE.MeshPhysicalMaterial({
      color: 0xfaf5ef,
      metalness: 0.04,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 0.95,
      envMapIntensity: 1.8,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const innerTubeMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.12,
      roughness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 2.35,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    });

    const innerHighlightMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });

    const cornerMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.15,
      roughness: 0.04,
      clearcoat: 1.0,
      envMapIntensity: 2.5,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });

    // Subtle crisp edge lines for extra razor reflection at distance
    const crispLineMatOuter = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
    });
    const crispLineMatInner = new THREE.LineBasicMaterial({
      color: 0xfffaf3,
      transparent: true,
      opacity: 0.86,
    });

    materials.push(
      outerTubeMat,
      outerHighlightMat,
      innerGlassFaceMat,
      innerTubeMat,
      innerHighlightMat,
      cornerMat,
      crispLineMatOuter,
      crispLineMatInner,
    );

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Outer nested crystal cube wireframe frame
    const outerFrame = createTubeEdgeGroup(
      OUTER_SIZE,
      0.036,
      outerTubeMat,
      outerHighlightMat,
      cornerMat,
      geometries,
    );

    const outerBoxRef = new THREE.BoxGeometry(OUTER_SIZE, OUTER_SIZE, OUTER_SIZE);
    const outerEdgesGeo = new THREE.EdgesGeometry(outerBoxRef);
    outerBoxRef.dispose();
    geometries.push(outerEdgesGeo);
    const outerCrispLine = new THREE.LineSegments(outerEdgesGeo, crispLineMatOuter);
    outerCrispLine.scale.setScalar(1.008);
    outerFrame.add(outerCrispLine);
    rootGroup.add(outerFrame);

    // Subtle sheer outer glass wall sheen (very light so "PORTFOLIO" pops cleanly behind)
    const outerShellGeo = new THREE.BoxGeometry(OUTER_SIZE * 0.99, OUTER_SIZE * 0.99, OUTER_SIZE * 0.99);
    const outerShellMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.02,
      roughness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.5,
      transparent: true,
      opacity: 0.055,
      depthWrite: false,
    });
    geometries.push(outerShellGeo);
    materials.push(outerShellMat);
    const outerShell = new THREE.Mesh(outerShellGeo, outerShellMat);
    outerShell.renderOrder = 1;
    rootGroup.add(outerShell);

    // Inner nested translucent glass cube
    const innerGroup = new THREE.Group();
    const innerBoxGeo = new THREE.BoxGeometry(INNER_SIZE, INNER_SIZE, INNER_SIZE);
    const innerEdgesGeo = new THREE.EdgesGeometry(innerBoxGeo);
    geometries.push(innerBoxGeo, innerEdgesGeo);

    const innerSolid = new THREE.Mesh(innerBoxGeo, innerGlassFaceMat);
    innerSolid.renderOrder = 2;
    innerGroup.add(innerSolid);

    const innerFrame = createTubeEdgeGroup(
      INNER_SIZE,
      0.028,
      innerTubeMat,
      innerHighlightMat,
      cornerMat,
      geometries,
    );
    innerGroup.add(innerFrame);

    const innerCrispLine = new THREE.LineSegments(innerEdgesGeo, crispLineMatInner);
    innerCrispLine.scale.setScalar(1.01);
    innerGroup.add(innerCrispLine);

    rootGroup.add(innerGroup);

    // Pointer + Scroll state (zero React re-renders)
    let targetPx = 0;
    let targetPy = 0;
    let currentPx = 0;
    let currentPy = 0;
    let targetScroll = 0;
    let currentScroll = 0;

    const readHeroScroll = () => {
      const vh = Math.max(1, window.innerHeight);
      targetScroll = Math.min(1.4, Math.max(0, window.scrollY / vh));
    };

    const onPointerMove = (e: PointerEvent) => {
      targetPx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      targetPy = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    };

    const onResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      readHeroScroll();
      if (prefersReducedMotion) {
        applyPose(0, 0, 0, targetScroll);
        renderer.render(scene, camera);
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackActive(true);
    };
    const onContextRestored = () => {
      setFallbackActive(false);
    };

    const applyPose = (elapsed: number, px: number, py: number, s: number) => {
      const idleFloat = Math.sin(elapsed * 0.9) * 0.055;
      const idleRotY = Math.sin(elapsed * 0.42) * 0.14;
      const idleRotX = Math.cos(elapsed * 0.34) * 0.055;

      // Scroll dynamically rotates and scales the nested glass cube without clipping
      const scrollRotY = s * 1.1;
      const scrollRotX = s * 0.36;
      const scrollScale = 1 + Math.min(s, 1) * 0.14;

      rootGroup.position.set(px * 0.12, idleFloat + py * 0.08 + s * 0.25, 0);
      rootGroup.rotation.set(
        ISO_ROT_X + idleRotX - py * 0.24 + scrollRotX,
        ISO_ROT_Y + idleRotY + px * 0.34 + scrollRotY,
        px * -0.05,
      );
      rootGroup.scale.setScalar(scrollScale);

      // Subtle differential inner cube parallax for true nested crystal depth
      innerGroup.rotation.set(
        Math.sin(elapsed * 0.55) * 0.03 - py * 0.08 + s * 0.18,
        Math.cos(elapsed * 0.48) * 0.04 + px * 0.09 - s * 0.32,
        0,
      );
      const innerScale = 1 + Math.min(s, 1) * 0.06;
      innerGroup.scale.setScalar(innerScale);
    };

    readHeroScroll();
    currentScroll = targetScroll;
    applyPose(0, 0, 0, currentScroll);
    renderer.render(scene, camera);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', readHeroScroll, { passive: true });
    window.addEventListener('resize', onResize);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    const startTime = lastTime;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (sync && status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 75);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      // Skip rendering when hero is scrolled completely off screen
      if (window.scrollY > window.innerHeight * 1.15) {
        if (isSoftwareGl) {
          frameId = window.setTimeout(tick, 180);
        } else {
          frameId = window.requestAnimationFrame(tick);
        }
        return;
      }

      currentPx = THREE.MathUtils.damp(currentPx, targetPx, 5.0, dt);
      currentPy = THREE.MathUtils.damp(currentPy, targetPy, 5.0, dt);
      currentScroll = THREE.MathUtils.damp(currentScroll, targetScroll, 6.0, dt);

      applyPose(elapsed, currentPx, currentPy, currentScroll);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    const onReducedScroll = () => {
      if (!prefersReducedMotion || disposed) return;
      readHeroScroll();
      applyPose(0, 0, 0, targetScroll);
      renderer.render(scene, camera);
    };

    if (prefersReducedMotion) {
      window.addEventListener('scroll', onReducedScroll, { passive: true });
    } else if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', readHeroScroll);
      window.removeEventListener('scroll', onReducedScroll);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className="pointer-events-none relative h-full w-full select-none"
      aria-hidden="true"
    >
      <div ref={mountRef} className="h-full w-full" />

      {fallbackActive && (
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            viewBox="0 0 260 260"
            className="h-[88%] w-[88%] drop-shadow-[0_12px_28px_rgba(0,0,0,0.28)]"
            fill="none"
          >
            {/* Outer isometric glass cube */}
            <polygon
              points="130,22 222,74 222,186 130,238 38,186 38,74"
              stroke="rgba(255,255,255,0.86)"
              strokeWidth="4"
              fill="rgba(255,255,255,0.06)"
            />
            <line x1="130" y1="22" x2="130" y2="130" stroke="rgba(255,255,255,0.55)" strokeWidth="2.5" />
            <line x1="38" y1="186" x2="130" y2="130" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" />
            <line x1="222" y1="186" x2="130" y2="130" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" />
            <line x1="38" y1="74" x2="130" y2="130" stroke="rgba(255,255,255,0.75)" strokeWidth="2.5" />
            <line x1="222" y1="74" x2="130" y2="130" stroke="rgba(255,255,255,0.75)" strokeWidth="2.5" />
            <line x1="130" y1="130" x2="130" y2="238" stroke="rgba(255,255,255,0.78)" strokeWidth="2.5" />
            {/* Inner translucent nested cube */}
            <polygon
              points="130,62 188,95 188,165 130,198 72,165 72,95"
              stroke="rgba(255,255,255,0.92)"
              strokeWidth="2.5"
              fill="rgba(246,242,235,0.16)"
            />
          </svg>
        </div>
      )}
    </div>
  );
}
