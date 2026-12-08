/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PlatformProvider, usePlatform } from './context/PlatformContext';
import { PublicWebsite } from './components/PublicWebsite';
import { SuperAdminConsole } from './components/SuperAdminConsole';
import { OfficeHrmsDashboard } from './components/OfficeHrmsDashboard';
import { SchoolHrmsDashboard } from './components/SchoolHrmsDashboard';

function PlatformRouter() {
  const { portal, toast, clearToast } = usePlatform();

  return (
    <>
      {portal === 'website' && <PublicWebsite />}
      {portal === 'super-admin' && <SuperAdminConsole initialTab="overview" />}
      {portal === 'deployments' && <SuperAdminConsole initialTab="deployments" />}
      {portal === 'office-hrms' && <OfficeHrmsDashboard />}
      {portal === 'school-hrms' && <SchoolHrmsDashboard />}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white border border-slate-700 rounded-xl px-4 py-3 shadow-lg flex items-start gap-3">
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          )}
          <p className="text-xs leading-relaxed flex-1">{toast.message}</p>
          <button
            type="button"
            onClick={clearToast}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PlatformProvider>
        <PlatformRouter />
      </PlatformProvider>
    </ErrorBoundary>
  );
}
