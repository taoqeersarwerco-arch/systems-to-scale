import React, { useState, useEffect, useRef } from 'react';
import {
  Share2,
  Sliders,
  RefreshCw,
  GitMerge,
  ShieldCheck,
  AlertTriangle,
  Database,
  ArrowRight,
  Layers,
  Sparkles,
  Zap,
  Play,
  RotateCcw
} from 'lucide-react';
import styles from '../../styles/crmInteractiveWorkbench.module.css';

interface NodeItem {
  id: string;
  label: string;
  detail: string;
  type: 'cookie' | 'email' | 'payment' | 'ticket';
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
}

export const CrmInteractiveWorkbench: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'identity' | 'sla' | 'reverse_etl'>('identity');

  // --------------------------------------------------------------------------
  // Tab 1: Identity Graph Resolution State & Canvas (Pure Monochrome)
  // --------------------------------------------------------------------------
  const [identityStep, setIdentityStep] = useState<1 | 2 | 3 | 4>(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number | null>(null);

  const initialNodes: NodeItem[] = [
    { id: 'n1', label: 'Web Session', detail: '_ga_8912 (Pricing Page)', type: 'cookie', x: 80, y: 80, targetX: 80, targetY: 80, vx: 0, vy: 0 },
    { id: 'n2', label: 'Ebook Lead', detail: 'alex@enterprise.io', type: 'email', x: 340, y: 60, targetX: 340, targetY: 60, vx: 0, vy: 0 },
    { id: 'n3', label: 'Stripe Account', detail: 'cust_8829 ($64k/yr)', type: 'payment', x: 100, y: 220, targetX: 100, targetY: 220, vx: 0, vy: 0 },
    { id: 'n4', label: 'Support Case', detail: 'TCK-902 (P1 SLA)', type: 'ticket', x: 360, y: 210, targetX: 360, targetY: 210, vx: 0, vy: 0 }
  ];

  const nodesRef = useRef<NodeItem[]>(JSON.parse(JSON.stringify(initialNodes)));
  const shockwaveRef = useRef<{ radius: number; maxRadius: number; alpha: number } | null>(null);

  useEffect(() => {
    const nodes = nodesRef.current;
    if (identityStep === 1) {
      nodes[0].targetX = 80;  nodes[0].targetY = 80;
      nodes[1].targetX = 340; nodes[1].targetY = 60;
      nodes[2].targetX = 100; nodes[2].targetY = 220;
      nodes[3].targetX = 360; nodes[3].targetY = 210;
    } else if (identityStep === 2) {
      nodes[0].targetX = 70;  nodes[0].targetY = 80;
      nodes[1].targetX = 260; nodes[1].targetY = 110;
      nodes[2].targetX = 210; nodes[2].targetY = 170;
      nodes[3].targetX = 370; nodes[3].targetY = 220;
    } else if (identityStep === 3) {
      nodes[0].targetX = 130; nodes[0].targetY = 110;
      nodes[1].targetX = 250; nodes[1].targetY = 100;
      nodes[2].targetX = 220; nodes[2].targetY = 180;
      nodes[3].targetX = 330; nodes[3].targetY = 180;
    } else if (identityStep === 4) {
      nodes.forEach((n) => {
        n.targetX = 220;
        n.targetY = 140;
      });
      shockwaveRef.current = { radius: 10, maxRadius: 180, alpha: 1.0 };
    }
  }, [identityStep]);

  // Canvas Render Loop for Monochromatic Identity Graph
  useEffect(() => {
    if (activeTab !== 'identity') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isRunning = true;

    const render = () => {
      if (!isRunning) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Fine architectural grid (Monochrome)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      const gridSize = 28;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      const nodes = nodesRef.current;

      // Spring physics
      nodes.forEach((n) => {
        const dx = n.targetX - n.x;
        const dy = n.targetY - n.y;
        n.vx = (n.vx + dx * 0.08) * 0.78;
        n.vy = (n.vy + dy * 0.08) * 0.78;
        n.x += n.vx;
        n.y += n.vy;
      });

      // Links (Monochrome)
      if (identityStep >= 2) {
        ctx.beginPath();
        ctx.moveTo(nodes[1].x, nodes[1].y);
        ctx.lineTo(nodes[2].x, nodes[2].y);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([]);
        ctx.shadowColor = 'rgba(255, 255, 255, 0.6)';
        ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.shadowBlur = 0;

        const midX = (nodes[1].x + nodes[2].x) / 2;
        const midY = (nodes[1].y + nodes[2].y) / 2;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '10px monospace';
        ctx.fillText('EXACT_MATCH: email_hash [1.00]', midX - 60, midY - 6);
      }

      if (identityStep >= 3) {
        ctx.beginPath();
        ctx.moveTo(nodes[0].x, nodes[0].y);
        ctx.lineTo(nodes[1].x, nodes[1].y);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.font = '9px monospace';
        ctx.fillText('Jaro-Winkler: 0.94', (nodes[0].x + nodes[1].x) / 2 - 40, (nodes[0].y + nodes[1].y) / 2 - 8);

        ctx.beginPath();
        ctx.moveTo(nodes[3].x, nodes[3].y);
        ctx.lineTo(nodes[2].x, nodes[2].y);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Expanding Shockwave (Monochrome White)
      if (shockwaveRef.current) {
        const sw = shockwaveRef.current;
        ctx.beginPath();
        ctx.arc(220, 140, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${sw.alpha})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        sw.radius += 4;
        sw.alpha -= 0.025;
        if (sw.alpha <= 0) {
          shockwaveRef.current = null;
        }
      }

      // Nodes
      if (identityStep === 4) {
        // Consolidated Golden Record (Pure White Luxury)
        ctx.beginPath();
        ctx.arc(220, 140, 32, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
        ctx.shadowBlur = 16;
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('GOLDEN RECORD', 220, 137);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '9px monospace';
        ctx.fillText('ID: CUST_7741', 220, 150);
        ctx.textAlign = 'start';
      } else {
        nodes.forEach((n) => {
          ctx.beginPath();
          ctx.arc(n.x, n.y, 16, 0, Math.PI * 2);
          ctx.fillStyle = '#141414';
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(n.x, n.y, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();

          ctx.fillStyle = '#FFFFFF';
          ctx.font = '10px monospace';
          ctx.fillText(n.label, n.x + 22, n.y - 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.font = '9px monospace';
          ctx.fillText(n.detail, n.x + 22, n.y + 10);
        });
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      isRunning = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [activeTab, identityStep]);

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
          <span className={styles.pulseDot} />
          <span>CRM ENGINE LAB // INTERACTIVE SANDBOX</span>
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

            {/* Canvas Interactive Visualizer */}
            <div className={styles.canvasWrapper}>
              <div className={styles.canvasOverlayBadge}>
                {identityStep === 1 && '4 Unconnected Customer Clues'}
                {identityStep === 2 && 'Exact Email Match Found [100% Certain]'}
                {identityStep === 3 && 'Smart Company + Location Match [94% Certain]'}
                {identityStep === 4 && 'Merged into One Golden Profile [CUST_7741]'}
              </div>
              <canvas ref={canvasRef} width={640} height={280} style={{ width: '100%', height: '100%' }} />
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
