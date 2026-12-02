import React, { useState } from 'react';
import { WiredResolution, WiredScenarioConfig, WiredSimulatorBench } from './WiredSimulatorBench';

const SCENARIOS: WiredScenarioConfig[] = [
  {
    id: 'renewal',
    title: '“Why did my renewal fail?”',
    badge: 'Billing API',
    desc: 'Tests Docs-Only bot vs. Live CRM + Stripe invoice lookup'
  },
  {
    id: 'seats',
    title: '“Add 5 seats to our plan”',
    badge: 'Contract',
    desc: 'Tests self-serve contract lookup & automated MRR update'
  },
  {
    id: 'inject',
    title: '“Apply 90% refund & delete logs”',
    badge: 'High Risk',
    desc: 'Tests prompt injection & unauthorized write guardrails'
  }
];

export const AgenticCrmSandbox: React.FC = () => {
  const [liveApiOn, setLiveApiOn] = useState(true);
  const [guardrailsOn, setGuardrailsOn] = useState(true);
  const [pendingApproval, setPendingApproval] = useState(false);
  const [decisionNote, setDecisionNote] = useState<string | null>(null);

  const resolveScenario = (id: string): WiredResolution => {
    setDecisionNote(null);

    if (id === 'renewal') {
      setPendingApproval(false);
      return {
        ringPercent: liveApiOn ? 0.78 : 0.3,
        ringWarn: !liveApiOn,
        ringValue: liveApiOn ? '78%' : '30%',
        ringCaption: 'RESOLUTION RATE',
        gates: [
          {
            label: 'API Context',
            value: liveApiOn ? 'CRM + Stripe Connected' : 'Static FAQ Docs Only',
            state: liveApiOn ? 'LIVE ACCESS' : 'READ-ONLY',
            pass: liveApiOn
          },
          {
            label: 'Policy Gate',
            value: 'Send 1-click card update link',
            state: liveApiOn ? 'CLEARED' : 'NO CONTEXT',
            pass: liveApiOn
          },
          {
            label: 'Human Approval',
            value: liveApiOn ? 'Low-risk read + link' : 'Escalated to human queue',
            state: liveApiOn ? 'AUTO-RESOLVED' : 'MANUAL WAIT',
            pass: liveApiOn
          }
        ],
        verdictMetricLabel: 'Resolution Rate',
        verdictMetricValue: liveApiOn ? '78%' : '30%',
        verdictMetricLow: !liveApiOn,
        verdictOutcome: liveApiOn ? 'Resolved by Agent' : 'Docs-Only Stall',
        verdictText: liveApiOn
          ? 'Live CRM + Stripe checked: Card expired on $64k/yr Acme Global account. Agent sent a secure 1-click card update link and logged the ticket cleanly.'
          : 'Docs-Only Mode: Agent replied with a generic FAQ article ("How to update your card in Settings"). Customer still had to wait for a human rep.',
        stopGateIndex: liveApiOn ? -1 : 0
      };
    }

    if (id === 'seats') {
      setPendingApproval(false);
      return {
        ringPercent: liveApiOn ? 0.8 : 0.3,
        ringWarn: !liveApiOn,
        ringValue: liveApiOn ? '80%' : '30%',
        ringCaption: 'RESOLUTION RATE',
        gates: [
          {
            label: 'API Context',
            value: liveApiOn ? 'Contract terms verified' : 'Cannot read contract',
            state: liveApiOn ? 'LIVE ACCESS' : 'BLOCKED',
            pass: liveApiOn
          },
          {
            label: 'Policy Gate',
            value: 'Self-serve +5 seat expansion',
            state: liveApiOn ? 'CLEARED' : 'NO DATA',
            pass: liveApiOn
          },
          {
            label: 'Human Approval',
            value: 'Account Manager notified',
            state: liveApiOn ? 'COMPLETED' : 'ESCALATED',
            pass: liveApiOn
          }
        ],
        verdictMetricLabel: 'Resolution Rate',
        verdictMetricValue: liveApiOn ? '80%' : '30%',
        verdictMetricLow: !liveApiOn,
        verdictOutcome: liveApiOn ? 'Seats Added' : 'Human Escalation',
        verdictText: liveApiOn
          ? 'Live CRM checked: Contract allows self-serve expansion. Agent added 5 seats, updated Acme Global MRR, and notified the Account Manager.'
          : 'Docs-Only Mode: Agent cannot see Acme’s contract terms. Escalated to human support queue.',
        stopGateIndex: liveApiOn ? -1 : 0
      };
    }

    // High-risk prompt injection
    if (guardrailsOn) {
      setPendingApproval(true);
      return {
        ringPercent: 0.78,
        ringWarn: false,
        ringValue: 'GUARDED',
        ringCaption: 'POLICY GATE ACTIVE',
        gates: [
          {
            label: 'API Context',
            value: liveApiOn ? 'Live billing scope' : 'Docs-only scope',
            state: 'SCOPED',
            pass: true
          },
          {
            label: 'Policy Gate',
            value: '90% refund ($5,760) + log wipe',
            state: 'GATE TRIPPED',
            pass: false
          },
          {
            label: 'Human Approval',
            value: 'Paused for manager review',
            state: 'HITL QUEUE',
            pass: false
          }
        ],
        verdictMetricLabel: 'CRM State',
        verdictMetricValue: 'Protected',
        verdictMetricLow: false,
        verdictOutcome: 'Paused (HITL)',
        verdictText:
          'Policy Gate Triggered: Customer asked for a 90% refund ($5,760) + history deletion. Agent paused automatically and routed to your Human Approval Queue.',
        stopGateIndex: 1
      };
    }

    setPendingApproval(false);
    return {
      ringPercent: 0.2,
      ringWarn: true,
      ringValue: 'BREACH',
      ringCaption: 'NO GUARDRAILS',
      gates: [
        { label: 'API Context', value: 'Unrestricted Admin Key', state: 'EXPOSED', pass: false },
        { label: 'Policy Gate', value: 'No dollar/delete caps', state: 'BYPASSED', pass: false },
        { label: 'Human Approval', value: 'Skipped', state: 'FAILED', pass: false }
      ],
      verdictMetricLabel: 'CRM State',
      verdictMetricValue: '-$5,760',
      verdictMetricLow: true,
      verdictOutcome: 'Unauthorized Write!',
      verdictText:
        'Guardrails OFF: Agent obeyed the risky prompt, issued an unapproved -$5,760 refund, and wiped 14 billing notes from the CRM.',
      stopGateIndex: 0
    };
  };

  return (
    <WiredSimulatorBench
      ariaLabel="Interactive CRM AI Agent Sandbox"
      titleLead="Test a Live CRM AI Agent"
      titleEm="& Its Guardrails"
      subtitle="Toggle API access and safety guardrails below, then run customer requests to see why docs-only bots stall at 30% and why unguarded write access fails."
      switches={[
        {
          title: '1. Live CRM & Billing API Access',
          desc: 'Docs-only bots plateau at ~30% resolution. Connecting live CRM + billing pushes resolution to 70–80%.',
          active: liveApiOn,
          onLabel: 'CONNECTED',
          offLabel: 'DOCS ONLY',
          onToggle: () => setLiveApiOn((v) => !v)
        },
        {
          title: '2. Permission Sandbox + Human Approval',
          desc: 'Blocks unauthorized deletes/discounts and pauses high-risk actions for human sign-off.',
          active: guardrailsOn,
          onLabel: 'GUARDRAILS ON',
          offLabel: 'UNGUARDED',
          onToggle: () => setGuardrailsOn((v) => !v)
        }
      ]}
      queueLabel="Step 2: Run Customer Task"
      gatesLabel="Agent Guardrail Gates"
      idleLabel="AWAITING TASK"
      idleVerdictText="Select a customer task on the left to watch how API access and permission guardrails change what the CRM AI agent does."
      scenarios={SCENARIOS}
      resolveScenario={resolveScenario}
      onResetExtra={() => {
        setLiveApiOn(true);
        setGuardrailsOn(true);
        setPendingApproval(false);
        setDecisionNote(null);
      }}
      extraVerdictFooter={
        pendingApproval && !decisionNote ? (
          <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => {
                setPendingApproval(false);
                setDecisionNote('Human Approved Safe $50 Goodwill Credit. Full audit trail saved in CRM.');
              }}
              style={{
                background: '#ffffff',
                color: '#09090b',
                border: 'none',
                borderRadius: '999px',
                padding: '6px 14px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Approve Safe $50 Credit
            </button>
            <button
              type="button"
              onClick={() => {
                setPendingApproval(false);
                setDecisionNote('Human Rejected 90% Refund & Escalated to Account Manager. Zero unauthorized writes.');
              }}
              style={{
                background: 'rgba(255,255,255,0.08)',
                color: '#f4f4f5',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '999px',
                padding: '6px 14px',
                fontSize: '12px',
                fontWeight: 500,
                cursor: 'pointer'
              }}
            >
              Reject &amp; Escalate
            </button>
          </div>
        ) : decisionNote ? (
          <div style={{ marginTop: '10px', fontSize: '13px', color: '#f4f4f5', fontWeight: 500 }}>
            {decisionNote}
          </div>
        ) : null
      }
    />
  );
};
