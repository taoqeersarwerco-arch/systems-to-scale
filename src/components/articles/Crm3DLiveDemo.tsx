import React, { useState } from 'react';
import { WiredResolution, WiredScenarioConfig, WiredSimulatorBench } from './WiredSimulatorBench';

const SCENARIOS: WiredScenarioConfig[] = [
  {
    id: 'web',
    title: 'Website Pricing Visit',
    badge: 'Web Cookie',
    desc: 'Anonymous browser cookie from Acme Global visits pricing page 3x'
  },
  {
    id: 'ticket',
    title: 'Urgent Support Email',
    badge: 'P1 Alert',
    desc: '"Invoice payment failed" — triggers SLA escalation & health drop'
  },
  {
    id: 'payment',
    title: 'Stripe Expansion Paid',
    badge: '+$20k ARR',
    desc: '+$20,000 annual upgrade synced from Billing webhook'
  },
  {
    id: 'note',
    title: 'Sales Rep Deal Note',
    badge: 'Deal Note',
    desc: 'Account executive logs CTO renewal call in CRM workspace'
  }
];

export const Crm3DLiveDemo: React.FC = () => {
  const [stitchingOn, setStitchingOn] = useState(true);
  const [stageGateOn, setStageGateOn] = useState(true);
  const [syncGuardOn, setSyncGuardOn] = useState(true);
  const [activeSignal, setActiveSignal] = useState<string | null>(null);

  const resolveScenario = (id: string): WiredResolution => {
    if (id === 'web') {
      return {
        ringPercent: stitchingOn ? 0.92 : 0.58,
        ringWarn: !stitchingOn,
        ringValue: stitchingOn ? '92%' : '58%',
        ringCaption: stitchingOn ? '1 GOLDEN PROFILE · ACME' : '2 DUPLICATE RECORDS',
        gates: [
          {
            label: 'Identity Stitching',
            value: stitchingOn
              ? 'Cookie matched to alex@acmeglobal.com'
              : 'Unlinked cookie -> Lead #_ga8912 created',
            state: stitchingOn ? 'MERGED · 1 RECORD' : 'DUPLICATE LEAD',
            pass: stitchingOn
          },
          {
            label: 'Stage-Gate Field Guard',
            value: 'Automated web telemetry · No manual form',
            state: 'BYPASSED',
            pass: true
          },
          {
            label: 'Sync-Loop Protection',
            value: stitchingOn ? 'Timeline appended cleanly' : 'Split attribution across 2 records',
            state: stitchingOn ? 'PROTECTED' : 'FRAGMENTED',
            pass: stitchingOn
          }
        ],
        verdictMetricLabel: 'ACCOUNT HEALTH',
        verdictMetricValue: stitchingOn ? '92%' : '58%',
        verdictMetricLow: !stitchingOn,
        verdictOutcome: stitchingOn ? 'Golden Profile' : 'Duplicate Created',
        verdictText: stitchingOn
          ? 'Smart Profile Stitching matched the anonymous browser cookie to alex@acmeglobal.com and merged the 3 pricing page visits into Alex Rivera’s single Golden Profile.'
          : 'With Profile Stitching OFF, the CRM created a second anonymous lead (#_ga8912) instead of linking the visit to Alex Rivera—splitting intent signals across duplicate records.',
        stopGateIndex: stitchingOn ? -1 : 0
      };
    }

    if (id === 'ticket') {
      return {
        ringPercent: 0.64,
        ringWarn: true,
        ringValue: '64%',
        ringCaption: '#1 URGENT (SLA) · -28 PTS',
        gates: [
          {
            label: 'Identity Stitching',
            value: 'Matched sender to alex@acmeglobal.com ($64k/yr)',
            state: 'VIP ACCOUNT',
            pass: true
          },
          {
            label: 'Stage-Gate Field Guard',
            value: 'Auto-parsed invoice ID & failure code',
            state: 'STRUCTURED',
            pass: true
          },
          {
            label: 'Sync-Loop Protection',
            value: 'Support owns SLA queue (#1 Urgent)',
            state: 'P1 ESCALATED',
            pass: true
          }
        ],
        verdictMetricLabel: 'ACCOUNT HEALTH',
        verdictMetricValue: '64%',
        verdictMetricLow: true,
        verdictOutcome: 'P1 Escalated',
        verdictText:
          'Urgent billing failure detected on Acme Global. Account health dropped 28 points to 64% and the ticket jumped to #1 Urgent (SLA) with full account context attached.',
        stopGateIndex: -1
      };
    }

    if (id === 'payment') {
      return {
        ringPercent: syncGuardOn ? 0.96 : 0.62,
        ringWarn: !syncGuardOn,
        ringValue: syncGuardOn ? '96%' : '62%',
        ringCaption: syncGuardOn ? 'CONTRACT: $84,000/YR' : '409 PING-PONG CLASH',
        gates: [
          {
            label: 'Identity Stitching',
            value: 'Stripe Customer ID linked to Acme Global',
            state: 'VERIFIED',
            pass: true
          },
          {
            label: 'Stage-Gate Field Guard',
            value: 'Expansion ARR validated (+$20,000/yr)',
            state: 'CLEAN PAYLOAD',
            pass: true
          },
          {
            label: 'Sync-Loop Protection',
            value: syncGuardOn
              ? 'Billing owns financial fields -> Zero loop'
              : 'Billing & CRM overwrote address in loop',
            state: syncGuardOn ? 'BILLING OWNED' : '409 PING-PONG',
            pass: syncGuardOn
          }
        ],
        verdictMetricLabel: 'ACCOUNT HEALTH',
        verdictMetricValue: syncGuardOn ? '96%' : '62%',
        verdictMetricLow: !syncGuardOn,
        verdictOutcome: syncGuardOn ? 'ARR Verified' : '409 Sync Clash',
        verdictText: syncGuardOn
          ? 'Stripe expansion (+$20,000/yr) verified under Billing field ownership. Contract updated cleanly to $84,000/yr and health rose to 96% with zero sync loops.'
          : 'With Sync-Loop Protection OFF, Billing and Sales CRM lacked field ownership and overwrote each other’s updates—triggering a 409 Ping-Pong Conflict.',
        stopGateIndex: syncGuardOn ? -1 : 2
      };
    }

    // note
    return {
      ringPercent: stageGateOn ? 0.92 : 0.68,
      ringWarn: !stageGateOn,
      ringValue: stageGateOn ? '92%' : '68%',
      ringCaption: stageGateOn ? '2 FIELDS · CLEAN SAVE' : '30-FIELD FORM FRICTION',
      gates: [
        {
          label: 'Identity Stitching',
          value: 'Logged directly on Alex Rivera · Acme Global',
          state: 'ATTACHED',
          pass: true
        },
        {
          label: 'Stage-Gate Field Guard',
          value: stageGateOn
            ? 'Prompted only 2 stage-relevant fields'
            : 'Demanded 30 fields -> Rep typed "asdf"',
          state: stageGateOn ? 'CLEAN SAVE' : 'JUNK DATA',
          pass: stageGateOn
        },
        {
          label: 'Sync-Loop Protection',
          value: stageGateOn ? 'Sales owns deal notes -> Synced' : 'Dirty phone "555-0000" propagated',
          state: stageGateOn ? 'SYNCED' : 'DIRTY SYNC',
          pass: stageGateOn
        }
      ],
      verdictMetricLabel: 'ACCOUNT HEALTH',
      verdictMetricValue: stageGateOn ? '92%' : '68%',
      verdictMetricLow: !stageGateOn,
      verdictOutcome: stageGateOn ? 'Clean Save' : 'Junk Data Saved',
      verdictText: stageGateOn
        ? 'Stage-Gate Field Guard kept friction low: the rep logged the CTO renewal call in 2 required fields without polluting the Golden Profile.'
        : 'With Stage-Gate Guard OFF, the 30-field form blocked a quick save—forcing the rep to type "asdf" and "555-0000" just to log the CTO call.',
      stopGateIndex: stageGateOn ? -1 : 1
    };
  };

  const liveContract = activeSignal === 'payment' && syncGuardOn ? '$84,000/yr' : '$64,000/yr';
  const liveRecords = activeSignal === 'web' && !stitchingOn ? '2 (Duplicate)' : '1 Golden Profile';
  const liveQueue = activeSignal === 'ticket' ? '#1 Urgent (SLA)' : '#2 Standard';

  return (
    <WiredSimulatorBench
      ariaLabel="Interactive CRM Under the Hood Simulator"
      titleLead="Test a Working CRM"
      titleEm="Under the Hood"
      subtitle="Fire real customer events on the left, watch the CRM engine stitch and route them through the three guards, and toggle the workarounds above to see how good CRMs stay clean."
      switches={[
        {
          title: '1. Smart Profile Stitching',
          desc: 'Links cookies, emails, and Stripe IDs into 1 Golden Profile instead of creating duplicates.',
          active: stitchingOn,
          onLabel: 'STITCHING ON',
          offLabel: 'DUPLICATES',
          onToggle: () => setStitchingOn((v) => !v)
        },
        {
          title: '2. Stage-Gate Field Guard',
          desc: 'Avoids 30-field forms that force reps to type junk like "asdf" just to hit Save.',
          active: stageGateOn,
          onLabel: 'GUARDED',
          offLabel: '30-FIELD FORM',
          onToggle: () => setStageGateOn((v) => !v)
        },
        {
          title: '3. Sync-Loop Protection',
          desc: 'Gives Billing & Sales separate field ownership so updates never ping-pong endlessly.',
          active: syncGuardOn,
          onLabel: 'OWNERSHIP LOCK',
          offLabel: '409 PING-PONG',
          onToggle: () => setSyncGuardOn((v) => !v)
        }
      ]}
      queueLabel="STEP 2: FIRE A LIVE SIGNAL"
      gatesLabel="CRM ENGINE GATES"
      idleLabel="SELECT A SIGNAL"
      idleVerdictText="Pick a customer signal on the left to trace how Identity Stitching, Stage-Gate Guards, and Sync-Loop Protection keep Alex Rivera’s Golden Profile clean."
      scenarios={SCENARIOS}
      resolveScenario={resolveScenario}
      onScenarioChange={setActiveSignal}
      onResetExtra={() => setActiveSignal(null)}
      extraVerdictFooter={
        <div
          style={{
            marginTop: '12px',
            paddingTop: '10px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px 18px',
            fontFamily: 'ui-monospace, SFMono-Regular, JetBrains Mono, Menlo, monospace',
            fontSize: '11px',
            color: '#a1a1aa'
          }}
        >
          <span>ACCOUNT: Alex Rivera · Acme Global</span>
          <span>CONTRACT: {liveContract}</span>
          <span>RECORDS: {liveRecords}</span>
          <span>QUEUE: {liveQueue}</span>
        </div>
      }
    />
  );
};
