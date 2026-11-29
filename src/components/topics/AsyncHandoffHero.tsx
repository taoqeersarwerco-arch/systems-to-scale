import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TopicData } from '../../data/topics';
import { ArrowLeft, Play, RotateCcw, Activity, ChevronDown, Check } from 'lucide-react';
import { HeroDistortionCanvas } from '../articles/HeroDistortionCanvas';
import styles from '../../styles/asyncHandoffHero.module.css';

interface AsyncHandoffHeroProps {
  topic: TopicData;
}

interface DemoTask {
  id: 'inbox' | 'travel' | 'leads';
  tabLabel: string;
  messyTitle: string;
  messyItems: string[];
  workingNote: string;
  vagueQuestion: string;
  results: Array<{ label: string; detail: string }>;
  timeSaved: string;
}

const DEMO_TASKS: DemoTask[] = [
  {
    id: 'inbox',
    tabLabel: 'Sort 84 Unread Emails',
    messyTitle: '84 Messy Unread Emails',
    messyItems: [
      'Client contract needs signature today',
      '19 receipts & software invoices',
      '62 newsletters, promos & spam'
    ],
    workingNote: 'Reading messages, filing receipts, and flagging urgent client replies...',
    vagueQuestion: '"Quick question: should I archive newsletters or keep them in a folder?" (Waiting 12h for your reply...)',
    results: [
      { label: 'Needs Your Reply', detail: '3 urgent' },
      { label: 'Filed & Handled', detail: '19 receipts' },
      { label: 'Cleaned Up', detail: '62 archived' }
    ],
    timeSaved: 'Saved 45 mins'
  },
  {
    id: 'travel',
    tabLabel: 'Book New York Trip',
    messyTitle: 'Scattered Trip Notes',
    messyItems: [
      '"Need to be in NYC Tuesday 2 PM"',
      '"Prefer hotel near Midtown, under $300"',
      '"Don’t forget airport transfer + calendar"'
    ],
    workingNote: 'Comparing flights, checking hotel ratings, and blocking travel time...',
    vagueQuestion: '"Quick question: did you want a morning flight or red-eye?" (Paused overnight...)',
    results: [
      { label: 'Flight Booked', detail: 'Tue 8:15 AM' },
      { label: 'Hotel Reserved', detail: 'Midtown · $265' },
      { label: 'Calendar Blocked', detail: 'Ready to go' }
    ],
    timeSaved: 'Saved 1.5 hrs'
  },
  {
    id: 'leads',
    tabLabel: 'Clean 400 Messy Contacts',
    messyTitle: 'Broken Spreadsheet',
    messyItems: [
      '58 duplicate names & old emails',
      'Missing company names & phone numbers',
      'Mixed formatting across 400 rows'
    ],
    workingNote: 'Removing duplicates, fixing formatting, and verifying email addresses...',
    vagueQuestion: '"Quick question: which columns should I keep in the final sheet?" (Stuck waiting...)',
    results: [
      { label: 'Verified Contacts', detail: '342 clean' },
      { label: 'Duplicates Removed', detail: '58 merged' },
      { label: 'Ready to Email', detail: '100% formatted' }
    ],
    timeSaved: 'Saved 2 hrs'
  }
];

