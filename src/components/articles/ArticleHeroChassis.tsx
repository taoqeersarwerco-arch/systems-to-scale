import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowLeft, Calendar, Clock, Play } from 'lucide-react';
import { HeroDistortionCanvas } from './HeroDistortionCanvas';
import { smoothScrollTo } from '../../utils/lenis';
import styles from '../../styles/articleHeroChassis.module.css';

gsap.registerPlugin(ScrollTrigger);

export interface ArticleHeroChassisProps {
  slug?: string;
  topic: string;
  topicSlug: string;
  type?: 'Pillar' | 'Cluster';
  title: string;
  standfirst: string;
  publishDate?: string;
  readingTime?: string;
}

interface HeroArticleConfig {
  ctaLabel: string;
  stageCode: string;
  stageSubtitle: string;
  nodes: [string, string, string];
  stats: Array<{ num: string; desc: string }>;
}

const HERO_CONFIGS: Record<string, HeroArticleConfig> = {
  'how-enterprise-crm-works': {
    ctaLabel: 'Launch 3D Demo CRM',
    stageCode: 'CRM-CORE // 6-LAYER PIPELINE',
    stageSubtitle: 'Vault of Truth + Live Action Engine',
    nodes: ['System of Record', 'Identity Graph', 'Reverse ETL'],
    stats: [
      { num: '4+ → 1', desc: 'Signals stitched into one profile' },
      { num: '< 100ms', desc: 'Live urgent alert routing' },
      { num: '5 Fixes', desc: 'Real-world CRM traps solved' }
    ]
  },
  'agentic-ai-in-crm-explained': {
    ctaLabel: 'Launch AI Agent Sandbox',
    stageCode: 'CRM-AI // GUARDRAIL ENGINE',
    stageSubtitle: 'Live APIs + Deterministic Policy Gate',
    nodes: ['Least Privilege', 'Policy Gate', 'HITL Queue'],
    stats: [
      { num: '30% → 80%', desc: 'Resolution with live CRM APIs' },
      { num: '40%+', desc: 'Projects canceled without guardrails' },
      { num: '3 Gates', desc: 'Permission, policy & human review' }
    ]
  },
  'cdp-identity-resolution-crm': {
    ctaLabel: 'Launch Identity Simulator',
    stageCode: 'CRM-CDP // GOLDEN RECORD GRAPH',
    stageSubtitle: 'Deterministic Keys + 95% Confidence Gate',
    nodes: ['Exact Key Match', 'Jaro-Winkler ≥ 0.95', 'Field Survivorship'],
    stats: [
      { num: '$12.9M/yr', desc: 'Avg. enterprise poor data cost' },
      { num: '2.1%/mo', desc: 'Natural B2B contact decay' },
      { num: '95%+', desc: 'Safe auto-merge threshold' }
    ]
  }
};

const DEFAULT_HERO_CONFIG: HeroArticleConfig = {
  ctaLabel: 'Launch Interactive Demo',
  stageCode: 'SYS-ARCH // LIVE TOPOLOGY',
  stageSubtitle: 'Interactive System Blueprint',
  nodes: ['Signal Ingress', 'State Engine', 'Verified Output'],
  stats: [
    { num: 'Real-Time', desc: 'Event-driven state coordination' },
    { num: 'Zero-Guess', desc: 'Deterministic policy validation' },
    { num: '100%', desc: 'Auditable system architecture' }
  ]
};

