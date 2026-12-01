import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export interface HeroTopic4DObjectProps {
  topicSlug: string;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

/**
 * Projects a 4D point (x, y, z, w) through XW and ZW 4D rotation planes
 * into 3D space (x', y', z') using stereographic perspective.
 */
function project4DTo3D(
  v: [number, number, number, number],
  xw: number,
  zw: number,
  yw: number,
  scale = 1.35
): THREE.Vector3 {
  let [x, y, z, w] = v;

  // Rotate in XW plane
  const cosXW = Math.cos(xw);
  const sinXW = Math.sin(xw);
  const x1 = x * cosXW - w * sinXW;
  const w1 = x * sinXW + w * cosXW;
  x = x1;
  w = w1;

  // Rotate in YW plane
  const cosYW = Math.cos(yw);
  const sinYW = Math.sin(yw);
  const y1 = y * cosYW - w * sinYW;
  const w2 = y * sinYW + w * cosYW;
  y = y1;
  w = w2;

  // Rotate in ZW plane
  const cosZW = Math.cos(zw);
  const sinZW = Math.sin(zw);
  const z1 = z * cosZW - w * sinZW;
  const w3 = z * sinZW + w * cosZW;
  z = z1;
  w = w3;

  // Perspective projection from 4D -> 3D
  const distance = 2.65;
  const factor = (distance / (distance - w)) * scale;
  return new THREE.Vector3(x * factor, y * factor, z * factor);
}

/**
 * Generates the 16 vertices and 32 edges of a 4D Tesseract (Hypercube).
 */
function createTesseractData(): {
  vertices: [number, number, number, number][];
  edges: [number, number][];
} {
  const vertices: [number, number, number, number][] = [];
  for (let i = 0; i < 16; i++) {
    vertices.push([
      i & 1 ? 1 : -1,
      i & 2 ? 1 : -1,
      i & 4 ? 1 : -1,
      i & 8 ? 1 : -1
    ]);
  }
  const edges: [number, number][] = [];
  for (let i = 0; i < 16; i++) {
    for (let j = i + 1; j < 16; j++) {
      const diff = i ^ j;
      if (diff && (diff & (diff - 1)) === 0) {
        edges.push([i, j]);
      }
    }
  }
  return { vertices, edges };
}

/**
 * Generates a 16-cell (4D Orthoplex / Cross-Polytope) for non-CRM topics.
 */
function create16CellData(): {
  vertices: [number, number, number, number][];
  edges: [number, number][];
} {
  const vertices: [number, number, number, number][] = [
    [1.35, 0, 0, 0],
    [-1.35, 0, 0, 0],
    [0, 1.35, 0, 0],
    [0, -1.35, 0, 0],
    [0, 0, 1.35, 0],
    [0, 0, -1.35, 0],
    [0, 0, 0, 1.35],
    [0, 0, 0, -1.35]
  ];
  const edges: [number, number][] = [];
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      // Connect every vertex except its direct opposite
      if (Math.floor(i / 2) !== Math.floor(j / 2)) {
        edges.push([i, j]);
      }
    }
  }
  return { vertices, edges };
}

export const HeroTopic4DObject: React.FC<HeroTopic4DObjectProps> = ({
  topicSlug,
  scrollProgressRef,
  pointerRef
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 460;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const useTesseract =
      topicSlug === 'customer-service' ||
      topicSlug === 'virtual-assistance' ||
      topicSlug === 'personal-assistance';

    const useTorusKnot = topicSlug === 'ai-automation' || topicSlug === 'e-commerce';

    let disposeCustom: () => void = () => {};

    if (useTorusKnot) {
      // 4D-inspired Torus Knot + Orthoplex Shell for Automation & E-Commerce
      const knotGeo = new THREE.TorusKnotGeometry(1.35, 0.32, 120, 18, 2, 3);
      const knotMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.24
      });
      const knotMesh = new THREE.Mesh(knotGeo, knotMat);
      rootGroup.add(knotMesh);

      const shellGeo = new THREE.IcosahedronGeometry(2.15, 1);
      const shellMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.12
      });
      const shellMesh = new THREE.Mesh(shellGeo, shellMat);
      rootGroup.add(shellMesh);

      disposeCustom = () => {
        knotGeo.dispose();
        knotMat.dispose();
        shellGeo.dispose();
        shellMat.dispose();
      };
    } else {
      // True 4D Polytope Projection (Tesseract for CRM/Customer Service, 16-Cell for other topics)
      const polytope = useTesseract ? createTesseractData() : create16CellData();

      const edgePositions = new Float32Array(polytope.edges.length * 2 * 3);
      const edgeGeo = new THREE.BufferGeometry();
      edgeGeo.setAttribute('position', new THREE.BufferAttribute(edgePositions, 3));
      const edgeMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.42
      });
      const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);
      rootGroup.add(edgeLines);

      const nodeGeo = new THREE.SphereGeometry(0.055, 10, 10);
      const nodeMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.85
      });
      const nodeMeshes = polytope.vertices.map(() => {
        const m = new THREE.Mesh(nodeGeo, nodeMat);
        rootGroup.add(m);
        return m;
      });

      // Subtle outer orbital halo
      const haloGeo = new THREE.TorusGeometry(2.55, 0.008, 8, 96);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.14
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = Math.PI / 2.6;
      rootGroup.add(halo);

      // Store update function on rootGroup.userData
      rootGroup.userData.update4D = (t: number, scroll: number) => {
        const xw = t * 0.55 + scroll * Math.PI * 1.4;
        const yw = t * 0.32 + scroll * Math.PI * 0.8;
        const zw = t * 0.41 + scroll * Math.PI * 1.1;

        const projected = polytope.vertices.map((v) =>
          project4DTo3D(v, xw, zw, yw, useTesseract ? 1.12 : 1.38)
        );

        const posAttr = edgeGeo.getAttribute('position') as THREE.BufferAttribute;
        polytope.edges.forEach(([a, b], idx) => {
          const pa = projected[a];
          const pb = projected[b];
          posAttr.setXYZ(idx * 2, pa.x, pa.y, pa.z);
          posAttr.setXYZ(idx * 2 + 1, pb.x, pb.y, pb.z);
        });
        posAttr.needsUpdate = true;

        nodeMeshes.forEach((m, idx) => {
          m.position.copy(projected[idx]);
        });

        halo.rotation.z = t * 0.2 + scroll * 1.5;
      };

      disposeCustom = () => {
        edgeGeo.dispose();
        edgeMat.dispose();
        nodeGeo.dispose();
        nodeMat.dispose();
        haloGeo.dispose();
        haloMat.dispose();
      };
    }

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId = 0;
    let time = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const scroll = scrollProgressRef.current;

      if (!isReduced) {
        time += 0.0065;
      }

      if (typeof rootGroup.userData.update4D === 'function') {
        rootGroup.userData.update4D(time, scroll);
      }

      // Smooth 3D rotation + pointer parallax + scroll twist
      const targetY = pointerRef.current.x * 0.35 + time * 0.18 + scroll * 0.9;
      const targetX = -pointerRef.current.y * 0.25 + Math.sin(time * 0.4) * 0.12;
      rootGroup.rotation.y += (targetY - rootGroup.rotation.y) * 0.07;
      rootGroup.rotation.x += (targetX - rootGroup.rotation.x) * 0.07;

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const cw = container.clientWidth || 460;
      const ch = container.clientHeight || 460;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      disposeCustom();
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
