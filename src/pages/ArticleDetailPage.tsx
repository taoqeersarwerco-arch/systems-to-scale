import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SLUG_REGISTRY } from '../data/slug-registry';
import { ARTICLE_CONTENTS, ArticleSource } from '../data/article-contents';
import { GhostLink } from '../components/ui/GhostLink';
import { NewsletterCta } from '../components/sections/NewsletterCta';
import { ArticleHeroChassis } from '../components/articles/ArticleHeroChassis';
import { ArticleExecutiveCockpit } from '../components/articles/ArticleExecutiveCockpit';
import { CrmArchitectureTopology } from '../components/articles/CrmArchitectureTopology';
import { CrmFailureModesExplorer } from '../components/articles/CrmFailureModesExplorer';
import { CrmFaqSection, CRM_FAQ_ITEMS, AGENTIC_CRM_FAQ_ITEMS, CDP_IDENTITY_FAQ_ITEMS, SFA_PIPELINE_FAQ_ITEMS, SERVICE_DESK_FAQ_ITEMS } from '../components/articles/CrmFaqSection';
import { ArticleReadingHud } from '../components/articles/ArticleReadingHud';
import { HeroDistortionCanvas } from '../components/articles/HeroDistortionCanvas';
import { applyArticleSeo } from '../utils/seo';
import layoutStyles from '../styles/articlePageLayout.module.css';
import { ArrowLeft, Clock, Calendar, CheckCircle2, Shield, AlertCircle, AlertTriangle, ExternalLink, HelpCircle, Layers, Info, Activity } from 'lucide-react';

const Crm3DLiveDemo = lazy(() =>
  import('../components/articles/Crm3DLiveDemo').then((m) => ({ default: m.Crm3DLiveDemo }))
);
const CrmInteractiveWorkbench = lazy(() =>
  import('../components/articles/CrmInteractiveWorkbench').then((m) => ({
    default: m.CrmInteractiveWorkbench
  }))
);
const AgenticCrmSandbox = lazy(() =>
  import('../components/articles/AgenticCrmSandbox').then((m) => ({
    default: m.AgenticCrmSandbox
  }))
);
const CdpIdentitySandbox = lazy(() =>
  import('../components/articles/CdpIdentitySandbox').then((m) => ({
    default: m.CdpIdentitySandbox
  }))
);
const SfaPipelineSandbox = lazy(() =>
  import('../components/articles/SfaPipelineSandbox').then((m) => ({
    default: m.SfaPipelineSandbox
  }))
);
const ServiceDeskSlaSandbox = lazy(() =>
  import('../components/articles/ServiceDeskSlaSandbox').then((m) => ({
    default: m.ServiceDeskSlaSandbox
  }))
);

gsap.registerPlugin(ScrollTrigger);

const TOPIC_FALLBACK_SOURCES: Record<string, ArticleSource[]> = {
  'ai-automation': [
    {
      title: 'Timeouts, Retries, and Backoff with Jitter',
      publisher: 'AWS Builders’ Library',
      url: 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/',
      note: 'Production engineering reference on why immediate retries cause outages and how jitter prevents retry storms.'
    },
    {
      title: 'Designing Idempotent APIs',
      publisher: 'Stripe Documentation',
      url: 'https://docs.stripe.com/api/idempotent_requests',
      note: 'Standard pattern for safely retrying network requests without duplicate side effects.'
    }
  ],
  'marketing-ads': [
    {
      title: 'Google Ads Auction & Ad Rank Mechanics',
      publisher: 'Google Ads Help',
      url: 'https://support.google.com/google-ads/answer/1722122',
      note: 'Official explanation of real-time ad auction bidding, quality score, and clearing prices.'
    },
    {
      title: 'OpenRTB Real-Time Bidding Specification',
      publisher: 'IAB Tech Lab',
      url: 'https://iabtechlab.com/standards/openrtb/',
      note: 'Industry protocol governing programmatic ad requests and millisecond auction responses.'
    }
  ],
  'web-design': [
    {
      title: 'Critical Rendering Path: From HTML to Pixels',
      publisher: 'MDN Web Docs',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Performance/Critical_rendering_path',
      note: 'Authoritative browser reference on DOM, CSSOM, layout, paint, and compositing.'
    },
    {
      title: 'Core Web Vitals (LCP, INP, CLS)',
      publisher: 'web.dev (Google)',
      url: 'https://web.dev/articles/vitals',
      note: 'Official performance metrics used by Google Search to evaluate page responsiveness.'
    }
  ],
  'e-commerce': [
    {
      title: 'Payment Authorization vs. Capture Lifecycle',
      publisher: 'Stripe Documentation',
      url: 'https://docs.stripe.com/payments/place-a-hold-on-a-payment-method',
      note: 'Reference on card holds, settlement timing, and preventing duplicate checkout charges.'
    },
    {
      title: 'Strong Customer Authentication (3D Secure)',
      publisher: 'EMVCo',
      url: 'https://www.emvco.com/emv-technologies/3-d-secure/',
      note: 'Global payment authentication specification for online card transactions.'
    }
  ]
};

