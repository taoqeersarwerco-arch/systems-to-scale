import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GitMerge, RotateCcw, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import styles from '../../styles/agenticCrmSandbox.module.css';

type ScenarioId = 'omnichannel' | 'lookalike';

interface IncomingSignal {
  source: string;
  key: string;
  detail: string;
}

const SCENARIOS: Record<
  ScenarioId,
  {
    label: string;
    subtitle: string;
    signals: IncomingSignal[];
    similarityScore: number;
  }
> = {
  omnichannel: {
    label: 'Same Buyer, 4 Scattered Signals',
    subtitle: 'Web cookie + newsletter + Stripe invoice + Gmail support ticket',
    similarityScore: 96,
    signals: [
      { source: 'Web Session', key: 'cookie_8a91', detail: 'Visited /pricing 3x from Austin, TX' },
      { source: 'Newsletter', key: 'maya.lin@acmeglobal.com', detail: 'Downloaded 2026 RevOps Guide' },
      { source: 'Stripe Billing', key: 'cus_98f1a (maya.lin@acmeglobal.com)', detail: 'Paid $2,400/yr · Suite 400' },
      { source: 'Support Desk', key: 'maya.lin.tx@gmail.com', detail: 'Same phone +1-512-555-0194 ("Maya Lin")' }
    ]
  },
  lookalike: {
    label: 'Lookalike Collision Trap',
    subtitle: '"Acme Global Inc." vs. unrelated "Acme Global Ltd."',
    similarityScore: 81,
    signals: [
      { source: 'CRM Account #1', key: 'acc_104 (acmeglobal.com)', detail: 'Enterprise Plan · $48,000 ARR · US' },
      { source: 'Inbound Lead #2', key: 'alex@acmeglobal.co.uk', detail: 'Company: "Acme Global Ltd" · UK' },
      { source: 'Billing Sync', key: 'VAT GB-882190', detail: 'Separate legal entity & tax ID' },
      { source: 'Name Similarity', key: 'Jaro-Winkler = 0.81', detail: 'Below 0.95 strict auto-merge threshold' }
    ]
  }
};

