import React from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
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

const DEFAULT_SPECS: SpecItem[] = [
  { key: 'Core Architecture', value: 'Record Vault + Live Action Engine' },
  { key: 'Profile Stitching', value: 'Exact Keys + Fuzzy Confidence Gate' },
  { key: 'Data Ingress', value: 'Real-Time Events & Webhooks' },
  { key: 'Analytics Sync', value: 'Warehouse Math -> CRM Sync-Back' },
  { key: 'Trigger Speed', value: 'Under 100ms for Urgent Alerts' },
  { key: 'Biggest Risk', value: 'Duplicate Profiles & Sync Loops' }
];

export const ArticleExecutiveCockpit: React.FC<ArticleExecutiveCockpitProps> = ({
  answerIsland,
  keyTakeaways,
  specs = DEFAULT_SPECS,
  rfcCode = 'CRM-CORE'
}) => {
  return (
    <section className={styles.cockpitContainer} aria-label="Executive Architectural Summary">
      {/* Top Header Row (Matches Topic Sim Headers) */}
      <div className={styles.cockpitHeader}>
        <div className={styles.cockpitHeaderLeft}>
          <div>
            <span className="sts-badge sts-badge-steel" style={{ marginBottom: '0.4rem' }}>
              At a Glance // System Blueprint
            </span>
          </div>
          <h2 className={styles.cockpitTitle}>
            How an Enterprise CRM Actually Runs Under the Hood
          </h2>
        </div>

        <div className={styles.telemetryStatus}>
          <span className={styles.statusPulseDot} />
          <span>LIVE MODEL // INTERACTIVE GUIDE</span>
        </div>
      </div>

      {/* Recessed Inner Stage (Direct match to Topic Detail Sim Viewport) */}
      <div className={styles.innerStage}>
        {/* Left Column: Direct LLM/GEO Answer Island Definition */}
        <div className={styles.answerColumn}>
          <div className={styles.sectionLabel}>
            // The Plain-English Summary
          </div>
          <p className={styles.answerText}>
            {answerIsland}
          </p>

          {keyTakeaways && keyTakeaways.length > 0 && (
            <div className={styles.takeawaysGroup}>
              <div className={styles.takeawaysTitle}>
                <CheckCircle2 size={13} color="#FFFFFF" />
                <span>5 Things Every Team Should Know</span>
              </div>
              {keyTakeaways.map((takeaway, idx) => (
                <div key={idx} className={styles.takeawayItem}>
                  <span className={styles.takeawayIndex}>0{idx + 1}.</span>
                  <span>{takeaway}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Architectural Telemetry Spec Sheet */}
        <div className={styles.specsColumn}>
          <div>
            <div className={styles.sectionLabel} style={{ marginBottom: '1rem' }}>
              // System Snapshot
            </div>
            <div className={styles.specsList}>
              {specs.map((spec, idx) => (
                <div key={idx} className={styles.specRow}>
                  <span className={styles.specKey}>{spec.key}</span>
                  <span className={styles.specVal}>{spec.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.auditFooter}>
            GUIDE: {rfcCode} · Built from real-world CRM production patterns.
          </div>
        </div>
      </div>
    </section>
  );
};

