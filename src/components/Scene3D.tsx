import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { computeScrollPose } from '../utils/portfolioLogic';

interface Scene3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

function createBrushedMetalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const shade = 105 + Math.sin(y * 0.45) * 18 + Math.sin(y * 1.9) * 10;
      const clamped = Math.max(60, Math.min(200, Math.round(shade)));
      ctx.fillStyle = `rgb(${clamped},${clamped},${clamped})`;
      ctx.fillRect(0, y, 256, 1);
    }
    for (let i = 0; i < 420; i++) {
      const x = (i * 73) % 256;
      const y = (i * 41) % 256;
      const w = 18 + (i % 54);
      const alpha = 0.04 + (i % 5) * 0.015;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      ctx.fillRect(x, y, w, 1);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;
  return texture;
}

function createBeveledFrameGeometry(outerSize: number, innerSize: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const o = outerSize / 2;
  const r = outerSize * 0.08;
  shape.moveTo(-o + r, -o);
  shape.lineTo(o - r, -o);
  shape.quadraticCurveTo(o, -o, o, -o + r);
  shape.lineTo(o, o - r);
  shape.quadraticCurveTo(o, o, o - r, o);
  shape.lineTo(-o + r, o);
  shape.quadraticCurveTo(-o, o, -o, o - r);
  shape.lineTo(-o, -o + r);
  shape.quadraticCurveTo(-o, -o, -o + r, -o);

  const hole = new THREE.Path();
  const i = innerSize / 2;
  const hr = innerSize * 0.06;
  hole.moveTo(-i + hr, -i);
  hole.lineTo(i - hr, -i);
  hole.quadraticCurveTo(i, -i, i, -i + hr);
  hole.lineTo(i, i - hr);
  hole.quadraticCurveTo(i, i, i - hr, i);
  hole.lineTo(-i + hr, i);
  hole.quadraticCurveTo(-i, i, -i, i - hr);
  hole.lineTo(-i, -i + hr);
  hole.quadraticCurveTo(-i, -i, -i + hr, -i);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.035,
  });
  geo.center();
  return geo;
}

// Reusable scratch objects to keep render loop allocation-free
const _dummy = new THREE.Object3D();

