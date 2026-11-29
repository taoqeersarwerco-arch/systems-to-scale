import React, { useState } from 'react';
import { CheckCircle2, RefreshCw } from 'lucide-react';
import styles from '../../styles/crmFailureModesExplorer.module.css';

interface MockRow {
  label: string;
  value: string;
  warn?: boolean;
}

interface FailureModeItem {
  id: number;
  title: string;
  shortName: string;
  rootCause: string;
  howToFix: string;
  brokenScreenTitle: string;
  brokenRows: MockRow[];
  brokenOutcome: string;
  fixedScreenTitle: string;
  fixedRows: MockRow[];
  fixedOutcome: string;
}

const FAILURE_MODES: FailureModeItem[] = [
  {
    id: 1,
    title: 'The "30 Mandatory Fields" Trap',
    shortName: '01. Mandatory Fields',
    rootCause:
      'Leadership tries to force clean data by requiring 30+ fields before a sales rep can save a brand-new deal.',
    howToFix:
      'Only require fields at the exact stage that needs them (for example, ask for deal size at Discovery, and legal/tax details only at Contract stage).',
    brokenScreenTitle: 'New Deal Form (30 Required Fields)',
    brokenRows: [
      { label: 'Phone Number *', value: '555-0000 (Fake)', warn: true },
      { label: 'Budget Notes *', value: '"asdf" (Junk)', warn: true },
      { label: 'Tax ID *', value: '"TBD"', warn: true }
    ],
    brokenOutcome: 'Result: Reps type garbage to bypass the form or track deals in private spreadsheets.',
    fixedScreenTitle: 'Stage-Gated Deal Form (2 Fields)',
    fixedRows: [
      { label: 'Company Name *', value: 'Acme Global' },
      { label: 'Primary Contact *', value: 'Alex Rivera' },
      { label: 'Legal / Tax Fields', value: 'Unlocked at Contract Stage' }
    ],
    fixedOutcome: 'Result: Deal saved cleanly in 8 seconds with zero junk data.'
  },
  {
    id: 2,
    title: 'Accidental Customer Merges',
    shortName: '02. False Merges',
    rootCause:
      'Overly loose matching rules merge two completely different companies just because they share a word like "Apex" or a shared office IP.',
    howToFix:
      'Require 95%+ match confidence for automatic merges, and send gray-area matches (75%–94%) to a quick human review queue.',
    brokenScreenTitle: 'Merged Account (Collision)',
    brokenRows: [
      { label: 'Account Name', value: 'Apex Bakery + Apex Aerospace', warn: true },
      { label: 'Shared Contract', value: 'Private Rate Card Leaked!', warn: true },
      { label: 'Support Tickets', value: 'Mixed Across Companies', warn: true }
    ],
    brokenOutcome: 'Result: Confidential pricing and support tickets leak between unrelated customers.',
    fixedScreenTitle: 'Confidence Gate (95%+ Rule)',
    fixedRows: [
      { label: 'Apex Bakery', value: 'Kept Separate (Tax ID Mismatch)' },
      { label: 'Apex Aerospace', value: 'Kept Separate (Domain Mismatch)' },
      { label: 'Review Queue', value: '1 Flagged for Quick Check' }
    ],
    fixedOutcome: 'Result: Zero cross-company leaks; uncertain matches wait for human approval.'
  },
  {
    id: 3,
    title: 'Infinite "Ping-Pong" Sync Loops',
    shortName: '03. Sync Loops',
    rootCause:
      'Both the CRM and the Billing system try to act as the boss of the same customer address or contact fields at the exact same time.',
    howToFix:
      'Assign one clear owner per field (Billing owns invoice address; Sales owns decision-maker role) and attach version numbers to every update.',
    brokenScreenTitle: 'CRM <-> Billing Conflict Loop',
    brokenRows: [
      { label: '12:00:00 Billing', value: 'Address -> Suite 400', warn: true },
      { label: '12:00:30 CRM', value: 'Overwrites -> Suite 410', warn: true },
      { label: '12:01:00 Billing', value: 'Overwrites -> Suite 400', warn: true }
    ],
    brokenOutcome: 'Result: Records flip back and forth every 30 seconds and fresh rep edits vanish.',
    fixedScreenTitle: 'Single-Owner Field Rules',
    fixedRows: [
      { label: 'Invoice Address', value: 'Owner: Billing System' },
      { label: 'Decision Maker', value: 'Owner: Sales Team' },
      { label: 'Version Check', value: 'v4 Accepted · 0 Conflicts' }
    ],
    fixedOutcome: 'Result: Clean one-way updates per field with zero ping-pong overwrites.'
  },
  {
    id: 4,
    title: 'Yesterday’s Data for Today’s Emergencies',
    shortName: '04. Slow Nightly Sync',
    rootCause:
      'Urgent signals—like a failed payment, a VIP support ticket, or a sudden drop in logins—wait for a nightly batch report instead of running live.',
    howToFix:
      'Keep heavy analytics in scheduled warehouse runs, but wire urgent customer events to live webhooks that alert your team in under a second.',
    brokenScreenTitle: 'Nightly Batch Schedule (2:00 AM)',
    brokenRows: [
      { label: '2:00 PM', value: 'VIP Card Declines on Renewal', warn: true },
      { label: '2:05 PM', value: 'CRM Still Shows "Healthy"', warn: true },
      { label: '2:00 AM (+12h)', value: 'Alert Sent Too Late', warn: true }
    ],
    brokenOutcome: 'Result: Support promises expire and VIPs cancel before anyone is notified.',
    fixedScreenTitle: 'Live Event Webhook (< 100ms)',
    fixedRows: [
      { label: '2:00:00.000 PM', value: 'VIP Card Declines' },
      { label: '2:00:00.045 PM', value: 'Account Flagged & Escalated' },
      { label: '2:00:01.000 PM', value: 'Account Manager Notified' }
    ],
    fixedOutcome: 'Result: Urgent issues reach the right person in under a second.'
  },
  {
    id: 5,
    title: 'Built for Bosses, Not for Reps',
    shortName: '05. Built for Bosses',
    rootCause:
      'The CRM is designed solely as an inspection dashboard for managers, demanding constant manual typing while giving frontline reps zero help.',
    howToFix:
      'Automatically log emails and calendar meetings in the background, and show reps live buyer signals right on their screen.',
    brokenScreenTitle: 'Manual Rep Workload',
    brokenRows: [
      { label: 'Manual Call Logs', value: '14 Required Per Day', warn: true },
      { label: 'Helpful Signals', value: 'None Shown', warn: true },
      { label: 'Rep Adoption', value: 'Drops Below 35%', warn: true }
    ],
    brokenOutcome: 'Result: Reps spend hours doing busywork and data rots within 12 months.',
    fixedScreenTitle: 'Rep-First Automated CRM',
    fixedRows: [
      { label: 'Emails & Meetings', value: 'Auto-Logged in Background' },
      { label: 'Live Buyer Signal', value: '"Acme Viewed Pricing 3x"' },
      { label: 'Time Saved', value: '6+ Hours / Week Per Rep' }
    ],
    fixedOutcome: 'Result: Reps actually want to open the CRM because it helps them close deals.'
  }
];

