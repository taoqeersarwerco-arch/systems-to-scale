import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TopicData } from '../../data/topics';
import { ArrowLeft, Play, RotateCcw, Activity, ChevronDown } from 'lucide-react';
import { HeroDistortionCanvas } from '../articles/HeroDistortionCanvas';
import styles from '../../styles/auctionExchangeHero.module.css';

interface AuctionExchangeHeroProps {
  topic: TopicData;
}

type AuctionStage = 'idle' | 'request' | 'bidding' | 'cleared';

const BIDDERS = [
  { id: 'a', name: 'Advertiser A', maxBid: 4.2, pct: 100 },
  { id: 'b', name: 'Advertiser B', maxBid: 3.85, pct: 91 },
  { id: 'c', name: 'Advertiser C', maxBid: 2.9, pct: 69 }
];

export const AuctionExchangeHero: React.FC<AuctionExchangeHeroProps> = ({ topic }) => {
  const [stage, setStage] = useState<AuctionStage>('idle');
  const [isSecondPrice, setIsSecondPrice] = useState<boolean>(true);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Click "Run Ad Auction" to see how an ad space is sold before a page loads.'
  );

  const handleReset = () => {
    setStage('idle');
    setElapsedMs(0);
    setStatusMessage('Reset complete. Ready for a new page load.');
  };

  const handleInitiate = () => {
    if (stage === 'request' || stage === 'bidding') return;
    setStage('request');
    setElapsedMs(18);
    setStatusMessage('Visitor opened a page — sending an ad space request to buyers.');
  };

  useEffect(() => {
    if (stage === 'idle' || stage === 'cleared') return;
    let timer: ReturnType<typeof setTimeout>;

    if (stage === 'request') {
      timer = setTimeout(() => {
        setStage('bidding');
        setElapsedMs(64);
        setStatusMessage('Three advertisers are bidding simultaneously in real time...');
      }, 650);
    } else if (stage === 'bidding') {
      timer = setTimeout(() => {
        setStage('cleared');
        setElapsedMs(88);
        setStatusMessage(
          isSecondPrice
            ? 'Sold in 88ms! Advertiser A wins, paying just $0.01 above second place ($3.86).'
            : 'Sold in 88ms! Advertiser A wins and pays their full $4.20 bid.'
        );
      }, 900);
    }

    return () => clearTimeout(timer);
  }, [stage, isSecondPrice]);

  const isRunning = stage === 'request' || stage === 'bidding';
  const finalPrice = isSecondPrice ? '$3.86' : '$4.20';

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

        {/* Top Split Editorial Header + Inline Controls */}
        <div className={styles.topHeaderGrid}>
          <div className={styles.headerText}>
            <h1 className={styles.headline}>{topic.name}</h1>
            <p className={styles.hookText}>
              How online ads are bought and shown in 100 milliseconds — before a webpage even finishes loading.
            </p>
            <p className={styles.scopeParagraph}>
              Every time you open a page, an invisible auction runs behind the scenes. Test the live 100ms ticker below to see how bids compete and how privacy-safe tracking works.
            </p>
          </div>

          <div className={styles.controlsColumn}>
            <div className={styles.controlsRow}>
              <button
                type="button"
                className={styles.executeButton}
                onClick={handleInitiate}
                disabled={isRunning}
              >
                {isRunning ? (
                  <>
                    <Activity size={14} className="animate-spin" />
                    <span>Running Auction...</span>
                  </>
                ) : (
                  <>
                    <Play size={13} fill="#080808" />
                    <span>Run Ad Auction</span>
                  </>
                )}
              </button>

              <button
                type="button"
                className={`${styles.modelToggleBtn} ${isSecondPrice ? styles.modelToggleActive : ''}`}
                onClick={() => !isRunning && setIsSecondPrice(!isSecondPrice)}
                disabled={isRunning}
                title="Switch between 2nd-price and 1st-price auction rules"
              >
                <span className={styles.toggleDot} />
                <span>Rule: <strong>{isSecondPrice ? '2nd-Price' : '1st-Price'}</strong></span>
              </button>

              <button
                type="button"
                className={styles.resetButton}
                onClick={handleReset}
                title="Reset auction"
                aria-label="Reset auction"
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

        {/* Wide Airy Translucent 100ms Auction Ticker */}
        <div className={styles.auctionGlassCard}>
          <div className={styles.tickerTopBar}>
            <div className={styles.timerGroup}>
              <span className={styles.timerLabel}>
                {stage === 'idle' ? '0ms / 100ms limit' : `${elapsedMs}ms / 100ms limit`}
              </span>
              <div className={styles.timerTrack}>
                <div className={styles.timerFill} style={{ width: `${elapsedMs}%` }} />
              </div>
            </div>

            <span className={styles.clearingPill}>
              {stage === 'cleared'
                ? `Winning Price: ${finalPrice} CPM`
                : isSecondPrice
                ? 'Rule: Winner pays $0.01 above 2nd bid'
                : 'Rule: Winner pays exact bid'}
            </span>
          </div>

          <div className={styles.arenaGrid}>
            {/* Step 1: Page Opens */}
            <div className={`${styles.arenaColumn} ${stage === 'request' ? styles.arenaColumnActive : ''}`}>
              <div>
                <div className={styles.colStepLabel}>1. Page Opens</div>
                <h2 className={styles.colTitle}>Ad Slot Requested</h2>
                <p className={styles.colDesc}>
                  {stage === 'idle'
                    ? 'Waiting for a visitor to open the page.'
                    : 'Visitor opened an article. Asking advertisers who wants this banner.'}
                </p>
              </div>
              <span className={styles.colMetaBadge}>
                {stage === 'idle' ? 'Standby' : 'Request sent (18ms)'}
              </span>
            </div>

            {/* Step 2: Competing Bids */}
            <div className={`${styles.arenaColumn} ${stage === 'bidding' ? styles.arenaColumnActive : ''}`}>
              <div>
                <div className={styles.colStepLabel}>2. Advertisers Bid</div>
                <h2 className={styles.colTitle}>Competing Offers</h2>
              </div>

              <div className={styles.biddersList}>
                {BIDDERS.map((bidder, index) => {
                  const showBars = stage === 'bidding' || stage === 'cleared';
                  const isWinner = stage === 'cleared' && index === 0;
                  return (
                    <div key={bidder.id} className={styles.bidderRow}>
                      <div className={`${styles.bidderHeader} ${isWinner ? styles.bidderWinner : ''}`}>
                        <span>{bidder.name}{isWinner ? ' (Winner)' : ''}</span>
                        <span>{showBars ? `$${bidder.maxBid.toFixed(2)}` : '—'}</span>
                      </div>
                      <div className={styles.bidBarTrack}>
                        <div
                          className={`${styles.bidBarFill} ${isWinner ? styles.bidBarFillWinner : ''}`}
                          style={{ width: showBars ? `${bidder.pct}%` : '0%' }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Winner Shown */}
            <div className={`${styles.arenaColumn} ${stage === 'cleared' ? styles.arenaColumnActive : ''}`}>
              <div>
                <div className={styles.colStepLabel}>3. Winner Shown</div>
                <h2 className={styles.colTitle}>
                  {stage === 'cleared' ? 'Ad Displayed' : 'Waiting for Result'}
                </h2>
                <div className={styles.winnerPrice}>
                  {stage === 'cleared' ? finalPrice : '—'}
                </div>
                <p className={styles.colDesc}>
                  {stage === 'cleared'
                    ? isSecondPrice
                      ? 'Advertiser A bid $4.20, but only pays $3.86 (1¢ over Advertiser B).'
                      : 'Advertiser A pays their exact $4.20 bid.'
                    : 'Highest valid bid before 100ms wins the spot.'}
                </p>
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
