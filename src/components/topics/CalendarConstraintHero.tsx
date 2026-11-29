import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { TopicData } from '../../data/topics';
import { ArrowLeft, Play, RotateCcw, ChevronDown } from 'lucide-react';
import { HeroDistortionCanvas } from '../articles/HeroDistortionCanvas';
import styles from '../../styles/calendarConstraintHero.module.css';

interface CalendarConstraintHeroProps {
  topic: TopicData;
}

const HOURS = ['9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM'];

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
              Look at the calendar below: two meetings are overlapping at 2:30 PM. Click <strong>Fix Double-Bookings</strong> to watch the lower-priority call snap into an open slot.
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
              title="Bring back double-booking"
              aria-label="Reset calendar"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* Real Calendar Day-Grid View */}
        <div className={styles.calendarCard}>
          <div className={styles.calendarTopBar}>
            <div className={styles.weekStrip}>
              <span className={styles.dayChip}>Mon 18</span>
              <span className={`${styles.dayChip} ${styles.dayChipToday}`}>Tue 19 · Today</span>
              <span className={styles.dayChip}>Wed 20</span>
              <span className={styles.dayChip}>Thu 21</span>
              <span className={styles.dayChip}>Fri 22</span>
            </div>

            <span className={`${styles.conflictPill} ${!resolved ? styles.conflictPillAlert : ''}`}>
              {resolved ? '0 Conflicts · Clean Day' : 'Overlap at 2:30 PM!'}
            </span>
          </div>

          <div className={styles.calendarBody}>
            {/* Real Hourly Time-Grid with Positioned Overlapping/Snapping Events */}
            <div className={styles.dayGridContainer} aria-label="Hourly calendar grid">
              <div className={styles.hourLines}>
                {HOURS.map((hour, idx) => (
                  <div key={hour} className={styles.hourRow} style={{ top: `${idx * 38}px` }}>
                    <span className={styles.hourLabel}>{hour}</span>
                    <div className={styles.hourLine} />
                  </div>
                ))}

                <div className={styles.eventsLayer}>
                  {/* 9:00 - 11:00 AM Protected Focus Time */}
                  <div className={`${styles.calEvent} ${styles.calEventFocus} ${!protectFocus ? styles.calEventFocusOff : ''}`}>
                    <div className={styles.eventHeader}>
                      <span className={styles.eventTitle}>
                        {protectFocus ? 'Protected Focus Time' : 'Unprotected Morning'}
                      </span>
                      <span className={styles.eventTime}>9:00 – 11:00 AM</span>
                    </div>
                    <span className={styles.eventSub}>
                      {protectFocus ? 'Locked — no meetings allowed here' : 'Open for anyone to book'}
                    </span>
                  </div>

                  {/* 2:00 - 3:30 PM High Priority Board Review */}
                  <div
                    className={`${styles.calEvent} ${styles.calEventBoard}`}
                    style={{ width: resolved ? '100%' : '46%' }}
                  >
                    <div className={styles.eventHeader}>
                      <span className={styles.eventTitle}>Board Review</span>
                      <span className={styles.eventTime}>2:00 – 3:30</span>
                    </div>
                    <span className={styles.eventSub}>High priority · Locked</span>
                  </div>

                  {/* Clashing -> Rescheduled Vendor Check-In */}
                  <div
                    className={`${styles.calEvent} ${styles.calEventVendor} ${
                      resolved ? styles.calEventVendorResolved : styles.calEventVendorClash
                    }`}
                  >
                    <div className={styles.eventHeader}>
                      <span className={styles.eventTitle}>
                        {resolved ? 'Vendor Check-In (Moved)' : 'Conflict: Vendor Call'}
                      </span>
                      <span className={styles.eventTime}>
                        {resolved ? '4:00 – 4:30 PM' : '2:30 – 3:00 PM'}
                      </span>
                    </div>
                  </div>
                </div>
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
                  <div className={styles.metricVal}>{resolved ? 'Calm' : 'Clashing'}</div>
                  <div className={styles.metricLabel}>Day Pace</div>
                </div>
              </div>

              <p className={styles.metricsExplain}>
                {resolved
                  ? 'Board Review stayed locked at 2:00 PM, Vendor Check-In slid down to the open 4:00 PM slot, and you kept a 30-minute break in between.'
                  : 'Look at 2:30 PM on the calendar: Vendor Check-In overlaps with Board Review. Click "Fix Double-Bookings" to move it automatically.'}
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
