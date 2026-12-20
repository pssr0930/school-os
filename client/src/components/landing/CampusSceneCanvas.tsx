import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  AnchorScreenMap,
  AtmosphereState,
  CampusAnchorId,
  CampusZone,
  HERO_CAMERA,
  ROLE_CHAPTERS,
  sampleAtmosphere
} from '../../scene/chapters';

const ZONE_CAMERA_OVERRIDES: Record<
  CampusZone,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  students: { pos: [-9.2, 5.2, 8.6], target: [-3.8, 1.1, 1.0] },
  attendance: { pos: [-5.8, 3.2, 11.5], target: [0.4, 0.9, 5.6] },
  fees: { pos: [9.5, 4.8, 8.8], target: [3.8, 1.1, 0.8] },
  payments: { pos: [7.8, 6.4, 10.6], target: [2.2, 0.9, 2.2] },
  staff: { pos: [-3.5, 6.2, 10.8], target: [0, 1.5, -1.2] },
  analytics: { pos: [-9.5, 7.6, 11.4], target: [-1.8, 2.6, -0.4] }
};

const ZONE_TO_ANCHOR: Record<CampusZone, CampusAnchorId> = {
  students: 'classrooms',
  attendance: 'gate',
  fees: 'adminWing',
  payments: 'adminWing',
  staff: 'staffWing',
  analytics: 'tower'
};

const CAMPUS_ANCHORS_WORLD: Record<CampusAnchorId, [number, number, number]> = {
  gate: [-1.25, 1.62, 5.5],
  classrooms: [-3.95, 2.05, 0.9],
  staffWing: [0.4, 2.65, -0.8],
  adminWing: [3.95, 2.05, 0.9],
  tower: [-1.85, 5.05, -0.8],
  courtyard: [0, 0.45, 2.1]
};

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const FlatSkyGradient: React.FC<{
  topUniform: { value: THREE.Color };
  horizonUniform: { value: THREE.Color };
}> = ({ topUniform, horizonUniform }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          uTop: topUniform,
          uHorizon: horizonUniform
        },
        vertexShader: `
          varying vec3 vLocalDir;
          void main() {
            vLocalDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uTop;
          uniform vec3 uHorizon;
          varying vec3 vLocalDir;
          void main() {
            float h = clamp(vLocalDir.y * 2.1 + 0.06, 0.0, 1.0);
            vec3 col = mix(uHorizon, uTop, pow(h, 0.82));
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `
      }),
    [topUniform, horizonUniform]
  );

  useEffect(() => () => mat.dispose(), [mat]);

  return (
    <mesh scale={[90, 90, 90]} material={mat} renderOrder={-10}>
      <sphereGeometry args={[1, 24, 16]} />
    </mesh>
  );
};

interface CampusModelProps {
  progressRef: React.MutableRefObject<number>;
  activeChapterIdx: number;
  inStage: boolean;
  zonesLit: boolean;
  accountantBridge: boolean;
  principalExpanded: boolean;
  anchorScreenRef?: React.MutableRefObject<AnchorScreenMap>;
  focusZone?: CampusZone | null;
  isMobile: boolean;
  reducedMotion: boolean;
}

