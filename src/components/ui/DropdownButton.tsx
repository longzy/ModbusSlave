import React, { useState, useRef, useEffect, ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button, ButtonProps } from './Button';

export interface DropdownButtonProps extends Omit<ButtonProps, 'children'> {
  label: ReactNode;
  icon?: ReactNode;
  children: ReactNode; // The dropdown content
  dropdownWidth?: string;
  align?: 'left' | 'right';
  className?: string;
}

export const DropdownButton = ({
  label,
  icon,
  children,
  dropdownWidth = 'w-48',
  align = 'right',
  variant = 'outline',
  size = 'md',
  className = '',
  ...props
}: DropdownButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant={variant}
        size={size}
        onClick={() => setIsOpen(!isOpen)}
        className={`gap-2 ${className}`}
        {...props}
      >
        {icon}
        {label}
        <ChevronDown size={14} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </Button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={`absolute ${align === 'right' ? 'right-0' : 'left-0'} mt-2 ${dropdownWidth} bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden flex flex-col`}
            onClick={() => setIsOpen(false)} // Close on item click by default
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const DropdownItem = ({ children, icon, onClick, className = '', ...props }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-left border-t border-border first:border-t-0 ${className}`}
    {...props}
  >
    {icon}
    {children}
  </button>
);