export const ArticleHeroChassis: React.FC<ArticleHeroChassisProps> = ({
  slug,
  topic,
  topicSlug,
  title,
  standfirst,
  publishDate = 'Nov 02, 2026',
  readingTime = '12 min read'
}) => {
  const heroRef = useRef<HTMLElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  const webglMountRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);

  const config = (slug && HERO_CONFIGS[slug]) || DEFAULT_HERO_CONFIG;
  const colonIdx = title.indexOf(':');
  const hasColonSplit = colonIdx > 0 && colonIdx < title.length - 1;
  const primaryTitle = hasColonSplit ? title.slice(0, colonIdx).trim() : title;
  const secondaryTitle = hasColonSplit ? title.slice(colonIdx + 1).trim() : null;

  // 1. GSAP Entrance + ScrollTrigger Parallax Scrub (synced with Lenis)
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (!isReduced) {
        gsap.from('.sts-hero-stagger', {
          opacity: 0,
          y: 26,
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform'
        });

        if (rightColRef.current) {
          gsap.from(rightColRef.current, {
            opacity: 0,
            y: 32,
            scale: 0.96,
            duration: 1.05,
            delay: 0.15,
            ease: 'power3.out',
            clearProps: 'transform'
          });
        }

        // Scroll-linked parallax & 3D stage rotation scrub
        if (leftColRef.current && rightColRef.current) {
          gsap.to(leftColRef.current, {
            y: -40,
            opacity: 0.35,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top',
              end: 'bottom top',
              scrub: 1.1
            }
          });

          gsap.to(rightColRef.current, {
            y: 28,
            scale: 0.94,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top',
              end: 'bottom top',
              scrub: 1.1,
              onUpdate: (self) => {
                scrollProgressRef.current = self.progress;
              }
            }
          });
        }
      }
    }, heroEl);

    return () => ctx.revert();
  }, [slug]);

  // 2. Real Three.js 3D Architectural Sculpture (Pointer + ScrollTrigger Reactive)
  useEffect(() => {
    const container = webglMountRef.current;
    if (!container) return;

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 5.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Core wireframe polyhedron
    const coreGeo = new THREE.IcosahedronGeometry(1.12, 1);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.32
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    // Inner bright kernel
    const innerGeo = new THREE.OctahedronGeometry(0.42, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.72
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    rootGroup.add(innerMesh);

    // Primary & secondary orbital rings
    const ring1Geo = new THREE.TorusGeometry(1.68, 0.012, 8, 72);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.38
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI / 2.4;
    rootGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(2.05, 0.008, 8, 84);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.18
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI / 3.1;
    ring2.rotation.y = Math.PI / 5;
    rootGroup.add(ring2);

    // Orbiting signal nodes converging to core
    const nodeCount = 6;
    const nodeGeo = new THREE.SphereGeometry(0.055, 14, 14);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const nodes: THREE.Mesh[] = [];
    const nodeAngles = Array.from({ length: nodeCount }, (_, i) => (i / nodeCount) * Math.PI * 2);

    for (let i = 0; i < nodeCount; i++) {
      const m = new THREE.Mesh(nodeGeo, nodeMat);
      nodes.push(m);
      rootGroup.add(m);
    }

    // Dynamic spoke lines from orbiting nodes to center
    const linePositions = new Float32Array(nodeCount * 2 * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.24
    });
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    rootGroup.add(lines);

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId = 0;
    let time = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const scrollBoost = scrollProgressRef.current;

      if (!isReduced) {
        time += 0.008 + scrollBoost * 0.015;
      }

      coreMesh.rotation.y = time * 0.45 + scrollBoost * 1.4;
      coreMesh.rotation.x = time * 0.22;
      innerMesh.rotation.y = -time * 0.75;
      innerMesh.rotation.z = time * 0.4;
      ring1.rotation.z = time * 0.35;
      ring2.rotation.z = -time * 0.25;

      // Smooth pointer parallax
      const targetRotY = pointerRef.current.x * 0.35;
      const targetRotX = -pointerRef.current.y * 0.25;
      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.06;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.06;

      // Update orbiting signal nodes & connecting spokes
      const posAttr = lineGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < nodeCount; i++) {
        const angle = nodeAngles[i] + time * (0.42 + (i % 2) * 0.14);
        const radius = i % 2 === 0 ? 1.68 : 2.05;
        const nx = Math.cos(angle) * radius;
        const ny = Math.sin(angle * 0.7) * 0.65;
        const nz = Math.sin(angle) * radius * 0.55;

        nodes[i].position.set(nx, ny, nz);

        posAttr.setXYZ(i * 2, 0, 0, 0);
        posAttr.setXYZ(i * 2 + 1, nx, ny, nz);
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const cw = container.clientWidth || 440;
      const ch = container.clientHeight || 360;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      coreGeo.dispose();
      coreMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      renderer.dispose();
    };
  }, [slug]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2
    };
  };

  const handleMouseLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
  };

  const scrollToSection = (id: string) => {
    smoothScrollTo(`#${id}`, { offset: -96 });
  };

  return (
    <section
      ref={heroRef}
      className={styles.heroChassis}
      aria-label={`${title} Header`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Living Atmospheric Distortion Canvas */}
      <HeroDistortionCanvas />
      <div className={styles.readingPocket} aria-hidden="true" />

      {/* 4-Corner Observatory Reticles */}
      <div className={styles.reticleTl} aria-hidden="true" />
      <div className={styles.reticleTr} aria-hidden="true" />
      <div className={styles.reticleBl} aria-hidden="true" />
      <div className={styles.reticleBr} aria-hidden="true" />

      <div className={styles.innerContainer}>
        {/* Top Breadcrumb + Date/Read Time */}
        <div className={`${styles.breadcrumbRow} sts-hero-stagger`}>
          <Link to={`/topics/${topicSlug}`} className={styles.backLink}>
            <ArrowLeft size={14} />
            <span>{topic}</span>
          </Link>

          <div className={styles.metaCluster}>
            <span className={styles.metaInlineItem}>
              <Clock size={13} />
              <span>{readingTime}</span>
            </span>
            <span className={styles.metaInlineItem}>
              <Calendar size={13} />
              <span>{publishDate}</span>
            </span>
          </div>
        </div>

        {/* 2-Column Hero Grid */}
        <div className={styles.heroGrid}>
          {/* Left Column: Title, Standfirst, CTAs, Article-Specific Telemetry */}
          <div ref={leftColRef} className={styles.heroLeft}>
            <h1 className={`${styles.headline} sts-hero-stagger`}>
              {primaryTitle}
              {secondaryTitle && (
                <span className={styles.headlineSub}>
                  <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>: </span>
                  {secondaryTitle}
                </span>
              )}
            </h1>

            <p className={`${styles.standfirst} sts-hero-stagger`}>{standfirst}</p>

            <div className={`${styles.ctaRow} sts-hero-stagger`}>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => scrollToSection('demo-3d')}
              >
                <Play size={13} fill="currentColor" />
                <span>{config.ctaLabel}</span>
              </button>

              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => scrollToSection('cockpit')}
              >
                <ArrowDown size={13} />
                <span>Read System Blueprint</span>
              </button>
            </div>

            <div className={`${styles.statsStrip} sts-hero-stagger`}>
              {config.stats.map((st) => (
                <div key={st.num} className={styles.statItem}>
                  <span className={styles.statNum}>{st.num}</span>
                  <span className={styles.statDesc}>{st.desc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Real Interactive 3D WebGL Observatory Stage */}
          <div ref={rightColRef} className={styles.heroRight}>
            <div className={styles.webglStageCard}>
              <div className={styles.webglHeader}>
                <span className={styles.webglCode}>
                  <span className={styles.eyebrowDot} />
                  {config.stageCode}
                </span>
                <span className={styles.webglSub}>{config.stageSubtitle}</span>
              </div>

              <div className={styles.webglViewport} ref={webglMountRef} aria-hidden="true" />

              <div className={styles.webglFooter}>
                {config.nodes.map((nodeLabel, idx) => (
                  <span key={nodeLabel} className={styles.webglNodeChip}>
                    <span className={styles.nodeIndex}>0{idx + 1}</span>
                    {nodeLabel}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