const CampusArchitecture: React.FC<CampusModelProps> = ({
  progressRef,
  activeChapterIdx,
  inStage,
  zonesLit,
  accountantBridge,
  principalExpanded,
  anchorScreenRef,
  focusZone = null,
  isMobile,
  reducedMotion
}) => {
  const { scene, camera, gl, size, invalidate } = useThree();
  const projVec = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    invalidate();
  }, [
    activeChapterIdx,
    inStage,
    zonesLit,
    accountantBridge,
    principalExpanded,
    focusZone,
    invalidate
  ]);

  useEffect(() => {
    let raf = 0;
    const wake = () => {
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          invalidate();
        });
      }
    };
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, [invalidate]);

  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const gateBarRef = useRef<THREE.Group>(null);
  const gateBeaconMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const dampedProgressRef = useRef(progressRef.current);
  const accountantDrawRef = useRef(0);

  const atmosRef = useRef<AtmosphereState>({
    skyTop: new THREE.Color('#111822'),
    skyHorizon: new THREE.Color('#2a333f'),
    dirColor: new THREE.Color('#d9e3f0'),
    dirIntensity: 1.05,
    hemiSky: new THREE.Color('#687990'),
    hemiGround: new THREE.Color('#1a2029'),
    hemiIntensity: 0.62,
    exposure: 0.9,
    roofCircuitOpacity: 0
  });

  const skyUniforms = useMemo(
    () => ({
      top: { value: new THREE.Color('#111822') },
      horizon: { value: new THREE.Color('#2a333f') }
    }),
    []
  );

  const currentLookRef = useRef(new THREE.Vector3(...HERO_CAMERA.target));
  const camTransitionRef = useRef({
    fromPos: new THREE.Vector3(...HERO_CAMERA.position),
    fromTarget: new THREE.Vector3(...HERO_CAMERA.target),
    toPos: new THREE.Vector3(...HERO_CAMERA.position),
    toTarget: new THREE.Vector3(...HERO_CAMERA.target),
    elapsed: 0.9,
    duration: 0.9,
    poseKey: ''
  });

  const materials = useMemo(() => {
    const matteDark = new THREE.MeshStandardMaterial({
      color: '#2c333d',
      roughness: 0.9,
      metalness: 0.04
    });
    const matteMid = new THREE.MeshStandardMaterial({
      color: '#39414e',
      roughness: 0.88,
      metalness: 0.05
    });
    const matteRoof = new THREE.MeshStandardMaterial({
      color: '#4c5564',
      roughness: 0.84,
      metalness: 0.07
    });
    const groundMat = new THREE.MeshStandardMaterial({
      color: '#171c24',
      roughness: 0.96,
      metalness: 0.02
    });
    const courtyardMat = new THREE.MeshStandardMaterial({
      color: '#262d37',
      roughness: 0.94,
      metalness: 0.03
    });
    const edgeAccent = new THREE.MeshStandardMaterial({
      color: '#5a6372',
      roughness: 0.8,
      metalness: 0.08
    });
    const wingBridgeMat = new THREE.MeshBasicMaterial({
      color: '#F0A928',
      transparent: true,
      opacity: 0
    });
    const accountantBridgeMat = new THREE.MeshBasicMaterial({
      color: '#F0A928',
      transparent: true,
      opacity: 0
    });

    return {
      matteDark,
      matteMid,
      matteRoof,
      groundMat,
      courtyardMat,
      edgeAccent,
      wingBridgeMat,
      accountantBridgeMat
    };
  }, []);

  const windowMatsRef = useRef<
    Array<{ mat: THREE.MeshStandardMaterial; anchor: CampusAnchorId; isStaffColumn?: boolean }>
  >([]);

  const windowSlots = useMemo(() => {
    const specs: Array<{
      id: string;
      pos: [number, number, number];
      size: [number, number, number];
      anchor: CampusAnchorId;
      isStaffColumn?: boolean;
    }> = [];

    // Main central block front windows -> Staff Wing (column at x = 0.85 lights as single column in Ch 3)
    [-1.7, -0.85, 0.85, 1.7].forEach((x, idx) => {
      const isCol = idx === 2;
      specs.push({
        id: `main-upper-${idx}`,
        pos: [x, 1.85, 0.56],
        size: [0.58, 0.36, 0.06],
        anchor: 'staffWing',
        isStaffColumn: isCol
      });
      specs.push({
        id: `main-lower-${idx}`,
        pos: [x, 0.95, 0.56],
        size: [0.58, 0.36, 0.06],
        anchor: 'staffWing',
        isStaffColumn: isCol
      });
    });

    // West Wing -> Classrooms
    [-0.4, 0.9, 2.2].forEach((z, idx) => {
      specs.push({
        id: `west-${idx}`,
        pos: [-2.88, 1.15, z],
        size: [0.06, 0.42, 0.82],
        anchor: 'classrooms'
      });
    });

    // East Wing -> Admin Wing
    [-0.2, 1.0, 2.2].forEach((z, idx) => {
      specs.push({
        id: `east-${idx}`,
        pos: [2.88, 1.15, z],
        size: [0.06, 0.42, 0.82],
        anchor: 'adminWing'
      });
    });

    // Clock Tower -> Tower
    specs.push({
      id: 'tower-dial',
      pos: [-1.85, 4.15, -0.26],
      size: [0.52, 0.52, 0.08],
      anchor: 'tower'
    });
    specs.push({
      id: 'tower-slit',
      pos: [-1.85, 3.15, -0.26],
      size: [0.22, 0.95, 0.06],
      anchor: 'tower'
    });

    windowMatsRef.current = specs.map((s) => {
      const mat = new THREE.MeshStandardMaterial({
        color: '#20252d',
        emissive: new THREE.Color('#F0A928'),
        emissiveIntensity: 0,
        roughness: 0.35,
        metalness: 0.15
      });
      return { anchor: s.anchor, isStaffColumn: s.isStaffColumn, mat };
    });

    return specs;
  }, []);

  // Full roof-level amber circuit between all wings (fades in Ch 5 pullback + Ch 6)
  const roofCircuitSegments = useMemo<
    Array<{ pos: [number, number, number]; size: [number, number, number] }>
  >(
    () => [
      { pos: [-3.95, 2.18, 0.9], size: [0.05, 0.04, 3.5] },
      { pos: [-3.35, 2.18, -0.8], size: [1.25, 0.04, 0.05] },
      { pos: [-2.73, 2.58, -0.8], size: [0.05, 0.84, 0.05] },
      { pos: [0.0, 2.99, -0.8], size: [5.5, 0.04, 0.05] },
      { pos: [-1.85, 4.1, -0.8], size: [0.05, 2.24, 0.05] },
      { pos: [-1.85, 5.26, -0.8], size: [1.18, 0.04, 1.18] },
      { pos: [2.73, 2.58, -0.8], size: [0.05, 0.84, 0.05] },
      { pos: [3.35, 2.18, -0.8], size: [1.25, 0.04, 0.05] },
      { pos: [3.95, 2.18, 0.9], size: [0.05, 0.04, 3.5] }
    ],
    []
  );

  // Accountant dedicated amber link: draws from adminWing ([3.95, 2.18, 0.9]) to tower ([-1.85, 4.1, -0.8])
  const accountantSegments = useMemo<
    Array<{ pos: [number, number, number]; size: [number, number, number]; threshold: number }>
  >(
    () => [
      { pos: [3.95, 2.18, 0.9], size: [0.055, 0.045, 3.5], threshold: 0.05 },
      { pos: [3.35, 2.18, -0.8], size: [1.25, 0.045, 0.055], threshold: 0.25 },
      { pos: [2.73, 2.58, -0.8], size: [0.055, 0.84, 0.055], threshold: 0.42 },
      { pos: [0.45, 2.99, -0.8], size: [4.65, 0.045, 0.055], threshold: 0.58 },
      { pos: [-1.85, 4.1, -0.8], size: [0.055, 2.24, 0.055], threshold: 0.78 }
    ],
    []
  );
  const accountantMeshRefs = useRef<Array<THREE.Mesh | null>>([]);

  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = isMobile ? 52 : 38;
      camera.updateProjectionMatrix();
    }
  }, [camera, isMobile]);

  useFrame((_, rawDelta) => {
    const frameStart = performance.now();
    const delta = Math.min(0.05, rawDelta);

    const targetP = Math.max(0, Math.min(1, progressRef.current));
    if (reducedMotion) {
      dampedProgressRef.current = targetP;
    } else {
      const damp = 1 - Math.pow(1 - 0.08, Math.min(3, delta * 60));
      dampedProgressRef.current += (targetP - dampedProgressRef.current) * damp;
    }
    const progressSettled = Math.abs(targetP - dampedProgressRef.current) <= 0.0008;

    const atmos = sampleAtmosphere(dampedProgressRef.current, atmosRef.current);

    skyUniforms.top.value.copy(atmos.skyTop);
    skyUniforms.horizon.value.copy(atmos.skyHorizon);
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(atmos.skyHorizon);
    }
    gl.toneMappingExposure = atmos.exposure;

    if (dirLightRef.current) {
      dirLightRef.current.color.copy(atmos.dirColor);
      dirLightRef.current.intensity = atmos.dirIntensity;
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.color.copy(atmos.hemiSky);
      hemiLightRef.current.groundColor.copy(atmos.hemiGround);
      hemiLightRef.current.intensity = atmos.hemiIntensity;
    }

    // 900ms ease-in-out camera dolly on chapter change
    const chapter = ROLE_CHAPTERS[activeChapterIdx] ?? ROLE_CHAPTERS[0];
    let targetPose = !inStage ? HERO_CAMERA : chapter.camera;
    let poseKey = !inStage ? 'hero' : `ch-${chapter.id}`;

    if (focusZone) {
      const ov = ZONE_CAMERA_OVERRIDES[focusZone];
      targetPose = { position: ov.pos, target: ov.target };
      poseKey = `zone-${focusZone}`;
    } else if (inStage && chapter.id === 'principal' && principalExpanded && chapter.pullbackCamera) {
      targetPose = chapter.pullbackCamera;
      poseKey = 'ch-principal-pullback';
    }

    const camState = camTransitionRef.current;
    if (camState.poseKey !== poseKey) {
      camState.poseKey = poseKey;
      camState.fromPos.copy(camera.position);
      camState.fromTarget.copy(currentLookRef.current);
      camState.toPos.set(...targetPose.position);
      camState.toTarget.set(...targetPose.target);
      camState.elapsed = reducedMotion ? camState.duration : 0;
    }

    if (camState.elapsed < camState.duration) {
      camState.elapsed = Math.min(camState.duration, camState.elapsed + delta);
      const t = easeInOutCubic(camState.elapsed / camState.duration);
      camera.position.lerpVectors(camState.fromPos, camState.toPos, t);
      currentLookRef.current.lerpVectors(camState.fromTarget, camState.toTarget, t);
    } else {
      camera.position.copy(camState.toPos);
      currentLookRef.current.copy(camState.toTarget);
    }
    camera.lookAt(currentLookRef.current);

    // Chained window lighting: ONLY after strike sequence settles (`zonesLit` = true), never before
    const isChapterLit = inStage && (chapter.id === 'close' || zonesLit);
    const activeLitSet: Set<CampusAnchorId> | 'all' = (() => {
      if (focusZone) return new Set([ZONE_TO_ANCHOR[focusZone]]);
      if (!isChapterLit) return new Set();
      if (chapter.id === 'principal' && principalExpanded) return 'all';
      if (chapter.litZones === 'all') return 'all';
      return new Set(chapter.litZones);
    })();

    const targetGateOpen =
      activeLitSet === 'all' || activeLitSet.has('gate') ? Math.PI * 0.42 : 0;
    if (gateBarRef.current) {
      gateBarRef.current.rotation.z = reducedMotion
        ? targetGateOpen
        : THREE.MathUtils.lerp(gateBarRef.current.rotation.z, targetGateOpen, Math.min(1, delta * 5));
    }

    if (gateBeaconMatRef.current) {
      const targetGateEmissive =
        activeLitSet === 'all' || activeLitSet.has('gate') ? 1.85 : 0;
      gateBeaconMatRef.current.emissiveIntensity = reducedMotion
        ? targetGateEmissive
        : THREE.MathUtils.lerp(
            gateBeaconMatRef.current.emissiveIntensity,
            targetGateEmissive,
            Math.min(1, delta * 8)
          );
    }

    // Chapter 3 Office Admin lights staffWing as a single vertical column; Ch 5/6 light all windows
    windowMatsRef.current.forEach((entry) => {
      const zoneSelected = activeLitSet === 'all' || activeLitSet.has(entry.anchor);
      const columnMask =
        chapter.id === 'office-admin' && inStage && entry.anchor === 'staffWing'
          ? Boolean(entry.isStaffColumn)
          : true;
      const targetEmissive = zoneSelected && columnMask ? (chapter.id === 'close' ? 1.9 : 1.75) : 0;
      entry.mat.emissiveIntensity = reducedMotion
        ? targetEmissive
        : THREE.MathUtils.lerp(entry.mat.emissiveIntensity, targetEmissive, Math.min(1, delta * 8));
    });

    // Accountant bridge line draw (adminWing -> tower)
    const bridgeTarget = inStage && chapter.id === 'accountant' && accountantBridge ? 1 : 0;
    accountantDrawRef.current = reducedMotion
      ? bridgeTarget
      : THREE.MathUtils.lerp(accountantDrawRef.current, bridgeTarget, Math.min(1, delta * 6.5));
    materials.accountantBridgeMat.opacity = accountantDrawRef.current > 0.02 ? 0.95 : 0;
    accountantMeshRefs.current.forEach((m, idx) => {
      if (!m) return;
      const th = accountantSegments[idx]?.threshold ?? 0;
      m.visible = accountantDrawRef.current >= th;
    });

    // Principal pullback + Close wing-to-wing amber circuit lines
    const allWingsCircuitTarget =
      inStage &&
      (chapter.id === 'close' || (chapter.id === 'principal' && principalExpanded && zonesLit))
        ? 0.95
        : 0;
    materials.wingBridgeMat.opacity = reducedMotion
      ? allWingsCircuitTarget
      : THREE.MathUtils.lerp(materials.wingBridgeMat.opacity, allWingsCircuitTarget, Math.min(1, delta * 6));

    // Request next frame ONLY while transitions, lighting lerps, or scroll damping are active
    const gateSettled =
      (!gateBarRef.current || Math.abs(gateBarRef.current.rotation.z - targetGateOpen) <= 0.004) &&
      (!gateBeaconMatRef.current ||
        Math.abs(
          gateBeaconMatRef.current.emissiveIntensity -
            (activeLitSet === 'all' || activeLitSet.has('gate') ? 1.85 : 0)
        ) <= 0.01);
    const bridgeSettled =
      Math.abs(accountantDrawRef.current - bridgeTarget) <= 0.005 &&
      Math.abs(materials.wingBridgeMat.opacity - allWingsCircuitTarget) <= 0.005;
    const windowsSettled = windowMatsRef.current.every((entry) => {
      const zoneSelected = activeLitSet === 'all' || activeLitSet.has(entry.anchor);
      const columnMask =
        chapter.id === 'office-admin' && inStage && entry.anchor === 'staffWing'
          ? Boolean(entry.isStaffColumn)
          : true;
      const targetEmissive = zoneSelected && columnMask ? (chapter.id === 'close' ? 1.9 : 1.75) : 0;
      return Math.abs(entry.mat.emissiveIntensity - targetEmissive) <= 0.01;
    });
    if (
      !reducedMotion &&
      (!progressSettled ||
        camState.elapsed < camState.duration ||
        !gateSettled ||
        !bridgeSettled ||
        !windowsSettled)
    ) {
      invalidate();
    }

    // Screen anchor projection
    if (anchorScreenRef) {
      const outMap = anchorScreenRef.current;
      (Object.keys(CAMPUS_ANCHORS_WORLD) as CampusAnchorId[]).forEach((id) => {
        const [wx, wy, wz] = CAMPUS_ANCHORS_WORLD[id];
        projVec.set(wx, wy, wz).project(camera);
        outMap[id] = {
          x: (projVec.x * 0.5 + 0.5) * size.width,
          y: (-projVec.y * 0.5 + 0.5) * size.height,
          visible: projVec.z > -1 && projVec.z < 1
        };
      });
    }

    const frameMs = performance.now() - frameStart;
    if (typeof window !== 'undefined') {
      const stats = ((window as any).__vidyutFrameStats ||= {
        samples: [] as number[],
        avgMs: 0,
        lastDomSync: 0
      });
      stats.samples.push(frameMs);
      if (stats.samples.length > 60) stats.samples.shift();
      stats.avgMs =
        stats.samples.reduce((acc: number, v: number) => acc + v, 0) / stats.samples.length;
      const now = performance.now();
      if (now - stats.lastDomSync > 500) {
        stats.lastDomSync = now;
        document.documentElement.setAttribute('data-vidyut-frame-ms', stats.avgMs.toFixed(2));
      }
    }
  });

  return (
    <>
      <fog attach="fog" args={['#2a333f', 14, 48]} />
      <FlatSkyGradient topUniform={skyUniforms.top} horizonUniform={skyUniforms.horizon} />

      <directionalLight
        ref={dirLightRef}
        position={[11, 15, 11]}
        intensity={1.05}
        color="#d9e3f0"
        castShadow={!isMobile}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={55}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0005}
      />
      <hemisphereLight
        ref={hemiLightRef}
        intensity={0.62}
        color="#687990"
        groundColor="#1a2029"
      />

      {/* CAMPUS ARCHITECTURAL VOLUMES */}
      <group position={[0, 0, 0]}>
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.02, 0]}
          receiveShadow={!isMobile}
          material={materials.groundMat}
        >
          <circleGeometry args={[120, 48]} />
        </mesh>

        <mesh position={[0, 0.06, 0.8]} receiveShadow={!isMobile} material={materials.courtyardMat}>
          <boxGeometry args={[11.6, 0.12, 10.6]} />
        </mesh>

        <mesh position={[0, 0.14, 2.8]} receiveShadow={!isMobile} material={materials.matteDark}>
          <boxGeometry args={[2.2, 0.04, 5.2]} />
        </mesh>

        {/* MAIN CENTRAL BLOCK (Staff Wing) */}
        <group position={[0, 0.12, -0.8]}>
          <mesh
            position={[0, 1.35, 0]}
            castShadow={!isMobile}
            receiveShadow={!isMobile}
            material={materials.matteMid}
          >
            <boxGeometry args={[5.4, 2.7, 2.6]} />
          </mesh>
          <mesh
            position={[0, 2.78, 0]}
            castShadow={!isMobile}
            receiveShadow={!isMobile}
            material={materials.matteRoof}
          >
            <boxGeometry args={[5.7, 0.16, 2.9]} />
          </mesh>
          <mesh position={[0, 0.18, 1.55]} receiveShadow={!isMobile} material={materials.matteRoof}>
            <boxGeometry args={[2.1, 0.36, 0.7]} />
          </mesh>
        </group>

        {/* CLOCK TOWER */}
        <group position={[-1.85, 0.12, -0.8]}>
          <mesh
            position={[0, 2.45, 0]}
            castShadow={!isMobile}
            receiveShadow={!isMobile}
            material={materials.matteRoof}
          >
            <boxGeometry args={[1.05, 4.9, 1.05]} />
          </mesh>
          <mesh position={[0, 5.02, 0]} material={materials.edgeAccent}>
            <boxGeometry args={[1.22, 0.22, 1.22]} />
          </mesh>
        </group>

        {/* WEST WING */}
        <group position={[-3.95, 0.12, 0.9]}>
          <mesh
            position={[0, 0.95, 0]}
            castShadow={!isMobile}
            receiveShadow={!isMobile}
            material={materials.matteDark}
          >
            <boxGeometry args={[2.1, 1.9, 4.8]} />
          </mesh>
          <mesh position={[0, 1.97, 0]} castShadow={!isMobile} material={materials.matteRoof}>
            <boxGeometry args={[2.3, 0.14, 5.0]} />
          </mesh>
        </group>

        {/* EAST WING (Admin Wing) */}
        <group position={[3.95, 0.12, 0.9]}>
          <mesh
            position={[0, 0.95, 0]}
            castShadow={!isMobile}
            receiveShadow={!isMobile}
            material={materials.matteDark}
          >
            <boxGeometry args={[2.1, 1.9, 4.8]} />
          </mesh>
          <mesh position={[0, 1.97, 0]} castShadow={!isMobile} material={materials.matteRoof}>
            <boxGeometry args={[2.3, 0.14, 5.0]} />
          </mesh>
        </group>

        {!isMobile && (
          <group position={[0, 0.14, 1.6]}>
            <mesh position={[-1.5, 0.14, 0]} castShadow material={materials.edgeAccent}>
              <boxGeometry args={[0.9, 0.22, 0.35]} />
            </mesh>
            <mesh position={[1.5, 0.14, 0]} castShadow material={materials.edgeAccent}>
              <boxGeometry args={[0.9, 0.22, 0.35]} />
            </mesh>
          </group>
        )}

        {/* ENTRANCE GATE */}
        <group position={[0, 0.12, 5.5]}>
          <mesh position={[-1.25, 0.72, 0]} castShadow={!isMobile} material={materials.matteRoof}>
            <boxGeometry args={[0.42, 1.44, 0.42]} />
          </mesh>
          <mesh position={[1.25, 0.72, 0]} castShadow={!isMobile} material={materials.matteRoof}>
            <boxGeometry args={[0.42, 1.44, 0.42]} />
          </mesh>
          <mesh position={[-1.25, 1.54, 0]}>
            <boxGeometry args={[0.24, 0.16, 0.24]} />
            <meshStandardMaterial
              ref={gateBeaconMatRef}
              color="#282d35"
              emissive="#F0A928"
              emissiveIntensity={0}
            />
          </mesh>
          <group ref={gateBarRef} position={[-1.02, 0.68, 0]}>
            <mesh position={[1.0, 0, 0]} material={materials.edgeAccent}>
              <boxGeometry args={[2.0, 0.08, 0.08]} />
            </mesh>
          </group>
        </group>

        {/* BUS BAY SHELTER */}
        <group position={[3.9, 0.12, 5.2]}>
          <mesh position={[0, 1.18, 0]} castShadow={!isMobile} material={materials.matteRoof}>
            <boxGeometry args={[3.2, 0.1, 1.25]} />
          </mesh>
          <mesh position={[-1.3, 0.58, -0.35]} material={materials.edgeAccent}>
            <boxGeometry args={[0.1, 1.16, 0.1]} />
          </mesh>
          <mesh position={[1.3, 0.58, -0.35]} material={materials.edgeAccent}>
            <boxGeometry args={[0.1, 1.16, 0.1]} />
          </mesh>
          <mesh position={[0, 0.04, 0.5]} material={materials.matteDark}>
            <boxGeometry args={[3.6, 0.08, 0.25]} />
          </mesh>
        </group>

        {/* ZONE WINDOWS */}
        {windowSlots.map((slot, index) => (
          <mesh key={slot.id} position={slot.pos} material={windowMatsRef.current[index].mat}>
            <boxGeometry args={slot.size} />
          </mesh>
        ))}

        {/* ACCOUNTANT AMBER LINE: adminWing -> tower */}
        {accountantSegments.map((seg, idx) => (
          <mesh
            key={`acct-bridge-${idx}`}
            ref={(el) => {
              accountantMeshRefs.current[idx] = el;
            }}
            position={seg.pos}
            material={materials.accountantBridgeMat}
            visible={false}
          >
            <boxGeometry args={seg.size} />
          </mesh>
        ))}

        {/* PRINCIPAL & CLOSE ROOF-LEVEL AMBER LINES BETWEEN ALL WINGS */}
        {roofCircuitSegments.map((seg, idx) => (
          <mesh key={`wing-bridge-${idx}`} position={seg.pos} material={materials.wingBridgeMat}>
            <boxGeometry args={seg.size} />
          </mesh>
        ))}
      </group>
    </>
  );
};

