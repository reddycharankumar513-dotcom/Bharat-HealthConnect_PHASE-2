import React, { useEffect, useState } from 'react';
import { Activity, Database, Link2, RefreshCw, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/common/StatCard';

export const GovMonitoringAndIntegrationsPage: React.FC = () => {
  const { isAuthenticated } = useApp();
  const [modulesData, setModulesData] = useState<any>(null);
  const [integData, setIntegData] = useState<any>(null);
  const [dbData, setDbData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadMonitoring = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [mRes, iRes, dRes]: any[] = await Promise.all([
        api.get('/v1/monitoring/modules'),
        api.get('/v1/monitoring/integrations'),
        api.get('/v1/monitoring/database').catch(() => ({ success: false })),
      ]);
      if (mRes.success) setModulesData(mRes);
      if (iRes.success) setIntegData(iRes);
      if (dRes?.success) setDbData(dRes);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMonitoring();
  }, [isAuthenticated]);

  const modules: any[] = modulesData?.modules || [];
  const adapters: any[] = integData?.adapters || [];

  return (
    <div className="space-y-6 pb-12">
      <div className="rounded-3xl bg-gradient-to-br from-[#071A2B] to-[#0D9488] text-white p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="px-2.5 py-0.5 rounded-full bg-cyan-400/20 text-cyan-200 border border-cyan-300/30 text-[10px] font-extrabold uppercase tracking-wider">
            Unified Event-Driven Platform Observability
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">28+ Module Real-Time Health &amp; Government Adapters</h1>
          <p className="text-xs text-teal-100">
            Explicit freshness states, zero-polling event outbox, Firestore quota instrumentation, and honest ABDM / HFR / HPR / eSanjeevani / 108 integration readiness.
          </p>
        </div>
        <button type="button" onClick={loadMonitoring} className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold inline-flex items-center gap-1.5 self-start">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Telemetry
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Monitored Modules" value={modules.length} subtitle="Operational event buses" icon={<Activity className="w-5 h-5 text-[#0D9488]" />} iconBgColor="bg-teal-50" />
        <StatCard title="Firestore Reads" value={dbData?.metrics?.firestoreReads ?? integData?.dbMetrics?.firestoreReads ?? 0} subtitle={`${dbData?.metrics?.cacheHits ?? 0} cache hits`} icon={<Database className="w-5 h-5 text-[#2563EB]" />} iconBgColor="bg-blue-50" />
        <StatCard title="External Adapters" value={adapters.length} subtitle={`${adapters.filter((a) => a.status === 'SANDBOX_AVAILABLE' || a.status === 'CONNECTED').length} active/sandbox`} icon={<Link2 className="w-5 h-5 text-emerald-600" />} iconBgColor="bg-emerald-50" />
        <StatCard title="Runtime Mode" value={dbData?.mode || 'MANAGED'} subtitle="Quota-protected strategy" icon={<ShieldCheck className="w-5 h-5 text-indigo-600" />} iconBgColor="bg-indigo-50" />
      </div>

      {/* All 28+ Modules Live Grid */}
      <div className="bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Real-Time Module Status &amp; Freshness Matrix</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {modules.map((m) => (
            <div key={m.moduleId} className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white truncate">{m.name}</span>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black ${m.status === 'ALERTING' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>
                  {m.freshness}
                </span>
              </div>
              <div className="text-[11px] text-slate-500">
                Alerts: <b>{m.activeAlerts}</b> • Rating: <b>{m.avgFeedbackRating ? `${m.avgFeedbackRating}★` : 'N/A'}</b> (n={m.feedbackCount})
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Government External Adapters Registry */}
      <div className="bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Government Interoperability Adapter Status (Unmodified Honest Disclosures)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {adapters.map((a) => (
            <div key={a.key} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white">{a.name}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${a.status === 'SANDBOX_AVAILABLE' || a.status === 'CONNECTED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                  {a.status}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 font-mono truncate">{a.endpoint}</div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">{a.note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
