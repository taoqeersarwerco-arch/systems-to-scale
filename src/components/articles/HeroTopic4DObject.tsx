import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export interface HeroTopic4DObjectProps {
  topicSlug: string;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  plateRef: React.RefObject<HTMLDivElement | null>;
  heroRef: React.RefObject<HTMLElement | null>;
}

const clamp = THREE.MathUtils.clamp;

function buildStudioEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x090909);

  const panel = (
    w: number,
    h: number,
    color: number,
    intensity: number,
    pos: [number, number, number],
    rot: [number, number, number] = [0, 0, 0]
  ) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide
      })
    );
    m.position.set(...pos);
    m.rotation.set(...rot);
    env.add(m);
  };

  panel(16, 5, 0xffffff, 4.2, [0, 8, 0], [Math.PI / 2, 0, 0]);
  panel(1.1, 16, 0xffffff, 9.0, [-7, 0, -1], [0, Math.PI / 2, 0]);
  panel(0.5, 16, 0xffffff, 7.0, [7, 0, 2], [0, -Math.PI / 2, 0]);
  panel(0.35, 14, 0xdfe6ff, 5.0, [-2, 0, -8]);
  panel(12, 4, 0xffffff, 0.9, [0, -6, 2], [-Math.PI / 2, 0, 0]);

  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(env, 0.015);
  pm.dispose();
  return rt.texture;
}

