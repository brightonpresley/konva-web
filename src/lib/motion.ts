/**
 * Centralized KONVA motion design tokens.
 * Mirrors CSS custom properties in src/index.css so JS-driven interactions
 * (card tilt, nav indicator, toast dismissal) stay consistent and 60 FPS.
 */

export const KONVA_DURATION = {
  instant: 110,
  fast: 180,
  base: 260,
  slow: 420,
  modal: 320,
  toastExit: 190,
  staggerStep: 42,
  staggerCap: 10,
} as const;

export const KONVA_EASING = {
  standard: 'cubic-bezier(0.22, 1, 0.36, 1)',
  exit: 'cubic-bezier(0.4, 0, 1, 1)',
  spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  squash: 'cubic-bezier(0.2, 1.4, 0.4, 1)',
} as const;

export const KONVA_SPRING = {
  tiltMaxDeg: 5.5,
  tiltPerspectivePx: 920,
  tiltScale: 1.012,
  pressScale: 0.955,
  hoverLiftPx: -3,
} as const;

export function getStaggerStyle(index: number): React.CSSProperties {
  return {
    ['--stagger-index' as string]: Math.min(Math.max(0, index), KONVA_DURATION.staggerCap),
  };
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function supportsFinePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}
