import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { ToastContainer } from '../components/common/ToastContainer';
import { AIAssistantModal } from '../components/chat/AIAssistantModal';
import { ModuleOperationalStrip } from '../components/common/ModuleOperationalStrip';
import { useApp } from '../context/AppContext';
import { ROLE_LABELS } from '../types';
import { ChevronRight, Command, PanelLeft, Sparkles, Wifi, WifiOff, X } from 'lucide-react';

export const AppShell: React.FC = () => {
  const { currentRole, setIsSearchOpen, isAuthenticated, authUser } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('bhc_sidebar_compact') === 'true';
    } catch {
      return false;
    }
  });
  const [isOnline, setIsOnline] = useState<boolean>(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [manualOfflineMode, setManualOfflineMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('bhc_manual_offline') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const effectiveOffline = !isOnline || manualOfflineMode;

  const toggleManualOffline = () => {
    const next = !manualOfflineMode;
    setManualOfflineMode(next);
    try {
      localStorage.setItem('bhc_manual_offline', next ? '1' : '0');
    } catch {
      // ignore
    }
  };
  const location = useLocation();

  const toggleCompact = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('bhc_sidebar_compact', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const segments = location.pathname.split('/').filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] dark:bg-[#03090C] text-[#080F20] dark:text-white transition-colors">
      <Navbar />

      {effectiveOffline && (
        <div role="status" className="bg-amber-600 text-white px-4 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>
              {isOnline ? 'Manual Offline Practice Mode Active' : 'No Internet Connection'} — App Shell &amp; Emergency 112/108 instructions remain available. Live server sync resumes once online.
            </span>
          </span>
          {isOnline && (
            <button type="button" onClick={toggleManualOffline} className="px-2.5 py-1 bg-white text-amber-800 rounded-lg text-[11px] font-black">
              Return Online
            </button>
          )}
        </div>
      )}

      {/* Mobile Portal Drawer Toggle Bar */}
      <div className="md:hidden bg-white dark:bg-[#071B33] border-b border-slate-200 dark:border-slate-800 px-4 py-2 flex items-center justify-between gap-2 sticky top-16 z-30">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F8FAFC] dark:bg-[#020617] border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#071B33] dark:text-white"
        >
          <PanelLeft className="w-4 h-4 text-[#0D9488]" />
          <span>Hospital Wing Menu</span>
        </button>
        <span className="text-[11px] font-bold text-[#0D9488] dark:text-[#22D3EE] truncate">
          {ROLE_LABELS[currentRole] || currentRole}
        </span>
      </div>

      {/* Mobile Portal Slide-Over Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileSidebarOpen(false)} />
          <div className="relative z-10 w-72 max-w-[85vw] bg-white dark:bg-[#071B33] h-full overflow-y-auto shadow-2xl flex flex-col">
            <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0D9488]">Department Navigation</span>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close Department Menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div onClick={() => setMobileSidebarOpen(false)} className="flex-1">
              <Sidebar className="w-full border-r-0" />
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto min-w-0">
        {/* Desktop Collapsible Linear-Style Sidebar */}
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={toggleCompact}
          className="hidden md:flex md:sticky md:top-16 md:h-[calc(100vh-4rem)] overflow-y-auto"
        />

        {/* Dynamic Route Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          {/* Linear Breadcrumb & Command Palette Bar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 min-w-0">
              <Link to="/" className="hover:text-[#0D9488] font-medium">
                Home
              </Link>
              {segments.map((seg, i) => (
                <React.Fragment key={`${seg}-${i}`}>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span
                    className={`capitalize truncate ${
                      i === segments.length - 1 ? 'font-bold text-[#071B33] dark:text-white' : ''
                    }`}
                  >
                    {seg.replace(/-/g, ' ')}
                  </span>
                </React.Fragment>
              ))}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleManualOffline}
                title="Toggle Online / Offline Hybrid Mode Indicator"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                  effectiveOffline
                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                }`}
              >
                {effectiveOffline ? <WifiOff className="w-3 h-3" /> : <Wifi className="w-3 h-3" />}
                <span>{effectiveOffline ? 'Offline' : 'Online'}</span>
              </button>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {isAuthenticated ? `Verified: ${authUser?.fullName || ROLE_LABELS[currentRole]}` : 'Interactive Demo Scope'}
              </span>
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-[#071B33] border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-200 hover:border-[#0D9488] transition-colors"
              >
                <Command className="w-3 h-3 text-[#0D9488]" />
                <span>Palette</span>
                <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px]">Ctrl K</kbd>
              </button>
              <Link
                to="/experience"
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#CCFBF1]/70 dark:bg-teal-950/60 text-[#0D9488] dark:text-[#22D3EE] text-[11px] font-bold hover:opacity-90"
              >
                <Sparkles className="w-3 h-3" />
                <span>Demo Tour</span>
              </Link>
            </div>
          </div>

          <div className="max-w-full space-y-6">
            <ModuleOperationalStrip />
            <Outlet />
          </div>
        </main>
      </div>

      <ToastContainer />
      <AIAssistantModal />
    </div>
  );
};
