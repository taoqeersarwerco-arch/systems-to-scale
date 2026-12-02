import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Shield, SlidersHorizontal } from 'lucide-react';
import styles from '../../styles/serviceDeskSlaSandbox.module.css';

export interface WiredSwitchConfig {
  title: string;
  desc: string;
  active: boolean;
  onLabel: string;
  offLabel: string;
  onToggle: () => void;
}

export interface WiredScenarioConfig {
  id: string;
  title: string;
  badge: string;
  desc: string;
}

export interface WiredGateResult {
  label: string;
  value: string;
  state: string;
  pass: boolean;
}

export interface WiredResolution {
  ringPercent: number;
  ringWarn?: boolean;
  ringValue: string;
  ringCaption: string;
  gates: [WiredGateResult, WiredGateResult, WiredGateResult];
  verdictMetricLabel: string;
  verdictMetricValue: string;
  verdictMetricLow?: boolean;
  verdictOutcome: string;
  verdictText: string;
  stopGateIndex: number; // -1 if all pass
}

export interface WiredSimulatorBenchProps {
  ariaLabel: string;
  titleLead: string;
  titleEm: string;
  subtitle: string;
  switches: WiredSwitchConfig[];
  queueLabel: string;
  gatesLabel: string;
  idleLabel: string;
  idleVerdictText: string;
  scenarios: WiredScenarioConfig[];
  resolveScenario: (scenarioId: string) => WiredResolution;
  onResetExtra?: () => void;
  onScenarioChange?: (scenarioId: string | null) => void;
  extraVerdictFooter?: React.ReactNode;
}

function roundPath(pts: [number, number][], rad = 20): string {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1];
    const [cx, cy] = pts[i];
    const [nx, ny] = pts[i + 1];
    const unit = (a: number, b: number): [number, number] => {
      const L = Math.hypot(a, b) || 1;
      return [a / L, b / L];
    };
    const v1 = unit(px - cx, py - cy);
    const v2 = unit(nx - cx, ny - cy);
    const d1 = Math.min(rad, Math.hypot(px - cx, py - cy) / 2);
    const d2 = Math.min(rad, Math.hypot(nx - cx, ny - cy) / 2);
    d += ` L ${cx + v1[0] * d1} ${cy + v1[1] * d1} Q ${cx} ${cy} ${cx + v2[0] * d2} ${cy + v2[1] * d2}`;
  }
  const L = pts[pts.length - 1];
  return d + ` L ${L[0]} ${L[1]}`;
}

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const RING_CIRC = 2 * Math.PI * 92;

