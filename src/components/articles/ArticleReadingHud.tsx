import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import styles from '../../styles/articleReadingHud.module.css';

interface SectionLink {
  id: string;
  label: string;
}

const SECTIONS: SectionLink[] = [
  { id: 'cockpit', label: 'Blueprint' },
  { id: 'demo-3d', label: '3D Demo' },
  { id: 'mechanism-01', label: 'Vault' },
  { id: 'mechanism-02', label: 'Flow' },
  { id: 'mechanism-03', label: 'Identity' },
  { id: 'mechanism-04', label: 'Sync' },
  { id: 'workbench', label: 'Lab' },
  { id: 'mechanism-05', label: 'Traps' },
  { id: 'faq', label: 'FAQ' }
];

export const ArticleReadingHud: React.FC = () => {
  const [scrollPercent, setScrollPercent] = useState<number>(0);
  const [activeSection, setActiveSection] = useState<string>('Blueprint');
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setScrollPercent(Math.round(progress));
      setIsVisible(scrollTop > 520);

      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTIONS[i].id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 240) {
            setActiveSection(SECTIONS[i].label);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const radius = 7;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scrollPercent / 100) * circumference;

  return (
    <aside
      className={`${styles.hudWrapper} ${isVisible ? styles.hudVisible : styles.hudHidden}`}
      aria-label="Article section navigation"
    >
      <div className={styles.hudContent}>
        <div className={styles.progressCluster} title={`${scrollPercent}% read`}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <circle
              cx="9"
              cy="9"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="2"
            />
            <circle
              cx="9"
              cy="9"
              r={radius}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform="rotate(-90 9 9)"
            />
          </svg>
          <span>{scrollPercent}%</span>
        </div>

        <div className={styles.hudDivider} />

        <div className={styles.jumpPills}>
          {SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className={`${styles.jumpBtn} ${activeSection === sec.label ? styles.jumpBtnActive : ''}`}
              onClick={() => scrollToId(sec.id)}
            >
              {sec.label}
            </button>
          ))}
        </div>

        <div className={styles.hudDivider} />

        <button
          type="button"
          className={styles.topBtn}
          onClick={scrollToTop}
          title="Back to top"
          aria-label="Back to top"
        >
          <ArrowUp size={12} />
        </button>
      </div>
    </aside>
  );
};
