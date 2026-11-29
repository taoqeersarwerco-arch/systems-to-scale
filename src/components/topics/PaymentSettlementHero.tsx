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

  const step1Drop = forcedAccount ? 24 : 6;
  const step1Left = 100 - step1Drop;

  const step2Drop = surpriseShipping ? 31 : 6;
  const step2Left = Math.max(12, step1Left - step2Drop);

  const step3Drop = slowBankCheck ? 16 : 5;
  const step3Left = Math.max(8, step2Left - step3Drop);

  const totalBought = step3Left;
  const totalGaveUp = 100 - totalBought;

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

  const steps = [
    {
      id: 1,
      tag: 'Step 1 of 4',
      title: 'Entering Info',
      count: activeStep >= 1 ? step1Left : 100,
      drop: activeStep >= 1 ? `${step1Drop} walked away` : '100 start',
      note: forcedAccount
        ? '24 people left right away because the store forced them to make a password.'
        : 'Guest checkout makes it easy — almost everyone stays.'
    },
    {
      id: 2,
      tag: 'Step 2 of 4',
      title: 'Seeing the Total',
      count: activeStep >= 2 ? step2Left : 0,
      drop: activeStep >= 2 ? `${step2Drop} walked away` : '—',
      note: surpriseShipping
        ? '31 people closed the page after seeing a surprise $14 shipping fee at the end.'
        : 'Showing shipping costs upfront keeps buyers from feeling tricked.'
    },
    {
      id: 3,
      tag: 'Step 3 of 4',
      title: 'Paying by Card',
      count: activeStep >= 3 ? step3Left : 0,
      drop: activeStep >= 3 ? `${step3Drop} walked away` : '—',
      note: slowBankCheck
        ? '16 phone shoppers gave up while waiting on a slow bank text-code screen.'
        : 'Quick card approval lets buyers pay in seconds.'
    },
    {
      id: 4,
      tag: 'Step 4 of 4',
      title: 'Order Placed!',
      count: activeStep >= 4 ? totalBought : 0,
      drop: activeStep >= 4 ? `${totalGaveUp} gave up total` : '—',
      note:
        totalBought >= 75
          ? `Great result! ${totalBought} out of 100 shoppers bought ($${(totalBought * 100).toLocaleString()} in sales).`
          : `Only ${totalBought} out of 100 finished buying ($${(totalBought * 100).toLocaleString()} in sales).`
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

        {/* Wide Header Row */}
        <div className={styles.headerRow}>
          <div className={styles.headerText}>
            <h1 className={styles.headline}>{topic.name}</h1>
            <p className={styles.hookText}>
              Why 7 out of 10 online shoppers leave before paying — and what fixes it.
            </p>
            <p className={styles.scopeParagraph}>
              Imagine 100 people put a $100 item in their cart. Flip the 3 common checkout mistakes below to see how many actually finish buying.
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
                  <span>Testing...</span>
                </>
              ) : (
                <>
                  <Play size={13} fill="#080808" />
                  <span>Test 100 Customers</span>
                </>
              )}
            </button>

            <button
              type="button"
              className={styles.resetButton}
              onClick={handleReset}
              title="Fix all mistakes and see best result"
              aria-label="Fix all mistakes"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* Streamlined 4-Step Everyday Checkout Journey */}
        <div className={styles.funnelCard}>
          <div className={styles.frictionBar}>
            <span className={styles.frictionLabel}>Try turning these mistakes ON or OFF:</span>
            <div className={styles.frictionPills}>
              <button
                type="button"
                className={`${styles.frictionToggle} ${forcedAccount ? styles.frictionToggleOn : ''}`}
                onClick={() => setForcedAccount(!forcedAccount)}
              >
                <span className={styles.toggleDot} />
                <span>Force password signup: <strong>{forcedAccount ? 'ON' : 'OFF'}</strong></span>
              </button>

              <button
                type="button"
                className={`${styles.frictionToggle} ${surpriseShipping ? styles.frictionToggleOn : ''}`}
                onClick={() => setSurpriseShipping(!surpriseShipping)}
              >
                <span className={styles.toggleDot} />
                <span>Hide $14 shipping until end: <strong>{surpriseShipping ? 'ON' : 'OFF'}</strong></span>
              </button>

              <button
                type="button"
                className={`${styles.frictionToggle} ${slowBankCheck ? styles.frictionToggleOn : ''}`}
                onClick={() => setSlowBankCheck(!slowBankCheck)}
              >
                <span className={styles.toggleDot} />
                <span>Slow bank code screen: <strong>{slowBankCheck ? 'ON' : 'OFF'}</strong></span>
              </button>
            </div>
          </div>

          <div className={styles.gatesRow}>
            {steps.map((step) => (
              <div
                key={step.id}
                className={`${styles.gateBox} ${activeStep === step.id ? styles.gateBoxActive : ''}`}
              >
                <div>
                  <div className={styles.gateHeader}>
                    <span className={styles.gateStepTag}>{step.tag}</span>
                    <span className={styles.gateDropTag}>{step.drop}</span>
                  </div>
                  <h2 className={styles.gateTitle}>{step.title}</h2>
                </div>

                <div>
                  <div className={styles.gateCount}>
                    {step.count}
                    <span className={styles.gateUnit}>still here</span>
                  </div>
                  <div className={styles.gateBarTrack} style={{ marginTop: '0.55rem' }}>
                    <div className={styles.gateBarFill} style={{ width: `${step.count}%` }} />
                  </div>
                </div>

                <p className={styles.gateNote}>{step.note}</p>
              </div>
            ))}
          </div>

          <div className={styles.summaryStrip}>
            <span className={styles.summaryText}>
              {forcedAccount || surpriseShipping || slowBankCheck
                ? 'Click the mistakes above to turn them OFF — watch how many more customers finish buying.'
                : 'Clean checkout! Almost every customer who started ended up buying.'}
            </span>
            <span className={styles.conversionBadge}>
              {activeStep >= 4 ? `${totalBought} Bought · $${(totalBought * 100).toLocaleString()} Sales` : '—'}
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
