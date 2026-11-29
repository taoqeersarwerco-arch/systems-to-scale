import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Box, Layers, Radio, RotateCcw, Sparkles, UserCheck } from 'lucide-react';
import styles from '../../styles/crm3DLiveDemo.module.css';

interface TimelineEntry {
  id: string;
  label: string;
  source: string;
  impact: string;
}

export const Crm3DLiveDemo: React.FC = () => {
  const [view3D, setView3D] = useState<'isometric' | 'flat'>('isometric');
  const [workspaceTab, setWorkspaceTab] = useState<'profile' | 'deals' | 'support'>('profile');
  const [dealStage, setDealStage] = useState<'Discovery' | 'Proposal' | 'Negotiation' | 'Closed-Won'>('Proposal');

  // 3 Live CRM Workarounds
  const [stitchingOn, setStitchingOn] = useState(true);
  const [stageGateOn, setStageGateOn] = useState(true);
  const [syncGuardOn, setSyncGuardOn] = useState(true);

  // Demo CRM Live State
  const [profileCount, setProfileCount] = useState(1);
  const [healthScore, setHealthScore] = useState(92);
  const [dealValue, setDealValue] = useState('$64,000/yr');
  const [queueRank, setQueueRank] = useState('#2 Standard');
  const [engineLog, setEngineLog] = useState(
    'Ready: Fire any customer signal on the left to watch the 3D CRM engine process it.'
  );
  const [timeline, setTimeline] = useState<TimelineEntry[]>([
    { id: 'init-1', label: 'Account Created: Acme Global', source: 'CRM Core', impact: 'Synced' }
  ]);

  // Three.js WebGL Core refs
  const mountRef = useRef<HTMLDivElement>(null);
  const pulseBoostRef = useRef<number>(0);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 250;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.6, 4.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Outer Wireframe Icosahedron (Identity & Routing Shell)
    const outerGeo = new THREE.IcosahedronGeometry(1.18, 1);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.28
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    scene.add(outerMesh);

    // Inner Solid/Wire Core (Golden Record Nucleus)
    const innerGeo = new THREE.OctahedronGeometry(0.58, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.72
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerMesh);

    // Orbiting Data Ring
    const ringGeo = new THREE.TorusGeometry(1.62, 0.014, 8, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.35
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2.6;
    scene.add(ringMesh);

    // Orbiting Signal Particles
    const particleCount = 48;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const radius = 1.4 + (i % 3) * 0.22;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle * 2) * 0.35;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const ptsMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.055,
      transparent: true,
      opacity: 0.85
    });
    const pts = new THREE.Points(ptsGeo, ptsMat);
    scene.add(pts);

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);

      const boost = pulseBoostRef.current;
      pulseBoostRef.current = Math.max(0, boost * 0.94);

      const speed = 0.005 + boost * 0.04;
      outerMesh.rotation.y += speed;
      outerMesh.rotation.x += speed * 0.4;
      innerMesh.rotation.y -= speed * 1.6;
      innerMesh.rotation.z += speed * 0.8;
      ringMesh.rotation.z += speed * 0.9;
      pts.rotation.y += speed * 1.2;

      const scale = 1 + boost * 0.14;
      innerMesh.scale.set(scale, scale, scale);

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 250;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      outerGeo.dispose();
      outerMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      ptsGeo.dispose();
      ptsMat.dispose();
      renderer.dispose();
    };
  }, []);

  const triggerPulse = () => {
    pulseBoostRef.current = 1;
  };

  const fireSignal = (kind: 'web' | 'ticket' | 'payment' | 'note') => {
    triggerPulse();
    const id = `${kind}-${Date.now()}`;

    if (kind === 'web') {
      if (stitchingOn) {
        setEngineLog('Matched browser cookie to alex@acmeglobal.com -> Merged into Golden Profile.');
        setTimeline((prev) => [
          { id, label: 'Visited Pricing Page (3x)', source: 'Web Cookie', impact: 'Stitched' },
          ...prev.slice(0, 3)
        ]);
      } else {
        setProfileCount((c) => c + 1);
        setEngineLog('Stitching OFF: Created a duplicate anonymous lead instead of linking to Alex.');
        setTimeline((prev) => [
          { id, label: 'Duplicate Lead #_ga8912 Created', source: 'Unlinked', impact: 'Duplicate' },
          ...prev.slice(0, 3)
        ]);
      }
      return;
    }

    if (kind === 'ticket') {
      setHealthScore((h) => Math.max(41, h - 28));
      setQueueRank('#1 Urgent (SLA)');
      setEngineLog('Urgent billing issue detected -> Escalated to #1 in Support Priority Queue.');
      setTimeline((prev) => [
        { id, label: 'Urgent Ticket: "Invoice Failed"', source: 'Support Desk', impact: 'P1 Priority' },
        ...prev.slice(0, 3)
      ]);
      return;
    }

    if (kind === 'payment') {
      if (syncGuardOn) {
        setHealthScore(96);
        setDealValue('$84,000/yr');
        setQueueRank('#2 Standard');
        setEngineLog('Stripe renewal verified (Billing owns financial fields) -> Zero sync loop.');
        setTimeline((prev) => [
          { id, label: 'Stripe Expansion Paid (+$20k)', source: 'Billing Sync', impact: 'Verified' },
          ...prev.slice(0, 3)
        ]);
      } else {
        setEngineLog('Sync Guard OFF: Billing & CRM overwrote each other (Ping-Pong Conflict).');
        setTimeline((prev) => [
          { id, label: 'Sync Conflict: Address Overwritten', source: 'Loop Error', impact: '409 Clash' },
          ...prev.slice(0, 3)
        ]);
      }
      return;
    }

    if (kind === 'note') {
      if (stageGateOn) {
        setEngineLog('Stage-Gate Guard ON: Rep logged CTO meeting in 2 fields without junk data.');
        setTimeline((prev) => [
          { id, label: 'Rep Note: Met CTO on Renewal', source: 'Sales Rep', impact: 'Clean Save' },
          ...prev.slice(0, 3)
        ]);
      } else {
        setEngineLog('Stage-Gate OFF: Form demanded 30 fields -> Rep typed "asdf" to save.');
        setTimeline((prev) => [
          { id, label: 'Dirty Save: Phone="555-0000"', source: 'Form Friction', impact: 'Junk Data' },
          ...prev.slice(0, 3)
        ]);
      }
    }
  };

  const resetDemo = () => {
    triggerPulse();
    setProfileCount(1);
    setHealthScore(92);
    setDealValue('$64,000/yr');
    setQueueRank('#2 Standard');
    setTimeline([
      { id: 'init-1', label: 'Account Created: Acme Global', source: 'CRM Core', impact: 'Synced' }
    ]);
    setEngineLog('Demo reset. Try toggling a workaround OFF, then fire signals to see what breaks.');
  };

  return (
    <section className={styles.demoShell} aria-label="Interactive 3D CRM Mechanism">
      {/* Header + 3D View Switcher */}
      <div className={styles.topHeader}>
        <div className={styles.headerLeft}>
          <h2 className={styles.demoTitle}>
            Test a Working CRM Under the Hood
          </h2>
          <p className={styles.demoSubtitle}>
            Fire real customer events on the left, watch the 3D engine stitch and route them in the center, and toggle the 3 real-world workarounds below to see how good CRMs stay clean.
          </p>
        </div>

        <div className={styles.viewControls}>
          <button
            type="button"
            className={`${styles.viewBtn} ${view3D === 'isometric' ? styles.viewBtnActive : ''}`}
            onClick={() => setView3D('isometric')}
          >
            <Box size={13} />
            <span>3D Perspective</span>
          </button>
          <button
            type="button"
            className={`${styles.viewBtn} ${view3D === 'flat' ? styles.viewBtnActive : ''}`}
            onClick={() => setView3D('flat')}
          >
            <Layers size={13} />
            <span>Flat View</span>
          </button>
        </div>
      </div>

      {/* 3 Live Workaround Switches */}
      <div className={styles.workaroundsBar}>
        <button
          type="button"
          className={`${styles.workaroundCard} ${stitchingOn ? styles.workaroundCardActive : ''}`}
          onClick={() => {
            setStitchingOn((v) => !v);
            triggerPulse();
          }}
        >
          <div className={styles.workaroundTop}>
            <span className={styles.workaroundName}>1. Smart Profile Stitching</span>
            <span className={`${styles.workaroundPill} ${stitchingOn ? styles.pillOn : styles.pillOff}`}>
              {stitchingOn ? 'ON' : 'OFF'}
            </span>
          </div>
          <span className={styles.workaroundDesc}>
            Links cookies, emails, and Stripe IDs into 1 Golden Profile instead of creating duplicates.
          </span>
        </button>

        <button
          type="button"
          className={`${styles.workaroundCard} ${stageGateOn ? styles.workaroundCardActive : ''}`}
          onClick={() => {
            setStageGateOn((v) => !v);
            triggerPulse();
          }}
        >
          <div className={styles.workaroundTop}>
            <span className={styles.workaroundName}>2. Stage-Gate Field Guard</span>
            <span className={`${styles.workaroundPill} ${stageGateOn ? styles.pillOn : styles.pillOff}`}>
              {stageGateOn ? 'ON' : 'OFF'}
            </span>
          </div>
          <span className={styles.workaroundDesc}>
            Avoids 30-field forms that force reps to type junk like &ldquo;asdf&rdquo; just to hit Save.
          </span>
        </button>

        <button
          type="button"
          className={`${styles.workaroundCard} ${syncGuardOn ? styles.workaroundCardActive : ''}`}
          onClick={() => {
            setSyncGuardOn((v) => !v);
            triggerPulse();
          }}
        >
          <div className={styles.workaroundTop}>
            <span className={styles.workaroundName}>3. Sync-Loop Protection</span>
            <span className={`${styles.workaroundPill} ${syncGuardOn ? styles.pillOn : styles.pillOff}`}>
              {syncGuardOn ? 'ON' : 'OFF'}
            </span>
          </div>
          <span className={styles.workaroundDesc}>
            Gives Billing &amp; Sales separate field ownership so updates never ping-pong endlessly.
          </span>
        </button>
      </div>

      {/* 3D Spatial Stage */}
      <div className={styles.stageViewport}>
        <div className={`${styles.stage3D} ${view3D === 'isometric' ? styles.isometricActive : ''}`}>
          {/* LEFT 3D PLANE: Customer Signals */}
          <div className={styles.planeLeft}>
            <div className={styles.planeHeader}>
              <span className={styles.planeTag}>
                <Radio size={13} />
                <span>1. Fire Live Signals</span>
              </span>
              <span className={styles.planeBadge}>INPUT</span>
            </div>

            <div className={styles.signalList}>
              <button type="button" className={styles.signalBtn} onClick={() => fireSignal('web')}>
                <div>
                  <div className={styles.signalBtnTitle}>Website Pricing Visit</div>
                  <div className={styles.signalBtnSub}>Anonymous browser cookie</div>
                </div>
                <span className={styles.signalPlus}>+ Fire</span>
              </button>

              <button type="button" className={styles.signalBtn} onClick={() => fireSignal('ticket')}>
                <div>
                  <div className={styles.signalBtnTitle}>Urgent Support Email</div>
                  <div className={styles.signalBtnSub}>&ldquo;Invoice payment failed&rdquo;</div>
                </div>
                <span className={styles.signalPlus}>+ Fire</span>
              </button>

              <button type="button" className={styles.signalBtn} onClick={() => fireSignal('payment')}>
                <div>
                  <div className={styles.signalBtnTitle}>Stripe Expansion Paid</div>
                  <div className={styles.signalBtnSub}>+$20,000 annual upgrade</div>
                </div>
                <span className={styles.signalPlus}>+ Fire</span>
              </button>

              <button type="button" className={styles.signalBtn} onClick={() => fireSignal('note')}>
                <div>
                  <div className={styles.signalBtnTitle}>Sales Rep Deal Note</div>
                  <div className={styles.signalBtnSub}>Log CTO renewal call</div>
                </div>
                <span className={styles.signalPlus}>+ Fire</span>
              </button>
            </div>

            <div className={styles.resetRow}>
              <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)' }}>
                Click signals to test live
              </span>
              <button type="button" className={styles.resetBtn} onClick={resetDemo}>
                <RotateCcw size={11} />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* CENTER 3D PLANE: Three.js WebGL Engine */}
          <div className={styles.planeCenter}>
            <div className={styles.planeHeader}>
              <span className={styles.planeTag}>
                <Sparkles size={13} />
                <span>2. 3D CRM Engine Core</span>
              </span>
              <span className={styles.planeBadge}>WEBGL 3D</span>
            </div>

            <div className={styles.threeWrapper}>
              <div className={styles.threeOverlayTop}>
                <span className={styles.threeOverlayLabel}>IDENTITY &amp; ROUTING CORE</span>
                <span className={styles.threeOverlayLabel}>LIVE</span>
              </div>
              <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
            </div>

            <div className={styles.engineStats}>
              <div className={styles.statTile}>
                <span className={styles.statLabel}>Profiles Created</span>
                <span className={styles.statValue}>
                  {profileCount === 1 ? '1 Golden Profile' : `${profileCount} Duplicates`}
                </span>
              </div>
              <div className={styles.statTile}>
                <span className={styles.statLabel}>Support Queue</span>
                <span className={styles.statValue}>{queueRank}</span>
              </div>
            </div>

            <div className={styles.engineLog}>{engineLog}</div>
          </div>

          {/* RIGHT 3D PLANE: Real Working Demo CRM Workspace */}
          <div className={styles.planeRight}>
            <div className={styles.planeHeader}>
              <span className={styles.planeTag}>
                <UserCheck size={13} />
                <span>3. Live CRM Workspace</span>
              </span>
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                {(['profile', 'deals', 'support'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setWorkspaceTab(tab)}
                    style={{
                      background: workspaceTab === tab ? '#ffffff' : 'rgba(255,255,255,0.07)',
                      color: workspaceTab === tab ? '#080808' : 'rgba(255,255,255,0.68)',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '0.22rem 0.5rem',
                      fontSize: '0.66rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      textTransform: 'capitalize'
                    }}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {workspaceTab === 'profile' && (
              <>
                <div className={styles.profileCard}>
                  <div className={styles.profileTop}>
                    <div>
                      <div className={styles.profileName}>Alex Rivera</div>
                      <div className={styles.profileCompany}>Acme Global · alex@acmeglobal.com</div>
                    </div>
                    <span className={`${styles.healthBadge} ${healthScore < 70 ? styles.healthBadgeRisk : ''}`}>
                      Health: {healthScore}%
                    </span>
                  </div>

                  <div className={styles.profileMetrics}>
                    <div className={styles.miniMetric}>
                      <span className={styles.miniLabel}>Contract</span>
                      <span className={styles.miniVal}>{dealValue}</span>
                    </div>
                    <div className={styles.miniMetric}>
                      <span className={styles.miniLabel}>Records</span>
                      <span className={styles.miniVal}>{profileCount}</span>
                    </div>
                    <div className={styles.miniMetric}>
                      <span className={styles.miniLabel}>Sync</span>
                      <span className={styles.miniVal}>{syncGuardOn ? 'Protected' : 'At Risk'}</span>
                    </div>
                  </div>
                </div>

                <div className={styles.timelineBox}>
                  <div className={styles.timelineTitle}>Live Customer Timeline</div>
                  {timeline.map((item) => (
                    <div key={item.id} className={styles.timelineItem}>
                      <span>{item.label}</span>
                      <span className={styles.timelineTag}>{item.impact}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {workspaceTab === 'deals' && (
              <div className={styles.timelineBox}>
                <div className={styles.profileCard}>
                  <div className={styles.profileTop}>
                    <div>
                      <div className={styles.profileName}>Acme Global Expansion</div>
                      <div className={styles.profileCompany}>{dealValue} · Stage: {dealStage}</div>
                    </div>
                    <button
                      type="button"
                      className={styles.resetBtn}
                      onClick={() => {
                        const stages: Array<'Discovery' | 'Proposal' | 'Negotiation' | 'Closed-Won'> = [
                          'Discovery',
                          'Proposal',
                          'Negotiation',
                          'Closed-Won'
                        ];
                        const next = stages[(stages.indexOf(dealStage) + 1) % stages.length];
                        setDealStage(next);
                        triggerPulse();
                        setEngineLog(`Deal moved to "${next}". ${stageGateOn ? 'Saved cleanly with stage-gate check.' : 'Blocked by 30-field form!'}`);
                      }}
                    >
                      Advance &rarr;
                    </button>
                  </div>
                </div>
                <div className={styles.timelineItem}>
                  <span>Starlight Tech — Team Rollout</span>
                  <span className={styles.timelineTag}>$28,000 · Proposal</span>
                </div>
                <div className={styles.timelineItem}>
                  <span>Vertex Dynamics — Pilot</span>
                  <span className={styles.timelineTag}>$15,000 · Discovery</span>
                </div>
              </div>
            )}

            {workspaceTab === 'support' && (
              <div className={styles.timelineBox}>
                <div className={styles.timelineItem} style={{ borderColor: queueRank.includes('#1') ? 'rgba(255,255,255,0.45)' : undefined }}>
                  <span>Acme Global: Invoice &amp; Billing</span>
                  <span className={styles.timelineTag}>{queueRank}</span>
                </div>
                <div className={styles.timelineItem}>
                  <span>Starlight Tech: Add 15 seats</span>
                  <span className={styles.timelineTag}>#2 Normal</span>
                </div>
                <div className={styles.timelineItem}>
                  <span>Vertex: Receipt download</span>
                  <span className={styles.timelineTag}>AI Answered</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
