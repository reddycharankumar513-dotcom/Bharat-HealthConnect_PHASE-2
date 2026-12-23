import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Compass,
  MapPin,
  PhoneCall,
  RefreshCw,
  Send,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import {
  enqueueOfflineRecord,
  listOfflineQueue,
  OfflineQueuedRecord,
  syncPendingOfflineQueue,
} from '../../services/offlineSync';

export const RuralPhcPortalPage: React.FC = () => {
  const { isAuthenticated, authUser, language, showToast } = useApp();
  const [citizenName, setCitizenName] = useState(authUser?.fullName || '');
  const [contactMethod, setContactMethod] = useState(authUser?.phone || '+91 98480 22100');
  const [stateCode] = useState('AP');
  const [districtId, setDistrictId] = useState('dist-ap-guntur');
  const [mandalId, setMandalId] = useState('mnd-ap-mangalagiri');
  const [villageName, setVillageName] = useState('Chinakakani');
  const [category, setCategory] = useState('FEVER_TRIAGE');
  const [urgencyLevel, setUrgencyLevel] = useState('MEDIUM');
  const [symptomsSummary, setSymptomsSummary] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  const [candidates, setCandidates] = useState<any[]>([]);
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueuedRecord[]>([]);
  const [submittedResult, setSubmittedResult] = useState<any>(null);
  const [loadingPhc, setLoadingPhc] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadCandidates = async (overrideUrgent?: boolean) => {
    setLoadingPhc(true);
    try {
      const qs = new URLSearchParams({
        stateCode,
        districtId,
        mandalId,
        service: category,
        urgent: String(overrideUrgent ?? urgencyLevel === 'EMERGENCY'),
        ...(coords ? { lat: String(coords.lat), lng: String(coords.lng) } : {}),
      });
      const res: any = await api.get(`/v1/rural/facilities/nearby?${qs.toString()}`);
      if (res.success && Array.isArray(res.candidates)) {
        setCandidates(res.candidates);
      }
    } finally {
      setLoadingPhc(false);
    }
  };

  const refreshOfflineQueue = async () => {
    const items = await listOfflineQueue();
    setOfflineQueue(items.filter((i) => i.kind === 'RURAL_REQUEST'));
  };

  useEffect(() => {
    loadCandidates();
    refreshOfflineQueue();
  }, [districtId, mandalId, category]);

  useEffect(() => {
    const onOnline = async () => {
      if (!isAuthenticated) return;
      const syncOut = await syncPendingOfflineQueue((pending) => api.post('/v1/rural/asha/sync', { items: pending }));
      if (syncOut.synced > 0) {
        showToast(`Synced ${syncOut.synced} queued offline rural request(s) cleanly!`, 'success');
        refreshOfflineQueue();
      }
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [isAuthenticated]);

  const handleCaptureGps = () => {
    if (!navigator.geolocation) {
      showToast('GPS unsupported; select District, Mandal & Village manually.', 'warning');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: Number(pos.coords.latitude.toFixed(5)), lng: Number(pos.coords.longitude.toFixed(5)) });
        showToast('GPS coordinates captured cleanly.', 'success');
        loadCandidates();
      },
      () => {
        showToast('Location permission declined — manual mandal/village routing remains active.', 'info');
      },
      { timeout: 6000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptomsSummary.trim() || !citizenName.trim()) return;
    setSubmitting(true);
    try {
      const offlineMode = typeof navigator !== 'undefined' && navigator.onLine === false;
      if (offlineMode || !isAuthenticated) {
        await enqueueOfflineRecord('RURAL_REQUEST', {
          citizenName,
          contactMethod,
          preferredLanguage: language,
          stateCode,
          districtId,
          mandalId,
          villageName,
          category,
          urgencyLevel,
          symptomsSummary,
          ...(coords ? { latitude: coords.lat, longitude: coords.lng } : {}),
        });
        showToast(
          offlineMode
            ? 'Device offline: request stored locally (PENDING_SYNC). PHC NOT notified yet — call 108/112 if urgent.'
            : 'Saved draft locally. Sign in to transmit alert directly to PHC.',
          'warning'
        );
        await refreshOfflineQueue();
        return;
      }

      const res: any = await api.post('/v1/rural/requests', {
        citizenName,
        contactMethod,
        preferredLanguage: language,
        stateCode,
        districtId,
        mandalId,
        villageName,
        category,
        urgencyLevel,
        symptomsSummary,
        ...(coords ? { latitude: coords.lat, longitude: coords.lng } : {}),
      });

      if (res.success) {
        setSubmittedResult(res);
        showToast(`PHC Alert Queued & Sent (${res.request?.requestNumber})`, 'success');
      } else {
        showToast(res.message || 'Unable to submit rural request.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="rounded-3xl bg-gradient-to-br from-[#071A2B] via-[#0E314D] to-[#0D9488] text-white p-6 sm:p-8 shadow-xl space-y-2">
        <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 text-[10px] font-extrabold uppercase tracking-wider">
          Rural Healthcare Intelligence &amp; Intelligent PHC Selection
        </span>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Rural PHC Assistance Request &amp; Geohash Routing</h1>
        <p className="text-xs text-slate-200 max-w-2xl">
          Connects Andhra Pradesh villages to verified PHCs, CHCs &amp; ASHA workers by capability, operating hours, jurisdiction, and data freshness. Supports Telugu/Hindi/English &amp; offline local queueing.
        </p>
      </div>

      {/* Non-Negotiable Emergency 108 / 112 Safety Callout */}
      <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-xs text-rose-900 dark:text-rose-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
          <div>
            <strong>Emergency Safety Rule:</strong> For severe chest pain, breathing distress, unconsciousness, bleeding, snakebite, or labour emergency, <b>never wait for PHC acknowledgement</b>. Call emergency helpline immediately.
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <a href="tel:108" className="px-3.5 py-2 rounded-xl bg-[#DC2626] text-white font-black inline-flex items-center gap-1.5">
            <PhoneCall className="w-3.5 h-3.5" /> Call 108
          </a>
          <a href="tel:112" className="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-black inline-flex items-center gap-1.5">
            <PhoneCall className="w-3.5 h-3.5" /> Call 112
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Intake Form */}
        <div className="bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Submit Rural Assistance Request</h2>
            <button
              type="button"
              onClick={handleCaptureGps}
              className="px-3 py-1.5 rounded-xl border border-teal-300 text-teal-700 dark:text-cyan-300 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Compass className="w-3.5 h-3.5" /> {coords ? `${coords.lat}, ${coords.lng}` : 'Use GPS Location'}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Citizen / Patient Name</label>
                <input required value={citizenName} onChange={(e) => setCitizenName(e.target.value)} className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700" placeholder="Enter name" />
              </div>
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Phone / Contact</label>
                <input required value={contactMethod} onChange={(e) => setContactMethod(e.target.value)} className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700" placeholder="+91 ..." />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">District (AP)</label>
                <select value={districtId} onChange={(e) => setDistrictId(e.target.value)} className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold">
                  <option value="dist-ap-guntur">Guntur (Pilot)</option>
                  <option value="dist-ap-ntr">NTR Vijayawada</option>
                  <option value="dist-ap-vsp">Visakhapatnam</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Mandal / Block</label>
                <select value={mandalId} onChange={(e) => setMandalId(e.target.value)} className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold">
                  <option value="mnd-ap-mangalagiri">Mangalagiri</option>
                  <option value="mnd-ap-tenali">Tenali</option>
                  <option value="mnd-ap-tadepalle">Tadepalle</option>
                  <option value="mnd-ap-pedakakani">Pedakakani</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Village / Habitation</label>
                <input value={villageName} onChange={(e) => setVillageName(e.target.value)} className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Required Service Capability</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold">
                  <option value="FEVER_TRIAGE">Fever &amp; Infection Assessment</option>
                  <option value="MATERNAL">Maternal / Pregnancy Check</option>
                  <option value="GENERAL_OPD">General PHC OPD Visit</option>
                  <option value="PEDIATRIC">Child Health / Pediatric Care</option>
                  <option value="IMMUNIZATION">Vaccination / Immunization</option>
                  <option value="SNAKEBITE_EMERGENCY">Snakebite / Urgent First Aid</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Urgency Indicator</label>
                <select value={urgencyLevel} onChange={(e) => setUrgencyLevel(e.target.value)} className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold">
                  <option value="ROUTINE">Routine Assistance</option>
                  <option value="MEDIUM">Same-Day PHC Review</option>
                  <option value="HIGH">Urgent Rural Outreach</option>
                  <option value="EMERGENCY">Emergency Red-Flag (Show 108/112)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                Health Concern / Request Notes (English / తెలుగు / हिन्दी)
              </label>
              <textarea
                required
                rows={3}
                value={symptomsSummary}
                onChange={(e) => setSymptomsSummary(e.target.value)}
                placeholder="Describe symptoms or assistance needed (e.g., High fever for 2 days, need PHC doctor review)..."
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#0D9488] hover:bg-teal-700 text-white font-extrabold inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Routing Request...' : 'Identify Suitable PHC & Submit Request'}</span>
            </button>
          </form>

          {submittedResult?.request && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs space-y-1.5">
              <div className="font-extrabold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Request {submittedResult.request.requestNumber} ({submittedResult.request.status})
              </div>
              <div className="text-slate-700 dark:text-slate-200">
                Routed Facility: <b>{submittedResult.request.assignedFacilityName}</b> (Suitability Score: {submittedResult.request.selectionScore})
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300">{submittedResult.phcAlert?.deliveryEvidence}</div>
            </div>
          )}

          {offlineQueue.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs space-y-1.5">
              <div className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <WifiOff className="w-4 h-4" /> Local Offline Queue ({offlineQueue.length})
              </div>
              {offlineQueue.slice(0, 3).map((q) => (
                <div key={q.clientId} className="flex items-center justify-between text-[11px]">
                  <span>{q.payload?.citizenName} ({q.payload?.category})</span>
                  <span className="font-mono font-bold">{q.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Intelligent PHC Selection Ranked Candidates */}
        <div className="bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#0D9488]" /> Suitable Verified PHCs &amp; CHCs
              </h2>
              <p className="text-[11px] text-slate-500">Ranked by capability match, 24x7 hours, staff readiness, jurisdiction &amp; proximity (never distance alone).</p>
            </div>
            <button type="button" onClick={() => loadCandidates()} className="p-2 rounded-xl border border-slate-200 dark:border-slate-700">
              <RefreshCw className={`w-4 h-4 ${loadingPhc ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
            {candidates.map((c, idx) => (
              <div key={c.facility.id} className={`p-4 rounded-2xl border text-xs space-y-2 ${idx === 0 ? 'border-teal-400 bg-teal-50/40 dark:bg-teal-950/20' : 'border-slate-200 dark:border-slate-700'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>#{idx + 1} {c.facility.name}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" /> {c.facility.mandalName} • {c.distanceKm} km est. • Geohash {c.facility.geohash}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-teal-600 text-white font-mono text-[10px] font-bold">
                    Score {c.suitabilityScore}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {c.selectionReasons?.map((r: string) => (
                    <span key={r} className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] text-slate-600 dark:text-slate-300">
                      <ShieldCheck className="w-3 h-3 inline mr-1 text-emerald-600" />{r}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
