import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Clock, RotateCcw, ShieldAlert, ShieldCheck, Ticket } from 'lucide-react';
import styles from '../../styles/agenticCrmSandbox.module.css';

type ScenarioId = 'vip_outage' | 'password_reset' | 'angry_renewal';

interface TicketScenario {
  label: string;
  subtitle: string;
  signals: Array<{ field: string; value: string }>;
}

const SCENARIOS: Record<ScenarioId, TicketScenario> = {
  vip_outage: {
    label: 'VIP Checkout Outage (12m Left)',
    subtitle: 'Enterprise buyer paying $72,000/yr reports payment failures on live site',
    signals: [
      { field: 'Customer Tier', value: 'Enterprise VIP ($72,000/yr)' },
      { field: 'SLA Countdown', value: '12 mins left (15-min P1 target)' },
      { field: 'Required Skill', value: 'Senior Payments Engineer' },
      { field: 'Queue Position (FIFO)', value: '#42 behind 41 normal questions' }
    ]
  },
  password_reset: {
    label: 'Routine Billing Receipt Copy',
    subtitle: 'Standard user asks where to download last month’s PDF invoice',
    signals: [
      { field: 'Customer Tier', value: 'Starter Plan ($49/mo)' },
      { field: 'SLA Countdown', value: '23h 55m left (24-hr P4 target)' },
      { field: 'AI Confidence', value: '97% (Direct Billing Link Ready)' },
      { field: 'Cost to Resolve', value: '$1.40 AI vs. $9.50 Human Agent' }
    ]
  },
  angry_renewal: {
    label: 'Frustrated Buyer Before Renewal',
    subtitle: 'Account renewing in 14 days asks for a human after 2 failed bot replies',
    signals: [
      { field: 'Customer Tier', value: 'Growth Plan · Renewal in 14 days' },
      { field: 'Sentiment Check', value: 'High Frustration ("Let me talk to a person")' },
      { field: 'AI Confidence', value: '41% (Below 80% Safe Gate)' },
      { field: 'Context Handoff', value: 'Full chat summary + account health' }
    ]
  }
};

