import React from 'react';
import { Link } from 'react-router-dom';
import { ArticleEntry } from '../../data/slug-registry';
import { ArrowRight } from 'lucide-react';
import styles from '../../styles/aiAutomationArchive.module.css';

interface AiAutomationArchiveProps {
  articles: ArticleEntry[];
}

const STEP_META: Record<string, { order: number; label: string }> = {
  'webhooks-vs-polling': { order: 1, label: 'Step 1 · Triggering' },
  'idempotency-keys': { order: 2, label: 'Step 2 · Avoiding Duplicates' },
  'retry-and-backoff': { order: 3, label: 'Step 3 · Safe Retries' },
  'dead-letter-queues': { order: 4, label: 'Step 4 · Error Safety Net' }
};

export const AiAutomationArchive: React.FC<AiAutomationArchiveProps> = ({ articles }) => {
  const pillar = articles.find((a) => a.type === 'Pillar');
  const clusters = articles
    .filter((a) => a.type === 'Cluster')
    .sort((a, b) => (STEP_META[a.slug]?.order ?? 99) - (STEP_META[b.slug]?.order ?? 99));

  if (articles.length === 0) {
    return (
      <div className={styles.emptyState}>
        No guides match your search. Clear the filter or request a topic below.
      </div>
    );
  }

  return (
    <div className={styles.archiveWrapper}>
      {/* Top Full-Width "Start Here" Foundational Guide */}
      {pillar && (
        <article className={styles.pillarBanner}>
          <div className={styles.pillarContent}>
            <div className={styles.pillarBadges}>
              <span className={styles.startHereBadge}>Start Here · Foundational Guide</span>
              {pillar.status === 'published' && (
                <span className={styles.livePill}>Live</span>
              )}
            </div>

            <h3 className={styles.pillarTitle}>
              {pillar.status === 'published' ? (
                <Link to={`/articles/${pillar.slug}`}>{pillar.title}</Link>
              ) : (
                pillar.title
              )}
            </h3>

            <p className={styles.pillarSummary}>
              {pillar.beginnerStandfirst || pillar.standfirst}
            </p>

            <div className={styles.pillarFooter}>
              <span className={styles.pillarMeta}>
                {pillar.publishDate ? `${pillar.publishDate} · ` : ''}
                {pillar.readingTime || '9 min read'}
              </span>

              {pillar.status === 'published' && (
                <Link to={`/articles/${pillar.slug}`} className={styles.readButton}>
                  <span>Read Guide</span>
                  <ArrowRight size={14} />
                </Link>
              )}
            </div>
          </div>

          {/* Static Pure-CSS 4-Step Learning Map */}
          <div className={styles.stepMapPanel} aria-label="4-step learning path">
            <div className={styles.stepMapLabel}>What This Guide Covers</div>
            <div className={styles.stepMapRow}>
              <span className={styles.stepMapNum}>1</span>
              <span>How incoming triggers start a task</span>
            </div>
            <div className={styles.stepMapRow}>
              <span className={styles.stepMapNum}>2</span>
              <span>How IDs stop tasks from running twice</span>
            </div>
            <div className={styles.stepMapRow}>
              <span className={styles.stepMapNum}>3</span>
              <span>Why waiting before retrying stops crashes</span>
            </div>
            <div className={styles.stepMapRow}>
              <span className={styles.stepMapNum}>4</span>
              <span>Where failed tasks go so nothing is lost</span>
            </div>
          </div>
        </article>
      )}

      {/* Balanced 2x2 Grid for the 4 Step-Mapped Guides */}
      {clusters.length > 0 && (
        <div className={styles.clusterGrid}>
          {clusters.map((article) => {
            const isLive = article.status === 'published';
            const stepLabel = STEP_META[article.slug]?.label || 'Deep Dive';

            return (
              <article
                key={article.slug}
                className={`${styles.clusterCard} ${!isLive ? styles.clusterCardPlanned : ''}`}
              >
                <div>
                  <div className={styles.cardTopRow}>
                    <span className={styles.stepTag}>{stepLabel}</span>
                    {isLive ? (
                      <span className={styles.livePill}>Live</span>
                    ) : (
                      <span className={styles.comingSoonTag}>Coming Soon</span>
                    )}
                  </div>

                  <h3 className={styles.clusterTitle}>
                    {isLive ? (
                      <Link to={`/articles/${article.slug}`}>{article.title}</Link>
                    ) : (
                      article.title
                    )}
                  </h3>

                  <p className={styles.clusterSummary}>
                    {article.beginnerStandfirst || article.standfirst}
                  </p>
                </div>

                <div className={styles.clusterFooter}>
                  <span className={styles.pillarMeta}>
                    {article.publishDate
                      ? `${article.publishDate} · ${article.readingTime || '6 min read'}`
                      : article.readingTime || 'Guide in queue'}
                  </span>

                  {isLive ? (
                    <Link to={`/articles/${article.slug}`} className={styles.readLink}>
                      <span>Read</span>
                      <ArrowRight size={13} />
                    </Link>
                  ) : (
                    <span className={styles.comingSoonTag}>In Queue</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