interface CampusSceneCanvasProps {
  progressRef: React.MutableRefObject<number>;
  activeChapterIdx: number;
  inStage: boolean;
  zonesLit?: boolean;
  accountantBridge?: boolean;
  principalExpanded?: boolean;
  anchorScreenRef?: React.MutableRefObject<AnchorScreenMap>;
  focusZone?: CampusZone | null;
  className?: string;
}

export const CampusSceneCanvas: React.FC<CampusSceneCanvasProps> = ({
  progressRef,
  activeChapterIdx,
  inStage,
  zonesLit = false,
  accountantBridge = false,
  principalExpanded = false,
  anchorScreenRef,
  focusZone = null,
  className = 'fixed inset-0 z-0 pointer-events-none'
}) => {
  const [isTabActive, setIsTabActive] = useState(
    typeof document !== 'undefined' ? !document.hidden : true
  );
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [reducedMotion, setReducedMotion] = useState(
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => setIsTabActive(!document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <div className={className} aria-hidden="true">
      <Canvas
        shadows={!isMobile}
        dpr={isMobile ? 1 : [1, 1.5]}
        frameloop={isTabActive ? 'demand' : 'never'}
        camera={{
          position: HERO_CAMERA.position,
          fov: isMobile ? 52 : 38,
          near: 0.5,
          far: 120
        }}
        gl={{
          antialias: !isMobile,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.9
        }}
      >
        <CampusArchitecture
          progressRef={progressRef}
          activeChapterIdx={activeChapterIdx}
          inStage={inStage}
          zonesLit={zonesLit}
          accountantBridge={accountantBridge}
          principalExpanded={principalExpanded}
          anchorScreenRef={anchorScreenRef}
          focusZone={focusZone}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
        />
      </Canvas>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 55% 48%, transparent 56%, rgba(17, 19, 21, 0.22) 100%)'
        }}
      />
    </div>
  );
};

export default CampusSceneCanvas;
