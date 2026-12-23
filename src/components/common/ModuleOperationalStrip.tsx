import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Download,
  MessageSquarePlus,
  RefreshCw,
  Star,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';

function resolveModuleFromPath(pathname: string): { moduleId: string; moduleTitle: string } {
  if (pathname.startsWith('/gov/national')) return { moduleId: 'GOV_NATIONAL', moduleTitle: 'National Healthcare Command Centre' };
  if (pathname.startsWith('/gov/state')) return { moduleId: 'GOV_STATE', moduleTitle: 'State Healthcare Command Centre' };
  if (pathname.startsWith('/gov/district') || pathname.startsWith('/gov/phc')) return { moduleId: 'RURAL_PHC', moduleTitle: 'District, Mandal & PHC Coordination' };
  if (pathname.startsWith('/gov/grievances')) return { moduleId: 'GRIEVANCE', moduleTitle: 'Government Grievance & Feedback Hub' };
  if (pathname.startsWith('/gov/monitoring')) return { moduleId: 'SUPER_ADMIN', moduleTitle: 'Ecosystem Health & Integrations' };
  if (pathname.startsWith('/asha')) return { moduleId: 'PHC', moduleTitle: 'ASHA & ANM Community Health Workspace' };
  if (pathname.startsWith('/doctor')) return { moduleId: 'DOCTOR', moduleTitle: 'Doctor Consultation Wing' };
  if (pathname.startsWith('/hospital/beds') || pathname.startsWith('/staff/beds') || pathname.startsWith('/hospital/icu')) return { moduleId: 'IPD_ICU', moduleTitle: 'IPD, Bed & ICU Management' };
  if (pathname.startsWith('/hospital/ot')) return { moduleId: 'OPERATION_THEATRE', moduleTitle: 'Operation Theatre Management' };
  if (pathname.startsWith('/hospital')) return { moduleId: 'HOSPITAL', moduleTitle: 'Hospital Administration' };
  if (pathname.startsWith('/receptionist')) return { moduleId: 'RECEPTION', moduleTitle: 'Reception & OPD Desk' };
  if (pathname.startsWith('/nurse')) return { moduleId: 'NURSING', moduleTitle: 'Nursing Station' };
  if (pathname.startsWith('/hr')) return { moduleId: 'HR_STAFF', moduleTitle: 'Human Resources & Shifts' };
  if (pathname.startsWith('/pharmacy/admin')) return { moduleId: 'PHARMACY_ADMIN', moduleTitle: 'Pharmacy Administration' };
  if (pathname.startsWith('/pharmacy')) return { moduleId: 'PHARMACY', moduleTitle: 'Pharmacist POS & Dispensing' };
  if (pathname.startsWith('/supplier')) return { moduleId: 'SUPPLIER', moduleTitle: 'Medical Supplier Hub' };
  if (pathname.startsWith('/laboratory/technician')) return { moduleId: 'LAB_TECHNICIAN', moduleTitle: 'Laboratory Technician Desk' };
  if (pathname.startsWith('/laboratory')) return { moduleId: 'LABORATORY', moduleTitle: 'Diagnostic Laboratory' };
  if (pathname.startsWith('/emergency')) return { moduleId: 'EMERGENCY_CONTROL', moduleTitle: 'Emergency Control Room' };
  if (pathname.startsWith('/ambulance')) return { moduleId: 'AMBULANCE', moduleTitle: 'Ambulance Operator' };
  if (pathname.startsWith('/blood-bank')) return { moduleId: 'BLOOD_BANK', moduleTitle: 'Blood Bank Operations' };
  if (pathname.startsWith('/insurance')) return { moduleId: 'INSURANCE', moduleTitle: 'Insurance & PM-JAY Desk' };
  if (pathname.startsWith('/telemedicine') || pathname.startsWith('/patient/telemedicine')) return { moduleId: 'TELEMEDICINE', moduleTitle: 'Telemedicine Consultations' };
  if (pathname.startsWith('/home-care') || pathname.startsWith('/patient/home-care')) return { moduleId: 'HOME_CARE', moduleTitle: 'Home Healthcare' };
  if (pathname.startsWith('/rentals') || pathname.startsWith('/patient/rentals')) return { moduleId: 'EQUIPMENT_RENTAL', moduleTitle: 'Medical Equipment Rentals' };
  if (pathname.startsWith('/vaccinations') || pathname.startsWith('/patient/vaccinations')) return { moduleId: 'VACCINATION', moduleTitle: 'Vaccination Programme' };
  if (pathname.startsWith('/finance') || pathname.startsWith('/admin/finance') || pathname.startsWith('/staff/finance')) return { moduleId: 'FINANCE', moduleTitle: 'Financial & Offline Billing' };
  if (pathname.startsWith('/assistant')) return { moduleId: 'AI_ASSISTANT', moduleTitle: 'Healthcare Multi-Agent AI' };
  if (pathname.startsWith('/vision')) return { moduleId: 'MEDVISION_AI', moduleTitle: 'MedVision AI Workstation' };
  if (pathname.startsWith('/analytics')) return { moduleId: 'PREDICTIVE_ANALYTICS', moduleTitle: 'Predictive Healthcare Analytics' };
  if (pathname.startsWith('/maintenance')) return { moduleId: 'MAINTENANCE', moduleTitle: 'Maintenance & Housekeeping' };
  if (pathname.startsWith('/support') || pathname.startsWith('/admin/disputes')) return { moduleId: 'SUPPORT_GRIEVANCE', moduleTitle: 'Support & Grievance SLA Desk' };
  if (pathname.startsWith('/admin')) return { moduleId: 'SUPER_ADMIN', moduleTitle: 'Super Admin Governance' };
  return { moduleId: 'PATIENT', moduleTitle: 'Patient Health Command' };
}