export default function Scene3D({ scrollProgressRef }: Scene3DProps) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const container = canvasMountRef.current;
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
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x0a0a0c, 1);
    renderer.shadowMap.enabled = false;

    container.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('data-testid', 'hero-3d-canvas');
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0c);
    scene.fog = new THREE.FogExp2(0x0a0a0c, 0.068);

    const camera = new THREE.PerspectiveCamera(
      36,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      60,
    );
    camera.position.set(0, 0.25, 8.8);

    // Procedural studio environment reflection map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced warm/cool 3-point architectural studio lighting
    const hemiLight = new THREE.HemisphereLight(0xdce7ff, 0x101418, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.4);
    keyLight.position.set(6, 7, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x10b981, 1.9);
    rimLight.position.set(-6, 3, -5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x94a3b8, 0.9);
    fillLight.position.set(-5, -4, 4);
    scene.add(fillLight);

    // Procedural brushed metal micro-relief map
    const brushedMap = createBrushedMetalTexture();
    brushedMap.anisotropy = renderer.capabilities.getMaxAnisotropy();

    // Shared materials with clear roughness/metalness contrast
    const obsidianTitaniumMat = new THREE.MeshPhysicalMaterial({
      color: 0x1f2228,
      metalness: 0.92,
      roughness: 0.36,
      bumpMap: brushedMap,
      bumpScale: 0.015,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28,
    });

    const satinSteelMat = new THREE.MeshPhysicalMaterial({
      color: 0x6f7782,
      metalness: 0.95,
      roughness: 0.26,
      bumpMap: brushedMap,
      bumpScale: 0.01,
    });

    const emeraldAnodizedMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      metalness: 0.82,
      roughness: 0.22,
      emissive: 0x052e20,
      emissiveIntensity: 0.6,
    });

    const smokedGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x141820,
      metalness: 0.08,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: isSoftwareGl ? 0.42 : 0.62,
      transmission: isSoftwareGl ? 0 : 0.55,
      ior: 1.52,
      thickness: 0.4,
      depthWrite: false,
    });

    const corePrismMat = new THREE.MeshPhysicalMaterial({
      color: 0x262b33,
      metalness: 0.9,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      flatShading: true,
    });

    const wireMatSilver = new THREE.LineBasicMaterial({
      color: 0xa1a1aa,
      transparent: true,
      opacity: 0.26,
    });

    const wireMatEmerald = new THREE.LineBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.48,
    });

    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.85,
      roughness: 0.3,
    });

    // Composite 10-part Architectural Kinetic Sculpture
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [
      obsidianTitaniumMat,
      satinSteelMat,
      emeraldAnodizedMat,
      smokedGlassMat,
      corePrismMat,
      wireMatSilver,
      wireMatEmerald,
      nodeMat,
    ];

    // 1. Outer beveled architectural frame
    const outerFrameGeo = createBeveledFrameGeometry(3.2, 2.55, 0.14);
    geometriesToDispose.push(outerFrameGeo);
    const outerFrame = new THREE.Mesh(outerFrameGeo, obsidianTitaniumMat);
    rootGroup.add(outerFrame);

    // 2. Inner counter-rotating beveled frame
    const innerFrameGeo = createBeveledFrameGeometry(2.25, 1.72, 0.1);
    geometriesToDispose.push(innerFrameGeo);
    const innerFrame = new THREE.Mesh(innerFrameGeo, satinSteelMat);
    innerFrame.rotation.z = Math.PI / 8;
    rootGroup.add(innerFrame);

    // 3. Layered smoked-glass architectural slabs (explode gracefully with scroll)
    const slabGeo = new THREE.BoxGeometry(2.35, 1.48, 0.055);
    const slabEdgesGeo = new THREE.EdgesGeometry(slabGeo);
    geometriesToDispose.push(slabGeo, slabEdgesGeo);

    const slabsGroup = new THREE.Group();
    const slabMeshes: THREE.Group[] = [];
    const slabOffsets = [-0.62, -0.22, 0.22, 0.62];
    slabOffsets.forEach((zBase, idx) => {
      const holder = new THREE.Group();
      const mesh = new THREE.Mesh(slabGeo, smokedGlassMat);
      mesh.renderOrder = 2 + idx;
      const edge = new THREE.LineSegments(
        slabEdgesGeo,
        idx === 1 || idx === 2 ? wireMatEmerald : wireMatSilver,
      );
      holder.add(mesh);
      holder.add(edge);
      holder.position.set(0, 0, zBase);
      holder.rotation.z = (idx - 1.5) * 0.06;
      holder.scale.setScalar(1 - Math.abs(idx - 1.5) * 0.08);
      slabsGroup.add(holder);
      slabMeshes.push(holder);
    });
    rootGroup.add(slabsGroup);

    // 4. Core faceted dark-chrome icosahedral monolith
    const coreGeo = new THREE.IcosahedronGeometry(0.68, 0);
    const coreEdgeGeo = new THREE.EdgesGeometry(coreGeo);
    geometriesToDispose.push(coreGeo, coreEdgeGeo);
    const coreGroup = new THREE.Group();
    const coreMesh = new THREE.Mesh(coreGeo, corePrismMat);
    const coreWire = new THREE.LineSegments(coreEdgeGeo, wireMatEmerald);
    coreWire.scale.setScalar(1.04);
    coreGroup.add(coreMesh, coreWire);
    rootGroup.add(coreGroup);

    // 5. Dual thin precision orbital meridian rings
    const ringOuterGeo = new THREE.TorusGeometry(2.32, 0.018, 12, 96);
    const ringInnerGeo = new THREE.TorusGeometry(1.78, 0.014, 12, 80);
    geometriesToDispose.push(ringOuterGeo, ringInnerGeo);

    const ringOuter = new THREE.Mesh(ringOuterGeo, emeraldAnodizedMat);
    ringOuter.rotation.set(Math.PI * 0.36, 0.25, 0);
    rootGroup.add(ringOuter);

    const ringInner = new THREE.Mesh(ringInnerGeo, satinSteelMat);
    ringInner.rotation.set(-Math.PI * 0.28, -0.45, 0.2);
    rootGroup.add(ringInner);

    // 6. Architectural corner fastener pins anchored flush to the outer frame
    const nodeGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.24, 12);
    nodeGeo.rotateX(Math.PI / 2);
    geometriesToDispose.push(nodeGeo);
    const pinPositions: Array<[number, number, number]> = [
      [-1.44, 1.44, 0.0],
      [1.44, 1.44, 0.0],
      [-1.44, -1.44, 0.0],
      [1.44, -1.44, 0.0],
      [0, 1.44, 0.0],
      [0, -1.44, 0.0],
      [-1.44, 0, 0.0],
      [1.44, 0, 0.0],
    ];
    const nodeInstances = new THREE.InstancedMesh(nodeGeo, nodeMat, pinPositions.length);
    pinPositions.forEach(([x, y, z], i) => {
      _dummy.position.set(x, y, z);
      _dummy.scale.setScalar(1);
      _dummy.rotation.set(0, 0, 0);
      _dummy.updateMatrix();
      nodeInstances.setMatrixAt(i, _dummy.matrix);
    });
    nodeInstances.instanceMatrix.needsUpdate = true;
    nodeInstances.computeBoundingSphere();
    outerFrame.add(nodeInstances);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Current smoothly damped animation state
    let pointerX = 0;
    let pointerY = 0;
    let dampedPointerX = 0;
    let dampedPointerY = 0;

    const initialPose = computeScrollPose(
      scrollProgressRef.current,
      window.innerWidth < 1024,
    );
    const current = { ...initialPose };

    const applyPose = (elapsed: number, pose: typeof initialPose, px: number, py: number) => {
      rootGroup.position.set(pose.posX + px * 0.28, pose.posY + py * 0.18, pose.posZ);
      rootGroup.rotation.set(
        pose.rotX + py * 0.14 + Math.sin(elapsed * 0.35) * 0.04,
        pose.rotY + px * 0.22 + elapsed * 0.09,
        pose.rotZ + Math.cos(elapsed * 0.28) * 0.025,
      );
      rootGroup.scale.setScalar(pose.scale);

      innerFrame.rotation.z = Math.PI / 8 - elapsed * 0.12 - pose.explode * 0.45;
      innerFrame.rotation.x = Math.sin(elapsed * 0.4) * 0.1 + pose.explode * 0.2;

      coreGroup.rotation.y = -elapsed * 0.24;
      coreGroup.rotation.x = elapsed * 0.16;
      coreGroup.scale.setScalar(1 + pose.explode * 0.18);

      ringOuter.rotation.z = elapsed * 0.11;
      ringInner.rotation.z = -elapsed * 0.15;

      slabMeshes.forEach((holder, idx) => {
        const spread = slabOffsets[idx] * (1 + pose.explode * 1.45);
        holder.position.z = spread;
        holder.position.y = (idx - 1.5) * pose.explode * 0.28;
        holder.rotation.x = (idx - 1.5) * pose.explode * 0.14;
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerY = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (prefersReducedMotion) {
        const p = computeScrollPose(scrollProgressRef.current, w < 1024);
        applyPose(0, p, 0, 0);
        renderer.render(scene, camera);
      }
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setFallbackActive(true);
    };

    const onContextRestored = () => {
      setFallbackActive(false);
    };

    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);

    // Static frame immediately on mount
    applyPose(0, current, 0, 0);
    renderer.render(scene, camera);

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
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (sync && state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      const isMobile = window.innerWidth < 1024;
      const target = computeScrollPose(scrollProgressRef.current, isMobile);
      const lambda = isSoftwareGl ? 8.5 : 5.2;

      current.posX = THREE.MathUtils.damp(current.posX, target.posX, lambda, dt);
      current.posY = THREE.MathUtils.damp(current.posY, target.posY, lambda, dt);
      current.posZ = THREE.MathUtils.damp(current.posZ, target.posZ, lambda, dt);
      current.rotX = THREE.MathUtils.damp(current.rotX, target.rotX, lambda, dt);
      current.rotY = THREE.MathUtils.damp(current.rotY, target.rotY, lambda, dt);
      current.rotZ = THREE.MathUtils.damp(current.rotZ, target.rotZ, lambda, dt);
      current.explode = THREE.MathUtils.damp(current.explode, target.explode, lambda, dt);
      current.scale = THREE.MathUtils.damp(current.scale, target.scale, lambda, dt);

      dampedPointerX = THREE.MathUtils.damp(dampedPointerX, pointerX, 4.5, dt);
      dampedPointerY = THREE.MathUtils.damp(dampedPointerY, pointerY, 4.5, dt);

      applyPose(elapsed, current, dampedPointerX, dampedPointerY);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    // Reduced-motion users only re-render on scroll without continuous idle motion
    const onReducedScroll = () => {
      if (!prefersReducedMotion || disposed) return;
      const p = computeScrollPose(scrollProgressRef.current, window.innerWidth < 1024);
      applyPose(0, p, 0, 0);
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
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onReducedScroll);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      brushedMap.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle architectural grid texture behind the 3D scene */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)',
          backgroundSize: '88px 88px',
        }}
      />

      {/* WebGL mount container kept isolated from sibling DOM */}
      <div ref={canvasMountRef} className="absolute inset-0" />

      {/* Restrained fallback if WebGL is unavailable */}
      {fallbackActive && (
        <div className="absolute inset-0 flex items-center justify-end pr-[8%] opacity-40">
          <div className="h-[360px] w-[360px] rotate-12 rounded-3xl border border-white/15 bg-gradient-to-br from-[#10B981]/15 via-[#16161C]/60 to-transparent" />
        </div>
      )}

      {/* Subtle directional vignette ensuring high WCAG contrast for left-aligned copy */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0C]/82 via-[#0A0A0C]/35 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0C]/30 via-transparent to-[#0A0A0C]/85" />
    </div>
  );
}