export const CrmFailureModesExplorer: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [fixedMap, setFixedMap] = useState<Record<number, boolean>>({});

  const current = FAILURE_MODES[activeIdx];
  const isFixed = !!fixedMap[current.id];

  const toggleFix = () => {
    setFixedMap((prev) => ({
      ...prev,
      [current.id]: !prev[current.id]
    }));
  };

  return (
    <div className={styles.explorerContainer}>
      {/* 5 Trap Tabs */}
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

      {/* Left Explanation + Right 3D Broken/Fixed CRM Preview */}
      <div className={styles.simGrid}>
        <div className={styles.infoColumn}>
          <h3 className={styles.modeTitle}>{current.title}</h3>

          <div className={styles.detailBox}>
            <span className={styles.detailHeading}>What Goes Wrong</span>
            <span className={styles.detailText}>{current.rootCause}</span>
          </div>

          <div className={styles.detailBox}>
            <span className={styles.detailHeading}>How Good Teams Fix It</span>
            <span className={styles.detailText}>{current.howToFix}</span>
          </div>
        </div>

        {/* 3D Interactive CRM Screen Preview */}
        <div className={`${styles.previewCard3D} ${isFixed ? styles.previewCard3DFixed : ''}`}>
          <div className={styles.previewTop}>
            <span className={`${styles.previewBadge} ${isFixed ? styles.previewBadgeFixed : ''}`}>
              {isFixed ? 'FIXED CRM SCREEN' : 'BROKEN CRM SCREEN'}
            </span>

            <button type="button" className={styles.toggleFixBtn} onClick={toggleFix}>
              {isFixed ? (
                <>
                  <RefreshCw size={11} />
                  <span>Show Broken</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={11} />
                  <span>Apply the Fix</span>
                </>
              )}
            </button>
          </div>

          <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>
            {isFixed ? current.fixedScreenTitle : current.brokenScreenTitle}
          </div>

          <div className={styles.mockRows}>
            {(isFixed ? current.fixedRows : current.brokenRows).map((row, rIdx) => (
              <div
                key={rIdx}
                className={`${styles.mockRow} ${!isFixed && row.warn ? styles.mockRowWarn : ''}`}
              >
                <span>{row.label}</span>
                <span className={styles.mockTag}>{row.value}</span>
              </div>
            ))}
          </div>

          <div className={styles.previewResult}>
            {isFixed ? current.fixedOutcome : current.brokenOutcome}
          </div>
        </div>
      </div>
    </div>
  );
};
