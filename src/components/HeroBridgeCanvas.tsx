import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();

function createBrushedMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#c8c8c8';
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y++) {
      const shade = 180 + Math.floor(((Math.sin(y * 0.73) + Math.cos(y * 1.91)) * 0.5 + 0.5) * 60);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 512, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createWaterRippleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 256);
    grad.addColorStop(0, '#16284d');
    grad.addColorStop(0.45, '#0b1730');
    grad.addColorStop(1, '#081123');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.14)';
    ctx.lineWidth = 1;
    for (let r = 36; r < 250; r += 36) {
      ctx.beginPath();
      ctx.arc(256, 256, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

interface HeroBridgeCanvasProps {
  compact?: boolean;
  className?: string;
}

export const HeroBridgeCanvas: React.FC<HeroBridgeCanvasProps> = ({
  compact = false,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const minW = compact ? 180 : 320;
    const minH = compact ? 150 : 320;
    const width = Math.max(container.clientWidth, minW);
    const height = Math.max(container.clientHeight, minH);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#081123');
    scene.fog = new THREE.FogExp2('#081123', 0.032);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 120);
    camera.position.set(0.4, compact ? 2.1 : 2.3, compact ? 13.8 : 12.6);
    camera.lookAt(0, 0.65, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      return;
    }

    const glCtx = renderer.getContext();
    const rendererStr = glCtx ? String(glCtx.getParameter(glCtx.RENDERER) || '') : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);

    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // 3-Point Architectural Studio Lighting Rig + Softbox
    const hemiLight = new THREE.HemisphereLight('#cbd5e1', '#081123', 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fef08a', 2.6);
    keyLight.position.set(7, 10, 8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.left = -8;
      keyLight.shadow.camera.right = 8;
      keyLight.shadow.camera.top = 6;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#60a5fa', 1.1);
    rimLight.position.set(-8, 5, -7);
    scene.add(rimLight);

    const warmFillLight = new THREE.DirectionalLight('#f59e0b', 0.85);
    warmFillLight.position.set(-4, 2, 6);
    scene.add(warmFillLight);

    let areaSoftbox: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      areaSoftbox = new THREE.RectAreaLight('#fff7ed', 3.2, 10, 2.5);
      areaSoftbox.position.set(0, 6.2, 3.5);
      areaSoftbox.lookAt(0, 0.5, 0);
      scene.add(areaSoftbox);
    }

    // High-Definition Procedural Textures & PBR Materials
    const brushedRoughTex = createBrushedMetalTexture(maxAnisotropy);
    const waterGroundTex = createWaterRippleTexture(maxAnisotropy);

    const brushedGoldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#D8B442'),
      metalness: 0.94,
      roughness: 0.22,
      roughnessMap: brushedRoughTex,
      anisotropy: 0.85,
      clearcoat: 0.4,
      clearcoatRoughness: 0.18,
    });

    const champagneCableMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#F2D479'),
      metalness: 0.9,
      roughness: 0.16,
      clearcoat: 0.5,
    });

    const architecturalSteelMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#17253F'),
      metalness: 0.82,
      roughness: 0.32,
      roughnessMap: brushedRoughTex,
    });

    const obsidianPierMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0E1930'),
      metalness: 0.45,
      roughness: 0.55,
    });

    const deckLightStripMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FDE68A'),
      emissive: new THREE.Color('#D4AF37'),
      emissiveIntensity: 0.65,
      metalness: 0.3,
      roughness: 0.25,
    });

    const bridgeGroup = new THREE.Group();
    scene.add(bridgeGroup);

    const disposables: Array<{ dispose: () => void }> = [brushedRoughTex, waterGroundTex];

    // 1. Grounded Architectural Horizon / Harbor Water Plane
    const basePlaneGeo = new THREE.CircleGeometry(18, 96);
    const basePlaneMat = new THREE.MeshStandardMaterial({
      map: waterGroundTex,
      metalness: 0.65,
      roughness: 0.28,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const basePlane = new THREE.Mesh(basePlaneGeo, basePlaneMat);
    basePlane.rotation.x = -Math.PI / 2;
    basePlane.position.y = -1.25;
    basePlane.receiveShadow = !isSoftwareGl;
    scene.add(basePlane);
    disposables.push(basePlaneGeo, basePlaneMat);

    // 2. High-Density Sweeping Main Arch Deck & Under-Truss
    const deckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-6.4, -0.82, 0),
      new THREE.Vector3(-3.4, -0.22, 0),
      new THREE.Vector3(0, 0.12, 0),
      new THREE.Vector3(3.4, -0.22, 0),
      new THREE.Vector3(6.4, -0.82, 0),
    ]);

    const mainDeckGeo = new THREE.TubeGeometry(deckCurve, 128, 0.085, 24, false);
    const mainDeck = new THREE.Mesh(mainDeckGeo, brushedGoldMat);
    mainDeck.castShadow = !isSoftwareGl;
    mainDeck.receiveShadow = !isSoftwareGl;
    bridgeGroup.add(mainDeck);
    disposables.push(mainDeckGeo);

    // Dual outer architectural edge rails (front & back Z depth for 3D solidity)
    [-0.22, 0.22].forEach((zOffset) => {
      const railCurve = new THREE.CatmullRomCurve3(
        deckCurve.getPoints(48).map((p) => new THREE.Vector3(p.x, p.y + 0.04, zOffset))
      );
      const railGeo = new THREE.TubeGeometry(railCurve, 96, 0.024, 14, false);
      const railMesh = new THREE.Mesh(railGeo, architecturalSteelMat);
      railMesh.castShadow = !isSoftwareGl;
      bridgeGroup.add(railMesh);
      disposables.push(railGeo);
    });

    // Subtle illuminated golden roadway strip along the arch spine
    const stripCurve = new THREE.CatmullRomCurve3(
      deckCurve.getPoints(48).map((p) => new THREE.Vector3(p.x, p.y + 0.075, 0))
    );
    const stripGeo = new THREE.TubeGeometry(stripCurve, 96, 0.015, 12, false);
    const stripMesh = new THREE.Mesh(stripGeo, deckLightStripMat);
    bridgeGroup.add(stripMesh);
    disposables.push(stripGeo);

    // Lower structural girder arch
    const lowerChordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-6.2, -1.04, 0),
      new THREE.Vector3(-3.2, -0.38, 0),
      new THREE.Vector3(0, -0.06, 0),
      new THREE.Vector3(3.2, -0.38, 0),
      new THREE.Vector3(6.2, -1.04, 0),
    ]);
    const lowerChordGeo = new THREE.TubeGeometry(lowerChordCurve, 96, 0.042, 16, false);
    const lowerChord = new THREE.Mesh(lowerChordGeo, architecturalSteelMat);
    bridgeGroup.add(lowerChord);
    disposables.push(lowerChordGeo);

    // Instanced Precision Truss Ribs between upper deck and lower chord
    const ribCount = 32;
    const ribGeo = new THREE.CylinderGeometry(0.014, 0.014, 1, 10);
    const instancedRibs = new THREE.InstancedMesh(ribGeo, architecturalSteelMat, ribCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < ribCount; i++) {
      const t = (i + 1) / (ribCount + 1);
      deckCurve.getPoint(t, _vecA);
      lowerChordCurve.getPoint(t, _vecB);
      const len = _vecA.distanceTo(_vecB);
      dummy.position.copy(_vecA).add(_vecB).multiplyScalar(0.5);
      _quat.setFromUnitVectors(_up, _vecA.clone().sub(_vecB).normalize());
      dummy.quaternion.copy(_quat);
      dummy.scale.set(1, len, 1);
      dummy.updateMatrix();
      instancedRibs.setMatrixAt(i, dummy.matrix);
    }
    instancedRibs.instanceMatrix.needsUpdate = true;
    instancedRibs.computeBoundingSphere();
    bridgeGroup.add(instancedRibs);
    disposables.push(ribGeo);

    // 3. Central Architectural Tower Assembly (Grounded Pier + Twin Pylons + Apex Crown)
    const pierFoundationGeo = new THREE.CylinderGeometry(0.56, 0.72, 1.35, 32);
    const pierFoundation = new THREE.Mesh(pierFoundationGeo, obsidianPierMat);
    pierFoundation.position.set(0, -0.58, 0);
    pierFoundation.castShadow = !isSoftwareGl;
    pierFoundation.receiveShadow = !isSoftwareGl;
    bridgeGroup.add(pierFoundation);
    disposables.push(pierFoundationGeo);

    const pierCollarGeo = new THREE.CylinderGeometry(0.6, 0.6, 0.1, 32);
    const pierCollar = new THREE.Mesh(pierCollarGeo, brushedGoldMat);
    pierCollar.position.set(0, 0.08, 0);
    bridgeGroup.add(pierCollar);
    disposables.push(pierCollarGeo);

    // Outer Twin Pylons + Central Spire
    const pylonGeo = new THREE.CylinderGeometry(0.052, 0.082, 3.35, 24);
    disposables.push(pylonGeo);
    [-0.4, 0.4].forEach((xOffset) => {
      [-0.14, 0.14].forEach((zOffset) => {
        const pylon = new THREE.Mesh(pylonGeo, brushedGoldMat);
        pylon.position.set(xOffset, 1.68, zOffset);
        pylon.castShadow = !isSoftwareGl;
        bridgeGroup.add(pylon);
      });
    });

    const centerSpireGeo = new THREE.CylinderGeometry(0.045, 0.075, 3.78, 24);
    const centerSpire = new THREE.Mesh(centerSpireGeo, brushedGoldMat);
    centerSpire.position.set(0, 1.88, 0);
    centerSpire.castShadow = !isSoftwareGl;
    bridgeGroup.add(centerSpire);
    disposables.push(centerSpireGeo);

    // Structural Portal Crossbeams connecting the twin pylons
    const beamGeo = new THREE.BoxGeometry(0.92, 0.08, 0.36);
    disposables.push(beamGeo);
    [0.95, 1.95, 2.85].forEach((yLevel) => {
      const beam = new THREE.Mesh(beamGeo, architecturalSteelMat);
      beam.position.set(0, yLevel, 0);
      bridgeGroup.add(beam);
    });

    // Beveled Architectural Apex Crown (ExtrudeGeometry)
    const apexShape = new THREE.Shape();
    apexShape.moveTo(-0.52, 0);
    apexShape.lineTo(0, 0.62);
    apexShape.lineTo(0.52, 0);
    apexShape.lineTo(0.36, -0.06);
    apexShape.lineTo(0, 0.38);
    apexShape.lineTo(-0.36, -0.06);
    apexShape.closePath();
    const apexGeo = new THREE.ExtrudeGeometry(apexShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 4,
    });
    apexGeo.center();
    const apexMesh = new THREE.Mesh(apexGeo, brushedGoldMat);
    apexMesh.position.set(0, 3.68, 0);
    apexMesh.castShadow = !isSoftwareGl;
    bridgeGroup.add(apexMesh);
    disposables.push(apexGeo);

    // Approach Abutment Piers at left and right ends (grounded to water plane)
    const abutmentGeo = new THREE.CylinderGeometry(0.18, 0.28, 0.65, 24);
    disposables.push(abutmentGeo);
    [-5.8, 5.8].forEach((xEnd) => {
      const pier = new THREE.Mesh(abutmentGeo, obsidianPierMat);
      pier.position.set(xEnd, -1.02, 0);
      bridgeGroup.add(pier);
    });

    // 4. High-Density Stay Cables (14 symmetrical fan cables per plane = 28 precision cables + anchor collars)
    const anchorPositionsT = [0.08, 0.14, 0.2, 0.26, 0.32, 0.38, 0.43];
    const saddleGeo = new THREE.CylinderGeometry(0.032, 0.036, 0.07, 14);
    disposables.push(saddleGeo);

    anchorPositionsT.forEach((tOffset, idx) => {
      const towerY = 2.0 + idx * 0.23;
      const towerX = idx >= 5 ? 0.38 : 0.4;

      // Left span and Right span
      [-1, 1].forEach((side) => {
        const tCurve = side < 0 ? tOffset : 1 - tOffset;
        const deckPt = deckCurve.getPoint(tCurve);

        [-0.14, 0.14].forEach((zCable) => {
          const topPt = new THREE.Vector3(side * towerX, towerY, zCable);
          const botPt = new THREE.Vector3(deckPt.x, deckPt.y + 0.04, zCable * 1.35);
          const cableCurve = new THREE.LineCurve3(topPt, botPt);
          const cableGeo = new THREE.TubeGeometry(cableCurve, 6, 0.013, 10, false);
          const cableMesh = new THREE.Mesh(cableGeo, champagneCableMat);
          bridgeGroup.add(cableMesh);
          disposables.push(cableGeo);

          const collar = new THREE.Mesh(saddleGeo, brushedGoldMat);
          collar.position.copy(botPt);
          bridgeGroup.add(collar);
        });
      });
    });

    // 5. Sweeping Parabolic Main Catenary Suspension Cables & Vertical Hangers
    [-0.18, 0.18].forEach((zMain) => {
      const leftCat = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-6.1, -0.7, zMain),
        new THREE.Vector3(-3.2, 0.45, zMain),
        new THREE.Vector3(-0.4, 3.35, zMain * 0.78),
      ]);
      const rightCat = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.4, 3.35, zMain * 0.78),
        new THREE.Vector3(3.2, 0.45, zMain),
        new THREE.Vector3(6.1, -0.7, zMain),
      ]);
      [leftCat, rightCat].forEach((catCurve) => {
        const catGeo = new THREE.TubeGeometry(catCurve, 64, 0.026, 14, false);
        const catMesh = new THREE.Mesh(catGeo, brushedGoldMat);
        bridgeGroup.add(catMesh);
        disposables.push(catGeo);
      });
    });

    // 6. Four Architectural Division Beacon Nodes along the bridge deck
    const divisionNodeX = [-4.2, -2.1, 2.1, 4.2];
    const beaconGeo = new THREE.OctahedronGeometry(0.11, 2);
    disposables.push(beaconGeo);
    divisionNodeX.forEach((xPos) => {
      const tApprox = (xPos + 6.4) / 12.8;
      const pt = deckCurve.getPoint(THREE.MathUtils.clamp(tApprox, 0.05, 0.95));
      const beacon = new THREE.Mesh(beaconGeo, deckLightStripMat);
      beacon.position.set(pt.x, pt.y + 0.18, 0);
      bridgeGroup.add(beacon);
    });

    // 7. Subtle Instanced Horizon Meridian Nodes
    const particleCount = 72;
    const dotGeo = new THREE.SphereGeometry(0.022, 10, 10);
    const dotMat = new THREE.MeshBasicMaterial({
      color: '#E2BE5B',
      transparent: true,
      opacity: 0.4,
    });
    const instancedDots = new THREE.InstancedMesh(dotGeo, dotMat, particleCount);
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const radius = 5.8 + (i % 5) * 1.15;
      dummy.position.set(
        Math.cos(angle) * radius,
        0.4 + ((i % 7) - 3) * 0.55,
        Math.sin(angle) * radius * 0.45 - 2.4
      );
      dummy.quaternion.identity();
      const s = 0.65 + (i % 3) * 0.25;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      instancedDots.setMatrixAt(i, dummy.matrix);
    }
    instancedDots.instanceMatrix.needsUpdate = true;
    instancedDots.computeBoundingSphere();
    scene.add(instancedDots);
    disposables.push(dotGeo, dotMat);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let isDisposed = false;
    const pointerTarget = new THREE.Vector2(0, 0);
    const clock = new THREE.Clock();

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerTarget.x = ((e.clientX - rect.left) / rect.width - 0.5) * 0.24;
      pointerTarget.y = ((e.clientY - rect.top) / rect.height - 0.5) * 0.08;
    };
    container.addEventListener('pointermove', handlePointerMove);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (isDisposed) return;
        const state =
          sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (isDisposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        const targetRotY = Math.sin(elapsed * 0.32) * 0.16 + pointerTarget.x;
        const targetRotX = 0.04 + pointerTarget.y;
        bridgeGroup.rotation.y = THREE.MathUtils.damp(bridgeGroup.rotation.y, targetRotY, 3.0, delta);
        bridgeGroup.rotation.x = THREE.MathUtils.damp(bridgeGroup.rotation.x, targetRotX, 3.0, delta);
        instancedDots.rotation.y += delta * 0.025;
      }

      renderer.render(scene, camera);

      if (prefersReducedMotion) return;
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    const syncSize = () => {
      if (!container || isDisposed) return;
      const nextW = Math.max(container.clientWidth, minW);
      const nextH = Math.max(container.clientHeight, minH);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(nextW, nextH, false);
      if (prefersReducedMotion) renderer.render(scene, camera);
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    resizeObserver?.observe(container);
    window.addEventListener('resize', syncSize);

    tick();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncSize);
      container.removeEventListener('pointermove', handlePointerMove);
      disposables.forEach((item) => item.dispose());
      brushedGoldMat.dispose();
      champagneCableMat.dispose();
      architecturalSteelMat.dispose();
      obsidianPierMat.dispose();
      deckLightStripMat.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [compact]);

  return (
    <div
      ref={mountRef}
      className={`w-full h-full ${
        compact ? 'min-h-[160px]' : 'min-h-[340px] lg:min-h-[460px]'
      } rounded-xl overflow-hidden bg-[#081123] ${className}`}
      aria-label="High-definition 3D architectural suspension bridge visualization for One Bridge Solution"
    />
  );
};
