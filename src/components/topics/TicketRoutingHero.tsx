import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TopicData } from '../../data/topics';
import { ArrowLeft, ArrowRight, Play, RotateCcw, Activity, ChevronDown } from 'lucide-react';
import { HeroDistortionCanvas } from '../articles/HeroDistortionCanvas';
import styles from '../../styles/ticketRoutingHero.module.css';

interface TicketRoutingHeroProps {
  topic: TopicData;
}

interface SupportScenario {
  id: string;
  sender: string;
  plan: string;
  tag: string;
  isUrgent: boolean;
  message: string;
  historyContext: string;
  urgencyCheck: string;
  aiCheck: string;
  routedToAiOn: string;
  routedToAiOff: string;
  speedAiOn: string;
  speedAiOff: string;
  happinessAiOn: string;
  happinessAiOff: string;
  explainAiOn: string;
  explainAiOff: string;
}

const SCENARIOS: SupportScenario[] = [
  {
    id: 'faq',
    sender: 'Maya Lin',
    plan: 'Starter ($29/mo)',
    tag: 'Routine',
    isUrgent: false,
    message: '"Where can I download my October receipt?"',
    historyContext: 'Visited Billing page 2 mins ago · Paid Oct 1',
    urgencyCheck: 'Low urgency — simple billing question',
    aiCheck: 'Match found in Help Center',
    routedToAiOn: 'Answered Automatically by AI',
    routedToAiOff: 'Added to Human Inbox (#4)',
    speedAiOn: '4 sec',
    speedAiOff: '45 min',
    happinessAiOn: '96%',
    happinessAiOff: '74%',
    explainAiOn: 'AI sent her the exact PDF link immediately, freeing human agents for real problems.',
    explainAiOff: 'Without AI, she waits 45 minutes in line for a link she could get in 4 seconds.'
  },
  {
    id: 'team',
    sender: 'David Park',
    plan: 'Pro ($199/mo)',
    tag: 'Technical',
    isUrgent: false,
    message: '"Team invite email is not arriving for our new hire."',
    historyContext: '14 active seats · 2 solved chats last year',
    urgencyCheck: 'Medium urgency — needs account check',
    aiCheck: 'Too complex for AI — needs human tool access',
    routedToAiOn: 'Sent to Account Specialist',
    routedToAiOff: 'Stuck behind FAQ messages',
    speedAiOn: '6 min',
    speedAiOff: '52 min',
    happinessAiOn: '92%',
    happinessAiOff: '68%',
    explainAiOn: 'AI cleared the routine questions first, so a specialist fixed David’s email logs in 6 minutes.',
    explainAiOff: 'Specialist is buried under receipt requests, delaying David by almost an hour.'
  },
  {
    id: 'outage',
    sender: 'Elena Vance',
    plan: 'Business ($1,200/mo)',
    tag: 'Urgent',
    isUrgent: true,
    message: '"Our checkout page is broken for all buyers right now!"',
    historyContext: '5 failed checkout alerts · VIP account (2 yrs)',
    urgencyCheck: 'Critical — losing sales every minute',
    aiCheck: 'Bypass AI — escalate immediately',
    routedToAiOn: 'Escalated to Senior Engineer (#1)',
    routedToAiOff: 'Waiting in arrival order (#3)',
    speedAiOn: '2 min',
    speedAiOff: '38 min',
    happinessAiOn: '95%',
    happinessAiOff: '41%',
    explainAiOn: 'Smart routing spotted the VIP + checkout error and alerted an engineer in 2 minutes.',
    explainAiOff: 'Treated like a normal message — Elena lost 38 minutes of sales waiting in line.'
  }
];

