import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TopicData } from '../../data/topics';
import { ArrowLeft, Play, RotateCcw, Activity, ChevronDown } from 'lucide-react';
import { HeroDistortionCanvas } from '../articles/HeroDistortionCanvas';
import styles from '../../styles/deckNarrativeHero.module.css';

interface DeckNarrativeHeroProps {
  topic: TopicData;
}

type ExportQuality = 'sharp' | 'blurry' | 'brokenFonts';

const SLIDES = [
  {
    num: 'Slide 01 · Problem',
    thumbTitle: '1. Problem',
    headline: 'Teams waste 6 hours a week copying data by hand.',
    sub: 'Start with a problem everyone feels immediately — never a vague mission statement.',
    statBig: '6 hrs/wk',
    statSub: 'Lost per employee to manual copy-paste',
    bars: [78, 84, 88, 92, 95]
  },
  {
    num: 'Slide 02 · Solution',
    thumbTitle: '2. Solution',
    headline: 'One automated link keeps every app in sync.',
    sub: 'Explain how you solve it in one plain sentence before showing features.',
    statBig: '1 Click',
    statSub: 'Replaces 14 manual spreadsheets',
    bars: [30, 50, 70, 88, 98]
  },
  {
    num: 'Slide 03 · Market',
    thumbTitle: '3. Market',
    headline: '$18B spent every year on manual operations tools.',
    sub: 'Show how big the real opportunity is with clear, believable numbers.',
    statBig: '$18.4B',
    statSub: 'Annual market across small & mid-size teams',
    bars: [42, 56, 68, 82, 100]
  },
  {
    num: 'Slide 04 · Traction',
    thumbTitle: '4. Traction',
    headline: '$12.4M annual revenue, growing 3× year-over-year.',
    sub: 'Real proof beats promises. Keep one clean chart with a single clear takeaway.',
    statBig: '$12.4M',
    statSub: '138% net customer retention',
    bars: [20, 34, 52, 76, 100]
  },
  {
    num: 'Slide 05 · The Ask',
    thumbTitle: '5. The Ask',
    headline: 'Raising $3M to onboard the next 500 teams.',
    sub: 'End with exactly what you need and what milestone it unlocks.',
    statBig: '$3.0M',
    statSub: '18-month runway to profitability',
    bars: [45, 62, 74, 86, 94]
  }
];