export const ServiceDeskSlaSandbox: React.FC = () => {
  const [dynamicPriorityOn, setDynamicPriorityOn] = useState(true);
  const [warmEscalationOn, setWarmEscalationOn] = useState(true);
  const [scenario, setScenario] = useState<ScenarioId>('vip_outage');
  const [slaHealth, setSlaHealth] = useState('94% Met');
  const [routeState, setRouteState] = useState<'Routed Fast' | 'AI Resolved' | 'SLA Breached!'>(
    'Routed Fast'
  );
  const [outcomeText, setOutcomeText] = useState(
    'Toggle Dynamic SLA Priority and Warm AI Escalation above, then run a support ticket scenario to see how routing rules protect response timers and customer satisfaction.'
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

    const icoGeo = new THREE.IcosahedronGeometry(0.95, 0);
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

  const runScenario = (id: ScenarioId) => {
    setScenario(id);
    pulseRef.current = 1;

    if (id === 'vip_outage') {
      if (dynamicPriorityOn) {
        setRouteState('Routed Fast');
        setSlaHealth('94% Met');
        setOutcomeText(
          'Priority Engine spotted the $72k VIP tier + 12-minute SLA timer, skipped 41 routine tickets, and matched the ticket straight to an available Senior Payments Engineer in 4 seconds.'
        );
      } else {
        setRouteState('SLA Breached!');
        setSlaHealth('76% (At Risk)');
        setOutcomeText(
          'SLA BREACH: First-come, first-served queue trapped the VIP outage at position #42. The 15-minute promise expired, dropping satisfaction by 12+ points.'
        );
      }
      return;
    }

    if (id === 'password_reset') {
      setRouteState('AI Resolved');
      setSlaHealth('95% Met');
      setOutcomeText(
        'AI Confidence scored 97%. The Service CRM fetched the live Stripe invoice link and resolved the ticket in 8 seconds ($1.40 cost) without waking a senior engineer.'
      );
      return;
    }

    // angry_renewal
    if (warmEscalationOn) {
      setRouteState('Routed Fast');
      setSlaHealth('93% Met');
      setOutcomeText(
        'Confidence Gate (41% < 80%) + frustration trigger handed the chat to a renewal specialist with the full transcript and account health attached—zero repeated explanations.'
      );
    } else {
      setRouteState('SLA Breached!');
      setSlaHealth('78% (Churn Risk)');
      setOutcomeText(
        'FALSE DEFLECTION: Aggressive bot blocked the buyer from reaching a human. The user closed the tab angry—and flagged the account for cancellation two weeks later.'
      );
    }
  };

  const resetSandbox = () => {
    setDynamicPriorityOn(true);
    setWarmEscalationOn(true);
    setScenario('vip_outage');
    setRouteState('Routed Fast');
    setSlaHealth('94% Met');
    setOutcomeText(
      'Toggle Dynamic SLA Priority and Warm AI Escalation above, then run a support ticket scenario to see how routing rules protect response timers and customer satisfaction.'
    );
  };

  const currentSignals = SCENARIOS[scenario].signals;

  return (
    <section className={styles.sandboxShell} aria-label="Interactive Service CRM SLA Simulator">
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.title}>Try It Yourself: Ticket Priority &amp; SLA Queue Simulator</h2>
          <p className={styles.subtitle}>
            Toggle dynamic SLA priority and warm human handoffs below, then test how urgent outages,
            routine questions, and frustrated renewal accounts move through a Service CRM.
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
          className={`${styles.toggleCard} ${dynamicPriorityOn ? styles.toggleCardActive : ''}`}
          onClick={() => setDynamicPriorityOn((v) => !v)}
        >
          <div className={styles.toggleTop}>
            <span className={styles.toggleTitle}>1. Dynamic SLA + Skill Routing</span>
            <span className={`${styles.pill} ${dynamicPriorityOn ? styles.pillOn : styles.pillOff}`}>
              {dynamicPriorityOn ? 'SMART QUEUE' : 'FIRST-COME FIFO'}
            </span>
          </div>
          <span className={styles.toggleDesc}>
            {dynamicPriorityOn
              ? 'Sorts tickets by customer tier, SLA countdown urgency, and agent skill—never letting VIP emergencies wait.'
              : 'Processes every ticket strictly in arrival order, trapping urgent outages behind routine questions.'}
          </span>
        </button>

        <button
          type="button"
          className={`${styles.toggleCard} ${warmEscalationOn ? styles.toggleCardActive : ''}`}
          onClick={() => setWarmEscalationOn((v) => !v)}
        >
          <div className={styles.toggleTop}>
            <span className={styles.toggleTitle}>2. Warm AI-to-Human Handoff</span>
            <span className={`${styles.pill} ${warmEscalationOn ? styles.pillOn : styles.pillOff}`}>
              {warmEscalationOn ? 'WARM HANDOFF' : 'BOT BOUNCER'}
            </span>
          </div>
          <span className={styles.toggleDesc}>
            {warmEscalationOn
              ? 'Escalates low-confidence (<80%) or frustrated chats to a human with full transcript context.'
              : 'Forces users through endless bot menus to inflate "deflection" numbers, causing silent churn.'}
          </span>
        </button>
      </div>

      <div className={styles.stageGrid}>
        <div className={styles.plane}>
          <div className={styles.planeTitle}>
            <span>Step 2: Pick a Support Ticket</span>
            <Ticket size={14} />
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

        <div className={styles.plane}>
          <div className={styles.planeTitle}>
            <span>Live Ticket Context</span>
            <Clock size={14} />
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

        <div className={styles.plane}>
          <div className={styles.planeTitle}>
            <span>Routing &amp; SLA Outcome</span>
            {routeState === 'SLA Breached!' ? (
              <ShieldAlert size={14} />
            ) : (
              <ShieldCheck size={14} />
            )}
          </div>

          <div className={styles.metricsRow}>
            <div className={styles.metricTile}>
              <div className={styles.metricLbl}>SLA Attainment</div>
              <div className={styles.metricVal}>{slaHealth}</div>
            </div>
            <div className={styles.metricTile}>
              <div className={styles.metricLbl}>Outcome</div>
              <div className={styles.metricVal} style={{ fontSize: '0.88rem' }}>
                {routeState}
              </div>
            </div>
          </div>

          <div className={styles.outputBox}>{outcomeText}</div>
        </div>
      </div>
    </section>
  );
};
