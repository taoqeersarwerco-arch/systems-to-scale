import React, { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Zap, RotateCcw, X } from 'lucide-react';
import {
  StripeLogo,
  ShopifyLogo,
  SlackLogo,
  HubSpotLogo,
  NetflixLogo,
  CloudflareLogo
} from '../ui/BrandLogos';
import { CaseStudySimCanvas } from './CaseStudySimCanvas';
import { CaseStudyVisualStage } from './CaseStudyVisualStage';
import './CaseStudies.css';

gsap.registerPlugin(ScrollTrigger);

export interface SimulationStep {
  label: string;
  detail: string;
  status: 'input' | 'process' | 'shield' | 'success';
}

export interface CaseStudyItem {
  id: string;
  company: string;
  category: string;
  logo: React.ReactNode;
  context: string;
  bottleneck: string;
  mechanism: string;
  metric: string;
  simulation: {
    steps: SimulationStep[];
    latencyValue: number;
    latencyUnit: string;
    decimals: number;
    outputSummary: string;
  };
}

const CASE_STUDIES_DATA: CaseStudyItem[] = [
  {
    id: 'stripe',
    company: 'Stripe',
    category: 'STOPPING DOUBLE-CHARGES',
    logo: <StripeLogo size={30} />,
    context: 'Processing billions in card payments without ever charging a buyer twice.',
    bottleneck:
      'When Wi-Fi drops during checkout, apps often retry the payment request—risking two separate charges for the exact same order.',
    mechanism:
      'A unique receipt key. Every checkout gets a one-time ID. If a retry arrives with the same ID, Stripe skips charging the card again and simply returns the first receipt.',
    metric: 'Zero duplicate charges across billions in holiday checkout volume.',
    simulation: {
      steps: [
        { label: 'Buyer Clicks Pay', detail: 'Checkout creates a unique one-time receipt key (#9f81)', status: 'input' },
        { label: 'Lock Placed on Key', detail: 'Stripe marks key #9f81 as "in progress" in fast memory', status: 'process' },
        { label: 'Wi-Fi Drops & Retries', detail: 'Browser sends the same request again; Stripe spots key #9f81', status: 'shield' },
        { label: 'Card Charged Once Only', detail: 'Skips the bank and replays the original "Paid" receipt', status: 'success' }
      ],
      latencyValue: 1.4,
      latencyUnit: 'ms',
      decimals: 1,
      outputSummary: 'Even with shaky Wi-Fi retries, the customer was charged once in 1.4ms.'
    }
  },
  {
    id: 'shopify',
    company: 'Shopify',
    category: 'MASSIVE FLASH SALES',
    logo: <ShopifyLogo size={30} />,
    context: 'Handling flash sales where 100,000+ shoppers try to buy the same item at once.',
    bottleneck:
      'Normal databases freeze when tens of thousands of buyers try to update the exact same "items left in stock" number at the same millisecond.',
    mechanism:
      'A super-fast in-memory line. Shopify counts down stock inside high-speed memory one buyer at a time, then saves the completed orders to the main database in smooth batches.',
    metric: 'Handled $11.5B+ in Black Friday sales with zero database freezes.',
    simulation: {
      steps: [
        { label: '100,000 Buyers Arrive', detail: 'Shoppers hit "Buy Now" on a limited sneaker drop at once', status: 'input' },
        { label: 'Fast-Memory Counter', detail: 'Stock counts down in RAM one by one in under a millisecond', status: 'process' },
        { label: 'Database Protected', detail: 'Main database never locks up waiting on 100k simultaneous edits', status: 'shield' },
        { label: 'Saved in Clean Batches', detail: 'Confirmed orders write smoothly to permanent storage', status: 'success' }
      ],
      latencyValue: 0.2,
      latencyUnit: 'ms',
      decimals: 1,
      outputSummary: '100,000+ buyers checked out smoothly in 0.2ms per count with zero crashes.'
    }
  },
  {
    id: 'slack',
    company: 'Slack',
    category: 'REAL-TIME TEAM CHAT',
    logo: <SlackLogo size={30} />,
    context: 'Delivering chat messages to millions of open browser tabs in real time.',
    bottleneck:
      'Keeping millions of live "always-on" chat connections directly on the main app servers would overload memory and crash workspaces.',
    mechanism:
      'Doorway servers at the edge. Lightweight edge servers hold all the live user connections, while the core app just drops each new message onto a fast broadcast belt.',
    metric: 'Keeps tens of millions of live connections under 100ms worldwide.',
    simulation: {
      steps: [
        { label: 'Millions Connected', detail: 'Teams everywhere have Slack tabs open and listening live', status: 'input' },
        { label: 'Edge Doorways Hold Tabs', detail: 'Front-door servers manage connections so the core stays light', status: 'process' },
        { label: 'Message Sent to Broadcast', detail: 'One teammate hits Send; message enters the broadcast belt', status: 'shield' },
        { label: 'Delivered Everywhere', detail: 'Edge servers push the message to every teammate in parallel', status: 'success' }
      ],
      latencyValue: 68,
      latencyUnit: 'ms',
      decimals: 0,
      outputSummary: 'Message reached every teammate globally in 68ms without slowing the core app.'
    }
  },
  {
    id: 'hubspot',
    company: 'HubSpot',
    category: 'KEEPING URGENT EMAILS FAST',
    logo: <HubSpotLogo size={30} />,
    context: 'Sending automated emails for hundreds of thousands of businesses at once.',
    bottleneck:
      'If everyone shares one line, a giant 5-million-email newsletter upload can trap an urgent 2-factor login code behind it for hours.',
    mechanism:
      'Express vs. standard lanes. Time-sensitive emails get their own fast lane, while broken or failing webhooks move to a separate retry bin so they never block anyone else.',
    metric: 'Processes over 1 billion events daily with reliable delivery times.',
    simulation: {
      steps: [
        { label: 'Mixed Traffic Spike', detail: 'A 5M contact import starts right as a user requests a login code', status: 'input' },
        { label: 'Express Lane Routing', detail: 'Urgent login code skips past the bulk marketing queue', status: 'process' },
        { label: 'Broken Jobs Isolated', detail: 'Failing tasks move to a side retry bin after 3 attempts', status: 'shield' },
        { label: 'Instant Delivery', detail: 'Login code arrives in under 280ms while bulk sync continues', status: 'success' }
      ],
      latencyValue: 280,
      latencyUnit: 'ms',
      decimals: 0,
      outputSummary: 'Urgent login email delivered in 280ms with zero slowdown from the 5M import.'
    }
  },
  {
    id: 'netflix',
    company: 'Netflix',
    category: 'SURVIVING CLOUD OUTAGES',
    logo: <NetflixLogo size={30} />,
    context: 'Moving an entire continent’s viewers to healthy servers in under 7 minutes.',
    bottleneck:
      'If a major cloud data center goes down from a fiber cut or power outage, millions of people could lose playback mid-movie.',
    mechanism:
      'Automated traffic steering. Health monitors detect the outage and smoothly redirect all traffic to backup regions that already keep live copies of user profiles and watchlists.',
    metric: 'Zero streaming downtime during major regional outages (< 7 min switch).',
    simulation: {
      steps: [
        { label: 'Regional Outage Hits', detail: 'A major East Coast cloud center suddenly stops responding', status: 'input' },
        { label: 'Auto-Health Alarm', detail: 'Monitoring detects packet drops and triggers region evacuation', status: 'process' },
        { label: 'Traffic Steered Away', detail: 'Viewers are routed smoothly to healthy West Coast & EU regions', status: 'shield' },
        { label: 'Playback Continues', detail: 'Watchlists and bookmarks stay synced with zero interruption', status: 'success' }
      ],
      latencyValue: 6.4,
      latencyUnit: 'mins',
      decimals: 1,
      outputSummary: '300M+ viewers shifted cleanly to backup regions in 6.4 mins with zero errors.'
    }
  },
  {
    id: 'cloudflare',
    company: 'Cloudflare',
    category: 'BLOCKING TRAFFIC FLOODS',
    logo: <CloudflareLogo size={30} />,
    context: 'Stopping massive fake-traffic attacks before they reach a company’s website.',
    bottleneck:
      'Huge waves of fake bot traffic can overwhelm a normal website firewall and knock it offline in milliseconds.',
    mechanism:
      'Global checkpoints + instant drops. Traffic is spread across 330+ cities worldwide, and attack packets are dropped right at the network card before the server even sees them.',
    metric: 'Stopped a record 2.4 Tbps attack with zero slowdown for real visitors.',
    simulation: {
      steps: [
        { label: '2.4 Tbps Flood Arrives', detail: 'Millions of hijacked devices send junk traffic at one website', status: 'input' },
        { label: 'Spread Across 330+ Cities', detail: 'Global checkpoints absorb and dilute the flood near its source', status: 'process' },
        { label: 'Dropped at the Door', detail: 'Network cards discard fake packets in 10 nanoseconds', status: 'shield' },
        { label: 'Website Stays Online', detail: 'Zero junk traffic reaches the company server (CPU stays at 4%)', status: 'success' }
      ],
      latencyValue: 10,
      latencyUnit: 'ns',
      decimals: 0,
      outputSummary: 'Massive 2.4 Tbps attack blocked in 10ns while real visitors browsed normally.'
    }
  }
];

