import * as React from 'react';
import { cn } from '../../lib/utils';

const Table = React.forwardRef<HTMLTableElement, React.HTMLAttributes<HTMLTableElement>>(({ className, ...props }, ref) => (
  <div className="relative w-full overflow-x-auto rounded-2xl border border-ember-500/20 bg-black/30 shadow-ember">
    <table ref={ref} className={cn('w-full min-w-[640px] divide-y divide-ember-500/10 text-left text-sm text-ember-50', className)} {...props} />
  </div>
));
Table.displayName = 'Table';

const THead = ({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) => (
  <thead className={cn('bg-black/40 uppercase tracking-[0.3em] text-xs text-ember-50/60', className)} {...props} />
);

const TBody = ({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) => (
  <tbody className={cn('divide-y divide-ember-500/10', className)} {...props} />
);

const TR = ({ className, ...props }: React.HTMLAttributes<HTMLTableRowElement>) => (
  <tr className={cn('transition hover:bg-ember-500/10', className)} {...props} />
);

const TH = ({ className, ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) => (
  <th className={cn('px-4 py-3 font-semibold', className)} {...props} />
);

const TD = ({ className, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) => (
  <td className={cn('px-4 py-3 text-ember-50/80', className)} {...props} />
);

export { Table, THead, TBody, TR, TH, TD };
