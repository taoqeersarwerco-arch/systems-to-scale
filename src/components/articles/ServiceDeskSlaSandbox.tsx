import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Shield, SlidersHorizontal } from 'lucide-react';
import styles from '../../styles/serviceDeskSlaSandbox.module.css';

interface TicketItem {
  id: 'vip' | 'routine' | 'frustrated';
  title: string;
  clock: string;
  sla: number;
  urgency: number;
  desc: string;
  tier: string;
  priority: boolean;
  conf: number;
  frustrated: boolean;
  sent: string;
  best: number;
  noSmart: number;
  noHand?: number;
  txtBest: string;
  txtNoSmart: string;
  txtNoHand?: string;
}

const TICKETS: TicketItem[] = [
  {
    id: 'vip',
    title: 'VIP Checkout Outage',
    clock: '12m Left',
    sla: 720,
    urgency: 1,
    desc: 'Enterprise buyer paying $72,000/yr reports payment failures on live site',
    tier: 'Enterprise · $72,000/yr',
    priority: true,
    conf: 88,
    frustrated: false,
    sent: 'Urgent, factual ("site is down")',
    best: 98,
    noSmart: 46,
    txtBest:
      'Tier + countdown pushed this to the front of the queue and matched it to a payments-skilled agent. Resolved inside the 12-minute window with no escalation.',
    txtNoSmart:
      'Without priority sorting the outage entered on arrival order behind 31 routine tickets. The 12-minute window expired before first human touch.'
  },
  {
    id: 'routine',
    title: 'Routine Billing Receipt Copy',
    clock: '4h Left',
    sla: 14400,
    urgency: 0.25,
    desc: "Standard user asks where to download last month's PDF invoice",
    tier: 'Standard Plan · Self-serve',
    priority: false,
    conf: 96,
    frustrated: false,
    sent: 'Neutral, informational',
    best: 100,
    noSmart: 94,
    txtBest:
      'High confidence and calm sentiment cleared every gate, so the assistant answered directly with a deep link to the invoice. No human touched this ticket.',
    txtNoSmart:
      'Still auto-resolved, but it consumed a queue slot ahead of more urgent work. Low-priority tickets are where arrival-order routing costs the least.'
  },
  {
    id: 'frustrated',
    title: 'Frustrated Buyer Before Renewal',
    clock: '14d Left',
    sla: 600,
    urgency: 0.7,
    desc: 'Account renewing in 14 days asks for a human after 2 failed bot replies',
    tier: 'Growth Plan · Renewal in 14 days',
    priority: true,
    conf: 41,
    frustrated: true,
    sent: 'High Frustration ("Let me talk to a person")',
    best: 93,
    noSmart: 71,
    noHand: 38,
    txtBest:
      'Confidence Gate (41% < 80%) + frustration trigger handed the chat to a renewal specialist with the full transcript and account health attached—zero repeated explanations.',
    txtNoSmart:
      'The handoff still fired, but without skill routing the chat landed with a general agent who had no renewal context and re-asked for the account ID.',
    txtNoHand:
      'No human path existed, so the assistant kept retrying at 41% confidence. The customer repeated themselves four times and the renewal entered churn risk.'
  }
];

interface GateResult {
  v: string;
  s: string;
  pass: boolean;
}

interface ResolvedOutcome {
  g: [GateResult, GateResult, GateResult];
  slaN: number;
  out: string;
  txt: string;
  stop: number;
}

