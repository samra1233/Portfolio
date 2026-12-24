import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

/**
 * Generates high-detail flocked mohair/wool micro-fiber bump & color textures
 * for the plush bob hair and knit black turtleneck sweater.
 */
function createFlockedFiberTextures(
  baseTone: number,
  fiberContrast: number,
  isKnitRib = false,
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    cCtx.fillStyle = `rgb(${baseTone},${baseTone},${baseTone})`;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#707070';
    bCtx.fillRect(0, 0, size, size);

    // Optional cozy knit ribbing for turtleneck & sweater
    if (isKnitRib) {
      for (let x = 0; x < size; x += 6) {
        const shade = Math.sin((x / size) * Math.PI * 42) * 18;
        const bVal = Math.max(40, Math.min(220, Math.round(125 + shade)));
        bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
        bCtx.fillRect(x, 0, 3, size);
      }
    }

    // Fine directional hair / wool micro-strands
    const strandCount = 2600;
    for (let i = 0; i < strandCount; i++) {
      // Deterministic pseudo-random distribution
      const h1 = Math.sin(i * 12.9898) * 43758.5453;
      const h2 = Math.sin(i * 78.233) * 43758.5453;
      const h3 = Math.sin(i * 39.425) * 43758.5453;
      const rx = h1 - Math.floor(h1);
      const ry = h2 - Math.floor(h2);
      const rz = h3 - Math.floor(h3);

      const x = rx * size;
      const y = ry * size;
      const angle = isKnitRib
        ? (rz - 0.5) * 1.8
        : Math.PI * 0.5 + (rz - 0.5) * 0.45;
      const len = isKnitRib ? 4 + rz * 7 : 6 + rz * 11;

      const dx = Math.cos(angle) * len;
      const dy = Math.sin(angle) * len;

      const lumDelta = (rz > 0.5 ? 1 : -0.6) * fiberContrast * (0.35 + (i % 5) * 0.12);
      const cVal = Math.max(4, Math.min(34, Math.round(baseTone + lumDelta)));
      cCtx.strokeStyle = `rgba(${cVal},${cVal},${cVal + 2},0.72)`;
      cCtx.lineWidth = 0.8 + (i % 3) * 0.35;
      cCtx.beginPath();
      cCtx.moveTo(x, y);
      cCtx.lineTo(x + dx, y + dy);
      cCtx.stroke();

      const bVal = rz > 0.38 ? Math.min(255, Math.round(145 + rz * 105)) : 70;
      bCtx.strokeStyle = `rgba(${bVal},${bVal},${bVal},0.72)`;
      bCtx.lineWidth = 0.9;
      bCtx.beginPath();
      bCtx.moveTo(x, y);
      bCtx.lineTo(x + dx, y + dy);
      bCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Generates the soft porcelain face texture aligned to a SphereGeometry with phiStart = -Math.PI/2
 * so u = 0.5 maps cleanly to the front (+Z) center of the face.
 */
function createFaceSkinTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Warm porcelain vinyl skin base
    const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
    baseGrad.addColorStop(0, '#F7DCD0');
    baseGrad.addColorStop(0.55, '#F5D6C8');
    baseGrad.addColorStop(1, '#E7BDB0');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle soft ambient shadow under the chin & lower jawline
    const chinGrad = ctx.createRadialGradient(w * 0.5, h * 0.72, 10, w * 0.5, h * 0.72, 155);
    chinGrad.addColorStop(0, 'rgba(198, 128, 115, 0.20)');
    chinGrad.addColorStop(1, 'rgba(198, 128, 115, 0)');
    ctx.fillStyle = chinGrad;
    ctx.fillRect(0, 0, w, h);

    // Soft rosy peach-coral cheek blushes (left & right of center u=0.5)
    const drawBlush = (cx: number, cy: number, rx: number, ry: number, alpha: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
      grad.addColorStop(0, `rgba(222, 112, 98, ${alpha})`);
      grad.addColorStop(0.55, `rgba(230, 134, 118, ${alpha * 0.48})`);
      grad.addColorStop(1, 'rgba(230, 134, 118, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    // Left cheek (viewer left) & Right cheek (viewer right)
    drawBlush(w * 0.415, h * 0.575, 36, 26, 0.55);
    drawBlush(w * 0.585, h * 0.575, 36, 26, 0.55);
    // Cute soft nose-bridge peach warmth
    drawBlush(w * 0.5, h * 0.535, 16, 12, 0.36);

    // Subtle delicate freckles / skin warmth on cheeks
    ctx.fillStyle = 'rgba(204, 102, 88, 0.24)';
    for (let i = 0; i < 24; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const sx = w * 0.5 + side * (32 + ((i * 13) % 24));
      const sy = h * 0.562 + ((i * 7) % 16) - 6;
      ctx.beginPath();
      ctx.arc(sx, sy, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Iconic tiny curved pouty frown mouth centered below nose
    ctx.strokeStyle = '#251514';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.628, 10, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();

    // Soft faint lip-shadow crease just below the tiny frown
    ctx.strokeStyle = 'rgba(182, 114, 104, 0.26)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.635, 7.5, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft grounding radial shadow beneath the character bust.
 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      12,
      size / 2,
      size / 2,
      size / 2,
    );
    grad.addColorStop(0, 'rgba(20, 4, 6, 0.48)');
    grad.addColorStop(0.55, 'rgba(20, 4, 6, 0.18)');
    grad.addColorStop(1, 'rgba(20, 4, 6, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a rich dark espresso surface texture with a delicate golden crema ring and swirl.
 */
function createCoffeeSurfaceTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, size * 0.5);
    grad.addColorStop(0, '#1D0C07');
    grad.addColorStop(0.58, '#2C140C');
    grad.addColorStop(0.84, '#6E3E22');
    grad.addColorStop(0.95, '#B27A49');
    grad.addColorStop(1, '#58301B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle delicate crema latte-art heart / swirl
    ctx.strokeStyle = 'rgba(235, 206, 174, 0.42)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx - 12, cy - 6, 18, Math.PI * 0.7, Math.PI * 2.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 12, cy - 6, 18, Math.PI * 0.9, Math.PI * 2.3);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft organic wisp texture for rising coffee steam sprites.
 */
function createSteamTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.5,
      4,
      size * 0.5,
      size * 0.5,
      size * 0.48,
    );
    grad.addColorStop(0, 'rgba(255, 248, 238, 0.62)');
    grad.addColorStop(0.42, 'rgba(246, 242, 235, 0.28)');
    grad.addColorStop(0.75, 'rgba(246, 242, 235, 0.08)');
    grad.addColorStop(1, 'rgba(246, 242, 235, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Reusable scratch math objects (zero allocations inside render loop)
const _upAxis = new THREE.Vector3(0, 1, 0);
const _elbowWorld = new THREE.Vector3();
const _wristTarget = new THREE.Vector3();
const _forearmVec = new THREE.Vector3();
const _forearmMid = new THREE.Vector3();
const _cupLocalGrip = new THREE.Vector3(0.20, -0.032, 0.035);
const _cupRimLocal = new THREE.Vector3(0, 0.20, 0);
const _cupRimPos = new THREE.Vector3();
const _cupEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const _cupQuat = new THREE.Quaternion();
const _armQuat = new THREE.Quaternion();
const _wristWorldPos = new THREE.Vector3();
const _tmpVec = new THREE.Vector3();

function smoothStep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Builds one cat-eye sunglasses rim geometry (with inner lens cutout) using ExtrudeGeometry.
 */
function createCatEyeRimGeometry(isRightSide: boolean): THREE.ExtrudeGeometry {
  const s = isRightSide ? 1 : -1;
  const shape = new THREE.Shape();

  // Outer sculpted cat-eye frame contour (upswept outer corner)
  shape.moveTo(s * 0.05, 0.04);
  shape.bezierCurveTo(s * 0.14, 0.14, s * 0.34, 0.19, s * 0.48, 0.16);
  shape.bezierCurveTo(s * 0.54, 0.15, s * 0.55, 0.07, s * 0.51, -0.04);
  shape.bezierCurveTo(s * 0.45, -0.17, s * 0.28, -0.22, s * 0.14, -0.17);
  shape.bezierCurveTo(s * 0.06, -0.14, s * 0.03, -0.04, s * 0.05, 0.04);

  // Inner lens aperture hole
  const hole = new THREE.Path();
  hole.moveTo(s * 0.11, 0.01);
  hole.bezierCurveTo(s * 0.17, 0.08, s * 0.33, 0.12, s * 0.43, 0.10);
  hole.bezierCurveTo(s * 0.46, 0.08, s * 0.46, 0.01, s * 0.43, -0.05);
  hole.bezierCurveTo(s * 0.38, -0.13, s * 0.26, -0.15, s * 0.17, -0.12);
  hole.bezierCurveTo(s * 0.10, -0.09, s * 0.09, -0.02, s * 0.11, 0.01);

  if (isRightSide) {
    shape.holes.push(hole);
  } else {
    // Keep winding consistent for mirrored left eye
    const mirrored = new THREE.Path(hole.getPoints(32).reverse());
    shape.holes.push(mirrored);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 4,
    curveSegments: 24,
  });
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the cat-eye tinted glass lens shape matching the inner frame aperture.
 */
function createCatEyeLensGeometry(isRightSide: boolean): THREE.ExtrudeGeometry {
  const s = isRightSide ? 1 : -1;
  const shape = new THREE.Shape();
  shape.moveTo(s * 0.10, 0.01);
  shape.bezierCurveTo(s * 0.17, 0.09, s * 0.34, 0.13, s * 0.44, 0.11);
  shape.bezierCurveTo(s * 0.48, 0.09, s * 0.48, 0.01, s * 0.44, -0.06);
  shape.bezierCurveTo(s * 0.39, -0.14, s * 0.26, -0.16, s * 0.16, -0.13);
  shape.bezierCurveTo(s * 0.09, -0.10, s * 0.08, -0.02, s * 0.10, 0.01);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 20,
  });
  geo.computeVertexNormals();
  return geo;
}

export interface HeroFallState {
  amount: number;
  vel: number;
  side: number;
}

export type CoffeeSipState = 'idle' | 'lifting' | 'sipping' | 'lowering';

export interface HeroGlassCubeProps {
  travelNormRef?: MutableRefObject<number>;
  isHoveredRef?: MutableRefObject<boolean>;
  fallRef?: MutableRefObject<HeroFallState>;
  onCoffeeStateChange?: (state: CoffeeSipState) => void;
}

export default function HeroGlassCube({
  travelNormRef,
  isHoveredRef,
  fallRef,
  onCoffeeStateChange,
}: HeroGlassCubeProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onCoffeeStateChangeRef = useRef(onCoffeeStateChange);
  onCoffeeStateChangeRef.current = onCoffeeStateChange;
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
        antialias: !isSoftwareGl,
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
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('data-testid', 'editorial-character-canvas');
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const scene = new THREE.Scene();

    // Eye-level studio portrait framing
    const camera = new THREE.PerspectiveCamera(27, width / height, 0.1, 40);
    camera.position.set(0, 0.08, 8.2);
    camera.lookAt(0, -0.04, 0);

    // Studio environment reflections for vinyl skin, acetate sunglasses & gold earring
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Soft toy-studio 3-point lighting matching the crisp rim halo on hair & knitwear
    const hemi = new THREE.HemisphereLight(0xfff5ec, 0x5c0a0d, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff8f1, 2.05);
    keyLight.position.set(-3.6, 5.2, 5.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -2.5;
      keyLight.shadow.camera.right = 2.5;
      keyLight.shadow.camera.top = 2.5;
      keyLight.shadow.camera.bottom = -2.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    // Cool crisp back-rim lights to sculpt subtle edges without washing black into grey
    const rimLeft = new THREE.DirectionalLight(0xeef3ff, 0.9);
    rimLeft.position.set(-5.2, 3.4, -3.2);
    scene.add(rimLeft);

    const rimRight = new THREE.DirectionalLight(0xeef3ff, 0.85);
    rimRight.position.set(5.2, 3.2, -3.0);
    scene.add(rimRight);

    const crimsonBounce = new THREE.DirectionalLight(0xb82226, 0.65);
    crimsonBounce.position.set(0.4, -4.6, 3.0);
    scene.add(crimsonBounce);

    if (!isSoftwareGl && window.innerWidth >= 768) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xfff7ee, 1.8, 3.4, 2.4);
      softbox.position.set(-2.6, 2.6, 4.2);
      softbox.lookAt(0, 0.1, 0);
      scene.add(softbox);
    }

    // Procedural Textures (deep jet-black hair & knitwear)
    const hairTextures = createFlockedFiberTextures(13, 8, false);
    hairTextures.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    hairTextures.bumpMap.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const knitTextures = createFlockedFiberTextures(14, 9, true);
    knitTextures.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    knitTextures.bumpMap.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const faceTex = createFaceSkinTexture();
    faceTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const shadowTex = createContactShadowTexture();
    const coffeeSurfaceTex = createCoffeeSurfaceTexture();
    coffeeSurfaceTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const steamTex = createSteamTexture();

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    // Materials
    const faceSkinMat = new THREE.MeshPhysicalMaterial({
      map: faceTex,
      roughness: 0.56,
      metalness: 0.0,
      clearcoat: 0.08,
      clearcoatRoughness: 0.55,
      sheen: 0.25,
      sheenRoughness: 0.75,
      sheenColor: new THREE.Color(0xffb5a3),
    });

    const plainSkinMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4cfc0,
      roughness: 0.55,
      metalness: 0.0,
      sheen: 0.25,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color(0xffb5a3),
    });

    const noseSkinMat = new THREE.MeshPhysicalMaterial({
      color: 0xefbca8,
      roughness: 0.52,
      metalness: 0.0,
      sheen: 0.35,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color(0xff9b85),
    });

    // Flocked jet-black hair with restrained rim sheen
    const bobHairMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: hairTextures.map,
      bumpMap: hairTextures.bumpMap,
      bumpScale: 0.032,
      roughness: 0.92,
      metalness: 0.0,
      sheen: 0.22,
      sheenRoughness: 0.78,
      sheenColor: new THREE.Color(0x282b34),
      envMapIntensity: 0.15,
      side: THREE.DoubleSide,
    });

    // Fuzzy ribbed jet-black turtleneck sweater
    const knitSweaterMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: knitTextures.map,
      bumpMap: knitTextures.bumpMap,
      bumpScale: 0.036,
      roughness: 0.94,
      metalness: 0.0,
      sheen: 0.2,
      sheenRoughness: 0.8,
      sheenColor: new THREE.Color(0x252830),
      envMapIntensity: 0.14,
    });

    // Glossy jet-black acetate cat-eye sunglasses frame
    const glassesFrameMat = new THREE.MeshPhysicalMaterial({
      color: 0x070709,
      roughness: 0.12,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.65,
    });

    // Dark obsidian-tinted glass lenses
    const glassesLensMat = new THREE.MeshPhysicalMaterial({
      color: 0x090504,
      roughness: 0.04,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 2.0,
    });

    const silverTempleMat = new THREE.MeshStandardMaterial({
      color: 0xd4d8df,
      metalness: 0.94,
      roughness: 0.18,
      envMapIntensity: 1.7,
    });

    const goldEarringMat = new THREE.MeshStandardMaterial({
      color: 0xeac069,
      metalness: 0.96,
      roughness: 0.18,
      envMapIntensity: 1.9,
    });

    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });

    // Warm cream ceramic mug material (strong figure-ground contrast on crimson background)
    const mugCeramicMat = new THREE.MeshPhysicalMaterial({
      color: 0xf6f0e6,
      roughness: 0.36,
      metalness: 0.0,
      clearcoat: 0.34,
      clearcoatRoughness: 0.24,
      envMapIntensity: 0.9,
      side: THREE.DoubleSide,
    });

    // Dark espresso-brown matte grip sleeve (pops against cream SAMRA RAZZAQ letters too)
    const mugSleeveMat = new THREE.MeshStandardMaterial({
      color: 0x3a2016,
      roughness: 0.88,
      metalness: 0.0,
      envMapIntensity: 0.25,
    });

    // Glossy liquid espresso surface with delicate crema swirl
    const coffeeLiquidMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: coffeeSurfaceTex,
      roughness: 0.08,
      metalness: 0.02,
      clearcoat: 0.95,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.4,
    });

    materials.push(
      faceSkinMat,
      plainSkinMat,
      noseSkinMat,
      bobHairMat,
      knitSweaterMat,
      glassesFrameMat,
      glassesLensMat,
      silverTempleMat,
      goldEarringMat,
      shadowPlaneMat,
      mugCeramicMat,
      mugSleeveMat,
      coffeeLiquidMat,
    );

    // =========================================================================
    // SCULPTED 3D CHARACTER BUST ASSEMBLY
    // =========================================================================
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Torso & Crossed Arms Group (subtle breathing & counter-sway)
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, -0.58, 0);
    rootGroup.add(torsoGroup);

    // Sculpted turtleneck bust silhouette via LatheGeometry
    const bustPoints = [
      new THREE.Vector2(0.0, -0.96),
      new THREE.Vector2(0.56, -0.96),
      new THREE.Vector2(0.58, -0.70),
      new THREE.Vector2(0.54, -0.36),
      new THREE.Vector2(0.42, -0.14),
      new THREE.Vector2(0.24, -0.02),
      new THREE.Vector2(0.23, 0.20),
      new THREE.Vector2(0.245, 0.27),
      new THREE.Vector2(0.20, 0.30),
      new THREE.Vector2(0.0, 0.30),
    ];
    const torsoGeo = new THREE.LatheGeometry(bustPoints, 40);
    // Flatten slightly front-to-back for natural shoulder/chest proportions
    torsoGeo.scale(1.06, 1.0, 0.80);
    torsoGeo.computeVertexNormals();
    geometries.push(torsoGeo);

    const torsoMesh = new THREE.Mesh(torsoGeo, knitSweaterMat);
    torsoMesh.castShadow = !isSoftwareGl;
    torsoMesh.receiveShadow = !isSoftwareGl;
    torsoGroup.add(torsoMesh);

    // Plush rolled turtleneck rib collar rings
    const collarGeo = new THREE.TorusGeometry(0.22, 0.068, 16, 36);
    collarGeo.rotateX(Math.PI / 2);
    geometries.push(collarGeo);
    const collarMesh = new THREE.Mesh(collarGeo, knitSweaterMat);
    collarMesh.position.set(0, 0.14, 0);
    collarMesh.scale.set(1.04, 1.25, 0.94);
    torsoGroup.add(collarMesh);

    // Crossed Arms Assembly (pivots gently during breathing)
    const armsGroup = new THREE.Group();
    armsGroup.position.set(0, -0.18, 0.05);
    torsoGroup.add(armsGroup);

    // Left Arm (viewer left — sweeps casually down and rests across waist)
    const leftArmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.46, -0.04, -0.03),
      new THREE.Vector3(-0.66, -0.28, 0.08),
      new THREE.Vector3(-0.60, -0.50, 0.26),
      new THREE.Vector3(-0.22, -0.50, 0.44),
      new THREE.Vector3(0.14, -0.47, 0.45),
    ]);
    const leftArmGeo = new THREE.TubeGeometry(leftArmCurve, 32, 0.145, 16, false);
    geometries.push(leftArmGeo);
    const leftArmMesh = new THREE.Mesh(leftArmGeo, knitSweaterMat);
    leftArmMesh.castShadow = !isSoftwareGl;
    armsGroup.add(leftArmMesh);

    // Cute rounded wrist cuff & porcelain hand resting on waist
    const cuffGeo = new THREE.TorusGeometry(0.125, 0.035, 12, 24);
    geometries.push(cuffGeo);
    const handGeo = new THREE.SphereGeometry(0.115, 20, 16);
    handGeo.scale(1.15, 0.72, 0.78);
    geometries.push(handGeo);

    const leftCuff = new THREE.Mesh(cuffGeo, knitSweaterMat);
    leftCuff.position.set(0.14, -0.47, 0.44);
    leftCuff.rotation.y = Math.PI / 2;
    armsGroup.add(leftCuff);

    const leftHand = new THREE.Mesh(handGeo, plainSkinMat);
    leftHand.position.set(0.24, -0.47, 0.42);
    leftHand.rotation.z = -0.14;
    armsGroup.add(leftHand);

    // Right Coffee Arm Assembly (replaces crossed right arm so character strictly has 2 arms)
    // Upper arm from right shoulder to articulated elbow, updated dynamically with forearm -> mug
    const upperArmGeo = new THREE.CapsuleGeometry(0.132, 0.34, 10, 18);
    const elbowGeo = new THREE.SphereGeometry(0.138, 18, 16);
    const forearmGeo = new THREE.CylinderGeometry(0.116, 0.132, 1.0, 18);
    geometries.push(upperArmGeo, elbowGeo, forearmGeo);

    const rightUpperArmMesh = new THREE.Mesh(upperArmGeo, knitSweaterMat);
    rightUpperArmMesh.castShadow = !isSoftwareGl;
    rootGroup.add(rightUpperArmMesh);

    const rightElbowMesh = new THREE.Mesh(elbowGeo, knitSweaterMat);
    rightElbowMesh.castShadow = !isSoftwareGl;
    rootGroup.add(rightElbowMesh);

    const rightForearmMesh = new THREE.Mesh(forearmGeo, knitSweaterMat);
    rightForearmMesh.castShadow = !isSoftwareGl;
    rootGroup.add(rightForearmMesh);

    const coffeeCuffMesh = new THREE.Mesh(cuffGeo, knitSweaterMat);
    coffeeCuffMesh.scale.setScalar(0.95);
    rootGroup.add(coffeeCuffMesh);

    // Composite 3D Ceramic Coffee Mug Group (pivoted at cup center for crisp lip-tilt rotation)
    const coffeeCupGroup = new THREE.Group();
    coffeeCupGroup.scale.setScalar(1.38);
    rootGroup.add(coffeeCupGroup);

    // 1. Hollow thick-walled cream ceramic mug body via LatheGeometry
    const mugProfile = [
      new THREE.Vector2(0.0, -0.14),
      new THREE.Vector2(0.088, -0.14),
      new THREE.Vector2(0.102, -0.125),
      new THREE.Vector2(0.124, 0.118),
      new THREE.Vector2(0.128, 0.136),
      new THREE.Vector2(0.118, 0.144),
      new THREE.Vector2(0.108, 0.136),
      new THREE.Vector2(0.102, 0.095),
      new THREE.Vector2(0.0, 0.095),
    ];
    const mugBodyGeo = new THREE.LatheGeometry(mugProfile, 36);
    mugBodyGeo.computeVertexNormals();
    geometries.push(mugBodyGeo);
    const mugBodyMesh = new THREE.Mesh(mugBodyGeo, mugCeramicMat);
    mugBodyMesh.castShadow = !isSoftwareGl;
    mugBodyMesh.receiveShadow = !isSoftwareGl;
    coffeeCupGroup.add(mugBodyMesh);

    // 2. Matte espresso-brown grip sleeve band around midsection (subtle roughness contrast)
    const mugSleeveGeo = new THREE.CylinderGeometry(0.1225, 0.112, 0.115, 32, 1, true);
    geometries.push(mugSleeveGeo);
    const mugSleeveMesh = new THREE.Mesh(mugSleeveGeo, mugSleeveMat);
    mugSleeveMesh.position.set(0, -0.012, 0);
    coffeeCupGroup.add(mugSleeveMesh);

    // 3. Delicate brushed gold rim band matching her dangling left earring
    const mugRimGeo = new THREE.TorusGeometry(0.122, 0.0085, 10, 36);
    mugRimGeo.rotateX(Math.PI / 2);
    geometries.push(mugRimGeo);
    const mugRimMesh = new THREE.Mesh(mugRimGeo, goldEarringMat);
    mugRimMesh.position.set(0, 0.138, 0);
    coffeeCupGroup.add(mugRimMesh);

    // 4. Glossy dark espresso liquid surface with crema swirl inside the mug
    const coffeeLiquidGeo = new THREE.CircleGeometry(0.104, 32);
    coffeeLiquidGeo.rotateX(-Math.PI / 2);
    geometries.push(coffeeLiquidGeo);
    const coffeeLiquidMesh = new THREE.Mesh(coffeeLiquidGeo, coffeeLiquidMat);
    coffeeLiquidMesh.position.set(0, 0.112, 0);
    coffeeCupGroup.add(coffeeLiquidMesh);

    // 5. Sculpted ceramic C-handle on the outer right (+X) side
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.116, 0.072, 0),
      new THREE.Vector3(0.195, 0.068, 0),
      new THREE.Vector3(0.205, -0.018, 0),
      new THREE.Vector3(0.180, -0.088, 0),
      new THREE.Vector3(0.104, -0.084, 0),
    ]);
    const mugHandleGeo = new THREE.TubeGeometry(handleCurve, 24, 0.019, 12, false);
    geometries.push(mugHandleGeo);
    const mugHandleMesh = new THREE.Mesh(mugHandleGeo, mugCeramicMat);
    mugHandleMesh.castShadow = !isSoftwareGl;
    coffeeCupGroup.add(mugHandleMesh);

    // 6. Subtle gold base foot ring for luxury tabletop ceramic craft
    const mugFootGeo = new THREE.TorusGeometry(0.094, 0.007, 8, 32);
    mugFootGeo.rotateX(Math.PI / 2);
    geometries.push(mugFootGeo);
    const mugFootMesh = new THREE.Mesh(mugFootGeo, goldEarringMat);
    mugFootMesh.position.set(0, -0.132, 0);
    coffeeCupGroup.add(mugFootMesh);

    // 7. Porcelain hand & thumb curled cleanly around the mug handle & side
    const palmGeo = new THREE.SphereGeometry(0.088, 18, 14);
    palmGeo.scale(0.86, 0.92, 0.96);
    const fingerGeo = new THREE.CapsuleGeometry(0.022, 0.065, 6, 12);
    const thumbGeo = new THREE.CapsuleGeometry(0.022, 0.052, 6, 12);
    geometries.push(palmGeo, fingerGeo, thumbGeo);

    const cupHandGroup = new THREE.Group();
    cupHandGroup.position.set(0.155, -0.02, 0.032);
    coffeeCupGroup.add(cupHandGroup);

    const cupPalm = new THREE.Mesh(palmGeo, plainSkinMat);
    cupPalm.rotation.z = 0.22;
    cupHandGroup.add(cupPalm);

    // Two delicate peeking curled fingers hugging the front side of the sleeve
    [-0.022, 0.026].forEach((fy, idx) => {
      const fMesh = new THREE.Mesh(fingerGeo, plainSkinMat);
      fMesh.position.set(-0.072, fy, 0.062 - idx * 0.008);
      fMesh.rotation.set(0.18, 0.35, Math.PI * 0.48);
      cupHandGroup.add(fMesh);
    });

    const cupThumb = new THREE.Mesh(thumbGeo, plainSkinMat);
    cupThumb.position.set(-0.02, 0.068, 0.042);
    cupThumb.rotation.set(0.28, -0.2, 0.55);
    cupHandGroup.add(cupThumb);

    // 8. Animated Steam Wisps rising cleanly in rootGroup Y from the cup rim
    interface SteamWisp {
      sprite: THREE.Sprite;
      mat: THREE.SpriteMaterial;
      phaseOffset: number;
      driftFreq: number;
      driftAmp: number;
    }
    const steamWisps: SteamWisp[] = [];
    for (let i = 0; i < 4; i++) {
      const sMat = new THREE.SpriteMaterial({
        map: steamTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      materials.push(sMat);
      const sprite = new THREE.Sprite(sMat);
      sprite.scale.set(0.18, 0.24, 1);
      rootGroup.add(sprite);
      steamWisps.push({
        sprite,
        mat: sMat,
        phaseOffset: i * 0.25,
        driftFreq: 2.1 + i * 0.45,
        driftAmp: 0.036 + (i % 2) * 0.018,
      });
    }

    // 2. Articulated Head Pivot (independent sassy tilt & cursor look-tracking)
    const headPivot = new THREE.Group();
    headPivot.position.set(0, -0.25, 0);
    rootGroup.add(headPivot);

    const HEAD_Y = 0.62;

    // Smooth Chubby Porcelain Head (phiStart = -PI/2 guarantees u=0.5 faces +Z front!)
    const headGeo = new THREE.SphereGeometry(0.73, 48, 40, -Math.PI / 2, Math.PI * 2);
    headGeo.scale(1.06, 0.94, 0.98);
    headGeo.computeVertexNormals();
    geometries.push(headGeo);

    const headMesh = new THREE.Mesh(headGeo, faceSkinMat);
    headMesh.position.set(0, HEAD_Y, 0);
    headMesh.castShadow = !isSoftwareGl;
    headMesh.receiveShadow = !isSoftwareGl;
    headPivot.add(headMesh);

    // Tiny Cute Sculpted Button Nose
    const noseGeo = new THREE.SphereGeometry(0.088, 24, 18);
    noseGeo.scale(1.05, 0.88, 1.08);
    geometries.push(noseGeo);
    const noseMesh = new THREE.Mesh(noseGeo, noseSkinMat);
    noseMesh.position.set(0, HEAD_Y - 0.04, 0.715);
    headPivot.add(noseMesh);

    // Sculpted Left & Right Ears
    const earGeo = new THREE.SphereGeometry(0.165, 22, 18);
    earGeo.scale(0.58, 1.08, 0.78);
    geometries.push(earGeo);

    const leftEar = new THREE.Mesh(earGeo, plainSkinMat);
    leftEar.position.set(-0.74, HEAD_Y - 0.07, -0.02);
    leftEar.rotation.set(0, 0.12, 0.18);
    headPivot.add(leftEar);

    const rightEar = new THREE.Mesh(earGeo, plainSkinMat);
    rightEar.position.set(0.74, HEAD_Y - 0.07, -0.02);
    rightEar.rotation.set(0, -0.12, -0.18);
    headPivot.add(rightEar);

    // Dangling Gold Earring on Left Ear (viewer's left, matching photo!)
    const earringPivot = new THREE.Group();
    earringPivot.position.set(-0.76, HEAD_Y - 0.21, 0.01);
    headPivot.add(earringPivot);

    const studGeo = new THREE.SphereGeometry(0.022, 12, 12);
    const linkGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.13, 10);
    const charmGeo = new THREE.TorusGeometry(0.022, 0.007, 8, 18);
    geometries.push(studGeo, linkGeo, charmGeo);

    const studMesh = new THREE.Mesh(studGeo, goldEarringMat);
    earringPivot.add(studMesh);

    const dropBar = new THREE.Mesh(linkGeo, goldEarringMat);
    dropBar.position.set(0, -0.075, 0);
    earringPivot.add(dropBar);

    const dropCharm = new THREE.Mesh(charmGeo, goldEarringMat);
    dropCharm.position.set(0, -0.155, 0);
    dropCharm.scale.set(0.82, 1.18, 1.0);
    earringPivot.add(dropCharm);

    // 3. Signature Glossy Cat-Eye Sunglasses
    const glassesGroup = new THREE.Group();
    glassesGroup.position.set(0, HEAD_Y + 0.07, 0.72);
    headPivot.add(glassesGroup);

    const leftRimGeo = createCatEyeRimGeometry(false);
    const rightRimGeo = createCatEyeRimGeometry(true);
    const leftLensGeo = createCatEyeLensGeometry(false);
    const rightLensGeo = createCatEyeLensGeometry(true);
    geometries.push(leftRimGeo, rightRimGeo, leftLensGeo, rightLensGeo);

    const leftRim = new THREE.Mesh(leftRimGeo, glassesFrameMat);
    leftRim.position.set(-0.02, 0, 0);
    leftRim.rotation.y = -0.14;
    glassesGroup.add(leftRim);

    const rightRim = new THREE.Mesh(rightRimGeo, glassesFrameMat);
    rightRim.position.set(0.02, 0, 0);
    rightRim.rotation.y = 0.14;
    glassesGroup.add(rightRim);

    const leftLens = new THREE.Mesh(leftLensGeo, glassesLensMat);
    leftLens.position.set(-0.02, 0, 0.014);
    leftLens.rotation.y = -0.14;
    glassesGroup.add(leftLens);

    const rightLens = new THREE.Mesh(rightLensGeo, glassesLensMat);
    rightLens.position.set(0.02, 0, 0.014);
    rightLens.rotation.y = 0.14;
    glassesGroup.add(rightLens);

    // Sculpted Nose Bridge connecting left & right cat-eye frames
    const bridgeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08, 0.03, 0.025),
      new THREE.Vector3(0, 0.048, 0.036),
      new THREE.Vector3(0.08, 0.03, 0.025),
    ]);
    const bridgeGeo = new THREE.TubeGeometry(bridgeCurve, 12, 0.028, 10, false);
    geometries.push(bridgeGeo);
    const bridgeMesh = new THREE.Mesh(bridgeGeo, glassesFrameMat);
    glassesGroup.add(bridgeMesh);

    // Temple Arms + Silver Metallic Hinge Accents
    const templeGeo = new THREE.BoxGeometry(0.04, 0.065, 0.62);
    const hingePlateGeo = new THREE.BoxGeometry(0.045, 0.055, 0.14);
    geometries.push(templeGeo, hingePlateGeo);

    [-1, 1].forEach((side) => {
      const temple = new THREE.Mesh(templeGeo, glassesFrameMat);
      temple.position.set(side * 0.56, 0.10, -0.34);
      temple.rotation.y = side * -0.12;
      glassesGroup.add(temple);

      const silverAccent = new THREE.Mesh(hingePlateGeo, silverTempleMat);
      silverAccent.position.set(side * 0.535, 0.10, -0.10);
      silverAccent.rotation.y = side * -0.12;
      glassesGroup.add(silverAccent);
    });

    // 4. Plush Flocked Black Bob Hair with Chunky Curtain Bangs
    const hairGroup = new THREE.Group();
    hairGroup.position.set(0, HEAD_Y, 0);
    headPivot.add(hairGroup);

    // Main outer bob crown & sides (wide front opening framing cheeks, ears & sunglasses)
    const bobDomeGeo = new THREE.SphereGeometry(
      0.92,
      44,
      36,
      Math.PI * 0.37,
      Math.PI * 1.26,
      0,
      Math.PI * 0.78,
    );
    // Slight bell-shaped bob silhouette curving inward near the jawline
    const bobPos = bobDomeGeo.attributes.position;
    for (let i = 0; i < bobPos.count; i++) {
      let x = bobPos.getX(i);
      let y = bobPos.getY(i);
      let z = bobPos.getZ(i);

      // Push top & back slightly outward for plush volume, tuck lower hem inward
      if (y < -0.12) {
        const tuck = Math.min(1, (-0.12 - y) / 0.55);
        x *= 1 - tuck * 0.10;
        z *= 1 - tuck * 0.08;
      }
      // Subtle wider bob flare around mid-cheek height
      const midFlare = Math.exp(-Math.pow((y + 0.05) / 0.45, 2)) * 0.07;
      x *= 1.04 + midFlare;
      y *= 1.02;
      z *= 0.96;

      bobPos.setXYZ(i, x, y, z);
    }
    bobPos.needsUpdate = true;
    bobDomeGeo.computeVertexNormals();
    geometries.push(bobDomeGeo);

    const bobDomeMesh = new THREE.Mesh(bobDomeGeo, bobHairMat);
    bobDomeMesh.rotation.y = Math.PI * 0.5;
    bobDomeMesh.position.set(0, 0.04, -0.08);
    bobDomeMesh.castShadow = !isSoftwareGl;
    hairGroup.add(bobDomeMesh);

    // Upper Crown Cap closing the top of the bob seamlessly
    const crownCapGeo = new THREE.SphereGeometry(0.90, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.44);
    crownCapGeo.scale(1.06, 0.96, 1.02);
    geometries.push(crownCapGeo);
    const crownCapMesh = new THREE.Mesh(crownCapGeo, bobHairMat);
    crownCapMesh.position.set(0, 0.08, -0.04);
    hairGroup.add(crownCapMesh);

    // Left & Right Curved Bob Side Curtains (left curtain tucked behind ear so earring peeks cleanly)
    const leftCurtainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.56, 0.50, 0.02),
      new THREE.Vector3(-0.88, 0.10, -0.22),
      new THREE.Vector3(-0.86, -0.28, -0.20),
      new THREE.Vector3(-0.62, -0.45, -0.06),
    ]);
    const leftCurtainGeo = new THREE.TubeGeometry(leftCurtainCurve, 24, 0.20, 16, false);
    geometries.push(leftCurtainGeo);
    const leftCurtain = new THREE.Mesh(leftCurtainGeo, bobHairMat);
    hairGroup.add(leftCurtain);

    const rightCurtainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.56, 0.50, 0.06),
      new THREE.Vector3(0.88, 0.10, -0.10),
      new THREE.Vector3(0.86, -0.28, -0.08),
      new THREE.Vector3(0.62, -0.45, 0.04),
    ]);
    const rightCurtainGeo = new THREE.TubeGeometry(rightCurtainCurve, 24, 0.21, 16, false);
    geometries.push(rightCurtainGeo);
    const rightCurtain = new THREE.Mesh(rightCurtainGeo, bobHairMat);
    hairGroup.add(rightCurtain);

    // Soft Rounded End Caps for Left & Right Bob Hem
    const hemCapGeo = new THREE.SphereGeometry(0.205, 18, 16);
    geometries.push(hemCapGeo);
    const leftHemCap = new THREE.Mesh(hemCapGeo, bobHairMat);
    leftHemCap.position.set(-0.62, -0.45, -0.06);
    hairGroup.add(leftHemCap);
    const rightHemCap = new THREE.Mesh(hemCapGeo, bobHairMat);
    rightHemCap.position.set(0.62, -0.45, 0.04);
    hairGroup.add(rightHemCap);

    // 5 Chunky Sculpted Plush Bang Locks sweeping across the forehead
    const bangSpecs = [
      { x: -0.50, y: 0.44, z: 0.56, r: 0.175, len: 0.40, rz: 0.20, rx: -0.26 },
      { x: -0.26, y: 0.49, z: 0.67, r: 0.195, len: 0.42, rz: 0.08, rx: -0.22 },
      { x: 0.01, y: 0.51, z: 0.71, r: 0.205, len: 0.42, rz: 0.0, rx: -0.20 },
      { x: 0.27, y: 0.49, z: 0.67, r: 0.195, len: 0.42, rz: -0.08, rx: -0.22 },
      { x: 0.50, y: 0.44, z: 0.56, r: 0.175, len: 0.40, rz: -0.20, rx: -0.26 },
    ];
    bangSpecs.forEach((b) => {
      const bangGeo = new THREE.CapsuleGeometry(b.r, b.len, 10, 18);
      bangGeo.scale(1.06, 1.0, 0.74);
      geometries.push(bangGeo);
      const bangMesh = new THREE.Mesh(bangGeo, bobHairMat);
      bangMesh.position.set(b.x, b.y, b.z);
      bangMesh.rotation.set(b.rx, 0, b.rz);
      bangMesh.castShadow = !isSoftwareGl;
      hairGroup.add(bangMesh);
    });

    // 5. Soft Grounding Shadow below the bust
    const shadowGeo = new THREE.PlaneGeometry(2.8, 2.2);
    shadowGeo.rotateX(-Math.PI / 2);
    geometries.push(shadowGeo);
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowPlaneMat);
    shadowMesh.position.set(0, -1.60, 0);
    rootGroup.add(shadowMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer + Scroll + Character Articulation State
    let targetPx = 0;
    let targetPy = 0;
    let currentPx = 0;
    let currentPy = 0;
    let targetScroll = 0;
    let currentScroll = 0;
    let prevHeadZ = 0;
    let prevTravelNorm = travelNormRef?.current ?? 0.5;
    let travelVel = 0;
    let hoverMix = 0;
    let fallMix = 0;
    let earringAngle = 0;
    let earringVel = 0;

    // Coffee-drinking autonomous + hover-triggered state machine
    let sipCycleState: 'idle' | 'lifting' | 'sipping' | 'lowering' = 'idle';
    let sipStateTimer = 0;
    let nextSipDelay = 1.6; // First charming sip shortly after page load
    let sipAmount = 0;
    let sipTiltAmount = 0;
    let postSipNodTimer = 0;
    let wasHovered = false;
    let lastAttrState = '';
    let prevWallMs = performance.now();

    const readHeroScroll = () => {
      const vh = Math.max(1, window.innerHeight);
      targetScroll = Math.min(1.4, Math.max(0, window.scrollY / vh));
    };

    const onPointerMove = (e: PointerEvent) => {
      targetPx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      targetPy = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    };

    const applyPose = (
      elapsed: number,
      px: number,
      py: number,
      s: number,
      dt: number,
      wallDt = dt,
    ) => {
      const scrollClamp = Math.min(s, 1);
      const breath = Math.sin(elapsed * 1.65);
      const idleSway = Math.sin(elapsed * 0.72);
      const idleTilt = Math.cos(elapsed * 0.54);

      const fallTarget = fallRef?.current.amount ?? 0;
      const fallVel = THREE.MathUtils.clamp(fallRef?.current.vel ?? 0, -1.5, 1.5);
      const fallSide = fallRef?.current.side ?? 1;
      fallMix = THREE.MathUtils.damp(fallMix, fallTarget, 14, dt);

      const hoveredTarget = isHoveredRef?.current && fallMix < 0.15 ? 1 : 0;
      hoverMix = THREE.MathUtils.damp(hoverMix, hoveredTarget, 6.5, dt);

      // Coffee-drinking cycle transitions (uses real wallDt so timing stays accurate even on software WebGL)
      const sipDt = Math.min(0.4, Math.max(0.001, wallDt));
      let targetSip = 0;
      let targetSipTilt = 0;
      if (!prefersReducedMotion && fallMix < 0.12) {
        sipStateTimer += sipDt;
        const justHovered = hoveredTarget === 1 && !wasHovered;
        if (sipCycleState === 'idle') {
          if (justHovered && sipStateTimer > 0.35) {
            sipCycleState = 'lifting';
            sipStateTimer = 0;
          } else if (sipStateTimer >= nextSipDelay) {
            sipCycleState = 'lifting';
            sipStateTimer = 0;
          }
        } else if (sipCycleState === 'lifting') {
          const p = smoothStep01(sipStateTimer / 0.85);
          targetSip = p;
          targetSipTilt = smoothStep01((sipStateTimer - 0.32) / 0.52) * 0.65;
          if (sipStateTimer >= 0.85) {
            sipCycleState = 'sipping';
            sipStateTimer = 0;
          }
        } else if (sipCycleState === 'sipping') {
          const microSip = Math.sin(sipStateTimer * 5.6) * 0.08;
          targetSip = 1;
          targetSipTilt = 1 + microSip;
          if (sipStateTimer >= 1.55) {
            sipCycleState = 'lowering';
            sipStateTimer = 0;
          }
        } else if (sipCycleState === 'lowering') {
          const p = 1 - smoothStep01(sipStateTimer / 0.90);
          targetSip = p;
          targetSipTilt = smoothStep01(1 - sipStateTimer / 0.44);
          if (sipStateTimer >= 0.90) {
            sipCycleState = 'idle';
            sipStateTimer = 0;
            nextSipDelay = hoveredTarget === 1 ? 3.5 : 5.2;
            postSipNodTimer = 0.65;
          }
        }
      } else if (fallMix >= 0.12) {
        // Cancel active sip during click-fall tumble
        sipCycleState = 'idle';
        sipStateTimer = 0;
        nextSipDelay = 3.0;
      }
      wasHovered = hoveredTarget === 1;

      if (postSipNodTimer > 0) {
        postSipNodTimer = Math.max(0, postSipNodTimer - sipDt);
      }
      const nodPulse =
        postSipNodTimer > 0 ? Math.sin((postSipNodTimer / 0.65) * Math.PI * 2) * 0.065 : 0;

      sipAmount = THREE.MathUtils.damp(sipAmount, targetSip, 9, sipDt);
      sipTiltAmount = THREE.MathUtils.damp(sipTiltAmount, targetSipTilt, 10, sipDt);

      if (container && lastAttrState !== sipCycleState) {
        lastAttrState = sipCycleState;
        container.setAttribute('data-coffee-state', sipCycleState);
        onCoffeeStateChangeRef.current?.(sipCycleState);
      }

      const currentTravelNorm = travelNormRef?.current ?? 0.5;
      const instantTravelVel = (currentTravelNorm - prevTravelNorm) / Math.max(0.008, dt);
      prevTravelNorm = currentTravelNorm;
      travelVel = THREE.MathUtils.damp(
        travelVel,
        THREE.MathUtils.clamp(instantTravelVel, -0.6, 0.6),
        6,
        dt,
      );

      // Gentle alive character float + hover lift + click-fall tumble drop
      const uprightWeight = 1 - fallMix;
      rootGroup.position.set(
        px * (0.05 + hoverMix * 0.04) * uprightWeight + fallSide * fallMix * 0.08,
        0.10 +
          breath * 0.014 +
          hoverMix * 0.045 * uprightWeight -
          fallMix * 0.28 +
          scrollClamp * 0.12,
        0,
      );
      rootGroup.rotation.set(
        scrollClamp * 0.06 + fallMix * 0.24 - fallVel * 0.2,
        (idleSway * 0.07 +
          px * (0.12 + hoverMix * 0.14) +
          travelVel * 0.52 * (1 - hoverMix * 0.65)) *
          uprightWeight +
          fallSide * fallMix * 0.18 +
          scrollClamp * 0.36,
        -travelVel * 0.1 * (1 - hoverMix * 0.65) * uprightWeight +
          fallSide * fallMix * 0.54,
      );
      rootGroup.scale.setScalar(
        1.06 + hoverMix * 0.075 * uprightWeight + scrollClamp * 0.06,
      );

      // Subtle breathing chest, lively hover bounce & startled fall flail
      const hoverGroove = Math.sin(elapsed * 4.4) * hoverMix * (1 - sipAmount * 0.65);
      torsoGroup.scale.set(
        1 + breath * 0.008 + hoverMix * 0.012,
        1 + breath * 0.012 + Math.abs(hoverGroove) * 0.016 - fallMix * 0.03,
        1 + breath * 0.01 + fallMix * 0.025,
      );
      torsoGroup.rotation.z = hoverGroove * 0.032;
      armsGroup.position.y =
        -0.18 +
        breath * 0.018 +
        Math.abs(hoverGroove) * 0.024 +
        Math.max(0, fallVel) * 0.06;
      armsGroup.rotation.x =
        breath * 0.025 +
        hoverMix * 0.03 -
        Math.max(0, fallVel) * 0.42 +
        fallMix * 0.18;

      // Expressive sassy head tilt + gentle tilt-back while sipping + cozy post-sip nod
      const hoverNod = Math.sin(elapsed * 5.2) * 0.058 * hoverMix * (1 - sipAmount * 0.85);
      const hoverTilt = Math.sin(elapsed * 2.6) * 0.085 * hoverMix * (1 - sipAmount * 0.75);
      const headRotX =
        (-0.02 +
          py * (-0.14 - hoverMix * 0.08) * (1 - sipAmount * 0.72) +
          Math.sin(elapsed * 0.9) * 0.025 +
          hoverNod -
          sipTiltAmount * 0.19 +
          nodPulse) *
          uprightWeight +
        fallMix * 0.24;
      const headRotY =
        (px * (0.28 + hoverMix * 0.18) * (1 - sipAmount * 0.82) +
          travelVel * 0.38 * (1 - hoverMix * 0.6) * (1 - sipAmount * 0.75) +
          Math.sin(elapsed * 0.62) * 0.10 * (1 - sipAmount * 0.6)) *
        uprightWeight;
      const headRotZ =
        (0.035 +
          idleTilt * 0.045 * (1 - sipAmount * 0.5) +
          hoverTilt -
          px * 0.055 * (1 - sipAmount * 0.6) -
          travelVel * 0.08 * (1 - hoverMix * 0.6) -
          sipAmount * 0.045) *
          uprightWeight +
        fallSide * fallMix * 0.22 +
        fallVel * 0.18;

      headPivot.rotation.set(headRotX, headRotY, headRotZ);

      // =========================================================================
      // COFFEE MUG + ARTICULATED 2-SEGMENT RIGHT ARM + RISING STEAM KINEMATICS
      // =========================================================================
      // Rest pose holds the cream ceramic mug clearly out beside her right cheek/ear
      // so the mug, curved handle, sleeve, porcelain hand & steam all read boldly
      // above SAMRA RAZZAQ against the deep crimson background.
      const restX = 1.04 + Math.sin(elapsed * 1.1) * 0.018 + hoverMix * 0.03;
      const restY = 0.22 + breath * 0.024 + Math.abs(hoverGroove) * 0.022;
      const restZ = 0.42 + Math.cos(elapsed * 0.9) * 0.012;

      // Sip pose brings the mug rim cleanly up to her mouth (rootGroup ~(0, 0.10, 0.66))
      const sipX = 0.085;
      const sipY = 0.05 + sipTiltAmount * 0.025;
      const sipZ = 0.90;

      const cupX =
        THREE.MathUtils.lerp(restX, sipX, sipAmount) + fallSide * fallMix * 0.14;
      const cupY =
        THREE.MathUtils.lerp(restY, sipY, sipAmount) +
        fallMix * 0.16 +
        Math.max(0, fallVel) * 0.18;
      const cupZ = THREE.MathUtils.lerp(restZ, sipZ, sipAmount) + fallMix * 0.06;

      coffeeCupGroup.position.set(cupX, cupY, cupZ);

      // Negative rotation.x tilts top of mug back (-Z) toward her lips when sipping
      const cupRotX =
        THREE.MathUtils.lerp(0.14 + breath * 0.025, -0.14, sipAmount) -
        sipTiltAmount * 0.54 +
        fallMix * 0.38 -
        fallVel * 0.45;
      const cupRotY =
        THREE.MathUtils.lerp(-0.36, -0.48, sipAmount) +
        Math.sin(elapsed * 0.8) * 0.03 * (1 - sipAmount);
      const cupRotZ =
        THREE.MathUtils.lerp(0.05, 0.08, sipAmount) +
        fallSide * fallMix * 0.32 +
        hoverGroove * 0.03;

      _cupEuler.set(cupRotX, cupRotY, cupRotZ, 'YXZ');
      _cupQuat.setFromEuler(_cupEuler);
      coffeeCupGroup.quaternion.copy(_cupQuat);

      // Articulated right upper arm (shoulder -> elbow) & forearm (elbow -> mug wrist)
      const shoulderX = 0.48;
      const shoulderY = -0.62 + breath * 0.01;
      const shoulderZ = 0.03;

      _elbowWorld.set(
        THREE.MathUtils.lerp(0.92, 0.68, sipAmount),
        THREE.MathUtils.lerp(-0.34, -0.28, sipAmount) + breath * 0.015,
        THREE.MathUtils.lerp(0.20, 0.46, sipAmount),
      );
      rightElbowMesh.position.copy(_elbowWorld);

      // Position upper arm capsule seamlessly between right shoulder & elbow
      _forearmVec.set(
        _elbowWorld.x - shoulderX,
        _elbowWorld.y - shoulderY,
        _elbowWorld.z - shoulderZ,
      );
      const upperLen = Math.max(0.05, _forearmVec.length());
      _forearmMid.set(
        (shoulderX + _elbowWorld.x) * 0.5,
        (shoulderY + _elbowWorld.y) * 0.5,
        (shoulderZ + _elbowWorld.z) * 0.5,
      );
      rightUpperArmMesh.position.copy(_forearmMid);
      rightUpperArmMesh.scale.set(1, upperLen / 0.58, 1);
      _forearmVec.normalize();
      _armQuat.setFromUnitVectors(_upAxis, _forearmVec);
      rightUpperArmMesh.quaternion.copy(_armQuat);

      // Compute exact world/rootGroup wrist target on the mug handle/hand grip
      _wristWorldPos.copy(_cupLocalGrip).applyQuaternion(_cupQuat).add(coffeeCupGroup.position);
      _wristTarget.copy(_wristWorldPos);

      _forearmVec.subVectors(_wristTarget, _elbowWorld);
      const forearmLen = Math.max(0.1, _forearmVec.length());
      _forearmMid.addVectors(_elbowWorld, _wristTarget).multiplyScalar(0.5);
      rightForearmMesh.position.copy(_forearmMid);
      rightForearmMesh.scale.set(1, forearmLen, 1);
      _forearmVec.normalize();
      _armQuat.setFromUnitVectors(_upAxis, _forearmVec);
      rightForearmMesh.quaternion.copy(_armQuat);

      // Position knit sweater cuff snugly around the wrist near the porcelain hand
      _tmpVec.copy(_wristTarget).addScaledVector(_forearmVec, -0.055);
      coffeeCuffMesh.position.copy(_tmpVec);
      // Torus faces Z by default; orient its hole along forearm direction
      coffeeCuffMesh.quaternion.copy(_armQuat);
      coffeeCuffMesh.rotateX(Math.PI / 2);

      // Animate rising translucent steam wisps straight upward from mug rim in rootGroup space
      _cupRimPos.copy(_cupRimLocal).applyQuaternion(_cupQuat).add(coffeeCupGroup.position);
      const steamIntensity = 1 - fallMix * 0.85;
      for (let i = 0; i < steamWisps.length; i++) {
        const w = steamWisps[i];
        const phase = (elapsed * 0.44 + w.phaseOffset) % 1;
        const riseY = phase * 0.72;
        const swayX = Math.sin(elapsed * w.driftFreq + w.phaseOffset * Math.PI * 2) * w.driftAmp * (0.4 + phase);
        const swayZ = Math.cos(elapsed * (w.driftFreq * 0.8) + w.phaseOffset * 5) * 0.02 * phase;

        w.sprite.position.set(_cupRimPos.x + swayX, _cupRimPos.y + 0.05 + riseY, _cupRimPos.z + swayZ);
        const sScale = 0.18 + phase * 0.30;
        w.sprite.scale.set(sScale * 0.86, sScale * 1.18, 1);
        const fade = Math.sin(phase * Math.PI);
        w.mat.opacity = fade * 0.62 * steamIntensity * (1 - sipTiltAmount * 0.25);
      }

      // Dangling gold earring harmonic pendulum swing reacting to tilt, travel & fall impact
      const headAccel = (headRotZ - prevHeadZ) / Math.max(0.008, dt);
      prevHeadZ = headRotZ;
      const springForce = -28 * (earringAngle + headRotZ * 0.65) - 4.2 * earringVel;
      earringVel +=
        (springForce - headAccel * 0.35 - travelVel * 1.4 - fallVel * 4.5) *
        Math.min(0.04, dt);
      earringAngle = THREE.MathUtils.clamp(
        earringAngle + earringVel * Math.min(0.04, dt),
        -0.55,
        0.55,
      );
      earringPivot.rotation.z = earringAngle;
      earringPivot.rotation.x = Math.sin(elapsed * 1.4) * 0.06 + fallMix * 0.2;
      shadowPlaneMat.opacity = 0.65 * (1 - fallMix * 0.35);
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
        applyPose(0, 0, 0, targetScroll, 0.016);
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

    readHeroScroll();
    currentScroll = targetScroll;
    applyPose(0, 0, 0, currentScroll, 0.016);
    renderer.render(scene, camera);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', readHeroScroll, { passive: true });
    window.addEventListener('resize', onResize);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    let frameId = 0;
    let disposed = false;
    let loopRunning = false;
    let isContainerVisible = true;
    let lastTime = performance.now();
    const startTime = lastTime;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed || !isContainerVisible || document.hidden) {
          if (sync) gl.deleteSync(sync);
          loopRunning = false;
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

    function canRunLoop() {
      return (
        !disposed &&
        !prefersReducedMotion &&
        isContainerVisible &&
        !document.hidden &&
        window.scrollY <= window.innerHeight * 1.15
      );
    }

    function startLoopIfNeeded() {
      if (loopRunning || !canRunLoop()) return;
      loopRunning = true;
      lastTime = performance.now();
      prevWallMs = lastTime;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    function tick() {
      if (disposed) {
        loopRunning = false;
        return;
      }

      if (!canRunLoop()) {
        loopRunning = false;
        return;
      }

      const now = performance.now();
      const wallDt = Math.max(0.001, (now - prevWallMs) / 1000);
      prevWallMs = now;
      const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      currentPx = THREE.MathUtils.damp(currentPx, targetPx, 4.5, dt);
      currentPy = THREE.MathUtils.damp(currentPy, targetPy, 4.5, dt);
      currentScroll = THREE.MathUtils.damp(currentScroll, targetScroll, 5.5, dt);

      applyPose(elapsed, currentPx, currentPy, currentScroll, dt, wallDt);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    const onVisibilityOrScroll = () => {
      if (canRunLoop()) {
        startLoopIfNeeded();
      }
    };

    const visibilityObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isContainerVisible = entries[0]?.isIntersecting ?? true;
              if (canRunLoop()) {
                startLoopIfNeeded();
              }
            },
            { rootMargin: '120px 0px' },
          )
        : null;
    visibilityObserver?.observe(container);

    const onReducedScroll = () => {
      if (!prefersReducedMotion || disposed) return;
      readHeroScroll();
      applyPose(0, 0, 0, targetScroll, 0.016);
      renderer.render(scene, camera);
    };

    if (prefersReducedMotion) {
      window.addEventListener('scroll', onReducedScroll, { passive: true });
    } else {
      window.addEventListener('scroll', onVisibilityOrScroll, { passive: true });
      document.addEventListener('visibilitychange', onVisibilityOrScroll);
      startLoopIfNeeded();
    }

    return () => {
      disposed = true;
      loopRunning = false;
      visibilityObserver?.disconnect();
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', readHeroScroll);
      window.removeEventListener('scroll', onVisibilityOrScroll);
      window.removeEventListener('scroll', onReducedScroll);
      document.removeEventListener('visibilitychange', onVisibilityOrScroll);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      hairTextures.map.dispose();
      hairTextures.bumpMap.dispose();
      knitTextures.map.dispose();
      knitTextures.bumpMap.dispose();
      faceTex.dispose();
      shadowTex.dispose();
      coffeeSurfaceTex.dispose();
      steamTex.dispose();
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
          <img
            src="/assets/aistudio/image_7f9b0ea0.png"
            alt=""
            className="h-[92%] w-auto object-contain drop-shadow-[0_14px_28px_rgba(20,4,6,0.42)]"
          />
        </div>
      )}
    </div>
  );
}
