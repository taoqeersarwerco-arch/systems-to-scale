import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck, RefreshCw } from 'lucide-react';
import styles from '../../styles/crmFailureModesExplorer.module.css';

interface FailureModeItem {
  id: number;
  title: string;
  shortName: string;
  rootCause: string;
  observableSymptom: string;
  engineeringControl: string;
  technicalMechanism: string;
}

const FAILURE_MODES: FailureModeItem[] = [
  {
    id: 1,
    title: 'The "30 Mandatory Fields" Trap',
    shortName: '01. Mandatory Fields',
    rootCause: 'Leadership tries to force clean data by requiring 30+ fields before a sales rep can save a brand-new deal.',
    observableSymptom: 'Reps type junk like "asdf", "TBD", or fake phone numbers just to hit Save—or keep their real deal notes in private spreadsheets.',
    engineeringControl: 'Only require fields at the exact stage that needs them (for example, ask for deal size at Discovery, and legal/tax details only at Contract stage).',
    technicalMechanism: 'Stage-gated rules check which stage the deal is moving into and unlock required fields progressively—keeping early logging under 15 seconds.'
  },
  {
    id: 2,
    title: 'Accidental Customer Merges',
    shortName: '02. False Merges',
    rootCause: 'Overly loose matching rules merge two completely different companies just because they share a common word like "Apex" or a shared office Wi-Fi IP.',
    observableSymptom: 'Private pricing, contract terms, or support tickets from one customer accidentally appear inside another customer’s profile.',
    engineeringControl: 'Require 95%+ match confidence for automatic merges, and route gray-area matches (75%–94%) to a human review queue.',
    technicalMechanism: 'Negative safety checks automatically block any merge if two records have different verified tax IDs, billing IDs, or corporate domains.'
  },
  {
    id: 3,
    title: 'Infinite "Ping-Pong" Sync Loops',
    shortName: '03. Sync Loops',
    rootCause: 'Both the CRM and the Billing/ERP system try to act as the boss of the same customer address or contact fields at once.',
    observableSymptom: 'Addresses flip back and forth every 30 seconds, system queues clog up, and fresh updates typed by reps silently disappear.',
    engineeringControl: 'Assign one clear owner per field (Billing owns invoice address; Sales owns decision-maker role) and attach version numbers to every update.',
    technicalMechanism: 'Before saving an incoming sync, the CRM checks the record’s version number and rejects any stale update that would overwrite a newer edit.'
  },
  {
    id: 4,
    title: 'Yesterday’s Data for Today’s Emergencies',
    shortName: '04. Slow Nightly Sync',
    rootCause: 'Urgent signals—like a failed payment, a VIP support ticket, or a sudden drop in product usage—wait for a nightly batch report instead of running live.',
    observableSymptom: 'Support promises expire before anyone sees the ticket, and retention outreach arrives a day after the customer already cancelled.',
    engineeringControl: 'Keep heavy analytics in nightly/hourly warehouse runs, but wire urgent customer events to live webhooks that fire in under a second.',
    technicalMechanism: 'When a critical event is committed (like a failed charge or P1 ticket), a live event stream pushes it straight to the action queue in under 50ms.'
  },
  {
    id: 5,
    title: 'Built for Bosses, Not for Reps',
    shortName: '05. Surveillance Bias',
    rootCause: 'The CRM is designed solely as an inspection dashboard for managers, demanding constant manual data entry while giving frontline reps zero help.',
    observableSymptom: 'Reps spend hours doing busywork, hate opening the CRM, and data quality collapses within 12 months.',
    engineeringControl: 'Automatically log emails, calendar meetings, and call notes in the background, and show reps live buyer signals right on their screen.',
    technicalMechanism: 'Background email/calendar sync plus warehouse-computed buyer intent flags save reps 6+ hours of manual typing every week.'
  }
];

export const CrmFailureModesExplorer: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [mitigationState, setMitigationState] = useState<Record<number, boolean>>({});

  const current = FAILURE_MODES[activeIdx];
  const isMitigated = !!mitigationState[current.id];

  const toggleMitigation = () => {
    setMitigationState((prev) => ({
      ...prev,
      [current.id]: !prev[current.id]
    }));
  };

  return (
    <div className={styles.explorerContainer}>
      <div className={styles.explorerHeader}>
        <div className={styles.explorerTitle}>
          <AlertTriangle size={13} color="#FFFFFF" />
          <span>Interactive Failure Simulator // Broken vs. Fixed</span>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.failureTabs}>
        {FAILURE_MODES.map((f, idx) => (
          <button
            key={f.id}
            type="button"
            className={`${styles.failureTabBtn} ${activeIdx === idx ? styles.failureTabBtnActive : ''}`}
            onClick={() => setActiveIdx(idx)}
          >
            {f.shortName}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className={styles.cardBody}>
        {/* Status Banner */}
        <div className={`${styles.statusBanner} ${isMitigated ? styles.statusBannerMitigated : styles.statusBannerFail}`}>
          <div className={styles.statusText}>
            {isMitigated ? (
              <>
                <ShieldCheck size={15} color="#FFFFFF" />
                <span>FIX APPLIED // HEALTHY SYSTEM</span>
              </>
            ) : (
              <>
                <AlertTriangle size={15} color="rgba(255,255,255,0.6)" />
                <span>BROKEN STATE // REAL-WORLD FAILURE</span>
              </>
            )}
          </div>

          <button
            type="button"
            className={styles.controlActionBtn}
            onClick={toggleMitigation}
          >
            {isMitigated ? (
              <>
                <RefreshCw size={11} />
                <span>Show Broken State</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={11} />
                <span>Apply the Fix</span>
              </>
            )}
          </button>
        </div>

        <h3 style={{ fontSize: '1.15rem', color: '#FFFFFF', margin: 0, fontWeight: 600 }}>
          {current.title}
        </h3>

        {/* Breakdown Details Grid */}
        <div className={styles.detailsGrid}>
          <div className={styles.detailBox}>
            <span className={styles.detailHeading}>What Goes Wrong</span>
            <span className={styles.detailText}>{current.rootCause}</span>
          </div>

          <div className={styles.detailBox}>
            <span className={styles.detailHeading}>What You See Day-to-Day</span>
            <span className={styles.detailText} style={{ color: isMitigated ? 'rgba(255,255,255,0.7)' : '#FFFFFF' }}>
              {current.observableSymptom}
            </span>
          </div>

          <div className={styles.detailBox} style={{ gridColumn: 'span 2' }}>
            <span className={styles.detailHeading} style={{ color: '#FFFFFF' }}>
              {isMitigated ? 'How It Works Under the Hood (Fix Active)' : 'How Good Teams Fix It'}
            </span>
            <span className={styles.detailText} style={{ color: isMitigated ? '#FFFFFF' : 'rgba(255,255,255,0.85)' }}>
              {isMitigated ? current.technicalMechanism : current.engineeringControl}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
