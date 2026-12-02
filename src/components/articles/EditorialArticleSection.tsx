import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArticleSection } from '../../data/article-contents';
import { CrmArchitectureTopology } from './CrmArchitectureTopology';
import { CrmFailureModesExplorer } from './CrmFailureModesExplorer';
import styles from '../../styles/editorialSection.module.css';

export function renderRichText(text: string, linkClassName?: string): React.ReactNode {
  const regex = /(\[([^\]]+)\]\(((?:\/|https?:\/\/)[^)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`)/g;
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  const fallbackLinkStyle: React.CSSProperties | undefined = linkClassName
    ? undefined
    : {
        color: '#F4F4F5',
        textDecoration: 'underline',
        textUnderlineOffset: '3px',
        textDecorationColor: 'rgba(255, 255, 255, 0.35)',
        fontWeight: 500
      };

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }

    if (match[2] && match[3]) {
      const label = match[2];
      const url = match[3];
      const isExternal = url.startsWith('http://') || url.startsWith('https://');

      if (isExternal) {
        parts.push(
          <a
            key={`${url}-${match.index}`}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClassName}
            style={fallbackLinkStyle}
          >
            {label}
          </a>
        );
      } else {
        parts.push(
          <Link
            key={`${url}-${match.index}`}
            to={url}
            className={linkClassName}
            style={fallbackLinkStyle}
          >
            {label}
          </Link>
        );
      }
    } else if (match[4]) {
      parts.push(
        <strong key={`b-${match.index}`} style={{ color: '#F4F4F5', fontWeight: 600 }}>
          {match[4]}
        </strong>
      );
    } else if (match[5]) {
      parts.push(
        <code
          key={`c-${match.index}`}
          style={{
            fontFamily: 'ui-monospace, SFMono-Regular, JetBrains Mono, Menlo, monospace',
            fontSize: '0.88em',
            color: '#F4F4F5',
            background: 'rgba(255, 255, 255, 0.06)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '4px',
            padding: '0.1em 0.38em'
          }}
        >
          {match[5]}
        </code>
      );
    }

    lastIdx = regex.lastIndex;
  }

  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }
  return parts.length > 0 ? parts : text;
}

export interface EditorialArticleSectionProps {
  section: ArticleSection;
  index: number;
  totalSections?: number;
}

export const EditorialArticleSection: React.FC<EditorialArticleSectionProps> = ({
  section,
  index
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const ordLabel = String(index + 1).padStart(2, '0');

  // Gentle intersection reveal scoped to `.rv` children
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>(`.${styles.rv}`));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add(styles.rvIn));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.rvIn);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
    );

    targets.forEach((el, idx) => {
      el.style.transitionDelay = `${(idx % 3) * 60}ms`;
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [section]);

  const hasTopSidenotes = Boolean(section.sidenotes && section.sidenotes.length > 0);
  const hasClosingSidenotes = Boolean(
    section.closingSidenotes && section.closingSidenotes.length > 0
  );

  return (
    <article
      ref={sectionRef}
      id={`mechanism-${ordLabel}`}
      className={styles.docShell}
    >
      <div className={styles.docGrid}>
        {/* Full-Span Header Row (Flush Left) */}
        <header className={styles.headerBand}>
          {(section.kicker || section.badge) && (
            <div className={`${styles.kicker} ${styles.rv}`}>
              {section.kicker || section.badge}
            </div>
          )}

          <h2 className={`${styles.heading} ${styles.rv}`}>
            {section.title}
            {section.titleHighlight && (
              <>
                {' '}
                <span className={styles.headingHl}>{section.titleHighlight}</span>
              </>
            )}
          </h2>
          <div className={styles.headerRule} />
        </header>

        {/* Opening Reading Column (Full Width Unless Accompanied by Margin Sidenotes) */}
        <div className={hasTopSidenotes ? styles.col : styles.colFull}>
          {section.lede && (
            <p className={`${styles.lede} ${styles.rv}`}>
              {renderRichText(section.lede, styles.proseLink)}
            </p>
          )}

          {section.content.map((p, pIdx) => (
            <p key={pIdx} className={`${styles.proseP} ${styles.rv}`}>
              {renderRichText(p, styles.proseLink)}
            </p>
          ))}
        </div>

        {/* Optional Right Margin Sidenotes */}
        {hasTopSidenotes && (
          <div className={styles.side}>
            {section.sidenotes!.map((sn, snIdx) => (
              <div key={snIdx} className={`${styles.sn} ${styles.rv}`}>
                <div className={styles.snK}>{sn.kicker}</div>
                {sn.title && <div className={styles.snT}>{sn.title}</div>}
                {sn.text && (
                  <p className={styles.snP}>{renderRichText(sn.text, styles.proseLink)}</p>
                )}
                {sn.specimens && sn.specimens.length > 0 && (
                  <div>
                    {sn.specimens.map((sp, spIdx) => (
                      <div key={spIdx} className={styles.spec}>
                        <b>{sp.title}</b>
                        <span>{sp.detail}</span>
                      </div>
                    ))}
                  </div>
                )}
                {sn.specimenFooter && <div className={styles.snX}>{sn.specimenFooter}</div>}
                {sn.metrics && sn.metrics.length > 0 && (
                  <div className={styles.snList}>
                    {sn.metrics.map((m, mIdx) => (
                      <div key={mIdx} className={styles.snRow}>
                        <span>{m.label}</span>
                        <em>{m.value}</em>
                      </div>
                    ))}
                  </div>
                )}
                {sn.source && <div className={styles.snSrc}>{sn.source}</div>}
              </div>
            ))}
          </div>
        )}

        {/* Full-Span Structured Display Equation (Typographic, No Graphs) */}
        {section.equationDisplay ? (
          <div className={`${styles.eqw} ${styles.rv}`}>
            <div className={styles.eqK}>{section.equationDisplay.kicker}</div>
            <div className={styles.eq}>
              {section.equationDisplay.mode === 'fraction' && section.equationDisplay.numerator ? (
                <div className={styles.frac}>
                  <div className={styles.fracN}>
                    {section.equationDisplay.numerator.map((t, tIdx) => (
                      <React.Fragment key={tIdx}>
                        <div className={styles.term}>
                          <b>{t.label}</b>
                          <span>{t.value}</span>
                        </div>
                        {t.op && <div className={styles.op}>{t.op}</div>}
                      </React.Fragment>
                    ))}
                  </div>
                  <div className={styles.fracBar} />
                  {section.equationDisplay.denominator && (
                    <div className={styles.fracD}>
                      <div className={styles.term}>
                        <b>{section.equationDisplay.denominator.label}</b>
                        <span>{section.equationDisplay.denominator.value}</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className={styles.fracN}>
                  {(section.equationDisplay.terms ?? []).map((t, tIdx) => (
                    <React.Fragment key={tIdx}>
                      <div className={styles.term}>
                        <b>{t.label}</b>
                        <span>{t.value}</span>
                      </div>
                      {t.op && <div className={styles.op}>{t.op}</div>}
                    </React.Fragment>
                  ))}
                </div>
              )}

              <div className={styles.eqEq}>=</div>
              <div className={styles.eqOut}>
                <b>{section.equationDisplay.resultValue}</b>
                <span>{section.equationDisplay.resultUnit}</span>
              </div>
            </div>
            <p className={styles.eqPlain}>
              {renderRichText(section.equationDisplay.plainEnglish, styles.proseLink)}
            </p>
          </div>
        ) : (
          section.formula && (
            <div className={`${styles.formulaFallback} ${styles.rv}`}>
              <div className={styles.formulaFallbackExpr}>{section.formula.expression}</div>
              <p className={styles.formulaFallbackPlain}>
                {renderRichText(section.formula.explanation, styles.proseLink)}
              </p>
            </div>
          )
        )}

        {/* Full-Span Text-Only Method Comparison Bands (Zero Sparklines) */}
        {section.methodBands && section.methodBands.length > 0 && (
          <div className={`${styles.meth} ${styles.rv}`}>
            {section.methodBands.map((band, bIdx) => (
              <div
                key={bIdx}
                className={`${styles.mb} ${band.isBest ? styles.mbBest : ''}`}
              >
                <div className={styles.mbName}>
                  {band.name}
                  <span className={styles.mbTag}>{band.tag}</span>
                </div>
                <div className={styles.mbDesc}>
                  {renderRichText(band.desc, styles.proseLink)}
                </div>
                <div className={styles.mbVerdict}>
                  <b>{band.verdictValue}</b>
                  <span>{band.verdictSub}</span>
                  <em className={styles.mbBadge}>{band.badge}</em>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Full-Span Editorial Pull Quote */}
        {section.pullQuote && (
          <blockquote className={`${styles.pq} ${styles.rv}`}>
            <p className={styles.pqP}>{section.pullQuote.quote}</p>
            {section.pullQuote.cite && (
              <cite className={styles.pqCite}>{section.pullQuote.cite}</cite>
            )}
          </blockquote>
        )}

        {/* Closing Editorial Paragraphs */}
        {section.closingContent && section.closingContent.length > 0 && (
          <div className={hasClosingSidenotes ? styles.col : styles.colFull}>
            {section.closingContent.map((p, pIdx) => (
              <p key={pIdx} className={`${styles.proseP} ${styles.rv}`}>
                {renderRichText(p, styles.proseLink)}
              </p>
            ))}
          </div>
        )}

        {/* Closing Margin Sidenotes */}
        {hasClosingSidenotes && (
          <div className={styles.side}>
            {section.closingSidenotes!.map((sn, snIdx) => (
              <div
                key={snIdx}
                className={`${styles.sn} ${styles.rv}`}
                style={{ marginTop: snIdx === 0 ? '20px' : undefined }}
              >
                <div className={styles.snK}>{sn.kicker}</div>
                {sn.title && <div className={styles.snT}>{sn.title}</div>}
                {sn.text && (
                  <p className={styles.snP}>{renderRichText(sn.text, styles.proseLink)}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Full-Span Hairline Subsections Split Grid */}
        {section.subsections && section.subsections.length > 0 && (
          <div className={`${styles.subGrid} ${styles.rv}`}>
            {section.subsections.map((sub, subIdx) => (
              <div key={subIdx} className={styles.subCard}>
                <div className={styles.subHead}>
                  <span className={styles.subIdx}>{String(subIdx + 1).padStart(2, '0')}</span>
                  <h3 className={styles.subTitle}>{sub.title}</h3>
                </div>
                {sub.content.map((subP, subPIdx) => (
                  <p key={subPIdx} className={styles.subText}>
                    {renderRichText(subP, styles.proseLink)}
                  </p>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Full-Span Architecture Topology / ASCII Diagram */}
        {section.diagramAscii && (
          <div className={`${styles.wideBlock} ${styles.rv}`}>
            {section.diagramTitle?.includes('Reference Topology') ? (
              <CrmArchitectureTopology rawAscii={section.diagramAscii} />
            ) : (
              <>
                {section.diagramTitle && (
                  <div className={styles.monoLabel}>// {section.diagramTitle}</div>
                )}
                <pre className={styles.monoPre}>{section.diagramAscii}</pre>
              </>
            )}
          </div>
        )}

        {/* Full-Span Code Block */}
        {section.codeBlock && (
          <div className={`${styles.wideBlock} ${styles.rv}`}>
            <div className={styles.monoLabel}>// {section.codeBlock.title}</div>
            <pre className={styles.monoPre}>{section.codeBlock.code}</pre>
          </div>
        )}

        {/* Failure Modes Interactive Explorer or Standard Hairline Data Table */}
        {section.table && (
          <div className={`${styles.wideBlock} ${styles.rv}`}>
            {section.badge === 'Part 05' || section.badge === 'Mechanism 05' ? (
              <CrmFailureModesExplorer />
            ) : (
              <div className={styles.tableWrap}>
                <table className={styles.dataTable}>
                  <thead>
                    <tr>
                      {section.table.headers.map((h, hIdx) => (
                        <th key={hIdx}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx}>{renderRichText(cell, styles.proseLink)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Full-Span Closing Note / Caution */}
        {section.callout && (
          <div
            className={`${styles.note} ${
              section.callout.type === 'warning' ? styles.noteWarn : ''
            } ${styles.rv}`}
          >
            <div className={styles.noteK}>
              {section.callout.type === 'warning' ? 'Caution' : 'Editorial Note'}
            </div>
            <h4 className={styles.noteH}>{section.callout.title}</h4>
            <p className={styles.noteP}>
              {renderRichText(section.callout.text, styles.proseLink)}
            </p>
          </div>
        )}
      </div>
    </article>
  );
};
