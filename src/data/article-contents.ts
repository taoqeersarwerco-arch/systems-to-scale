// ============================================================================
// Systems to Scale — Authoritative Article Content Registry
// Technical deep-dives researched against production RFC specs & enterprise architectures
// ============================================================================

export interface ArticleTable {
  headers: string[];
  rows: string[][];
}

export interface ArticleSection {
  badge?: string;
  title: string;
  content: string[];
  subsections?: Array<{
    title: string;
    content: string[];
  }>;
  diagramTitle?: string;
  diagramAscii?: string;
  table?: ArticleTable;
  codeBlock?: {
    language: string;
    title: string;
    code: string;
  };
  formula?: {
    expression: string;
    explanation: string;
  };
  callout?: {
    type: 'note' | 'warning' | 'tip';
    title: string;
    text: string;
  };
}

export interface DetailedArticleContent {
  slug: string;
  answerIsland: string;
  keyTakeaways: string[];
  sections: ArticleSection[];
}

export const ARTICLE_CONTENTS: Record<string, DetailedArticleContent> = {
  'how-enterprise-crm-works': {
    slug: 'how-enterprise-crm-works',
    answerIsland:
      'An enterprise CRM is not just a shared address book—it is a live customer operating system. Under the hood, it does two jobs at once: it keeps a rock-solid vault of customer records (companies, contacts, deals, contracts) and runs a real-time action engine that listens to website visits, emails, billing alerts, and support tickets—stitching them into one clean profile and telling your team what to do next.',
    keyTakeaways: [
      'Two Jobs in One System: A CRM acts as both a Vault of Truth (locked deals, contracts, billing) and a Live Action Engine (routing urgent tickets and alerts in milliseconds).',
      'Facts vs. Timeline: Smart CRMs separate "what is true right now" (current plan, account owner) from "what happened over time" (every email, click, and invoice) so history never gets overwritten.',
      'Golden Profile Matching: Scattered clues—like an anonymous browser cookie, a newsletter email, a Stripe payment, and a support ticket—are stitched into one profile using exact keys and smart similarity checks.',
      'Heavy Math Runs Outside: Modern teams calculate churn risk and Customer Lifetime Value in a cloud data warehouse, then sync only the final scores back to the CRM so screens stay fast.',
      'Why Rollouts Fail: Over half of CRM projects decay not from software bugs, but from 30-field forms, accidental merges, sync loops, stale nightly data, and tools built for bosses instead of reps.'
    ],
    sections: [
      {
        badge: 'Part 01',
        title: 'The Two Halves of a CRM: Vault of Truth vs. Action Engine',
        content: [
          'Most people picture a CRM as a giant spreadsheet where salespeople type notes after phone calls. In reality, a modern enterprise CRM—like Salesforce, HubSpot Enterprise, or Dynamics 365—is a live nervous system connecting sales, marketing, billing, and customer support.',
          'Under the hood, it has to solve two opposite problems at the exact same time: keeping financial and legal facts 100% accurate, while reacting to thousands of customer signals in real time.'
        ],
        subsections: [
          {
            title: '1. The Vault of Truth (System of Record)',
            content: [
              'This half stores the official facts about your business relationships: Companies (Accounts), People (Contacts), Active Deals (Opportunities), Price Quotes, Contracts, and Privacy Permissions.',
              'Accuracy here is non-negotiable. When a deal is marked "Closed-Won", the system locks that record, verifies required contract terms are filled in, checks user permissions, and creates a permanent financial commitment—so two reps can never accidentally sell or edit the same contract at the same instant.'
            ]
          },
          {
            title: '2. The Live Action Engine (System of Action)',
            content: [
              'This half is constantly listening. The moment a customer visits your pricing page three times, misses an invoice payment, or opens an urgent support ticket, the Action Engine catches that signal and decides what happens next.',
              'Instead of forcing employees to dig through old tables, it automatically routes an emergency ticket to a senior engineer, alerts an account manager about a renewal risk, or triggers an onboarding checklist.'
            ]
          }
        ],
        callout: {
          type: 'note',
          title: 'Core Design Rule: Separate Current Facts From Event History',
          text: 'A healthy CRM keeps two distinct layers: "Current State" tables answer what is true right now (e.g., Acme Corp is on the Pro Plan), while an "Event Timeline" logs every action that ever happened (upgraded on May 2, opened ticket on May 9). Mixing the two destroys your audit trail.'
        }
      },
      {
        badge: 'Part 02',
        title: 'How Data Flows Through an Enterprise CRM (The 6-Layer Journey)',
        content: [
          'When a customer clicks a button on your website or sends an email to support, how does that tiny action turn into a smart alert on a rep’s screen in under a second?',
          'Every large-scale CRM relies on a 6-layer pipeline. Each layer has one clear job—capturing signals, cleaning them, matching them to the right person, updating the official record, running deeper analytics, and triggering frontline actions. Click any layer in the blueprint below to see how it works.'
        ],
        diagramTitle: 'Enterprise CRM 6-Layer Reference Topology',
        diagramAscii: `
  +--------------------------------------------------------------------------+
  |                   1. OMNICHANNEL INGRESS & EXPERIENCE                     |
  |   Seller Workspace  |  Agent Desktop  |  Portals  |  Email/Voice  |  API |
  +--------------------------------------------------------------------------+
                                       |
                                       v
  +--------------------------------------------------------------------------+
  |                     2. EVENT STREAMING & INGESTION                        |
  |        Live Event Bus  |  Instant Webhooks  |  Format Validation         |
  +--------------------------------------------------------------------------+
                                       |
                                       v
  +--------------------------------------------------------------------------+
  |                     3. IDENTITY RESOLUTION ENGINE                         |
  |   Exact Key Match  |  Smart Similarity Check  |  Conflict Winner Rules   |
  +--------------------------------------------------------------------------+
                                       |
                                       v
  +--------------------------------------------------------------------------+
  |              4. OPERATIONAL CRM UNIFIED DATA MODEL (SoR)                 |
  |     Accounts     |    Contacts    |    Deals / Opps  |     Cases         |
  +--------------------------------------------------------------------------+
                      ^                                    |
                      | (Safe Sync-Back)                   | (Nightly/Live Copy)
                      v                                    v
  +-----------------------------------+  +-----------------------------------+
  |   5. DATA WAREHOUSE & ANALYTICS   |  |   6. WORKFLOW & ACTION ENGINE     |
  | Churn Risk | LTV | Health Scores  |  | Quote Rules | Priority Queues     |
  +-----------------------------------+  +-----------------------------------+
        `,
        codeBlock: {
          language: 'json',
          title: 'Example: What a Live Customer Signal Looks Like Under the Hood',
          code: `{
  "event_id": "evt_98f1a23c-7b4d-4e9a",
  "what_happened": "contract.renewal_risk_flagged",
  "when": "2026-11-02T14:32:00Z",
  "source": "analytics_health_monitor",
  "customer": {
    "company_id": "acc_0019A82Bc91Z",
    "person_id": "usr_99824f11",
    "email": "cto@acmeglobal.com"
  },
  "details": {
    "health_score": 42.8,
    "cancellation_risk": "87.4% (High)",
    "main_reason": "Weekly active team seats dropped 34%",
    "renewal_date": "2027-01-15"
  },
  "duplicate_guard_key": "risk_acc_0019A82Bc91Z_20261102"
}`
        }
      },
      {
        badge: 'Part 03',
        title: 'Identity Resolution: Turning Scattered Clues Into One "Golden Profile"',
        content: [
          'Think about how one real customer interacts with a business: they browse your website anonymously on Monday, download a guide using a work email on Tuesday, pay via Stripe on Wednesday, and file a support ticket from a personal Gmail on Friday.',
          'Without an Identity Engine, your CRM ends up with four separate, conflicting records for the same person. Identity resolution is the step-by-step matching system that stitches those breadcrumbs into a single "Golden Profile" without accidentally merging two different customers.'
        ],
        subsections: [
          {
            title: '1. Exact Match Keys (100% Certainty)',
            content: [
              'First, the system checks unique, unmistakable identifiers: verified email addresses, standardized phone numbers, tax IDs, or logged-in user IDs.',
              'If a Stripe payment and a support ticket both carry the exact same verified email or user ID, the CRM links them immediately with 100% confidence.'
            ]
          },
          {
            title: '2. Smart Similarity Matching (Catching Typos & Clues)',
            content: [
              'When exact IDs are missing—like an anonymous website session or a slight typo ("Acme Global Inc." vs. "Acme Global")—the engine scores how closely names, company domains, and office locations match.',
              'High-confidence matches (92%+) link automatically. Gray-area matches (75%–91%) are paused in a human review queue so the system never accidentally merges two unrelated people who share a common name.'
            ]
          },
          {
            title: '3. Who Wins When Systems Disagree? (Survivorship Rules)',
            content: [
              'Suppose your Billing system says a customer’s address is "Suite 400", while a salesperson typed "Suite 410". Which one should the Golden Profile keep?',
              'Well-built CRMs assign a clear "owner" to every field: Finance & Billing always wins on tax IDs and invoice addresses, while Sales reps always win on who the decision-maker or champion is.'
            ]
          }
        ]
      },
      {
        badge: 'Part 04',
        title: 'Why Heavy Analytics Lives Outside the CRM (Warehouse + Sync-Back)',
        content: [
          'A classic mistake companies make is running complex reports, AI churn models, and multi-year revenue math directly inside the CRM database. That slows down every page load for sales and support reps.',
          'Modern teams split the workload: raw activity and billing history are copied to a cloud data warehouse (like Snowflake or BigQuery) built for massive calculations. Once the warehouse computes each customer’s Health Score or Lifetime Value, a "Reverse ETL" sync-back tool pushes just those simple, actionable flags back onto the rep’s CRM screen.'
        ],
        formula: {
          expression: 'Customer Lifetime Value (LTV) = Sum over each year of: (Annual Revenue − Support & Serving Costs) ÷ (1 + Discount Rate)^Year',
          explanation: 'In plain English: the warehouse adds up how much profit a customer brings in over their expected stay, adjusted for time and support costs—then sends a simple "VIP / High Risk" badge back to the CRM.'
        },
        callout: {
          type: 'warning',
          title: 'Watch Out for the "Ping-Pong" Sync Loop',
          text: 'If your Data Warehouse writes a Health Score into the CRM, and the CRM has an automation that immediately edits that same record and sends it back to the warehouse, you create an endless update loop. Safe sync-back rules give every field a single writer and attach version numbers so old updates never overwrite newer ones.'
        }
      },
      {
        badge: 'Part 05',
        title: 'Why Over 50% of CRM Rollouts Struggle — And How to Fix Them',
        content: [
          'Industry studies consistently show that over half of enterprise CRM rollouts either lose team adoption or fill up with messy, untrusted data within 18 months.',
          'The culprit is almost never a software bug—it is human friction and broken sync rules. Click through the 5 real-world failure modes below to see what breaks and how great teams fix it.'
        ],
        table: {
          headers: ['Failure Mode', 'What Goes Wrong', 'What You See Day-to-Day', 'How Good Teams Fix It'],
          rows: [
            [
              'The "30 Mandatory Fields" Trap',
              'Leadership forces reps to fill out 30+ fields just to save an early deal.',
              'Reps type garbage ("asdf", "555-0000") or track real deals in private spreadsheets.',
              'Only require fields at the exact stage that needs them (e.g., billing address only at contract stage).'
            ],
            [
              'Accidental Customer Merges',
              'Loose matching rules merge two different companies with similar names.',
              'Private pricing, contracts, or support tickets leak between unrelated clients.',
              'Require 95%+ confidence for auto-merges and send gray-area matches to human review.'
            ],
            [
              'Infinite "Ping-Pong" Sync Loops',
              'Both the CRM and Billing system try to overwrite the same customer fields.',
              'Addresses flip back and forth every 30 seconds and fresh rep edits get erased.',
              'Give every field one clear owner and use version checks to block stale overwrites.'
            ],
            [
              'Yesterday’s Data for Today’s Emergencies',
              'Urgent alerts wait for a nightly batch update instead of running live.',
              'A VIP customer cancels before anyone is notified, or a support SLA expires.',
              'Use live event webhooks for urgent triggers so alerts fire in under a second.'
            ],
            [
              'Built for Bosses, Not for Reps',
              'The CRM demands constant manual typing while giving reps zero help in return.',
              'Reps hate opening the tool, log bare-minimum notes, and data rots within a year.',
              'Auto-log emails and calendar meetings, and surface helpful buyer signals right on the rep’s screen.'
            ]
          ]
        }
      }
    ]
  }
};

