import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TopicData } from '../../data/topics';
import { ArrowLeft, Play, RotateCcw, Activity, ChevronDown } from 'lucide-react';
import { HeroDistortionCanvas } from '../articles/HeroDistortionCanvas';
import styles from '../../styles/paymentSettlementHero.module.css';

interface PaymentSettlementHeroProps {
  topic: TopicData;
}

export const PaymentSettlementHero: React.FC<PaymentSettlementHeroProps> = ({ topic }) => {
  const [forcedAccount, setForcedAccount] = useState<boolean>(true);
  const [surpriseShipping, setSurpriseShipping] = useState<boolean>(true);
  const [slowBankCheck, setSlowBankCheck] = useState<boolean>(false);
  const [activeStep, setActiveStep] = useState<number>(4);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  // Calculate funnel retention dynamically based on friction toggles
  const gate1Remaining = forcedAccount ? 76 : 94;
  const gate2Remaining = Math.max(12, gate1Remaining - (surpriseShipping ? 31 : 6));
  const gate3Remaining = Math.max(8, gate2Remaining - (slowBankCheck ? 16 : 5));
  const gate4Paid = gate3Remaining;

  const handleRunSimulation = () => {
    if (isSimulating) return;
    setActiveStep(1);
    setIsSimulating(true);
  };

  const handleReset = () => {
    setIsSimulating(false);
    setForcedAccount(false);
    setSurpriseShipping(false);
    setSlowBankCheck(false);
    setActiveStep(4);
  };

  useEffect(() => {
    if (!isSimulating) return;
    if (activeStep >= 4) {
      setIsSimulating(false);
      return;
    }
    const timer = setTimeout(() => {
      setActiveStep((prev) => prev + 1);
    }, 650);

    return () => clearTimeout(timer);
  }, [isSimulating, activeStep]);

  const gates = [
    {
      id: 1,
      tag: 'Gate 1',
      title: 'Cart & Details',
      count: activeStep >= 1 ? gate1Remaining : 100,
      drop: activeStep >= 1 ? `-${100 - gate1Remaining} left` : '100 start',
      note: forcedAccount
        ? '24 shoppers left because they were forced to create an account.'
        : 'Guest checkout lets almost everyone move forward smoothly.'
    },
    {
      id: 2,
      tag: 'Gate 2',
      title: 'Shipping & Fees',
      count: activeStep >= 2 ? gate2Remaining : 0,
      drop: activeStep >= 2 ? `-${gate1Remaining - gate2Remaining} left` : '—',
      note: surpriseShipping
        ? '31 shoppers abandoned after seeing an unexpected $14 shipping fee.'
        : 'Upfront shipping keeps drop-off minimal.'
    },
    {
      id: 3,
      tag: 'Gate 3',
      title: 'Bank Check',
      count: activeStep >= 3 ? gate3Remaining : 0,
      drop: activeStep >= 3 ? `-${gate2Remaining - gate3Remaining} left` : '—',
      note: slowBankCheck
        ? '16 mobile shoppers closed the tab during a slow 4-second bank prompt.'
        : 'Fast, frictionless bank approval keeps buyers moving.'
    },
    {
      id: 4,
      tag: 'Gate 4',
      title: 'Paid & Confirmed',
      count: activeStep >= 4 ? gate4Paid : 0,
      drop: activeStep >= 4 ? `${gate4Paid}% finished` : '—',
      note:
        gate4Paid >= 75
          ? 'Clean checkout! Most shoppers completed their order without friction.'
          : 'Too many obstacles caused over half of buyers to leave before paying.'
    }
  ];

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

        {/* Wide Header Row (Single-Line Title + Primary Action) */}
        <div className={styles.headerRow}>
          <div className={styles.headerText}>
            <h1 className={styles.headline}>{topic.name}</h1>
            <p className={styles.hookText}>
              Why shoppers leave right before paying — and how each checkout step affects completed orders.
            </p>
            <p className={styles.scopeParagraph}>
              Flip the friction switches below and watch how 100 shoppers move through an online checkout in real time.
            </p>
          </div>

          <div className={styles.headerControls}>
            <button
              type="button"
              className={styles.runButton}
              onClick={handleRunSimulation}
              disabled={isSimulating}
            >
              {isSimulating ? (
                <>
                  <Activity size={14} className="animate-spin" />
                  <span>Simulating...</span>
                </>
              ) : (
                <>
                  <Play size={13} fill="#080808" />
                  <span>Run 100 Shoppers</span>
                </>
              )}
            </button>

            <button
              type="button"
              className={styles.resetButton}
              onClick={handleReset}
              title="Turn off all friction and reset"
              aria-label="Reset funnel"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* Streamlined 4-Gate Checkout Funnel */}
        <div className={styles.funnelCard}>
          <div className={styles.frictionBar}>
            <span className={styles.frictionLabel}>Toggle Checkout Obstacles:</span>
            <div className={styles.frictionPills}>
              <button
                type="button"
                className={`${styles.frictionToggle} ${forcedAccount ? styles.frictionToggleOn : ''}`}
                onClick={() => setForcedAccount(!forcedAccount)}
              >
                <span className={styles.toggleDot} />
                <span>Forced Account Signup: <strong>{forcedAccount ? 'ON' : 'OFF'}</strong></span>
              </button>

              <button
                type="button"
                className={`${styles.frictionToggle} ${surpriseShipping ? styles.frictionToggleOn : ''}`}
                onClick={() => setSurpriseShipping(!surpriseShipping)}
              >
                <span className={styles.toggleDot} />
                <span>Surprise $14 Shipping: <strong>{surpriseShipping ? 'ON' : 'OFF'}</strong></span>
              </button>

              <button
                type="button"
                className={`${styles.frictionToggle} ${slowBankCheck ? styles.frictionToggleOn : ''}`}
                onClick={() => setSlowBankCheck(!slowBankCheck)}
              >
                <span className={styles.toggleDot} />
                <span>Slow Bank Check (4s): <strong>{slowBankCheck ? 'ON' : 'OFF'}</strong></span>
              </button>
            </div>
          </div>

          <div className={styles.gatesRow}>
            {gates.map((gate) => (
              <div
                key={gate.id}
                className={`${styles.gateBox} ${activeStep === gate.id ? styles.gateBoxActive : ''}`}
              >
                <div>
                  <div className={styles.gateHeader}>
                    <span className={styles.gateStepTag}>{gate.tag}</span>
                    <span className={styles.gateDropTag}>{gate.drop}</span>
                  </div>
                  <h2 className={styles.gateTitle}>{gate.title}</h2>
                </div>

                <div>
                  <div className={styles.gateCount}>
                    {gate.count}
                    <span className={styles.gateUnit}>/ 100</span>
                  </div>
                  <div className={styles.gateBarTrack} style={{ marginTop: '0.55rem' }}>
                    <div className={styles.gateBarFill} style={{ width: `${gate.count}%` }} />
                  </div>
                </div>

                <p className={styles.gateNote}>{gate.note}</p>
              </div>
            ))}
          </div>

          <div className={styles.summaryStrip}>
            <span className={styles.summaryText}>
              {forcedAccount || surpriseShipping || slowBankCheck
                ? 'Tip: Turn off the obstacles above to see how many more shoppers finish paying.'
                : 'Optimal flow: Removing surprise fees and forced signups maximizes completed orders.'}
            </span>
            <span className={styles.conversionBadge}>
              Completed: {activeStep >= 4 ? gate4Paid : '—'} / 100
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
