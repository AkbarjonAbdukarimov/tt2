const TONES = {
  neutral: 'bg-surface-2 text-muted ring-line',
  success: 'bg-success-soft text-success ring-success/25',
  warning: 'bg-warning-soft text-warning ring-warning/25',
  info: 'bg-info-soft text-info ring-info/25',
  danger: 'bg-danger-soft text-danger ring-danger/25',
  accent: 'bg-accent-soft text-accent-soft-fg ring-accent/25',
};

const DOTS = {
  neutral: 'bg-muted',
  success: 'bg-success',
  warning: 'bg-warning',
  info: 'bg-info',
  danger: 'bg-danger',
  accent: 'bg-accent',
};

export default function Badge({ tone = 'neutral', children, dot = true, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONES[tone]} ${className}`}
    >
      {dot && <span className={`size-1.5 rounded-full ${DOTS[tone]}`} />}
      {children}
    </span>
  );
}
