import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Gauge, RotateCcw, ShieldAlert, ShieldCheck, TrendingUp } from 'lucide-react';
import styles from '../../styles/agenticCrmSandbox.module.css';

type ScenarioId = 'bot_lead' | 'committee' | 'cpq_lag';

interface PipelineScenario {
  label: string;
  subtitle: string;
  signals: Array<{ field: string; value: string }>;
}

const SCENARIOS: Record<ScenarioId, PipelineScenario> = {
  bot_lead: {
    label: 'Bot-Inflated Student Lead',
    subtitle: '14 link clicks from security scanner + 6-month-old ebook download',
    signals: [
      { field: 'Account Fit', value: 'Grade D (Personal Gmail / No ICP)' },
      { field: 'Email Opens / Clicks', value: '14 clicks in 2s (Security Bot)' },
      { field: 'Last Real Intent', value: '184 days ago (Ebook PDF)' },
      { field: 'Raw 1D Score', value: '112 pts (Crosses 100-pt MQL)' }
    ]
  },
  committee: {
    label: '8-Buyer Enterprise Committee',
    subtitle: 'Champion engaged, Security & Finance awaiting architecture + MSA review',
    signals: [
      { field: 'Account Fit', value: 'Grade A ($48,000 ACV · Series C)' },
      { field: 'Stakeholders Linked', value: '3 / 8 mapped (Missing CFO & CISO)' },
      { field: 'Pricing Page Visits', value: '5 sessions in last 48 hours' },
      { field: 'Stage Gate Check', value: 'Blocked until Security Sign-Off' }
    ]
  },
  cpq_lag: {
    label: 'Quarter-End CPQ Discount Bottleneck',
    subtitle: '15% custom seat discount waiting in manual Finance email thread',
    signals: [
      { field: 'Deal Value (ACV)', value: '$64,000/yr · 120 seats' },
      { field: 'Requested Discount', value: '15% (Within 20% VP Policy Band)' },
      { field: 'Baseline Cycle', value: '50 days (12 days stuck in approvals)' },
      { field: 'Velocity Impact', value: 'Cycle denominator drag: -24%' }
    ]
  }
};

