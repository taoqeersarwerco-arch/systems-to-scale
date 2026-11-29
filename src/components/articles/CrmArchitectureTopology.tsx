import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import styles from '../../styles/crmArchitectureTopology.module.css';

interface JourneyStep {
  id: number;
  title: string;
  whatItDoes: string;
  example: string;
  speedNote: string;
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    id: 1,
    title: 'Customer Action Happens',
    whatItDoes:
      'Every interaction starts at an entry point—a website visit, an email reply, a support chat, or a Stripe payment.',
    example: 'Alex at Acme Global tries to pay their annual invoice, and the card declines.',
    speedNote: 'Captured immediately'
  },
  {
    id: 2,
    title: 'Live Signal Capture',
    whatItDoes:
      'Instead of waiting until midnight, an instant message (webhook) catches the event and checks that the data format is clean.',
    example: 'Stripe sends a "payment.failed" notice with Alex’s email and customer ID.',
    speedNote: 'Under 15 milliseconds'
  },
  {
    id: 3,
    title: 'Profile Matching (Identity)',
    whatItDoes:
      'The CRM matches the incoming email or ID to the right person and company so it never creates a messy duplicate.',
    example: 'Matched to Alex Rivera -> Acme Global (99% exact email + billing ID match).',
    speedNote: 'Under 35 milliseconds'
  },
  {
    id: 4,
    title: 'Official Record Updated',
    whatItDoes:
      'The CRM updates the official Account & Billing status safely so everyone in Sales and Support sees the same truth.',
    example: 'Acme Global’s status changes to "Payment Past Due" and logs on the timeline.',
    speedNote: 'Saved permanently'
  },
  {
    id: 5,
    title: 'Analytics & Risk Check',
    whatItDoes:
      'A connected data warehouse combines this event with product usage history to calculate overall account health and churn risk.',
    example: 'Warehouse sees weekly team logins also dropped 34% -> flags High Renewal Risk.',
    speedNote: 'Synced back safely'
  },
  {
    id: 6,
    title: 'Team Alert & Action',
    whatItDoes:
      'The CRM’s action engine pushes the right task to the right person—before the customer decides to leave.',
    example: 'Account Manager gets an urgent task + Support puts Acme at #1 in the queue.',
    speedNote: 'Total time: under 1 second'
  }
];

interface CrmArchitectureTopologyProps {
  rawAscii?: string;
}

export const CrmArchitectureTopology: React.FC<CrmArchitectureTopologyProps> = () => {
  const [activeStep, setActiveStep] = useState<number>(1);
  const current = JOURNEY_STEPS.find((s) => s.id === activeStep) || JOURNEY_STEPS[0];

  const handleNextStep = () => {
    setActiveStep((prev) => (prev >= 6 ? 1 : prev + 1));
  };

  return (
    <div className={styles.journeyWrapper}>
      <div className={styles.journeyHeader}>
        <div className={styles.journeyHeadingGroup}>
          <h3 className={styles.journeyTitle}>
            Follow One Real Event Through All 6 Steps
          </h3>
          <p className={styles.journeySub}>
            Everything is visible below for easy note-taking—click Next Step to trace a failed payment from click to alert.
          </p>
        </div>

        <button type="button" className={styles.traceBtn} onClick={handleNextStep}>
          <span>{activeStep === 6 ? 'Restart Trace (Step 1)' : `Next: Step ${activeStep + 1}`}</span>
          <ArrowRight size={13} />
        </button>
      </div>

      {/* Live Traced Step Summary */}
      <div className={styles.traceBanner}>
        <div>
          <div className={styles.traceBannerLabel}>
            Active Trace · Step {current.id} of 6 ({current.speedNote})
          </div>
          <div className={styles.traceBannerText}>{current.example}</div>
        </div>
      </div>

      {/* All 6 Steps Open & Readable at a Glance */}
      <div className={styles.stepsGrid}>
        {JOURNEY_STEPS.map((step) => {
          const isActive = step.id === activeStep;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setActiveStep(step.id)}
              className={`${styles.stepCard} ${isActive ? styles.stepCardActive : ''}`}
            >
              <div className={styles.stepTop}>
                <span className={styles.stepBadge}>Step {step.id}</span>
                <span className={styles.stepTitle}>{step.title}</span>
              </div>

              <p className={styles.stepPlain}>{step.whatItDoes}</p>

              <div className={styles.stepExample}>
                <span className={styles.stepExampleLabel}>Real-World Example</span>
                {step.example}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
