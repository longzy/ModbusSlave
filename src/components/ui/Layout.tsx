import React from 'react';
import { NavLink } from 'react-router-dom';

export const Card = ({ children, title, subtitle, action }: any) => (
  <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden">
    {(title || action) && (
      <div className="px-6 py-4 border-b border-zinc-800 flex justify-between items-center">
        <div>
          <h3 className="text-zinc-100 font-semibold">{title}</h3>
          {subtitle && <p className="text-zinc-500 text-xs mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
    )}
    <div className="p-6">{children}</div>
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