function createFractalNoiseTexture(renderer: THREE.WebGLRenderer, size = 512): THREE.CanvasTexture {
  const oct = (n: number) => {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const x = c.getContext('2d')!;
    const d = x.createImageData(n, n);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.random() * 255;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    return c;
  };

  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#7f7f7f';
  ctx.fillRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const layers: [number, number][] = [
    [8, 0.45],
    [16, 0.26],
    [32, 0.17],
    [64, 0.11],
    [128, 0.07]
  ];
  layers.forEach(([n, a]) => {
    ctx.globalAlpha = a;
    ctx.drawImage(oct(n), 0, 0, size, size);
  });
  ctx.globalAlpha = 1;

  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(5, 5);
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

function sweepGeometry(
  points: THREE.Vector3[],
  profile: [number, number][],
  opts: { closed?: boolean; twistTurns?: number; uvRepeat?: number } = {}
): THREE.BufferGeometry {
  const { closed = false, twistTurns = 0, uvRepeat = 8 } = opts;
  const n = points.length;
  const tangents: THREE.Vector3[] = [];

  for (let i = 0; i < n; i++) {
    const a = closed ? points[(i - 1 + n) % n] : points[Math.max(0, i - 1)];
    const b = closed ? points[(i + 1) % n] : points[Math.min(n - 1, i + 1)];
    const t = new THREE.Vector3().subVectors(b, a);
    if (t.lengthSq() < 1e-12) {
      t.copy(tangents[i - 1] || new THREE.Vector3(0, 0, 1));
    }
    tangents.push(t.normalize());
  }

  const normals: THREE.Vector3[] = [];
  const binormals: THREE.Vector3[] = [];
  const nrm = new THREE.Vector3(0, 1, 0);
  if (Math.abs(nrm.dot(tangents[0])) > 0.9) nrm.set(1, 0, 0);
  nrm.crossVectors(tangents[0], nrm).normalize();

  for (let i = 0; i < n; i++) {
    if (i > 0) {
      const ax = new THREE.Vector3().crossVectors(tangents[i - 1], tangents[i]);
      if (ax.lengthSq() > 1e-12) {
        ax.normalize();
        nrm.applyAxisAngle(ax, Math.acos(clamp(tangents[i - 1].dot(tangents[i]), -1, 1)));
      }
      nrm.addScaledVector(tangents[i], -nrm.dot(tangents[i])).normalize();
    }
    normals.push(nrm.clone());
  }

  if (closed) {
    const t0 = tangents[0];
    const tl = tangents[n - 1];
    const v = normals[n - 1].clone();
    const ax = new THREE.Vector3().crossVectors(tl, t0);
    if (ax.lengthSq() > 1e-12) {
      ax.normalize();
      v.applyAxisAngle(ax, Math.acos(clamp(tl.dot(t0), -1, 1)));
    }
    const b0 = new THREE.Vector3().crossVectors(t0, normals[0]);
    const defect = Math.atan2(v.dot(b0), v.dot(normals[0]));
    for (let i = 0; i < n; i++) {
      normals[i].applyAxisAngle(tangents[i], -defect * (i / n));
    }
  }

  for (let i = 0; i < n; i++) {
    binormals.push(new THREE.Vector3().crossVectors(tangents[i], normals[i]).normalize());
  }

  const pLen = profile.length;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];

  for (let i = 0; i < n; i++) {
    const u = closed ? i / n : i / (n - 1);
    const ang = twistTurns * u * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const N = normals[i];
    const B = binormals[i];
    const P = points[i];
    for (let j = 0; j < pLen; j++) {
      const px = profile[j][0];
      const py = profile[j][1];
      const rx = px * ca - py * sa;
      const ry = px * sa + py * ca;
      pos.push(P.x + N.x * rx + B.x * ry, P.y + N.y * rx + B.y * ry, P.z + N.z * rx + B.z * ry);
      uv.push(u * uvRepeat, j / pLen);
    }
  }

  const rows = closed ? n : n - 1;
  for (let i = 0; i < rows; i++) {
    const i2 = (i + 1) % n;
    for (let j = 0; j < pLen; j++) {
      const j2 = (j + 1) % pLen;
      const a = i * pLen + j;
      const b = i2 * pLen + j;
      const c = i2 * pLen + j2;
      const d = i * pLen + j2;
      idx.push(a, d, b, b, d, c);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function chamferProfile(w: number, h: number, b: number): [number, number][] {
  const hw = w / 2;
  const hh = h / 2;
  const bev = Math.min(b, hw * 0.49, hh * 0.49);
  return [
    [-hw + bev, -hh],
    [hw - bev, -hh],
    [hw, -hh + bev],
    [hw, hh - bev],
    [hw - bev, hh],
    [-hw + bev, hh],
    [-hw, hh - bev],
    [-hw, -hh + bev]
  ];
}

/**
 * Renders the Studio v2 Unified Knot ("Forged Iron" preset + 0.28 Specular Bloom)
 * locked mathematically inside the CSS .plate circle via camera.setViewOffset.
 */
export const HeroTopic4DObject: React.FC<HeroTopic4DObjectProps> = ({
  topicSlug,
  scrollProgressRef,
  pointerRef,
  plateRef,
  heroRef
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);

    const envTex = buildStudioEnv(renderer);
    scene.environment = envTex;

    scene.add(new THREE.AmbientLight(0xffffff, 0.12));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(4, 6, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xc9d2ff, 1.6);
    rim.position.set(-6, -1, -4);
    scene.add(rim);

    const grain = createFractalNoiseTexture(renderer);

    const primaryMat = new THREE.MeshPhysicalMaterial({
      color: 0x2d2e33,
      metalness: 0.8,
      roughness: 0.62,
      clearcoat: 0,
      clearcoatRoughness: 1,
      roughnessMap: grain,
      bumpMap: grain,
      bumpScale: 0.03,
      envMapIntensity: 0.95,
      flatShading: true
    });

    const mineralMat = new THREE.MeshPhysicalMaterial({
      color: 0xc9c9ce,
      metalness: 0.8,
      roughness: 0.45,
      clearcoat: 0,
      roughnessMap: grain,
      bumpMap: grain,
      bumpScale: 0.015,
      envMapIntensity: 0.95,
      flatShading: true
    });

    const haloMat = new THREE.MeshStandardMaterial({
      color: 0xbfc3cc,
      metalness: 0.9,
      roughness: 0.25
    });

    const stage = new THREE.Group();
    stage.rotation.set(0.22, 0, -0.08);
    stage.scale.setScalar(0.75);
    scene.add(stage);

    const knotGroup = new THREE.Group();
    stage.add(knotGroup);

    const p = 2;
    const q = 3;
    const rad = 1.32;
    const N = 360;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < N; i++) {
      const u = (i / N) * Math.PI * 2 * p;
      const cs = Math.cos((q / p) * u);
      pts.push(
        new THREE.Vector3(
          rad * (2 + cs) * 0.5 * Math.cos(u),
          rad * (2 + cs) * 0.5 * Math.sin(u),
          rad * Math.sin((q / p) * u) * 0.5
        )
      );
    }

    const knotGeo = sweepGeometry(pts, chamferProfile(0.42, 0.17, 0.05), {
      closed: true,
      twistTurns: 2,
      uvRepeat: 22
    });
    const knotMesh = new THREE.Mesh(knotGeo, primaryMat);
    knotGroup.add(knotMesh);

    const haloGroup = new THREE.Group();
    const orbitGeo = new THREE.TorusGeometry(2.45, 0.013, 8, 220);
    const orbitMesh = new THREE.Mesh(orbitGeo, haloMat);
    const pipGeo = new THREE.SphereGeometry(0.072, 24, 18);
    const pipMesh = new THREE.Mesh(pipGeo, mineralMat);
    pipMesh.position.set(2.45, 0, 0);
    haloGroup.add(orbitMesh, pipMesh);
    haloGroup.rotation.set(1.18, 0.3, 0.35);
    knotGroup.add(haloGroup);

    const coreGeo = new THREE.OctahedronGeometry(0.36, 0);
    const coreMesh = new THREE.Mesh(coreGeo, mineralMat);
    knotGroup.add(coreMesh);

    const rt = new THREE.WebGLRenderTarget(width, height, {
      type: THREE.HalfFloatType,
      samples: 4
    });
    const composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(width, height), 0.28, 0.55, 0.82);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    // Lock the 3D object mathematically inside the CSS .plate circle
    const syncPlateCamera = () => {
      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      const plateEl = plateRef.current;

      if (plateEl) {
        const rect = plateEl.getBoundingClientRect();
        const hostRect = container.getBoundingClientRect();
        const cx = ((rect.left - hostRect.left + rect.width / 2) / cw) * 2 - 1;
        const cy = -(((rect.top - hostRect.top + rect.height / 2) / ch) * 2 - 1);
        const minDim = Math.max(240, Math.min(rect.width, rect.height));
        const dist = 5.4 + (900 / minDim) * 1.25;
        camera.position.set(0, 0, dist);
        camera.setViewOffset(cw, ch, (-cx * cw) / 2, (cy * ch) / 2, cw, ch);
      } else {
        camera.clearViewOffset();
        camera.position.set(0, 0.2, 7.6);
      }
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
    };
    syncPlateCamera();

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    let spin = 0;
    let px = 0;
    let py = 0;
    let smoothedScroll = 0;
    let isHeroVisible = true;

    const io = new IntersectionObserver(
      (entries) => {
        isHeroVisible = entries[0]?.isIntersecting ?? true;
        if (isHeroVisible) clock.getDelta();
      },
      { threshold: 0 }
    );
    if (heroRef.current) io.observe(heroRef.current);

    const onVisibility = () => {
      if (!document.hidden) clock.getDelta();
    };
    document.addEventListener('visibilitychange', onVisibility);

    renderer.setAnimationLoop(() => {
      if (!isHeroVisible || document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      smoothedScroll += (scrollProgressRef.current - smoothedScroll) * 0.065;

      if (!isReduced) {
        spin += dt * 0.3;
      }

      px += (pointerRef.current.x - px) * 0.045;
      py += (pointerRef.current.y - py) * 0.045;

      stage.rotation.x = 0.22 + py * 0.09 + smoothedScroll * 0.45;
      stage.rotation.z = -0.08 - px * 0.07;

      knotGroup.rotation.y = spin + smoothedScroll * Math.PI * 1.4;
      knotGroup.rotation.x = smoothedScroll * Math.PI * 0.55;
      haloGroup.rotation.z = 0.35 + t * 0.26 + smoothedScroll * 1.3;
      coreMesh.rotation.y = -t * 0.7;

      composer.render();
    });

    const handleResize = () => {
      if (!container) return;
      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      renderer.setSize(cw, ch);
      composer.setSize(cw, ch);
      syncPlateCamera();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', onVisibility);
      io.disconnect();
      renderer.setAnimationLoop(null);
      knotGeo.dispose();
      orbitGeo.dispose();
      pipGeo.dispose();
      coreGeo.dispose();
      primaryMat.dispose();
      mineralMat.dispose();
      haloMat.dispose();
      grain.dispose();
      envTex.dispose();
      rt.dispose();
      composer.dispose();
      renderer.dispose();
    };
  }, [topicSlug, scrollProgressRef, pointerRef, plateRef, heroRef]);

  return (
    <div
      ref={mountRef}
      style={{ width: '100%', height: '100%' }}
      aria-hidden="true"
    />
  );
};
