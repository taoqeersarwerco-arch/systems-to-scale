import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { TopicData } from '../../data/topics';
import { ArrowLeft, ArrowUpDown, Plus, RotateCcw, ChevronDown } from 'lucide-react';
import { HeroDistortionCanvas } from '../articles/HeroDistortionCanvas';
import styles from '../../styles/ticketRoutingHero.module.css';

interface TicketRoutingHeroProps {
  topic: TopicData;
}

interface SupportMessage {
  id: string;
  customer: string;
  plan: string;
  subject: string;
  urgencyScore: number;
  urgencyLabel: string;
  routeNormal: string;
  routeAi: string;
  isSimpleFaq: boolean;
  websiteInfo: string;
  billingInfo: string;
  historyInfo: string;
}

const INITIAL_MESSAGES: SupportMessage[] = [
  {
    id: 'm1',
    customer: 'Maya Lin',
    plan: 'Starter ($29/mo)',
    subject: 'Where can I download my October receipt?',
    urgencyScore: 15,
    urgencyLabel: 'Routine',
    routeNormal: 'Waiting for agent',
    routeAi: 'Answered instantly by AI',
    isSimpleFaq: true,
    websiteInfo: 'Visited Billing FAQ 2m ago',
    billingInfo: 'Paid Oct 1 · $29',
    historyInfo: '1st message this month'
  },
  {
    id: 'm2',
    customer: 'David Park',
    plan: 'Pro ($199/mo)',
    subject: 'Team invite email not arriving for new hire',
    urgencyScore: 55,
    urgencyLabel: 'Medium',
    routeNormal: 'Waiting for agent',
    routeAi: 'Sent to Support Specialist',
    isSimpleFaq: false,
    websiteInfo: 'On Team Settings page',
    billingInfo: 'Paid · 14 active seats',
    historyInfo: '2 past solved chats'
  },
  {
    id: 'm3',
    customer: 'Elena Vance',
    plan: 'Business ($1,200/mo)',
    subject: 'Checkout page showing error for all our buyers right now',
    urgencyScore: 95,
    urgencyLabel: 'Urgent',
    routeNormal: 'Waiting for agent',
    routeAi: 'Escalated to Senior Engineer',
    isSimpleFaq: false,
    websiteInfo: '5 failed checkout alerts',
    billingInfo: 'VIP Account · 2 yrs',
    historyInfo: 'Zero past issues'
  }
];

const URGENT_INJECTION: SupportMessage = {
  id: 'm4',
  customer: 'Marcus Reed',
  plan: 'Business ($950/mo)',
  subject: 'Locked out of account 10 minutes before live client demo',
  urgencyScore: 99,
  urgencyLabel: 'Critical',
  routeNormal: 'Waiting for agent',
  routeAi: 'Instant Priority Escalation',
  isSimpleFaq: false,
  websiteInfo: '3 failed login attempts',
  billingInfo: 'Annual Plan · Active',
  historyInfo: 'Replied in 4m last time'
};

