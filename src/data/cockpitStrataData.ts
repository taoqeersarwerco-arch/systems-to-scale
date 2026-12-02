export interface StrataBandItem {
  num: string;
  pts: number;
  title: string;
  sub: string;
  body: string;
  chain: [
    [string, string],
    [string, string],
    [string, string]
  ];
  withoutThis: string;
  withThis: string;
  targetId: string;
}

export interface StrataArticleConfig {
  heading: string;
  base: number;
  ceiling: number;
  unit: string;
  gaugeLabelTop: string;
  gaugeLabelBottom: string;
  metricNoun: string;
  bands: StrataBandItem[];
}

export const STRATA_BY_RFC: Record<string, StrataArticleConfig> = {
  'CRM-CORE': {
    heading: 'What an Enterprise CRM Actually Does (At a Glance)',
    base: 30,
    ceiling: 78,
    unit: '%',
    gaugeLabelTop: 'Agent',
    gaugeLabelBottom: 'resolution rate',
    metricNoun: 'AGENT RESOLUTION',
    bands: [
      {
        num: '01',
        pts: 10,
        title: 'Two Jobs in One System',
        sub: 'Why a CRM is both a locked contract vault and a fast alert engine.',
        body: 'A CRM cannot just store static notes. It has to lock financial deals with 100% accuracy while reacting to live website clicks and support emergencies in milliseconds. Those are opposite engineering problems — one wants durability and strict consistency, the other wants latency — and a real system runs both side by side rather than compromising on a single store.',
        chain: [
          ['Customer Signal', 'Click, Email, Invoice'],
          ['Vault + Engine', 'Lock Facts + Route'],
          ['Frontline Action', 'Instant Rep Alert']
        ],
        withoutThis: 'Reps dig through old spreadsheets while urgent VIP issues sit unseen.',
        withThis: 'Contracts stay locked and emergency alerts reach the right person in <100ms.',
        targetId: 'mechanism-01'
      },
      {
        num: '02',
        pts: 9,
        title: 'Current Facts vs. Event Timeline',
        sub: 'Separating "what is true right now" from "everything that ever happened."',
        body: 'State and history are two different stores with two different jobs. Current state is one row you overwrite safely so reads stay fast. History is an append-only log you never edit, so every value can be traced back to the event that set it. Collapsing them into one table is the most common reason a CRM cannot answer "why did this change?"',
        chain: [
          ['Event Arrives', 'Click, Reply, Payment'],
          ['Append to Log', 'Immutable, Ordered'],
          ['Overwrite State', 'One Current Row']
        ],
        withoutThis: 'Reps argue over which field is current because each update erased the reason it changed.',
        withThis: 'Any value traces to its originating event without slowing the current-state read.',
        targetId: 'mechanism-02'
      },
      {
        num: '03',
        pts: 12,
        title: 'Golden Profile Stitching',
        sub: 'Turning cookies, emails, Stripe IDs, and tickets into one person.',
        body: 'One buyer arrives as an anonymous cookie, a work email, a Stripe customer ID, and a support ticket — four records the system has no reason to connect. Identity resolution merges them using deterministic keys first and probabilistic matching only as a fallback, and every merge stays reversible so a bad match never becomes permanent.',
        chain: [
          ['Fragmented IDs', '4+ Partial Records'],
          ['Match + Merge', 'Deterministic First'],
          ['Golden Record', 'One Living Profile']
        ],
        withoutThis: 'Three half-profiles of the same buyer, so nobody sees the $72k contract behind the angry ticket.',
        withThis: 'Every touchpoint resolves to one person, and merge decisions can be unwound.',
        targetId: 'mechanism-03'
      },
      {
        num: '04',
        pts: 8,
        title: 'Heavy Math Runs Outside',
        sub: 'Why churn prediction & Lifetime Value run in a data warehouse.',
        body: 'Churn scores and LTV need months of history and expensive joins across millions of events. Running them inside the transactional CRM blocks the writes reps depend on, so the computation belongs in a warehouse that reads a replica and syncs results back as plain fields on the record.',
        chain: [
          ['CRM Writes', 'Live, Transactional'],
          ['Warehouse Compute', 'Models + Joins'],
          ['Scores Sync Back', 'Plain Record Fields']
        ],
        withoutThis: 'A nightly model run locks tables and the pipeline view times out at 9am.',
        withThis: 'Fresh scores land on the record with zero load on the live system.',
        targetId: 'mechanism-04'
      },
      {
        num: '05',
        pts: 9,
        title: 'Why Over 50% of CRMs Decay',
        sub: 'The 5 human & sync traps that break adoption—and how to fix them.',
        body: 'Decay is rarely a software failure. Required fields nobody fills, duplicates nobody merges, integrations that silently stop syncing, ownership that never transfers on reassignment, and reports built on fields whose meaning quietly changed. Each one is detectable, and each one has an owner — but only if data quality is monitored the way uptime is.',
        chain: [
          ['Silent Drift', 'Dupes, Dead Syncs'],
          ['Detect + Flag', 'Quality Monitors'],
          ['Scheduled Repair', 'Named Owners']
        ],
        withoutThis: 'Adoption slides until the CRM is just a second place to retype what already lives in email.',
        withThis: 'Each failure mode has an alert, an owner, and a repair cadence.',
        targetId: 'mechanism-05'
      }
    ]
  },

  'CRM-AI': {
    heading: 'How Agentic AI Works Inside a CRM (At a Glance)',
    base: 24,
    ceiling: 76,
    unit: '%',
    gaugeLabelTop: 'Autonomous',
    gaugeLabelBottom: 'resolution',
    metricNoun: 'AUTONOMOUS RESOLUTION',
    bands: [
      {
        num: '01',
        pts: 12,
        title: 'Live Tool-Calling CRM APIs',
        sub: 'Moving from text-only chatbots to agents that read & write live state.',
        body: 'Prompt-only assistants guess from stale knowledge bases. Agentic CRMs expose typed, schema-validated read/write tools so the model checks real invoice state, subscription tiers, and open tickets before acting.',
        chain: [
          ['Intent Parsed', 'User + Account ID'],
          ['Live API Call', 'Billing + Entitlements'],
          ['Grounded Action', 'Fact-Verified Reply']
        ],
        withoutThis: 'The bot quotes outdated pricing or promises refunds on already-canceled plans.',
        withThis: 'Every response is anchored to real-time CRM and Stripe records.',
        targetId: 'mechanism-01'
      },
      {
        num: '02',
        pts: 11,
        title: 'Confidence & Risk Safe-Gates',
        sub: 'Scoring every decision before an autonomous write ever commits.',
        body: 'Not every prediction deserves auto-execution. A confidence gate blocks low-certainty actions (<80%) and routes high-impact writes—like refunds or contract edits—through deterministic policy thresholds.',
        chain: [
          ['Model Proposal', 'Action + Score'],
          ['Safe-Gate Check', 'Threshold >= 80%'],
          ['Commit or Hold', 'Policy Enforced']
        ],
        withoutThis: 'One hallucinated tool call issues unauthorized credits across dozens of accounts.',
        withThis: 'Uncertain or high-risk actions pause cleanly for human sign-off.',
        targetId: 'mechanism-02'
      },
      {
        num: '03',
        pts: 10,
        title: 'Scoped RBAC & Field Ownership',
        sub: 'Limiting what AI agents can touch inside the database.',
        body: 'Agents inherit least-privilege tokens rather than super-admin keys. Billing fields stay owned by Finance, deal stage rules stay guarded, and agents only write to explicitly permitted attributes.',
        chain: [
          ['Agent Token', 'Scoped Identity'],
          ['RBAC Check', 'Field-Level Rules'],
          ['Safe Mutation', 'Zero Overwrites']
        ],
        withoutThis: 'An agent overwrites rep-owned forecast stages or triggers sync loops with Billing.',
        withThis: 'Every write respects the exact same ownership boundaries as human teams.',
        targetId: 'mechanism-03'
      },
      {
        num: '04',
        pts: 9,
        title: 'Immutable Decision Audit Logs',
        sub: 'Recording why an AI agent took an action—down to the prompt & payload.',
        body: 'Autonomous systems fail silently when nobody can replay what happened. Every tool call writes an immutable audit entry linking the input context, model rationale, and resulting CRM mutation.',
        chain: [
          ['Tool Executed', 'Input + Rationale'],
          ['Audit Ledger', 'Append-Only Hash'],
          ['Instant Replay', '1-Click Rollback']
        ],
        withoutThis: 'Teams spend hours guessing why a VIP deal stage changed overnight.',
        withThis: 'Any automated change is traceable and reversible in seconds.',
        targetId: 'mechanism-04'
      },
      {
        num: '05',
        pts: 10,
        title: 'Warm Human-in-the-Loop Handoff',
        sub: 'Passing full transcript, sentiment, and account health to specialists.',
        body: 'When frustration spikes or confidence drops, the agent never traps the buyer in a loop. It escalates immediately with a structured brief so the human specialist picks up mid-sentence.',
        chain: [
          ['Frustration / Low %', 'Trigger Fired'],
          ['Context Package', 'Transcript + Health'],
          ['Human Takeover', 'Zero Repeat Info']
        ],
        withoutThis: 'Angry renewal buyers repeat their problem three times to three different queues.',
        withThis: 'Specialists see the full story immediately and protect the renewal.',
        targetId: 'mechanism-05'
      }
    ]
  },

  'CRM-CDP': {
    heading: 'How CDP Identity Resolution Works (At a Glance)',
    base: 42,
    ceiling: 94,
    unit: '%',
    gaugeLabelTop: 'Match',
    gaugeLabelBottom: 'accuracy rate',
    metricNoun: 'MATCH ACCURACY',
    bands: [
      {
        num: '01',
        pts: 12,
        title: 'Deterministic Key Matching',
        sub: 'Linking exact identifiers first—emails, Stripe IDs, and verified SSO tokens.',
        body: 'Identity resolution starts with hard truth. Verified work emails, authenticated user IDs, and billing customer IDs are merged deterministically before any fuzzy heuristic is allowed to run.',
        chain: [
          ['Hard Identifiers', 'Email, Stripe, SSO'],
          ['Exact Key Join', 'Zero Ambiguity'],
          ['Verified Anchor', 'Core Identity Node']
        ],
        withoutThis: 'Every checkout, webinar, and support email spawns a disconnected shadow contact.',
        withThis: 'Authenticated touchpoints snap onto the exact same buyer profile immediately.',
        targetId: 'mechanism-01'
      },
      {
        num: '02',
        pts: 11,
        title: 'Probabilistic Scoring & Quarantine',
        sub: 'Using similarity thresholds to catch typos without false merges.',
        body: 'When hard keys are missing, weighted signals (IP, device, name similarity, domain) compute a match score. Only scores above 95% auto-merge; gray-area matches (70–94%) wait in a review quarantine.',
        chain: [
          ['Soft Signals', 'Cookie + Device + Name'],
          ['Weighted Gate', '95% Auto / 70% Hold'],
          ['Safe Resolution', 'Zero Bad Merges']
        ],
        withoutThis: 'Two different buyers named "Alex" at the same firm get fused into one corrupted profile.',
        withThis: 'High-confidence matches stitch automatically while ambiguous pairs stay isolated.',
        targetId: 'mechanism-02'
      },
      {
        num: '03',
        pts: 10,
        title: 'Household vs. Account Hierarchy',
        sub: 'Separating personal identities from shared corporate domains.',
        body: 'Free webmail domains (gmail.com) and shared office IPs create false collisions. Hierarchy rules distinguish individual people from parent B2B accounts so shared IPs never merge unrelated buyers.',
        chain: [
          ['Domain Check', 'Corporate vs. Free'],
          ['Account Rollup', 'Parent -> Contacts'],
          ['Clean Graph', 'Multi-Buyer Clarity']
        ],
        withoutThis: 'Fifty employees behind one corporate VPN collapse into a single unreadable contact.',
        withThis: 'Each buyer keeps an individual timeline rolled up cleanly under the company account.',
        targetId: 'mechanism-03'
      },
      {
        num: '04',
        pts: 9,
        title: 'Reversible Merge Ledger',
        sub: 'Making every identity merge non-destructive and 100% unwindable.',
        body: 'Never delete source records during a merge. An append-only identity graph stores parent-child pointers so if two profiles are mistakenly combined, a single split restores both histories intact.',
        chain: [
          ['Source Preserved', 'Raw IDs Kept'],
          ['Graph Pointer', 'Alias Linked'],
          ['1-Click Unmerge', 'Zero Data Loss']
        ],
        withoutThis: 'A bad merge permanently destroys attribution and support history across both accounts.',
        withThis: 'Every merge is auditable and reversible without losing a single event.',
        targetId: 'mechanism-04'
      },
      {
        num: '05',
        pts: 10,
        title: 'Real-Time Profile Activation',
        sub: 'Streaming the unified Golden Profile to Sales, Support, and Billing.',
        body: 'A unified profile is useless if it updates once a night. Streaming identity updates push fresh intent, ARR, and support alerts to frontline tools in seconds.',
        chain: [
          ['Golden Profile', 'Unified State'],
          ['Event Stream', 'Sub-Second Sync'],
          ['Frontline Tools', 'Sales + Support']
        ],
        withoutThis: 'Sales cold-pitches an expansion while Support is actively fighting a P1 outage.',
        withThis: 'Every team sees the exact same live buyer state before reaching out.',
        targetId: 'mechanism-05'
      }
    ]
  },

  'CRM-SFA': {
    heading: 'How Sales Force Automation Works (At a Glance)',
    base: 38,
    ceiling: 89,
    unit: '%',
    gaugeLabelTop: 'Forecast',
    gaugeLabelBottom: 'reliability',
    metricNoun: 'FORECAST RELIABILITY',
    bands: [
      {
        num: '01',
        pts: 11,
        title: 'Company-Fit + Decay Scoring',
        sub: 'Filtering out bot clicks and stale downloads before reps waste time.',
        body: 'Raw point-addition rewards security scanners and 6-month-old ebook downloads. Two-axis matrix scoring pairs ICP company fit with exponential time decay so only real, active buyers reach Sales.',
        chain: [
          ['Raw Engagement', 'Clicks + Downloads'],
          ['Fit × Decay', 'ICP + Half-Life'],
          ['True MQL', 'Qualified Queue']
        ],
        withoutThis: 'Reps burn half their week chasing student accounts and automated link-checkers.',
        withThis: 'Only in-market ICP buyers with recent, genuine intent enter the active pipeline.',
        targetId: 'mechanism-01'
      },
      {
        num: '02',
        pts: 10,
        title: 'Buying-Committee Mapping',
        sub: 'Tracking Economic Buyers, Champions, and Security—not single contacts.',
        body: 'Enterprise deals rarely close through one champion. Multi-threaded SFA links every stakeholder role on the opportunity so missing Legal or Finance sign-off is flagged weeks before quarter-end.',
        chain: [
          ['Single Champion', 'High Slippage Risk'],
          ['Role Graph', 'Champion + CFO + IT'],
          ['Multi-Threaded', 'Predictable Close']
        ],
        withoutThis: 'A "90% committed" deal stalls on day 89 because Procurement was never engaged.',
        withThis: 'Missing committee roles surface early so reps multi-thread before forecasting.',
        targetId: 'mechanism-02'
      },
      {
        num: '03',
        pts: 11,
        title: 'Stage-Gate Exit Criteria',
        sub: 'Replacing gut-feel deal stages with verifiable buyer evidence.',
        body: 'Probability percentages mean nothing if reps advance deals on optimism. Stage-gates enforce concrete buyer milestones—like verified budget or technical sign-off—while keeping rep forms minimal.',
        chain: [
          ['Stage Advance', 'Proposed Move'],
          ['Evidence Check', '2 Key Milestones'],
          ['Clean Forecast', 'Honest Commit']
        ],
        withoutThis: 'Pipelines fill with "Commit" deals that have never passed a security review.',
        withThis: 'Every stage reflects verified buyer progress rather than rep guesswork.',
        targetId: 'mechanism-03'
      },
      {
        num: '04',
        pts: 10,
        title: 'Automated CPQ Guardrails',
        sub: 'Instant quote pricing & discount routing without manual spreadsheet delays.',
        body: 'Manual Finance email threads kill quarter-end momentum. Rule-driven CPQ auto-approves standard discounts in seconds and routes only true margin exceptions to Deal Desk.',
        chain: [
          ['Quote Drafted', 'Seats + Discount'],
          ['Policy Engine', 'Margin Threshold'],
          ['Instant PDF', 'Hours -> Minutes']
        ],
        withoutThis: 'Hot deals sit in an inbox for 4 days waiting on a 15% discount sign-off.',
        withThis: 'Compliant quotes ship in minutes while margin floors remain strictly enforced.',
        targetId: 'mechanism-04'
      },
      {
        num: '05',
        pts: 9,
        title: 'Zero-Friction Activity Capture',
        sub: 'Auto-logging emails, calls, and meetings so reps actually use the CRM.',
        body: 'Forcing reps to manually type 30 fields guarantees junk data ("asdf"). Background calendar and email capture logs context automatically and asks reps only for the 2 judgment fields that matter.',
        chain: [
          ['Email + Calendar', 'Auto-Captured'],
          ['2-Field Prompt', 'Stage-Relevant'],
          ['High Adoption', '6+ Hrs Saved/Wk']
        ],
        withoutThis: 'Reps maintain shadow spreadsheets and type dummy text just to pass validation.',
        withThis: 'Timelines stay complete automatically and reps spend time selling, not typing.',
        targetId: 'mechanism-05'
      }
    ]
  },

  'CRM-SLA': {
    heading: 'How Service Desk SLA & Routing Works (At a Glance)',
    base: 54,
    ceiling: 96,
    unit: '%',
    gaugeLabelTop: 'SLA',
    gaugeLabelBottom: 'attainment rate',
    metricNoun: 'SLA ATTAINMENT',
    bands: [
      {
        num: '01',
        pts: 10,
        title: 'Dynamic SLA Countdown Queue',
        sub: 'Sorting by live breach risk instead of naive first-in, first-out order.',
        body: 'FIFO queues treat a $72k checkout outage the same as a routine receipt request. Dynamic queues compute remaining SLA minutes in real time and surface imminent breaches to the top.',
        chain: [
          ['Ticket Arrives', 'Tier + SLA Clock'],
          ['Priority Score', 'Urgency Weighted'],
          ['Front of Queue', 'Zero VIP Breaches']
        ],
        withoutThis: 'A 15-minute Enterprise outage expires behind 30 routine password resets.',
        withThis: 'Urgent VIP tickets jump straight to the front before the SLA clock runs out.',
        targetId: 'mechanism-01'
      },
      {
        num: '02',
        pts: 9,
        title: 'Tier + Skill-Based Routing',
        sub: 'Matching complex billing or API bugs directly to the right specialist.',
        body: 'Fast assignment fails if the ticket lands with a generalist who has to re-route it twice. Skill tags pair account tier with domain expertise—payments, SSO, or renewals—on the first hop.',
        chain: [
          ['Topic + Tier', 'Billing / Enterprise'],
          ['Skill Matcher', 'Specialist Online'],
          ['First-Hop Fix', 'No Bouncing']
        ],
        withoutThis: 'Tickets ping-pong across three tiers while the customer waits for a real answer.',
        withThis: 'The right specialist receives the ticket on hop one with full authority to solve it.',
        targetId: 'mechanism-02'
      },
      {
        num: '03',
        pts: 8,
        title: 'AI Confidence Safe-Gate',
        sub: 'Auto-resolving routine requests only when AI certainty exceeds 80%.',
        body: 'Routine invoice links and how-to questions resolve in seconds when confidence is high (96%). Anything below the 80% safe-gate bypasses bot deflection and routes straight to a human.',
        chain: [
          ['AI Draft Score', 'Confidence Check'],
          ['Safe-Gate >= 80%', 'Pass or Escalate'],
          ['Clean Deflection', 'Zero Bot Loops']
        ],
        withoutThis: 'Low-confidence bots hallucinate troubleshooting steps on critical production bugs.',
        withThis: 'Simple questions resolve automatically while complex issues reach humans fast.',
        targetId: 'mechanism-03'
      },
      {
        num: '04',
        pts: 8,
        title: 'Sentiment & Churn Triggers',
        sub: 'Detecting frustration and upcoming renewals before accounts churn.',
        body: 'A polite SLA clock misses emotional urgency. Real-time sentiment detection and renewal-window flags escalate frustrated accounts immediately—even if their nominal tier is Standard.',
        chain: [
          ['Frustration Signal', '"Talk to a human"'],
          ['Renewal Overlay', '14 Days to Renew'],
          ['Priority Override', 'Retention Save']
        ],
        withoutThis: 'An angry account 14 days from renewal gets trapped in a 4-hour standard queue.',
        withThis: 'Retention specialists intervene immediately before a renewal walks out the door.',
        targetId: 'mechanism-04'
      },
      {
        num: '05',
        pts: 7,
        title: 'Warm Context Handoff',
        sub: 'Attaching transcript, contract ARR, and health score on escalation.',
        body: 'Nothing frustrates a buyer more than repeating their issue after a bot handoff. Warm escalation bundles the full chat transcript, Stripe status, and recent timeline into the agent workspace.',
        chain: [
          ['Escalation Fired', 'Bot -> Human'],
          ['Context Bundle', 'Transcript + Health'],
          ['Instant Resume', 'Zero Repeat Info']
        ],
        withoutThis: 'Agents open a blank ticket and ask "Can you explain what happened from the start?"',
        withThis: 'Agents greet the buyer with full context and resolve the issue on the first reply.',
        targetId: 'mechanism-05'
      }
    ]
  }
};
