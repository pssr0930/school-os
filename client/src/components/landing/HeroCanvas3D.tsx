import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Original abstract Three.js architectural sculpture for the VIDYUT Hero.
 * Represents modular school systems converging into precision order.
 * Respects prefers-reduced-motion and falls back cleanly if WebGL is unavailable.
 */
export const HeroCanvas3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 520;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.3, 8.2);

    const group = new THREE.Group();
    scene.add(group);

    // Subtle directional & ambient lighting
    const ambientLight = new THREE.AmbientLight(0xf4f0e7, 0.55);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xf0a928, 1.35);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf4f0e7, 0.6);
    rimLight.position.set(-5, -3, 4);
    scene.add(rimLight);

    const disposables: Array<{ dispose: () => void }> = [];

    // 1. Precision steel-grey wireframe outer lattice
    const outerGeo = new THREE.IcosahedronGeometry(2.35, 1);
    const outerEdges = new THREE.EdgesGeometry(outerGeo);
    const outerMat = new THREE.LineBasicMaterial({
      color: 0x303438,
      transparent: true,
      opacity: 0.75
    });
    const outerMesh = new THREE.LineSegments(outerEdges, outerMat);
    group.add(outerMesh);
    disposables.push(outerGeo, outerEdges, outerMat);

    // 2. Central architectural core (graphite + subtle amber accent ring)
    const coreGeo = new THREE.OctahedronGeometry(1.15, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x191c1f,
      metalness: 0.65,
      roughness: 0.35
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);
    disposables.push(coreGeo, coreMat);

    const coreWireGeo = new THREE.EdgesGeometry(coreGeo);
    const coreWireMat = new THREE.LineBasicMaterial({
      color: 0xf0a928,
      transparent: true,
      opacity: 0.85
    });
    const coreWire = new THREE.LineSegments(coreWireGeo, coreWireMat);
    coreWire.scale.setScalar(1.015);
    group.add(coreWire);
    disposables.push(coreWireGeo, coreWireMat);

    // 3. Three calibrated orbital rings representing connected operations
    const ringGeo = new THREE.TorusGeometry(2.85, 0.014, 12, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf0a928,
      transparent: true,
      opacity: 0.42
    });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.14;
    group.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(3.35, 0.01, 12, 96);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xf4f0e7,
      transparent: true,
      opacity: 0.2
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.y = -Math.PI * 0.22;
    group.add(ring2);
    disposables.push(ringGeo, ringMat, ring2Geo, ring2Mat);

    // 4. Precision satellite nodes around the core
    const nodeGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
    const nodeMatAmber = new THREE.MeshStandardMaterial({
      color: 0xf0a928,
      metalness: 0.4,
      roughness: 0.3
    });
    const nodeMatIvory = new THREE.MeshStandardMaterial({
      color: 0xf4f0e7,
      metalness: 0.3,
      roughness: 0.4
    });
    disposables.push(nodeGeo, nodeMatAmber, nodeMatIvory);

    const nodePositions: Array<[number, number, number]> = [
      [2.45, 0.85, 0.4],
      [-2.35, -0.95, 0.6],
      [1.1, -2.15, -0.7],
      [-1.35, 2.05, -0.5],
      [0.3, 2.55, 0.9],
      [-0.45, -2.45, 0.8]
    ];

    const nodes = nodePositions.map(([x, y, z], idx) => {
      const m = new THREE.Mesh(nodeGeo, idx % 2 === 0 ? nodeMatAmber : nodeMatIvory);
      m.position.set(x, y, z);
      group.add(m);
      return m;
    });

    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotion || e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetMouseX = nx * 0.28;
      targetMouseY = ny * 0.2;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 600;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Render initial frame immediately
    renderer.render(scene, camera);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      if (reducedMotion) return;
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      currentMouseX += (targetMouseX - currentMouseX) * 0.045;
      currentMouseY += (targetMouseY - currentMouseY) * 0.045;

      group.rotation.y = t * 0.12 + currentMouseX;
      group.rotation.x = Math.sin(t * 0.25) * 0.08 - currentMouseY;

      coreMesh.rotation.y = -t * 0.22;
      coreWire.rotation.y = -t * 0.22;
      ring1.rotation.z = t * 0.09;
      ring2.rotation.z = -t * 0.07;

      nodes.forEach((node, i) => {
        node.rotation.x = t * 0.4 + i;
        node.rotation.y = t * 0.3 + i;
      });

      renderer.render(scene, camera);
    };

    if (!reducedMotion) {
      animate();
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        className="flex h-full w-full items-center justify-center rounded-lg border border-[#303438] bg-[#191C1F]/60"
        aria-hidden="true"
      >
        <div className="h-44 w-44 rounded-full border border-[#F0A928]/40 flex items-center justify-center">
          <div className="h-24 w-24 rotate-45 border border-[#F4F0E7]/30" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-[340px] sm:h-[420px] lg:h-[520px] w-full select-none"
      aria-hidden="true"
    />
  );
};
