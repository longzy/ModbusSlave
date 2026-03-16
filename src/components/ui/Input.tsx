import React, { InputHTMLAttributes, forwardRef } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', label, error, fullWidth = true, ...props }, ref) => {
    const baseStyles = 'bg-card border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-amber-500/50 transition-all text-foreground placeholder:text-muted-foreground';
    
    const classes = [
      baseStyles,
      fullWidth ? 'w-full' : '',
      error ? 'border-red-500 focus:ring-red-500/50' : '',
      className,
    ].filter(Boolean).join(' ');

    return (
      <div className={`flex flex-col gap-1.5 ${fullWidth ? 'w-full' : ''}`}>
        {label && (
          <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
            {label}
          </label>
        )}
        <input ref={ref} className={classes} {...props} />
        {error && <span className="text-[10px] text-red-500">{error}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';
