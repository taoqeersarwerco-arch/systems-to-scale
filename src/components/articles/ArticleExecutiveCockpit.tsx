import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { smoothScrollTo } from '../../utils/lenis';
import { STRATA_BY_RFC } from '../../data/cockpitStrataData';
import styles from '../../styles/articleExecutiveCockpit.module.css';

export interface SpecItem {
  key: string;
  value: string;
}

export interface ArticleExecutiveCockpitProps {
  answerIsland: string;
  keyTakeaways?: string[];
  specs?: SpecItem[];
  rfcCode?: string;
}

interface RailSegment {
  top: number;
  bot: number;
  node: number;
  on: boolean;
}

export const ArticleExecutiveCockpit: React.FC<ArticleExecutiveCockpitProps> = ({
  answerIsland,
  rfcCode = 'CRM-CORE'
}) => {
  const config = useMemo(
    () => STRATA_BY_RFC[rfcCode] ?? STRATA_BY_RFC['CRM-CORE'],
    [rfcCode]
  );

  const [openFlags, setOpenFlags] = useState<boolean[]>([true, false, false, false, false]);
  const [displayValue, setDisplayValue] = useState<number>(
    config.base + config.bands[0].pts
  );
  const [railGeo, setRailGeo] = useState<{
    w: number;
    h: number;
    x: number;
    rows: RailSegment[];
  } | null>(null);

  const gutterRef = useRef<HTMLDivElement>(null);
  const bandRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const shownRef = useRef<number>(config.base + config.bands[0].pts);
  const tweenRafRef = useRef<number>(0);
  const followRafRef = useRef<number>(0);

  // Reset open state when switching articles
  useEffect(() => {
    const initial = [true, false, false, false, false];
    setOpenFlags(initial);
    const startVal = config.base + config.bands[0].pts;
    shownRef.current = startVal;
    setDisplayValue(startVal);
  }, [config]);

  const targetValue = useMemo(
    () =>
      config.base +
      config.bands.reduce((sum, band, idx) => (openFlags[idx] ? sum + band.pts : sum), 0),
    [config, openFlags]
  );

  const drawRail = useCallback(() => {
    const gutter = gutterRef.current;
    if (!gutter) return;
    const gRect = gutter.getBoundingClientRect();
    if (gRect.width < 80) {
      setRailGeo(null);
      return;
    }

    const rows: RailSegment[] = [];
    for (let i = 0; i < config.bands.length; i++) {
      const bandEl = bandRefs.current[i];
      const ordEl = ordRefs.current[i];
      if (!bandEl || !ordEl) return;
      const bRect = bandEl.getBoundingClientRect();
      const oRect = ordEl.getBoundingClientRect();
      rows.push({
        top: bRect.top - gRect.top,
        bot: bRect.bottom - gRect.top,
        node: oRect.top - gRect.top + oRect.height / 2,
        on: openFlags[i]
      });
    }

    setRailGeo({
      w: gRect.width,
      h: gRect.height,
      x: gRect.width - 1,
      rows
    });
  }, [config.bands.length, openFlags]);

  // Follow accordion CSS transition with RAF so SVG rail stays locked to band edges
  useEffect(() => {
    cancelAnimationFrame(followRafRef.current);
    const start = performance.now();
    const follow = (now: number) => {
      drawRail();
      if (now - start < 560) {
        followRafRef.current = requestAnimationFrame(follow);
      }
    };
    followRafRef.current = requestAnimationFrame(follow);

    return () => cancelAnimationFrame(followRafRef.current);
  }, [drawRail]);

  // Redraw rail on viewport resize
  useEffect(() => {
    const onResize = () => drawRail();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [drawRail]);

  // Tween gauge readout toward targetValue
  useEffect(() => {
    cancelAnimationFrame(tweenRafRef.current);
    const step = () => {
      const next = shownRef.current + (targetValue - shownRef.current) * 0.16;
      if (Math.abs(targetValue - next) < 0.4) {
        shownRef.current = targetValue;
        setDisplayValue(targetValue);
        return;
      }
      shownRef.current = next;
      setDisplayValue(Math.round(next));
      tweenRafRef.current = requestAnimationFrame(step);
    };
    tweenRafRef.current = requestAnimationFrame(step);

    return () => cancelAnimationFrame(tweenRafRef.current);
  }, [targetValue]);

  const toggleBand = (idx: number) => {
    setOpenFlags((prev) => prev.map((flag, i) => (i === idx ? !flag : flag)));
  };

  const enableAll = () => {
    setOpenFlags(config.bands.map(() => true));
  };

  const stripBaseline = () => {
    setOpenFlags(config.bands.map(() => false));
  };

  const scrollToTarget = (id: string) => {
    smoothScrollTo(`#${id}`, { offset: -96 });
  };

  return (
    <section className={styles.cockpitContainer} aria-label={config.heading}>
      <h2 className={styles.cockpitTitle}>{config.heading}</h2>
      <p className={styles.dek}>{answerIsland}</p>
      <div className={styles.rule} />

      <div className={styles.strata}>
        <div ref={gutterRef} className={styles.gutter}>
          {railGeo && railGeo.rows.length > 0 && (
            <svg
              className={styles.rail}
              viewBox={`0 0 ${railGeo.w} ${railGeo.h}`}
              width={railGeo.w}
              height={railGeo.h}
              aria-hidden="true"
            >
              <path
                className={styles.base}
                d={`M ${railGeo.x} ${railGeo.rows[0].top - 26} L ${railGeo.x} ${railGeo.rows[0].top}`}
              />
              {railGeo.rows.map((r, i) => (
                <React.Fragment key={`seg-${i}`}>
                  <path
                    className={styles.segOff}
                    d={`M ${railGeo.x} ${r.top} L ${railGeo.x} ${r.bot}`}
                  />
                  {r.on && (
                    <path
                      className={styles.segOn}
                      d={`M ${railGeo.x} ${r.top + 3} L ${railGeo.x} ${r.bot - 3}`}
                    />
                  )}
                </React.Fragment>
              ))}
              {railGeo.rows.map((r, i) => (
                <circle
                  key={`nd-${i}`}
                  className={`${styles.nd} ${r.on ? styles.ndOn : ''}`}
                  cx={railGeo.x}
                  cy={r.node}
                  r="4.5"
                />
              ))}
            </svg>
          )}

          <div className={styles.gauge}>
            <div className={styles.gNum}>
              {displayValue}
              {config.unit}
            </div>
            <div className={styles.gLabel}>
              {config.gaugeLabelTop}
              <br />
              {config.gaugeLabelBottom}
            </div>
            <div className={styles.gDomain}>
              BASE <i>{config.base}</i> · CEILING <i>{config.ceiling}</i>
            </div>
          </div>
        </div>

        <div>
          {config.bands.map((band, idx) => {
            const isOn = openFlags[idx];
            return (
              <div
                key={band.num}
                ref={(el) => {
                  bandRefs.current[idx] = el;
                }}
                className={`${styles.band} ${isOn ? styles.bandOn : ''}`}
              >
                <button
                  type="button"
                  className={styles.hdr}
                  aria-expanded={isOn}
                  onClick={() => toggleBand(idx)}
                >
                  <span
                    ref={(el) => {
                      ordRefs.current[idx] = el;
                    }}
                    className={styles.ord}
                  >
                    {band.num}
                  </span>
                  <span>
                    <span className={styles.hTitle}>{band.title}</span>
                    <span className={styles.hSub}>{band.sub}</span>
                  </span>
                  <span className={styles.pts}>
                    <span className={styles.ptsPill}>+{band.pts} pts</span>
                    <span className={styles.chev} />
                  </span>
                </button>

                <div className={styles.body}>
                  <div>
                    <div className={styles.inner}>
                      <p className={styles.pBody}>{band.body}</p>

                      <div className={styles.chain}>
                        {band.chain.map(([label, sub], j) => (
                          <div
                            key={`${band.num}-ch-${j}`}
                            className={styles.ch}
                            style={{ '--d': `${0.18 + j * 0.1}s` } as React.CSSProperties}
                          >
                            <b>{label}</b>
                            <span>{sub}</span>
                          </div>
                        ))}
                      </div>

                      <div className={styles.cmp}>
                        <div className={`${styles.half} ${styles.halfA}`}>
                          <div className={styles.hK}>Without this</div>
                          <p className={styles.hP}>{band.withoutThis}</p>
                        </div>
                        <div className={`${styles.half} ${styles.halfB}`}>
                          <div className={styles.hK}>With this</div>
                          <p className={styles.hP}>{band.withThis}</p>
                        </div>
                      </div>

                      <div className={styles.foot}>
                        <span className={styles.hint}>
                          CONTRIBUTES +{band.pts} POINTS TO {config.metricNoun}
                        </span>
                        <button
                          type="button"
                          className={styles.cta}
                          onClick={() => scrollToTarget(band.targetId)}
                        >
                          Read Full Section
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            aria-hidden="true"
                          >
                            <path d="M12 5v14M6 13l6 6 6-6" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className={styles.bar}>
        <button type="button" className={styles.barBtn} onClick={enableAll}>
          Enable all five
        </button>
        <button type="button" className={styles.barBtn} onClick={stripBaseline}>
          Strip back to baseline
        </button>
        <span className={styles.hint}>
          Each capability adds measured resolution. Toggle any band.
        </span>
      </div>
    </section>
  );
};
