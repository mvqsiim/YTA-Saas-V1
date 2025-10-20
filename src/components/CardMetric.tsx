import { cn } from '../lib/utils';

interface CardMetricProps {
  title: string;
  value: string;
  hint?: string;
  className?: string;
}

export default function CardMetric({ title, value, hint, className }: CardMetricProps) {
  return (
    <div className={cn('rounded-3xl border border-ember-500/20 bg-black/40 p-6 shadow-ember transition hover:border-ember-500/60', className)}>
      <p className="text-xs uppercase tracking-[0.4em] text-ember-50/50">{title}</p>
      <p className="mt-4 font-display text-2xl text-ember-50">{value}</p>
      {hint && <p className="mt-3 text-sm text-ember-50/60">{hint}</p>}
    </div>
  );
}
