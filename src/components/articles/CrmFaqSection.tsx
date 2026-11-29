import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface FaqItem {
  question: string;
  answer: string;
}

export const CRM_FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What is the difference between a CRM and a Customer Data Platform (CDP)?',
    answer:
      'A CRM is built for frontline teams (sales, support, and account managers) to manage active relationships, deals, and tickets. A CDP focuses on collecting raw behavioral events from websites, apps, and billing systems, stitching them into one unified identity, and feeding clean customer profiles into the CRM and marketing tools.'
  },
  {
    question: 'How does an enterprise CRM prevent duplicate customer records?',
    answer:
      'Modern CRMs use a two-step Identity Resolution engine. First, they match exact keys like verified email addresses, phone numbers, or billing IDs. Second, they score similarity across company names and domains—automatically linking high-confidence matches (95%+) while routing uncertain matches to a human review queue.'
  },
  {
    question: 'What is Reverse ETL in CRM architecture, and why is it used?',
    answer:
      'Reverse ETL is the process of syncing calculated insights—such as churn risk scores, product usage trends, or Customer Lifetime Value—from a cloud data warehouse (like Snowflake or BigQuery) back into frontline CRM fields. It keeps heavy analytics out of the CRM database so rep screens stay fast.'
  },
  {
    question: 'Why do over 50% of enterprise CRM rollouts struggle or fail?',
    answer:
      'Most CRM failures come from workflow friction rather than software bugs: forcing reps to fill out 30 mandatory fields on every deal, accidental customer merges, infinite sync loops with billing systems, slow nightly updates for urgent alerts, and designing the tool solely for executive reporting instead of rep productivity.'
  }
];

export const CrmFaqSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-label="Frequently Asked Questions"
      style={{
        background: 'linear-gradient(180deg, #0d0d0d 0%, #070707 100%)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '14px',
        padding: '2.75rem 3rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        scrollMarginTop: '100px'
      }}
    >
      <h2
        style={{
          fontSize: 'clamp(1.55rem, 2.5vw, 2rem)',
          color: '#FFFFFF',
          margin: 0,
          letterSpacing: '-0.025em',
          lineHeight: 1.2
        }}
      >
        Frequently Asked Questions About Enterprise CRM
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {CRM_FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={idx}
              style={{
                background: '#090909',
                border: isOpen
                  ? '1px solid rgba(255, 255, 255, 0.28)'
                  : '1px solid rgba(255, 255, 255, 0.09)',
                borderRadius: '10px',
                overflow: 'hidden',
                transition: 'border-color 0.2s ease'
              }}
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                aria-expanded={isOpen}
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  padding: '1.15rem 1.35rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <h3
                  style={{
                    fontSize: '1.02rem',
                    fontWeight: 600,
                    color: '#FFFFFF',
                    margin: 0,
                    lineHeight: 1.4
                  }}
                >
                  {item.question}
                </h3>
                <ChevronDown
                  size={16}
                  color="#FFFFFF"
                  style={{
                    flexShrink: 0,
                    transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.25s ease'
                  }}
                />
              </button>

              {isOpen && (
                <div
                  style={{
                    padding: '0 1.35rem 1.25rem 1.35rem',
                    fontSize: '0.96rem',
                    lineHeight: 1.68,
                    color: 'rgba(255, 255, 255, 0.76)'
                  }}
                >
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
