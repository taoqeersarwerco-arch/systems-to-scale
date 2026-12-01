import Lenis from 'lenis';

let lenisInstance: Lenis | null = null;

export function setLenisInstance(instance: Lenis | null): void {
  lenisInstance = instance;
}

export function getLenisInstance(): Lenis | null {
  return lenisInstance;
}

export const SILKY_EASE = (t: number): number => 1 - Math.pow(1 - t, 4);

export function smoothScrollTo(
  target: string | HTMLElement | number,
  options?: { offset?: number; duration?: number; immediate?: boolean }
): void {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const offset = options?.offset ?? -96;
  const duration = prefersReduced || options?.immediate ? 0 : (options?.duration ?? 1.25);

  if (lenisInstance) {
    lenisInstance.scrollTo(target, {
      offset,
      duration,
      easing: SILKY_EASE,
      immediate: prefersReduced || options?.immediate
    });
    return;
  }

  // Fallback when Lenis is disabled (e.g. prefers-reduced-motion)
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: prefersReduced ? 'auto' : 'smooth' });
    return;
  }

  const el =
    typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (el) {
    const top = el.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
  }
}
