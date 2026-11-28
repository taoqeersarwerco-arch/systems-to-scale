import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { TopicData } from '../../data/topics';
import { ArrowLeft, Play, RotateCcw, Activity, ChevronDown } from 'lucide-react';
import { HeroDistortionCanvas } from '../articles/HeroDistortionCanvas';
import styles from '../../styles/circuitPipelineHero.module.css';

interface CircuitPipelineHeroProps {
  topic: TopicData;
}

interface LogEntry {
  ts: string;
  msg: string;
  highlight?: boolean;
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

const INITIAL_LOGS: LogEntry[] = [
  { ts: 'Ready', msg: 'Automation is standing by for a new request.' },
  { ts: 'Safety', msg: 'Duplicate protection and safe retry rules are active.' }
];

export const CircuitPipelineHero: React.FC<CircuitPipelineHeroProps> = ({ topic }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [stageState, setStageState] = useState<SimStageState>('idle');
  const [simulateBusyServer, setSimulateBusyServer] = useState<boolean>(true);
  const [backoffRemaining, setBackoffRemaining] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Click "Run Automation" to watch a task move safely from start to finish.'
  );
  const [elapsedLabel, setElapsedLabel] = useState<string>('0.0s');
  const [activityLogs, setActivityLogs] = useState<LogEntry[]>(INITIAL_LOGS);

  const stateRef = useRef<SimStageState>('idle');
  const busyServerRef = useRef<boolean>(true);
  const animTimeRef = useRef<number>(0);

  const appendLog = (ts: string, msg: string, highlight = false) => {
    setActivityLogs((prev) => [...prev.slice(-2), { ts, msg, highlight }]);
  };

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
    setElapsedLabel('0.0s');
    setStatusMessage('Reset complete. Ready for the next run.');
    setActivityLogs(INITIAL_LOGS);
  };

  const handleInitiate = () => {
    if (stageState !== 'idle' && stageState !== 'completed') return;
    setStageState('s1_ingress');
    stateRef.current = 's1_ingress';
    setElapsedLabel('0.1s');
    setStatusMessage('Step 1: New request arrived and passed the security check.');
    setActivityLogs([{ ts: 'Step 1', msg: 'Incoming request verified and accepted.', highlight: true }]);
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
        appendLog('Step 2', 'Confirmed unique task (no duplicate work).', true);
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
          appendLog('Step 3', 'Destination busy — pausing instead of crashing.', true);
        } else {
          setStatusMessage('Step 3: Destination app received the task immediately.');
          appendLog('Step 3', 'Destination app accepted the task.', true);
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
            appendLog('Retry', 'Automatic retry succeeded on first attempt.', true);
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
        appendLog('Step 4', 'Result saved safely — task complete.', true);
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

      const spineX = Math.max(46, W * 0.16);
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
      const loopCurveX = Math.min(W - 26, spineX + 68);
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

        // Step number inside circle
        ctx.font = '700 11px "Space Grotesk", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = step.done || step.active || step.retrying ? '#080808' : 'rgba(255, 255, 255, 0.75)';
        ctx.fillText(`0${step.id}`, spineX, step.y);

        // Text label to the right of the spine
        const textX = spineX + 34 + (step.id === 3 ? 48 : 0);
        ctx.textAlign = 'left';
        ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = step.done || step.active || step.retrying ? '#FFFFFF' : 'rgba(255, 255, 255, 0.8)';
        ctx.fillText(step.title, textX, step.y - 7);

        ctx.font = '400 11.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = step.active || step.retrying ? '#FFFFFF' : 'rgba(255, 255, 255, 0.48)';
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
        {/* Minimal Clean Breadcrumb (Zero keepsake codes) */}
        <div className={styles.breadcrumbRow}>
          <Link to="/topics" className={styles.breadcrumbLink} title="Return to All Topics">
            <ArrowLeft size={14} />
            <span>All Topics</span>
          </Link>
        </div>

        {/* Unorthodox Asymmetric Split-Rail Layout */}
        <div className={styles.splitGrid}>
          {/* Left Rail: Title, Novice-Friendly Explanation & Controls */}
          <div className={styles.leftRail}>
            <div>
              <div className={styles.badgeWrapper}>
                <div className="sts-badge sts-badge-steel">
                  <span>{topic.name}</span>
                </div>
              </div>

              <h1 className={styles.headline}>{topic.name}</h1>

              <p className={styles.hookText}>
                How automation runs tasks on autopilot — catching errors, avoiding duplicates, and recovering when apps go down.
              </p>

              <p className={styles.scopeParagraph}>
                Behind every reliable automation is a simple set of safety checks. Try the live workflow on the right to see how a single request moves from arrival to completion without getting lost or running twice.
              </p>
            </div>

            {/* Plain-English Real-World Gap Insight */}
            <div className={styles.insightBox}>
              <div className={styles.insightStat}>
                <span className={styles.insightNumber}>41% vs 70%</span>
                <span className={styles.insightSub}>Automation Gap</span>
              </div>
              <p className={styles.insightCopy}>
                Research shows <strong>60–70%</strong> of routine work can be automated, yet most teams only reach <strong>41%</strong> — because tasks break without safe retries.
              </p>
            </div>

            {/* Interactive Controls */}
            <div className={styles.controlDock}>
              <div className={styles.controlsRow}>
                <div className={styles.actionButtons}>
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
                    className={styles.resetButton}
                    onClick={handleReset}
                    title="Reset simulation"
                    aria-label="Reset simulation"
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>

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
              </div>

              <div className={styles.liveStatusBar}>
                <span className={`${styles.liveDot} ${isExecuting ? styles.liveDotActive : ''}`} />
                <span className={styles.liveStatusText}>{statusMessage}</span>
              </div>
            </div>
          </div>

          {/* Right Rail: Vertical 4-Step Signal Spine + Plain-English Activity Feed */}
          <div className={styles.rightRail}>
            <div className={styles.railHeader}>
              <h2 className={styles.railTitle}>Live Automation Flow</h2>
              <span className={styles.railTimeBadge}>{elapsedLabel}</span>
            </div>

            <div className={styles.spineViewport}>
              <canvas ref={canvasRef} className={styles.pipelineCanvas} />
            </div>

            <div className={styles.activityFeed} aria-label="Live step activity">
              {activityLogs.map((entry, idx) => (
                <div
                  key={`${entry.ts}-${idx}`}
                  className={`${styles.activityLine} ${entry.highlight ? styles.activityLineHighlight : ''}`}
                >
                  <span>{entry.msg}</span>
                  <span className={styles.activityTime}>{entry.ts}</span>
                </div>
              ))}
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
