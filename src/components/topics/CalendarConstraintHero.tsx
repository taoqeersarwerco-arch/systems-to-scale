import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { TopicData } from '../../data/topics';
import { ArrowLeft, Play, RotateCcw, ChevronDown } from 'lucide-react';
import { HeroDistortionCanvas } from '../articles/HeroDistortionCanvas';
import styles from '../../styles/calendarConstraintHero.module.css';

interface CalendarConstraintHeroProps {
  topic: TopicData;
}

export const CalendarConstraintHero: React.FC<CalendarConstraintHeroProps> = ({ topic }) => {
  const [resolved, setResolved] = useState<boolean>(false);
  const [protectFocus, setProtectFocus] = useState<boolean>(true);

  const handleSolve = () => {
    setResolved(true);
  };

  const handleReset = () => {
    setResolved(false);
  };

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
              How smart calendars fix double-bookings automatically — and protect your focus time.
            </p>
            <p className={styles.scopeParagraph}>
              Two meetings are overlapping at 2:30 PM below. Click <strong>Fix Double-Bookings</strong> to watch priority rules move the lower-priority call without touching your focus block.
            </p>
          </div>

          <div className={styles.headerControls}>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={handleSolve}
              disabled={resolved}
            >
              <Play size={13} fill="#080808" />
              <span>{resolved ? 'Schedule Fixed' : 'Fix Double-Bookings'}</span>
            </button>

            <button
              type="button"
              className={`${styles.pillToggle} ${protectFocus ? styles.pillToggleActive : ''}`}
              onClick={() => setProtectFocus(!protectFocus)}
            >
              <span className={styles.toggleDot} />
              <span>Protect Focus Time: <strong>{protectFocus ? 'ON' : 'OFF'}</strong></span>
            </button>

            <button
              type="button"
              className={styles.resetButton}
              onClick={handleReset}
              title="Bring back overlap"
              aria-label="Reset calendar"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* Live Daily Calendar Grid */}
        <div className={styles.calendarCard}>
          <div className={styles.calendarTopBar}>
            <span className={styles.dayLabel}>Tuesday · Daily Schedule</span>
            <span className={`${styles.conflictPill} ${!resolved ? styles.conflictPillAlert : ''}`}>
              {resolved ? '0 Conflicts · Clean Day' : '1 Double-Booking at 2:30 PM'}
            </span>
          </div>

          <div className={styles.calendarBody}>
            <div className={styles.slotsColumn}>
              {/* Morning Focus Block */}
              <div className={styles.slotRow}>
                <span className={styles.slotTime}>9:00 – 11:00</span>
                <div>
                  <h2 className={styles.slotTitle}>
                    {protectFocus ? 'Protected Focus Time' : 'Open for Random Meetings'}
                  </h2>
                  <p className={styles.slotSub}>
                    {protectFocus
                      ? 'Blocked automatically so no meetings can interrupt deep work.'
                      : 'Without protection, calls get booked right across your morning.'}
                  </p>
                </div>
                <span className={styles.slotBadge}>
                  {protectFocus ? 'Locked' : 'Unprotected'}
                </span>
              </div>

              {/* High-Priority Board Review */}
              <div className={styles.slotRow}>
                <span className={styles.slotTime}>2:00 – 3:30</span>
                <div>
                  <h2 className={styles.slotTitle}>Quarterly Board Review</h2>
                  <p className={styles.slotSub}>High priority · Cannot be moved</p>
                </div>
                <span className={styles.slotBadge}>Priority: High</span>
              </div>

              {/* Moving / Clashing Vendor Sync */}
              <div
                className={`${styles.slotRow} ${
                  !resolved ? styles.slotRowClash : styles.slotRowResolved
                }`}
              >
                <span className={styles.slotTime}>{resolved ? '4:00 – 4:30' : '2:30 – 3:00'}</span>
                <div>
                  <h2 className={styles.slotTitle}>Quick Vendor Check-In</h2>
                  <p className={styles.slotSub}>
                    {resolved
                      ? 'Moved cleanly to 4:00 PM with a 30-minute break beforehand.'
                      : 'Clashes with Board Review! Needs an open slot.'}
                  </p>
                </div>
                <span className={`${styles.slotBadge} ${!resolved ? styles.slotBadgeClash : ''}`}>
                  {resolved ? 'Rescheduled' : 'Overlap!'}
                </span>
              </div>
            </div>

            {/* Right: Day Health Summary */}
            <aside className={styles.metricsColumn} aria-label="Schedule summary">
              <div className={styles.metricsGrid}>
                <div className={styles.metricTile}>
                  <div className={styles.metricVal}>{resolved ? '0' : '1'}</div>
                  <div className={styles.metricLabel}>Conflicts</div>
                </div>
                <div className={styles.metricTile}>
                  <div className={styles.metricVal}>{protectFocus ? '2.0 hrs' : '0 hrs'}</div>
                  <div className={styles.metricLabel}>Focus Protected</div>
                </div>
                <div className={styles.metricTile}>
                  <div className={styles.metricVal}>{resolved ? '30 min' : '0 min'}</div>
                  <div className={styles.metricLabel}>Break Buffer</div>
                </div>
                <div className={styles.metricTile}>
                  <div className={styles.metricVal}>{resolved ? 'Calm' : 'Rushed'}</div>
                  <div className={styles.metricLabel}>Day Pace</div>
                </div>
              </div>

              <p className={styles.metricsExplain}>
                {resolved
                  ? 'The calendar kept your High-Priority Board Review locked, moved the Vendor Check-In to 4:00 PM, and left breathing room between calls.'
                  : 'Two meetings are booked at the same time. Click "Fix Double-Bookings" above to see how priority rules resolve it automatically.'}
              </p>
            </aside>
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
