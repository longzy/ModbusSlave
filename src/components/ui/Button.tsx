import React, { ButtonHTMLAttributes, forwardRef } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'md', fullWidth, children, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center gap-2 font-bold transition-all rounded-xl focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap active:scale-95';
    
    const variants = {
      primary: 'bg-emerald-500 text-black hover:bg-emerald-600 shadow-sm',
      secondary: 'bg-amber-500 text-black hover:bg-amber-400 shadow-sm',
      outline: 'bg-card border border-border text-foreground hover:bg-muted',
      ghost: 'bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted',
      danger: 'bg-red-500/10 text-red-500 hover:bg-red-500/20',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-xs rounded-lg',
      md: 'px-4 py-2 text-sm',
      lg: 'px-6 py-2.5 text-base',
      icon: 'p-2',
    };

    const classes = [
      baseStyles,
      variants[variant],
      sizes[size],
      fullWidth ? 'w-full' : '',
      className,
    ].filter(Boolean).join(' ');

    return (
      <button ref={ref} className={classes} {...props}>
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
