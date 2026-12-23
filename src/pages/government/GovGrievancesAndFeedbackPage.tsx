import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpCircle,
  CheckCircle2,
  MessageSquareText,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/common/StatCard';

export const GovGrievancesAndFeedbackPage: React.FC = () => {
  const { authUser, isAuthenticated, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'grievances' | 'feedback'>('grievances');
  const [grievanceData, setGrievanceData] = useState<any>(null);
  const [feedbackData, setFeedbackData] = useState<any>(null);
  const [category, setCategory] = useState('MEDICINE_STOCKOUT');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [gRes, fRes]: any[] = await Promise.all([
        api.get('/v1/grievances'),
        api.get('/v1/feedback/analytics'),
      ]);
      if (gRes.success) setGrievanceData(gRes);
      if (fRes.success) setFeedbackData(fRes);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [isAuthenticated]);

  const handleSubmitGrievance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;
    const res: any = await api.post('/v1/grievances', { category, subject, description, stateCode: 'AP' });
    if (res.success) {
      showToast(`Grievance registered (${res.grievance?.grievanceNumber})`, 'success');
      setSubject('');
      setDescription('');
      loadAll();
    }
  };

  const handleGrievanceAction = async (id: string, action: 'assign' | 'escalate' | 'resolve' | 'reopen') => {
    const res: any = await api.post(`/v1/grievances/${id}/${action}`, {
      resolutionNotes: 'Corrective administrative action verified & citizen notified.',
      reason: 'Tier escalation requested via Government Governance Portal',
    });
    if (res.success) {
      showToast(`Grievance updated (${res.grievance?.status} • Tier: ${res.grievance?.currentTier})`, 'success');
      loadAll();
    } else {
      showToast(res.message || 'Not authorized for grievance action', 'error');
    }
  };

  const handleHumanReviewFeedback = async (analysisId: string, sentiment: string) => {
    const res: any = await api.patch(`/v1/feedback/analysis/${analysisId}/review`, { sentiment });
    if (res.success) {
      showToast('Human officer review override saved.', 'success');
      loadAll();
    }
  };

  const gSum = grievanceData?.summary || {};
  const fSum = feedbackData?.summary || {};
  const isOfficer = [
    'CENTRAL_ADMIN', 'NATIONAL_HEALTH_ADMIN', 'STATE_HEALTH_ADMIN',
    'DISTRICT_MHO', 'DISTRICT_HEALTH_ADMIN', 'MANDAL_HEALTH_OFFICER',
    'GOVT_GRIEVANCE_OFFICER', 'HOSPITAL_ADMIN',
  ].includes(authUser?.role || '');

  return (
    <div className="space-y-6 pb-12">
      <div className="rounded-3xl bg-gradient-to-br from-[#071A2B] to-[#2563EB] text-white p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-extrabold uppercase tracking-wider">
            Accountability &amp; Multilingual Citizen Intelligence
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Government Grievances &amp; AI Feedback Analytics</h1>
          <p className="text-xs text-blue-100">
            5-tier grievance escalation (Department → Facility → District → State → National) &amp; English/Hindi/Telugu/Code-mixed NLP feedback analysis.
          </p>
        </div>
        <button type="button" onClick={loadAll} className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold inline-flex items-center gap-1.5 self-start">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Grievances" value={gSum.total ?? 0} subtitle={`${gSum.resolutionRatePct ?? 0}% resolution rate`} icon={<ShieldCheck className="w-5 h-5 text-[#2563EB]" />} iconBgColor="bg-blue-50" />
        <StatCard title="Pending / Escalated" value={gSum.pending ?? 0} subtitle={`${gSum.escalated ?? 0} escalated`} icon={<ArrowUpCircle className="w-5 h-5 text-[#DC2626]" />} iconBgColor="bg-rose-50" />
        <StatCard title="Feedback Sample" value={fSum.sampleSize ?? 0} subtitle={fSum.avgRating ? `Avg ${fSum.avgRating}★` : 'Insufficient (<3)'} icon={<MessageSquareText className="w-5 h-5 text-[#0D9488]" />} iconBgColor="bg-teal-50" />
        <StatCard title="Positive / Negative" value={`${fSum.positiveCount ?? 0} / ${fSum.negativeCount ?? 0}`} subtitle="Human review safeguarded" icon={<CheckCircle2 className="w-5 h-5 text-[#10B981]" />} iconBgColor="bg-emerald-50" />
      </div>

      <div className="flex gap-2 bg-white dark:bg-[#071B33] p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 w-fit">
        <button onClick={() => setActiveTab('grievances')} className={`px-4 py-2 rounded-xl text-xs font-bold ${activeTab === 'grievances' ? 'bg-[#0D9488] text-white' : 'text-slate-600 dark:text-slate-300'}`}>
          Government Grievances ({grievanceData?.grievances?.length ?? 0})
        </button>
        <button onClick={() => setActiveTab('feedback')} className={`px-4 py-2 rounded-xl text-xs font-bold ${activeTab === 'feedback' ? 'bg-[#0D9488] text-white' : 'text-slate-600 dark:text-slate-300'}`}>
          AI Feedback Intelligence ({feedbackData?.feedbacks?.length ?? 0})
        </button>
      </div>

      {activeTab === 'grievances' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">Lodge Formal Government Grievance</h2>
            <form onSubmit={handleSubmitGrievance} className="space-y-2.5 text-xs">
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold">
                <option value="MEDICINE_STOCKOUT">Essential Medicine Unavailable</option>
                <option value="PHC_DELAY">PHC Response Delay</option>
                <option value="DIAGNOSTIC_DELAY">Diagnostic Lab Delay</option>
                <option value="STAFF_CONDUCT">Staff Behaviour / Absence</option>
                <option value="AMBULANCE_DISPATCH">Ambulance / Referral Issue</option>
              </select>
              <input required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Short grievance subject" className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
              <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Facility, date, and complaint details..." className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white font-bold">Submit Grievance</button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">Escalation Hierarchy Queue</h2>
            <div className="space-y-3 text-xs">
              {(grievanceData?.grievances || []).map((g: any) => (
                <div key={g.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-extrabold text-slate-900 dark:text-white">{g.grievanceNumber}</span>
                    <div className="flex gap-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold">Tier: {g.currentTier}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${g.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{g.status}</span>
                    </div>
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white">{g.subject}</div>
                  <p className="text-slate-600 dark:text-slate-300 text-[11px]">{g.description}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {isOfficer && !['RESOLVED', 'CLOSED'].includes(g.status) && (
                      <>
                        <button onClick={() => handleGrievanceAction(g.id, 'assign')} className="px-2.5 py-1 rounded-lg bg-slate-800 text-white font-bold">Assign Officer</button>
                        <button onClick={() => handleGrievanceAction(g.id, 'escalate')} className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold">Escalate Tier</button>
                        <button onClick={() => handleGrievanceAction(g.id, 'resolve')} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold">Resolve &amp; Notify</button>
                      </>
                    )}
                    {g.status === 'RESOLVED' && (
                      <button onClick={() => handleGrievanceAction(g.id, 'reopen')} className="px-2.5 py-1 rounded-lg border border-rose-300 text-rose-700 font-bold">Reopen / Appeal</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#071B33] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{feedbackData?.aiGovernanceNotice || 'AI sentiment analysis requires human officer review before any administrative follow-up.'}</span>
          </div>

          <div className="space-y-3 text-xs">
            {(feedbackData?.feedbacks || []).map((fb: any) => (
              <div key={fb.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{fb.feedbackNumber}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-bold">{fb.moduleId}</span>
                    <span className="font-extrabold text-amber-500">{fb.rating}★</span>
                  </div>
                  {fb.analysis && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${fb.analysis.sentiment === 'NEGATIVE' || fb.analysis.sentiment === 'URGENT' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>
                      AI: {fb.analysis.sentiment} • Lang: {fb.analysis.detectedLanguage} • {fb.analysis.humanReviewed ? 'HUMAN VERIFIED' : 'PENDING OFFICER REVIEW'}
                    </span>
                  )}
                </div>
                <p className="text-slate-700 dark:text-slate-200 italic">&ldquo;{fb.comment}&rdquo;</p>
                {fb.analysis && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500">
                    <span>Dept Routing: <b>{fb.analysis.recommendedDepartment}</b></span>
                    {isOfficer && !fb.analysis.humanReviewed && (
                      <div className="flex gap-1.5">
                        <button onClick={() => handleHumanReviewFeedback(fb.analysis.id, fb.analysis.sentiment)} className="px-2.5 py-1 rounded-lg bg-[#0D9488] text-white font-bold">
                          Confirm AI Classification
                        </button>
                        <button onClick={() => handleHumanReviewFeedback(fb.analysis.id, 'NEUTRAL')} className="px-2.5 py-1 rounded-lg border border-slate-300 font-bold">
                          Override Neutral
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
