import React from 'react';
import { NavLink } from 'react-router-dom';

export const Card = ({ children, title, subtitle, action, className = '', contentClassName = 'p-6' }: any) => (
  <div className={`bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden ${className}`}>
    {(title || action) && (
      <div className="px-6 py-4 border-b border-zinc-800 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div className="shrink-0">
          <h3 className="text-zinc-100 font-semibold whitespace-nowrap">{title}</h3>
          {subtitle && <p className="text-zinc-500 text-xs mt-0.5 whitespace-nowrap">{subtitle}</p>}
        </div>
        <div className="w-full sm:w-auto flex flex-wrap sm:justify-end gap-3">
          {action}
        </div>
      </div>
    )}
    <div className={contentClassName}>{children}</div>
  </div>
);

export const SidebarItem = ({ icon: Icon, label, to }: any) => (
  <NavLink
    to={to}
    className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
      isActive 
        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
        : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200 border border-transparent'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </NavLink>
);
