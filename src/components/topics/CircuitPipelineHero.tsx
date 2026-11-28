import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { TopicData } from '../../data/topics';
import { ArrowLeft, Play, RotateCcw, Activity, ChevronDown } from 'lucide-react';
import { HeroDistortionCanvas } from '../articles/HeroDistortionCanvas';
import styles from '../../styles/circuitPipelineHero.module.css';

interface CircuitPipelineHeroProps {
  topic: TopicData;
}

type SimStageState =
  | 'idle'
  | 's1_ingress'
  | 's1_to_s2'
  | 's2_dedupe'
  | 's2_to_s3'
  | 's3_dispatch'
  | 's3_fault_loop'
  | 's3_retry_burst'
  | 's3_to_s4'
  | 's4_settle'
  | 'completed';

interface StreamPacket {
  y: number;
  speed: number;
  r: number;
  a: number;
}

export const CircuitPipelineHero: React.FC<CircuitPipelineHeroProps> = ({ topic }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [stageState, setStageState] = useState<SimStageState>('idle');
  const [simulateBusyServer, setSimulateBusyServer] = useState<boolean>(true);
  const [backoffRemaining, setBackoffRemaining] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Click "Run Automation" to watch a task move safely from start to finish.'
  );
  const [elapsedLabel, setElapsedLabel] = useState<string>('Standby');

  const stateRef = useRef<SimStageState>('idle');
  const busyServerRef = useRef<boolean>(true);
  const animTimeRef = useRef<number>(0);

  useEffect(() => {
    stateRef.current = stageState;
  }, [stageState]);

  useEffect(() => {
    busyServerRef.current = simulateBusyServer;
  }, [simulateBusyServer]);

  const handleReset = () => {
    setStageState('idle');
    stateRef.current = 'idle';
    setBackoffRemaining(0);
    setElapsedLabel('Standby');
    setStatusMessage('Reset complete. Ready for the next run.');
  };

  const handleInitiate = () => {
    if (stageState !== 'idle' && stageState !== 'completed') return;
    setStageState('s1_ingress');
    stateRef.current = 's1_ingress';
    setElapsedLabel('0.1s');
    setStatusMessage('Step 1: New request arrived and passed the security check.');
  };

  // Plain-English State Machine Orchestrator
  useEffect(() => {
    if (stageState === 'idle' || stageState === 'completed') return;
    let timeoutId: ReturnType<typeof setTimeout>;

    if (stageState === 's1_ingress') {
      timeoutId = setTimeout(() => {
        setStageState('s1_to_s2');
        setStatusMessage('Passing the request forward to check for duplicates...');
      }, 700);
    } else if (stageState === 's1_to_s2') {
      timeoutId = setTimeout(() => {
        setStageState('s2_dedupe');
        setElapsedLabel('0.4s');
        setStatusMessage('Step 2: Checked unique ID — confirmed this task has not run before.');
      }, 650);
    } else if (stageState === 's2_dedupe') {
      timeoutId = setTimeout(() => {
        setStageState('s2_to_s3');
        setStatusMessage('Sending task to the destination app...');
      }, 700);
    } else if (stageState === 's2_to_s3') {
      timeoutId = setTimeout(() => {
        setStageState('s3_dispatch');
        setElapsedLabel('1.2s');
        if (busyServerRef.current) {
          setStatusMessage('Step 3: The destination app is temporarily busy. Preparing a safe retry.');
        } else {
          setStatusMessage('Step 3: Destination app received the task immediately.');
        }
      }, 650);
    } else if (stageState === 's3_dispatch') {
      if (busyServerRef.current) {
        timeoutId = setTimeout(() => {
          setStageState('s3_fault_loop');
          setElapsedLabel('Waiting 2.2s');
          setStatusMessage('Waiting briefly before retrying so we do not overwhelm the busy app.');
          setBackoffRemaining(2.2);

          const interval = setInterval(() => {
            setBackoffRemaining((prev) => {
              if (prev <= 0.2) {
                clearInterval(interval);
                return 0;
              }
              return Number((prev - 0.2).toFixed(1));
            });
          }, 200);

          setTimeout(() => {
            clearInterval(interval);
            setStageState('s3_retry_burst');
            setElapsedLabel('3.4s');
            setStatusMessage('Retry succeeded! The destination app is ready and accepted the task.');
          }, 2200);
        }, 750);
      } else {
        timeoutId = setTimeout(() => {
          setStageState('s3_to_s4');
          setStatusMessage('Moving to final save step...');
        }, 750);
      }
    } else if (stageState === 's3_retry_burst') {
      timeoutId = setTimeout(() => {
        setStageState('s3_to_s4');
        setStatusMessage('Moving to final save step...');
      }, 600);
    } else if (stageState === 's3_to_s4') {
      timeoutId = setTimeout(() => {
        setStageState('s4_settle');
        setElapsedLabel('3.8s');
        setStatusMessage('Step 4: Saved the completed result and closed the task cleanly.');
      }, 650);
    } else if (stageState === 's4_settle') {
      timeoutId = setTimeout(() => {
        setStageState('completed');
        setElapsedLabel(busyServerRef.current ? 'Done in 6.2s' : 'Done in 2.4s');
        setStatusMessage('Finished! Nothing was lost and nothing ran twice.');
      }, 850);
    }

    return () => clearTimeout(timeoutId);
  }, [stageState]);

  // Vertical Signal Spine Canvas Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let streamPackets: StreamPacket[] = [];

    const render = () => {
      animTimeRef.current += 0.016;
      const t = animTimeRef.current;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;

      if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
        canvas.width = W * dpr;
        canvas.height = H * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, W, H);

      const spineX = Math.max(36, W * 0.11);
      const y1 = H * 0.14;
      const y2 = H * 0.38;
      const y3 = H * 0.62;
      const y4 = H * 0.86;
      const nodeR = 16;

      const curState = stateRef.current;

      const isStep1Done = curState !== 'idle' && curState !== 's1_ingress';
      const isStep2Done = ['s2_to_s3', 's3_dispatch', 's3_fault_loop', 's3_retry_burst', 's3_to_s4', 's4_settle', 'completed'].includes(curState);
      const isStep3Done = ['s3_to_s4', 's4_settle', 'completed'].includes(curState);
      const isStep4Done = curState === 'completed';

      // Subtle background vertical rail
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(spineX, y1);
      ctx.lineTo(spineX, y4);
      ctx.stroke();

      // Active glowing segments
      const drawActiveSegment = (startY: number, endY: number) => {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.lineWidth = 2.2;
        ctx.shadowColor = '#FFFFFF';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(spineX, startY);
        ctx.lineTo(spineX, endY);
        ctx.stroke();
        ctx.restore();
      };

      if (isStep1Done) drawActiveSegment(y1, y2);
      if (isStep2Done) drawActiveSegment(y2, y3);
      if (isStep3Done) drawActiveSegment(y3, y4);

      // Ambient downward signal packets
      if (Math.random() < 0.08 && streamPackets.length < 6) {
        streamPackets.push({
          y: y1,
          speed: 1.1 + Math.random() * 1.1,
          r: 1.5 + Math.random() * 1.2,
          a: 0.4 + Math.random() * 0.4
        });
      }
      streamPackets.forEach((p) => {
        p.y += p.speed;
        ctx.beginPath();
        ctx.arc(spineX, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.a.toFixed(2)})`;
        ctx.fill();
      });
      streamPackets = streamPackets.filter((p) => p.y < y4);

      // Safe Retry Loop branching right from Step 3
      const loopCurveX = Math.min(W - 24, spineX + 64);
      const isLoopActive = curState === 's3_fault_loop';

      ctx.beginPath();
      ctx.moveTo(spineX + nodeR, y3 - 6);
      ctx.bezierCurveTo(loopCurveX, y3 - 26, loopCurveX, y3 + 26, spineX + nodeR, y3 + 6);
      if (isLoopActive) {
        ctx.save();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.2;
        ctx.shadowColor = '#FFFFFF';
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Draw each of the 4 steps
      const steps = [
        {
          id: 1,
          y: y1,
          title: '1. Request Arrives',
          sub: curState === 's1_ingress' ? 'Checking security...' : isStep1Done ? 'Verified' : 'Receives incoming trigger',
          active: curState === 's1_ingress',
          done: isStep1Done,
          retrying: false
        },
        {
          id: 2,
          y: y2,
          title: '2. Duplicate Check',
          sub: curState === 's2_dedupe' ? 'Checking ID...' : isStep2Done ? 'Unique task confirmed' : 'Prevents running twice',
          active: curState === 's2_dedupe',
          done: isStep2Done,
          retrying: false
        },
        {
          id: 3,
          y: y3,
          title: '3. Send & Retry Safely',
          sub:
            curState === 's3_fault_loop'
              ? `App busy — waiting ${backoffRemaining}s to retry`
              : curState === 's3_retry_burst'
              ? 'Retry succeeded!'
              : curState === 's3_dispatch'
              ? 'Connecting to app...'
              : isStep3Done
              ? 'Delivered cleanly'
              : 'Waits and retries if app is busy',
          active: curState === 's3_dispatch' || curState === 's3_retry_burst',
          done: isStep3Done,
          retrying: curState === 's3_fault_loop'
        },
        {
          id: 4,
          y: y4,
          title: '4. Save & Finish',
          sub: curState === 's4_settle' ? 'Saving result...' : isStep4Done ? 'Completed safely' : 'Stores final outcome',
          active: curState === 's4_settle',
          done: isStep4Done,
          retrying: false
        }
      ];

      steps.forEach((step) => {
        const pulse = step.active || step.retrying ? 1 + Math.sin(t * 6) * 0.14 : 1;

        if (step.active || step.retrying) {
          ctx.beginPath();
          ctx.arc(spineX, step.y, (nodeR + 6) * pulse, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(spineX, step.y, nodeR, 0, Math.PI * 2);
        ctx.fillStyle = step.done || step.active || step.retrying ? '#FFFFFF' : '#0B0D0E';
        ctx.fill();
        ctx.strokeStyle = step.done || step.active || step.retrying ? '#FFFFFF' : 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.font = '700 11px "Space Grotesk", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = step.done || step.active || step.retrying ? '#080808' : 'rgba(255, 255, 255, 0.75)';
        ctx.fillText(`0${step.id}`, spineX, step.y);

        const textX = spineX + 34 + (step.id === 3 ? 46 : 0);
        ctx.textAlign = 'left';
        ctx.font = '600 13.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = step.done || step.active || step.retrying ? '#FFFFFF' : 'rgba(255, 255, 255, 0.85)';
        ctx.fillText(step.title, textX, step.y - 8);

        ctx.font = '400 12px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = step.active || step.retrying ? '#FFFFFF' : 'rgba(255, 255, 255, 0.5)';
        ctx.fillText(step.sub, textX, step.y + 10);
      });

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [backoffRemaining]);

  const isExecuting = stageState !== 'idle' && stageState !== 'completed';

  return (
    <section className={styles.heroContainer} aria-label={`${topic.name} Hub`}>
      {/* Living Background Distortion Canvas */}
      <HeroDistortionCanvas />

      {/* Atmospheric Reading Sanctuary Pocket */}
      <div className={styles.vignetteOverlay} aria-hidden="true" />

      {/* 4-Corner Observatory Reticles */}
      <div className={styles.reticleTl} aria-hidden="true" />
      <div className={styles.reticleTr} aria-hidden="true" />
      <div className={styles.reticleBl} aria-hidden="true" />
      <div className={styles.reticleBr} aria-hidden="true" />

      <div className={styles.contentWrapper}>
        {/* Minimal Clean Breadcrumb with generous spacing from navbar */}
        <div className={styles.breadcrumbRow}>
          <Link to="/topics" className={styles.breadcrumbLink} title="Return to All Topics">
            <ArrowLeft size={14} />
            <span>All Topics</span>
          </Link>
        </div>

        {/* Spacious Asymmetric Split-Rail Layout */}
        <div className={styles.splitGrid}>
          {/* Left Rail: Clean Editorial + Unboxed Controls */}
          <div className={styles.leftRail}>
            <div>
              <h1 className={styles.headline}>{topic.name}</h1>

              <p className={styles.hookText}>
                How automation runs tasks on autopilot — catching errors, avoiding duplicates, and recovering when apps go down.
              </p>

              <p className={styles.scopeParagraph}>
                Behind every reliable automation is a simple set of safety checks. Try the live workflow on the right to see how a request finishes safely without getting lost or running twice.
              </p>
            </div>

            <div className={styles.controlGroup}>
              <div className={styles.controlsRow}>
                <button
                  type="button"
                  className={styles.executeButton}
                  onClick={handleInitiate}
                  disabled={isExecuting}
                >
                  {isExecuting ? (
                    <>
                      <Activity size={14} className="animate-spin" />
                      <span>Running...</span>
                    </>
                  ) : (
                    <>
                      <Play size={13} fill="#080808" />
                      <span>Run Automation</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className={`${styles.faultToggleBtn} ${simulateBusyServer ? styles.faultToggleActive : ''}`}
                  onClick={() => !isExecuting && setSimulateBusyServer(!simulateBusyServer)}
                  disabled={isExecuting}
                  title="Test what happens when a connected app is temporarily busy"
                >
                  <span className={styles.toggleDot} />
                  <span>Simulate Busy App: <strong>{simulateBusyServer ? 'ON' : 'OFF'}</strong></span>
                </button>

                <button
                  type="button"
                  className={styles.resetButton}
                  onClick={handleReset}
                  title="Reset simulation"
                  aria-label="Reset simulation"
                >
                  <RotateCcw size={14} />
                </button>
              </div>

              <div className={styles.liveStatusLine}>
                <span className={`${styles.liveDot} ${isExecuting ? styles.liveDotActive : ''}`} />
                <span className={styles.liveStatusText}>{statusMessage}</span>
              </div>
            </div>
          </div>

          {/* Right Rail: Single Airy Translucent Workflow Card */}
          <div className={styles.rightRail}>
            <div className={styles.railHeader}>
              <h2 className={styles.railTitle}>Live Automation Flow</h2>
              <span className={styles.railTimeBadge}>{elapsedLabel}</span>
            </div>

            <div className={styles.spineViewport}>
              <canvas ref={canvasRef} className={styles.pipelineCanvas} />
            </div>
          </div>
        </div>

        {/* Scroll Cue */}
        <div className={styles.scrollCueWrapper}>
          <button
            type="button"
            className={styles.scrollCueBtn}
            onClick={() => {
              const el = document.getElementById('topic-articles');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <span>Explore Articles</span>
            <ChevronDown size={13} className={styles.scrollChevron} />
          </button>
        </div>
      </div>
    </section>
  );
};
