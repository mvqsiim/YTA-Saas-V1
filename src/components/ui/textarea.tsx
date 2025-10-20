import * as React from 'react';
import { cn } from '../../lib/utils';

const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          'w-full rounded-xl border border-ember-500/30 bg-black/40 px-4 py-3 text-sm text-ember-50 shadow-inner shadow-black/40 transition placeholder:text-ember-50/40 focus:border-ember-500 focus:outline-none focus:ring-2 focus:ring-ember-500/40',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';

export { Textarea };