export const ModuleOperationalStrip: React.FC = () => {
  const { pathname } = useLocation();
  const { isAuthenticated, authUser, language, showToast } = useApp();
  const mod = useMemo(() => resolveModuleFromPath(pathname), [pathname]);

  const [modHealth, setModHealth] = useState<any>(null);
  const [sseConnected, setSseConnected] = useState(false);
  const [fbOpen, setFbOpen] = useState(false);
  const [template, setTemplate] = useState<any>(null);
  const [rating, setRating] = useState(5);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [comment, setComment] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastNlpResult, setLastNlpResult] = useState<any>(null);

  const loadHealth = async () => {
    if (!isAuthenticated) return;
    try {
      const res: any = await api.get(`/v1/feedback/modules/${mod.moduleId}`);
      if (res.success) {
        setModHealth({
          sampleSize: res.summary?.sampleSize ?? 0,
          avgRating: res.summary?.avgRating,
          rankingSuppressed: res.summary?.rankingSuppressedDueToLowSample,
          freshness: typeof navigator !== 'undefined' && navigator.onLine === false ? 'OFFLINE' : 'LIVE',
          updatedAt: new Date().toISOString(),
        });
      }
    } catch {
      setModHealth((prev: any) => ({ ...prev, freshness: 'DELAYED' }));
    }
  };

  useEffect(() => {
    loadHealth();
    setLastNlpResult(null);
  }, [mod.moduleId, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const baseUrl = (import.meta.env.VITE_API_URL as string) || '/api';
    let es: EventSource | null = null;
    try {
      es = new EventSource(`${baseUrl}/v1/monitoring/stream?channel=module:${mod.moduleId}`);
      es.addEventListener('CONNECTED', () => setSseConnected(true));
      es.addEventListener('SERVICE_FEEDBACK_RECORDED', () => loadHealth());
      es.addEventListener('HEALTHCARE_ALERT_CREATED', () => loadHealth());
      es.onerror = () => setSseConnected(false);
    } catch {
      setSseConnected(false);
    }
    return () => es?.close();
  }, [mod.moduleId, isAuthenticated]);

  const openFeedbackDrawer = async () => {
    setFbOpen(true);
    try {
      const res: any = await api.get(`/v1/feedback/templates/${mod.moduleId}`);
      if (res.success) setTemplate(res.template);
    } catch {
      // keep default UI inputs
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      const res: any = await api.post('/v1/feedback', {
        moduleId: mod.moduleId,
        interactionRef: `${mod.moduleId}-${pathname}`,
        rating,
        answers,
        comment: comment.trim(),
        language,
        isAnonymous,
        stateCode: authUser?.scopeState || 'AP',
        districtId: authUser?.scopeDistrict || 'dist-ap-guntur',
      });
      if (res.success) {
        setLastNlpResult(res.analysis);
        showToast(`Feedback recorded (${res.feedback?.feedbackNumber})`, 'success');
        setComment('');
        loadHealth();
      } else {
        showToast(res.message || 'Unable to submit feedback', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const exportModuleFeedbackCsv = () => {
    const csv = `Module,Freshness,SampleSize,AvgRating,CapturedAt\n"${mod.moduleId}","${modHealth?.freshness || 'LIVE'}",${modHealth?.sampleSize ?? 0},"${modHealth?.avgRating ?? 'Insufficient Sample (<3)'}","${new Date().toISOString()}"`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bhc-module-${mod.moduleId.toLowerCase()}-telemetry.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isAuthenticated) return null;

  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const freshnessLabel = isOffline ? 'OFFLINE' : modHealth?.freshness || (sseConnected ? 'LIVE' : 'RECENTLY_UPDATED');

  return (
    <>
      <div className="mb-4 px-3.5 py-2.5 rounded-2xl bg-white/95 dark:bg-[#071B33]/95 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-mono text-[10px] font-extrabold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <span className={`w-1.5 h-1.5 rounded-full ${isOffline ? 'bg-rose-500' : 'bg-emerald-500 animate-pulse'}`} />
            {freshnessLabel}
          </span>
          <span className="font-bold text-slate-800 dark:text-slate-100 truncate">{mod.moduleTitle}</span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
            &bull; Updated {modHealth?.updatedAt ? new Date(modHealth.updatedAt).toLocaleTimeString('en-IN') : 'Now'}
          </span>
          {modHealth?.sampleSize > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-slate-700 dark:text-slate-300">
              {modHealth.rankingSuppressed ? `Sample n=${modHealth.sampleSize} (<3)` : `Rating ${modHealth.avgRating}★ (n=${modHealth.sampleSize})`}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={loadHealth}
            title="Refresh Module Telemetry"
            className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 text-[11px] font-semibold"
          >
            <RefreshCw className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={exportModuleFeedbackCsv}
            title="Export Module Status CSV"
            className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 text-[11px] font-semibold"
          >
            <Download className="w-3 h-3" />
            <span className="hidden md:inline">Export</span>
          </button>
          <Link
            to="/gov/monitoring"
            className="px-2.5 py-1 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-cyan-300 inline-flex items-center gap-1 text-[11px] font-bold"
          >
            <Activity className="w-3 h-3" />
            <span className="hidden sm:inline">Live Alerts</span>
          </Link>
          <button
            type="button"
            onClick={openFeedbackDrawer}
            className="px-2.5 py-1 rounded-lg bg-[#0D9488] hover:bg-teal-700 text-white inline-flex items-center gap-1 text-[11px] font-bold shadow-xs"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>Module Feedback</span>
          </button>
        </div>
      </div>

      {fbOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Submit Feedback for ${mod.moduleTitle}`}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div className="bg-white dark:bg-[#071B33] border border-slate-200 dark:border-slate-700 rounded-3xl max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-600 dark:text-[#22D3EE]">
                  Real-Time Module Feedback • {mod.moduleId}
                </span>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">{mod.moduleTitle}</h2>
              </div>
              <button
                type="button"
                aria-label="Close Feedback Modal"
                onClick={() => setFbOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitFeedback} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1.5">Overall Star Rating (1–5)</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className={`p-2 rounded-xl border ${rating >= n ? 'bg-amber-50 border-amber-400 text-amber-500' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  ))}
                  <span className="ml-2 font-bold text-slate-700 dark:text-slate-200">{rating} / 5</span>
                </div>
              </div>

              {Array.isArray(template?.questions) && (
                <div className="space-y-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  {template.questions.map((q: any) => (
                    <div key={q.key} className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 dark:text-slate-200 font-medium">
                        {language === 'hi' ? q.labelHi : language === 'te' ? q.labelTe : q.label}
                      </span>
                      <select
                        value={answers[q.key] ?? 5}
                        onChange={(e) => setAnswers({ ...answers, [q.key]: Number(e.target.value) })}
                        className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                      >
                        <option value={5}>5 - Excellent</option>
                        <option value={4}>4 - Good</option>
                        <option value={3}>3 - Fair</option>
                        <option value={2}>2 - Poor</option>
                        <option value={1}>1 - Critical</option>
                      </select>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-200 block mb-1">
                  Detailed Feedback (English / हिन्दी / తెలుగు / Code-mixed)
                </label>
                <textarea
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Describe service timeliness, availability, communication, or issues (positive feedback is never required to access healthcare)..."
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                />
                <span>Submit anonymously (identity omitted from stored feedback)</span>
              </label>

              {lastNlpResult && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-[11px] space-y-1">
                  <div className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> AI Feedback Intelligence Classification (Human Review Ready)
                  </div>
                  <div className="text-slate-700 dark:text-slate-200">
                    Sentiment: <b>{lastNlpResult.sentiment}</b> &bull; Language: <b>{lastNlpResult.detectedLanguage}</b> &bull; Category: <b>{lastNlpResult.category}</b>
                  </div>
                  <div className="text-slate-600 dark:text-slate-300">Suggested Routing: {lastNlpResult.recommendedDepartment}</div>
                </div>
              )}

              <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[10px] text-amber-900 dark:text-amber-200 flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>Identifiable feedback is never published publicly; AI classification supports officers and does not auto-penalize clinicians.</span>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button type="button" onClick={() => setFbOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-200">
                  Close
                </button>
                <button type="submit" disabled={submitting} className="px-5 py-2 rounded-xl bg-[#0D9488] hover:bg-teal-700 text-white font-bold disabled:opacity-50">
                  {submitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
