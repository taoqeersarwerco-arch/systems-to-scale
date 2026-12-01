import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export interface HeroTopic4DObjectProps {
  topicSlug: string;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

/**
 * Renders a complete, volumetric, monochromatic 3D architectural object
 * inside its own orbital ecosystem (solid shaded core, beveled rings,
 * orbiting satellites, and ambient particle field) driven by ScrollTrigger + pointer.
 */
export const HeroTopic4DObject: React.FC<HeroTopic4DObjectProps> = ({
  topicSlug,
  scrollProgressRef,
  pointerRef
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 7.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio monochromatic lighting rig for volumetric depth
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd4d4d8, 1.5);
    rimLight.position.set(-5, -3, -4);
    scene.add(rimLight);

    const topSpot = new THREE.PointLight(0xffffff, 2.2, 18);
    topSpot.position.set(0, 4, 3);
    scene.add(topSpot);

    const ecosystem = new THREE.Group();
    scene.add(ecosystem);

    // Shared monochromatic physical materials (obsidian core + brushed platinum)
    const obsidianMat = new THREE.MeshPhysicalMaterial({
      color: 0x161618,
      metalness: 0.78,
      roughness: 0.24,
      clearcoat: 0.9,
      clearcoatRoughness: 0.15,
      flatShading: true
    });

    const platinumMat = new THREE.MeshStandardMaterial({
      color: 0xe4e4e7,
      metalness: 0.88,
      roughness: 0.22
    });

    const subtleSilverMat = new THREE.MeshStandardMaterial({
      color: 0x71717a,
      metalness: 0.75,
      roughness: 0.32
    });

    const disposables: Array<{ dispose: () => void }> = [
      obsidianMat,
      platinumMat,
      subtleSilverMat
    ];

    // 1. Central Volumetric Core (distinct complete geometry per topic)
    let coreMesh: THREE.Mesh;
    let innerHaloMesh: THREE.Mesh | null = null;

    if (topicSlug === 'ai-automation' || topicSlug === 'e-commerce') {
      const knotGeo = new THREE.TorusKnotGeometry(1.05, 0.3, 140, 24, 2, 3);
      disposables.push(knotGeo);
      coreMesh = new THREE.Mesh(knotGeo, obsidianMat);
      ecosystem.add(coreMesh);
    } else if (topicSlug === 'marketing-ads' || topicSlug === 'web-design') {
      const octGeo = new THREE.OctahedronGeometry(1.35, 1);
      disposables.push(octGeo);
      coreMesh = new THREE.Mesh(octGeo, obsidianMat);
      ecosystem.add(coreMesh);
    } else {
      // Customer Service / CRM: Complete faceted Icosahedron Core + inner platinum octahedron shell
      const icoGeo = new THREE.IcosahedronGeometry(1.18, 1);
      disposables.push(icoGeo);
      coreMesh = new THREE.Mesh(icoGeo, obsidianMat);
      ecosystem.add(coreMesh);

      const shellGeo = new THREE.DodecahedronGeometry(1.26, 0);
      const shellMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0.3,
        roughness: 0.1,
        transmission: 0.35,
        transparent: true,
        opacity: 0.22,
        flatShading: true
      });
      disposables.push(shellGeo, shellMat);
      innerHaloMesh = new THREE.Mesh(shellGeo, shellMat);
      ecosystem.add(innerHaloMesh);
    }

    // 2. Complete Solid Orbital Rings (Ecosystem Layers)
    const ring1Geo = new THREE.TorusGeometry(1.88, 0.032, 20, 100);
    const ring2Geo = new THREE.TorusGeometry(2.35, 0.022, 18, 110);
    const ring3Geo = new THREE.TorusGeometry(2.75, 0.015, 16, 120);
    disposables.push(ring1Geo, ring2Geo, ring3Geo);

    const ring1 = new THREE.Mesh(ring1Geo, platinumMat);
    ring1.rotation.x = Math.PI / 2.5;
    ring1.rotation.y = 0.35;
    ecosystem.add(ring1);

    const ring2 = new THREE.Mesh(ring2Geo, subtleSilverMat);
    ring2.rotation.x = -Math.PI / 3.2;
    ring2.rotation.y = -0.5;
    ecosystem.add(ring2);

    const ring3 = new THREE.Mesh(ring3Geo, subtleSilverMat);
    ring3.rotation.x = Math.PI / 5;
    ring3.rotation.y = 0.85;
    ecosystem.add(ring3);

    // 3. Orbiting Solid Satellites (Moons / Signal Capsules)
    const satelliteGeo = new THREE.SphereGeometry(0.11, 20, 20);
    const smallSatGeo = new THREE.SphereGeometry(0.065, 16, 16);
    disposables.push(satelliteGeo, smallSatGeo);

    const satellites: Array<{ mesh: THREE.Mesh; radius: number; speed: number; tilt: number; phase: number }> = [
      { mesh: new THREE.Mesh(satelliteGeo, platinumMat), radius: 1.88, speed: 0.7, tilt: Math.PI / 2.5, phase: 0 },
      { mesh: new THREE.Mesh(satelliteGeo, platinumMat), radius: 2.35, speed: -0.52, tilt: -Math.PI / 3.2, phase: 2.1 },
      { mesh: new THREE.Mesh(smallSatGeo, platinumMat), radius: 2.75, speed: 0.42, tilt: Math.PI / 5, phase: 4.2 },
      { mesh: new THREE.Mesh(smallSatGeo, subtleSilverMat), radius: 2.1, speed: -0.65, tilt: 0.4, phase: 1.1 }
    ];
    satellites.forEach((s) => ecosystem.add(s.mesh));

    // 4. Ambient 3D Particle Ecosystem (Dust / Starfield around the object)
    const particleCount = 140;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.6 + Math.random() * 2.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      particlePositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      particlePositions[i * 3 + 2] = r * Math.cos(phi);
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.032,
      transparent: true,
      opacity: 0.55
    });
    disposables.push(particleGeo, particleMat);
    const particles = new THREE.Points(particleGeo, particleMat);
    ecosystem.add(particles);

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId = 0;
    let time = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const scroll = scrollProgressRef.current;

      if (!isReduced) {
        time += 0.007;
      }

      // Volumetric core + shell rotation driven by time + GSAP ScrollTrigger progress
      coreMesh.rotation.y = time * 0.45 + scroll * Math.PI * 1.4;
      coreMesh.rotation.x = time * 0.25 + scroll * Math.PI * 0.6;
      if (innerHaloMesh) {
        innerHaloMesh.rotation.y = -time * 0.35 - scroll * Math.PI;
        innerHaloMesh.rotation.z = time * 0.2;
      }

      // Orbital rings precession
      ring1.rotation.z = time * 0.28 + scroll * 1.2;
      ring2.rotation.z = -time * 0.22 - scroll * 0.9;
      ring3.rotation.z = time * 0.16 + scroll * 0.6;

      // Orbiting satellites
      satellites.forEach((s) => {
        const a = s.phase + time * s.speed + scroll * s.speed * 2.2;
        s.mesh.position.set(
          Math.cos(a) * s.radius,
          Math.sin(a) * Math.sin(s.tilt) * s.radius * 0.65,
          Math.sin(a) * Math.cos(s.tilt) * s.radius
        );
      });

      particles.rotation.y = time * 0.08 + scroll * 0.5;
      particles.rotation.x = scroll * 0.25;

      // Smooth pointer parallax on the entire ecosystem
      const targetY = pointerRef.current.x * 0.32;
      const targetX = -pointerRef.current.y * 0.22;
      ecosystem.rotation.y += (targetY - ecosystem.rotation.y) * 0.06;
      ecosystem.rotation.x += (targetX - ecosystem.rotation.x) * 0.06;

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const cw = container.clientWidth || 480;
      const ch = container.clientHeight || 480;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [topicSlug, scrollProgressRef, pointerRef]);

  return (
    <div
      ref={mountRef}
      style={{ width: '100%', height: '100%' }}
      aria-hidden="true"
    />
  );
};
