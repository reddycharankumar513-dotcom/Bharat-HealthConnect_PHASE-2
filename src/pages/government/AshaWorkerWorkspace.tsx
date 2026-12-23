import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  HeartPulse,
  PhoneCall,
  RefreshCw,
  UploadCloud,
  WifiOff,
  AlertTriangle,
} from 'lucide-react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import {
  enqueueOfflineRecord,
  listOfflineQueue,
  OfflineQueuedRecord,
  syncPendingOfflineQueue,
} from '../../services/offlineSync';

export const AshaWorkerWorkspace: React.FC = () => {
  const { isAuthenticated, showToast } = useApp();
  const [workspace, setWorkspace] = useState<any>(null);
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueuedRecord[]>([]);
  const [citizenFirstName, setCitizenFirstName] = useState('');
  const [householdCode, setHouseholdCode] = useState('HH-CKN-130');
  const [visitCategory, setVisitCategory] = useState('MATERNAL_ANC');
  const [bpReading, setBpReading] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadWorkspace = async () => {
    const q = await listOfflineQueue();
    setOfflineQueue(q.filter((x) => x.kind === 'HOUSEHOLD_VISIT'));
    if (!isAuthenticated) return;
    const res: any = await api.get('/v1/rural/asha/workspace');
    if (res.success) setWorkspace(res);
  };

  useEffect(() => {
    loadWorkspace();
    const onOnline = async () => {
      if (!isAuthenticated) return;
      const syncRes = await syncPendingOfflineQueue((pending) => api.post('/v1/rural/asha/sync', { items: pending }));
      if (syncRes.synced > 0) {
        showToast(`Auto-synced ${syncRes.synced} offline ASHA visit(s)!`, 'success');
        loadWorkspace();
      }
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [isAuthenticated]);

  const handleSaveVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!citizenFirstName.trim()) return;
    setSaving(true);
    try {
      const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
      if (isOffline) {
        await enqueueOfflineRecord('HOUSEHOLD_VISIT', {
          citizenFirstName,
          householdCode,
          visitCategory,
          bpReading,
          notes,
          villageName: workspace?.worker?.assignedVillage || 'Chinakakani',
        });
        showToast('Saved locally in IndexedDB (PENDING_SYNC). Will sync on reconnection.', 'warning');
        setCitizenFirstName('');
        setNotes('');
        loadWorkspace();
        return;
      }

      const res: any = await api.post('/v1/rural/asha/visits', {
        citizenFirstName,
        householdCode,
        visitCategory,
        bpReading,
        notes,
        villageName: workspace?.worker?.assignedVillage || 'Chinakakani',
      });
      if (res.success) {
        showToast('Household follow-up recorded cleanly.', 'success');
        setCitizenFirstName('');
        setNotes('');
        loadWorkspace();
      } else {
        showToast(res.message || 'Unable to save visit.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleManualSync = async () => {
    const syncRes = await syncPendingOfflineQueue((pending) => api.post('/v1/rural/asha/sync', { items: pending }));
    if (syncRes.error) {
      showToast(syncRes.error, 'warning');
    } else {
      showToast(`Synchronized ${syncRes.synced} record(s). Pending: ${syncRes.pendingRemaining}`, 'success');
      loadWorkspace();
    }
  };

  const pendingOffline = offlineQueue.filter((x) => x.status !== 'SYNCED');

  return (
    <div className="space-y-5 pb-12 max-w-4xl mx-auto">
      {/* Mobile-First Low-Bandwidth ASHA Header */}
      <div className="rounded-3xl bg-gradient-to-br from-[#071A2B] to-[#0D9488] text-white p-5 sm:p-6 shadow-lg space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-extrabold uppercase tracking-wider">
            ASHA &amp; ANM Community Health Workspace
          </span>
          <a href="tel:108" className="px-3 py-1 rounded-full bg-[#DC2626] text-white text-xs font-black inline-flex items-center gap-1">
            <PhoneCall className="w-3.5 h-3.5" /> 108 / 112
          </a>
        </div>
        <h1 className="text-xl sm:text-2xl font-black">
          {workspace?.worker?.name || 'ASHA / ANM Field Console'}
        </h1>
        <p className="text-xs text-teal-100">
          Assigned Village: <b>{workspace?.worker?.assignedVillage || 'Chinakakani'}</b> • PHC Supervision: <b>{workspace?.worker?.phcId || 'fac-phc-chinakakani'}</b>
        </p>
      </div>

      {/* Offline & Clinical Boundary Notice */}
      <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          <strong>Clinical &amp; Privacy Guardrail:</strong> Record minimum necessary antenatal, immunization, or chronic follow-up notes only. Never independently diagnose or prescribe medicines; refer red-flag symptoms to the PHC Medical Officer or 108 immediately.
        </span>
      </div>

      {/* Offline Pending Sync Strip */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#071B33] border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          {pendingOffline.length > 0 ? <WifiOff className="w-4 h-4 text-amber-600" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          <span>
            Offline Sync Queue (IndexedDB): <b>{pendingOffline.length} pending</b> ({offlineQueue.length} total local entries)
          </span>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={handleManualSync} className="px-3.5 py-2 rounded-xl bg-[#2563EB] text-white font-bold inline-flex items-center gap-1.5">
            <UploadCloud className="w-3.5 h-3.5" /> Sync Now
          </button>
          <button type="button" onClick={loadWorkspace} className="p-2 rounded-xl border border-slate-200 dark:border-slate-700">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Log Household Visit / PHC Follow-up */}
      <div className="bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <HeartPulse className="w-4 h-4 text-[#0D9488]" /> Log Household Health Observation / Visit (Works Offline)
        </h2>
        <form onSubmit={handleSaveVisit} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input required value={citizenFirstName} onChange={(e) => setCitizenFirstName(e.target.value)} placeholder="Citizen First Name" className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold" />
            <input value={householdCode} onChange={(e) => setHouseholdCode(e.target.value)} placeholder="Household ID" className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono" />
            <select value={visitCategory} onChange={(e) => setVisitCategory(e.target.value)} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold">
              <option value="MATERNAL_ANC">Maternal ANC Follow-Up</option>
              <option value="CHILD_IMMUNIZATION">Child Vaccination Reminder</option>
              <option value="CHRONIC_FOLLOWUP">Hypertension / Diabetes Check</option>
              <option value="PHC_REFERRAL">PHC Assisted Referral</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input value={bpReading} onChange={(e) => setBpReading(e.target.value)} placeholder="Optional BP / Temp observation (e.g. 120/80)" className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
            <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Follow-up notes or PHC referral summary..." className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
          </div>
          <button type="submit" disabled={saving} className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#0D9488] hover:bg-teal-700 text-white font-extrabold text-sm">
            {saving ? 'Saving...' : 'Save Visit Record'}
          </button>
        </form>
      </div>

      {/* Synced Village Visits Log */}
      <div className="bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <ClipboardList className="w-4 h-4 text-[#2563EB]" /> Village Outreach &amp; Follow-Up Ledger
        </h2>
        <div className="space-y-2.5 text-xs">
          {(workspace?.visits || []).map((v: any) => (
            <div key={v.id} className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="font-bold text-slate-900 dark:text-white">
                  {v.citizenFirstName} <span className="text-slate-400 font-mono">({v.householdCode})</span>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                  {v.visitCategory} • {v.villageName} {v.bpReading ? `• Obs: ${v.bpReading}` : ''} — {v.notes}
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] self-start sm:self-center">
                {v.syncStatus || 'SYNCED'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
