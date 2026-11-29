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
  specs = DEFAULT_SPECS
}) => {
  return (
    <section className={styles.cockpitContainer} aria-label="Executive Architectural Summary">
      {/* Top Header Row */}
      <div className={styles.cockpitHeader}>
        <div className={styles.cockpitHeaderLeft}>
          <h2 className={styles.cockpitTitle}>
            How an Enterprise CRM Actually Runs Under the Hood
          </h2>
        </div>
      </div>

      {/* Recessed Inner Stage */}
      <div className={styles.innerStage}>
        {/* Left Column: Direct Plain-English Summary */}
        <div className={styles.answerColumn}>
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

        {/* Right Column: System Snapshot */}
        <div className={styles.specsColumn}>
          <div>
            <div className={styles.specsList}>
              {specs.map((spec, idx) => (
                <div key={idx} className={styles.specRow}>
                  <span className={styles.specKey}>{spec.key}</span>
                  <span className={styles.specVal}>{spec.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

