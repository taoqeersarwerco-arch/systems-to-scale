import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export interface HeroTopic4DObjectProps {
  topicSlug: string;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

/**
 * Custom 3D Lemniscate / Infinity Curve with smooth Z-depth weave
 * so both loops cross cleanly in 3D space without flat self-intersection.
 */
class InfinityLoopCurve extends THREE.Curve<THREE.Vector3> {
  private scale: number;
  private depthOffset: number;

  constructor(scale = 1.9, depthOffset = 0) {
    super();
    this.scale = scale;
    this.depthOffset = depthOffset;
  }

  getPoint(t: number, optionalTarget = new THREE.Vector3()): THREE.Vector3 {
    const a = t * Math.PI * 2;
    const x = this.scale * Math.sin(a);
    const y = this.scale * 0.52 * Math.sin(2 * a);
    const z = (this.scale * 0.34 + this.depthOffset) * Math.cos(a);
    return optionalTarget.set(x, y, z);
  }
}

/**
 * Renders a complete, volumetric, monochromatic 3D Infinity ecosystem
 * (solid sculpted infinity ribbon, platinum tracer loop, orbital rings,
 * orbiting satellites, and ambient particle field) rotating across X, Y, and Z
 * axes as the user scrolls with Lenis + GSAP ScrollTrigger.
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
    camera.position.set(0, 0.15, 7.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio monochromatic lighting rig for crisp metallic & obsidian highlights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.48);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe4e4e7, 1.7);
    rimLight.position.set(-5, -3, -4);
    scene.add(rimLight);

    const topSpot = new THREE.PointLight(0xffffff, 2.4, 20);
    topSpot.position.set(0, 4, 3);
    scene.add(topSpot);

    const backRimLight = new THREE.PointLight(0xffffff, 2.8, 16);
    backRimLight.position.set(0, 0.5, -4.2);
    scene.add(backRimLight);

    const ecosystem = new THREE.Group();
    scene.add(ecosystem);

    // Smooth monochromatic physical materials
    const obsidianMat = new THREE.MeshPhysicalMaterial({
      color: 0x27272c,
      metalness: 0.82,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12
    });

    const platinumMat = new THREE.MeshStandardMaterial({
      color: 0xf4f4f5,
      metalness: 0.9,
      roughness: 0.18
    });

    const subtleSilverMat = new THREE.MeshStandardMaterial({
      color: 0x71717a,
      metalness: 0.78,
      roughness: 0.28
    });

    const disposables: Array<{ dispose: () => void }> = [
      obsidianMat,
      platinumMat,
      subtleSilverMat
    ];

    // 1. Central Volumetric Infinity Sculpture (or topic-specific twist)
    const infinityGroup = new THREE.Group();
    ecosystem.add(infinityGroup);

    const primaryCurve = new InfinityLoopCurve(1.85, 0);
    const tracerCurve = new InfinityLoopCurve(1.92, 0.14);

    if (topicSlug === 'ai-automation' || topicSlug === 'e-commerce') {
      // Interlocked trefoil-infinity hybrid for automation & commerce
      const knotGeo = new THREE.TorusKnotGeometry(1.12, 0.26, 180, 28, 2, 3);
      disposables.push(knotGeo);
      const knotMesh = new THREE.Mesh(knotGeo, obsidianMat);
      infinityGroup.add(knotMesh);

      const tracerGeo = new THREE.TubeGeometry(tracerCurve, 180, 0.028, 16, true);
      disposables.push(tracerGeo);
      const tracerMesh = new THREE.Mesh(tracerGeo, platinumMat);
      infinityGroup.add(tracerMesh);
    } else {
      // Sculpted 3D Infinity Loop + Platinum Parallel Tracer Ribbon
      const infinityGeo = new THREE.TubeGeometry(primaryCurve, 220, 0.24, 32, true);
      const tracerGeo = new THREE.TubeGeometry(tracerCurve, 220, 0.032, 16, true);
      disposables.push(infinityGeo, tracerGeo);

      const infinityMesh = new THREE.Mesh(infinityGeo, obsidianMat);
      const tracerMesh = new THREE.Mesh(tracerGeo, platinumMat);
      infinityGroup.add(infinityMesh);
      infinityGroup.add(tracerMesh);
    }

    // 2. Ecosystem Orbital Rings
    const ring1Geo = new THREE.TorusGeometry(2.38, 0.022, 18, 110);
    const ring2Geo = new THREE.TorusGeometry(2.78, 0.014, 16, 120);
    disposables.push(ring1Geo, ring2Geo);

    const ring1 = new THREE.Mesh(ring1Geo, platinumMat);
    ring1.rotation.x = Math.PI / 2.6;
    ring1.rotation.y = 0.35;
    ecosystem.add(ring1);

    const ring2 = new THREE.Mesh(ring2Geo, subtleSilverMat);
    ring2.rotation.x = -Math.PI / 3.1;
    ring2.rotation.y = -0.45;
    ecosystem.add(ring2);

    // 3. Orbiting Satellites gliding along both the Infinity path & outer rings
    const satelliteGeo = new THREE.SphereGeometry(0.1, 20, 20);
    const smallSatGeo = new THREE.SphereGeometry(0.062, 16, 16);
    disposables.push(satelliteGeo, smallSatGeo);

    const infinitySat1 = new THREE.Mesh(satelliteGeo, platinumMat);
    const infinitySat2 = new THREE.Mesh(smallSatGeo, platinumMat);
    infinityGroup.add(infinitySat1);
    infinityGroup.add(infinitySat2);

    const outerSatellites: Array<{
      mesh: THREE.Mesh;
      radius: number;
      speed: number;
      tilt: number;
      phase: number;
    }> = [
      { mesh: new THREE.Mesh(satelliteGeo, platinumMat), radius: 2.38, speed: 0.65, tilt: Math.PI / 2.6, phase: 0 },
      { mesh: new THREE.Mesh(smallSatGeo, subtleSilverMat), radius: 2.78, speed: -0.48, tilt: -Math.PI / 3.1, phase: 2.2 }
    ];
    outerSatellites.forEach((s) => ecosystem.add(s.mesh));

    // 4. Ambient 3D Particle Ecosystem
    const particleCount = 140;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.75 + Math.random() * 2.2;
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

      // Multi-axis X, Y, Z rotation driven smoothly by scroll + time
      infinityGroup.rotation.y = time * 0.35 + scroll * Math.PI * 1.85;
      infinityGroup.rotation.x = Math.sin(time * 0.45) * 0.22 + scroll * Math.PI * 1.15;
      infinityGroup.rotation.z = Math.cos(time * 0.3) * 0.14 + scroll * Math.PI * 0.65;

      // Glide satellites directly along the 3D infinity trajectory
      const t1 = (time * 0.14 + scroll * 0.85) % 1;
      const t2 = (t1 + 0.5) % 1;
      infinitySat1.position.copy(tracerCurve.getPointAt(t1));
      infinitySat2.position.copy(tracerCurve.getPointAt(t2));

      // Counter-rotating ecosystem rings
      ring1.rotation.z = time * 0.26 + scroll * 1.3;
      ring2.rotation.z = -time * 0.2 - scroll * 0.95;

      outerSatellites.forEach((s) => {
        const a = s.phase + time * s.speed + scroll * s.speed * 2.2;
        s.mesh.position.set(
          Math.cos(a) * s.radius,
          Math.sin(a) * Math.sin(s.tilt) * s.radius * 0.65,
          Math.sin(a) * Math.cos(s.tilt) * s.radius
        );
      });

      particles.rotation.y = time * 0.08 + scroll * 0.6;
      particles.rotation.x = scroll * 0.35;

      // Smooth pointer parallax on the entire ecosystem
      const targetY = pointerRef.current.x * 0.34;
      const targetX = -pointerRef.current.y * 0.24;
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
