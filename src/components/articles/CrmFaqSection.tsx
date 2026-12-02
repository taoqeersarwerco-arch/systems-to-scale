import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import styles from '../../styles/crmFaqSection.module.css';

export interface FaqItem {
  question: string;
  answer: string;
  category: 'Architecture' | 'Data & Sync' | 'AI & Rollout';
}

export const CRM_FAQ_ITEMS: FaqItem[] = [
  {
    category: 'Architecture',
    question: 'How does an enterprise CRM actually work under the hood?',
    answer:
      'An enterprise CRM operates as two connected engines: a System of Record that stores locked customer facts (accounts, contacts, deals, contracts) and a real-time Action Engine that listens to website visits, emails, billing alerts, and support tickets. It stitches incoming signals to one Golden Profile and triggers alerts or priority routing in under a second.'
  },
  {
    category: 'Architecture',
    question: 'What is the difference between a CRM, an ERP, and a CDP?',
    answer:
      'A CRM manages front-office relationships, sales pipelines, and support tickets. An ERP (Enterprise Resource Planning) manages back-office operations like accounting, inventory, and invoicing. A CDP (Customer Data Platform) collects raw clickstreams and behavioral events, stitches anonymous-to-known identities, and feeds unified customer profiles into the CRM.'
  },
  {
    category: 'Architecture',
    question: 'Do you still need a CRM if you already have an ERP?',
    answer:
      'Yes. While ERPs store basic customer billing records, they are built for double-entry accounting and fulfillment—not for tracking multi-stage sales deals, email threads, or support SLAs. Most enterprises connect both systems so a closed deal in the CRM automatically creates an invoice in the ERP.'
  },
  {
    category: 'Architecture',
    question: 'What are the core objects in an enterprise CRM data model?',
    answer:
      'An enterprise CRM data model centers on five core objects: Accounts (companies), Contacts (individual people), Leads (unqualified inbound interest), Opportunities (active revenue deals), and Cases (support tickets). Large teams also add custom objects like Subscriptions, Licenses, or Service Contracts linked directly to each Account.'
  },
  {
    category: 'Architecture',
    question: 'What is the difference between operational, analytical, and collaborative CRM?',
    answer:
      'Operational CRM automates day-to-day workflows like lead routing, email follow-ups, and ticket queues. Analytical CRM mines historical data—usually inside a cloud data warehouse—to predict churn and Lifetime Value. Collaborative CRM shares those unified notes and alerts across sales, marketing, and support so customers never repeat themselves.'
  },
  {
    category: 'Data & Sync',
    question: 'How does an enterprise CRM prevent duplicate customer records?',
    answer:
      'Modern CRMs prevent duplicates using a two-step Identity Resolution engine. First, it links records with 100% certainty using exact keys like verified email addresses, phone numbers, or Stripe customer IDs. Second, it checks company name and domain similarity—auto-merging 95%+ matches while sending gray-area matches to a human review queue.'
  },
  {
    category: 'Data & Sync',
    question: 'What is Reverse ETL in CRM architecture, and why is it used?',
    answer:
      'Reverse ETL syncs calculated insights—such as churn risk scores, product usage drops, or Customer Lifetime Value—from a cloud data warehouse (like Snowflake or BigQuery) back into frontline CRM fields. Keeping heavy analytics outside the CRM database ensures rep screens load fast while surfacing live AI signals.'
  },
  {
    category: 'AI & Rollout',
    question: 'How does AI integrate into modern enterprise CRM systems?',
    answer:
      'Modern CRMs use AI in three practical ways: summarizing calls and auto-logging meeting notes so reps save 6+ hours a week, scoring leads and predicting renewal risk from product usage patterns, and deflecting routine support questions while escalating urgent VIP issues straight to senior engineers.'
  }
];