const PAIRED_SLIDES: [CaseStudyItem, CaseStudyItem][] = [
  [CASE_STUDIES_DATA[0], CASE_STUDIES_DATA[1]],
  [CASE_STUDIES_DATA[2], CASE_STUDIES_DATA[3]],
  [CASE_STUDIES_DATA[4], CASE_STUDIES_DATA[5]]
];

const CaseStudyCard: React.FC<{
  cs: CaseStudyItem;
  isActivePair: boolean;
  onMouseMove: (e: React.MouseEvent<HTMLDivElement>) => void;
}> = ({ cs, isActivePair, onMouseMove }) => {
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStatus, setSimStatus] = useState<'idle' | 'running' | 'completed'>('idle');
  const [currentExecutingStep, setCurrentExecutingStep] = useState<number>(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [justCompletedStep, setJustCompletedStep] = useState<number | null>(null);
  const [displayLatency, setDisplayLatency] = useState<string>('0');
  const [progressPercent, setProgressPercent] = useState<number>(0);

  const terminalRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  // Smooth GSAP terminal entrance + Lenis ScrollTrigger height sync
  useEffect(() => {
    if (isSimulating && terminalRef.current) {
      gsap.fromTo(
        terminalRef.current,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: 'power2.out',
          clearProps: 'transform',
          onComplete: () => ScrollTrigger.refresh()
        }
      );
    } else {
      const timer = window.setTimeout(() => ScrollTrigger.refresh(), 100);
      return () => window.clearTimeout(timer);
    }
  }, [isSimulating]);

  const animateLatency = () => {
    const target = cs.simulation.latencyValue;
    const decimals = cs.simulation.decimals;
    const counter = { val: 0 };
    gsap.to(counter, {
      val: target,
      duration: 0.75,
      ease: 'power2.out',
      onUpdate: () => {
        setDisplayLatency(
          decimals > 0 ? counter.val.toFixed(decimals) : Math.round(counter.val).toString()
        );
      },
      onComplete: () => {
        setDisplayLatency(decimals > 0 ? target.toFixed(decimals) : target.toString());
      }
    });
  };

  const runSimulation = () => {
    clearAllTimers();
    setIsSimulating(true);
    setSimStatus('running');
    setCurrentExecutingStep(0);
    setCompletedSteps([]);
    setJustCompletedStep(null);
    setProgressPercent(12);
    setDisplayLatency('0');

    const t1 = window.setTimeout(() => {
      setCompletedSteps([0]);
      setJustCompletedStep(0);
      setCurrentExecutingStep(1);
      setProgressPercent(38);
    }, 480);

    const t2 = window.setTimeout(() => {
      setCompletedSteps([0, 1]);
      setJustCompletedStep(1);
      setCurrentExecutingStep(2);
      setProgressPercent(64);
    }, 1000);

    const t3 = window.setTimeout(() => {
      setCompletedSteps([0, 1, 2]);
      setJustCompletedStep(2);
      setCurrentExecutingStep(3);
      setProgressPercent(88);
    }, 1520);

    const t4 = window.setTimeout(() => {
      setCompletedSteps([0, 1, 2, 3]);
      setJustCompletedStep(3);
      setProgressPercent(100);
      setSimStatus('completed');
      animateLatency();
      ScrollTrigger.refresh();
    }, 2050);

    timersRef.current.push(t1, t2, t3, t4);
  };

  const resetSimulation = () => {
    clearAllTimers();
    setIsSimulating(false);
    setSimStatus('idle');
    setCompletedSteps([]);
    setJustCompletedStep(null);
    setCurrentExecutingStep(0);
    setProgressPercent(0);
  };

  return (
    <div
      onMouseMove={onMouseMove}
      className={`sts-case-card sts-spotlight-card ${isActivePair ? 'sts-card-active' : ''} ${
        isSimulating && simStatus === 'running' ? 'simulating' : ''
      }`}
      style={{
        background: isActivePair
          ? 'linear-gradient(160deg, rgba(255, 255, 255, 0.032) 0%, rgba(255, 255, 255, 0.012) 100%)'
          : 'linear-gradient(160deg, rgba(255, 255, 255, 0.016) 0%, rgba(255, 255, 255, 0.006) 100%)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        border: isActivePair
          ? '1px solid rgba(255, 255, 255, 0.12)'
          : '1px solid rgba(255, 255, 255, 0.055)',
        borderRadius: '20px',
        padding: '28px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        position: 'relative',
        boxShadow: isActivePair ? '0 24px 48px -24px rgba(0, 0, 0, 0.85)' : 'none'
      }}
      onMouseEnter={(e) => {
        if (!(isSimulating && simStatus === 'running')) {
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.24)';
          e.currentTarget.style.background =
            'linear-gradient(160deg, rgba(255, 255, 255, 0.045) 0%, rgba(255, 255, 255, 0.018) 100%)';
          e.currentTarget.style.transform = 'translateY(-3px)';
          e.currentTarget.style.boxShadow =
            '0 24px 48px -18px rgba(0, 0, 0, 0.85), 0 0 28px -8px rgba(255, 255, 255, 0.06)';
        }
      }}
      onMouseLeave={(e) => {
        if (!(isSimulating && simStatus === 'running')) {
          e.currentTarget.style.borderColor = isActivePair
            ? 'rgba(255, 255, 255, 0.12)'
            : 'rgba(255, 255, 255, 0.055)';
          e.currentTarget.style.background = isActivePair
            ? 'linear-gradient(160deg, rgba(255, 255, 255, 0.032) 0%, rgba(255, 255, 255, 0.012) 100%)'
            : 'linear-gradient(160deg, rgba(255, 255, 255, 0.016) 0%, rgba(255, 255, 255, 0.006) 100%)';
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = isActivePair
            ? '0 24px 48px -24px rgba(0, 0, 0, 0.85)'
            : 'none';
        }
      }}
    >
      {/* Specular Spotlight Gradient Overlay */}
      <div
        className="sts-card-spotlight"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0,
          transition: 'opacity 0.4s ease',
          background:
            'radial-gradient(400px circle at var(--mouse-x, 150px) var(--mouse-y, 100px), rgba(255, 255, 255, 0.07), transparent 70%)'
        }}
      />

      {/* Top Row: Company Logo + Brand Name + Category Chip */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {cs.logo}
          <h3
            style={{
              fontFamily: 'var(--sts-font-display, sans-serif)',
              fontSize: '22px',
              fontWeight: 700,
              color: '#FFFFFF',
              margin: 0,
              letterSpacing: '-0.025em',
              lineHeight: 1.15
            }}
          >
            {cs.company}
          </h3>
        </div>

        <span
          style={{
            fontFamily: 'var(--sts-font-mono, monospace)',
            fontSize: '10px',
            letterSpacing: '0.07em',
            color: '#A3A3A3',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            padding: '4px 10px',
            borderRadius: '9999px',
            whiteSpace: 'nowrap',
            background: 'rgba(255, 255, 255, 0.03)'
          }}
        >
          {cs.category}
        </span>
      </div>

      {/* Context Description */}
      <p
        style={{
          fontFamily: 'var(--sts-font-body, sans-serif)',
          fontSize: '14.5px',
          color: '#E5E5E5',
          lineHeight: 1.5,
          margin: 0,
          fontWeight: 450
        }}
      >
        {cs.context}
      </p>

      {/* Hairline Divider */}
      <div style={{ height: '1px', background: 'rgba(255, 255, 255, 0.06)', margin: '0' }} />

      {/* Narrative Section vs. Live Three.js + GSAP Simulation */}
      {!isSimulating ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <div
              style={{
                fontFamily: 'var(--sts-font-mono, monospace)',
                fontSize: '10.5px',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: '#737373',
                marginBottom: '5px'
              }}
            >
              THE PROBLEM
            </div>
            <p
              style={{
                fontFamily: 'var(--sts-font-body, sans-serif)',
                fontSize: '13.5px',
                color: '#A3A3A3',
                lineHeight: 1.55,
                margin: 0
              }}
            >
              {cs.bottleneck}
            </p>
          </div>

          <div>
            <div
              style={{
                fontFamily: 'var(--sts-font-mono, monospace)',
                fontSize: '10.5px',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: '#FFFFFF',
                marginBottom: '5px'
              }}
            >
              HOW IT WORKS
            </div>
            <p
              style={{
                fontFamily: 'var(--sts-font-body, sans-serif)',
                fontSize: '13.5px',
                color: '#D4D4D4',
                lineHeight: 1.6,
                margin: 0
              }}
            >
              {cs.mechanism}
            </p>
          </div>
        </div>
      ) : (
        <div ref={terminalRef} className="sts-sim-terminal">
          {/* Subtle Three.js Particle Conduit Behind Steps */}
          <CaseStudySimCanvas status={simStatus} />

          <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="sts-sim-terminal-bar">
              <div className="sts-sim-terminal-title">
                <span className={`sts-sim-status-dot ${simStatus === 'running' ? 'pulsing' : ''}`} />
                <span>{cs.company.toUpperCase()} LIVE WALKTHROUGH</span>
              </div>
              {simStatus === 'running' ? (
                <span className="sts-sim-live-badge">RUNNING</span>
              ) : (
                <span className="sts-sim-settled-badge">DONE</span>
              )}
            </div>

            {/* Subtle Topic-Card-Style Visual Micro-Diagram */}
            <CaseStudyVisualStage
              companyId={cs.id}
              step={simStatus === 'completed' ? 3 : currentExecutingStep}
              simStatus={simStatus}
            />

            {/* Minimal 4-Step Progress Strip + Active Label */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                {cs.simulation.steps.map((st, i) => {
                  const isDone = completedSteps.includes(i);
                  const isRunningNow = simStatus === 'running' && currentExecutingStep === i;
                  return (
                    <div
                      key={st.label}
                      style={{
                        height: '3px',
                        borderRadius: '9999px',
                        background: isDone
                          ? 'rgba(255, 255, 255, 0.85)'
                          : isRunningNow
                          ? 'rgba(255, 255, 255, 0.45)'
                          : 'rgba(255, 255, 255, 0.1)',
                        transition: 'background 0.4s ease'
                      }}
                    />
                  );
                })}
              </div>
              <div
                style={{
                  fontFamily: 'var(--sts-font-mono, monospace)',
                  fontSize: '10.5px',
                  color: 'rgba(255, 255, 255, 0.68)',
                  letterSpacing: '0.02em'
                }}
              >
                {simStatus === 'completed'
                  ? cs.simulation.steps[3].label
                  : cs.simulation.steps[currentExecutingStep]?.label}
              </div>
            </div>

            {simStatus === 'completed' && (
              <div className="sts-sim-result-box">
                <div className="sts-sim-result-header">
                  <span className="sts-sim-result-badge">VERIFIED RESULT</span>
                  <div className="sts-sim-latency-badge">
                    <span className="sts-sim-latency-lbl">SPEED</span>
                    <span className="sts-sim-latency-val">
                      {displayLatency}
                      <small>{cs.simulation.latencyUnit}</small>
                    </span>
                  </div>
                </div>
                <p className="sts-sim-result-summary">{cs.simulation.outputSummary}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button
          className={`sts-sim-action-btn ${
            simStatus === 'running' ? 'running' : simStatus === 'completed' ? 'completed' : 'idle'
          }`}
          style={{ flex: 1 }}
          onClick={runSimulation}
          disabled={simStatus === 'running'}
          aria-label={
            simStatus === 'running'
              ? 'Walkthrough in progress'
              : simStatus === 'completed'
              ? 'Replay walkthrough'
              : 'Watch how it works'
          }
        >
          {simStatus === 'running' && (
            <div className="sts-sim-btn-progress-fill" style={{ width: `${progressPercent}%` }} />
          )}

          <span className="sts-sim-btn-content">
            {simStatus === 'running' ? (
              <>
                <span className="sts-sim-btn-spinner" />
                <span>
                  STEP {currentExecutingStep + 1} OF 4 ({Math.round(progressPercent)}%)
                </span>
              </>
            ) : simStatus === 'completed' ? (
              <>
                <RotateCcw size={12} />
                <span>REPLAY WALKTHROUGH</span>
              </>
            ) : (
              <>
                <Zap size={12} />
                <span>WATCH HOW IT WORKS</span>
              </>
            )}
          </span>
        </button>

        {isSimulating && simStatus !== 'running' && (
          <button
            type="button"
            onClick={resetSimulation}
            title="Close walkthrough"
            aria-label="Close walkthrough"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              color: '#FFFFFF',
              borderRadius: '8px',
              padding: '10px 12px',
              fontFamily: 'var(--sts-font-mono, monospace)',
              fontSize: '10.5px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              flexShrink: 0,
              transition: 'all 0.25s ease'
            }}
          >
            <X size={13} />
            <span>CLOSE</span>
          </button>
        )}
      </div>

      {/* Bottom Metric */}
      <div
        style={{
          marginTop: 'auto',
          paddingTop: '12px',
          borderTop: '1px solid rgba(255, 255, 255, 0.06)',
          fontFamily: 'var(--sts-font-body, sans-serif)',
          fontSize: '12.5px',
          color: '#FFFFFF',
          fontWeight: 500,
          display: 'flex',
          alignItems: 'flex-start',
          gap: '8px'
        }}
      >
        <span style={{ color: '#FFFFFF', fontSize: '13px', fontWeight: 700 }}>✓</span>
        <span>{cs.metric}</span>
      </div>
    </div>
  );
};

export const CaseStudies: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const slidesRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${y}px`);
  };

  // GSAP smooth paired slide transition
  useEffect(() => {
    if (!slidesRef.current) return;
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.to(slidesRef.current, {
      xPercent: -activeSlide * 100,
      duration: isReduced ? 0 : 0.85,
      ease: 'power2.out',
      onComplete: () => ScrollTrigger.refresh()
    });
  }, [activeSlide]);

  // GSAP entrance animation
  useEffect(() => {
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.sts-case-pair-slide',
        { opacity: isReduced ? 1 : 0, y: isReduced ? 0 : 20 },
        {
          opacity: 1,
          y: 0,
          duration: isReduced ? 0.2 : 1.0,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 86%',
            once: true
          }
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const goToSlide = (idx: number) => {
    const clamped = Math.max(0, Math.min(idx, PAIRED_SLIDES.length - 1));
    setActiveSlide(clamped);
  };

  const activePairLabel = `${PAIRED_SLIDES[activeSlide][0].company} & ${PAIRED_SLIDES[activeSlide][1].company}`;

  return (
    <section
      id="case-studies"
      ref={sectionRef}
      className="sts-section"
      style={{
        background:
          'radial-gradient(ellipse 75% 55% at 50% 48%, rgba(255, 255, 255, 0.024) 0%, transparent 72%), linear-gradient(180deg, rgba(8, 8, 8, 0) 0%, rgba(12, 12, 12, 0.42) 22%, rgba(12, 12, 12, 0.42) 78%, rgba(8, 8, 8, 0) 100%)',
        position: 'relative',
        zIndex: 10,
        paddingTop: '92px',
        paddingBottom: '92px',
        scrollMarginTop: '80px'
      }}
    >
      <div className="sts-container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
        {/* Header with 01 / 03 Paired Navigation Controls */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '24px',
            marginBottom: '40px'
          }}
        >
          <div>
            <div className="sts-eyebrow" style={{ marginBottom: '10px' }}>
              <span>REAL-WORLD EXAMPLES</span>
            </div>

            <h2
              style={{
                fontFamily: 'var(--sts-font-display, sans-serif)',
                fontSize: 'clamp(32px, 4.5vw, 44px)',
                fontWeight: 600,
                letterSpacing: '-0.035em',
                lineHeight: 1.12,
                marginBottom: '10px',
                color: '#FFFFFF'
              }}
            >
              How real systems solved it.
            </h2>

            <p
              style={{
                fontFamily: 'var(--sts-font-body, sans-serif)',
                fontSize: '15px',
                color: 'var(--sts-muted, #9CA3AF)',
                lineHeight: 1.5,
                margin: 0
              }}
            >
              Simple, step-by-step breakdowns of how everyday tech giants stay fast and reliable.
            </p>
          </div>

          {/* Paired Slide Counter & Controls */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              padding: '6px 10px',
              borderRadius: '9999px'
            }}
          >
            <span
              style={{
                fontFamily: 'var(--sts-font-mono, monospace)',
                fontSize: '12px',
                color: '#FFFFFF',
                padding: '0 6px',
                letterSpacing: '0.05em'
              }}
            >
              0{activeSlide + 1} <span style={{ color: '#525252' }}>/ 0{PAIRED_SLIDES.length}</span>
            </span>

            <div style={{ height: '14px', width: '1px', background: 'rgba(255, 255, 255, 0.1)' }} />

            <button
              type="button"
              onClick={() => goToSlide(activeSlide - 1)}
              disabled={activeSlide === 0}
              aria-label="Previous 2 case studies"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: activeSlide === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.08)',
                color: activeSlide === 0 ? '#404040' : '#FFFFFF',
                cursor: activeSlide === 0 ? 'not-allowed' : 'pointer',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                transition: 'all 0.25s ease'
              }}
            >
              ←
            </button>

            <button
              type="button"
              onClick={() => goToSlide(activeSlide + 1)}
              disabled={activeSlide >= PAIRED_SLIDES.length - 1}
              aria-label="Next 2 case studies"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background:
                  activeSlide >= PAIRED_SLIDES.length - 1 ? 'transparent' : 'rgba(255, 255, 255, 0.08)',
                color: activeSlide >= PAIRED_SLIDES.length - 1 ? '#404040' : '#FFFFFF',
                cursor: activeSlide >= PAIRED_SLIDES.length - 1 ? 'not-allowed' : 'pointer',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                transition: 'all 0.25s ease'
              }}
            >
              →
            </button>
          </div>
        </div>

        {/* 2-Column Paired Slider Viewport (2 Full Cards Visible Per Slide) */}
        <div className="sts-case-slider-viewport">
          <div ref={slidesRef} className="sts-case-slider-track">
            {PAIRED_SLIDES.map((pair, slideIdx) => (
              <div key={slideIdx} className="sts-case-pair-slide">
                {pair.map((cs) => (
                  <CaseStudyCard
                    key={cs.id}
                    cs={cs}
                    isActivePair={activeSlide === slideIdx}
                    onMouseMove={handleMouseMove}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* 3 Segmented Progress Pills (1 Per Pair) */}
        <div
          style={{
            maxWidth: '380px',
            margin: '28px auto 0 auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              width: '100%'
            }}
          >
            {PAIRED_SLIDES.map((pair, idx) => {
              const isSelected = activeSlide === idx;
              const label = `${pair[0].company} & ${pair[1].company}`;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  title={`Show ${label}`}
                  aria-label={`Show ${label}`}
                  style={{
                    flex: isSelected ? '2' : '1',
                    height: '6px',
                    borderRadius: '9999px',
                    background: isSelected ? '#FFFFFF' : 'rgba(255, 255, 255, 0.16)',
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: isSelected ? '0 0 12px rgba(255, 255, 255, 0.6)' : 'none',
                    transition: 'all 0.4s cubic-bezier(0.22, 1, 0.36, 1)'
                  }}
                />
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
              fontFamily: 'var(--sts-font-mono, monospace)',
              fontSize: '11px',
              color: '#737373',
              letterSpacing: '0.06em',
              textTransform: 'uppercase'
            }}
          >
            <span>
              SHOWING: <strong style={{ color: '#FFFFFF', fontWeight: 600 }}>{activePairLabel}</strong>
            </span>
            <span style={{ color: '#525252' }}>CLICK ARROWS OR BARS TO SWITCH</span>
          </div>
        </div>
      </div>
    </section>
  );
};
