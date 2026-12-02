import React, { useState } from 'react';
import { WiredResolution, WiredScenarioConfig, WiredSimulatorBench } from './WiredSimulatorBench';

const SCENARIOS: WiredScenarioConfig[] = [
  {
    id: 'omnichannel',
    title: 'Same Buyer, 4 Scattered Signals',
    badge: '96% Match',
    desc: 'Web cookie + newsletter + Stripe invoice + Gmail support ticket'
  },
  {
    id: 'lookalike',
    title: 'Lookalike Collision Trap',
    badge: '81% Match',
    desc: '"Acme Global Inc." (US) vs. unrelated "Acme Global Ltd." (UK)'
  },
  {
    id: 'conflict',
    title: 'Billing vs. Sales Address Conflict',
    badge: 'Rule Check',
    desc: 'Stripe Billing says "Suite 400" while a sales rep typed "Suite 410"'
  }
];

export const CdpIdentitySandbox: React.FC = () => {
  const [fuzzyEnabled, setFuzzyEnabled] = useState(true);
  const [strictThreshold, setStrictThreshold] = useState(true);

  const resolveScenario = (id: string): WiredResolution => {
    if (id === 'omnichannel') {
      return {
        ringPercent: fuzzyEnabled ? 0.96 : 0.62,
        ringWarn: !fuzzyEnabled,
        ringValue: fuzzyEnabled ? '96%' : '62%',
        ringCaption: 'MATCH CONFIDENCE',
        gates: [
          {
            label: 'Exact Key Match',
            value: 'Newsletter + Stripe (same email)',
            state: 'LINKED 100%',
            pass: true
          },
          {
            label: 'Fuzzy / Phone Link',
            value: fuzzyEnabled ? 'Gmail ticket + cookie stitched' : 'Exact-only skipped Gmail',
            state: fuzzyEnabled ? 'STITCHED' : 'SKIPPED',
            pass: fuzzyEnabled
          },
          {
            label: 'Golden Profile',
            value: fuzzyEnabled ? '1 unified record (#GP-4092)' : '3 fragmented records',
            state: fuzzyEnabled ? 'UNIFIED' : 'FRAGMENTED',
            pass: fuzzyEnabled
          }
        ],
        verdictMetricLabel: 'Match Confidence',
        verdictMetricValue: fuzzyEnabled ? '96%' : '62%',
        verdictMetricLow: !fuzzyEnabled,
        verdictOutcome: fuzzyEnabled ? 'Golden Profile' : 'Partial Match',
        verdictText: fuzzyEnabled
          ? 'All 4 scattered signals stitched cleanly into Golden Profile #GP-4092 (96% confidence) with zero manual cleanup.'
          : 'Exact-key matching linked Newsletter + Stripe Billing, but left the Web Cookie and Gmail Support Ticket unmerged—creating 3 separate records.',
        stopGateIndex: fuzzyEnabled ? -1 : 1
      };
    }

    if (id === 'lookalike') {
      if (!fuzzyEnabled) {
        return {
          ringPercent: 0.99,
          ringWarn: false,
          ringValue: 'SAFE',
          ringCaption: 'EXACT KEYS ONLY',
          gates: [
            { label: 'Exact Key Match', value: 'US vs UK domains differ', state: 'SEPARATE', pass: true },
            { label: 'Fuzzy Gate', value: 'Fuzzy matching disabled', state: 'SKIPPED', pass: true },
            { label: 'Graph Integrity', value: 'Zero cross-client merge', state: 'PROTECTED', pass: true }
          ],
          verdictMetricLabel: 'Graph Health',
          verdictMetricValue: '100% Clean',
          verdictMetricLow: false,
          verdictOutcome: 'Kept Separate',
          verdictText:
            'Exact-key matching kept Acme Global Inc. (US) and Acme Global Ltd. (UK) safely separate because their domains and tax IDs did not match.',
          stopGateIndex: -1
        };
      }

      return {
        ringPercent: 0.81,
        ringWarn: !strictThreshold,
        ringValue: '81%',
        ringCaption: 'SIMILARITY SCORE',
        gates: [
          { label: 'Exact Key Match', value: 'Different domains & VAT IDs', state: 'NO EXACT KEY', pass: true },
          {
            label: 'Confidence Gate',
            value: strictThreshold ? '81% < 95% Strict Gate' : '81% >= 80% Loose Gate',
            state: strictThreshold ? 'PAUSED SAFE' : 'AUTO-MERGED!',
            pass: strictThreshold
          },
          {
            label: 'Graph Integrity',
            value: strictThreshold ? 'Sent to human data steward' : 'US & UK records leaked!',
            state: strictThreshold ? 'HUMAN REVIEW' : 'CONTAMINATED',
            pass: strictThreshold
          }
        ],
        verdictMetricLabel: 'Similarity',
        verdictMetricValue: '81%',
        verdictMetricLow: !strictThreshold,
        verdictOutcome: strictThreshold ? 'Human Review' : 'False Merge!',
        verdictText: strictThreshold
          ? 'Jaro-Winkler similarity scored 81% (below the 95% auto-merge gate). The engine paused the merge and routed it to a human steward—preventing cross-client data leaks.'
          : 'DANGER: Loose 80% auto-merge threshold combined two unrelated companies! US contracts, UK VAT records, and support tickets are now leaking inside one contaminated graph.',
        stopGateIndex: strictThreshold ? -1 : 1
      };
    }

    // Address Survivorship conflict
    return {
      ringPercent: 0.98,
      ringWarn: false,
      ringValue: '98%',
      ringCaption: 'SURVIVORSHIP RULE',
      gates: [
        { label: 'Exact Key Match', value: 'Same Stripe + CRM Account ID', state: 'MATCHED', pass: true },
        { label: 'Conflict Check', value: 'Suite 400 vs. Suite 410', state: 'CONFLICT FOUND', pass: true },
        { label: 'Field Owner', value: 'Finance/Billing owns address', state: 'BILLING WINS', pass: true }
      ],
      verdictMetricLabel: 'Field Integrity',
      verdictMetricValue: '100%',
      verdictMetricLow: false,
      verdictOutcome: 'Billing Won',
      verdictText:
        'Survivorship rules assigned Finance/Stripe Billing as the single owner for invoice addresses—keeping "Suite 400" intact and blocking stale rep overwrites.',
      stopGateIndex: -1
    };
  };

  return (
    <WiredSimulatorBench
      ariaLabel="Interactive Identity Resolution Simulator"
      titleLead="Try It Yourself: Identity Resolution"
      titleEm="& Golden Record Simulator"
      subtitle="Toggle matching rules and confidence thresholds below, then test how the engine handles fragmented buyer signals versus a lookalike company collision."
      switches={[
        {
          title: '1. Hybrid Fuzzy + Deterministic Matching',
          desc: 'Uses exact keys first, then smart similarity & phone clues to stitch cross-channel records.',
          active: fuzzyEnabled,
          onLabel: 'HYBRID ON',
          offLabel: 'EXACT ONLY',
          onToggle: () => setFuzzyEnabled((v) => !v)
        },
        {
          title: '2. Auto-Merge Confidence Gate',
          desc: 'Requires 95%+ confidence to auto-merge; 75%–94% gray-area matches pause in Human Review.',
          active: strictThreshold,
          onLabel: '95% STRICT',
          offLabel: '80% LOOSE',
          onToggle: () => setStrictThreshold((v) => !v)
        }
      ]}
      queueLabel="Step 2: Run a Signal Scenario"
      gatesLabel="Identity Engine Gates"
      idleLabel="AWAITING SIGNALS"
      idleVerdictText="Choose a signal scenario on the left and run the Identity Engine to see how matching rules and confidence gates protect your Golden Profile."
      scenarios={SCENARIOS}
      resolveScenario={resolveScenario}
      onResetExtra={() => {
        setFuzzyEnabled(true);
        setStrictThreshold(true);
      }}
    />
  );
};
