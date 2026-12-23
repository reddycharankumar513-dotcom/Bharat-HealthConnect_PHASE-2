import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  Building2,
  Download,
  MapPin,
  RefreshCw,
  Siren,
  TrendingUp,
  ArrowRight,
  MessageSquareWarning,
} from 'lucide-react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/common/StatCard';

export const StateCommandPage: React.FC = () => {
  const { isAuthenticated, showToast } = useApp();
  const [searchParams] = useSearchParams();
  const [stateCode, setStateCode] = useState(searchParams.get('state') || 'AP');
  const [overview, setOverview] = useState<any>(null);
  const [signals, setSignals] = useState<any[]>([]);
  const [forecast, setForecast] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadStateData = async (sc = stateCode) => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [ovRes, sigRes, fcRes]: any[] = await Promise.all([
        api.get(`/v1/government/states/${sc}/overview`),
        api.get(`/v1/government/public-health/signals?stateCode=${sc}`),
        api.get(`/v1/government/forecasting?stateCode=${sc}`),
      ]);
      if (ovRes.success) setOverview(ovRes);
      if (sigRes.success) setSignals(sigRes.signals || []);
      if (fcRes.success) setForecast(fcRes);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStateData(stateCode);
  }, [isAuthenticated, stateCode]);

  const handleExport = async (format: 'csv' | 'excel' | 'pdf') => {
    const res = await api.fetchBlob(`/v1/government/reports/export?stateCode=${stateCode}&format=${format}`);
    if (!res.success || !res.blob) {
      showToast(res.message || 'Export restricted or unavailable.', 'error');
      return;
    }
    const url = URL.createObjectURL(res.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BHC_State_Report_${stateCode}.${format === 'excel' ? 'xls' : format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${format.toUpperCase()} governance report for ${stateCode}.`, 'success');
  };

  const reviewSignal = async (signalId: string, decision: string) => {
    const res: any = await api.post(`/v1/government/public-health/signals/${signalId}/review`, {
      decision,
      notes: 'Reviewed inside State Public Health Command Centre',
    });
    if (res.success) {
      showToast(`Signal updated to ${decision}`, 'success');
      loadStateData(stateCode);
    }
  };

  const summary = overview?.summary || {};
  const districts: any[] = overview?.districts || [];
  const mandals: any[] = overview?.mandals || [];

  return (
    <div className="space-y-6 pb-12">
      <div className="rounded-3xl bg-gradient-to-br from-[#071A2B] via-[#0F2F4F] to-[#2563EB] text-white p-6 sm:p-8 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-400/20 text-cyan-200 border border-cyan-300/30 text-[10px] font-extrabold uppercase tracking-wider">
              State Healthcare Command Centre
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 text-[10px] font-bold">
              {overview?.state?.name || stateCode} {stateCode === 'AP' ? '(Pilot Ready Architecture)' : ''}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            {overview?.state?.name || 'Andhra Pradesh'} District, Mandal & Rural Intelligence
          </h1>
          <p className="text-xs text-slate-200">
            District capacity benchmarking, PHC alerts, drug stockout flags, syndromic review signals & configurable CSV/Excel/PDF reporting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <select
            aria-label="Select Indian State"
            value={stateCode}
            onChange={(e) => setStateCode(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#071A2B] border border-cyan-400/40 text-xs font-bold text-white"
          >
            <option value="AP">Andhra Pradesh (AP Pilot)</option>
            <option value="TG">Telangana (TG)</option>
            <option value="KA">Karnataka (KA)</option>
            <option value="TN">Tamil Nadu (TN)</option>
            <option value="MH">Maharashtra (MH)</option>
          </select>
          <button type="button" onClick={() => handleExport('csv')} className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold inline-flex items-center gap-1">
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button type="button" onClick={() => handleExport('excel')} className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold inline-flex items-center gap-1">
            <Download className="w-3.5 h-3.5" /> Excel
          </button>
          <button type="button" onClick={() => handleExport('pdf')} className="px-3 py-2 rounded-xl bg-[#22D3EE] text-[#071A2B] hover:bg-cyan-300 text-xs font-extrabold inline-flex items-center gap-1">
            <Download className="w-3.5 h-3.5" /> PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Districts & Mandals" value={`${summary.districtsCount ?? 0} / ${summary.mandalsCount ?? 0}`} subtitle={`${summary.phcChcCount ?? 0} PHC & CHC centers`} icon={<MapPin className="w-5 h-5 text-[#2563EB]" />} iconBgColor="bg-blue-50" />
        <StatCard title="Rural Requests" value={summary.ruralRequestsTotal ?? 0} subtitle={`${summary.activeAlerts ?? 0} open alerts`} icon={<Siren className="w-5 h-5 text-[#0D9488]" />} iconBgColor="bg-teal-50" />
        <StatCard title="Unresolved Grievances" value={summary.openGrievances ?? 0} subtitle={`${summary.feedbackCount ?? 0} feedback responses`} icon={<MessageSquareWarning className="w-5 h-5 text-amber-600" />} iconBgColor="bg-amber-50" />
        <StatCard title="108 / Drugs Readiness" value={`${summary.availableAmbulances ?? 0} Amb`} subtitle={`${summary.lowStockMedicines ?? 0} low stock SKUs`} icon={<Building2 className="w-5 h-5 text-[#10B981]" />} iconBgColor="bg-emerald-50" />
      </div>

      {/* District Performance Table & Recommendations */}
      <div className="bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">District Performance & Resource Allocation Recommendations</h2>
            <p className="text-xs text-slate-500">Computed from registered facility capacities, active PHC alerts, and citizen demand.</p>
          </div>
          <button type="button" onClick={() => loadStateData(stateCode)} className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase text-slate-500">
                <th className="py-2.5 pr-3">District</th>
                <th className="py-2.5 pr-3">Facilities</th>
                <th className="py-2.5 pr-3">Beds (Free/Total)</th>
                <th className="py-2.5 pr-3">Pending PHC Ack</th>
                <th className="py-2.5 pr-3">Alerts / Grievances</th>
                <th className="py-2.5 pr-3">Recommendation</th>
                <th className="py-2.5">Drilldown</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {districts.map((d) => (
                <tr key={d.districtId} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                  <td className="py-3 pr-3 font-bold text-slate-900 dark:text-white">
                    {d.name} {d.isPilotDistrict && <span className="ml-1 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-black">PILOT</span>}
                  </td>
                  <td className="py-3 pr-3">{d.facilitiesCount} ({d.phcCount} PHC, {d.chcCount} CHC)</td>
                  <td className="py-3 pr-3 font-mono">{d.availableBeds} / {d.totalBeds} ({d.occupancyPct}%)</td>
                  <td className="py-3 pr-3 font-bold text-amber-600">{d.pendingPhcAcknowledgements}</td>
                  <td className="py-3 pr-3">{d.activeAlerts} alerts / {d.openGrievances} grv</td>
                  <td className="py-3 pr-3 text-[11px] text-slate-600 dark:text-slate-300 max-w-xs">
                    {d.recommendations?.length ? d.recommendations.join('; ') : 'Balanced capacity within threshold.'}
                  </td>
                  <td className="py-3">
                    <Link
                      to={`/gov/district?districtId=${encodeURIComponent(d.districtId)}`}
                      className="px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-cyan-300 font-bold inline-flex items-center gap-1"
                    >
                      <span>Open</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts Row: Mandal Accessibility + 7-Day Chronological Forecast */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#0D9488]" />
            Mandal Healthcare Accessibility Scores
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mandals}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="accessibilityScore" fill="#0D9488" radius={[6, 6, 0, 0]} name="Accessibility Score" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#2563EB]" />
              7-Day Chronological Demand Forecast
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">Decision Support Only</span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecast?.horizon7Days || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="predictedOpdVisits" stroke="#2563EB" strokeWidth={2.5} name="Predicted OPD" />
                <Line type="monotone" dataKey="opdUpper95" stroke="#94a3b8" strokeDasharray="4 4" name="Upper 95%" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[10px] text-slate-500">{forecast?.limitations}</p>
        </div>
      </div>

      {/* Public Health Syndromic Signals (Review-Gated) */}
      <div className="bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Aggregated Public Health Syndromic Watch Signals
            </h3>
            <p className="text-[11px] text-slate-500">Signals require Public Health Officer clinical confirmation—never automatically classified as confirmed outbreaks.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {signals.map((s) => (
            <div key={s.id} className="p-4 rounded-2xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/40 dark:bg-amber-950/20 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-slate-900 dark:text-white">{s.syndromeCategory}</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-950 text-[10px] font-bold">
                  z={s.zScore} • {s.reviewStatus}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">{s.advisoryNote}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => reviewSignal(s.id, 'CONFIRMED_INVESTIGATION')}
                  className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-bold text-[11px]"
                >
                  Open Field Investigation
                </button>
                <button
                  type="button"
                  onClick={() => reviewSignal(s.id, 'MONITORING')}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 font-bold text-[11px]"
                >
                  Keep Watching
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
