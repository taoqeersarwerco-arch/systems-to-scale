import React from 'react';
import {
  Check,
  Cpu,
  CreditCard,
  Database,
  Globe,
  Lock,
  Mail,
  Radio,
  Server,
  ShieldCheck,
  Users,
  Zap
} from 'lucide-react';

interface CaseStudyVisualStageProps {
  companyId: string;
  step: number; // 0..3
  simStatus: 'idle' | 'running' | 'completed';
}

const nodeBase: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.02)',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  borderRadius: '8px',
  padding: '8px 10px',
  display: 'flex',
  flexDirection: 'column',
  gap: '3px',
  transition: 'all 0.45s cubic-bezier(0.22, 1, 0.36, 1)'
};

const activeStyle: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.055)',
  borderColor: 'rgba(255, 255, 255, 0.36)',
  boxShadow: '0 8px 22px -12px rgba(255, 255, 255, 0.16)'
};

const dimStyle: React.CSSProperties = {
  opacity: 0.42,
  borderStyle: 'dashed'
};

const lblStyle: React.CSSProperties = {
  fontFamily: 'var(--sts-font-mono, monospace)',
  fontSize: '9.5px',
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: 'rgba(255, 255, 255, 0.52)'
};

const valStyle: React.CSSProperties = {
  fontSize: '11.5px',
  fontWeight: 600,
  color: '#FFFFFF',
  display: 'flex',
  alignItems: 'center',
  gap: '5px'
};

const connector = (lit: boolean): React.CSSProperties => ({
  height: '1px',
  flex: 1,
  minWidth: '14px',
  background: lit ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 255, 255, 0.1)',
  transition: 'background 0.45s ease'
});

