import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowLeft, Calendar, Clock, Play } from 'lucide-react';
import { HeroDistortionCanvas } from './HeroDistortionCanvas';
import styles from '../../styles/articleHeroChassis.module.css';

export interface ArticleHeroChassisProps {
  topic: string;
  topicSlug: string;
  type?: 'Pillar' | 'Cluster';
  title: string;
  standfirst: string;
  publishDate?: string;
  readingTime?: string;
}

const DEAL_STAGES = ['Discovery', 'Proposal', 'Negotiation', 'Closed-Won'];

export const ArticleHeroChassis: React.FC<ArticleHeroChassisProps> = ({
  topic,
  topicSlug,
  title,
  standfirst,
  publishDate = 'Nov 02, 2026',
  readingTime = '12 min read'
}) => {
  const [tilt, setTilt] = useState({ rotateX: 3, rotateY: -8 });
  const [crmTab, setCrmTab] = useState<'contacts' | 'deals' | 'support'>('contacts');
  const [acmeStageIdx, setAcmeStageIdx] = useState(1);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 10).toFixed(2)),
      rotateY: Number((x * 14 - 5).toFixed(2))
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 3, rotateY: -8 });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      className={styles.heroChassis}
      aria-label={`${title} Header`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Living Atmospheric Distortion Canvas */}
      <HeroDistortionCanvas />
      <div className={styles.readingPocket} aria-hidden="true" />

      {/* 4-Corner Observatory Reticles */}
      <div className={styles.reticleTl} aria-hidden="true" />
      <div className={styles.reticleTr} aria-hidden="true" />
      <div className={styles.reticleBl} aria-hidden="true" />
      <div className={styles.reticleBr} aria-hidden="true" />

      <div className={styles.innerContainer}>
        {/* Clean Top Breadcrumb + Date/Read Time */}
        <div className={styles.breadcrumbRow}>
          <Link to={`/topics/${topicSlug}`} className={styles.backLink}>
            <ArrowLeft size={14} />
            <span>{topic}</span>
          </Link>

          <div className={styles.metaCluster}>
            <span className={styles.metaInlineItem}>
              <Clock size={13} />
              <span>{readingTime}</span>
            </span>
            <span className={styles.metaInlineItem}>
              <Calendar size={13} />
              <span>{publishDate}</span>
            </span>
          </div>
        </div>

        {/* 2-Column Hero Grid */}
        <div className={styles.heroGrid}>
          {/* Left Column: Clean Title, Standfirst & Actions (No Noise Labels) */}
          <div className={styles.heroLeft}>
            <h1 className={styles.headline}>{title}</h1>

            <p className={styles.standfirst}>{standfirst}</p>

            <div className={styles.ctaRow}>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => scrollToSection('demo-3d')}
              >
                <Play size={13} fill="currentColor" />
                <span>Launch 3D Demo CRM</span>
              </button>

              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => scrollToSection('cockpit')}
              >
                <ArrowDown size={13} />
                <span>Read System Blueprint</span>
              </button>
            </div>

            <div className={styles.statsStrip}>
              <div className={styles.statItem}>
                <span className={styles.statNum}>4+ &rarr; 1</span>
                <span className={styles.statDesc}>Signals stitched into one profile</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statNum}>&lt; 100ms</span>
                <span className={styles.statDesc}>Live urgent alert routing</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statNum}>5 Fixes</span>
                <span className={styles.statDesc}>Real-world CRM traps solved</span>
              </div>
            </div>
          </div>

          {/* Right Column: 3D-Tilted Real Mini-CRM Workspace */}
          <div className={styles.heroRight}>
            <div
              className={styles.crmWindow3D}
              style={{
                transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`
              }}
            >
              {/* Mini-CRM Top Navigation */}
              <div className={styles.crmTopBar}>
                <div className={styles.crmBrand}>
                  <span className={styles.eyebrowDot} />
                  <span>Acme CRM</span>
                </div>

                <div className={styles.crmTabs}>
                  <button
                    type="button"
                    className={`${styles.crmTab} ${crmTab === 'contacts' ? styles.crmTabActive : ''}`}
                    onClick={() => setCrmTab('contacts')}
                  >
                    Contacts
                  </button>
                  <button
                    type="button"
                    className={`${styles.crmTab} ${crmTab === 'deals' ? styles.crmTabActive : ''}`}
                    onClick={() => setCrmTab('deals')}
                  >
                    Deals
                  </button>
                  <button
                    type="button"
                    className={`${styles.crmTab} ${crmTab === 'support' ? styles.crmTabActive : ''}`}
                    onClick={() => setCrmTab('support')}
                  >
                    Support
                  </button>
                </div>
              </div>

              {/* Mini-CRM Live Content */}
              <div className={styles.crmBody}>
                {crmTab === 'contacts' && (
                  <>
                    <div className={styles.contactHeader}>
                      <div>
                        <div className={styles.contactName}>Alex Rivera</div>
                        <div className={styles.contactMeta}>CTO · Acme Global · alex@acmeglobal.com</div>
                      </div>
                      <span className={styles.healthPill}>Health 92%</span>
                    </div>

                    <div className={styles.contactFields}>
                      <div className={styles.fieldBox}>
                        <div className={styles.fieldLabel}>Plan</div>
                        <div className={styles.fieldVal}>$64,000/yr</div>
                      </div>
                      <div className={styles.fieldBox}>
                        <div className={styles.fieldLabel}>Owner</div>
                        <div className={styles.fieldVal}>Sarah Chen</div>
                      </div>
                      <div className={styles.fieldBox}>
                        <div className={styles.fieldLabel}>Sources</div>
                        <div className={styles.fieldVal}>4 Linked</div>
                      </div>
                    </div>

                    <div className={styles.activityList}>
                      <div className={styles.activityRow}>
                        <span>Paid Stripe renewal invoice</span>
                        <span className={styles.activityTime}>2m ago</span>
                      </div>
                      <div className={styles.activityRow}>
                        <span>Viewed enterprise pricing page (3x)</span>
                        <span className={styles.activityTime}>18m ago</span>
                      </div>
                      <div className={styles.activityRow}>
                        <span>Support ticket #902 resolved</span>
                        <span className={styles.activityTime}>1d ago</span>
                      </div>
                    </div>
                  </>
                )}

                {crmTab === 'deals' && (
                  <>
                    <div className={styles.dealRow}>
                      <div className={styles.dealInfo}>
                        <span className={styles.dealTitle}>Acme Global — Annual Expansion</span>
                        <span className={styles.dealSub}>$64,000 · Stage: {DEAL_STAGES[acmeStageIdx]}</span>
                      </div>
                      <button
                        type="button"
                        className={styles.stageBtn}
                        onClick={() => setAcmeStageIdx((i) => (i + 1) % DEAL_STAGES.length)}
                      >
                        Advance Stage &rarr;
                      </button>
                    </div>

                    <div className={styles.dealRow}>
                      <div className={styles.dealInfo}>
                        <span className={styles.dealTitle}>Starlight Tech — Team Rollout</span>
                        <span className={styles.dealSub}>$28,000 · Stage: Proposal</span>
                      </div>
                      <span className={styles.activityTime}>Owner: M. Lee</span>
                    </div>

                    <div className={styles.dealRow}>
                      <div className={styles.dealInfo}>
                        <span className={styles.dealTitle}>Vertex Dynamics — Pilot</span>
                        <span className={styles.dealSub}>$15,000 · Stage: Discovery</span>
                      </div>
                      <span className={styles.activityTime}>Owner: S. Chen</span>
                    </div>
                  </>
                )}

                {crmTab === 'support' && (
                  <>
                    <div className={styles.dealRow}>
                      <div className={styles.dealInfo}>
                        <span className={styles.dealTitle}>#1 Urgent: Invoice payment failed</span>
                        <span className={styles.dealSub}>Acme Global · Routed to Senior Billing</span>
                      </div>
                      <span className={styles.healthPill}>P1</span>
                    </div>

                    <div className={styles.dealRow}>
                      <div className={styles.dealInfo}>
                        <span className={styles.dealTitle}>#2 Add 15 new team seats</span>
                        <span className={styles.dealSub}>Starlight Tech · Assigned to Account Mgr</span>
                      </div>
                      <span className={styles.activityTime}>12m wait</span>
                    </div>

                    <div className={styles.dealRow}>
                      <div className={styles.dealInfo}>
                        <span className={styles.dealTitle}>#3 Where can I download my receipt?</span>
                        <span className={styles.dealSub}>Vertex Dynamics · Answered by AI</span>
                      </div>
                      <span className={styles.activityTime}>Resolved</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
