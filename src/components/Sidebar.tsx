import React from 'react';
import {
  Home,
  Terminal,
  Table2,
  ShieldCheck,
  GitCompare,
  ListOrdered,
  BookOpen,
  BarChart3,
  History,
  GraduationCap,
  X,
  Sigma,
} from 'lucide-react';
import { ActivePage } from '../types/logic';

interface SidebarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  historyCount: number;
  activeExpression?: string;
}

interface NavItem {
  id: ActivePage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'input', label: 'Expression Input', icon: Terminal },
  { id: 'truth-table', label: 'Truth Table Generator', icon: Table2 },
  { id: 'analysis', label: 'Logical Analysis', icon: ShieldCheck },
  { id: 'equivalence', label: 'Equivalence Checker', icon: GitCompare },
  { id: 'solver', label: 'Step-by-Step Solver', icon: ListOrdered },
  { id: 'examples', label: 'Example Library', icon: BookOpen },
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'history', label: 'Analysis History', icon: History },
  { id: 'about', label: 'About Project', icon: GraduationCap },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  historyCount,
  activeExpression,
}) => {
  const handleSelect = (page: ActivePage) => {
    onNavigate(page);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 flex flex-col bg-[#090e21]/95 backdrop-blur-xl border-r border-indigo-400/15 transition-transform duration-200 ease-out lg:translate-x-0 lg:static lg:z-auto ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Primary Navigation"
      >
        {/* Brand lockup */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-indigo-400/12">
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500/25 via-blue-500/20 to-violet-600/30 border border-cyan-400/30 flex items-center justify-center text-cyan-300 shrink-0">
              <Sigma className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display font-bold text-sm tracking-tight text-white leading-tight">
                LogicEngine
              </div>
              <div className="text-xs text-slate-400">UBA0422 · Discrete Math</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 text-left whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/18 via-blue-500/14 to-violet-500/16 text-cyan-200 border border-cyan-400/30 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-cyan-300' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'history' && historyCount > 0 && (
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    {historyCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Active formula footer summary */}
        <div className="p-4 border-t border-indigo-400/12">
          <div className="rounded-xl glass-surface-subtle p-3.5 space-y-1.5">
            <div className="text-xs text-slate-400">Active Expression</div>
            <div className="font-mono text-xs text-cyan-200 truncate">
              {activeExpression || 'p | q & ~r'}
            </div>
            <div className="text-[11px] text-slate-400 pt-1">
              G.P.S. Harwesh · Abinesh
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
