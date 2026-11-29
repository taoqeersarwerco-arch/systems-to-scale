import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TopicData } from '../../data/topics';
import { ArrowLeft, Play, RotateCcw, Activity, ChevronDown } from 'lucide-react';
import { HeroDistortionCanvas } from '../articles/HeroDistortionCanvas';
import styles from '../../styles/browserEngineHero.module.css';

interface BrowserEngineHeroProps {
  topic: TopicData;
}

type DesignLayer = 1 | 2 | 3 | 4;

const LAYER_INFO: Record<DesignLayer, { label: string; summary: string }> = {
  1: {
    label: '1. Structure',
    summary: 'Raw HTML gives the page its words, headings, and buttons — with zero layout or design.'
  },
  2: {
    label: '2. Layout',
    summary: 'Grid and spacing rules organize elements into clean columns, margins, and alignment.'
  },
  3: {
    label: '3. Polish',
    summary: 'Typography contrast, surfaces, and borders turn the wireframe into a readable interface.'
  },
  4: {
    label: '4. Motion',
    summary: 'Hover lift and instant click feedback make the page feel responsive and alive.'
  }
};

export const BrowserEngineHero: React.FC<BrowserEngineHeroProps> = ({ topic }) => {
  const [layer, setLayer] = useState<DesignLayer>(4);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [simulatePageJump, setSimulatePageJump] = useState<boolean>(false);
  const [demoClicked, setDemoClicked] = useState<boolean>(false);

  const handleReset = () => {
    setIsPlaying(false);
    setLayer(1);
    setDemoClicked(false);
  };

  const handlePlayShow = () => {
    if (isPlaying) return;
    setDemoClicked(false);
    setLayer(1);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (!isPlaying) return;
    if (layer >= 4) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setLayer((prev) => (prev < 4 ? ((prev + 1) as DesignLayer) : 4));
    }, 1050);

    return () => clearTimeout(timer);
  }, [isPlaying, layer]);

  const handleDemoButtonClick = () => {
    setDemoClicked(true);
    setTimeout(() => setDemoClicked(false), 1400);
  };

  const showLateBanner = simulatePageJump && layer === 4;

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
            How a webpage builds itself from plain text into an interactive experience — layer by layer.
          </p>
          <p className={styles.scopeParagraph}>
            Instead of looking at dry code, watch this live mini-website transform right in front of you. Click any layer below or press play to see what each part of web design actually does.
          </p>

          <div className={styles.controlsRow}>
            <button
              type="button"
              className={styles.executeButton}
              onClick={handlePlayShow}
              disabled={isPlaying}
            >
              {isPlaying ? (
                <>
                  <Activity size={14} className="animate-spin" />
                  <span>Building Page...</span>
                </>
              ) : (
                <>
                  <Play size={13} fill="#080808" />
                  <span>Play Design Build</span>
                </>
              )}
            </button>

            <button
              type="button"
              className={`${styles.modeToggleBtn} ${simulatePageJump ? styles.modeToggleActive : ''}`}
              onClick={() => setSimulatePageJump(!simulatePageJump)}
              title="See what happens when a late banner pushes page content down"
            >
              <span className={styles.toggleDot} />
              <span>Simulate Page Jump: <strong>{simulatePageJump ? 'ON' : 'OFF'}</strong></span>
            </button>

            <button
              type="button"
              className={styles.resetButton}
              onClick={handleReset}
              title="Strip back to Layer 1 (HTML)"
              aria-label="Reset to Layer 1"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* Interactive Mock Browser Window with Live Morphing Demo Site */}
        <div className={styles.browserFrame}>
          <div className={styles.browserChrome}>
            <div className={styles.chromeLeft}>
              <div className={styles.windowDots} aria-hidden="true">
                <span className={styles.windowDot} />
                <span className={styles.windowDot} />
                <span className={styles.windowDot} />
              </div>
              <span className={styles.addressBar}>https://demo.example.com</span>
            </div>

            {/* Direct Layer Scrubbing Pills */}
            <div className={styles.layerTabs} role="tablist" aria-label="Web design layers">
              {([1, 2, 3, 4] as DesignLayer[]).map((num) => (
                <button
                  key={num}
                  type="button"
                  role="tab"
                  aria-selected={layer === num}
                  className={`${styles.layerTabBtn} ${layer === num ? styles.layerTabActive : ''}`}
                  onClick={() => {
                    setIsPlaying(false);
                    setLayer(num);
                  }}
                >
                  {LAYER_INFO[num].label}
                </button>
              ))}
            </div>
          </div>

          {/* Live Morphing Mini-Webpage */}
          <div className={styles.demoViewport}>
            {showLateBanner && (
              <div className={styles.lateBanner}>
                Late Banner Loaded — Notice how the entire page jumped downward!
              </div>
            )}

            {layer === 1 && (
              <div className={`${styles.demoSite} ${styles.stage1Site}`}>
                <div className={styles.stage1Nav}>
                  <strong>Acme Studio</strong>
                  <span className={styles.stage1NavLink}>Work</span>
                  <span className={styles.stage1NavLink}>About</span>
                </div>
                <h2 className={styles.stage1Title}>Build faster, clearer products.</h2>
                <p className={styles.stage1Text}>A simple example site before any layout or styling is applied.</p>
                <button type="button" className={styles.stage1Button} onClick={handleDemoButtonClick}>
                  {demoClicked ? 'Clicked!' : 'Get Started'}
                </button>
                <div className={styles.stage1Cards}>
                  <div className={styles.stage1Card}>• Fast Loading — Pages open without delay.</div>
                  <div className={styles.stage1Card}>• Clean Layout — Easy to read on any screen.</div>
                </div>
              </div>
            )}

            {layer === 2 && (
              <div className={`${styles.demoSite} ${styles.stage2Site}`}>
                <div className={styles.stage2Nav}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#FFFFFF' }}>Acme Studio</span>
                  <div className={styles.stage2NavLinks}>
                    <span>Work</span>
                    <span>About</span>
                  </div>
                </div>

                <div className={styles.stage2Hero}>
                  <div>
                    <span className={styles.boxTag}>Hero Box · Padding &amp; Alignment</span>
                    <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.25rem 0', color: '#FFFFFF' }}>
                      Build faster, clearer products.
                    </h2>
                    <p style={{ fontSize: '0.84rem', margin: 0, color: '#A3A3A3' }}>
                      Boxes now sit side-by-side with clear spacing.
                    </p>
                  </div>
                  <button type="button" className={styles.stage1Button} onClick={handleDemoButtonClick}>
                    {demoClicked ? 'Clicked!' : 'Get Started'}
                  </button>
                </div>

                <div className={styles.stage2Cards}>
                  <div className={styles.stage2Card}>
                    <span className={styles.boxTag}>Column 1 · Grid</span>
                    <div style={{ fontSize: '0.86rem', color: '#FFFFFF', fontWeight: 600 }}>Fast Loading</div>
                  </div>
                  <div className={styles.stage2Card}>
                    <span className={styles.boxTag}>Column 2 · Grid</span>
                    <div style={{ fontSize: '0.86rem', color: '#FFFFFF', fontWeight: 600 }}>Clean Layout</div>
                  </div>
                </div>
              </div>
            )}

            {(layer === 3 || layer === 4) && (
              <div className={`${styles.demoSite} ${styles.stage3Site}`}>
                <div className={styles.stage3Nav}>
                  <div className={styles.stage3BrandGroup}>
                    <span className={styles.stage3LogoMark} />
                    <span className={styles.stage3Brand}>PulseFlow</span>
                  </div>
                  <div className={styles.stage3NavLinks}>
                    <span>Features</span>
                    <span>Pricing</span>
                    <span>Docs</span>
                  </div>
                  <span className={styles.stage3NavCta}>Live Demo</span>
                </div>

                <div className={styles.stage3HeroSplit}>
                  <div>
                    <span className={styles.demoEyebrow}>● 99.9% Fast &amp; Responsive</span>
                    <h2 className={styles.stage3Title}>Build faster, clearer products.</h2>
                    <p className={styles.stage3Sub}>
                      {layer === 4
                        ? 'Hover the cards or click the button to feel how smooth interaction completes the design.'
                        : 'Colors, gradients, typography, and shadows turn a plain wireframe into a modern product site.'}
                    </p>
                    <div className={styles.demoBtnRow}>
                      <button
                        type="button"
                        className={`${styles.stage3Button} ${layer === 4 ? styles.stage4InteractiveBtn : ''}`}
                        onClick={handleDemoButtonClick}
                      >
                        {demoClicked ? (layer === 4 ? 'Workspace Ready!' : 'Clicked!') : 'Start Free Trial'}
                      </button>
                      <span className={styles.stage3SecondaryBtn}>Watch Tour</span>
                    </div>
                  </div>

                  {/* Mini Live Metric Card */}
                  <div className={styles.demoMetricWidget}>
                    <div className={styles.metricTop}>
                      <span>Page Speed Score</span>
                      <span className={styles.metricPill}>+42% faster</span>
                    </div>
                    <div className={styles.metricBig}>99 / 100</div>
                    <div className={styles.miniBars} aria-hidden="true">
                      <div className={styles.miniBar} style={{ height: '40%' }} />
                      <div className={styles.miniBar} style={{ height: '58%' }} />
                      <div className={styles.miniBar} style={{ height: '52%' }} />
                      <div className={styles.miniBar} style={{ height: '76%' }} />
                      <div className={styles.miniBar} style={{ height: '90%' }} />
                      <div className={styles.miniBar} style={{ height: '100%' }} />
                    </div>
                  </div>
                </div>

                <div className={styles.stage3Cards}>
                  <div className={`${styles.stage3Card} ${layer === 4 ? styles.stage4InteractiveCard : ''}`}>
                    <span className={styles.cardIconDot} style={{ background: '#818CF8' }} />
                    <h3 className={styles.cardHead}>Instant Loading</h3>
                    <p className={styles.cardBody}>Pages open smoothly without blocking what visitors want to read.</p>
                  </div>
                  <div className={`${styles.stage3Card} ${layer === 4 ? styles.stage4InteractiveCard : ''}`}>
                    <span className={styles.cardIconDot} style={{ background: '#34D399' }} />
                    <h3 className={styles.cardHead}>Adapts to Any Screen</h3>
                    <p className={styles.cardBody}>Layouts reshape cleanly from phones to widescreen monitors.</p>
                  </div>
                  <div className={`${styles.stage3Card} ${layer === 4 ? styles.stage4InteractiveCard : ''}`}>
                    <span className={styles.cardIconDot} style={{ background: '#F472B6' }} />
                    <h3 className={styles.cardHead}>Accessible to All</h3>
                    <p className={styles.cardBody}>High contrast and keyboard navigation work for every visitor.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Plain-English Inspector Strip */}
          <div className={styles.inspectorBar}>
            <div className={styles.inspectorLeft}>
              <span className={styles.inspectorTag}>{LAYER_INFO[layer].label}</span>
              <span>{LAYER_INFO[layer].summary}</span>
            </div>
            <span className={styles.inspectorHint}>
              {layer === 4 ? 'Hover cards or click "Get Started" above' : 'Click any layer tab to inspect'}
            </span>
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
