import React, { useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import styles from '../../styles/articleExecutiveCockpit.module.css';

export interface SpecItem {
  key: string;
  value: string;
}

export interface ArticleExecutiveCockpitProps {
  answerIsland: string;
  keyTakeaways: string[];
  specs?: SpecItem[];
  rfcCode?: string;
}

interface PillarVisual {
  num: string;
  title: string;
  hook: string;
  explain: string;
  flow: [
    { label: string; sub: string },
    { label: string; sub: string },
    { label: string; sub: string }
  ];
  withoutThis: string;
  withThis: string;
  targetId: string;
}

const PILLARS: PillarVisual[] = [
  {
    num: '01',
    title: 'Two Jobs in One System',
    hook: 'Why a CRM is both a locked contract vault and a fast alert engine.',
    explain:
      'A CRM cannot just store static notes. It has to lock financial deals with 100% accuracy while reacting to live website clicks and support emergencies in milliseconds.',
    flow: [
      { label: 'Customer Signal', sub: 'Click, Email, Invoice' },
      { label: 'Vault + Engine', sub: 'Lock Facts + Route' },
      { label: 'Frontline Action', sub: 'Instant Rep Alert' }
    ],
    withoutThis: 'Reps dig through old spreadsheets while urgent VIP issues sit unseen.',
    withThis: 'Contracts stay locked and emergency alerts reach the right person in < 100ms.',
    targetId: 'mechanism-01'
  },
  {
    num: '02',
    title: 'Current Facts vs. Event Timeline',
    hook: 'Separating "what is true right now" from "everything that ever happened."',
    explain:
      'Good CRMs never overwrite history. Current account details live in one clean record, while every email, upgrade, and support ticket is appended to an unchangeable timeline.',
    flow: [
      { label: 'Current Record', sub: 'Pro Plan · $64k/yr' },
      { label: 'Event Log', sub: 'May 2 -> May 9 -> May 14' },
      { label: 'Full Context', sub: 'Zero Lost History' }
    ],
    withoutThis: 'Updating a customer plan erases when they upgraded or why they downgraded.',
    withThis: 'Any rep can open a profile and see the exact story from day one.',
    targetId: 'mechanism-02'
  },
  {
    num: '03',
    title: 'Golden Profile Stitching',
    hook: 'Turning cookies, emails, Stripe IDs, and tickets into one person.',
    explain:
      'One buyer leaves clues across four different tools. Identity resolution matches exact keys first, uses smart similarity checks second, and quarantines gray-area matches.',
    flow: [
      { label: '4 Scattered Clues', sub: 'Web + Email + Stripe' },
      { label: 'Match Engine', sub: 'Exact Key + 95% Gate' },
      { label: '1 Golden Profile', sub: 'Alex Rivera · Acme' }
    ],
    withoutThis: 'You end up with 4 duplicate records and embarrassingly email a paying VIP as a stranger.',
    withThis: 'Every team sees one shared truth with zero accidental cross-company merges.',
    targetId: 'mechanism-03'
  },
  {
    num: '04',
    title: 'Heavy Math Runs Outside',
    hook: 'Why churn prediction & Lifetime Value run in a data warehouse.',
    explain:
      'Running AI churn models inside the CRM slows down every rep screen. Modern teams run heavy math in Snowflake/BigQuery and sync only the final Risk Score back.',
    flow: [
      { label: 'Data Warehouse', sub: 'Churn & LTV Math' },
      { label: 'Safe Sync-Back', sub: 'Version-Checked' },
      { label: 'Fast CRM Screen', sub: 'Health Badge: 42%' }
    ],
    withoutThis: 'Pages take 8 seconds to load, or CRM and Billing get stuck in infinite update loops.',
    withThis: 'Screens stay snappy while reps still see live AI renewal warnings.',
    targetId: 'mechanism-04'
  },
  {
    num: '05',
    title: 'Why Over 50% of CRMs Decay',
    hook: 'The 5 human & sync traps that break adoption—and how to fix them.',
    explain:
      'CRMs rarely fail from software bugs. They fail when 30-field forms force reps to type "asdf", nightly syncs miss urgent alerts, or tools help bosses instead of reps.',
    flow: [
      { label: '30-Field Friction', sub: 'Junk Data ("asdf")' },
      { label: 'Stage-Gate Fix', sub: '2 Fields to Start' },
      { label: 'High Adoption', sub: 'Trusted Pipeline' }
    ],
    withoutThis: 'Reps abandon the CRM for private spreadsheets within 12 months.',
    withThis: 'Auto-logged emails and stage-gated fields save reps 6+ hours every week.',
    targetId: 'mechanism-05'
  }
];

export const ArticleExecutiveCockpit: React.FC<ArticleExecutiveCockpitProps> = ({
  answerIsland
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = PILLARS[selectedIdx];

  const scrollToTarget = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className={styles.cockpitContainer} aria-label="Interactive CRM Blueprint">
      <div className={styles.cockpitHeader}>
        <h2 className={styles.cockpitTitle}>
          How an Enterprise CRM Actually Runs Under the Hood
        </h2>
        <p className={styles.leadSummary}>{answerIsland}</p>
      </div>

      <div className={styles.explorerGrid}>
        {/* Left: 5 Clickable Pillars */}
        <div className={styles.pillarList}>
          {PILLARS.map((p, idx) => (
            <button
              key={p.num}
              type="button"
              className={`${styles.pillarBtn} ${selectedIdx === idx ? styles.pillarBtnActive : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <span className={styles.pillarNum}>{p.num}</span>
              <div className={styles.pillarText}>
                <span className={styles.pillarTitle}>{p.title}</span>
                <span className={styles.pillarHook}>{p.hook}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Right: Live Visual X-Ray Stage */}
        <div className={styles.xrayStage}>
          <div className={styles.xrayTop}>
            <h3 className={styles.xrayHeading}>
              {current.num}. {current.title}
            </h3>
            <p className={styles.xrayExplain}>{current.explain}</p>
          </div>

          <div className={styles.flowStrip}>
            <div className={styles.flowNode}>
              <span className={styles.flowNodeLabel}>{current.flow[0].label}</span>
              <span className={styles.flowNodeSub}>{current.flow[0].sub}</span>
            </div>
            <div className={styles.flowArrow}>
              <ArrowRight size={15} />
            </div>
            <div className={styles.flowNode}>
              <span className={styles.flowNodeLabel}>{current.flow[1].label}</span>
              <span className={styles.flowNodeSub}>{current.flow[1].sub}</span>
            </div>
            <div className={styles.flowArrow}>
              <ArrowRight size={15} />
            </div>
            <div className={styles.flowNode}>
              <span className={styles.flowNodeLabel}>{current.flow[2].label}</span>
              <span className={styles.flowNodeSub}>{current.flow[2].sub}</span>
            </div>
          </div>

          <div className={styles.compareGrid}>
            <div className={styles.compareCard}>
              <span className={styles.compareLabel}>Without This</span>
              <span className={styles.compareText}>{current.withoutThis}</span>
            </div>
            <div className={`${styles.compareCard} ${styles.compareCardGood}`}>
              <span className={styles.compareLabel}>With This</span>
              <span className={styles.compareText}>{current.withThis}</span>
            </div>
          </div>

          <div className={styles.xrayFooter}>
            <span style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.5)' }}>
              Click any step on the left to inspect how it works
            </span>
            <button
              type="button"
              className={styles.jumpBtn}
              onClick={() => scrollToTarget(current.targetId)}
            >
              <span>Read Full Section</span>
              <ArrowDown size={12} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
