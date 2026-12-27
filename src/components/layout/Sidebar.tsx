import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  FolderGit2,
  Layers,
  LayoutDashboard,
  Rocket,
  Settings,
  Terminal,
  X,
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  comingSoon?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Projects', to: '/projects', icon: FolderGit2 },
  { label: 'Environments', to: '/environments', icon: Layers, comingSoon: true },
  { label: 'Deployments', to: '/deployments', icon: Rocket, comingSoon: true },
  { label: 'Monitoring', to: '/monitoring', icon: Activity, comingSoon: true },
  { label: 'Settings', to: '/settings', icon: Settings, comingSoon: true },
];

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Primary Navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={() => {
              if (isMobile) onCloseMobile();
            }}
            title={collapsed && !isMobile ? item.label : undefined}
            className={({ isActive }) =>
              `group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#6366F1] text-white'
                  : 'text-slate-300 hover:bg-[#1F2937] hover:text-white'
              }`
            }
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon className="h-4 w-4 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </div>
            {(!collapsed || isMobile) && item.comingSoon && (
              <span className="ml-2 shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-400 group-hover:bg-slate-700 group-hover:text-slate-300">
                Soon
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:shrink-0 bg-[#111827] text-white border-r border-slate-800 transition-all duration-200 ${
          collapsed ? 'lg:w-[72px]' : 'lg:w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#6366F1] text-white">
              <Terminal className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <span className="block text-sm font-semibold tracking-tight text-white">
                  DevDeploy
                </span>
                <span className="block text-[11px] text-slate-400">Cloud Control</span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onToggleCollapse}
            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-[#1F2937] hover:text-white"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {renderNavLinks(false)}

        <div className="border-t border-slate-800 p-3">
          {!collapsed ? (
            <div className="rounded-lg bg-slate-800/60 px-3 py-2.5">
              <p className="text-xs font-medium text-slate-200">Milestone 1</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Project Management Foundation
              </p>
            </div>
          ) : (
            <div className="flex justify-center">
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                M1
              </span>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 flex w-64 flex-col bg-[#111827] text-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6366F1] text-white">
                  <Terminal className="h-4 w-4" />
                </div>
                <div>
                  <span className="block text-sm font-semibold tracking-tight text-white">
                    DevDeploy
                  </span>
                  <span className="block text-[11px] text-slate-400">Cloud Control</span>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-md p-1.5 text-slate-400 hover:bg-[#1F2937] hover:text-white"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {renderNavLinks(true)}
          </aside>
        </div>
      )}
    </>
  );
};
