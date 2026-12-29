import React, { useState } from 'react';
import { X } from 'lucide-react';

export function KonvaLogoMark({
  size = 36,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <img
      src="/assets/images/ic_konva_logo.png"
      alt="KONVA orbital K logo"
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      className={`rounded-xl object-contain shrink-0 ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

export function KonvaBrandLockup({
  logoSize = 30,
  showOperator = false,
}: {
  logoSize?: number;
  showOperator?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
      <KonvaLogoMark size={logoSize} />
      <div className="flex flex-col leading-none">
        <span className="font-display font-bold tracking-tight text-lg text-[var(--konva-ink)]">
          KONVA
        </span>
        {showOperator && (
          <span className="text-[10px] text-[var(--konva-ink-muted)] mt-0.5">
            Operated by Prestech
          </span>
        )}
      </div>
    </div>
  );
}

export function KonvaPrimaryButton({
  children,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl font-semibold text-sm text-white transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00CFFF] disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-[#F000D8] to-[#8500FF] hover:brightness-110 active:scale-[0.98] ${className}`}
    >
      {children}
    </button>
  );
}

export function KonvaGoldButton({
  children,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-xl font-semibold text-sm text-[#050612] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C675] disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-[#E5C675] to-[#C8A44D] hover:brightness-105 active:scale-[0.98] ${className}`}
    >
      {children}
    </button>
  );
}

export function KonvaSecondaryButton({
  children,
  onClick,
  type = 'button',
  disabled = false,
  accentCyan = false,
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  accentCyan?: boolean;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-xl font-semibold text-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--konva-cyan)] disabled:opacity-50 disabled:cursor-not-allowed border ${
        accentCyan
          ? 'bg-[var(--konva-elevated)] border-[var(--konva-cyan)]/50 text-[var(--konva-cyan)] hover:bg-[var(--konva-cyan)]/10'
          : 'bg-[var(--konva-elevated)] border-[var(--konva-border)] text-[var(--konva-ink)] hover:bg-[var(--konva-soft)]'
      } active:scale-[0.98] ${className}`}
    >
      {children}
    </button>
  );
}

export function KonvaTextField({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  error,
  hint,
  multiline = false,
  rows = 3,
  disabled = false,
  rightSlot,
  className = '',
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  error?: string | null;
  hint?: string;
  multiline?: boolean;
  rows?: number;
  disabled?: boolean;
  rightSlot?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-xs font-medium text-[var(--konva-ink-secondary)]">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {multiline ? (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={rows}
            disabled={disabled}
            className={`w-full rounded-xl bg-[var(--konva-elevated)] border px-3.5 py-2.5 text-sm text-[var(--konva-ink)] placeholder:text-[var(--konva-ink-muted)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--konva-cyan)] disabled:opacity-50 resize-none ${
              error ? 'border-[var(--konva-error)]' : 'border-[var(--konva-border)]'
            }`}
          />
        ) : (
          <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            disabled={disabled}
            className={`w-full min-h-[46px] rounded-xl bg-[var(--konva-elevated)] border px-3.5 text-sm text-[var(--konva-ink)] placeholder:text-[var(--konva-ink-muted)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--konva-cyan)] disabled:opacity-50 ${
              rightSlot ? 'pr-11' : ''
            } ${error ? 'border-[var(--konva-error)]' : 'border-[var(--konva-border)]'}`}
          />
        )}
        {rightSlot && !multiline && (
          <div className="absolute right-2 flex items-center">{rightSlot}</div>
        )}
      </div>
      {error && (
        <span className="text-xs text-[var(--konva-error)] font-medium">{error}</span>
      )}
      {!error && hint && (
        <span className="text-xs text-[var(--konva-ink-muted)]">{hint}</span>
      )}
    </div>
  );
}

export function KonvaAvatar({
  name,
  src,
  size = 40,
  isOnline = false,
  goldRing = false,
}: {
  name: string;
  src?: string;
  size?: number;
  isOnline?: boolean;
  goldRing?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .replace(/^@/, '')
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'K';

  return (
    <div
      className={`relative rounded-full shrink-0 ${
        goldRing ? 'p-[2px] bg-gradient-to-tr from-[#E5C675] via-[#C8A44D] to-[#F000D8]' : ''
      }`}
      style={{ width: size, height: size }}
    >
      <div className="w-full h-full rounded-full overflow-hidden bg-[var(--konva-soft)] flex items-center justify-center border border-[var(--konva-border)]">
        {src && !failed ? (
          <img
            src={src}
            alt={name}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="font-display font-semibold text-xs text-[var(--konva-ink)]">
            {initials}
          </span>
        )}
      </div>
      {isOnline && (
        <span
          aria-label="Online"
          className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#00E5A3] ring-2 ring-[var(--konva-canvas)]"
        />
      )}
    </div>
  );
}

export function KonvaMediaFrame({
  src,
  alt,
  aspectClass = 'aspect-[16/10]',
  className = '',
  children,
}: {
  src?: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-gradient-to-br from-[#0B1026] via-[#171B2A] to-[#050612] border border-[var(--konva-border)] ${aspectClass} ${className}`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center p-4 text-center">
          <span className="text-xs text-[#949AB0] font-medium">{alt}</span>
        </div>
      )}
      {children}
    </div>
  );
}

export function KonvaModal({
  open,
  title,
  subtitle,
  onClose,
  maxWidth = 'max-w-lg',
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidth} max-h-[88vh] flex flex-col rounded-2xl bg-[var(--konva-surface)] border border-[var(--konva-border)] overflow-hidden animate-konva-fade-up`}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[var(--konva-divider)]">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-lg text-[var(--konva-ink)] truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[var(--konva-ink-secondary)] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[var(--konva-ink-secondary)] hover:bg-[var(--konva-soft)] hover:text-[var(--konva-ink)] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

export function KonvaSegmentedTabs<T extends string>({
  items,
  value,
  onChange,
  className = '',
}: {
  items: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center gap-1 p-1 rounded-xl bg-[var(--konva-surface)] border border-[var(--konva-border)] overflow-x-auto ${className}`}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            onClick={() => onChange(item.value)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-[var(--konva-elevated)] text-[var(--konva-ink)]'
                : 'text-[var(--konva-ink-muted)] hover:text-[var(--konva-ink)]'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
