import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  Sliders,
  RefreshCw,
  GitMerge,
  ShieldCheck,
  Database,
  ArrowRight,
  Play
} from 'lucide-react';
import styles from '../../styles/crmInteractiveWorkbench.module.css';

interface ClueCard {
  id: string;
  source: string;
  title: string;
  detail: string;
  matchStep2: string;
  matchStep3: string;
}

const CLUE_CARDS: ClueCard[] = [
  {
    id: 'web',
    source: 'Website',
    title: 'Anonymous Visit',
    detail: 'Visited Pricing Page 3x from San Francisco IP',
    matchStep2: 'No email yet',
    matchStep3: '94% Company IP + Cookie Match'
  },
  {
    id: 'email',
    source: 'Marketing',
    title: 'Ebook Download',
    detail: 'alex@acmeglobal.com downloaded Buyer Guide',
    matchStep2: 'Exact Email Key Match',
    matchStep3: 'Linked to Acme Global'
  },
  {
    id: 'stripe',
    source: 'Billing',
    title: 'Stripe Account',
    detail: 'cust_8829 · $64,000/yr · alex@acmeglobal.com',
    matchStep2: 'Exact Email Key Match',
    matchStep3: 'Verified Owner: Billing'
  },
  {
    id: 'ticket',
    source: 'Support',
    title: 'Urgent Ticket #902',
    detail: 'Filed from "Alex R. — Acme Corp" (P1 SLA)',
    matchStep2: 'Waiting for match',
    matchStep3: '95% Name + Domain Match'
  }
];

