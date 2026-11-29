import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowLeft, Calendar, Clock, Play } from 'lucide-react';
import { HeroDistortionCanvas } from './HeroDistortionCanvas';
import styles from '../../styles/articleHeroChassis.module.css';

export interface ArticleHeroChassisProps {
  topic: string;
  topicSlug: string;
  type?: 'Pillar' | 'Cluster';
  title: string;
  standfirst: string;
  publishDate?: string;
  readingTime?: string;
}

export const ArticleHeroChassis: React.FC<ArticleHeroChassisProps> = ({
  topic,
  topicSlug,
  type = 'Pillar',
  title,
  standfirst,
  publishDate = 'Nov 02, 2026',
  readingTime = '12 min read'
}) => {
  const [tilt, setTilt] = useState({ rotateX: 4, rotateY: -10 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 12).toFixed(2)),
      rotateY: Number((x * 16 - 6).toFixed(2))
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 4, rotateY: -10 });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      className={styles.heroChassis}
      aria-label={`${title} Header`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* 1. Living Atmospheric Distortion Canvas in Deep Background */}
      <HeroDistortionCanvas />

      {/* 2. Atmospheric Reading Pocket */}
      <div className={styles.readingPocket} aria-hidden="true" />

      {/* 3. 4-Corner Observatory Reticles */}
      <div className={styles.reticleTl} aria-hidden="true" />
      <div className={styles.reticleTr} aria-hidden="true" />
      <div className={styles.reticleBl} aria-hidden="true" />
      <div className={styles.reticleBr} aria-hidden="true" />

      {/* 4. Foreground Content */}
      <div className={styles.innerContainer}>
        {/* Top Breadcrumb + Consolidated Metadata */}
        <div className={styles.breadcrumbRow}>
          <Link to={`/topics/${topicSlug}`} className={styles.backLink}>
            <ArrowLeft size={14} />
            <span>{topic}</span>
          </Link>

          <div className={styles.metaCluster}>
            <span className={styles.pillarTag}>{type} Guide</span>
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

        {/* 2-Column 3D-Alive Hero Grid */}
        <div className={styles.heroGrid}>
          {/* Left Column: Sharp Editorial Hierarchy */}
          <div className={styles.heroLeft}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowDot} />
              <span>{topic} &amp; CRM Systems</span>
            </div>

            <h1 className={styles.headline}>{title}</h1>

            <p className={styles.standfirst}>{standfirst}</p>

            <div className={styles.ctaRow}>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => scrollToSection('demo-3d')}
              >
                <Play size={13} fill="currentColor" />
                <span>Launch 3D Demo CRM</span>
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

            <div className={styles.statsStrip}>
              <div className={styles.statItem}>
                <span className={styles.statNum}>4+ &rarr; 1</span>
                <span className={styles.statDesc}>Signals stitched into one profile</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statNum}>&lt; 100ms</span>
                <span className={styles.statDesc}>Live urgent alert routing</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statNum}>5 Fixes</span>
                <span className={styles.statDesc}>Real-world CRM traps solved</span>
              </div>
            </div>
          </div>

          {/* Right Column: Mouse-Reactive 3D Exploded CRM Stack */}
          <div className={styles.heroRight}>
            <div
              className={styles.stack3D}
              style={{
                transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`
              }}
            >
              <button
                type="button"
                className={`${styles.layerCard} ${styles.layerTop}`}
                onClick={() => scrollToSection('demo-3d')}
              >
                <div className={styles.layerLeft}>
                  <span className={styles.layerStep}>Layer 01 // Ingress</span>
                  <span className={styles.layerTitle}>Live Customer Signals</span>
                  <span className={styles.layerDetail}>Web cookies, emails, Stripe &amp; support tickets</span>
                </div>
                <span className={styles.layerPill}>LIVE STREAM</span>
              </button>

              <button
                type="button"
                className={`${styles.layerCard} ${styles.layerMid}`}
                onClick={() => scrollToSection('workbench')}
              >
                <div className={styles.layerLeft}>
                  <span className={styles.layerStep}>Layer 02 // Identity Core</span>
                  <span className={styles.layerTitle}>One Golden Profile</span>
                  <span className={styles.layerDetail}>Alex Rivera · Acme Global · Health 92%</span>
                </div>
                <span className={styles.layerPill}>STITCHED</span>
              </button>

              <button
                type="button"
                className={`${styles.layerCard} ${styles.layerBot}`}
                onClick={() => scrollToSection('mechanism-05')}
              >
                <div className={styles.layerLeft}>
                  <span className={styles.layerStep}>Layer 03 // Action Engine</span>
                  <span className={styles.layerTitle}>Priority Queues &amp; Safe Sync</span>
                  <span className={styles.layerDetail}>Instant routing + loop-proof updates</span>
                </div>
                <span className={styles.layerPill}>PROTECTED</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