export const SfaPipelineSandbox: React.FC = () => {
  const [matrixScoringOn, setMatrixScoringOn] = useState(true);
  const [autoCpqGateOn, setAutoCpqGateOn] = useState(true);
  const [scenario, setScenario] = useState<ScenarioId>('committee');
  const [velocityMetric, setVelocityMetric] = useState('$1,840/day');
  const [statusLabel, setStatusLabel] = useState<'Healthy Flow' | 'False MQL Blocked' | 'Pipeline Stalled!'>(
    'Healthy Flow'
  );
  const [outcomeText, setOutcomeText] = useState(
    'Toggle the 2D Scoring Matrix and Automated CPQ Gate above, then run a deal scenario to see how cycle-time denominator drag and score decay affect pipeline velocity.'
  );

  const mountRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef(0);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 300;
    const h = container.clientHeight || 190;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.set(0, 0.4, 4.1);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const octGeo = new THREE.OctahedronGeometry(0.95, 1);
    const octMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.35
    });
    const oct = new THREE.Mesh(octGeo, octMat);
    scene.add(oct);

    const ringGeo = new THREE.TorusGeometry(1.42, 0.015, 8, 56);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.35
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.5;
    scene.add(ring);

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const boost = pulseRef.current;
      pulseRef.current = Math.max(0, boost * 0.94);

      const speed = 0.005 + boost * 0.035;
      oct.rotation.y += speed;
      oct.rotation.x += speed * 0.4;
      ring.rotation.z += speed * 0.9;
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const cw = container.clientWidth || 300;
      const ch = container.clientHeight || 190;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frameId);
      octGeo.dispose();
      octMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
    };
  }, []);

  const runScenario = (id: ScenarioId) => {
    setScenario(id);
    pulseRef.current = 1;

    if (id === 'bot_lead') {
      if (matrixScoringOn) {
        setStatusLabel('False MQL Blocked');
        setVelocityMetric('$1,840/day');
        setOutcomeText(
          '2D Fit × Time-Decayed Intent rejected this lead (Grade D + 6-month half-life decay dropped intent from 112 to 4 pts). Rep queue stays 100% clean.'
        );
      } else {
        setStatusLabel('Pipeline Stalled!');
        setVelocityMetric('$1,120/day');
        setOutcomeText(
          'FALSE POSITIVE: 1D vanity scoring routed a security-bot clicker as a hot MQL. Reps waste 40 mins chasing dead leads and stop trusting CRM queues.'
        );
      }
      return;
    }

    if (id === 'committee') {
      if (matrixScoringOn && autoCpqGateOn) {
        setStatusLabel('Healthy Flow');
        setVelocityMetric('$1,920/day');
        setOutcomeText(
          'Stage-Exit Gate surfaced missing CFO & CISO nodes early, auto-attaching SOC2 packet and locking stakeholder roles into the Buying Committee Graph.'
        );
      } else {
        setStatusLabel('Pipeline Stalled!');
        setVelocityMetric('$1,240/day');
        setOutcomeText(
          'Single-threaded deal slipped 28 days at legal review because Finance and Security were never mapped before the verbal commit.'
        );
      }
      return;
    }

    // cpq_lag scenario
    if (autoCpqGateOn) {
      setStatusLabel('Healthy Flow');
      setVelocityMetric('$2,310/day (+25%)');
      setOutcomeText(
        'Automated Policy Gate validated the 15% discount against the 20% VP ceiling in <1 second—cutting 12 days off the 50-day cycle denominator and boosting daily velocity by +25%.'
      );
    } else {
      setStatusLabel('Pipeline Stalled!');
      setVelocityMetric('$1,480/day');
      setOutcomeText(
        'BOTTLENECK: Manual Finance email approval added 12 days to the sales cycle denominator—giving the buying committee time to re-open competitor bids.'
      );
    }
  };

  const resetSandbox = () => {
    setMatrixScoringOn(true);
    setAutoCpqGateOn(true);
    setScenario('committee');
    setStatusLabel('Healthy Flow');
    setVelocityMetric('$1,840/day');
    setOutcomeText(
      'Toggle the 2D Scoring Matrix and Automated CPQ Gate above, then run a deal scenario to see how cycle-time denominator drag and score decay affect pipeline velocity.'
    );
  };

  const currentSignals = SCENARIOS[scenario].signals;

  return (
    <section className={styles.sandboxShell} aria-label="Interactive Pipeline Velocity Simulator">
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.title}>Try It Yourself: Pipeline Velocity &amp; Lead Decay Simulator</h2>
          <p className={styles.subtitle}>
            Toggle 2D Fit × Time-Decayed Scoring and Automated CPQ Policy Gates, then test how
            bot-inflated leads, multi-buyer committees, and quoting lag impact daily revenue velocity.
          </p>
        </div>

        <button
          type="button"
          onClick={resetSandbox}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.5rem 0.9rem',
            borderRadius: '999px',
            border: '1px solid rgba(255,255,255,0.14)',
            background: 'rgba(255,255,255,0.04)',
            color: '#fff',
            fontSize: '0.78rem',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      {/* 2 Toggle Switches */}
      <div className={styles.controlsGrid}>
        <button
          type="button"
          className={`${styles.toggleCard} ${matrixScoringOn ? styles.toggleCardActive : ''}`}
          onClick={() => setMatrixScoringOn((v) => !v)}
        >
          <div className={styles.toggleTop}>
            <span className={styles.toggleTitle}>1. Lead Scoring Engine</span>
            <span className={`${styles.pill} ${matrixScoringOn ? styles.pillOn : styles.pillOff}`}>
              {matrixScoringOn ? '2D DECAY ON' : '1D VANITY'}
            </span>
          </div>
          <span className={styles.toggleDesc}>
            {matrixScoringOn
              ? 'Separates ICP Fit (A–D) from exponential half-life decayed intent—blocking bot clicks and stale leads.'
              : 'Adds raw points for every click and download with zero decay—causing false MQL inflation.'}
          </span>
        </button>

        <button
          type="button"
          className={`${styles.toggleCard} ${autoCpqGateOn ? styles.toggleCardActive : ''}`}
          onClick={() => setAutoCpqGateOn((v) => !v)}
        >
          <div className={styles.toggleTop}>
            <span className={styles.toggleTitle}>2. CPQ Approval Policy Gate</span>
            <span className={`${styles.pill} ${autoCpqGateOn ? styles.pillOn : styles.pillOff}`}>
              {autoCpqGateOn ? 'AUTO GUARDRAIL' : 'MANUAL 12D LAG'}
            </span>
          </div>
          <span className={styles.toggleDesc}>
            {autoCpqGateOn
              ? 'Auto-approves quotes inside VP margin bands in <1s, compressing the sales cycle denominator.'
              : 'Routes every custom quote through manual email threads, adding 10–12 days of cycle drag.'}
          </span>
        </button>
      </div>

      <div className={styles.stageGrid}>
        {/* Column 1: Scenarios */}
        <div className={styles.plane}>
          <div className={styles.planeTitle}>
            <span>Step 2: Test Deal Scenario</span>
            <TrendingUp size={14} />
          </div>

          {(Object.keys(SCENARIOS) as ScenarioId[]).map((id) => {
            const sc = SCENARIOS[id];
            return (
              <button
                key={id}
                type="button"
                className={styles.taskBtn}
                onClick={() => runScenario(id)}
                style={{
                  borderColor: scenario === id ? 'rgba(255,255,255,0.28)' : undefined,
                  background: scenario === id ? 'rgba(255,255,255,0.045)' : undefined
                }}
              >
                <span className={styles.taskBtnTitle}>{sc.label}</span>
                <span className={styles.taskBtnSub}>{sc.subtitle}</span>
              </button>
            );
          })}
        </div>

        {/* Column 2: Signal Telemetry + 3D Core */}
        <div className={styles.plane}>
          <div className={styles.planeTitle}>
            <span>Incoming Deal Signals</span>
            <Gauge size={14} />
          </div>
          <div className={styles.threeBox} ref={mountRef} aria-hidden="true" />
          {currentSignals.map((sig) => (
            <div key={sig.field} className={styles.metricTile}>
              <div className={styles.metricLbl}>{sig.field}</div>
              <div style={{ fontSize: '0.82rem', color: '#F4F4F5', marginTop: '0.2rem', fontWeight: 600 }}>
                {sig.value}
              </div>
            </div>
          ))}
        </div>

        {/* Column 3: Live Velocity Outcome */}
        <div className={styles.plane}>
          <div className={styles.planeTitle}>
            <span>Pipeline Velocity Output</span>
            {statusLabel === 'Pipeline Stalled!' ? (
              <ShieldAlert size={14} />
            ) : (
              <ShieldCheck size={14} />
            )}
          </div>

          <div className={styles.metricsRow}>
            <div className={styles.metricTile}>
              <div className={styles.metricLbl}>Velocity</div>
              <div className={styles.metricVal}>{velocityMetric}</div>
            </div>
            <div className={styles.metricTile}>
              <div className={styles.metricLbl}>Queue State</div>
              <div className={styles.metricVal} style={{ fontSize: '0.88rem' }}>
                {statusLabel}
              </div>
            </div>
          </div>

          <div className={styles.outputBox}>{outcomeText}</div>
        </div>
      </div>
    </section>
  );
};
