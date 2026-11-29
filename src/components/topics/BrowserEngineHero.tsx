import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TopicData } from '../../data/topics';
import { ArrowLeft, Play, RotateCcw, Activity, ChevronDown } from 'lucide-react';
import { HeroDistortionCanvas } from '../articles/HeroDistortionCanvas';
import styles from '../../styles/browserEngineHero.module.css';

interface BrowserEngineHeroProps {
  topic: TopicData;
}

type RenderStep = 'idle' | 'parse' | 'measure' | 'paint' | 'done';

export const BrowserEngineHero: React.FC<BrowserEngineHeroProps> = ({ topic }) => {
  const [step, setStep] = useState<RenderStep>('idle');
  const [simulatePageJump, setSimulatePageJump] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Click "Simulate Page Load" to watch a browser turn code into pixels.'
  );

  const handleReset = () => {
    setStep('idle');
    setStatusMessage('Reset complete. Ready for a fresh page load.');
  };

  const handleStart = () => {
    if (step === 'parse' || step === 'measure' || step === 'paint') return;
    setStep('parse');
    setStatusMessage('Step 1: Reading HTML text and design rules...');
  };

  useEffect(() => {
    if (step === 'idle' || step === 'done') return;
    let timer: ReturnType<typeof setTimeout>;

    if (step === 'parse') {
      timer = setTimeout(() => {
        setStep('measure');
        setStatusMessage('Step 2: Measuring where every box and button belongs on screen...');
      }, 650);
    } else if (step === 'measure') {
      timer = setTimeout(() => {
        setStep('paint');
        setStatusMessage(
          simulatePageJump
            ? 'Step 3: A late banner arrived and forced the browser to re-measure!'
            : 'Step 3: Drawing text, borders, and layers cleanly onto the screen...'
        );
      }, 750);
    } else if (step === 'paint') {
      timer = setTimeout(() => {
        setStep('done');
        setStatusMessage(
          simulatePageJump
            ? 'Finished with a layout jump — notice how the content shifted downward.'
            : 'Loaded smoothly in 0.8s with zero layout jumping!'
        );
      }, 750);
    }

    return () => clearTimeout(timer);
  }, [step, simulatePageJump]);

  const isRunning = step === 'parse' || step === 'measure' || step === 'paint';

  const stepIndex =
    step === 'idle' ? 0 : step === 'parse' ? 1 : step === 'measure' ? 2 : step === 'paint' ? 3 : 4;

  const waterfallRows = [
    { id: 1, name: '1. Read HTML & Styles', hint: 'Understands structure & colors', pct: stepIndex >= 1 ? 100 : 0 },
    { id: 2, name: '2. Calculate Sizes', hint: 'Measures boxes & spacing', pct: stepIndex >= 2 ? 100 : 0 },
    { id: 3, name: '3. Draw Pixels', hint: 'Paints text, borders & cards', pct: stepIndex >= 3 ? 100 : 0 },
    { id: 4, name: '4. Show Smoothly', hint: 'Locks layout at 60fps', pct: stepIndex >= 4 ? 100 : 0 }
  ];

  const showLateBanner = simulatePageJump && (step === 'paint' || step === 'done');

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

        {/* Centered Editorial Header + Controls */}
        <div className={styles.centeredHeader}>
          <h1 className={styles.headline}>{topic.name}</h1>
          <p className={styles.hookText}>
            How a browser turns plain code into a fast, smooth webpage — in a fraction of a second.
          </p>
          <p className={styles.scopeParagraph}>
            Every website goes through four quick steps before you can see or click anything. Test the browser inspector below to see why clean pages feel instant—and why poorly built ones jump around.
          </p>

          <div className={styles.controlsRow}>
            <button
              type="button"
              className={styles.executeButton}
              onClick={handleStart}
              disabled={isRunning}
            >
              {isRunning ? (
                <>
                  <Activity size={14} className="animate-spin" />
                  <span>Loading Page...</span>
                </>
              ) : (
                <>
                  <Play size={13} fill="#080808" />
                  <span>Simulate Page Load</span>
                </>
              )}
            </button>

            <button
              type="button"
              className={`${styles.modeToggleBtn} ${simulatePageJump ? styles.modeToggleActive : ''}`}
              onClick={() => !isRunning && setSimulatePageJump(!simulatePageJump)}
              disabled={isRunning}
              title="Compare a smooth page load against a layout jump"
            >
              <span className={styles.toggleDot} />
              <span>Mode: <strong>{simulatePageJump ? 'Page Jump (Slow)' : 'Smooth (60fps)'}</strong></span>
            </button>

            <button
              type="button"
              className={styles.resetButton}
              onClick={handleReset}
              title="Reset preview"
              aria-label="Reset preview"
            >
              <RotateCcw size={14} />
            </button>
          </div>

          <div className={styles.liveStatusLine}>
            <span className={`${styles.liveDot} ${isRunning ? styles.liveDotActive : ''}`} />
            <span>{statusMessage}</span>
          </div>
        </div>

        {/* Interactive Mock Browser Window */}
        <div className={styles.browserFrame}>
          <div className={styles.browserChrome}>
            <div className={styles.chromeLeft}>
              <div className={styles.windowDots} aria-hidden="true">
                <span className={styles.windowDot} />
                <span className={styles.windowDot} />
                <span className={styles.windowDot} />
              </div>
              <span className={styles.addressBar}>https://example.com/page</span>
            </div>

            <div className={styles.vitalsBar}>
              <span className={`${styles.vitalPill} ${step === 'done' && !simulatePageJump ? styles.vitalPillGood : ''}`}>
                Load Speed: {step === 'done' ? (simulatePageJump ? '2.8s' : '0.8s') : '—'}
              </span>
              <span className={`${styles.vitalPill} ${step === 'done' && !simulatePageJump ? styles.vitalPillGood : ''}`}>
                Click Delay: {step === 'done' ? (simulatePageJump ? '240ms' : '18ms') : '—'}
              </span>
              <span className={`${styles.vitalPill} ${showLateBanner ? styles.vitalPillWarn : step === 'done' ? styles.vitalPillGood : ''}`}>
                Stability: {step === 'done' ? (simulatePageJump ? 'Jumped!' : 'Steady (0.00)') : '—'}
              </span>
            </div>
          </div>

          <div className={styles.browserBody}>
            {/* Left: 4-Step Build Waterfall */}
            <div className={styles.waterfallPane}>
              <div className={styles.paneTitle}>// How the Browser Builds the Page</div>
              {waterfallRows.map((row) => (
                <div key={row.id} className={styles.waterfallStep}>
                  <div className={styles.stepHeader}>
                    <span className={`${styles.stepName} ${row.pct > 0 ? styles.stepNameActive : ''}`}>
                      {row.name}
                    </span>
                    <span className={styles.stepHint}>{row.hint}</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${row.pct === 100 ? styles.barFillDone : ''}`}
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Right: Live Page Preview Wireframe */}
            <div className={styles.previewPane}>
              <div className={styles.paneTitle}>// Live Page Preview</div>
              <div className={styles.wireframeStage}>
                {showLateBanner && (
                  <div className={styles.lateBanner}>
                    Late Banner Inserted — Content Pushed Down!
                  </div>
                )}
                <div className={`${styles.wireHeader} ${stepIndex < 2 ? styles.wireDim : ''}`} />
                <div className={`${styles.wireHero} ${stepIndex < 3 ? styles.wireDim : ''}`}>
                  {stepIndex >= 3 ? 'Main Headline & Content Visible' : 'Waiting for layout...'}
                </div>
                <div className={styles.wireCards}>
                  <div className={`${styles.wireCard} ${stepIndex < 4 ? styles.wireDim : ''}`} />
                  <div className={`${styles.wireCard} ${stepIndex < 4 ? styles.wireDim : ''}`} />
                </div>
              </div>
            </div>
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
