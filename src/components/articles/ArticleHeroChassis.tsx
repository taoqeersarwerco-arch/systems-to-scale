import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowLeft, Calendar, Clock, Play } from 'lucide-react';
import { HeroDistortionCanvas } from './HeroDistortionCanvas';
import { HeroTopic4DObject } from './HeroTopic4DObject';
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
  stats: Array<{ num: string; desc: string }>;
}

const HERO_CONFIGS: Record<string, HeroArticleConfig> = {
  'how-enterprise-crm-works': {
    ctaLabel: 'Launch 3D Demo CRM',
    stats: [
      { num: '4+ → 1', desc: 'Signals stitched into one profile' },
      { num: '< 100ms', desc: 'Live urgent alert routing' },
      { num: '5 Fixes', desc: 'Real-world CRM traps solved' }
    ]
  },
  'agentic-ai-in-crm-explained': {
    ctaLabel: 'Launch AI Agent Sandbox',
    stats: [
      { num: '30% → 80%', desc: 'Resolution with live CRM APIs' },
      { num: '40%+', desc: 'Projects canceled without guardrails' },
      { num: '3 Gates', desc: 'Permission, policy & human review' }
    ]
  },
  'cdp-identity-resolution-crm': {
    ctaLabel: 'Launch Identity Simulator',
    stats: [
      { num: '$12.9M/yr', desc: 'Avg. enterprise poor data cost' },
      { num: '2.1%/mo', desc: 'Natural B2B contact decay' },
      { num: '95%+', desc: 'Safe auto-merge threshold' }
    ]
  }
};

const DEFAULT_HERO_CONFIG: HeroArticleConfig = {
  ctaLabel: 'Launch Interactive Demo',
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
  const sidelineRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);

  const config = (slug && HERO_CONFIGS[slug]) || DEFAULT_HERO_CONFIG;
  const colonIdx = title.indexOf(':');
  const hasColonSplit = colonIdx > 0 && colonIdx < title.length - 1;
  const primaryTitle = hasColonSplit ? title.slice(0, colonIdx).trim() : title;
  const secondaryTitle = hasColonSplit ? title.slice(colonIdx + 1).trim() : null;

  // GSAP Entrance + ScrollTrigger Scrub synced with Lenis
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

        if (sidelineRef.current) {
          gsap.from(sidelineRef.current, {
            opacity: 0,
            scale: 0.9,
            duration: 1.15,
            delay: 0.15,
            ease: 'power3.out',
            clearProps: 'transform'
          });
        }

        if (leftColRef.current) {
          gsap.to(leftColRef.current, {
            y: -36,
            opacity: 0.4,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top',
              end: 'bottom top',
              scrub: 1.0
            }
          });
        }

        if (sidelineRef.current) {
          gsap.to(sidelineRef.current, {
            y: 56,
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top',
              end: 'bottom top',
              scrub: 1.0,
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

        {/* Balanced Asymmetric Split: Editorial Title + Unboxed 3D Ecosystem */}
        <div className={styles.heroSplitGrid}>
          <div ref={leftColRef} className={styles.heroContentFlow}>
            <h1 className={`${styles.headline} sts-hero-stagger`}>
              {primaryTitle}
              {secondaryTitle && (
                <span className={styles.headlineSub}>
                  <span
                    style={{
                      position: 'absolute',
                      width: 1,
                      height: 1,
                      overflow: 'hidden',
                      clip: 'rect(0,0,0,0)'
                    }}
                  >
                    :{' '}
                  </span>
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

          <div ref={sidelineRef} className={styles.hero3DColumn} aria-hidden="true">
            <HeroTopic4DObject
              topicSlug={topicSlug}
              scrollProgressRef={scrollProgressRef}
              pointerRef={pointerRef}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
