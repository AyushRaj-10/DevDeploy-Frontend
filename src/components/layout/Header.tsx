import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, ChevronRight, Menu, Search, User } from 'lucide-react';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

interface RouteMeta {
  title: string;
  breadcrumbs: { label: string; to?: string }[];
}

function getRouteMeta(pathname: string): RouteMeta {
  if (pathname === '/') {
    return {
      title: 'Dashboard',
      breadcrumbs: [{ label: 'DevDeploy' }, { label: 'Dashboard' }],
    };
  }
  if (pathname === '/projects') {
    return {
      title: 'Projects',
      breadcrumbs: [{ label: 'DevDeploy', to: '/' }, { label: 'Projects' }],
    };
  }
  if (pathname.startsWith('/projects/')) {
    return {
      title: 'Project Details',
      breadcrumbs: [
        { label: 'DevDeploy', to: '/' },
        { label: 'Projects', to: '/projects' },
        { label: 'Details' },
      ],
    };
  }
  if (pathname === '/environments') {
    return {
      title: 'Environments',
      breadcrumbs: [{ label: 'DevDeploy', to: '/' }, { label: 'Environments' }],
    };
  }
  if (pathname === '/deployments') {
    return {
      title: 'Deployments',
      breadcrumbs: [{ label: 'DevDeploy', to: '/' }, { label: 'Deployments' }],
    };
  }
  if (pathname === '/monitoring') {
    return {
      title: 'Monitoring',
      breadcrumbs: [{ label: 'DevDeploy', to: '/' }, { label: 'Monitoring' }],
    };
  }
  if (pathname === '/settings') {
    return {
      title: 'Settings',
      breadcrumbs: [{ label: 'DevDeploy', to: '/' }, { label: 'Settings' }],
    };
  }

  return {
    title: 'Page Not Found',
    breadcrumbs: [{ label: 'DevDeploy', to: '/' }, { label: '404' }],
  };
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const location = useLocation();
  const { title, breadcrumbs } = getRouteMeta(location.pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-[#111827] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <nav className="flex items-center gap-1 text-xs text-[#64748B]" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, index) => (
              <React.Fragment key={`${crumb.label}-${index}`}>
                {index > 0 && <ChevronRight className="h-3 w-3 shrink-0 text-slate-400" />}
                {crumb.to ? (
                  <Link
                    to={crumb.to}
                    className="truncate hover:text-[#111827] transition-colors"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="truncate font-medium text-slate-600">{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
          <h1 className="truncate text-base font-semibold text-[#111827] sm:text-lg">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Global search input (visual only for M1) */}
        <div className="relative hidden md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            readOnly
            aria-label="Global search (coming soon)"
            placeholder="Search workspace..."
            title="Global search will be available in a future milestone"
            className="w-56 cursor-default rounded-lg border border-slate-200 bg-[#F8FAFC] py-1.5 pl-9 pr-3 text-sm text-[#64748B] placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        {/* Notification icon (visual only) */}
        <button
          type="button"
          aria-label="Notifications"
          title="Notifications (coming soon)"
          className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-500 transition-colors hover:bg-slate-50 hover:text-[#111827]"
        >
          <Bell className="h-4 w-4" />
        </button>

        {/* User avatar placeholder */}
        <div
          className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-indigo-50 text-[#6366F1]"
          title="Developer Workspace"
          aria-label="User profile placeholder"
        >
          <User className="h-4 w-4" />
        </div>
      </div>
    </header>
  );
};