export const AsyncHandoffHero: React.FC<AsyncHandoffHeroProps> = ({ topic }) => {
  const [selectedTaskId, setSelectedTaskId] = useState<'inbox' | 'travel' | 'leads'>('inbox');
  const [clearInstructions, setClearInstructions] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(100);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const task = DEMO_TASKS.find((t) => t.id === selectedTaskId) || DEMO_TASKS[0];

  const handleRunDemo = () => {
    if (isRunning) return;
    setProgress(10);
    setIsRunning(true);
  };

  const handleSelectTask = (id: 'inbox' | 'travel' | 'leads') => {
    setSelectedTaskId(id);
    setProgress(10);
    setIsRunning(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setProgress(0);
  };

  useEffect(() => {
    if (!isRunning) return;

    const targetMax = clearInstructions ? 100 : 50;
    if (progress >= targetMax) {
      setIsRunning(false);
      return;
    }

    const timer = setTimeout(() => {
      setProgress((prev) => Math.min(targetMax, prev + 30));
    }, 380);

    return () => clearTimeout(timer);
  }, [isRunning, progress, clearInstructions]);

  // Re-evaluate progress cleanly if user toggles Clear Instructions while already done/paused
  useEffect(() => {
    if (!isRunning && progress > 0) {
      setProgress(clearInstructions ? 100 : 50);
    }
  }, [clearInstructions, isRunning, progress]);

  const isCompleted = progress === 100;
  const isPausedVague = !clearInstructions && progress === 50 && !isRunning;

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
              See what a great assistant actually does — turning messy everyday work into finished results.
            </p>
            <p className={styles.scopeParagraph}>
              Pick a real task below and watch the assistant organize it live. Then flip <strong>Clear Instructions</strong> to see why giving context upfront prevents delays.
            </p>
          </div>

          <div className={styles.headerControls}>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={handleRunDemo}
              disabled={isRunning}
            >
              {isRunning ? (
                <>
                  <Activity size={14} className="animate-spin" />
                  <span>Working...</span>
                </>
              ) : (
                <>
                  <Play size={13} fill="#080808" />
                  <span>Delegate Task</span>
                </>
              )}
            </button>

            <button
              type="button"
              className={`${styles.pillToggle} ${clearInstructions ? styles.pillToggleActive : ''}`}
              onClick={() => setClearInstructions(!clearInstructions)}
            >
              <span className={styles.toggleDot} />
              <span>Clear Instructions: <strong>{clearInstructions ? 'ON' : 'OFF'}</strong></span>
            </button>

            <button
              type="button"
              className={styles.resetButton}
              onClick={handleReset}
              title="Clear demo"
              aria-label="Clear demo"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* Interactive Assistant Demo Workspace */}
        <div className={styles.demoCard}>
          <div className={styles.taskSelectorBar}>
            <span className={styles.selectorLabel}>Pick a task to hand off:</span>
            <div className={styles.taskTabs}>
              {DEMO_TASKS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`${styles.taskTab} ${selectedTaskId === item.id ? styles.taskTabActive : ''}`}
                  onClick={() => handleSelectTask(item.id)}
                >
                  {item.tabLabel}
                </button>
              ))}
            </div>
          </div>

          {/* 3-Part Live Transformation: Messy Input -> Assistant Working -> Finished Result */}
          <div className={styles.workspaceGrid}>
            {/* Left: Your Messy Pile */}
            <div className={styles.pane}>
              <div>
                <div className={styles.paneHeader}>
                  <span className={styles.paneTag}>Before · Your Desk</span>
                </div>
                <h2 className={styles.paneTitle}>{task.messyTitle}</h2>
              </div>

              <div className={styles.messyList}>
                {task.messyItems.map((line, i) => (
                  <div key={i} className={styles.messyItem}>
                    {line}
                  </div>
                ))}
              </div>
            </div>

            {/* Center: Assistant Working */}
            <div className={`${styles.pane} ${styles.assistantCenter} ${isRunning || isPausedVague ? styles.paneActive : ''}`}>
              <div>
                <div className={styles.paneHeader}>
                  <span className={styles.paneTag}>Virtual Assistant</span>
                  <span className={styles.paneTag}>{progress}%</span>
                </div>
                <h2 className={styles.paneTitle}>
                  {progress === 0
                    ? 'Ready for Task'
                    : isPausedVague
                    ? 'Paused — Needs Answer'
                    : isCompleted
                    ? 'Task Finished!'
                    : 'Working on It...'}
                </h2>
              </div>

              <div className={styles.progressTrack}>
                <div className={styles.progressFill} style={{ width: `${progress}%` }} />
              </div>

              <div className={`${styles.assistantBubble} ${isPausedVague ? styles.assistantBubblePaused : ''}`}>
                {progress === 0
                  ? 'Click "Delegate Task" above to watch the assistant handle this.'
                  : isPausedVague
                  ? task.vagueQuestion
                  : isCompleted
                  ? 'All done! Everything is organized and ready for your quick approval.'
                  : task.workingNote}
              </div>
            </div>

            {/* Right: Clean Deliverable */}
            <div className={`${styles.pane} ${isCompleted ? styles.paneActive : ''}`}>
              <div>
                <div className={styles.paneHeader}>
                  <span className={styles.paneTag}>After · Ready for You</span>
                </div>
                <h2 className={styles.paneTitle}>Finished Deliverable</h2>
              </div>

              <div className={styles.resultList}>
                {task.results.map((res, idx) => (
                  <div
                    key={idx}
                    className={`${styles.resultItem} ${!isCompleted ? styles.resultItemPending : ''}`}
                  >
                    <div className={styles.resultLeft}>
                      <Check size={14} color={isCompleted ? '#FFFFFF' : '#737373'} />
                      <span>{res.label}</span>
                    </div>
                    <span className={styles.resultCount}>
                      {isCompleted ? res.detail : 'Waiting...'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.summaryStrip}>
            <span className={styles.summaryText}>
              {isPausedVague
                ? 'Notice what happened: without clear instructions upfront, the assistant had to stop halfway and wait for your reply.'
                : 'With clear instructions, you hand off messy work once and come back to finished results.'}
            </span>
            <span className={styles.timeSavedBadge}>
              {isCompleted ? task.timeSaved : isPausedVague ? 'Stuck Waiting' : 'Ready'}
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
