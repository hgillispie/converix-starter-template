/**
 * Converix demo component library.
 * Build every screen from these components and tokens.css variables.
 * In a real engagement this file is replaced by Panasonic's design-system npm package.
 */
import type { ButtonHTMLAttributes, ReactNode } from 'react';

const cx = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(' ');

export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return <main className={cx('cx-page cx-stack', className)}>{children}</main>;
}

export function Card({ title, eyebrow, actions, flush, children, className }: {
  title?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  flush?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cx('cx-card', flush && 'cx-card--flush', className)}>
      {(title || eyebrow || actions) && (
        <header className="cx-card__header">
          <div>
            {eyebrow && <p className="cx-eyebrow">{eyebrow}</p>}
            {title && <h2 className="cx-card__title">{title}</h2>}
          </div>
          <span className="cx-spacer" />
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}

export function StatTile({ label, value, unit, hint }: { label: string; value: ReactNode; unit?: string; hint?: ReactNode }) {
  return (
    <div className="cx-stat">
      <p className="cx-eyebrow">{label}</p>
      <div className="cx-stat__value">
        {value}
        {unit && <span className="cx-stat__unit">{unit}</span>}
      </div>
      {hint && <div className="cx-muted" style={{ fontSize: 'var(--cx-text-sm)' }}>{hint}</div>}
    </div>
  );
}

export type BadgeTone = 'neutral' | 'ok' | 'watch' | 'alert' | 'info' | 'brand';

export function Badge({ tone = 'neutral', plain, children }: { tone?: BadgeTone; plain?: boolean; children: ReactNode }) {
  return <span className={cx('cx-badge', tone !== 'neutral' && `cx-badge--${tone}`, plain && 'cx-badge--plain')}>{children}</span>;
}

export function Button({ variant = 'primary', className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' }) {
  return <button className={cx('cx-btn', `cx-btn--${variant}`, className)} {...rest} />;
}

export function SegmentedControl<T extends string>({ options, value, onChange, label }: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="cx-segmented" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

export function Slider({ value, onChange, label, min = 0, max = 100 }: { value: number; onChange: (v: number) => void; label: string; min?: number; max?: number }) {
  return (
    <input
      className="cx-slider"
      type="range"
      aria-label={label}
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}

/** Flight route with an animated aircraft marker. `progress` is 0 to 1. */
export function RouteProgress({ fromCode, fromLabel, toCode, toLabel, progress }: {
  fromCode: string;
  fromLabel: ReactNode;
  toCode: string;
  toLabel: ReactNode;
  progress: number;
}) {
  const pct = `${Math.max(0, Math.min(1, progress)) * 100}%`;
  return (
    <div className="cx-route">
      <div className="cx-route__airport">
        <span className="cx-route__code">{fromCode}</span>
        <span className="cx-muted" style={{ fontSize: 'var(--cx-text-sm)' }}>{fromLabel}</span>
      </div>
      <div className="cx-route__track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label="Flight progress">
        <div className="cx-route__fill" style={{ width: pct }} />
        <div className="cx-route__plane" style={{ left: pct }} aria-hidden>
          <PlaneIcon />
        </div>
      </div>
      <div className="cx-route__airport cx-route__airport--end">
        <span className="cx-route__code">{toCode}</span>
        <span className="cx-muted" style={{ fontSize: 'var(--cx-text-sm)' }}>{toLabel}</span>
      </div>
    </div>
  );
}

export function PlaneIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" transform="rotate(90 12 12)" />
    </svg>
  );
}
