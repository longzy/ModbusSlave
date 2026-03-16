import React, { SelectHTMLAttributes, forwardRef } from 'react';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  fullWidth?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = '', label, error, fullWidth = true, children, ...props }, ref) => {
    const baseStyles = 'bg-card border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-amber-500/50 transition-all appearance-none cursor-pointer text-foreground';
    
    const classes = [
      baseStyles,
      fullWidth ? 'w-full' : '',
      error ? 'border-red-500 focus:ring-red-500/50' : '',
      className,
    ].filter(Boolean).join(' ');

    const bgImage = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'currentColor\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")';

    return (
      <div className={`flex flex-col gap-1.5 ${fullWidth ? 'w-full' : ''}`}>
        {label && (
          <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
            {label}
          </label>
        )}
        <select 
          ref={ref} 
          className={classes} 
          style={{ 
            backgroundImage: bgImage, 
            backgroundRepeat: 'no-repeat', 
            backgroundPosition: 'right 0.75rem center', 
            backgroundSize: '1rem' 
          }}
          {...props}
        >
          {children}
        </select>
        {error && <span className="text-[10px] text-red-500">{error}</span>}
      </div>
    );
  }
);

Select.displayName = 'Select';