export const CrmInteractiveWorkbench: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'identity' | 'sla' | 'reverse_etl'>('identity');
  const [identityStep, setIdentityStep] = useState<1 | 2 | 3 | 4>(1);
  const threeBgRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef(identityStep);
  stepRef.current = identityStep;

  useEffect(() => {
    if (activeTab !== 'identity') return;
    const container = threeBgRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 310;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 1.8, 6.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const cols = 28;
    const rows = 14;
    const count = cols * rows;
    const positions = new Float32Array(count * 3);

    let idx = 0;
    for (let x = 0; x < cols; x++) {
      for (let z = 0; z < rows; z++) {
        positions[idx * 3] = (x - cols / 2) * 0.42;
        positions[idx * 3 + 1] = 0;
        positions[idx * 3 + 2] = (z - rows / 2) * 0.42;
        idx++;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.045,
      transparent: true,
      opacity: 0.32
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    let frameId = 0;
    let t = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      t += 0.02 + stepRef.current * 0.006;

      const posAttr = geo.getAttribute('position') as THREE.BufferAttribute;
      let i = 0;
      for (let x = 0; x < cols; x++) {
        for (let z = 0; z < rows; z++) {
          const wave =
            Math.sin(x * 0.35 + t) * 0.25 +
            Math.cos(z * 0.45 + t * 0.8) * 0.2;
          posAttr.setY(i, wave);
          i++;
        }
      }
      posAttr.needsUpdate = true;
      points.rotation.y = Math.sin(t * 0.15) * 0.08;

      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 310;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frameId);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    };
  }, [activeTab]);

  // --------------------------------------------------------------------------
  // Tab 2: Dynamic SLA Priority Queue Simulator
  // --------------------------------------------------------------------------
  const [severity, setSeverity] = useState<number>(3);
  const [waitTimeMinutes, setWaitTimeMinutes] = useState<number>(35);
  const [contractLtv, setContractLtv] = useState<number>(140000);

  const calculatedScore = (
    0.4 * severity +
    0.35 * (waitTimeMinutes / 15) +
    0.25 * (contractLtv / 50000)
  ).toFixed(2);

  const baselineTickets = [
    { rank: '#1', client: 'Acme Corp (Global)', tier: 'Critical Issue', ltv: '$420,000/yr', score: 3.85 },
    { rank: '#2', client: 'Starlight Tech', tier: 'High Priority', ltv: '$95,000/yr', score: 2.45 },
    { rank: '#3', client: 'Vertex Dynamics', tier: 'Standard', ltv: '$45,000/yr', score: 1.6 }
  ];

  const userScoreNum = parseFloat(calculatedScore);
  const queueWithUser = [
    ...baselineTickets.map((t) => ({ ...t, isTarget: false })),
    { rank: '#?', client: 'Your Test Customer (Live)', tier: `P${severity} Urgency`, ltv: `$${(contractLtv / 1000).toFixed(0)}k/yr`, score: userScoreNum, isTarget: true }
  ].sort((a, b) => b.score - a.score);

  // --------------------------------------------------------------------------
  // Tab 3: Warehouse Sync-Back & Loop Guard (Monochrome)
  // --------------------------------------------------------------------------
  const [hasConflict, setHasConflict] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'conflict_caught' | 'committed'>('idle');
  const [telemetryLogs, setTelemetryLogs] = useState<string[]>([
    '[READY] Data Warehouse connected to Live CRM Account Records.',
    '[GUARD] Conflict protection active on Health Score & Renewal Risk fields.'
  ]);

  const handleRunSync = () => {
    setSyncStatus('syncing');
    setTelemetryLogs((prev) => [
      `[START] Warehouse calculated Churn Risk = 87.4% for Acme Corp. Sending to CRM...`,
      ...prev
    ]);

    setTimeout(() => {
      if (hasConflict) {
        setSyncStatus('conflict_caught');
        setTelemetryLogs((prev) => [
          `[FAIL-SAFE] Conflict caught! A sales rep just saved a newer edit (v3 vs v2). Sync paused for review so nothing gets overwritten or stuck in a loop.`,
          `[BLOCKED] Safe Sync Guard stopped an accidental overwrite (Conflict 409).`,
          ...prev
        ]);
      } else {
        setSyncStatus('committed');
        setTelemetryLogs((prev) => [
          `[DONE] CRM Health Score updated cleanly to 87.4% (v3 -> v4). No data lost, no sync loop.`,
          `[VERIFIED] Duplicate-check key confirmed: update applied once only.`,
          ...prev
        ]);
      }
    }, 1100);
  };

  return (
    <div className={styles.workbenchContainer}>
      {/* Top Header / Mode Switcher */}
      <div className={styles.topBar}>
        <div className={styles.topBarTitle}>
          <span>Interactive CRM Mechanics Lab</span>
        </div>

        <div className={styles.tabPills}>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'identity' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('identity')}
          >
            <GitMerge size={12} />
            <span>01. Profile Stitching</span>
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'sla' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('sla')}
          >
            <Sliders size={12} />
            <span>02. Live Priority Queue</span>
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'reverse_etl' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('reverse_etl')}
          >
            <RefreshCw size={12} />
            <span>03. Safe Sync-Back</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className={styles.stageArea}>
        {/* ================================================================== */}
        {/* TAB 1: IDENTITY RESOLUTION GRAPH                                   */}
        {/* ================================================================== */}
        {activeTab === 'identity' && (
          <div>
            <div className={styles.graphHeader}>
              <div className={styles.graphSubtitle}>
                Click each step to watch 4 scattered clues—a web visit, an ebook download, a Stripe payment, and a support ticket—get stitched into one Golden Profile.
              </div>

              <div className={styles.stepButtonGroup}>
                <button
                  type="button"
                  className={`${styles.stepButton} ${identityStep === 1 ? styles.stepButtonActive : ''}`}
                  onClick={() => setIdentityStep(1)}
                >
                  1. Scattered Clues
                </button>
                <button
                  type="button"
                  className={`${styles.stepButton} ${identityStep === 2 ? styles.stepButtonActive : ''}`}
                  onClick={() => setIdentityStep(2)}
                >
                  2. Exact Email Match
                </button>
                <button
                  type="button"
                  className={`${styles.stepButton} ${identityStep === 3 ? styles.stepButtonActive : ''}`}
                  onClick={() => setIdentityStep(3)}
                >
                  3. Smart Clue Match
                </button>
                <button
                  type="button"
                  className={`${styles.stepButton} ${identityStep === 4 ? styles.stepButtonActive : ''}`}
                  onClick={() => setIdentityStep(4)}
                >
                  4. Golden Profile
                </button>
              </div>
            </div>

            {/* 3D Distortion + Floating Clue Cards Visualizer */}
            <div className={styles.canvasWrapper}>
              <div ref={threeBgRef} className={styles.threeBgLayer} />

              <div className={styles.canvasOverlayBadge}>
                {identityStep === 1 && '4 Unconnected Customer Clues'}
                {identityStep === 2 && 'Exact Email Match Found [100% Certain]'}
                {identityStep === 3 && 'Smart Company + Location Match [94% Certain]'}
                {identityStep === 4 && 'Merged into One Golden Profile [CUST_7741]'}
              </div>

              <div className={styles.stitchStage3D}>
                {CLUE_CARDS.map((card, idx) => {
                  const isExactLinked = identityStep >= 2 && (card.id === 'email' || card.id === 'stripe');
                  const isSmartLinked = identityStep >= 3;
                  const isMerged = identityStep === 4;
                  const rotY = (idx - 1.5) * -4;

                  return (
                    <div
                      key={card.id}
                      className={`${styles.clueCard3D} ${
                        isExactLinked || isSmartLinked ? styles.clueCardLinked : ''
                      } ${isMerged ? styles.clueCardMerged : ''}`}
                      style={{
                        transform: isMerged
                          ? 'scale(0.95) translateZ(8px)'
                          : `rotateY(${rotY}deg) translateZ(${isExactLinked ? 24 : 10}px)`
                      }}
                    >
                      <span className={styles.clueSourceTag}>{card.source}</span>
                      <div className={styles.clueTitle}>{card.title}</div>
                      <div className={styles.clueDetail}>{card.detail}</div>
                      <div className={styles.clueMatchPill}>
                        {identityStep === 1 && 'Waiting to match'}
                        {identityStep === 2 && card.matchStep2}
                        {identityStep >= 3 && card.matchStep3}
                      </div>
                    </div>
                  );
                })}
              </div>

              {identityStep === 4 && (
                <div className={styles.goldenOverlayCard}>
                  <div>
                    <div style={{ fontSize: '0.7rem', fontFamily: 'var(--sts-font-mono)', color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' }}>
                      Unified Golden Profile · ID: CUST_7741
                    </div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginTop: '0.2rem' }}>
                      Alex Rivera · Acme Global ($64,000/yr)
                    </div>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.85)' }}>
                    All 4 touchpoints merged cleanly · Zero duplicates
                  </div>
                </div>
              )}
            </div>

            {/* Metric Readouts */}
            <div className={styles.canvasFooterMetrics}>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Match Confidence</span>
                <span className={styles.metricValue}>
                  {identityStep === 1 ? '0% (Unlinked)' : identityStep === 2 ? '100% (Exact Key)' : '94% (Smart Match)'}
                </span>
              </div>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Who Wins Conflicts?</span>
                <span className={styles.metricValue}>
                  {identityStep === 4 ? 'Billing wins Address · Sales wins Role' : 'Waiting for merge'}
                </span>
              </div>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Wrong-Merge Risk</span>
                <span className={styles.metricValue}>
                  {identityStep === 4 ? '< 0.02% (Safe)' : 'Unchecked'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 2: DYNAMIC SLA PRIORITY QUEUE CALCULATOR                       */}
        {/* ================================================================== */}
        {activeTab === 'sla' && (
          <div>
            <div className={styles.slaGrid}>
              <div className={styles.sliderGroup}>
                <div className={styles.sliderItem}>
                  <div className={styles.sliderHeader}>
                    <span className={styles.sliderLabel}>Issue Urgency</span>
                    <span className={styles.sliderVal}>P{severity} — {severity === 4 ? 'Critical' : severity === 3 ? 'High' : severity === 2 ? 'Medium' : 'Low'}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="4"
                    step="1"
                    value={severity}
                    onChange={(e) => setSeverity(parseInt(e.target.value))}
                    className={styles.rangeInput}
                  />
                </div>

                <div className={styles.sliderItem}>
                  <div className={styles.sliderHeader}>
                    <span className={styles.sliderLabel}>Time Waiting in Queue</span>
                    <span className={styles.sliderVal}>{waitTimeMinutes} mins</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="120"
                    step="5"
                    value={waitTimeMinutes}
                    onChange={(e) => setWaitTimeMinutes(parseInt(e.target.value))}
                    className={styles.rangeInput}
                  />
                </div>

                <div className={styles.sliderItem}>
                  <div className={styles.sliderHeader}>
                    <span className={styles.sliderLabel}>Customer Annual Value</span>
                    <span className={styles.sliderVal}>${(contractLtv / 1000).toFixed(0)},000 / yr</span>
                  </div>
                  <input
                    type="range"
                    min="10000"
                    max="500000"
                    step="10000"
                    value={contractLtv}
                    onChange={(e) => setContractLtv(parseInt(e.target.value))}
                    className={styles.rangeInput}
                  />
                </div>

                <div className={styles.formulaBox}>
                  <strong>How the CRM Ranks It:</strong>
                  <div>Score = Urgency (40%) + Wait Time (35%) + Value (25%) = <span style={{ color: '#FFFFFF', fontWeight: 700 }}>{calculatedScore}</span></div>
                </div>
              </div>

              <div className={styles.queueDisplay}>
                <div className={styles.queueTitle}>
                  <span>Live Support Priority Queue</span>
                  <span>Priority Score</span>
                </div>

                {queueWithUser.map((t, idx) => (
                  <div
                    key={idx}
                    className={`${styles.queueItem} ${t.isTarget ? styles.queueItemTarget : ''}`}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span className={styles.queueRank}>#{idx + 1}</span>
                      <div className={styles.queueClient}>
                        <span>{t.client}</span>
                        <span className={styles.queueClientSub}>{t.tier} • {t.ltv}</span>
                      </div>
                    </div>
                    <span className={styles.queueScore}>{t.score.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 3: WAREHOUSE SYNC-BACK & LOOP GUARD                            */}
        {/* ================================================================== */}
        {activeTab === 'reverse_etl' && (
          <div>
            <div className={styles.pipelineFlow}>
              <div className={styles.pipeNode}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#FFFFFF', fontSize: '0.78rem', fontFamily: 'monospace' }}>
                  <Database size={13} />
                  <span>Data Warehouse</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#FFFFFF', fontWeight: 600 }}>Churn Risk Calculator</div>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.45)' }}>Calculated Risk: 87.4%</div>
              </div>

              <div className={styles.pipeConnector}>
                <ArrowRight size={18} />
                {syncStatus === 'syncing' && <span className={styles.pipePacket} />}
              </div>

              <div className={`${styles.pipeNode} ${syncStatus === 'syncing' ? styles.pipeNodeActive : ''}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#FFFFFF', fontSize: '0.78rem', fontFamily: 'monospace' }}>
                  <RefreshCw size={13} />
                  <span>Safe Sync Worker</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#FFFFFF', fontWeight: 600 }}>Duplicate &amp; Version Guard</div>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.45)' }}>Checking version v3</div>
              </div>

              <div className={styles.pipeConnector}>
                <ArrowRight size={18} />
                {syncStatus === 'syncing' && <span className={styles.pipePacket} style={{ animationDelay: '0.5s' }} />}
              </div>

              <div className={`${styles.pipeNode} ${syncStatus === 'conflict_caught' ? styles.pipeNodeConflict : syncStatus === 'committed' ? styles.pipeNodeActive : ''}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#FFFFFF', fontSize: '0.78rem', fontFamily: 'monospace' }}>
                  <ShieldCheck size={13} />
                  <span>Live CRM Record</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#FFFFFF', fontWeight: 600 }}>Acme Corp Profile</div>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.45)' }}>
                  {hasConflict ? 'Sales Rep Editing Now' : 'Ready for Update'}
                </div>
              </div>
            </div>

            <div className={styles.conflictToggleBar}>
              <label className={styles.toggleSwitch}>
                <input
                  type="checkbox"
                  checked={hasConflict}
                  onChange={(e) => setHasConflict(e.target.checked)}
                  style={{ accentColor: '#FFFFFF', width: 16, height: 16, cursor: 'pointer' }}
                />
                <span>Simulate a Sales Rep Editing This Account at the Same Time</span>
              </label>

              <button
                type="button"
                className={styles.actionBtn}
                onClick={handleRunSync}
                disabled={syncStatus === 'syncing'}
              >
                <Play size={12} fill="currentColor" />
                <span>{syncStatus === 'syncing' ? 'Syncing...' : 'Run Safe Sync-Back'}</span>
              </button>
            </div>

            <div className={styles.telemetryConsole}>
              {telemetryLogs.map((log, idx) => (
                <div key={idx} style={{ color: log.includes('FAIL-SAFE') ? '#FFFFFF' : 'rgba(255,255,255,0.7)' }}>
                  {log}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