export const CdpIdentitySandbox: React.FC = () => {
  const [fuzzyEnabled, setFuzzyEnabled] = useState(true);
  const [strictThreshold, setStrictThreshold] = useState(true);
  const [billingWins, setBillingWins] = useState(true);
  const [scenario, setScenario] = useState<ScenarioId>('omnichannel');
  const [lastResult, setLastResult] = useState(
    'Choose a signal scenario on the left and run the Identity Engine to see how matching rules & thresholds protect your Golden Profile.'
  );
  const [graphState, setGraphState] = useState<'Golden Profile' | 'Human Review' | 'False Merge!'>(
    'Golden Profile'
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

    const icoGeo = new THREE.IcosahedronGeometry(1.0, 1);
    const icoMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.35
    });
    const ico = new THREE.Mesh(icoGeo, icoMat);
    scene.add(ico);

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
      ico.rotation.y += speed;
      ico.rotation.x += speed * 0.4;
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
      icoGeo.dispose();
      icoMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
    };
  }, []);

  const runResolution = (targetScenario: ScenarioId) => {
    setScenario(targetScenario);
    pulseRef.current = 1;

    if (targetScenario === 'omnichannel') {
      if (!fuzzyEnabled) {
        setGraphState('Human Review');
        setLastResult(
          'Exact-key matching linked Newsletter + Stripe Billing (same email), but left Web Cookie & Gmail Support Ticket unmerged—creating 3 fragmented records for Maya Lin.'
        );
        return;
      }

      setGraphState('Golden Profile');
      setLastResult(
        `All 4 signals stitched cleanly into Golden Profile #GP-4092 (96% confidence). Survivorship rule applied: ${
          billingWins
            ? 'Stripe Billing won on Suite 400 invoice address.'
            : 'Sales rep edit overwrote billing address with unverified note.'
        }`
      );
      return;
    }

    // Lookalike collision scenario (similarity = 81%)
    if (!fuzzyEnabled) {
      setGraphState('Golden Profile');
      setLastResult(
        'Exact-key matching kept Acme Global Inc. (US) and Acme Global Ltd. (UK) safely separate because their domains and tax IDs did not match.'
      );
      return;
    }

    if (strictThreshold) {
      setGraphState('Human Review');
      setLastResult(
        'Jaro-Winkler similarity scored 81% (below the 95% auto-merge gate). The engine paused the merge and routed it to a human steward—preventing cross-client data leaks.'
      );
    } else {
      setGraphState('False Merge!');
      setLastResult(
        'DANGER: Loose 80% auto-merge threshold combined two unrelated companies! US contracts, UK VAT records, and support tickets are now leaking inside one contaminated graph.'
      );
    }
  };

  const resetSandbox = () => {
    setFuzzyEnabled(true);
    setStrictThreshold(true);
    setBillingWins(true);
    setScenario('omnichannel');
    setGraphState('Golden Profile');
    setLastResult(
      'Choose a signal scenario on the left and run the Identity Engine to see how matching rules & thresholds protect your Golden Profile.'
    );
  };

  const currentSignals = SCENARIOS[scenario].signals;

  return (
    <section className={styles.sandboxShell} aria-label="Interactive Identity Resolution Simulator">
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.title}>Try It Yourself: Identity Resolution & Golden Record Simulator</h2>
          <p className={styles.subtitle}>
            Toggle matching rules and confidence thresholds below, then test how the engine handles
            fragmented buyer signals versus a lookalike company collision.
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
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.16)',
            background: '#0d0d0d',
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
          className={`${styles.toggleCard} ${fuzzyEnabled ? styles.toggleCardActive : ''}`}
          onClick={() => setFuzzyEnabled((v) => !v)}
        >
          <div className={styles.toggleTop}>
            <span className={styles.toggleTitle}>1. Hybrid Fuzzy + Deterministic Matching</span>
            <span className={`${styles.pill} ${fuzzyEnabled ? styles.pillOn : styles.pillOff}`}>
              {fuzzyEnabled ? 'HYBRID ON' : 'EXACT ONLY'}
            </span>
          </div>
          <span className={styles.toggleDesc}>
            {fuzzyEnabled
              ? 'Uses exact keys first, then Jaro-Winkler similarity & phone clues to stitch cross-channel records.'
              : 'Matches only on 100% identical email/ID strings—zero false merges, but misses personal emails.'}
          </span>
        </button>

        <button
          type="button"
          className={`${styles.toggleCard} ${strictThreshold ? styles.toggleCardActive : ''}`}
          onClick={() => setStrictThreshold((v) => !v)}
        >
          <div className={styles.toggleTop}>
            <span className={styles.toggleTitle}>2. Auto-Merge Confidence Gate</span>
            <span className={`${styles.pill} ${strictThreshold ? styles.pillOn : styles.pillOff}`}>
              {strictThreshold ? '95% STRICT' : '80% LOOSE'}
            </span>
          </div>
          <span className={styles.toggleDesc}>
            {strictThreshold
              ? 'Requires 95%+ confidence to auto-merge; 75%–94% gray-area matches pause in Human Review.'
              : 'Auto-merges anything above 80% similarity—risking transitive graph contamination.'}
          </span>
        </button>
      </div>

      <div className={styles.stageGrid}>
        {/* Left: Scenario Runner & Incoming Signals */}
        <div className={styles.tasksCol}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
            <div className={styles.colLabel}>Step 2: Run a Signal Scenario</div>
            <button
              type="button"
              onClick={() => setBillingWins((v) => !v)}
              style={{
                fontSize: '0.7rem',
                fontFamily: 'var(--sts-font-mono, monospace)',
                color: '#fff',
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '999px',
                padding: '0.2rem 0.6rem',
                cursor: 'pointer'
              }}
            >
              Address Owner: {billingWins ? 'Billing Wins' : 'Sales Wins'}
            </button>
          </div>

          {(Object.keys(SCENARIOS) as ScenarioId[]).map((id) => {
            const sc = SCENARIOS[id];
            const isSelected = scenario === id;
            return (
              <button
                key={id}
                type="button"
                className={`${styles.taskBtn} ${isSelected ? styles.taskBtnActive : ''}`}
                onClick={() => runResolution(id)}
              >
                <div className={styles.taskHeader}>
                  <span className={styles.taskTitle}>{sc.label}</span>
                  <span className={styles.riskTag}>{sc.similarityScore}% match</span>
                </div>
                <div className={styles.taskSubtitle}>{sc.subtitle}</div>
              </button>
            );
          })}

          <div
            style={{
              marginTop: '0.35rem',
              padding: '0.85rem 1rem',
              borderRadius: '8px',
              background: '#060606',
              border: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.45rem'
            }}
          >
            <div style={{ fontSize: '0.7rem', fontFamily: 'var(--sts-font-mono, monospace)', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>
              Incoming Raw Signals ({currentSignals.length})
            </div>
            {currentSignals.map((sig) => (
              <div
                key={sig.source}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  fontSize: '0.78rem',
                  color: 'rgba(255,255,255,0.82)',
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                  paddingBottom: '0.3rem'
                }}
              >
                <strong style={{ color: '#fff', whiteSpace: 'nowrap' }}>{sig.source}:</strong>
                <span style={{ color: 'rgba(255,255,255,0.65)', textAlign: 'right' }}>{sig.detail}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: 3D Graph Core + Live Resolution Outcome */}
        <div className={styles.visualCol}>
          <div className={styles.canvasWrap} ref={mountRef} aria-hidden="true" />

          <div className={styles.telemetryBox}>
            <div className={styles.telemetryTop}>
              <span className={styles.telemetryBadge}>
                {graphState === 'False Merge!' ? (
                  <ShieldAlert size={14} />
                ) : graphState === 'Human Review' ? (
                  <Users size={14} />
                ) : (
                  <ShieldCheck size={14} />
                )}
                {graphState}
              </span>
              <span className={styles.telemetryMetric}>
                <GitMerge size={13} style={{ marginRight: '4px', verticalAlign: '-2px' }} />
                {fuzzyEnabled ? (strictThreshold ? '95% Gate' : '80% Gate') : 'Exact Key'}
              </span>
            </div>

            <p className={styles.outcomeText}>{lastResult}</p>
          </div>
        </div>
      </div>
    </section>
  );
};