export const AGENTIC_CRM_FAQ_ITEMS: FaqItem[] = [
  {
    category: 'AI & Rollout',
    question: 'What is agentic AI in a CRM?',
    answer:
      'Agentic AI in a CRM refers to autonomous software agents that do more than draft text—they plan multi-step workflows, read live customer and billing records, update deal stages, and trigger actions under permission guardrails.'
  },
  {
    category: 'AI & Rollout',
    question: 'What is the difference between a CRM copilot and an AI agent?',
    answer:
      'A CRM copilot assists a human rep by summarizing calls or drafting emails for the rep to send. An AI agent executes tasks independently—checking invoices, updating fields, routing tickets, and escalating edge cases automatically.'
  },
  {
    category: 'AI & Rollout',
    question: 'Why do over 40% of agentic AI CRM projects fail?',
    answer:
      'Most agentic AI deployments fail because of dirty CRM data, rising operational costs, unclear ROI, and missing permission guardrails. Without live API access, bots stall at ~30% resolution; without human-in-the-loop controls, they risk unintended database edits.'
  },
  {
    category: 'Architecture',
    question: 'How do live CRM and billing APIs improve AI resolution rates?',
    answer:
      'Static help-center bots plateau around 30% resolution because they cannot inspect customer-specific state. Connecting an AI agent to live CRM, billing, and order APIs raises end-to-end resolution to 70–80%, with roughly 22% still escalating cleanly to humans.'
  },
  {
    category: 'Data & Sync',
    question: 'What guardrails do AI agents need inside a CRM?',
    answer:
      'Production CRM agents need three core guardrails: scoped least-privilege permissions (separating safe reads from restricted writes), a deterministic policy gate that enforces dollar and discount caps, and a human-in-the-loop approval queue for high-risk actions.'
  },
  {
    category: 'AI & Rollout',
    question: 'Do CRM AI agents replace human customer support reps?',
    answer:
      'No. Even deeply integrated CRM AI agents escalate roughly 22% of complex or sensitive cases to human specialists. Instead of replacing teams, AI agents handle repetitive lookups and routine requests while humans focus on high-value relationships and edge cases.'
  }
];

export const CDP_IDENTITY_FAQ_ITEMS: FaqItem[] = [
  {
    category: 'Architecture',
    question: 'What is a Golden Customer Record in CRM identity resolution?',
    answer:
      'A Golden Customer Record is the single, authoritative customer profile created by stitching together fragmented touchpoints—such as anonymous website cookies, marketing emails, Stripe billing records, and support tickets—while using survivorship rules to resolve conflicting fields.'
  },
  {
    category: 'Data & Sync',
    question: 'What is the difference between deterministic and probabilistic identity resolution?',
    answer:
      'Deterministic matching links records using 100% exact shared identifiers like verified email addresses, user IDs, or Stripe customer IDs. Probabilistic (or fuzzy) matching uses statistical scoring and string similarity like Jaro-Winkler to catch typos, personal emails, and anonymous sessions.'
  },
  {
    category: 'Data & Sync',
    question: 'What is transitive graph contamination in a CDP or CRM?',
    answer:
      'Transitive graph contamination happens when a loose fuzzy-matching rule accidentally merges two unrelated customers (for example, "Acme Global Inc." and "Acme Global Ltd."). Once they share one Golden ID, all future deterministic invoices and support tickets for both companies leak into the same corrupted profile.'
  },
  {
    category: 'Architecture',
    question: 'How do survivorship rules work when CRM and billing systems disagree?',
    answer:
      'Survivorship rules assign one clear authoritative owner to every field on the Golden Record. For example, Finance and Stripe Billing always win on tax IDs and invoice addresses, Sales reps win on buying champions, and Product telemetry wins on active seat counts.'
  },
  {
    category: 'Data & Sync',
    question: 'How much do duplicate CRM records and data decay actually cost?',
    answer:
      'B2B contact data decays at roughly 2.1% per month (22.5%–30% per year), and unmanaged CRMs typically carry a 10%–30% duplicate rate. Cleaning a single duplicate record costs upwards of $96 in wasted admin time, while Gartner estimates poor data quality costs enterprises $12.9 million annually.'
  },
  {
    category: 'AI & Rollout',
    question: 'Should we use a packaged SaaS CDP or a warehouse-native identity graph?',
    answer:
      'Packaged SaaS CDPs (like Salesforce Data Cloud or Twilio Segment) are ideal for fast, out-of-the-box real-time event stitching. Warehouse-native composable CDPs (built on Snowflake or BigQuery) are ideal when you want full SQL/ML control over matching logic without duplicating customer data into another vendor silo.'
  }
];

