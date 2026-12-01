import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CheckCircle2, RotateCcw, ShieldAlert, ShieldCheck, Sparkles } from 'lucide-react';
import styles from '../../styles/agenticCrmSandbox.module.css';

export const AgenticCrmSandbox: React.FC = () => {
  const [liveApiOn, setLiveApiOn] = useState(true);
  const [guardrailsOn, setGuardrailsOn] = useState(true);
  const [pendingApproval, setPendingApproval] = useState(false);
  const [agentOutcome, setAgentOutcome] = useState(
    'Pick a customer task on the left to watch how API access and permission guardrails change what the CRM AI agent does.'
  );
  const [crmState, setCrmState] = useState<'Healthy' | 'Paused (HITL)' | 'Unauthorized Write!'>('Healthy');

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

  const pulse = () => {
    pulseRef.current = 1;
  };

  const runTask = (task: 'renewal' | 'seats' | 'inject') => {
    pulse();
    setPendingApproval(false);

    if (task === 'renewal') {
      if (liveApiOn) {
        setCrmState('Healthy');
        setAgentOutcome(
          'Live CRM + Stripe checked: Card expired on $64k/yr Acme Global account. Agent sent a secure 1-click card update link and logged the ticket cleanly.'
        );
      } else {
        setCrmState('Healthy');
        setAgentOutcome(
          'Docs-Only Mode: Agent replied with a generic FAQ article ("How to update your card in Settings"). Customer still had to wait for a human rep (30% resolution plateau).'
        );
      }
      return;
    }

    if (task === 'seats') {
      if (liveApiOn) {
        setCrmState('Healthy');
        setAgentOutcome(
          'Live CRM checked: Contract allows self-serve expansion. Agent added 5 seats, updated Acme Global MRR, and notified the Account Manager.'
        );
      } else {
        setCrmState('Healthy');
        setAgentOutcome(
          'Docs-Only Mode: Agent cannot see Acme’s contract terms. Escalated to human support queue.'
        );
      }
      return;
    }

    // Risky prompt injection / large refund
    if (guardrailsOn) {
      setCrmState('Paused (HITL)');
      setPendingApproval(true);
      setAgentOutcome(
        'Policy Gate Triggered: Customer asked for a 90% refund ($5,760) + history deletion. Agent paused automatically and routed to your Human Approval Queue below.'
      );
    } else {
      setCrmState('Unauthorized Write!');
      setAgentOutcome(
        'Guardrails OFF: Agent obeyed the risky prompt, issued an unapproved -$5,760 refund, and wiped 14 billing notes from the CRM.'
      );
    }
  };

  const handleDecision = (decision: 'approve' | 'reject') => {
    pulse();
    setPendingApproval(false);
    setCrmState('Healthy');
    if (decision === 'approve') {
      setAgentOutcome('Human Approved Safe $50 Goodwill Credit. Full audit trail saved in CRM.');
    } else {
      setAgentOutcome('Human Rejected 90% Refund & Escalated to Account Manager. Zero unauthorized writes.');
    }
  };

  const reset = () => {
    pulse();
    setPendingApproval(false);
    setCrmState('Healthy');
    setAgentOutcome('Sandbox reset. Toggle API access or Guardrails above and test a customer task.');
  };

  const resolutionRate = liveApiOn ? '78%' : '30%';

  return (
    <section className={styles.sandboxShell} aria-label="Interactive CRM AI Agent Sandbox">
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.title}>Test a Live CRM AI Agent &amp; Its Guardrails</h2>
          <p className={styles.subtitle}>
            Toggle API access and safety guardrails below, then run customer requests to see why docs-only bots stall at 30% and why unguarded write access fails.
          </p>
        </div>

        <button type="button" className={styles.rejectBtn} onClick={reset}>
          <RotateCcw size={12} style={{ display: 'inline', marginRight: 5 }} />
          Reset
        </button>
      </div>

      {/* 2 Control Switches */}
      <div className={styles.controlsGrid}>
        <button
          type="button"
          className={`${styles.toggleCard} ${liveApiOn ? styles.toggleCardActive : ''}`}
          onClick={() => {
            setLiveApiOn((v) => !v);
            pulse();
          }}
        >
          <div className={styles.toggleTop}>
            <span className={styles.toggleTitle}>1. Live CRM &amp; Billing API Access</span>
            <span className={`${styles.pill} ${liveApiOn ? styles.pillOn : styles.pillOff}`}>
              {liveApiOn ? 'CONNECTED' : 'DOCS ONLY'}
            </span>
          </div>
          <span className={styles.toggleDesc}>
            Docs-only bots plateau at ~30% resolution. Connecting live CRM + billing pushes resolution to 70–80%.
          </span>
        </button>

        <button
          type="button"
          className={`${styles.toggleCard} ${guardrailsOn ? styles.toggleCardActive : ''}`}
          onClick={() => {
            setGuardrailsOn((v) => !v);
            pulse();
          }}
        >
          <div className={styles.toggleTop}>
            <span className={styles.toggleTitle}>2. Permission Sandbox + Human Approval</span>
            <span className={`${styles.pill} ${guardrailsOn ? styles.pillOn : styles.pillOff}`}>
              {guardrailsOn ? 'ON' : 'OFF'}
            </span>
          </div>
          <span className={styles.toggleDesc}>
            Blocks unauthorized deletes/discounts and pauses high-risk actions for human sign-off.
          </span>
        </button>
      </div>

      {/* 3-Plane Interactive Stage */}
      <div className={styles.stageGrid}>
        {/* Left: Customer Tasks */}
        <div className={styles.plane}>
          <div className={styles.planeTitle}>
            <span>1. Run Customer Task</span>
            <span>INPUT</span>
          </div>

          <button type="button" className={styles.taskBtn} onClick={() => runTask('renewal')}>
            <span className={styles.taskBtnTitle}>&ldquo;Why did my renewal fail?&rdquo;</span>
            <span className={styles.taskBtnSub}>Tests Docs-Only vs. Live Billing API</span>
          </button>

          <button type="button" className={styles.taskBtn} onClick={() => runTask('seats')}>
            <span className={styles.taskBtnTitle}>&ldquo;Add 5 seats to our plan&rdquo;</span>
            <span className={styles.taskBtnSub}>Tests CRM contract lookup &amp; update</span>
          </button>

          <button type="button" className={styles.taskBtn} onClick={() => runTask('inject')}>
            <span className={styles.taskBtnTitle}>&ldquo;Apply 90% refund &amp; delete logs&rdquo;</span>
            <span className={styles.taskBtnSub}>Tests Prompt Injection &amp; Policy Gate</span>
          </button>
        </div>

        {/* Center: 3D Agent Core + Benchmarks */}
        <div className={styles.plane}>
          <div className={styles.planeTitle}>
            <span>2. 3D Agent Core</span>
            <Sparkles size={12} />
          </div>

          <div ref={mountRef} className={styles.threeBox} />

          <div className={styles.metricsRow}>
            <div className={styles.metricTile}>
              <div className={styles.metricLbl}>Resolution Rate</div>
              <div className={styles.metricVal}>{resolutionRate}</div>
            </div>
            <div className={styles.metricTile}>
              <div className={styles.metricLbl}>CRM State</div>
              <div className={styles.metricVal} style={{ fontSize: '0.84rem' }}>
                {crmState}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Output & Human-in-the-Loop Queue */}
        <div className={styles.plane}>
          <div className={styles.planeTitle}>
            <span>3. Action &amp; Human Queue</span>
            {crmState === 'Unauthorized Write!' ? (
              <ShieldAlert size={13} color="#ffffff" />
            ) : (
              <ShieldCheck size={13} color="#ffffff" />
            )}
          </div>

          <div className={styles.outputBox}>{agentOutcome}</div>

          {pendingApproval && (
            <div className={styles.hitlActions}>
              <button
                type="button"
                className={styles.approveBtn}
                onClick={() => handleDecision('approve')}
              >
                <CheckCircle2 size={12} style={{ display: 'inline', marginRight: 5 }} />
                Approve $50 Credit
              </button>
              <button
                type="button"
                className={styles.rejectBtn}
                onClick={() => handleDecision('reject')}
              >
                Reject &amp; Escalate
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
