import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TopicData } from '../../data/topics';
import { ArrowLeft, Play, RotateCcw, Activity, ChevronDown, Check } from 'lucide-react';
import { HeroDistortionCanvas } from '../articles/HeroDistortionCanvas';
import styles from '../../styles/paymentSettlementHero.module.css';

interface PaymentSettlementHeroProps {
  topic: TopicData;
}

type CheckoutStage = 'idle' | 'check' | 'security' | 'hold' | 'captured';

export const PaymentSettlementHero: React.FC<PaymentSettlementHeroProps> = ({ topic }) => {
  const [stage, setStage] = useState<CheckoutStage>('idle');
  const [requireSecurityCheck, setRequireSecurityCheck] = useState<boolean>(true);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Click "Pay $128.00" to trace what happens after you click Pay Now.'
  );

  const handleReset = () => {
    setStage('idle');
    setStatusMessage('Reset complete. Ready for a new checkout.');
  };

  const handlePay = () => {
    if (stage !== 'idle' && stage !== 'captured') return;
    setStage('check');
    setStatusMessage('Checking card details and locking order ID to prevent double charges...');
  };

  useEffect(() => {
    if (stage === 'idle' || stage === 'captured') return;
    let timer: ReturnType<typeof setTimeout>;

    if (stage === 'check') {
      timer = setTimeout(() => {
        if (requireSecurityCheck) {
          setStage('security');
          setStatusMessage('Your bank requested a quick FaceID / one-time code check...');
        } else {
          setStage('hold');
          setStatusMessage('Low-risk order! Skipping code check — bank placed a $128.00 hold.');
        }
      }, 750);
    } else if (stage === 'security') {
      timer = setTimeout(() => {
        setStage('hold');
        setStatusMessage('Identity confirmed! Bank reserved $128.00 ("Pending" until order ships).');
      }, 1000);
    } else if (stage === 'hold') {
      timer = setTimeout(() => {
        setStage('captured');
        setStatusMessage('Order shipped and payment finalized — $128.00 transferred cleanly.');
      }, 950);
    }

    return () => clearTimeout(timer);
  }, [stage, requireSecurityCheck]);

  const isRunning = stage !== 'idle' && stage !== 'captured';
  const stageNum =
    stage === 'idle' ? 0 : stage === 'check' ? 1 : stage === 'security' ? 2 : stage === 'hold' ? 3 : 4;

  const receiptSteps = [
    {
      id: 1,
      title: '1. Card Checked',
      sub: stageNum >= 1 ? 'Card valid · Double-charge lock active' : 'Verifies card & prevents duplicate charges'
    },
    {
      id: 2,
      title: '2. Bank Security Check',
      sub: !requireSecurityCheck && stageNum >= 2
        ? 'Skipped automatically (trusted low-risk device)'
        : stage === 'security'
        ? 'Waiting for 6-digit code / FaceID...'
        : stageNum > 2
        ? 'Approved by your bank'
        : 'Optional FaceID or one-time passcode'
    },
    {
      id: 3,
      title: '3. Money Held (Pending)',
      sub: stageNum >= 3 ? '$128.00 reserved (5–7 day hold window)' : 'Reserves funds without taking them yet'
    },
    {
      id: 4,
      title: '4. Payment Finalized',
      sub: stageNum === 4 ? 'Order shipped — $128.00 settled cleanly' : 'Transfers money once the store ships'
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

        {/* Unorthodox 3-Column Settlement Corridor */}
        <div className={styles.corridorGrid}>
          {/* Column 1: Editorial & Controls */}
          <div className={styles.leftCol}>
            <div>
              <h1 className={styles.headline}>{topic.name}</h1>
              <p className={styles.hookText}>
                What really happens in the 3 seconds after you click "Pay Now" — and why stores hold your money before charging it.
              </p>
              <p className={styles.scopeParagraph}>
                Online checkout coordinates your browser, the store, and two separate banks in seconds. Run a test purchase on the receipt to see every step clearly.
              </p>
            </div>

            <div className={styles.controlsStack}>
              <div className={styles.controlsRow}>
                <button
                  type="button"
                  className={styles.payButton}
                  onClick={handlePay}
                  disabled={isRunning}
                >
                  {isRunning ? (
                    <>
                      <Activity size={14} className="animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <Play size={13} fill="#080808" />
                      <span>Pay $128.00</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className={`${styles.securityToggleBtn} ${requireSecurityCheck ? styles.securityToggleActive : ''}`}
                  onClick={() => !isRunning && setRequireSecurityCheck(!requireSecurityCheck)}
                  disabled={isRunning}
                  title="Toggle bank security verification prompt"
                >
                  <span className={styles.toggleDot} />
                  <span>Bank Check: <strong>{requireSecurityCheck ? 'ON' : 'OFF'}</strong></span>
                </button>

                <button
                  type="button"
                  className={styles.resetButton}
                  onClick={handleReset}
                  title="Reset checkout"
                  aria-label="Reset checkout"
                >
                  <RotateCcw size={14} />
                </button>
              </div>

              <div className={styles.liveStatusLine}>
                <span className={`${styles.liveDot} ${isRunning ? styles.liveDotActive : ''}`} />
                <span>{statusMessage}</span>
              </div>
            </div>
          </div>

          {/* Column 2: Tactile Digital Payment Receipt */}
          <div className={styles.receiptCard}>
            <div className={styles.receiptHeader}>
              <span className={styles.receiptOrder}>ORDER #4821 · CHECKOUT RECEIPT</span>
              <span className={styles.receiptAmount}>$128.00</span>
            </div>

            <div className={styles.receiptSteps}>
              {receiptSteps.map((item) => {
                const isDone = stageNum > item.id || (item.id === 4 && stageNum === 4);
                const isActive = stageNum === item.id && stage !== 'captured';
                return (
                  <div
                    key={item.id}
                    className={`${styles.receiptStep} ${isActive ? styles.receiptStepActive : ''} ${isDone ? styles.receiptStepDone : ''}`}
                  >
                    <span className={`${styles.stepBadge} ${isDone || isActive ? styles.stepBadgeDone : ''}`}>
                      {isDone ? <Check size={12} strokeWidth={3} /> : `0${item.id}`}
                    </span>
                    <div>
                      <h2 className={styles.stepTitle}>{item.title}</h2>
                      <p className={styles.stepSub}>{item.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={styles.receiptFooter}>
              <span>DOUBLE-CHARGE GUARD: ON</span>
              {stage === 'captured' ? (
                <span className={styles.paidStamp}>PAID · SETTLED</span>
              ) : (
                <span>{isRunning ? 'IN PROGRESS' : 'READY'}</span>
              )}
            </div>
          </div>

          {/* Column 3: Plain-English Bank Hold & Safety Telemetry */}
          <div className={styles.rightCol}>
            <div className={styles.telemetryTile}>
              <div className={styles.tileLabel}>Why It Says "Pending"</div>
              <div className={styles.tileValue}>5–7 Days</div>
              <p className={styles.tileDesc}>
                Stores first place a temporary hold on your card, then finalize the charge only when your package ships.
              </p>
            </div>

            <div className={styles.telemetryTile}>
              <div className={styles.tileLabel}>Double-Click Safety</div>
              <div className={styles.tileValue}>Protected</div>
              <p className={styles.tileDesc}>
                Each checkout gets a unique order key — even if Wi-Fi drops and you click Pay twice, you are charged once.
              </p>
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
