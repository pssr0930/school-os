import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Custom geometric architectural composition for the VIDYUT Hero.
 * Precision dimensional planes, calibrated hairlines, and controlled electric amber accents.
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

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 520;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(1.2, 0.7, 9.2);
    camera.lookAt(0, 0, 0);

    const root = new THREE.Group();
    root.rotation.y = -0.34;
    root.rotation.x = 0.14;
    scene.add(root);

    // Calibrated architectural lighting
    const ambient = new THREE.AmbientLight(0xf4f0e7, 0.45);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xf4f0e7, 1.15);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const amberRim = new THREE.DirectionalLight(0xf0a928, 1.45);
    amberRim.position.set(-5, 2, 4);
    scene.add(amberRim);

    const disposables: Array<{ dispose: () => void }> = [];

    const slabMatDark = new THREE.MeshStandardMaterial({
      color: 0x191c1f,
      metalness: 0.45,
      roughness: 0.55
    });
    const slabMatDeep = new THREE.MeshStandardMaterial({
      color: 0x111315,
      metalness: 0.5,
      roughness: 0.45
    });
    const borderMat = new THREE.LineBasicMaterial({
      color: 0x34383a,
      transparent: true,
      opacity: 0.9
    });
    const amberBorderMat = new THREE.LineBasicMaterial({
      color: 0xf0a928,
      transparent: true,
      opacity: 0.85
    });
    const amberBarMat = new THREE.MeshBasicMaterial({
      color: 0xf0a928
    });
    const ivoryBarMat = new THREE.MeshBasicMaterial({
      color: 0xf4f0e7,
      transparent: true,
      opacity: 0.65
    });

    disposables.push(slabMatDark, slabMatDeep, borderMat, amberBorderMat, amberBarMat, ivoryBarMat);

    // Three stepped architectural planes representing unified institutional structure
    const planesSpec = [
      { w: 3.1, h: 3.9, d: 0.14, x: -0.55, y: 0.25, z: -0.85, amberEdge: false },
      { w: 3.1, h: 3.9, d: 0.14, x: 0.05, y: -0.05, z: 0.0, amberEdge: true },
      { w: 3.1, h: 3.9, d: 0.14, x: 0.65, y: -0.35, z: 0.85, amberEdge: false }
    ];

    const planes: THREE.Group[] = planesSpec.map((spec, idx) => {
      const planeGroup = new THREE.Group();
      planeGroup.position.set(spec.x, spec.y, spec.z);

      const boxGeo = new THREE.BoxGeometry(spec.w, spec.h, spec.d);
      const mesh = new THREE.Mesh(boxGeo, idx === 1 ? slabMatDeep : slabMatDark);
      planeGroup.add(mesh);

      const edgesGeo = new THREE.EdgesGeometry(boxGeo);
      const edges = new THREE.LineSegments(edgesGeo, spec.amberEdge ? amberBorderMat : borderMat);
      planeGroup.add(edges);

      disposables.push(boxGeo, edgesGeo);
      root.add(planeGroup);
      return planeGroup;
    });

    // Precision horizontal datum bars across the central plane
    const datumBars = [
      { w: 1.9, h: 0.045, d: 0.04, x: -0.3, y: 1.15, z: 0.1, mat: amberBarMat },
      { w: 1.25, h: 0.03, d: 0.04, x: -0.62, y: 0.85, z: 0.1, mat: ivoryBarMat },
      { w: 2.2, h: 0.03, d: 0.04, x: 0.5, y: -0.95, z: 0.95, mat: amberBarMat }
    ];
    datumBars.forEach((b) => {
      const geo = new THREE.BoxGeometry(b.w, b.h, b.d);
      const mesh = new THREE.Mesh(geo, b.mat);
      mesh.position.set(b.x, b.y, b.z);
      root.add(mesh);
      disposables.push(geo);
    });

    // Architectural coordinate frame around composition
    const frameGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(5.2, 5.2, 2.8));
    const frameLines = new THREE.LineSegments(
      frameGeo,
      new THREE.LineBasicMaterial({ color: 0x34383a, transparent: true, opacity: 0.35 })
    );
    root.add(frameLines);
    disposables.push(frameGeo);

    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotion || e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetX = nx * 0.14;
      targetY = ny * 0.1;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    renderer.render(scene, camera);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      if (reducedMotion) return;
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      currX += (targetX - currX) * 0.04;
      currY += (targetY - currY) * 0.04;

      root.rotation.y = -0.34 + currX + Math.sin(t * 0.35) * 0.03;
      root.rotation.x = 0.14 - currY + Math.cos(t * 0.28) * 0.02;

      planes[0].position.z = -0.85 + Math.sin(t * 0.6) * 0.04;
      planes[2].position.z = 0.85 - Math.sin(t * 0.6) * 0.04;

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
        className="relative flex h-[360px] sm:h-[440px] lg:h-[520px] w-full items-center justify-center border border-[#34383A] bg-[#191C1F]"
        aria-hidden="true"
      >
        <div className="relative h-64 w-52 border border-[#F0A928]/70 bg-[#111315]">
          <div className="absolute -left-5 -top-5 h-64 w-52 border border-[#34383A]" />
          <div className="absolute left-6 top-8 h-1 w-24 bg-[#F0A928]" />
          <div className="absolute left-6 top-12 h-0.5 w-16 bg-[#F4F0E7]/40" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-[340px] sm:h-[440px] lg:h-[520px] w-full select-none"
      aria-hidden="true"
    />
  );
};
