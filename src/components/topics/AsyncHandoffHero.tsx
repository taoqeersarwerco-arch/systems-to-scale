import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TopicData } from '../../data/topics';
import { ArrowLeft, ArrowRight, Play, RotateCcw, Activity, ChevronDown, Check, X } from 'lucide-react';
import { HeroDistortionCanvas } from '../articles/HeroDistortionCanvas';
import styles from '../../styles/asyncHandoffHero.module.css';

interface AsyncHandoffHeroProps {
  topic: TopicData;
}

export const AsyncHandoffHero: React.FC<AsyncHandoffHeroProps> = ({ topic }) => {
  const [clearChecklist, setClearChecklist] = useState<boolean>(true);
  const [activeStation, setActiveStation] = useState<1 | 2 | 3>(3);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const handleSendTask = () => {
    if (isPlaying) return;
    setActiveStation(1);
    setIsPlaying(true);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setClearChecklist(true);
    setActiveStation(3);
  };

  useEffect(() => {
    if (!isPlaying) return;
    if (activeStation >= 3) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setActiveStation((prev) => (prev < 3 ? ((prev + 1) as 1 | 2 | 3) : 3));
    }, 650);

    return () => clearTimeout(timer);
  }, [isPlaying, activeStation]);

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
              How to hand off work across time zones so it gets finished while you sleep — without endless follow-up messages.
            </p>
            <p className={styles.scopeParagraph}>
              Most remote delegation stalls because one missing link forces a 24-hour wait. Toggle the clear checklist below to see the difference.
            </p>
          </div>

          <div className={styles.headerControls}>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={handleSendTask}
              disabled={isPlaying}
            >
              {isPlaying ? (
                <>
                  <Activity size={14} className="animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Play size={13} fill="#080808" />
                  <span>Send Overnight Task</span>
                </>
              )}
            </button>

            <button
              type="button"
              className={`${styles.pillToggle} ${clearChecklist ? styles.pillToggleActive : ''}`}
              onClick={() => setClearChecklist(!clearChecklist)}
            >
              <span className={styles.toggleDot} />
              <span>Clear Checklist: <strong>{clearChecklist ? 'ON' : 'OFF'}</strong></span>
            </button>

            <button
              type="button"
              className={styles.resetButton}
              onClick={handleReset}
              title="Reset handoff"
              aria-label="Reset handoff"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* 24-Hour Global Handoff Relay Stage */}
        <div className={styles.relayCard}>
          <div className={styles.meridianBar}>
            <div className={styles.tzStops}>
              <span className={activeStation >= 1 ? styles.tzStopActive : ''}>5:00 PM New York</span>
              <span className={styles.tzDivider}>→</span>
              <span className={activeStation >= 2 ? styles.tzStopActive : ''}>9:00 AM Manila</span>
              <span className={styles.tzDivider}>→</span>
              <span className={activeStation >= 3 ? styles.tzStopActive : ''}>9:00 AM Next Day (You)</span>
            </div>

            <span className={styles.shiftBadge}>
              {clearChecklist ? '1-Night Clean Handoff' : '24h Question Delay'}
            </span>
          </div>

          <div className={styles.relayGrid}>
            {/* Station 1: You Send the Task */}
            <div className={`${styles.stationBox} ${activeStation >= 1 ? styles.stationBoxActive : ''}`}>
              <div className={styles.stationHeader}>
                <span className={styles.stationTime}>5:00 PM · You</span>
                <h2 className={styles.stationTitle}>1. Task Brief Sent</h2>
              </div>

              <div className={styles.checklist}>
                <div className={styles.checkItem}>
                  <Check size={14} color="#FFFFFF" />
                  <span>Clear goal (&ldquo;Update Q4 slides&rdquo;)</span>
                </div>
                <div className={`${styles.checkItem} ${!clearChecklist ? styles.checkItemMuted : ''}`}>
                  {clearChecklist ? <Check size={14} color="#FFFFFF" /> : <X size={14} />}
                  <span>Example file + folder link included</span>
                </div>
                <div className={`${styles.checkItem} ${!clearChecklist ? styles.checkItemMuted : ''}`}>
                  {clearChecklist ? <Check size={14} color="#FFFFFF" /> : <X size={14} />}
                  <span>Account access already shared</span>
                </div>
              </div>
            </div>

            <div className={`${styles.connectorArrow} ${activeStation >= 2 ? styles.connectorArrowActive : ''}`} aria-hidden="true">
              <ArrowRight size={18} />
            </div>

            {/* Station 2: Assistant Wakes Up */}
            <div className={`${styles.stationBox} ${activeStation >= 2 ? styles.stationBoxActive : ''}`}>
              <div className={styles.stationHeader}>
                <span className={styles.stationTime}>9:00 AM · Assistant</span>
                <h2 className={styles.stationTitle}>2. Overnight Work</h2>
              </div>

              <div className={styles.statusPanel}>
                <h3 className={styles.statusTitle}>
                  {activeStation < 2
                    ? 'Waiting for shift start...'
                    : clearChecklist
                    ? 'Starts Immediately — Zero Questions'
                    : 'Blocked — Missing Link & Login'}
                </h3>
                <p className={styles.statusBody}>
                  {activeStation < 2
                    ? 'Task is waiting in the queue.'
                    : clearChecklist
                    ? 'Has the example, link, and access ready. Completes the whole deck while you sleep.'
                    : 'Cannot open the file. Sends "Which folder is this in?" — but you are already asleep.'}
                </p>
              </div>
            </div>

            <div className={`${styles.connectorArrow} ${activeStation >= 3 ? styles.connectorArrowActive : ''}`} aria-hidden="true">
              <ArrowRight size={18} />
            </div>

            {/* Station 3: Your Inbox Next Morning */}
            <div className={`${styles.stationBox} ${activeStation === 3 ? styles.stationBoxActive : ''}`}>
              <div className={styles.stationHeader}>
                <span className={styles.stationTime}>Next Morning · You</span>
                <h2 className={styles.stationTitle}>3. Morning Result</h2>
              </div>

              <div className={styles.resultMetricRow}>
                <div className={styles.resultTile}>
                  <div className={styles.resultNum}>
                    {activeStation === 3 ? (clearChecklist ? '1 Night' : '2+ Days') : '—'}
                  </div>
                  <div className={styles.resultLabel}>Total Turnaround</div>
                </div>
                <div className={styles.resultTile}>
                  <div className={styles.resultNum}>
                    {activeStation === 3 ? (clearChecklist ? '0' : '3') : '—'}
                  </div>
                  <div className={styles.resultLabel}>Back-and-Forth</div>
                </div>
              </div>

              <p className={styles.statusBody}>
                {activeStation === 3
                  ? clearChecklist
                    ? 'Finished deck is waiting in your inbox with a short summary.'
                    : 'You wake up to questions instead of finished work, losing another full day.'
                  : 'Tracking overnight outcome...'}
              </p>
            </div>
          </div>

          <div className={styles.summaryStrip}>
            <span className={styles.summaryText}>
              {clearChecklist
                ? 'A 2-minute checklist before you sign off saves an entire 24-hour delay.'
                : 'Without links and permissions upfront, time-zone differences multiply delays.'}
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