export const SFA_PIPELINE_FAQ_ITEMS: FaqItem[] = [
  {
    category: 'Architecture',
    question: 'What is Sales Force Automation (SFA) inside a CRM?',
    answer:
      'Sales Force Automation (SFA) is the operational state machine inside a CRM that automates lead scoring, opportunity stage transitions, buying-committee tracking, and CPQ quote approvals so deals progress predictably from inbound signal to closed revenue.'
  },
  {
    category: 'Data & Sync',
    question: 'How is CRM pipeline velocity calculated, and what lever matters most?',
    answer:
      'Pipeline Velocity equals (Qualified Opportunities × Average Deal Size × Win Rate) ÷ Sales Cycle Length in Days. Because Sales Cycle Length sits in the denominator, removing 10 days of internal quoting or handoff delay on a 50-day cycle boosts daily revenue velocity by +25% immediately.'
  },
  {
    category: 'Data & Sync',
    question: 'Why do over a third of sales reps ignore MQL lead scores?',
    answer:
      'Reps abandon MQL queues when 1D vanity scoring awards points for bot link clicks or 6-month-old ebook downloads with zero time decay. Separating ICP Fit (Grade A–D) from exponential half-life decayed intent eliminates false positives and restores rep trust.'
  },
  {
    category: 'Architecture',
    question: 'What is a Buying Committee Graph in enterprise SFA?',
    answer:
      'Because modern B2B deals involve 6 to 10 decision-makers across Finance, Legal, Security, and Operations, a Buying Committee Graph maps each required stakeholder role directly onto the Opportunity and enforces Stage-Exit Gates before a deal can advance to Commit.'
  },
  {
    category: 'AI & Rollout',
    question: 'How do automated CPQ policy gates accelerate deal velocity?',
    answer:
      'Automated CPQ policy gates validate custom pricing and discounts against pre-approved VP margin rules in under a second—eliminating 10 to 12 days of manual Finance email approvals while keeping out-of-band exceptions routed to human reviewers.'
  },
  {
    category: 'AI & Rollout',
    question: 'What MQL-to-Opportunity conversion rate indicates a healthy scoring model?',
    answer:
      'While average B2B lead-to-opportunity conversion sits between 10% and 30%, dropping below 10% is a mathematical signal that your scoring threshold is too low or inflated by vanity metrics and missing time decay.'
  }
];

interface CrmFaqSectionProps {
  items?: FaqItem[];
  heading?: string;
}

export const CrmFaqSection: React.FC<CrmFaqSectionProps> = ({
  items = CRM_FAQ_ITEMS,
  heading = 'Frequently Asked Questions About Enterprise CRM'
}) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [filter, setFilter] = useState<'All' | 'Architecture' | 'Data & Sync' | 'AI & Rollout'>('All');

  const visibleItems =
    filter === 'All' ? items : items.filter((item) => item.category === filter);

  return (
    <section id="faq" className={styles.faqSection} aria-label="Frequently Asked Questions">
      <div className={styles.faqHeader}>
        <div>
          <h2 className={styles.faqTitle}>{heading}</h2>
          <p className={styles.faqSubtitle}>
            Direct, scannable answers to the most searched questions about CRM architecture, data models, and integrations.
          </p>
        </div>

        <div className={styles.controlsRow}>
          {(['All', 'Architecture', 'Data & Sync', 'AI & Rollout'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setFilter(cat);
                setOpenIdx(0);
              }}
              className={`${styles.filterPill} ${filter === cat ? styles.filterPillActive : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.faqList}>
        {visibleItems.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <article
              key={item.question}
              className={`${styles.faqCard} ${isOpen ? styles.faqCardOpen : ''}`}
            >
              <button
                type="button"
                className={styles.faqTrigger}
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                aria-expanded={isOpen}
              >
                <div className={styles.faqLeft}>
                  <span className={styles.numCircle}>0{idx + 1}</span>
                  <h3 className={styles.questionText}>{item.question}</h3>
                </div>
                <span className={styles.iconCircle} aria-hidden="true">
                  <ChevronDown size={16} />
                </span>
              </button>

              {/* Answer remains in DOM for full SERP/PAA indexing */}
              <div className={`${styles.answerCollapse} ${isOpen ? styles.answerCollapseOpen : ''}`}>
                <div className={styles.answerInner}>
                  <p className={styles.answerBody}>{item.answer}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