export const TicketRoutingHero: React.FC<TicketRoutingHeroProps> = ({ topic }) => {
  const [messages, setMessages] = useState<SupportMessage[]>(INITIAL_MESSAGES);
  const [isSortedByUrgency, setIsSortedByUrgency] = useState<boolean>(false);
  const [aiAutoAnswer, setAiAutoAnswer] = useState<boolean>(true);
  const [hasAddedUrgent, setHasAddedUrgent] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string>('m3');

  const handleSort = () => {
    setIsSortedByUrgency(true);
  };

  const handleAddUrgent = () => {
    if (hasAddedUrgent) return;
    setMessages((prev) => [...prev, URGENT_INJECTION]);
    setHasAddedUrgent(true);
    setSelectedId('m4');
  };

  const handleReset = () => {
    setMessages(INITIAL_MESSAGES);
    setIsSortedByUrgency(false);
    setAiAutoAnswer(true);
    setHasAddedUrgent(false);
    setSelectedId('m3');
  };

  const displayedMessages = isSortedByUrgency
    ? [...messages].sort((a, b) => b.urgencyScore - a.urgencyScore)
    : messages;

  const selectedCustomer =
    displayedMessages.find((m) => m.id === selectedId) || displayedMessages[0];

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

        {/* Top Split: Editorial Header + Connected Customer Memory Card */}
        <div className={styles.topGrid}>
          <div>
            <h1 className={styles.headline}>{topic.name}</h1>
            <p className={styles.hookText}>
              How support teams turn messy messages into one clear customer profile — and answer urgent problems first.
            </p>
            <p className={styles.scopeParagraph}>
              Good customer service isn&apos;t just answering in the order messages arrive. Click <strong>Sort by Urgency</strong> or click any customer below to see how smart support tools organize chaos.
            </p>

            <div className={styles.controlsRow}>
              <button type="button" className={styles.primaryBtn} onClick={handleSort}>
                <ArrowUpDown size={14} />
                <span>{isSortedByUrgency ? 'Sorted by Urgency' : 'Sort by Urgency'}</span>
              </button>

              <button
                type="button"
                className={`${styles.pillToggle} ${aiAutoAnswer ? styles.pillToggleActive : ''}`}
                onClick={() => setAiAutoAnswer(!aiAutoAnswer)}
              >
                <span className={styles.toggleDot} />
                <span>AI Auto-Answer: <strong>{aiAutoAnswer ? 'ON' : 'OFF'}</strong></span>
              </button>

              <button
                type="button"
                className={styles.pillToggle}
                onClick={handleAddUrgent}
                disabled={hasAddedUrgent}
              >
                <Plus size={13} />
                <span>Add Urgent Message</span>
              </button>

              <button
                type="button"
                className={styles.resetButton}
                onClick={handleReset}
                title="Reset inbox"
                aria-label="Reset inbox"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>

          {/* Connected Customer Memory Preview (Updates as you click any row!) */}
          <aside className={styles.profileCard} aria-label="Connected customer profile">
            <div className={styles.profileLabel}>Connected Customer Profile (Click a row below)</div>
            <div className={styles.profileNameRow}>
              <span className={styles.profileName}>{selectedCustomer.customer}</span>
              <span className={styles.profilePlan}>{selectedCustomer.plan}</span>
            </div>
            <div className={styles.profileSources}>
              <div className={styles.sourceChip}>
                <div className={styles.sourceTitle}>Website Activity</div>
                <div className={styles.sourceVal}>{selectedCustomer.websiteInfo}</div>
              </div>
              <div className={styles.sourceChip}>
                <div className={styles.sourceTitle}>Billing Status</div>
                <div className={styles.sourceVal}>{selectedCustomer.billingInfo}</div>
              </div>
              <div className={styles.sourceChip}>
                <div className={styles.sourceTitle}>Past Support</div>
                <div className={styles.sourceVal}>{selectedCustomer.historyInfo}</div>
              </div>
            </div>
          </aside>
        </div>

        {/* Live Smart Support Inbox */}
        <div className={styles.inboxCard}>
          <div className={styles.inboxHeader}>
            <h2 className={styles.inboxTitle}>Live Support Inbox</h2>
            <span className={styles.inboxStatus}>
              {isSortedByUrgency
                ? 'Sorted automatically: Urgent issues moved to #1, routine questions handled by AI.'
                : 'Currently in arrival order — notice the urgent checkout outage is stuck at the bottom.'}
            </span>
          </div>

          <div className={styles.ticketList}>
            {displayedMessages.map((msg, idx) => {
              const isResolvedByAi = aiAutoAnswer && msg.isSimpleFaq && isSortedByUrgency;
              const isTopUrgent = msg.urgencyScore >= 90;
              return (
                <div
                  key={msg.id}
                  onClick={() => setSelectedId(msg.id)}
                  className={`${styles.ticketRow} ${selectedId === msg.id ? styles.ticketRowSelected : ''} ${
                    isResolvedByAi ? styles.ticketRowResolved : ''
                  }`}
                >
                  <span className={`${styles.ticketRank} ${idx === 0 && isSortedByUrgency ? styles.ticketRankTop : ''}`}>
                    #{idx + 1}
                  </span>

                  <div>
                    <h3 className={styles.ticketSubject}>{msg.subject}</h3>
                    <div className={styles.ticketMeta}>
                      {msg.customer} · {msg.plan}
                    </div>
                  </div>

                  <div className={styles.ticketRoute}>
                    {isSortedByUrgency && aiAutoAnswer ? msg.routeAi : msg.routeNormal}
                  </div>

                  <span className={`${styles.urgencyBadge} ${isTopUrgent ? styles.urgencyBadgeHigh : ''}`}>
                    {msg.urgencyLabel}
                  </span>
                </div>
              );
            })}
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
