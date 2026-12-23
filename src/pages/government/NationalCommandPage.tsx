import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BedDouble,
  Building2,
  Droplets,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Siren,
  Stethoscope,
  Syringe,
  Users,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/common/StatCard';

export const NationalCommandPage: React.FC = () => {
  const { isAuthenticated } = useApp();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [selectedStateCode, setSelectedStateCode] = useState<string>('AP');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadNational = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const res: any = await api.get('/v1/government/national/overview');
      if (res.success) {
        setData(res);
      } else {
        setErrorMsg(res.message || 'Authorized government role required for National Overview.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNational();
  }, [isAuthenticated]);

  const ov = data?.overview || {};
  const states: any[] = data?.states || [];
  const selectedState = states.find((s) => s.stateCode === selectedStateCode) || states[0];

  const STATE_COORDS: Record<string, { x: number; y: number; color: string }> = {
    MH: { x: 135, y: 205, color: '#2563EB' },
    TG: { x: 195, y: 215, color: '#0D9488' },
    AP: { x: 215, y: 255, color: '#10B981' },
    KA: { x: 145, y: 270, color: '#06B6D4' },
    TN: { x: 195, y: 315, color: '#3B82F6' },
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="rounded-3xl bg-gradient-to-br from-[#071A2B] via-[#0B2A45] to-[#0D9488] text-white p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-400/20 border border-cyan-300/30 text-cyan-200 text-[10px] font-extrabold uppercase tracking-wider">
              National Healthcare Command Centre • India
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold">
              {data?.dataFreshness || 'LIVE'} • Aggregate Only (No Bulk PHI)
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">National Health Infrastructure & Operations Radar</h1>
          <p className="text-xs text-slate-200 max-w-2xl">
            Multi-state command overview with interactive State → District → Mandal → Facility → Department drilldown. Synthetic demonstration dataset clearly separated from live clinical PHI.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 self-start">
          <button
            type="button"
            onClick={loadNational}
            className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <Link
            to="/gov/state"
            className="px-3.5 py-2 rounded-xl bg-[#22D3EE] text-[#071A2B] hover:bg-cyan-300 text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            <span>Open AP State Hub</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs text-blue-950 dark:text-blue-100 flex items-start gap-2.5">
        <Lock className="w-4 h-4 text-blue-600 dark:text-cyan-300 shrink-0 mt-0.5" />
        <div>
          <strong>Privacy & Governance Boundary:</strong> National dashboards compute strictly de-identified facility, resource, alert, and grievance aggregates (Sample Coverage: <b>{ov.statesCovered || 0} States</b>, Last Synced: <b>{data?.lastUpdatedAt ? new Date(data.lastUpdatedAt).toLocaleString('en-IN') : 'Loading...'}</b>). Individual patient clinical records require explicit ABHA consent and remain inaccessible here.
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Verified Facilities" value={ov.totalFacilities ?? 0} subtitle={`${ov.phcAndChcCount ?? 0} PHC / CHC / AAM`} icon={<Building2 className="w-5 h-5 text-[#2563EB]" />} iconBgColor="bg-blue-50" />
        <StatCard title="Beds & ICU Pool" value={`${ov.availableBeds ?? 0}/${ov.totalBeds ?? 0}`} subtitle={`${ov.occupancyPct ?? 0}% occupancy`} icon={<BedDouble className="w-5 h-5 text-[#0D9488]" />} iconBgColor="bg-teal-50" />
        <StatCard title="Active Alerts" value={ov.activeAlerts ?? 0} subtitle={`${ov.criticalAlerts ?? 0} critical open`} icon={<Siren className="w-5 h-5 text-[#DC2626]" />} iconBgColor="bg-rose-50" />
        <StatCard title="Active Workforce" value={ov.activeWorkforce ?? 0} subtitle={`${ov.openGrievances ?? 0} open grievances`} icon={<Users className="w-5 h-5 text-[#10B981]" />} iconBgColor="bg-emerald-50" />
      </div>

      {/* Interactive SVG India Map + Selected State Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#0D9488]" />
                Interactive State Health Coverage Map (Click State to Drill Down)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Andhra Pradesh Pilot highlighted alongside neighboring Southern/Western states.</p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#071A2B] p-4 flex flex-col sm:flex-row items-center gap-4 overflow-hidden">
            <svg viewBox="0 0 360 380" className="w-full max-w-[300px] h-auto shrink-0" role="img" aria-label="Interactive India healthcare state coverage map">
              {/* Stylized India Geographic Silhouette */}
              <path
                d="M155,22 L195,38 L225,75 L278,108 L315,112 L302,152 L262,176 L248,224 L224,282 L188,358 L158,342 L130,276 L98,215 L62,172 L95,126 L122,74 Z"
                fill="#0E2942"
                stroke="#22D3EE"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {states.map((st) => {
                const pt = STATE_COORDS[st.stateCode] || { x: 180, y: 180, color: '#22D3EE' };
                const active = st.stateCode === selectedStateCode;
                return (
                  <g key={st.stateCode} className="cursor-pointer" onClick={() => setSelectedStateCode(st.stateCode)}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={active ? 18 : 13}
                      fill={st.pilotEnabled ? '#10B981' : pt.color}
                      opacity={active ? 1 : 0.78}
                      stroke="#FFFFFF"
                      strokeWidth={active ? 3 : 1.5}
                    />
                    <text x={pt.x} y={pt.y + 4} textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800">
                      {st.stateCode}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="flex-1 w-full space-y-2">
              {states.map((st) => (
                <button
                  key={st.stateCode}
                  type="button"
                  onClick={() => setSelectedStateCode(st.stateCode)}
                  className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 text-xs ${
                    st.stateCode === selectedStateCode
                      ? 'bg-teal-900/60 border-[#22D3EE] text-white'
                      : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div>
                    <div className="font-bold flex items-center gap-1.5">
                      <span>{st.stateName} ({st.stateCode})</span>
                      {st.pilotEnabled && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-[#042f2e] text-[9px] font-black">PILOT</span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {st.facilitiesCount} facilities • {st.phcChcCount} PHC/CHC • {st.occupancyPct}% occ
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#22D3EE]">{st.activeAlerts} alerts</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Selected State Drilldown Panel */}
        <div className="lg:col-span-2 bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4">
          {selectedState ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0D9488] dark:text-[#22D3EE]">
                    Selected State Drilldown
                  </span>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">{selectedState.stateName}</h3>
                  <p className="text-xs text-slate-500">Capital: {selectedState.capital} • Freshness: {selectedState.freshness}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                  {selectedState.stateCode}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 text-[10px] uppercase font-bold">PHC / CHC Network</div>
                  <div className="text-lg font-black text-slate-900 dark:text-white">{selectedState.phcChcCount} Centers</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 text-[10px] uppercase font-bold">Free / Total Beds</div>
                  <div className="text-lg font-black text-slate-900 dark:text-white">{selectedState.availableBeds} / {selectedState.totalBeds}</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 text-[10px] uppercase font-bold">ICU Beds Active</div>
                  <div className="text-lg font-black text-slate-900 dark:text-white">{selectedState.icuBeds}</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 text-[10px] uppercase font-bold">Open Grievances</div>
                  <div className="text-lg font-black text-slate-900 dark:text-white">{selectedState.openGrievances}</div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs space-y-1">
                <div className="font-bold text-teal-900 dark:text-cyan-300">Hierarchy Drilldown Path</div>
                <div className="text-teal-800 dark:text-slate-300 font-mono text-[11px]">
                  India → {selectedState.stateName} → Districts → Mandals → Facilities → Dept
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500">Loading state governance aggregates...</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => navigate(`/gov/state?state=${selectedState?.stateCode || 'AP'}`)}
              className="py-2.5 px-4 rounded-xl bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <span>Drill Into {selectedState?.stateCode || 'AP'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <Link
              to="/gov/monitoring"
              className="py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
              <span>28-Module Status</span>
            </Link>
          </div>
        </div>
      </div>

      {/* National Operational Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#071B33] border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200"><Stethoscope className="w-4 h-4 text-blue-600" /> Medicine Shortages</div>
          <div className="text-xl font-black text-slate-900 dark:text-white">{ov.lowStockMedicines ?? 0} SKUs</div>
          <div className="text-slate-500">Monitored across central & PHC stores</div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#071B33] border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200"><Droplets className="w-4 h-4 text-rose-600" /> Blood Bank Inventory</div>
          <div className="text-xl font-black text-slate-900 dark:text-white">{ov.bloodUnitsCount ?? 0} Units</div>
          <div className="text-slate-500">Active component bags logged</div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#071B33] border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200"><Syringe className="w-4 h-4 text-emerald-600" /> Vaccination Program</div>
          <div className="text-xl font-black text-slate-900 dark:text-white">{ov.vaccinationsLogged ?? 0} Doses</div>
          <div className="text-slate-500">Immunization registry events</div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#071B33] border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200"><Activity className="w-4 h-4 text-cyan-600" /> Citizen Feedback Pool</div>
          <div className="text-xl font-black text-slate-900 dark:text-white">{ov.feedbackCount ?? 0} Responses</div>
          <div className="text-slate-500">Multilingual module feedback logs</div>
        </div>
      </div>
    </div>
  );
};