export const CaseStudyVisualStage: React.FC<CaseStudyVisualStageProps> = ({
  companyId,
  step,
  simStatus
}) => {
  const done = simStatus === 'completed';

  if (companyId === 'stripe') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ ...nodeBase, flex: 1, ...(step >= 0 ? activeStyle : {}) }}>
            <span style={lblStyle}>Request 1</span>
            <span style={valStyle}>
              <CreditCard size={12} /> Click #1
            </span>
          </div>
          <div style={connector(step >= 1)} />
          <div style={{ ...nodeBase, flex: 1, ...(step >= 1 ? activeStyle : {}) }}>
            <span style={lblStyle}>Key Guard</span>
            <span style={valStyle}>
              <Lock size={12} /> #9f81
            </span>
          </div>
          <div style={connector(step >= 3)} />
          <div style={{ ...nodeBase, flex: 1, ...(done ? activeStyle : {}) }}>
            <span style={lblStyle}>Bank</span>
            <span style={valStyle}>
              <Check size={12} /> Charged ×1
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ ...nodeBase, flex: 1, ...(step >= 2 ? activeStyle : {}) }}>
            <span style={lblStyle}>Wi-Fi Retry</span>
            <span style={valStyle}>Retry #2</span>
          </div>
          <div style={connector(step >= 2)} />
          <div style={{ ...nodeBase, flex: 1.4, ...(step >= 2 ? dimStyle : {}) }}>
            <span style={lblStyle}>Intercepted</span>
            <span style={valStyle}>Replayed Cached Receipt</span>
          </div>
        </div>
      </div>
    );
  }

  if (companyId === 'shopify') {
    const stock = done ? '0 left' : step >= 2 ? '12 left' : step >= 1 ? '34 left' : '50 left';
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ ...nodeBase, flex: 1, ...(step >= 0 ? activeStyle : {}) }}>
          <span style={lblStyle}>Traffic</span>
          <span style={valStyle}>
            <Users size={12} /> 100k Buyers
          </span>
        </div>
        <div style={connector(step >= 1)} />
        <div style={{ ...nodeBase, flex: 1.15, ...(step >= 1 ? activeStyle : {}) }}>
          <span style={lblStyle}>RAM Counter</span>
          <span style={valStyle}>
            <Cpu size={12} /> {stock}
          </span>
        </div>
        <div style={connector(step >= 2)} />
        <div style={{ ...nodeBase, flex: 1, ...(step >= 2 ? activeStyle : {}) }}>
          <span style={lblStyle}>Main DB</span>
          <span style={valStyle}>
            <Database size={12} /> 4% CPU
          </span>
        </div>
      </div>
    );
  }

  if (companyId === 'slack') {
    const tabs = ['Design', 'Sales', 'Ops', 'Eng'];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ ...nodeBase, flex: 1, ...(step >= 1 ? activeStyle : {}) }}>
            <span style={lblStyle}>Edge Doorways</span>
            <span style={valStyle}>
              <Radio size={12} /> Live Tabs Held
            </span>
          </div>
          <div style={connector(step >= 2)} />
          <div style={{ ...nodeBase, flex: 1, ...(step >= 2 ? activeStyle : {}) }}>
            <span style={lblStyle}>Broadcast Belt</span>
            <span style={valStyle}>
              <Zap size={12} /> Fanout Ready
            </span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
          {tabs.map((tab) => (
            <div
              key={tab}
              style={{
                ...nodeBase,
                padding: '6px 8px',
                alignItems: 'center',
                ...(step >= 3 ? activeStyle : {})
              }}
            >
              <span style={{ ...lblStyle, fontSize: '8.5px' }}>{tab}</span>
              <span style={{ fontSize: '10.5px', color: '#FFFFFF', fontWeight: 600 }}>
                {step >= 3 ? 'Delivered' : 'Listening'}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (companyId === 'hubspot') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ ...nodeBase, flex: 1.3, ...(step >= 1 ? activeStyle : {}) }}>
            <span style={lblStyle}>Express Lane</span>
            <span style={valStyle}>
              <Mail size={12} /> 2FA Login Code
            </span>
          </div>
          <div style={connector(step >= 3)} />
          <div style={{ ...nodeBase, flex: 0.9, ...(done ? activeStyle : {}) }}>
            <span style={lblStyle}>Delivered</span>
            <span style={valStyle}>280ms</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ ...nodeBase, flex: 1.3, ...(step >= 0 ? dimStyle : {}) }}>
            <span style={lblStyle}>Bulk Lane</span>
            <span style={valStyle}>5M Contact Import</span>
          </div>
          <div style={connector(step >= 2)} />
          <div style={{ ...nodeBase, flex: 0.9, ...(step >= 2 ? activeStyle : {}) }}>
            <span style={lblStyle}>Side Bin</span>
            <span style={valStyle}>Errors Isolated</span>
          </div>
        </div>
      </div>
    );
  }

  if (companyId === 'netflix') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ ...nodeBase, flex: 1, ...(step >= 0 ? dimStyle : {}) }}>
          <span style={lblStyle}>US-East</span>
          <span style={valStyle}>
            <Globe size={12} /> {step >= 1 ? 'Outage' : 'Active'}
          </span>
        </div>
        <div style={connector(step >= 2)} />
        <div style={{ ...nodeBase, flex: 1, ...(step >= 2 ? activeStyle : {}) }}>
          <span style={lblStyle}>US-West</span>
          <span style={valStyle}>
            <Check size={12} /> {step >= 2 ? '50% Load' : 'Standby'}
          </span>
        </div>
        <div style={connector(step >= 3)} />
        <div style={{ ...nodeBase, flex: 1, ...(step >= 3 ? activeStyle : {}) }}>
          <span style={lblStyle}>EU-West</span>
          <span style={valStyle}>
            <Check size={12} /> {step >= 3 ? '50% Load' : 'Standby'}
          </span>
        </div>
      </div>
    );
  }

  // Cloudflare
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div style={{ ...nodeBase, flex: 1, ...(step >= 0 ? dimStyle : {}) }}>
        <span style={lblStyle}>Bot Flood</span>
        <span style={valStyle}>2.4 Tbps</span>
      </div>
      <div style={connector(step >= 1)} />
      <div style={{ ...nodeBase, flex: 1.15, ...(step >= 2 ? activeStyle : {}) }}>
        <span style={lblStyle}>330+ Checkpoints</span>
        <span style={valStyle}>
          <ShieldCheck size={12} /> Dropped (10ns)
        </span>
      </div>
      <div style={connector(step >= 3)} />
      <div style={{ ...nodeBase, flex: 1, ...(done ? activeStyle : {}) }}>
        <span style={lblStyle}>Your Server</span>
        <span style={valStyle}>
          <Server size={12} /> 4% CPU
        </span>
      </div>
    </div>
  );
};