function renderRichText(text: string): React.ReactNode {
  const regex = /\[([^\]]+)\]\(((?:\/|https?:\/\/)[^)]+)\)/g;
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  const linkStyle: React.CSSProperties = {
    color: '#FFFFFF',
    textDecoration: 'underline',
    textUnderlineOffset: '3px',
    textDecorationColor: 'rgba(255, 255, 255, 0.45)',
    fontWeight: 500
  };

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    const label = match[1];
    const url = match[2];
    const isExternal = url.startsWith('http://') || url.startsWith('https://');

    if (isExternal) {
      parts.push(
        <a
          key={`${url}-${match.index}`}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          style={linkStyle}
        >
          {label}
        </a>
      );
    } else {
      parts.push(
        <Link key={`${url}-${match.index}`} to={url} style={linkStyle}>
          {label}
        </Link>
      );
    }
    lastIdx = regex.lastIndex;
  }

  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }
  return parts.length > 0 ? parts : text;
}

export const ArticleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const bodyRef = useRef<HTMLDivElement>(null);
  // Seamless alias for legacy routing link
  const resolvedSlug = slug === 'how-ticket-routing-works' ? 'how-enterprise-crm-works' : slug;
  const article = resolvedSlug ? SLUG_REGISTRY[resolvedSlug] : undefined;
  const detailed = resolvedSlug ? ARTICLE_CONTENTS[resolvedSlug] : undefined;

  // Scroll-triggered 3D entrance animations across all article sections (silky non-edgy curve)
  useEffect(() => {
    if (!bodyRef.current) return;
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray<HTMLElement>('.sts-scroll-3d');
      blocks.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: isReduced ? 1 : 0, y: isReduced ? 0 : 22, rotateX: isReduced ? 0 : 2 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: isReduced ? 0.15 : 1.05,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true
            }
          }
        );
      });
    }, bodyRef);

    return () => ctx.revert();
  }, [resolvedSlug]);

  const activeFaqs =
    resolvedSlug === 'agentic-ai-in-crm-explained'
      ? AGENTIC_CRM_FAQ_ITEMS
      : resolvedSlug === 'cdp-identity-resolution-crm'
      ? CDP_IDENTITY_FAQ_ITEMS
      : resolvedSlug === 'sales-force-automation-pipeline-mechanics'
      ? SFA_PIPELINE_FAQ_ITEMS
      : resolvedSlug === 'service-desk-routing-sla-architecture'
      ? SERVICE_DESK_FAQ_ITEMS
      : resolvedSlug === 'how-enterprise-crm-works'
      ? CRM_FAQ_ITEMS
      : undefined;

  const activeSources =
    detailed?.sources || TOPIC_FALLBACK_SOURCES[article?.topicSlug || ''] || [];

  // Dynamic SERP Title, Canonical, OG/Twitter Tags & Unified @graph JSON-LD Schema
  useEffect(() => {
    if (!article) return;
    return applyArticleSeo({
      slug: article.slug,
      title: article.title,
      description: article.beginnerStandfirst || article.standfirst,
      topic: article.topic,
      topicSlug: article.topicSlug,
      focusKeyword: article.focusKeyword,
      publishDate: article.publishDate,
      faqs: activeFaqs,
      citations: activeSources.map((s) => s.url)
    });
  }, [article, activeFaqs, activeSources]);

  if (!article) {
    return (
      <div className="sts-container" style={{ padding: '10rem 0', textAlign: 'center' }}>
        <h1 style={{ marginBottom: '1rem' }}>Article Not Found</h1>
        <p style={{ marginBottom: '2rem' }}>The requested article does not exist in our registry.</p>
        <Link to="/articles" style={{ color: 'var(--sts-brass)', textDecoration: 'underline' }}>
          Back to all articles
        </Link>
      </div>
    );
  }

  return (
    <article style={{ paddingBottom: '6rem', position: 'relative', overflowX: 'hidden' }}>
      {/* Subtle Living Background Distortion Field */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          opacity: 0.22,
          pointerEvents: 'none'
        }}
        aria-hidden="true"
      >
        <HeroDistortionCanvas />
      </div>

      {/* Floating Reading Progress Telemetry Bar (Docked only when scrolled past hero) */}
      <ArticleReadingHud />

      {/* Hero Section (2-Column 3D-Alive Observatory Stage) */}
      <ArticleHeroChassis
        slug={article.slug}
        topic={article.topic}
        topicSlug={article.topicSlug}
        type={article.type}
        title={article.title}
        standfirst={article.beginnerStandfirst || article.standfirst}
        publishDate={article.publishDate || 'Nov 02, 2026'}
        readingTime={article.readingTime || '12 min read'}
      />

      <div ref={bodyRef} className="sts-container" style={{ position: 'relative', zIndex: 2, paddingTop: '3rem' }}>
        {detailed ? (
          <div className={layoutStyles.articleContainer}>
            {/* First Section: Executive Cockpit (Answer Island & Architectural Spec Sheet) */}
            <div id="cockpit" className="sts-scroll-3d" style={{ scrollMarginTop: '100px' }}>
              <ArticleExecutiveCockpit
                answerIsland={detailed.answerIsland}
                keyTakeaways={detailed.keyTakeaways}
                rfcCode={
                  resolvedSlug === 'agentic-ai-in-crm-explained'
                    ? 'CRM-AI'
                    : resolvedSlug === 'cdp-identity-resolution-crm'
                    ? 'CRM-CDP'
                    : resolvedSlug === 'sales-force-automation-pipeline-mechanics'
                    ? 'CRM-SFA'
                    : resolvedSlug === 'service-desk-routing-sla-architecture'
                    ? 'CRM-SLA'
                    : 'CRM-CORE'
                }
              />
            </div>

            {/* Second Section: Bespoke 3D Interactive Demo (Per Article) */}
            <div id="demo-3d" className="sts-scroll-3d" style={{ scrollMarginTop: '100px' }}>
              <Suspense fallback={<div style={{ minHeight: '420px' }} />}>
                {resolvedSlug === 'agentic-ai-in-crm-explained' ? (
                  <AgenticCrmSandbox />
                ) : resolvedSlug === 'cdp-identity-resolution-crm' ? (
                  <CdpIdentitySandbox />
                ) : resolvedSlug === 'sales-force-automation-pipeline-mechanics' ? (
                  <SfaPipelineSandbox />
                ) : resolvedSlug === 'service-desk-routing-sla-architecture' ? (
                  <ServiceDeskSlaSandbox />
                ) : (
                  <Crm3DLiveDemo />
                )}
              </Suspense>
            </div>

            {/* Third Section: Long-Form Deep Dive in Logical Start-to-Finish Order */}
            <div className={layoutStyles.sectionsStack}>

            {/* Sections 1–5 (with Interactive Workbench inserted right after Mechanism 04 for Core CRM) */}
            {detailed.sections.map((sec, secIdx) => (
              <React.Fragment key={secIdx}>
              {secIdx === 4 && resolvedSlug === 'how-enterprise-crm-works' && (
                <div id="workbench" className="sts-scroll-3d" style={{ scrollMarginTop: '100px' }}>
                  <Suspense fallback={<div style={{ minHeight: '420px' }} />}>
                    <CrmInteractiveWorkbench />
                  </Suspense>
                </div>
              )}
              <section
                id={`mechanism-0${secIdx + 1}`}
                className={`${layoutStyles.mechanismCard} sts-scroll-3d`}
              >
                <h2 className={layoutStyles.sectionTitle}>
                  {sec.title}
                </h2>

                <div className={layoutStyles.leadProse}>
                  {sec.content.map((p, pIdx) => (
                    <p key={pIdx}>
                      {renderRichText(p)}
                    </p>
                  ))}
                </div>

                {/* Subsections in balanced 3D cards */}
                {sec.subsections && sec.subsections.length > 0 && (
                  <div className={layoutStyles.subsectionGrid}>
                    {sec.subsections.map((sub, subIdx) => (
                      <div key={subIdx} className={layoutStyles.subsectionCard}>
                        <h3 className={layoutStyles.subsectionTitle}>
                          {sub.title}
                        </h3>
                        {sub.content.map((subP, subPIdx) => (
                          <p key={subPIdx} className={layoutStyles.subsectionText}>
                            {renderRichText(subP)}
                          </p>
                        ))}
                      </div>
                    ))}
                  </div>
                )}

                {/* Architecture Topology / ASCII Diagram */}
                {sec.diagramAscii && (
                  sec.diagramTitle?.includes('Reference Topology') ? (
                    <CrmArchitectureTopology rawAscii={sec.diagramAscii} />
                  ) : (
                    <div style={{ marginTop: '1rem', marginBottom: '1rem' }}>
                      {sec.diagramTitle && (
                        <div style={{ fontSize: '0.75rem', fontFamily: 'var(--sts-font-mono)', color: 'rgba(255, 255, 255, 0.45)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.4rem' }}>
                          // {sec.diagramTitle}
                        </div>
                      )}
                      <pre
                        style={{
                          background: 'rgba(255, 255, 255, 0.015)',
                          border: '1px solid rgba(255, 255, 255, 0.06)',
                          borderRadius: '12px',
                          padding: '1.25rem',
                          fontFamily: 'var(--sts-font-mono)',
                          fontSize: '0.8rem',
                          lineHeight: 1.45,
                          color: 'rgba(255, 255, 255, 0.85)',
                          overflowX: 'auto',
                          margin: 0
                        }}
                      >
                        {sec.diagramAscii}
                      </pre>
                    </div>
                  )
                )}

                {/* Code Block */}
                {sec.codeBlock && (
                  <div style={{ marginTop: '0.75rem', marginBottom: '0.75rem' }}>
                    <div style={{ fontSize: '0.75rem', fontFamily: 'var(--sts-font-mono)', color: '#FFFFFF', letterSpacing: '0.06em', marginBottom: '0.4rem' }}>
                      // {sec.codeBlock.title}
                    </div>
                    <pre
                      style={{
                        background: 'rgba(255, 255, 255, 0.015)',
                        border: '1px solid rgba(255, 255, 255, 0.06)',
                        borderRadius: '12px',
                        padding: '1.25rem',
                        fontFamily: 'var(--sts-font-mono)',
                        fontSize: '0.82rem',
                        lineHeight: 1.5,
                        color: '#F4F4F5',
                        overflowX: 'auto',
                        margin: 0
                      }}
                    >
                      {sec.codeBlock.code}
                    </pre>
                  </div>
                )}

                {/* Formula */}
                {sec.formula && (
                  <div
                    style={{
                      background: 'rgba(255, 255, 255, 0.018)',
                      border: '1px solid rgba(255, 255, 255, 0.07)',
                      borderRadius: '12px',
                      padding: '1.25rem 1.5rem',
                      fontFamily: 'var(--sts-font-mono)',
                      fontSize: '0.92rem',
                      lineHeight: 1.6,
                      color: '#F4F4F5',
                      marginTop: '0.5rem',
                      marginBottom: '0.5rem'
                    }}
                  >
                    <div style={{ color: '#FFFFFF', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                      {sec.formula.expression}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'rgba(255, 255, 255, 0.65)' }}>
                      {sec.formula.explanation}
                    </div>
                  </div>
                )}

                {/* Failure Modes Interactive Explorer or Standard Data Table */}
                {sec.table && (
                  sec.badge === 'Part 05' || sec.badge === 'Mechanism 05' ? (
                    <CrmFailureModesExplorer />
                  ) : (
                    <div style={{ marginTop: '1rem', marginBottom: '1rem', overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', textAlign: 'left' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.16)' }}>
                            {sec.table.headers.map((h, hIdx) => (
                              <th key={hIdx} style={{ padding: '0.75rem 1rem', color: '#FFFFFF', fontFamily: 'var(--sts-font-mono)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {sec.table.rows.map((row, rIdx) => (
                            <tr key={rIdx} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.06)', background: rIdx % 2 === 0 ? 'rgba(255, 255, 255, 0.02)' : 'transparent' }}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} style={{ padding: '0.85rem 1rem', color: cIdx === 0 ? '#FFFFFF' : 'rgba(255, 255, 255, 0.7)', fontWeight: cIdx === 0 ? 600 : 400, verticalAlign: 'top', lineHeight: 1.5 }}>
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                )}

                {/* Callout */}
                {sec.callout && (
                  <div
                    style={{
                      marginTop: '0.75rem',
                      padding: '1.25rem 1.5rem',
                      borderRadius: '12px',
                      background: 'rgba(255, 255, 255, 0.018)',
                      border: '1px solid rgba(255, 255, 255, 0.07)',
                      borderLeft: '2px solid rgba(255, 255, 255, 0.45)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.4rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#FFFFFF', fontWeight: 600, fontSize: '0.9rem' }}>
                      {sec.callout.type === 'warning' ? <AlertTriangle size={15} color="#FFFFFF" /> : <Info size={15} color="#FFFFFF" />}
                      <span>{sec.callout.title}</span>
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.75)', lineHeight: 1.6 }}>
                      {sec.callout.text}
                    </div>
                  </div>
                )}
              </section>
              </React.Fragment>
            ))}

            {/* Frequently Asked Questions (SERP Rich Results) */}
            {activeFaqs && (
              <CrmFaqSection
                items={activeFaqs}
                heading={
                  resolvedSlug === 'agentic-ai-in-crm-explained'
                    ? 'Frequently Asked Questions About AI Agents in CRM'
                    : resolvedSlug === 'cdp-identity-resolution-crm'
                    ? 'Frequently Asked Questions About CRM Identity Resolution'
                    : resolvedSlug === 'sales-force-automation-pipeline-mechanics'
                    ? 'Frequently Asked Questions About Sales Force Automation'
                    : resolvedSlug === 'service-desk-routing-sla-architecture'
                    ? 'Frequently Asked Questions About Service CRM Routing & SLAs'
                    : 'Frequently Asked Questions About Enterprise CRM'
                }
              />
            )}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3.5rem', fontSize: '1.08rem', lineHeight: 1.75, color: '#D4D0C8' }}>
            {/* Question 1: What it is */}
            <section>
              <div className="sts-badge sts-badge-steel" style={{ marginBottom: '0.75rem' }}>
                <span>Question 01</span>
              </div>
              <h2 style={{ fontSize: '1.85rem', color: 'var(--sts-bone)', marginBottom: '1.25rem' }}>
                What is the mechanism?
              </h2>
              <p style={{ marginBottom: '1.5rem' }}>
                At its physical layer, an <strong>{article.focusKeyword}</strong> is a deterministic coordination contract designed to preserve data integrity across untrusted network boundaries. When systems fail under load, failure is rarely caused by syntax errors—it occurs because distributed components hold contradictory assumptions about state.
              </p>
              <p>
                In conventional single-server setups, transactions rely on database row-level locking (ACID properties). But when you cross process boundaries into distributed microservices or third-party APIs, network packets are routinely dropped, duplicated, or delayed. The mechanism exists specifically to guarantee execution certainty without requiring distributed two-phase commits.
              </p>
            </section>

            {/* Question 2: How it works */}
            <section>
              <div className="sts-badge sts-badge-steel" style={{ marginBottom: '0.75rem' }}>
                <span>Question 02</span>
              </div>
              <h2 style={{ fontSize: '1.85rem', color: 'var(--sts-bone)', marginBottom: '1.25rem' }}>
                How does it physically execute?
              </h2>
              <p style={{ marginBottom: '1.5rem' }}>
                Consider the step-by-step lifecycle of an in-flight payload as it navigates the pipeline:
              </p>

              <div
                style={{
                  background: '#07090A',
                  border: '1px solid var(--sts-border)',
                  borderRadius: '8px',
                  padding: '1.5rem',
                  fontFamily: 'var(--sts-font-mono)',
                  fontSize: '0.85rem',
                  lineHeight: 1.6,
                  marginBottom: '1.75rem'
                }}
              >
                <div style={{ color: 'var(--sts-brass)', marginBottom: '0.5rem' }}>
                  // State Machine Transition Sequence
                </div>
                <div>1. Ingress: Request received with unique Client-Token UUID</div>
                <div>2. Mutex Lock: Worker checks Redis key with 60s lease window</div>
                <div>3. Execution: Downstream HTTP POST dispatched with 4000ms timeout</div>
                <div>4. Fault Catch: If 5xx received, calculate exponential jitter: t = min(M, B * 2^n)</div>
                <div>5. Finality: State written to PostgreSQL with write-ahead-log commit</div>
              </div>

              <p>
                By separating the lock acquisition from execution settlement, the system ensures that even if the client application disconnects mid-flight, the server will either finalize the work cleanly or allow a clean idempotent retry without compounding state corruption.
              </p>
            </section>

            {/* Question 3: Why it matters */}
            <section>
              <div className="sts-badge sts-badge-steel" style={{ marginBottom: '0.75rem' }}>
                <span>Question 03</span>
              </div>
              <h2 style={{ fontSize: '1.85rem', color: 'var(--sts-bone)', marginBottom: '1.25rem' }}>
                Why does conventional intuition break under load?
              </h2>
              <p style={{ marginBottom: '1.5rem' }}>
                The most common architectural fallacy is assuming that retrying an operation immediately will recover the transaction. When an upstream dependency (such as a database or third-party payment provider) suffers a minor slowdown, immediate retry logic from thousands of clients generates a catastrophic <em>thundering herd</em>.
              </p>
              <p>
                Instead of giving the recovering dependency breathing room to drain its queue, immediate retries flood the server with 2x to 10x normal traffic volume, turning a temporary 100ms blip into a multi-hour cascading platform outage.
              </p>
            </section>
          </div>
        )}

        {/* Sources & Primary Authority Citations (E-E-A-T) */}
        {activeSources.length > 0 && (
          <section className={`${layoutStyles.relatedSection} sts-scroll-3d`} aria-label="Sources and References">
            <div className={layoutStyles.relatedHeader}>
              <div>
                <h2 className={layoutStyles.relatedTitle}>
                  Sources &amp; Primary References
                </h2>
                <p className={layoutStyles.relatedSub}>
                  Verified documentation, standards, and industry research cited in this guide.
                </p>
              </div>
            </div>

            <div className={layoutStyles.relatedGrid}>
              {activeSources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={layoutStyles.relatedCard3D}
                  style={{ textDecoration: 'none' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                    <span style={{ fontFamily: 'var(--sts-font-mono)', fontSize: '0.68rem', color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      {src.publisher}
                    </span>
                    <ExternalLink size={13} color="rgba(255,255,255,0.65)" />
                  </div>
                  <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.35 }}>
                    {src.title}
                  </div>
                  <p className={layoutStyles.relatedDesc}>{src.note}</p>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Related Guides in 3D Rounded Cards */}
        <section className={`${layoutStyles.relatedSection} sts-scroll-3d`} aria-label="Related Guides">
          <div className={layoutStyles.relatedHeader}>
            <div>
              <h2 className={layoutStyles.relatedTitle}>
                Related Guides in {article.topic}
              </h2>
              <p className={layoutStyles.relatedSub}>
                Continue exploring connected systems. Published guides are live; others are in active research.
              </p>
            </div>

            <Link to={`/topics/${article.topicSlug}`} className={layoutStyles.topicHubLink}>
              View All {article.topic} &rarr;
            </Link>
          </div>

          <div className={layoutStyles.relatedGrid}>
            {article.ghostLinks.map((targetSlug) => {
              const targetArticle = SLUG_REGISTRY[targetSlug];
              return (
                <div key={targetSlug} className={layoutStyles.relatedCard3D}>
                  <GhostLink slug={targetSlug} showBadge />
                  {targetArticle && (
                    <p className={layoutStyles.relatedDesc}>
                      {targetArticle.beginnerStandfirst || targetArticle.standfirst}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Editorial Standards & Accuracy */}
        <div className={layoutStyles.editorialCard}>
          <Shield size={18} color="#FFFFFF" style={{ flexShrink: 0, marginTop: '0.2rem' }} />
          <div>
            <h4 style={{ fontSize: '0.92rem', color: '#FFFFFF', margin: '0 0 0.35rem 0', fontWeight: 600 }}>
              Editorial Standards &amp; Accuracy
            </h4>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'rgba(255, 255, 255, 0.62)', lineHeight: 1.6 }}>
              Every guide on Systems to Scale is researched from real-world production architectures and written for clarity. Published by Uniqentic—we never accept sponsored placements or use fabricated examples.
            </p>
          </div>
        </div>

        {/* Corrections Commitment Block */}
        <div
          style={{
            marginTop: '1.5rem',
            fontSize: '0.82rem',
            color: 'rgba(255, 255, 255, 0.45)',
            textAlign: 'center'
          }}
        >
          Spot an error or outdated detail? Email our editorial team at{' '}
          <a href="mailto:corrections@systemstoscale.tech" style={{ color: '#FFFFFF', textDecoration: 'underline' }}>
            corrections@systemstoscale.tech
          </a>
          . We review every note within 48 hours.
        </div>

        {/* Bottom Newsletter */}
        <div style={{ marginTop: '5rem' }}>
          <NewsletterCta topicTag={article.topicSlug} />
        </div>
      </div>
    </article>
  );
};
