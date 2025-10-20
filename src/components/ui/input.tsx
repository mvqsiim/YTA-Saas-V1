import * as React from 'react';
import { cn } from '../../lib/utils';

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        'flex h-11 w-full rounded-xl border border-ember-500/30 bg-black/40 px-4 text-sm text-ember-50 shadow-inner shadow-black/40 transition placeholder:text-ember-50/40 focus:border-ember-500 focus:outline-none focus:ring-2 focus:ring-ember-500/40',
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = 'Input';

export { Input };
