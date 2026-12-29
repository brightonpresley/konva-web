import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import {
  getStaggerStyle,
  KONVA_DURATION,
  KONVA_SPRING,
  prefersReducedMotion,
  supportsFinePointer,
} from '../../lib/motion';

/* -------------------------------------------------------------------------- */
/*  1. Toggle Squash — compresses slightly before springing into new state     */
/* -------------------------------------------------------------------------- */

export function KonvaToggle({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className = '',
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}) {
  const hasInteracted = useRef(false);

  const handleToggle = () => {
    if (disabled) return;
    hasInteracted.current = true;
    onChange(!checked);
  };

  return (
    <div className={`flex items-center justify-between gap-4 ${className}`}>
      {(label || description) && (
        <div className="min-w-0">
          {label && (
            <span className="block text-sm font-medium text-[var(--konva-ink-secondary)]">
              {label}
            </span>
          )}
          {description && (
            <span className="block text-xs text-[var(--konva-ink-muted)] mt-0.5 leading-relaxed">
              {description}
            </span>
          )}
        </div>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label || 'Toggle setting'}
        disabled={disabled}
        onClick={handleToggle}
        className={`relative inline-flex items-center w-[44px] h-[26px] rounded-full p-[3px] shrink-0 cursor-pointer transition-colors duration-200 disabled:opacity-45 disabled:cursor-not-allowed ${
          checked
            ? 'bg-gradient-to-r from-[#F000D8] to-[#8500FF] shadow-[0_4px_14px_-2px_rgba(240,0,216,0.45)]'
            : 'bg-[var(--konva-soft)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]'
        }`}
      >
        <span
          data-state={hasInteracted.current ? (checked ? 'on' : 'off') : undefined}
          data-init={!hasInteracted.current ? (checked ? 'on' : 'off') : undefined}
          className="konva-toggle-thumb block w-[20px] h-[20px] rounded-full bg-white shadow-[0_2px_6px_rgba(5,6,18,0.35)]"
        />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. Hover Lift — subtle elevation with color-tinted shadow                  */
/* -------------------------------------------------------------------------- */

export function KonvaHoverLiftCard({
  children,
  className = '',
  as: Tag = 'div',
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'article' | 'section';
  onClick?: () => void;
}) {
  return (
    <Tag
      onClick={onClick}
      className={`konva-hover-lift rounded-2xl bg-[var(--konva-surface)] konva-shadow-card ${className}`}
    >
      {children}
    </Tag>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. Card Tilt — restrained 3D perspective following fine pointer            */
/* -------------------------------------------------------------------------- */

export function KonvaTiltCard({
  children,
  className = '',
  maxTilt = KONVA_SPRING.tiltMaxDeg,
  glowColor = 'rgba(240, 0, 216, 0.16)',
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glowColor?: string;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion() || !supportsFinePointer() || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * maxTilt * 2;
    const ry = (px - 0.5) * maxTilt * 2;

    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      if (!ref.current) return;
      ref.current.style.transform = `perspective(${KONVA_SPRING.tiltPerspectivePx}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(${KONVA_SPRING.tiltScale}, ${KONVA_SPRING.tiltScale}, 1)`;
      setSpot({ x: px * 100, y: py * 100, active: true });
    });
  };

  const handleLeave = () => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    if (ref.current) {
      ref.current.style.transform = `perspective(${KONVA_SPRING.tiltPerspectivePx}px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    }
    setSpot((s) => ({ ...s, active: false }));
  };

  useEffect(() => {
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return (
    <div
      ref={ref}
      onClick={onClick}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`relative transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, ${glowColor}, transparent 70%)`,
        }}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  6. Staggered Reveal — progressive item entrances                           */
/* -------------------------------------------------------------------------- */

export function KonvaStaggerItem({
  index,
  children,
  className = '',
}: {
  index: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`animate-konva-stagger ${className}`} style={getStaggerStyle(index)}>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  7. Page Transitions — smooth fade/slide between screens and tabs           */
/* -------------------------------------------------------------------------- */

export function KonvaPageTransition({
  transitionKey,
  children,
  className = '',
}: {
  transitionKey: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div key={transitionKey} className={`animate-konva-page ${className}`}>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  8. Skeleton Shimmer — loading placeholders                                 */
/* -------------------------------------------------------------------------- */

export function KonvaSkeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`konva-skeleton rounded-xl ${className}`} />;
}

export function KonvaCardSkeleton() {
  return (
    <div className="rounded-2xl bg-[var(--konva-surface)] konva-shadow-card p-4 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <KonvaSkeleton className="w-10 h-10 rounded-full shrink-0" />
        <div className="flex-1 flex flex-col gap-1.5">
          <KonvaSkeleton className="h-3.5 w-32" />
          <KonvaSkeleton className="h-2.5 w-20" />
        </div>
      </div>
      <KonvaSkeleton className="h-4 w-5/6" />
      <KonvaSkeleton className="h-4 w-2/3" />
      <KonvaSkeleton className="h-44 w-full rounded-xl" />
    </div>
  );
}

export function KonvaFeedSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading KONVA workspace"
      className="min-h-screen bg-[var(--konva-canvas)] text-[var(--konva-ink)] flex flex-col"
    >
      <div className="h-14 px-4 lg:px-6 flex items-center justify-between border-b border-[var(--konva-divider)] bg-[var(--konva-surface)]/75">
        <div className="flex items-center gap-2.5">
          <KonvaSkeleton className="w-7 h-7 rounded-lg" />
          <KonvaSkeleton className="w-20 h-5 rounded-md" />
        </div>
        <div className="flex items-center gap-2">
          <KonvaSkeleton className="w-9 h-9 rounded-xl" />
          <KonvaSkeleton className="w-9 h-9 rounded-xl" />
          <KonvaSkeleton className="w-9 h-9 rounded-xl" />
        </div>
      </div>
      <div className="max-w-3xl mx-auto w-full px-4 py-6 flex flex-col gap-4">
        <div className="flex items-center gap-3 overflow-hidden">
          {[0, 1, 2, 3, 4].map((idx) => (
            <KonvaSkeleton key={idx} className="w-16 h-16 rounded-full shrink-0" />
          ))}
        </div>
        <KonvaCardSkeleton />
        <KonvaCardSkeleton />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  9. Toast Slide — smoothly slides into view and dismisses                   */
/* -------------------------------------------------------------------------- */

export function KonvaToast({
  message,
  onDismiss,
  className = '',
}: {
  message: string | null;
  onDismiss?: () => void;
  className?: string;
}) {
  const [rendered, setRendered] = useState<string | null>(message);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (message) {
      setRendered(message);
      setExiting(false);
    } else if (rendered) {
      setExiting(true);
      const t = window.setTimeout(() => {
        setRendered(null);
        setExiting(false);
      }, KONVA_DURATION.toastExit);
      return () => window.clearTimeout(t);
    }
  }, [message, rendered]);

  if (!rendered) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed left-1/2 -translate-x-1/2 z-50 max-w-[92vw] ${className}`}
    >
      <div
        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl konva-glass border border-[var(--konva-gold)]/35 konva-shadow-gold text-xs font-medium text-[var(--konva-ink)] ${
          exiting ? 'animate-konva-toast-out' : 'animate-konva-toast-in'
        }`}
      >
        <CheckCircle2 className="w-4 h-4 text-[var(--konva-gold-bright)] shrink-0" />
        <span className="leading-snug">{rendered}</span>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="ml-1 p-1 rounded-lg text-[var(--konva-ink-muted)] hover:text-[var(--konva-ink)] hover:bg-[var(--konva-soft)] cursor-pointer shrink-0 konva-btn-press"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Rule 15: Responsive SVG Artwork for Empty States & Section Highlights      */
/* -------------------------------------------------------------------------- */

export function KonvaEmptyArt({
  variant = 'feed',
  title,
  description,
  action,
}: {
  variant?: 'feed' | 'reels' | 'messages' | 'plug' | 'search';
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-6 rounded-2xl bg-[var(--konva-surface)]/70 konva-shadow-card">
      <div className="w-full max-w-[200px] aspect-[16/10] mb-3">
        <svg
          viewBox="0 0 240 150"
          className="w-full h-full"
          fill="none"
          role="img"
          aria-label={title}
        >
          <defs>
            <linearGradient id={`konvaEmptyGrad-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F000D8" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#8500FF" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#00CFFF" stopOpacity="0.85" />
            </linearGradient>
            <radialGradient id={`konvaEmptyGlow-${variant}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8500FF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#8500FF" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="120" cy="76" rx="92" ry="56" fill={`url(#konvaEmptyGlow-${variant})`} />
          <circle
            cx="120"
            cy="74"
            r="46"
            stroke={`url(#konvaEmptyGrad-${variant})`}
            strokeWidth="1.5"
            strokeDasharray="6 8"
            opacity="0.55"
          />
          <circle cx="120" cy="74" r="30" fill="var(--konva-elevated)" stroke="var(--konva-border)" strokeWidth="1.5" />
          {variant === 'reels' && (
            <path d="M113 62L133 74L113 86V62Z" fill={`url(#konvaEmptyGrad-${variant})`} />
          )}
          {variant === 'messages' && (
            <>
              <rect x="104" y="61" width="32" height="22" rx="6" stroke={`url(#konvaEmptyGrad-${variant})`} strokeWidth="2.2" />
              <path d="M108 66L120 75L132 66" stroke="#00CFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </>
          )}
          {variant === 'plug' && (
            <>
              <rect x="108" y="70" width="24" height="18" rx="4" stroke="#E5C675" strokeWidth="2.2" />
              <path d="M113 70V65C113 61.134 116.134 58 120 58C123.866 58 127 61.134 127 65V70" stroke="#E5C675" strokeWidth="2.2" strokeLinecap="round" />
            </>
          )}
          {variant === 'search' && (
            <>
              <circle cx="117" cy="71" r="10" stroke="#00CFFF" strokeWidth="2.4" />
              <path d="M124.5 78.5L133 87" stroke="#F000D8" strokeWidth="2.4" strokeLinecap="round" />
            </>
          )}
          {variant === 'feed' && (
            <>
              <path d="M104 74H136" stroke={`url(#konvaEmptyGrad-${variant})`} strokeWidth="2.4" strokeLinecap="round" />
              <path d="M120 58V90" stroke={`url(#konvaEmptyGrad-${variant})`} strokeWidth="2.4" strokeLinecap="round" />
            </>
          )}
          <circle cx="56" cy="48" r="3" fill="#00CFFF" opacity="0.7" />
          <circle cx="186" cy="44" r="2.5" fill="#F000D8" opacity="0.75" />
          <circle cx="178" cy="108" r="3.5" fill="#E5C675" opacity="0.6" />
          <circle cx="62" cy="104" r="2" fill="#8500FF" opacity="0.65" />
        </svg>
      </div>
      <h3 className="font-display font-bold text-base text-[var(--konva-ink)]">{title}</h3>
      <p className="text-xs text-[var(--konva-ink-muted)] mt-1 max-w-xs leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