export const TicketRoutingHero: React.FC<TicketRoutingHeroProps> = ({ topic }) => {
  const [selectedId, setSelectedId] = useState<string>('outage');
  const [aiEnabled, setAiEnabled] = useState<boolean>(true);
  const [activeStage, setActiveStage] = useState<1 | 2 | 3>(3);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const scenario = SCENARIOS.find((s) => s.id === selectedId) || SCENARIOS[2];

  const handleRunFlow = () => {
    if (isPlaying) return;
    setActiveStage(1);
    setIsPlaying(true);
  };

  const handleSelectScenario = (id: string) => {
    setSelectedId(id);
    setIsPlaying(false);
    setActiveStage(1);
    setTimeout(() => setActiveStage(2), 250);
    setTimeout(() => setActiveStage(3), 550);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setSelectedId('outage');
    setAiEnabled(true);
    setActiveStage(3);
  };

  useEffect(() => {
    if (!isPlaying) return;
    if (activeStage >= 3) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setActiveStage((prev) => (prev < 3 ? ((prev + 1) as 1 | 2 | 3) : 3));
    }, 650);

    return () => clearTimeout(timer);
  }, [isPlaying, activeStage]);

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
        {/* Clean Breadcrumb */}
        <div className={styles.breadcrumbRow}>
          <Link to="/topics" className={styles.breadcrumbLink} title="Return to All Topics">
            <ArrowLeft size={14} />
            <span>All Topics</span>
          </Link>
        </div>

        {/* Wide Header Row */}
        <div className={styles.headerRow}>
          <div className={styles.headerText}>
            <h1 className={styles.headline}>{topic.name}</h1>
            <p className={styles.hookText}>
              How modern support systems turn messy messages into fast, accurate answers — without making urgent customers wait.
            </p>
            <p className={styles.scopeParagraph}>
              Pick any customer message in Stage 1 and toggle the Smart Assistant to see how routing changes response speed and customer happiness.
            </p>
          </div>

          <div className={styles.headerControls}>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={handleRunFlow}
              disabled={isPlaying}
            >
              {isPlaying ? (
                <>
                  <Activity size={14} className="animate-spin" />
                  <span>Routing...</span>
                </>
              ) : (
                <>
                  <Play size={13} fill="#080808" />
                  <span>Trace Message</span>
                </>
              )}
            </button>

            <button
              type="button"
              className={`${styles.pillToggle} ${aiEnabled ? styles.pillToggleActive : ''}`}
              onClick={() => setAiEnabled(!aiEnabled)}
            >
              <span className={styles.toggleDot} />
              <span>Smart Routing &amp; AI: <strong>{aiEnabled ? 'ON' : 'OFF'}</strong></span>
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
        </div>

        {/* Sophisticated 3-Stage Visual Pipeline */}
        <div className={styles.pipelineCard}>
          <div className={styles.pipelineStages}>
            {/* STAGE 1: Incoming Customer Messages */}
            <div className={`${styles.stageBox} ${activeStage >= 1 ? styles.stageBoxActive : ''}`}>
              <div className={styles.stageHeader}>
                <span className={styles.stageStepPill}>Stage 1</span>
                <h2 className={styles.stageTitle}>Pick a Message</h2>
              </div>

              <div className={styles.msgList}>
                {SCENARIOS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectScenario(item.id)}
                    className={`${styles.msgBtn} ${selectedId === item.id ? styles.msgBtnSelected : ''}`}
                  >
                    <div className={styles.msgTop}>
                      <span className={styles.msgSender}>{item.sender} · {item.plan}</span>
                      <span className={`${styles.msgTag} ${item.isUrgent ? styles.msgTagUrgent : ''}`}>
                        {item.tag}
                      </span>
                    </div>
                    <p className={styles.msgText}>{item.message}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className={`${styles.connectorArrow} ${activeStage >= 2 ? styles.connectorArrowActive : ''}`} aria-hidden="true">
              <ArrowRight size={18} />
            </div>

            {/* STAGE 2: Smart Check & Customer Context */}
            <div className={`${styles.stageBox} ${activeStage >= 2 ? styles.stageBoxActive : ''}`}>
              <div className={styles.stageHeader}>
                <span className={styles.stageStepPill}>Stage 2</span>
                <h2 className={styles.stageTitle}>Smart Check</h2>
              </div>

              <div className={styles.checkList}>
                <div className={styles.checkRow}>
                  <div className={styles.checkLabel}>1. Pulls Customer Profile</div>
                  <div className={styles.checkValue}>
                    {activeStage >= 2 ? scenario.historyContext : 'Waiting...'}
                  </div>
                </div>

                <div className={styles.checkRow}>
                  <div className={styles.checkLabel}>2. Checks How Urgent It Is</div>
                  <div className={styles.checkValue}>
                    {activeStage >= 2
                      ? aiEnabled
                        ? scenario.urgencyCheck
                        : 'Skipped — handled in arrival order'
                      : 'Waiting...'}
                  </div>
                </div>

                <div className={styles.checkRow}>
                  <div className={styles.checkLabel}>3. Can AI Solve It Safely?</div>
                  <div className={styles.checkValue}>
                    {activeStage >= 2
                      ? aiEnabled
                        ? scenario.aiCheck
                        : 'AI turned OFF — sent to general queue'
                      : 'Waiting...'}
                  </div>
                </div>
              </div>
            </div>

            <div className={`${styles.connectorArrow} ${activeStage >= 3 ? styles.connectorArrowActive : ''}`} aria-hidden="true">
              <ArrowRight size={18} />
            </div>

            {/* STAGE 3: Outcome & Measurable Performance */}
            <div className={`${styles.stageBox} ${activeStage === 3 ? styles.stageBoxActive : ''}`}>
              <div className={styles.stageHeader}>
                <span className={styles.stageStepPill}>Stage 3</span>
                <h2 className={styles.stageTitle}>Outcome &amp; Speed</h2>
              </div>

              <div className={styles.outcomeBox}>
                <div className={styles.outcomeDestination}>
                  <div className={styles.outcomeDestLabel}>Handled By</div>
                  <div className={styles.outcomeDestVal}>
                    {activeStage >= 3
                      ? aiEnabled
                        ? scenario.routedToAiOn
                        : scenario.routedToAiOff
                      : 'Routing...'}
                  </div>
                </div>

                <div className={styles.perfGrid}>
                  <div className={styles.perfTile}>
                    <div className={styles.perfNum}>
                      {activeStage >= 3 ? (aiEnabled ? scenario.speedAiOn : scenario.speedAiOff) : '—'}
                    </div>
                    <div className={styles.perfLabel}>Reply Speed</div>
                  </div>
                  <div className={styles.perfTile}>
                    <div className={styles.perfNum}>
                      {activeStage >= 3 ? (aiEnabled ? scenario.happinessAiOn : scenario.happinessAiOff) : '—'}
                    </div>
                    <div className={styles.perfLabel}>Customer Happy</div>
                  </div>
                </div>

                <p className={styles.outcomeExplain}>
                  {activeStage >= 3
                    ? aiEnabled
                      ? scenario.explainAiOn
                      : scenario.explainAiOff
                    : 'Tracing customer profile and urgency...'}
                </p>
              </div>
            </div>
          </div>

          <div className={styles.summaryStrip}>
            <span className={styles.summaryText}>
              {aiEnabled
                ? 'With Smart Routing ON: Simple questions get instant AI answers, so urgent problems reach humans in minutes.'
                : 'With Smart Routing OFF: Every message waits in the same slow line regardless of urgency.'}
            </span>
            <span className={styles.summaryPill}>
              {aiEnabled ? 'Fast Triage Active' : 'Slow First-Come Queue'}
            </span>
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
