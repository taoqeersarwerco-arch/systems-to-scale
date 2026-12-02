import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  totalSections: number;
}

export const EditorialArticleSection: React.FC<EditorialArticleSectionProps> = ({
  section,
  index,
  totalSections
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [threadPct, setThreadPct] = useState(0);

  const ordLabel = String(index + 1).padStart(2, '0');
  const shortSpine = useMemo(() => {
    if (section.spineLabel) return section.spineLabel;
    const words = section.title.replace(/[:()]/g, '').split(/\s+/).filter(Boolean);
    return words.slice(0, 3).join(' ');
  }, [section.spineLabel, section.title]);

  const readMins = useMemo(() => {
    const allText = [
      section.lede ?? '',
      ...section.content,
      ...(section.closingContent ?? []),
      ...(section.subsections?.flatMap((s) => s.content) ?? []),
      section.callout?.text ?? ''
    ].join(' ');
    const words = allText.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 180));
  }, [section]);

  // Scoped vertical spine thread progress for this section
  useEffect(() => {
    const updateProgress = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const span = Math.max(rect.height, 1);
      const raw = (-rect.top + window.innerHeight * 0.35) / span;
      setThreadPct(Math.max(0, Math.min(100, Math.round(raw * 100))));
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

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
      el.style.transitionDelay = `${(idx % 3) * 65}ms`;
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [section]);

  const hasTopSidenotes = Boolean(section.sidenotes && section.sidenotes.length > 0);
  const hasClosingSidenotes = Boolean(
    section.closingSidenotes && section.closingSidenotes.length > 0
  );

  // SVG scale coordinates across track [20..880] (width 860)
  const scaleCoords = useMemo(() => {
    if (!section.benchmarkScale) return null;
    const s = section.benchmarkScale;
    const xStart = 20 + s.bandStartRatio * 860;
    const xEnd = 20 + s.bandEndRatio * 860;
    const xMark = 20 + s.markerRatio * 860;
    const xBandMid = (xStart + xEnd) / 2;
    return { xStart, xEnd, xMark, xBandMid };
  }, [section.benchmarkScale]);

  return (
    <article
      ref={sectionRef}
      id={`mechanism-${ordLabel}`}
      className={styles.docShell}
    >
      <div className={styles.docGrid}>
        {/* Left Sticky Reading Spine */}
        <aside className={styles.spine} aria-label={`Section ${ordLabel} progress`}>
          <div className={styles.spineIn}>
            <div className={styles.sK}>Section</div>
            <div className={styles.sNum}>{ordLabel}</div>
            <div className={styles.sTitle}>{shortSpine}</div>
            <div className={styles.sThread} aria-hidden="true">
              <i className={styles.sThreadFill} style={{ height: `${threadPct}%` }} />
            </div>
            <div className={styles.sRead}>
              {readMins} MIN READ
              <br />
              PART {index + 1} OF {totalSections}
            </div>
          </div>
        </aside>

        {/* Opening Reading Column */}
        <div className={hasTopSidenotes ? styles.col : styles.colWide}>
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

        {/* Right Margin Sidenotes */}
        {hasTopSidenotes && (
          <div className={styles.side}>
            {section.sidenotes!.map((sn, snIdx) => (
              <div
                key={snIdx}
                className={`${styles.sn} ${snIdx === 0 ? styles.snTop : ''} ${styles.rv}`}
              >
                <div className={styles.snK}>{sn.kicker}</div>
                {sn.title && <div className={styles.snT}>{sn.title}</div>}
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
                {sn.text && (
                  <p className={styles.snP}>{renderRichText(sn.text, styles.proseLink)}</p>
                )}
                {sn.source && <div className={styles.snSrc}>{sn.source}</div>}
              </div>
            ))}
          </div>
        )}

        {/* Structured Display Equation (Fraction or Linear) */}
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

        {/* Static Benchmark SVG Scale */}
        {section.benchmarkScale && scaleCoords && (
          <div className={`${styles.scale} ${styles.rv}`}>
            <svg
              className={styles.scaleSvg}
              viewBox="0 0 900 96"
              aria-label={section.benchmarkScale.ariaLabel}
            >
              <line className={styles.scTrack} x1="20" y1="44" x2="880" y2="44" />
              <line
                className={styles.scBand}
                x1={scaleCoords.xStart}
                y1="44"
                x2={scaleCoords.xEnd}
                y2="44"
              />
              <line
                className={styles.scTick}
                x1={scaleCoords.xStart}
                y1="34"
                x2={scaleCoords.xStart}
                y2="54"
              />
              <line
                className={styles.scTick}
                x1={scaleCoords.xEnd}
                y1="34"
                x2={scaleCoords.xEnd}
                y2="54"
              />
              <line
                className={styles.scMark}
                x1={scaleCoords.xMark}
                y1="26"
                x2={scaleCoords.xMark}
                y2="62"
              />
              <circle cx={scaleCoords.xMark} cy="44" r="4.5" fill="#ffffff" />
              <text className={styles.scT} x="20" y="78">
                {section.benchmarkScale.trackMinLabel}
              </text>
              <text className={styles.scT} x={scaleCoords.xStart} y="78" textAnchor="middle">
                {section.benchmarkScale.bandStartLabel}
              </text>
              <text className={styles.scT} x={scaleCoords.xEnd} y="78" textAnchor="middle">
                {section.benchmarkScale.bandEndLabel}
              </text>
              <text
                className={`${styles.scT} ${styles.scTHi}`}
                x={scaleCoords.xMark}
                y="18"
                textAnchor="middle"
              >
                {section.benchmarkScale.markerTopLabel}
              </text>
              <text
                className={styles.scT}
                x={scaleCoords.xBandMid}
                y="78"
                textAnchor="middle"
                opacity="0.6"
              >
                {section.benchmarkScale.bandLabel}
              </text>
            </svg>
            <p className={styles.scCap}>{section.benchmarkScale.caption}</p>
          </div>
        )}

        {/* Editorial Pull Quote */}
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
          <div className={hasClosingSidenotes ? styles.col : styles.colWide}>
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
                style={{ marginTop: snIdx === 0 ? '24px' : undefined }}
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

        {/* Hairline Subsections Split Grid */}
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

        {/* Architecture Topology / ASCII Diagram */}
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

        {/* Code Block */}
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

        {/* Closing Left-Hairline Note / Caution */}
        {section.callout && (
          <div
            className={`${styles.note} ${
              !hasTopSidenotes && !hasClosingSidenotes ? styles.noteWide : ''
            } ${section.callout.type === 'warning' ? styles.noteWarn : ''} ${styles.rv}`}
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
