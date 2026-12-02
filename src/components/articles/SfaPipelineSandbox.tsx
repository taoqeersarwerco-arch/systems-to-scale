import React, { useState } from 'react';
import { WiredResolution, WiredScenarioConfig, WiredSimulatorBench } from './WiredSimulatorBench';

const SCENARIOS: WiredScenarioConfig[] = [
  {
    id: 'bot_lead',
    title: 'Bot-Inflated Student Lead',
    badge: '112 Raw Pts',
    desc: '14 link clicks from security scanner + 6-month-old ebook download'
  },
  {
    id: 'committee',
    title: '8-Buyer Enterprise Committee',
    badge: '6–10 Buyers',
    desc: 'Main champion engaged, IT Security & Finance still need to approve'
  },
  {
    id: 'cpq_lag',
    title: 'Quarter-End Quote Approval Delay',
    badge: '15% Discount',
    desc: '15% custom seat discount stuck in manual Finance email thread'
  }
];

export const SfaPipelineSandbox: React.FC = () => {
  const [matrixScoringOn, setMatrixScoringOn] = useState(true);
  const [autoCpqGateOn, setAutoCpqGateOn] = useState(true);

  const resolveScenario = (id: string): WiredResolution => {
    if (id === 'bot_lead') {
      return {
        ringPercent: matrixScoringOn ? 0.92 : 0.48,
        ringWarn: !matrixScoringOn,
        ringValue: matrixScoringOn ? '$1,840' : '$1,120',
        ringCaption: 'DAILY VELOCITY ($/DAY)',
        gates: [
          {
            label: 'Company Fit',
            value: 'Grade D (Personal Gmail / No ICP)',
            state: matrixScoringOn ? 'FIT BLOCKED' : 'IGNORED',
            pass: matrixScoringOn
          },
          {
            label: 'Activity Decay',
            value: matrixScoringOn ? '184-day download faded to 4 pts' : '112 raw points counted',
            state: matrixScoringOn ? 'DECAYED' : 'FALSE MQL!',
            pass: matrixScoringOn
          },
          {
            label: 'Rep Queue',
            value: matrixScoringOn ? 'Rep queue stays 100% clean' : 'Rep wastes 40 mins on bot',
            state: matrixScoringOn ? 'PROTECTED' : 'NOISE',
            pass: matrixScoringOn
          }
        ],
        verdictMetricLabel: 'Pipeline Velocity',
        verdictMetricValue: matrixScoringOn ? '$1,840/d' : '$1,120/d',
        verdictMetricLow: !matrixScoringOn,
        verdictOutcome: matrixScoringOn ? 'False MQL Blocked' : 'Queue Poisoned',
        verdictText: matrixScoringOn
          ? '2-Part Fit × Fading Intent rejected this lead (Grade D + 6-month decay dropped intent from 112 to 4 pts). Rep queue stays clean.'
          : 'FALSE POSITIVE: Simple point-counting routed a security-bot clicker as a hot MQL. Reps waste time chasing dead leads and stop trusting CRM queues.',
        stopGateIndex: matrixScoringOn ? -1 : 1
      };
    }

    if (id === 'committee') {
      const healthy = matrixScoringOn && autoCpqGateOn;
      return {
        ringPercent: healthy ? 0.9 : 0.56,
        ringWarn: !healthy,
        ringValue: healthy ? '$1,920' : '$1,240',
        ringCaption: 'DAILY VELOCITY ($/DAY)',
        gates: [
          { label: 'Company Fit', value: 'Grade A ($48k/yr · 250-Person Team)', state: 'HIGH FIT', pass: true },
          {
            label: 'Committee Map',
            value: healthy ? '3 / 8 mapped — Security flagged early' : 'Single-threaded on 1 contact',
            state: healthy ? 'MULTI-THREADED' : 'BLIND SPOT',
            pass: healthy
          },
          {
            label: 'Stage Gate',
            value: healthy ? 'Security packet auto-attached' : 'Slipped 28 days at legal review',
            state: healthy ? 'ON TRACK' : 'STALLED',
            pass: healthy
          }
        ],
        verdictMetricLabel: 'Pipeline Velocity',
        verdictMetricValue: healthy ? '$1,920/d' : '$1,240/d',
        verdictMetricLow: !healthy,
        verdictOutcome: healthy ? 'Committee Aligned' : 'Deal Slipped',
        verdictText: healthy
          ? 'Stage-Exit Gate surfaced missing CFO & IT Security approvers early, auto-attaching the security packet onto the Buying Committee Map.'
          : 'Single-threaded deal slipped 28 days at legal review because Finance and IT Security were never mapped before the verbal commit.',
        stopGateIndex: healthy ? -1 : 1
      };
    }

    // cpq_lag
    return {
      ringPercent: autoCpqGateOn ? 0.98 : 0.58,
      ringWarn: !autoCpqGateOn,
      ringValue: autoCpqGateOn ? '$2,310' : '$1,480',
      ringCaption: 'DAILY VELOCITY ($/DAY)',
      gates: [
        { label: 'Company Fit', value: '$64,000/yr · 120 seats', state: 'VERIFIED', pass: true },
        {
          label: 'Quote Policy',
          value: '15% discount (<= 20% allowed limit)',
          state: autoCpqGateOn ? 'AUTO-APPROVED' : 'EMAIL THREAD',
          pass: autoCpqGateOn
        },
        {
          label: 'Cycle Time',
          value: autoCpqGateOn ? 'Cut 12 days off 50-day cycle' : '+12 days waiting on Finance',
          state: autoCpqGateOn ? '+25% VELOCITY' : 'CYCLE DRAG',
          pass: autoCpqGateOn
        }
      ],
      verdictMetricLabel: 'Pipeline Velocity',
      verdictMetricValue: autoCpqGateOn ? '$2,310/d' : '$1,480/d',
      verdictMetricLow: !autoCpqGateOn,
      verdictOutcome: autoCpqGateOn ? '+25% Faster' : 'Quote Bottleneck',
      verdictText: autoCpqGateOn
        ? 'Automated Quote Rules validated the 15% discount against the 20% allowed limit in <1 second—cutting 12 days off the 50-day cycle and boosting daily velocity by +25%.'
        : 'BOTTLENECK: Manual Finance email approval added 12 days to the sales cycle—giving the buying committee time to re-open competitor bids.',
      stopGateIndex: autoCpqGateOn ? -1 : 1
    };
  };

  return (
    <WiredSimulatorBench
      ariaLabel="Interactive Pipeline Velocity Simulator"
      titleLead="Try It Yourself: Pipeline Velocity"
      titleEm="& Lead Decay Simulator"
      subtitle="Toggle 2-part Fit + Fading Scoring and Automated Quote Rules below, then test how bot-inflated leads, multi-buyer committees, and quoting lag impact daily sales speed."
      switches={[
        {
          title: '1. Lead Scoring Engine',
          desc: 'Checks company fit separately from clicks and fades old points over time—blocking bots and stale leads.',
          active: matrixScoringOn,
          onLabel: 'FIT + FADING ON',
          offLabel: 'SIMPLE POINTS',
          onToggle: () => setMatrixScoringOn((v) => !v)
        },
        {
          title: '2. Quote Approval Rules (CPQ)',
          desc: 'Auto-approves quotes inside pre-set discount limits in <1s, cutting days off the sales cycle.',
          active: autoCpqGateOn,
          onLabel: 'AUTO RULES ON',
          offLabel: 'MANUAL 12D WAIT',
          onToggle: () => setAutoCpqGateOn((v) => !v)
        }
      ]}
      queueLabel="Step 2: Test Deal Scenario"
      gatesLabel="Pipeline Velocity Gates"
      idleLabel="AWAITING DEAL"
      idleVerdictText="Select a deal scenario on the left to watch how fading lead scores and quote approval rules change your daily revenue velocity."
      scenarios={SCENARIOS}
      resolveScenario={resolveScenario}
      onResetExtra={() => {
        setMatrixScoringOn(true);
        setAutoCpqGateOn(true);
      }}
    />
  );
};