export const DeckNarrativeHero: React.FC<DeckNarrativeHeroProps> = ({ topic }) => {
  const [slideIdx, setSlideIdx] = useState<number>(3);
  const [quality, setQuality] = useState<ExportQuality>('sharp');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const slide = SLIDES[slideIdx];

  const handlePlayStory = () => {
    if (isPlaying) return;
    setSlideIdx(0);
    setIsPlaying(true);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setSlideIdx(3);
    setQuality('sharp');
  };

  useEffect(() => {
    if (!isPlaying) return;
    if (slideIdx >= SLIDES.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setSlideIdx((prev) => prev + 1);
    }, 1050);

    return () => clearTimeout(timer);
  }, [isPlaying, slideIdx]);

  return (
    <section className={styles.heroContainer} aria-label={`${topic.name} Hub`}>
      {/* Living Background Distortion Canvas */}
      <HeroDistortionCanvas />

      {/* Atmospheric Reading Sanctuary Pocket */}
      <div className={styles.vignetteOverlay} aria-hidden="true" />

      {/* 4-Corner Observatory Reticles */}
      <div className={styles.reticleTl} aria-hidden="true" />
      <div className={styles.reticleTr} aria-hidden="true" />
      <div className={styles.reticleBl} aria-hidden="true" />
      <div className={styles.reticleBr} aria-hidden="true" />

      <div className={styles.contentWrapper}>
        {/* Clean Breadcrumb */}
        <div className={styles.breadcrumbRow}>
          <Link to="/topics" className={styles.breadcrumbLink} title="Return to All Topics">
            <ArrowLeft size={14} />
            <span>All Topics</span>
          </Link>
        </div>

        {/* Wide Header Row */}
        <div className={styles.headerRow}>
          <div className={styles.headerText}>
            <h1 className={styles.headline}>{topic.name}</h1>
            <p className={styles.hookText}>
              How a great pitch deck tells a clear story in 2 minutes — and why exporting files can ruin your slides.
            </p>
            <p className={styles.scopeParagraph}>
              Click through the slides below to see the exact story order investors look for, then test how PDF or PowerPoint exports distort your design.
            </p>
          </div>

          <div className={styles.headerControls}>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={handlePlayStory}
              disabled={isPlaying}
            >
              {isPlaying ? (
                <>
                  <Activity size={14} className="animate-spin" />
                  <span>Playing Story...</span>
                </>
              ) : (
                <>
                  <Play size={13} fill="#080808" />
                  <span>Play Story Arc</span>
                </>
              )}
            </button>

            <button
              type="button"
              className={styles.resetButton}
              onClick={handleReset}
              title="Reset deck view"
              aria-label="Reset deck view"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* 16:9 Cinema Projection Stage */}
        <div className={styles.projectorCard}>
          <div className={styles.projectorTopBar}>
            <span className={styles.aspectLabel}>16:9 Presentation Preview</span>

            <div className={styles.qualityPills}>
              <button
                type="button"
                className={`${styles.qualityBtn} ${quality === 'sharp' ? styles.qualityBtnActive : ''}`}
                onClick={() => setQuality('sharp')}
              >
                Sharp Original
              </button>
              <button
                type="button"
                className={`${styles.qualityBtn} ${quality === 'blurry' ? styles.qualityBtnActive : ''}`}
                onClick={() => setQuality('blurry')}
              >
                Blurry PDF Export
              </button>
              <button
                type="button"
                className={`${styles.qualityBtn} ${quality === 'brokenFonts' ? styles.qualityBtnActive : ''}`}
                onClick={() => setQuality('brokenFonts')}
              >
                Broken Fonts (PPTX)
              </button>
            </div>
          </div>

          {/* Projected Slide */}
          <div
            className={`${styles.slideScreen} ${quality === 'blurry' ? styles.slideBlurred : ''} ${
              quality === 'brokenFonts' ? styles.slideBrokenFont : ''
            }`}
          >
            <div className={styles.slideTextCol}>
              <div className={styles.slideNumber}>{slide.num}</div>
              <h2 className={styles.slideHeadline}>{slide.headline}</h2>
              <p className={styles.slideSub}>{slide.sub}</p>
            </div>

            <div className={styles.slideVisual}>
              <div className={styles.chartLabel}>KEY METRIC</div>
              <div className={styles.visualStatBig}>{slide.statBig}</div>
              <div className={styles.visualStatSub}>{slide.statSub}</div>
              <div className={styles.chartBars} style={{ marginTop: '0.85rem' }} aria-hidden="true">
                {slide.bars.map((h, i) => (
                  <div
                    key={i}
                    className={`${styles.chartBar} ${i === slide.bars.length - 1 ? styles.chartBarPeak : ''}`}
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Clickable Slide Filmstrip */}
          <div className={styles.filmstrip} role="tablist" aria-label="Pitch deck slides">
            {SLIDES.map((s, idx) => (
              <button
                key={s.num}
                type="button"
                role="tab"
                aria-selected={slideIdx === idx}
                className={`${styles.thumbBtn} ${slideIdx === idx ? styles.thumbBtnActive : ''}`}
                onClick={() => {
                  setIsPlaying(false);
                  setSlideIdx(idx);
                }}
              >
                <span className={styles.thumbNum}>0{idx + 1}</span>
                <span className={styles.thumbTitle}>{s.thumbTitle}</span>
              </button>
            ))}
          </div>

          <div className={styles.qualityNote}>
            {quality === 'sharp'
              ? 'Original File: Crisp lines and exact spacing look razor-sharp on any projector.'
              : quality === 'blurry'
              ? 'Blurry PDF Export: Low-resolution compression softens your numbers and charts on big screens.'
              : 'Broken Fonts (PPTX): Missing fonts force the computer to swap in a serif font, shifting your layout.'}
          </div>
        </div>

        {/* Scroll Cue */}
        <div className={styles.scrollCueWrapper}>
          <button
            type="button"
            className={styles.scrollCueBtn}
            onClick={() => {
              const el = document.getElementById('topic-articles');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <span>Explore Articles</span>
            <ChevronDown size={13} className={styles.scrollChevron} />
          </button>
        </div>
      </div>
    </section>
  );
};
