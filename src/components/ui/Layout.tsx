import React from 'react';
import { NavLink } from 'react-router-dom';

export const Card = ({ children, title, subtitle, action }: any) => (
  <div className="bg-card border border-border rounded-xl transition-colors duration-300">
    {(title || action) && (
      <div className="px-6 py-4 border-b border-border rounded-t-xl flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div className="shrink-0">
          <h3 className="text-foreground font-semibold whitespace-nowrap">{title}</h3>
          {subtitle && <p className="text-muted-foreground text-xs mt-0.5 whitespace-nowrap">{subtitle}</p>}
        </div>
        <div className="w-full sm:w-auto flex flex-wrap sm:justify-end gap-3">
          {action}
        </div>
      </div>
    )}
    <div className={`p-6 ${title || action ? 'rounded-b-xl' : 'rounded-xl'}`}>{children}</div>
  </div>
);

export const SidebarItem = ({ icon: Icon, label, to }: any) => (
  <NavLink
    to={to}
    className={({ isActive }) => `w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-all ${
      isActive 
        ? 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-500/20' 
        : 'text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent'
    }`}
  >
    <Icon size={18} />
    <span className="font-medium text-sm">{label}</span>
  </NavLink>
);
