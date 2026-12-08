import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Database,
  GraduationCap,
  LogIn,
  LogOut,
  Menu,
  Server,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type { WorkspacePortal } from '../types/hrms';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export function DashboardShell({
  portalTitle,
  breadcrumb,
  navItems,
  activeTab,
  onSelectTab,
  headerAction,
  children,
}: {
  portalTitle: string;
  breadcrumb: string;
  navItems: SidebarNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}) {
  const {
    user,
    isCloudMode,
    loginWithGoogle,
    logout,
    portal,
    navigate,
    organizations,
    activeOrgId,
    setActiveOrgId,
    seedCloudDemoData,
    loadingData,
  } = usePlatform();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const portalSwitchers: { id: WorkspacePortal; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'super-admin', label: 'Super Admin', icon: ShieldCheck },
    { id: 'deployments', label: 'Deployments', icon: Server },
    { id: 'office-hrms', label: 'Office HRMS', icon: Users },
    { id: 'school-hrms', label: 'School ERP', icon: GraduationCap },
  ];

  const renderSidebarBody = () => (
    <div className="h-full flex flex-col bg-slate-900 text-slate-200">
      <div className="px-5 h-16 flex items-center justify-between border-b border-slate-800">
        <button
          type="button"
          onClick={() => navigate('website', 'home')}
          className="text-left text-sm font-bold text-white tracking-tight truncate cursor-pointer"
        >
          Software Solutions Tech
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Portal Switcher */}
      <div className="px-4 py-4 border-b border-slate-800">
        <p className="text-[11px] font-medium text-slate-400 mb-2 px-1">Switch Workspace</p>
        <div className="grid grid-cols-2 gap-1.5">
          {portalSwitchers.map((p) => {
            const Icon = p.icon;
            const active = portal === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  navigate(p.id);
                }}
                className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-800/70 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{p.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tenant Selector for Office / School */}
      {(portal === 'office-hrms' || portal === 'school-hrms') && (
        <div className="px-4 py-3 border-b border-slate-800">
          <label className="block text-[11px] font-medium text-slate-400 mb-1.5 px-1">
            Active Tenant Organization
          </label>
          <select
            value={activeOrgId}
            onChange={(e) => setActiveOrgId(e.target.value)}
            className="w-full px-2.5 py-2 text-xs bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none"
          >
            {organizations.length === 0 ? (
              <option value="">No organizations yet</option>
            ) : (
              organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name} ({org.type === 'office' ? 'Office' : 'School'})
                </option>
              ))
            )}
          </select>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="text-[11px] font-medium text-slate-400 px-2 pb-1">{portalTitle}</p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-blue-700/20 text-blue-300 border border-blue-700/40'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Account & Mode Footer */}
      <div className="p-4 border-t border-slate-800 space-y-2">
        {isCloudMode && organizations.length === 0 && (
          <button
            type="button"
            disabled={loadingData}
            onClick={seedCloudDemoData}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Load Sample Tenants</span>
          </button>
        )}

        <div className="flex items-center justify-between gap-2 text-xs text-slate-400 px-1">
          <span className="truncate">{user?.email || 'Interactive Sandbox'}</span>
          {user ? (
            <button
              type="button"
              onClick={logout}
              title="Sign Out"
              className="p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={loginWithGoogle}
              title="Sign In with Google"
              className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-semibold cursor-pointer shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Cloud Sign-In</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate('website', 'home')}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Public Marketing Site</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 sticky top-0 h-screen">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">{renderSidebarBody()}</div>
          <div
            className="flex-1 bg-slate-950/50"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-slate-500 truncate">
                Software Solutions Technology / {breadcrumb}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-600">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              <span>{isCloudMode ? 'Firebase Cloud Sync' : 'Interactive Sandbox'}</span>
            </span>
            {headerAction}
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
