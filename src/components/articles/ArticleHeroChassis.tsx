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
  'cdp-identity-resolution-crm': 'Launch Identity Simulator',
  'sales-force-automation-pipeline-mechanics': 'Launch Velocity Simulator',
  'service-desk-routing-sla-architecture': 'Launch SLA Queue Simulator'
};

const PLATE_LABELS: Record<string, string> = {
  'how-enterprise-crm-works': 'PLATE 01 · UNIFIED RECORD',
  'agentic-ai-in-crm-explained': 'PLATE 02 · AGENTIC GUARDRAILS',
  'cdp-identity-resolution-crm': 'PLATE 03 · GOLDEN IDENTITY',
  'sales-force-automation-pipeline-mechanics': 'PLATE 04 · PIPELINE VELOCITY',
  'service-desk-routing-sla-architecture': 'PLATE 05 · SERVICE SLA ROUTING'
};

/**
 * Splits an article title cleanly into two balanced lines so line 2 (.l2)
 * can indent naturally for the editorial Hero Plate layout.
 */
function splitHeadlineLines(rawTitle: string): { line1: string; line2: string | null } {
  const colonIdx = rawTitle.indexOf(':');
  if (colonIdx > 0 && colonIdx < rawTitle.length - 1) {
    return {
      line1: rawTitle.slice(0, colonIdx).trim(),
      line2: rawTitle.slice(colonIdx + 1).trim()
    };
  }
  const words = rawTitle.trim().split(/\s+/);
  if (words.length <= 3) {
    return { line1: rawTitle, line2: null };
  }
  const splitAt = Math.floor(words.length / 2);
  return {
    line1: words.slice(0, splitAt).join(' '),
    line2: words.slice(splitAt).join(' ')
  };
}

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
  const copyRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);

  const ctaLabel = (slug && CTA_LABELS[slug]) || 'Launch Interactive Demo';
  const plateLabel = (slug && PLATE_LABELS[slug]) || 'PLATE 01 · SYSTEM BLUEPRINT';
  const { line1, line2 } = splitHeadlineLines(title);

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

        if (plateRef.current) {
          gsap.from(plateRef.current, {
            opacity: 0,
            scale: 0.94,
            duration: 1.15,
            delay: 0.1,
            ease: 'power3.out'
          });
        }

        if (copyRef.current) {
          gsap.to(copyRef.current, {
            y: -44,
            opacity: 0.35,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top',
              end: 'bottom top',
              scrub: 1.5
            }
          });
        }

        ScrollTrigger.create({
          trigger: heroEl,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.5,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
          }
        });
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
      {/* Constellation Background */}
      <HeroDistortionCanvas />

      {/* Full-Viewport Blended 3D Unified Knot Canvas */}
      <div className={styles.plateCanvasWrap} aria-hidden="true">
        <HeroTopic4DObject
          topicSlug={topicSlug}
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          plateRef={plateRef}
          heroRef={heroRef}
        />
      </div>

      {/* Technical Frame, Axis Hairline & Tick Rulers */}
      <div className={styles.axis} aria-hidden="true" />
      <div className={styles.frame} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className={`${styles.ruler} ${styles.rulerTop}`} aria-hidden="true" />
      <div className={`${styles.ruler} ${styles.rulerBottom}`} aria-hidden="true" />

      {/* SVG Observatory Plate Ring */}
      <div ref={plateRef} className={styles.plate} aria-hidden="true">
        <svg viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="49.5"
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="0.18"
          />
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="0.15"
            strokeDasharray="1.4 2.6"
          />
          <g className={styles.tick}>
            <circle
              cx="50"
              cy="50"
              r="52.5"
              fill="none"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="0.7"
              strokeDasharray="0.35 5.1"
            />
          </g>
          <path
            d="M50 .5 A49.5 49.5 0 0 1 93 25"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="0.3"
          />
          <line x1="50" y1="-4" x2="50" y2="2" stroke="rgba(255,255,255,0.35)" strokeWidth="0.3" />
          <line x1="50" y1="98" x2="50" y2="104" stroke="rgba(255,255,255,0.35)" strokeWidth="0.3" />
          <text
            x="55"
            y="-3"
            fill="rgba(255,255,255,0.48)"
            fontSize="2.3"
            fontFamily="monospace"
            letterSpacing="0.3"
          >
            {plateLabel}
          </text>
        </svg>
      </div>

      {/* Editorial Copy with shape-outside Plate Carve & Single Primary CTA */}
      <div ref={copyRef} className={styles.copy}>
        <Link to={`/topics/${topicSlug}`} className={`${styles.crumb} sts-hero-stagger`}>
          <ArrowLeft size={15} />
          <span>{topic}</span>
        </Link>

        <h1 className={`${styles.headline} sts-hero-stagger`}>
          {line1}
          {line2 && <span className={styles.line2}>{line2}</span>}
        </h1>

        <p className={`${styles.dek} sts-hero-stagger`}>
          <span className={styles.carve} aria-hidden="true" />
          {standfirst}
        </p>

        <div className={`${styles.acts} sts-hero-stagger`}>
          <button
            type="button"
            className={styles.goBtn}
            onClick={() => smoothScrollTo('#demo-3d', { offset: -96 })}
          >
            <Play size={12} fill="currentColor" />
            <span>{ctaLabel}</span>
          </button>
        </div>
      </div>

      {/* Right-Edge Vertical Meta Rail */}
      <div className={`${styles.rail} sts-hero-stagger`}>
        <span>
          <Clock size={12} />
          {readingTime}
        </span>
        <div className={styles.railBar} />
        <span>
          <Calendar size={12} />
          {publishDate}
        </span>
      </div>

      {/* Bottom-Left Figure Index */}
      <div className={`${styles.indexTag} sts-hero-stagger`}>
        <span>FIG. 01</span>
        <div className={styles.indexBar} />
        <span>SCROLL TO DISASSEMBLE</span>
      </div>
    </section>
  );
};