export const WiredSimulatorBench: React.FC<WiredSimulatorBenchProps> = ({
  ariaLabel,
  titleLead,
  titleEm,
  subtitle,
  switches,
  queueLabel,
  gatesLabel,
  idleLabel,
  idleVerdictText,
  scenarios,
  resolveScenario,
  onResetExtra,
  onScenarioChange,
  extraVerdictFooter
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [litGates, setLitGates] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [failGates, setFailGates] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [gateValues, setGateValues] = useState<[string, string, string]>(['—', '—', '—']);
  const [gateStates, setGateStates] = useState<[string, string, string]>(['IDLE', 'IDLE', 'IDLE']);
  const [ringValue, setRingValue] = useState('—');
  const [ringCaption, setRingCaption] = useState('');
  const [ringWarn, setRingWarn] = useState(false);

  const [verdictOn, setVerdictOn] = useState(false);
  const [verdictMetricLabel, setVerdictMetricLabel] = useState('Result');
  const [verdictMetricValue, setVerdictMetricValue] = useState('—');
  const [verdictMetricLow, setVerdictMetricLow] = useState(false);
  const [verdictOutcome, setVerdictOutcome] = useState('—');
  const [typedText, setTypedText] = useState(idleVerdictText);
  const [isTyping, setIsTyping] = useState(false);

  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const ringRef = useRef<SVGSVGElement>(null);
  const verdictRef = useRef<HTMLDivElement>(null);

  const wBaseARef = useRef<SVGPathElement>(null);
  const wBaseBRef = useRef<SVGPathElement>(null);
  const wDeadRef = useRef<SVGPathElement>(null);
  const wLiveARef = useRef<SVGPathElement>(null);
  const wLiveBRef = useRef<SVGPathElement>(null);
  const pkRef = useRef<SVGCircleElement>(null);
  const arcRef = useRef<SVGCircleElement>(null);

  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const gateNodeRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const gateFracRef = useRef<[number, number, number]>([0, 0, 0]);

  const runningRef = useRef(false);
  const animRafRef = useRef(0);
  const typeRafRef = useRef(0);

  const layoutWires = useCallback(() => {
    const wrapEl = wrapRef.current;
    const svgEl = svgRef.current;
    const ringEl = ringRef.current;
    const verdictEl = verdictRef.current;
    if (!wrapEl || !svgEl || !ringEl || !verdictEl) return;

    const r = wrapEl.getBoundingClientRect();
    svgEl.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    svgEl.setAttribute('width', String(r.width));
    svgEl.setAttribute('height', String(r.height));
    if (r.width < 1060) return;

    const getPt = (el: Element, ax: number, ay: number): [number, number] => {
      const er = el.getBoundingClientRect();
      return [er.left - r.left + er.width * ax, er.top - r.top + er.height * ay];
    };

    const srcEl = (selectedId && cardRefs.current[selectedId]) || cardRefs.current[scenarios[0]?.id];
    if (!srcEl) return;

    const a0 = getPt(srcEl, 1, 0.5);
    const a1 = getPt(ringEl, 0.04, 0.5);
    const dA = roundPath([a0, [(a0[0] + a1[0]) / 2, a0[1]], [(a0[0] + a1[0]) / 2, a1[1]], a1], 22);

    const nodes = gateNodeRefs.current.map((n) => (n ? getPt(n, 0.5, 0.5) : ([0, 0] as [number, number])));
    const c1 = getPt(ringEl, 0.96, 0.5);
    const axis = nodes[0][0];
    const vTopY = getPt(verdictEl, 0.5, 0)[1];
    const dB = roundPath(
      [c1, [axis - 34, c1[1]], [axis - 34, nodes[0][1]], nodes[0], nodes[1], nodes[2], [axis, vTopY]],
      18
    );

    wBaseARef.current?.setAttribute('d', dA);
    wLiveARef.current?.setAttribute('d', dA);
    wBaseBRef.current?.setAttribute('d', dB);
    wLiveBRef.current?.setAttribute('d', dB);
    wDeadRef.current?.setAttribute('d', dB);

    const lA = wLiveARef.current;
    const lB = wLiveBRef.current;
    if (!lA || !lB) return;

    const LA = lA.getTotalLength();
    const LB = lB.getTotalLength();
    lA.style.strokeDasharray = String(LA);
    lB.style.strokeDasharray = String(LB);

    if (!runningRef.current) {
      lA.style.strokeDashoffset = String(LA);
      lB.style.strokeDashoffset = String(LB);
    }

    gateFracRef.current = nodes.map((n) => {
      let best = 0;
      let bd = 1e9;
      for (let i = 0; i <= 240; i++) {
        const p = lB.getPointAtLength((LB * i) / 240);
        const dd = (p.x - n[0]) ** 2 + (p.y - n[1]) ** 2;
        if (dd < bd) {
          bd = dd;
          best = i / 240;
        }
      }
      return best;
    }) as [number, number, number];
  }, [selectedId, scenarios]);

  const startTypewriter = useCallback((text: string) => {
    cancelAnimationFrame(typeRafRef.current);
    setIsTyping(true);
    let i = 0;
    let last = 0;
    const tick = (now: number) => {
      if (now - last > 11) {
        i = Math.min(text.length, i + 2);
        last = now;
        setTypedText(text.slice(0, i));
      }
      if (i < text.length) {
        typeRafRef.current = requestAnimationFrame(tick);
      } else {
        setIsTyping(false);
      }
    };
    typeRafRef.current = requestAnimationFrame(tick);
  }, []);

  const runSequence = useCallback(
    (id: string) => {
      cancelAnimationFrame(animRafRef.current);
      runningRef.current = true;
      const R = resolveScenario(id);

      setLitGates([false, false, false]);
      setFailGates([false, false, false]);
      setVerdictOn(false);
      setRingValue(R.ringValue);
      setRingCaption(R.ringCaption);
      setRingWarn(Boolean(R.ringWarn));

      if (arcRef.current) {
        const pct = Math.max(0, Math.min(1, R.ringPercent));
        arcRef.current.style.strokeDashoffset = String(RING_CIRC * (1 - pct));
      }
      if (wDeadRef.current) {
        wDeadRef.current.style.opacity = R.stopGateIndex >= 0 ? '1' : '0';
      }

      const lA = wLiveARef.current;
      const lB = wLiveBRef.current;
      const pk = pkRef.current;
      if (!lA || !lB || !pk) return;

      const LA = lA.getTotalLength();
      const LB = lB.getTotalLength();
      const stopF = R.stopGateIndex >= 0 ? gateFracRef.current[R.stopGateIndex] : 1;
      pk.setAttribute('opacity', '1');

      const t0 = performance.now();
      const DA = 680;
      const HOLD = 320;
      const DB = 1300;
      const litLocal = [false, false, false];

      const step = (now: number) => {
        const e = now - t0;
        if (e < DA) {
          const u = ease(e / DA);
          lA.style.strokeDashoffset = String(LA * (1 - u));
          lB.style.strokeDashoffset = String(LB);
          const p = lA.getPointAtLength(LA * u);
          pk.setAttribute('cx', String(p.x));
          pk.setAttribute('cy', String(p.y));
        } else if (e < DA + HOLD) {
          lA.style.strokeDashoffset = '0';
          pk.setAttribute('opacity', '0');
        } else {
          pk.setAttribute('opacity', '1');
          const u = Math.min(1, ease((e - DA - HOLD) / DB)) * stopF;
          lB.style.strokeDashoffset = String(LB * (1 - u));
          const p = lB.getPointAtLength(LB * u);
          pk.setAttribute('cx', String(p.x));
          pk.setAttribute('cy', String(p.y));

          gateFracRef.current.forEach((f, idx) => {
            if (u >= f - 0.004 && !litLocal[idx]) {
              litLocal[idx] = true;
              setLitGates((prev) => {
                const next: [boolean, boolean, boolean] = [...prev];
                next[idx] = true;
                return next;
              });
              setFailGates((prev) => {
                const next: [boolean, boolean, boolean] = [...prev];
                next[idx] = !R.gates[idx].pass;
                return next;
              });
              setGateValues([R.gates[0].value, R.gates[1].value, R.gates[2].value]);
              setGateStates([R.gates[0].state, R.gates[1].state, R.gates[2].state]);
            }
          });

          if (u >= stopF - 0.002) {
            pk.setAttribute('opacity', R.stopGateIndex >= 0 ? '0' : '1');
            setVerdictOn(true);
            setVerdictMetricLabel(R.verdictMetricLabel);
            setVerdictMetricValue(R.verdictMetricValue);
            setVerdictMetricLow(Boolean(R.verdictMetricLow));
            setVerdictOutcome(R.verdictOutcome);
            startTypewriter(R.verdictText);
            runningRef.current = false;
            return;
          }
        }
        animRafRef.current = requestAnimationFrame(step);
      };
      animRafRef.current = requestAnimationFrame(step);
    },
    [resolveScenario, startTypewriter]
  );

  useEffect(() => {
    const onResize = () => layoutWires();
    window.addEventListener('resize', onResize);
    requestAnimationFrame(layoutWires);
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(animRafRef.current);
      cancelAnimationFrame(typeRafRef.current);
    };
  }, [layoutWires]);

  // Re-run active scenario when switches change
  const switchSig = switches.map((s) => (s.active ? '1' : '0')).join('-');
  useEffect(() => {
    if (selectedId) {
      requestAnimationFrame(() => runSequence(selectedId));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [switchSig]);

  const handlePick = (id: string) => {
    setSelectedId(id);
    onScenarioChange?.(id);
    requestAnimationFrame(() => {
      layoutWires();
      runSequence(id);
    });
  };

  const handleReset = () => {
    cancelAnimationFrame(animRafRef.current);
    cancelAnimationFrame(typeRafRef.current);
    runningRef.current = false;
    setSelectedId(null);
    onScenarioChange?.(null);
    setLitGates([false, false, false]);
    setFailGates([false, false, false]);
    setGateValues(['—', '—', '—']);
    setGateStates(['IDLE', 'IDLE', 'IDLE']);
    setRingValue('—');
    setRingCaption('');
    setRingWarn(false);
    setVerdictOn(false);
    setVerdictMetricValue('—');
    setVerdictMetricLow(false);
    setVerdictOutcome('—');
    setTypedText(idleVerdictText);
    setIsTyping(false);
    if (arcRef.current) arcRef.current.style.strokeDashoffset = String(RING_CIRC);
    if (wDeadRef.current) wDeadRef.current.style.opacity = '0';
    pkRef.current?.setAttribute('opacity', '0');
    if (wLiveARef.current) wLiveARef.current.style.strokeDashoffset = String(wLiveARef.current.getTotalLength());
    if (wLiveBRef.current) wLiveBRef.current.style.strokeDashoffset = String(wLiveBRef.current.getTotalLength());
    onResetExtra?.();
  };

  const sampleGates = resolveScenario(selectedId || scenarios[0].id).gates;

  return (
    <section className={styles.simShell} aria-label={ariaLabel}>
      <div className={styles.hd}>
        <div>
          <h2 className={styles.title}>
            {titleLead} <em>{titleEm}</em>
          </h2>
          <p className={styles.dek}>{subtitle}</p>
        </div>

        <button type="button" className={styles.resetBtn} onClick={handleReset}>
          <RotateCcw size={13} /> Reset
        </button>
      </div>

      <div className={styles.rule} />

      {/* Live Bus Switches */}
      <div className={`${styles.bus} ${switches.length === 3 ? styles.busThree : ''}`}>
        {switches.map((sw) => (
          <button
            key={sw.title}
            type="button"
            className={`${styles.sw} ${sw.active ? styles.swOn : ''}`}
            onClick={sw.onToggle}
          >
            <div className={styles.swTop}>
              <div className={styles.swTitle}>{sw.title}</div>
              <div className={styles.knob}>
                <i />
              </div>
            </div>
            <div className={styles.swDesc}>{sw.desc}</div>
            <div className={styles.tag}>{sw.active ? sw.onLabel : sw.offLabel}</div>
          </button>
        ))}
      </div>

      {/* Wired 3-Column Bench */}
      <div ref={wrapRef} className={styles.wrap}>
        <svg ref={svgRef} className={styles.wires} aria-hidden="true">
          <path ref={wBaseARef} className={styles.wBase} />
          <path ref={wBaseBRef} className={styles.wBase} />
          <path ref={wDeadRef} className={styles.wDead} style={{ opacity: 0 }} />
          <path ref={wLiveARef} className={styles.wLive} />
          <path ref={wLiveBRef} className={styles.wLive} />
          <circle ref={pkRef} className={styles.pk} r="3.4" opacity="0" />
        </svg>

        <div className={styles.bench}>
          {/* Left: Scenarios */}
          <div>
            <div className={styles.lbl}>
              <span>{queueLabel}</span>
              <SlidersHorizontal size={13} />
            </div>
            {scenarios.map((sc) => (
              <button
                key={sc.id}
                ref={(el) => {
                  cardRefs.current[sc.id] = el;
                }}
                type="button"
                className={`${styles.tk} ${selectedId === sc.id ? styles.tkSel : ''}`}
                onClick={() => handlePick(sc.id)}
              >
                <div className={styles.tkTitle}>
                  <span>{sc.title}</span>
                  <span className={styles.tkClock}>{sc.badge}</span>
                </div>
                <div className={styles.tkDesc}>{sc.desc}</div>
              </button>
            ))}
          </div>

          {/* Center: Clean Telemetry Ring (No 3D Object) */}
          <div className={styles.core}>
            <svg ref={ringRef} className={styles.ring} viewBox="0 0 200 200" aria-hidden="true">
              <circle className={styles.rTrk} cx="100" cy="100" r="92" />
              <circle className={styles.rTick} cx="100" cy="100" r="97" />
              <circle
                ref={arcRef}
                className={`${styles.rArc} ${ringWarn ? styles.rArcWarn : ''}`}
                cx="100"
                cy="100"
                r="92"
                strokeDasharray={RING_CIRC}
                strokeDashoffset={RING_CIRC}
              />
            </svg>
            <div className={styles.idleLabel} style={{ opacity: selectedId ? 0 : 1 }}>
              {idleLabel}
            </div>
            <div className={styles.clockCenter} style={{ opacity: selectedId ? 1 : 0 }}>
              <b>{ringValue}</b>
              <span>{ringCaption}</span>
            </div>
          </div>

          {/* Right: 3 Evaluation Gates */}
          <div className={styles.gates}>
            <div className={styles.lbl}>
              <span>{gatesLabel}</span>
              <Shield size={13} />
            </div>
            {sampleGates.map((g, i) => (
              <div
                key={g.label}
                className={`${styles.gate} ${litGates[i] ? styles.gateLit : ''} ${
                  failGates[i] ? styles.gateFail : ''
                }`}
              >
                <div
                  ref={(el) => {
                    gateNodeRefs.current[i] = el;
                  }}
                  className={styles.node}
                />
                <div className={styles.gKey}>{g.label}</div>
                <div className={styles.gVal}>{gateValues[i]}</div>
                <div className={styles.gState}>{gateStates[i]}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Full-Span Verdict Strip */}
        <div ref={verdictRef} className={`${styles.verdict} ${verdictOn ? styles.verdictOn : ''}`}>
          <div>
            <div className={styles.vKey}>{verdictMetricLabel}</div>
            <div className={`${styles.vNum} ${verdictMetricLow ? styles.vNumLow : ''}`}>
              {verdictMetricValue}
            </div>
          </div>
          <div>
            <div className={styles.vKey}>Outcome</div>
            <div className={styles.vOut}>{verdictOutcome}</div>
          </div>
          <div className={styles.vTxt}>
            {typedText}
            {isTyping && <span className={styles.cur} />}
            {extraVerdictFooter}
          </div>
        </div>
      </div>
    </section>
  );
};