function resolveTicket(t: TicketItem, smart: boolean, hand: boolean): ResolvedOutcome {
  const needsHuman = t.conf < 80 || t.frustrated;
  const g: [GateResult, GateResult, GateResult] = [
    {
      v: t.tier,
      s: smart ? (t.priority ? 'PRIORITY LANE' : 'STANDARD LANE') : 'ARRIVAL ORDER',
      pass: smart || !t.priority
    },
    {
      v: `${t.conf}% ${t.conf >= 80 ? '(Above 80% Safe Gate)' : '(Below 80% Safe Gate)'}`,
      s: t.conf >= 80 ? 'CLEARED' : 'GATE TRIPPED',
      pass: t.conf >= 80
    },
    {
      v: t.sent,
      s: !needsHuman ? 'NO HUMAN NEEDED' : hand ? 'WARM TRANSFER' : 'NO HUMAN PATH',
      pass: !needsHuman || hand
    }
  ];

  let slaN = t.best;
  let out = 'Routed Fast';
  let txt = t.txtBest;

  if (needsHuman && !hand) {
    slaN = t.noHand ?? 38;
    out = 'Bot Loop';
    txt = t.txtNoHand ?? t.txtBest;
  } else if (!smart && t.priority) {
    slaN = t.noSmart;
    out = t.id === 'vip' ? 'Breached in Queue' : 'Routed Blind';
    txt = t.txtNoSmart;
  } else if (!smart) {
    slaN = t.noSmart;
    out = 'Auto-Resolved (slow)';
    txt = t.txtNoSmart;
  } else if (!needsHuman) {
    out = 'Auto-Resolved';
  }

  const stop = g.findIndex((x) => !x.pass);
  return { g, slaN, out, txt, stop };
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

export const ServiceDeskSlaSandbox: React.FC = () => {
  const [smart, setSmart] = useState(true);
  const [hand, setHand] = useState(true);
  const [selectedId, setSelectedId] = useState<TicketItem['id'] | null>(null);
  const [litGates, setLitGates] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [failGates, setFailGates] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [gateData, setGateData] = useState<[GateResult, GateResult, GateResult]>([
    { v: '—', s: 'IDLE', pass: true },
    { v: '—', s: 'IDLE', pass: true },
    { v: '—', s: 'IDLE', pass: true }
  ]);
  const [verdictOn, setVerdictOn] = useState(false);
  const [verdictSla, setVerdictSla] = useState<string>('—');
  const [verdictLow, setVerdictLow] = useState(false);
  const [verdictOut, setVerdictOut] = useState('—');
  const [typedText, setTypedText] = useState('Select a ticket to run it through the queue.');
  const [isTyping, setIsTyping] = useState(false);
  const [clockDisplay, setClockDisplay] = useState('12:00');
  const [clockWarn, setClockWarn] = useState(false);

  const shellRef = useRef<HTMLElement>(null);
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

  const ticketBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const gateNodeRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const gateFracRef = useRef<[number, number, number]>([0, 0, 0]);

  const runningRef = useRef(false);
  const animRafRef = useRef(0);
  const typeRafRef = useRef(0);
  const slaStateRef = useRef({ active: false, left: 0, max: 1 });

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

    const srcEl =
      (selectedId && ticketBtnRefs.current[selectedId]) ||
      ticketBtnRefs.current[TICKETS[0].id];
    if (!srcEl) return;

    const a0 = getPt(srcEl, 1, 0.5);
    const a1 = getPt(ringEl, 0.04, 0.5);
    const dA = roundPath([a0, [(a0[0] + a1[0]) / 2, a0[1]], [(a0[0] + a1[0]) / 2, a1[1]], a1], 22);

    const nodes = gateNodeRefs.current.map((n) => (n ? getPt(n, 0.5, 0.5) : ([0, 0] as [number, number])));
    const c1 = getPt(ringEl, 0.96, 0.5);
    const axis = nodes[0][0];
    const vTopY = getPt(verdictEl, 0.5, 0)[1];
    // Route straight down from the 3rd gate directly into the top of the full-span verdict card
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
  }, [selectedId]);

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
    (ticket: TicketItem, isSmart: boolean, isHand: boolean) => {
      cancelAnimationFrame(animRafRef.current);
      runningRef.current = true;
      const R = resolveTicket(ticket, isSmart, isHand);

      setLitGates([false, false, false]);
      setFailGates([false, false, false]);
      setVerdictOn(false);
      slaStateRef.current = { active: true, left: ticket.sla, max: ticket.sla };

      if (wDeadRef.current) {
        wDeadRef.current.style.opacity = R.stop >= 0 ? '1' : '0';
      }

      const lA = wLiveARef.current;
      const lB = wLiveBRef.current;
      const pk = pkRef.current;
      if (!lA || !lB || !pk) return;

      const LA = lA.getTotalLength();
      const LB = lB.getTotalLength();
      const stopF = R.stop >= 0 ? gateFracRef.current[R.stop] : 1;
      pk.setAttribute('opacity', '1');

      const t0 = performance.now();
      const DA = 720;
      const HOLD = 380;
      const DB = 1400;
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
                next[idx] = !R.g[idx].pass;
                return next;
              });
              setGateData(R.g);
            }
          });

          if (u >= stopF - 0.002) {
            pk.setAttribute('opacity', R.stop >= 0 ? '0' : '1');
            setVerdictOn(true);
            setVerdictSla(`${R.slaN}% Met`);
            setVerdictLow(R.stop >= 0 || R.slaN < 80);
            setVerdictOut(R.out);
            startTypewriter(R.txt);
            runningRef.current = false;
            return;
          }
        }
        animRafRef.current = requestAnimationFrame(step);
      };
      animRafRef.current = requestAnimationFrame(step);
    },
    [startTypewriter]
  );

  // Live ×60 SLA Clock Loop + Wire Layout Sync
  useEffect(() => {
    let lastTime = performance.now();
    let clockRaf = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (slaStateRef.current.active && !document.hidden) {
        slaStateRef.current.left = Math.max(0, slaStateRef.current.left - dt * 60);
        const f = slaStateRef.current.left / slaStateRef.current.max;
        if (arcRef.current) {
          arcRef.current.style.strokeDashoffset = String(RING_CIRC * (1 - f));
        }
        setClockWarn(f < 0.3);
        const m = Math.floor(slaStateRef.current.left / 60);
        const s = Math.floor(slaStateRef.current.left % 60);
        setClockDisplay(`${m}:${String(s).padStart(2, '0')}`);
      }
      clockRaf = requestAnimationFrame(tick);
    };
    clockRaf = requestAnimationFrame(tick);

    const onResize = () => {
      layoutWires();
    };
    window.addEventListener('resize', onResize);
    requestAnimationFrame(layoutWires);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(clockRaf);
      cancelAnimationFrame(animRafRef.current);
      cancelAnimationFrame(typeRafRef.current);
    };
  }, [layoutWires]);

  const handlePick = (id: TicketItem['id']) => {
    setSelectedId(id);
    const t = TICKETS.find((x) => x.id === id);
    if (!t) return;
    requestAnimationFrame(() => {
      layoutWires();
      runSequence(t, smart, hand);
    });
  };

  const toggleSmart = () => {
    const next = !smart;
    setSmart(next);
    if (selectedId) {
      const t = TICKETS.find((x) => x.id === selectedId);
      if (t) requestAnimationFrame(() => runSequence(t, next, hand));
    }
  };

  const toggleHand = () => {
    const next = !hand;
    setHand(next);
    if (selectedId) {
      const t = TICKETS.find((x) => x.id === selectedId);
      if (t) requestAnimationFrame(() => runSequence(t, smart, next));
    }
  };

  const handleReset = () => {
    cancelAnimationFrame(animRafRef.current);
    cancelAnimationFrame(typeRafRef.current);
    runningRef.current = false;
    slaStateRef.current = { active: false, left: 0, max: 1 };
    setSmart(true);
    setHand(true);
    setSelectedId(null);
    setLitGates([false, false, false]);
    setFailGates([false, false, false]);
    setGateData([
      { v: '—', s: 'IDLE', pass: true },
      { v: '—', s: 'IDLE', pass: true },
      { v: '—', s: 'IDLE', pass: true }
    ]);
    setVerdictOn(false);
    setVerdictSla('—');
    setVerdictOut('—');
    setVerdictLow(false);
    setTypedText('Select a ticket to run it through the queue.');
    setIsTyping(false);
    setClockWarn(false);
    if (arcRef.current) arcRef.current.style.strokeDashoffset = String(RING_CIRC);
    if (wDeadRef.current) wDeadRef.current.style.opacity = '0';
    pkRef.current?.setAttribute('opacity', '0');
    if (wLiveARef.current) wLiveARef.current.style.strokeDashoffset = String(wLiveARef.current.getTotalLength());
    if (wLiveBRef.current) wLiveBRef.current.style.strokeDashoffset = String(wLiveBRef.current.getTotalLength());
  };

  return (
    <section ref={shellRef} className={styles.simShell} aria-label="Ticket Priority & SLA Queue Simulator">
      <div className={styles.hd}>
        <div>
          <h2 className={styles.title}>
            Try It Yourself: Ticket <em>Priority &amp; SLA Queue Simulator</em>
          </h2>
          <p className={styles.dek}>
            Toggle dynamic SLA priority and warm human handoffs below, then test how urgent outages,
            routine questions, and frustrated renewal accounts move through a Service CRM.
          </p>
        </div>

        <button type="button" className={styles.resetBtn} onClick={handleReset}>
          <RotateCcw size={13} /> Reset
        </button>
      </div>

      <div className={styles.rule} />

      {/* Toggle Rail on a Live Bus */}
      <div className={styles.bus}>
        <button
          type="button"
          className={`${styles.sw} ${smart ? styles.swOn : ''}`}
          onClick={toggleSmart}
        >
          <div className={styles.swTop}>
            <div className={styles.swTitle}>1. Dynamic SLA + Skill Routing</div>
            <div className={styles.knob}>
              <i />
            </div>
          </div>
          <div className={styles.swDesc}>
            Sorts tickets by customer tier, SLA countdown urgency, and agent skill—never letting VIP
            emergencies wait.
          </div>
          <div className={styles.tag}>{smart ? 'SMART QUEUE' : 'FIRST-COME FIFO'}</div>
        </button>

        <button
          type="button"
          className={`${styles.sw} ${hand ? styles.swOn : ''}`}
          onClick={toggleHand}
        >
          <div className={styles.swTop}>
            <div className={styles.swTitle}>2. Warm AI-to-Human Handoff</div>
            <div className={styles.knob}>
              <i />
            </div>
          </div>
          <div className={styles.swDesc}>
            Escalates low-confidence (&lt;80%) or frustrated chats to a human with full transcript
            context.
          </div>
          <div className={styles.tag}>{hand ? 'WARM HANDOFF' : 'BOT BOUNCER'}</div>
        </button>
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
          {/* Column 1: Ticket Queue */}
          <div>
            <div className={styles.lbl}>
              <span>Step 2: Pick a support ticket</span>
              <SlidersHorizontal size={13} />
            </div>
            {TICKETS.map((t) => (
              <button
                key={t.id}
                ref={(el) => {
                  ticketBtnRefs.current[t.id] = el;
                }}
                type="button"
                className={`${styles.tk} ${selectedId === t.id ? styles.tkSel : ''}`}
                onClick={() => handlePick(t.id)}
              >
                <div className={styles.tkTitle}>
                  <span>{t.title}</span>
                  <span className={styles.tkClock}>{t.clock}</span>
                </div>
                <div className={styles.tkDesc}>{t.desc}</div>
              </button>
            ))}
          </div>

          {/* Column 2: Clean SLA Countdown Ring (No 3D Object) */}
          <div className={styles.core}>
            <svg ref={ringRef} className={styles.ring} viewBox="0 0 200 200" aria-hidden="true">
              <circle className={styles.rTrk} cx="100" cy="100" r="92" />
              <circle className={styles.rTick} cx="100" cy="100" r="97" />
              <circle
                ref={arcRef}
                className={`${styles.rArc} ${clockWarn ? styles.rArcWarn : ''}`}
                cx="100"
                cy="100"
                r="92"
                strokeDasharray={RING_CIRC}
                strokeDashoffset={RING_CIRC}
              />
            </svg>
            <div className={styles.idleLabel} style={{ opacity: selectedId ? 0 : 1 }}>
              AWAITING TICKET
            </div>
            <div className={styles.clockCenter} style={{ opacity: selectedId ? 1 : 0 }}>
              <b>{clockDisplay}</b>
              <span>SLA REMAINING · SIM ×60</span>
            </div>
          </div>

          {/* Column 3: Routing Gate Ladder */}
          <div className={styles.gates}>
            <div className={styles.lbl}>
              <span>Routing gates</span>
              <Shield size={13} />
            </div>
            {['Customer tier', 'AI confidence', 'Sentiment check'].map((label, i) => (
              <div
                key={label}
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
                <div className={styles.gKey}>{label}</div>
                <div className={styles.gVal}>{gateData[i].v}</div>
                <div className={styles.gState}>{gateData[i].s}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Verdict Strip */}
        <div ref={verdictRef} className={`${styles.verdict} ${verdictOn ? styles.verdictOn : ''}`}>
          <div>
            <div className={styles.vKey}>SLA attainment</div>
            <div className={`${styles.vNum} ${verdictLow ? styles.vNumLow : ''}`}>{verdictSla}</div>
          </div>
          <div>
            <div className={styles.vKey}>Outcome</div>
            <div className={styles.vOut}>{verdictOut}</div>
          </div>
          <div className={styles.vTxt}>
            {typedText}
            {isTyping && <span className={styles.cur} />}
          </div>
        </div>
      </div>
    </section>
  );
};
