import React, { useState } from 'react';
import { Layers, Terminal, ChevronDown, ChevronUp } from 'lucide-react';
import styles from '../../styles/crmArchitectureTopology.module.css';

interface LayerData {
  id: number;
  title: string;
  components: string;
  protocol: string;
  p99Latency: string;
  throughput: string;
  failureMode: string;
}

const LAYERS: LayerData[] = [
  {
    id: 1,
    title: '1. Where Teams & Customers Interact',
    components: 'Sales Workspace, Support Desk, Customer Portal, Phone & Email Sync, Website Forms',
    protocol: 'Live Browser & API Connections',
    p99Latency: '~85ms response',
    throughput: '4,200 actions/sec',
    failureMode: 'Lost notes or timed-out forms on slow mobile connections'
  },
  {
    id: 2,
    title: '2. Live Activity & Event Stream',
    components: 'Event Bus, Instant Webhooks, Format & Schema Checker',
    protocol: 'Streaming Event Queue',
    p99Latency: '~12ms capture',
    throughput: '48,000 events/sec',
    failureMode: 'One malformed message jamming the queue for other updates'
  },
  {
    id: 3,
    title: '3. Profile Stitching Engine (Identity)',
    components: 'Exact Email/ID Matcher, Smart Name & Domain Similarity, Conflict-Winner Rules',
    protocol: 'Fast In-Memory Profile Lookup',
    p99Latency: '~35ms match',
    throughput: '8,500 checks/sec',
    failureMode: 'Accidentally merging two different companies that share a similar name'
  },
  {
    id: 4,
    title: '4. Core Customer Records (Vault of Truth)',
    components: 'Companies (Accounts), People (Contacts), Active Deals, Support Cases, Contracts',
    protocol: 'Locked Relational Database',
    p99Latency: '~18ms save',
    throughput: '12,000 saves/sec',
    failureMode: 'Two reps editing the same deal stage at the exact same millisecond'
  },
  {
    id: 5,
    title: '5. Analytics & AI Brain (Data Warehouse)',
    components: 'Snowflake / BigQuery, Churn Risk Predictions, Customer Lifetime Value (LTV) Math',
    protocol: 'Columnar Analytics Engine',
    p99Latency: 'Minutes to Hours (Heavy Math)',
    throughput: '1B+ rows analyzed/hr',
    failureMode: 'Trying to use slow nightly reports for urgent real-time alerts'
  },
  {
    id: 6,
    title: '6. Automated Actions & Sync-Back',
    components: 'Safe Sync-Back Workers, Support Priority Queues, Automated Renewal Alerts',
    protocol: 'Version-Checked Safe Sync',
    p99Latency: '~140ms dispatch',
    throughput: '6,400 updates/min',
    failureMode: 'CRM and Billing overwriting each other in an endless ping-pong loop'
  }
];

interface CrmArchitectureTopologyProps {
  rawAscii: string;
}

export const CrmArchitectureTopology: React.FC<CrmArchitectureTopologyProps> = ({ rawAscii }) => {
  const [viewMode, setViewMode] = useState<'interactive' | 'ascii'>('interactive');
  const [selectedLayer, setSelectedLayer] = useState<number>(2);

  return (
    <div className={styles.topologyContainer}>
      <div className={styles.topologyHeader}>
        <div className={styles.topologyTitle}>
          <Layers size={13} color="#FFFFFF" />
          <span>Interactive Reference Architecture (6-Layer Pipeline)</span>
        </div>

        <div className={styles.viewModeToggle}>
          <button
            type="button"
            className={`${styles.toggleBtn} ${viewMode === 'interactive' ? styles.toggleBtnActive : ''}`}
            onClick={() => setViewMode('interactive')}
          >
            Interactive Blueprint
          </button>
          <button
            type="button"
            className={`${styles.toggleBtn} ${viewMode === 'ascii' ? styles.toggleBtnActive : ''}`}
            onClick={() => setViewMode('ascii')}
          >
            <Terminal size={11} style={{ display: 'inline', marginRight: 4 }} />
            Raw ASCII
          </button>
        </div>
      </div>

      {viewMode === 'ascii' ? (
        <pre className={styles.asciiPre}>{rawAscii}</pre>
      ) : (
        <div className={styles.layersWrapper}>
          {LAYERS.map((layer) => {
            const isSelected = selectedLayer === layer.id;
            return (
              <div
                key={layer.id}
                className={`${styles.layerCard} ${isSelected ? styles.layerCardActive : ''}`}
                onClick={() => setSelectedLayer(isSelected ? 0 : layer.id)}
              >
                <div className={styles.layerTop}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span className={styles.layerNumber}>LAYER 0{layer.id}</span>
                    <span className={styles.layerTitle}>{layer.title}</span>
                  </div>
                  {isSelected ? <ChevronUp size={14} color="#FFFFFF" /> : <ChevronDown size={14} color="rgba(255,255,255,0.4)" />}
                </div>

                <div className={styles.layerSpecs}>{layer.components}</div>

                {isSelected && (
                  <div className={styles.layerDrawer}>
                    <div className={styles.drawerItem}>
                      <span className={styles.drawerKey}>Protocol</span>
                      <span className={styles.drawerVal}>{layer.protocol}</span>
                    </div>
                    <div className={styles.drawerItem}>
                      <span className={styles.drawerKey}>p99 Latency</span>
                      <span className={styles.drawerVal}>{layer.p99Latency}</span>
                    </div>
                    <div className={styles.drawerItem}>
                      <span className={styles.drawerKey}>Peak Throughput</span>
                      <span className={styles.drawerVal}>{layer.throughput}</span>
                    </div>
                    <div className={styles.drawerItem} style={{ gridColumn: 'span 2' }}>
                      <span className={styles.drawerKey}>Primary Failure Mode</span>
                      <span className={styles.drawerVal} style={{ color: 'rgba(255,255,255,0.7)' }}>{layer.failureMode}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
