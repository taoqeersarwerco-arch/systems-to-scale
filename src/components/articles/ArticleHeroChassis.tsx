import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, Calendar, Clock, Play } from 'lucide-react';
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

const CTA_LABELS: Record<string, string> = {
  'how-enterprise-crm-works': 'Launch 3D Demo CRM',
  'agentic-ai-in-crm-explained': 'Launch AI Agent Sandbox',
  'cdp-identity-resolution-crm': 'Launch Identity Simulator'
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
  const stage3DRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);

  const ctaLabel = (slug && CTA_LABELS[slug]) || 'Launch Interactive Demo';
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

        if (stage3DRef.current) {
          gsap.from(stage3DRef.current, {
            opacity: 0,
            scale: 0.92,
            duration: 1.15,
            delay: 0.12,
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

        if (stage3DRef.current) {
          gsap.to(stage3DRef.current, {
            y: 44,
            scale: 1.06,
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

      {/* Blended Right-Side 3D Unified Knot Stage */}
      <div ref={stage3DRef} className={styles.heroBlended3D} aria-hidden="true">
        <HeroTopic4DObject
          topicSlug={topicSlug}
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
        />
      </div>

      {/* Soft Reading Pocket so overlapping long titles stay crisp */}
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

        {/* Clean, Uncluttered Editorial Hero Flow */}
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
              onClick={() => smoothScrollTo('#demo-3d', { offset: -96 })}
            >
              <Play size={13} fill="currentColor" />
              <span>{ctaLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
