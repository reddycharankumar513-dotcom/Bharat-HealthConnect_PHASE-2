import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  RefreshCw,
  Siren,
  UserCheck,
} from 'lucide-react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/common/StatCard';

export const DistrictMandalCommandPage: React.FC = () => {
  const { isAuthenticated, showToast } = useApp();
  const [searchParams] = useSearchParams();
  const [districtId, setDistrictId] = useState(searchParams.get('districtId') || 'dist-ap-guntur');
  const [selectedMandalId, setSelectedMandalId] = useState<string>('ALL');
  const [overview, setOverview] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadDistrict = async (dId = districtId) => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res: any = await api.get(`/v1/government/districts/${dId}/overview`);
      if (res.success) setOverview(res);
      else showToast(res.message || 'Out of jurisdiction or unable to load district.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDistrict(districtId);
  }, [isAuthenticated, districtId]);

  const handleRequestAction = async (requestId: string, action: 'acknowledge' | 'assign' | 'refer' | 'escalate' | 'complete') => {
    setBusyId(requestId);
    try {
      const payload =
        action === 'assign'
          ? { workerName: 'Padmavathi Devi (ASHA)' }
          : action === 'refer'
            ? { targetFacilityId: 'fac-chc-mangalagiri', targetFacilityName: 'CHC Mangalagiri Area Hospital', reason: 'Specialist assessment required' }
            : action === 'escalate'
              ? { reason: 'Escalated by District/PHC Officer for immediate review' }
              : { notes: `Updated via Governance Command (${action})` };
      const res: any = await api.post(`/v1/rural/requests/${requestId}/${action}`, payload);
      if (res.success) {
        showToast(`Rural request updated (${res.request?.status})`, 'success');
        loadDistrict(districtId);
      } else {
        showToast(res.message || 'Action denied', 'error');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleAlertAction = async (alertId: string, action: 'acknowledge' | 'resolve') => {
    setBusyId(alertId);
    try {
      const res: any = await api.post(`/v1/alerts/${alertId}/${action}`, {});
      if (res.success) {
        showToast(`Alert marked ${res.alert?.status}`, 'success');
        loadDistrict(districtId);
      }
    } finally {
      setBusyId(null);
    }
  };

  const mandals: any[] = overview?.mandals || [];
  const facilities: any[] = (overview?.facilities || []).filter((f: any) =>
    selectedMandalId === 'ALL' ? true : f.mandalId === selectedMandalId
  );
  const requests: any[] = (overview?.ruralRequests || []).filter((r: any) =>
    selectedMandalId === 'ALL' ? true : r.mandalId === selectedMandalId
  );
  const alerts: any[] = (overview?.alerts || []).filter((a: any) =>
    selectedMandalId === 'ALL' ? true : !a.mandalId || a.mandalId === selectedMandalId
  );

  return (
    <div className="space-y-6 pb-12">
      <div className="rounded-3xl bg-gradient-to-br from-[#071A2B] via-[#0E314D] to-[#0D9488] text-white p-6 sm:p-8 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 text-[10px] font-extrabold uppercase tracking-wider">
            District & Mandal Coordination Desk
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            {overview?.district?.name || 'Guntur District'} — PHC, CHC & Rural Requests
          </h1>
          <p className="text-xs text-slate-200">
            Acknowledge pending PHC alerts, dispatch ASHA/ANM field teams, manage CHC/GGH referrals, and resolve district alerts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 self-start">
          <select
            aria-label="Select District"
            value={districtId}
            onChange={(e) => {
              setDistrictId(e.target.value);
              setSelectedMandalId('ALL');
            }}
            className="px-3 py-2 rounded-xl bg-[#071A2B] border border-cyan-400/40 text-xs font-bold text-white"
          >
            <option value="dist-ap-guntur">Guntur (AP Pilot)</option>
            <option value="dist-ap-ntr">NTR Vijayawada</option>
            <option value="dist-ap-vsp">Visakhapatnam</option>
            <option value="dist-ap-tpt">Tirupati</option>
            <option value="dist-ap-knl">Kurnool</option>
          </select>

          <select
            aria-label="Filter by Mandal"
            value={selectedMandalId}
            onChange={(e) => setSelectedMandalId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#071A2B] border border-slate-600 text-xs font-bold text-white"
          >
            <option value="ALL">All Mandals ({mandals.length})</option>
            {mandals.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>

          <button type="button" onClick={() => loadDistrict(districtId)} className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold inline-flex items-center gap-1">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Verified Facilities" value={facilities.length} subtitle={`${facilities.filter((f) => f.is24x7).length} open 24x7`} icon={<Building2 className="w-5 h-5 text-[#2563EB]" />} iconBgColor="bg-blue-50" />
        <StatCard title="Rural Requests" value={requests.length} subtitle={`${requests.filter((r) => r.status === 'ALERT_SENT').length} awaiting PHC ack`} icon={<Clock className="w-5 h-5 text-amber-600" />} iconBgColor="bg-amber-50" />
        <StatCard title="Open Alerts" value={alerts.filter((a) => a.status !== 'RESOLVED').length} subtitle={`${alerts.filter((a) => a.severity === 'CRITICAL').length} critical`} icon={<Siren className="w-5 h-5 text-[#DC2626]" />} iconBgColor="bg-rose-50" />
        <StatCard title="ASHA/ANM Visits" value={overview?.communityVisitsCount ?? 0} subtitle="Logged community outreach" icon={<UserCheck className="w-5 h-5 text-[#10B981]" />} iconBgColor="bg-emerald-50" />
      </div>

      {/* Rural Requests & PHC Alert Lifecycle Queue */}
      <div className="bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">PHC Alert & Rural Request Action Queue</h2>
            <p className="text-xs text-slate-500">Full lifecycle: ALERT_SENT → ACKNOWLEDGED → ASSIGNED → REFERRED / ESCALATED → COMPLETED</p>
          </div>
          <Link to="/gov/rural" className="px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-bold inline-flex items-center gap-1">
            <span>New Rural Intake</span> <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="space-y-3">
          {requests.map((r) => (
            <div key={r.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-extrabold text-slate-900 dark:text-white">{r.requestNumber}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${r.isUrgentEmergency ? 'bg-rose-600 text-white' : 'bg-blue-100 text-blue-800'}`}>
                    {r.urgencyLevel}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[10px] font-bold">{r.status}</span>
                </div>
                <span className="text-[11px] text-slate-500">Village: <b>{r.villageName}</b> → {r.assignedFacilityName}</span>
              </div>
              <p className="text-slate-700 dark:text-slate-200"><b>{r.citizenName}</b> ({r.category}): {r.symptomsSummary}</p>
              <div className="flex flex-wrap gap-2">
                {r.status === 'ALERT_SENT' && (
                  <button disabled={busyId === r.id} onClick={() => handleRequestAction(r.id, 'acknowledge')} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold">Acknowledge PHC Alert</button>
                )}
                {['ALERT_SENT', 'ACKNOWLEDGED'].includes(r.status) && (
                  <button disabled={busyId === r.id} onClick={() => handleRequestAction(r.id, 'assign')} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold">Assign ASHA/ANM</button>
                )}
                {r.status !== 'COMPLETED' && (
                  <>
                    <button disabled={busyId === r.id} onClick={() => handleRequestAction(r.id, 'refer')} className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-bold">Refer to CHC</button>
                    <button disabled={busyId === r.id} onClick={() => handleRequestAction(r.id, 'escalate')} className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold">Escalate</button>
                    <button disabled={busyId === r.id} onClick={() => handleRequestAction(r.id, 'complete')} className="px-3 py-1.5 rounded-lg bg-slate-800 text-white font-bold">Mark Completed</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* District Alerts + Facility Coverage Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-500" /> Active District Healthcare Alerts
          </h3>
          <div className="space-y-2.5 text-xs">
            {alerts.map((a) => (
              <div key={a.id} className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">{a.title}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${a.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>{a.status}</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">{a.message}</p>
                {a.status !== 'RESOLVED' && (
                  <div className="flex gap-2">
                    <button onClick={() => handleAlertAction(a.id, 'acknowledge')} className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold">Acknowledge</button>
                    <button onClick={() => handleAlertAction(a.id, 'resolve')} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold inline-flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Resolve</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#0D9488]" /> Verified District Facilities Registry
          </h3>
          <div className="space-y-2 text-xs">
            {facilities.map((f) => (
              <div key={f.id} className="p-3 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{f.name}</div>
                  <div className="text-[11px] text-slate-500">{f.facilityType} • {f.mandalName} • {f.operatingHours}</div>
                </div>
                <div className="text-right font-mono">
                  <div className="font-bold text-teal-700 dark:text-cyan-300">{f.availableBeds}/{f.totalBeds} Beds</div>
                  <div className="text-[10px] text-slate-400">{f.activeDoctors} Docs</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
