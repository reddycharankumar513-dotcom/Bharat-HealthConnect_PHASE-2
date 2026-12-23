import React, { Suspense, lazy, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { BACKEND_TO_FRONTEND_ROLE } from '../../types';
import { isClientFirebaseConfigured, signInWithFirebaseEmail, signInWithFirebaseGoogle } from '../../services/firebase';
import { t } from '../../utils/i18n';

const HolographicHeart3DCanvas = lazy(() =>
  import('../../components/3d/HolographicHeart3DCanvas').then((m) => ({
    default: m.HolographicHeart3DCanvas,
  }))
);
import { 
  Heart, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  Building2, 
  Stethoscope, 
  Pill, 
  FlaskConical, 
  Truck, 
  User, 
  HelpCircle,
  AlertCircle,
  Siren,
  Droplets,
  HeartPulse,
  ClipboardList
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { setAuthSession, showToast, language } = useApp();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [retryableError, setRetryableError] = useState(false);

  const demoAccounts = [
    { role: 'admin', label: 'Central Admin', email: 'admin@bharathealth.in', icon: <ShieldCheck className="w-4 h-4 text-purple-600" />, desc: 'Platform governance & approvals' },
    { role: 'hospital', label: 'Hospital Admin', email: 'hospital@aiims-hyd.in', icon: <Building2 className="w-4 h-4 text-medblue-600" />, desc: 'AIIMS Hyderabad operations' },
    { role: 'receptionist', label: 'Receptionist', email: 'receptionist@aiims-hyd.in', icon: <ClipboardList className="w-4 h-4 text-sky-600" />, desc: 'OPD check-in & queue desk' },
    { role: 'doctor', label: 'Doctor', email: 'doctor@bharathealth.in', icon: <Stethoscope className="w-4 h-4 text-teal-600" />, desc: 'Dr. Swaminathan (Cardiology)' },
    { role: 'nurse', label: 'Nurse', email: 'nurse@aiims-hyd.in', icon: <HeartPulse className="w-4 h-4 text-pink-600" />, desc: 'ICU & ward nursing care' },
    { role: 'staff', label: 'Hospital Staff', email: 'staff@aiims-hyd.in', icon: <User className="w-4 h-4 text-indigo-600" />, desc: 'Admission desk & triage' },
    { role: 'patient', label: 'Patient', email: 'patient@bharathealth.in', icon: <Heart className="w-4 h-4 text-rose-600" />, desc: 'Charan Kumar (ABHA Account)' },
    { role: 'pharmacy', label: 'Pharmacist', email: 'pharmacy@bharathealth.in', icon: <Pill className="w-4 h-4 text-emerald-600" />, desc: 'Sanjeevani MedPlus QR Sales' },
    { role: 'pharmacy_admin', label: 'Pharmacy Admin', email: 'pharmacy.admin@bharathealth.in', icon: <Pill className="w-4 h-4 text-teal-700" />, desc: 'Catalog, pricing & PO control' },
    { role: 'laboratory', label: 'Lab Admin', email: 'laboratory@bharathealth.in', icon: <FlaskConical className="w-4 h-4 text-amber-600" />, desc: 'Vijaya Bio-Diagnostics' },
    { role: 'lab_staff', label: 'Lab Tech', email: 'tech@bharathealth.in', icon: <FlaskConical className="w-4 h-4 text-cyan-600" />, desc: 'Phlebotomy & Sample Testing' },
    { role: 'supplier', label: 'Medical Supplier', email: 'supplier@bharathealth.in', icon: <Truck className="w-4 h-4 text-blue-600" />, desc: 'Bharat MedLogistics Wholesale' },
    { role: 'ambulance', label: 'Ambulance Ops', email: 'ambulance@bharathealth.in', icon: <Siren className="w-4 h-4 text-rose-600" />, desc: '108 Rapid SOS Dispatch' },
    { role: 'blood_bank', label: 'Blood Bank Admin', email: 'bloodbank@bharathealth.in', icon: <Droplets className="w-4 h-4 text-red-600" />, desc: 'Component stock & donors' },
    { role: 'insurance', label: 'Insurance Admin', email: 'insurance@bharathealth.in', icon: <ShieldCheck className="w-4 h-4 text-emerald-700" />, desc: 'PM-JAY & TPA adjudication' },
    { role: 'gov_national', label: 'National Gov Admin', email: 'national.admin@gov.bharathealth.in', icon: <ShieldCheck className="w-4 h-4 text-blue-700" />, desc: 'India-wide command overview' },
    { role: 'gov_state', label: 'AP State Health Admin', email: 'ap.state.admin@gov.bharathealth.in', icon: <Building2 className="w-4 h-4 text-teal-700" />, desc: 'Andhra Pradesh Command Centre' },
    { role: 'gov_district', label: 'Guntur DMHO', email: 'dmho.guntur@gov.bharathealth.in', icon: <Stethoscope className="w-4 h-4 text-cyan-700" />, desc: 'Guntur Pilot District Ops' },
    { role: 'phc_officer', label: 'PHC Medical Officer', email: 'mo.chinakakani@gov.bharathealth.in', icon: <Stethoscope className="w-4 h-4 text-emerald-700" />, desc: 'PHC Chinakakani Alert Desk' },
    { role: 'asha', label: 'ASHA Field Worker', email: 'asha.chinakakani@gov.bharathealth.in', icon: <HeartPulse className="w-4 h-4 text-rose-600" />, desc: 'Village offline visits & care' },
    { role: 'gov_grievance', label: 'Govt Grievance Officer', email: 'grievance.ap@gov.bharathealth.in', icon: <ClipboardList className="w-4 h-4 text-amber-700" />, desc: 'Escalation & feedback NLP' },
  ];

  const attemptPasswordLogin = async () => {
    setErrorMessage('');
    setRetryableError(false);

    if (!identifier.trim() || !password) {
      setErrorMessage('Please enter your email or registered phone number and password.');
      return;
    }

    setLoading(true);

    try {
      const cleanIdentifier = identifier.trim();
      let response: any = null;

      // Prefer Firebase Authentication when Client SDK is configured and email login is used
      if (isClientFirebaseConfigured() && cleanIdentifier.includes('@')) {
        try {
          const fbIdToken = await signInWithFirebaseEmail(cleanIdentifier, password);
          if (fbIdToken) {
            response = await api.post('/auth/firebase-session', { idToken: fbIdToken });
          }
        } catch (fbErr: any) {
          const code = String(fbErr?.code || '');
          // Fall back to backend session login only for accounts not yet provisioned in Firebase Auth
          if (
            !code.includes('user-not-found') &&
            !code.includes('invalid-credential') &&
            !code.includes('wrong-password')
          ) {
            throw fbErr;
          }
        }
      }

      if (!response) {
        response = await api.post('/auth/login', {
          identifier: cleanIdentifier,
          password,
          rememberMe
        });
      }

      if (response.success && response.token) {
        localStorage.setItem('bhc_auth_token', response.token);
        setAuthSession(response.user, response.permissions || []);

        const mappedRole = BACKEND_TO_FRONTEND_ROLE[response.user.role] || 'patient';
        showToast(`Welcome back, ${response.user.fullName}!`, 'success');
        navigate(response.redirectUrl || `/${mappedRole}`);
      } else {
        setRetryableError(
          Boolean(
            response.retryable ||
              response.status === 503 ||
              response.code === 'DATABASE_QUOTA_EXCEEDED' ||
              response.code === 'FIRESTORE_QUOTA_EXCEEDED'
          )
        );
        setErrorMessage(response.message || 'Invalid login credentials.');
      }
    } catch (err: any) {
      setRetryableError(true);
      setErrorMessage(err.message || 'Unable to reach authentication server.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await attemptPasswordLogin();
  };

  const handleGoogleLogin = async () => {
    setErrorMessage('');
    setRetryableError(false);
    if (!isClientFirebaseConfigured()) {
      setErrorMessage('Google Sign-In requires VITE_FIREBASE_API_KEY & VITE_FIREBASE_PROJECT_ID to be configured.');
      return;
    }
    setLoading(true);
    try {
      const fbCred = await signInWithFirebaseGoogle();
      if (!fbCred?.idToken) throw new Error('Google sign-in did not return an ID token.');
      const response = await api.post('/auth/firebase-session', { idToken: fbCred.idToken });
      if (response.success && response.token) {
        localStorage.setItem('bhc_auth_token', response.token);
        setAuthSession(response.user, response.permissions || []);
        const mappedRole = BACKEND_TO_FRONTEND_ROLE[response.user.role] || 'patient';
        showToast(`Signed in via Google as ${response.user.fullName}`, 'success');
        navigate(response.redirectUrl || `/${mappedRole}`);
      } else {
        setRetryableError(
          Boolean(
            response.retryable ||
              response.status === 503 ||
              response.code === 'DATABASE_QUOTA_EXCEEDED' ||
              response.code === 'FIRESTORE_QUOTA_EXCEEDED'
          )
        );
        setErrorMessage(response.message || 'Google session verification failed.');
      }
    } catch (err: any) {
      setRetryableError(true);
      setErrorMessage(err?.message || 'Google authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDemo = (account: typeof demoAccounts[0]) => {
    setIdentifier(account.email);
    setPassword('Demo@1234');
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Side: Dark Futuristic Healthcare Visualization */}
      <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-[#03090C] via-[#080F20] to-[#101C26] text-white p-10 flex-col justify-between border-r border-slate-800">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#00D084] text-[#03090C] flex items-center justify-center shadow-lg">
              <Heart className="w-5 h-5" />
            </div>
            <div>
              <span className="font-display font-extrabold text-lg block leading-none">
                Bharat <span className="text-[#00D084]">HealthConnect</span>
              </span>
              <span className="text-[11px] font-mono text-slate-400">Team HEALTH SYNC</span>
            </div>
          </div>

          <h2 className="font-display text-3xl font-extrabold tracking-tight pt-4 leading-tight">
            Intelligent Connected Healthcare Portal.
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed max-w-md">
            Secured with Firebase Authentication, role-based access controls, and isolated organizational workflows across all 28 healthcare dashboards.
          </p>
        </div>

        <Suspense fallback={<div className="h-56 rounded-2xl bg-[#03090C]/70 border border-slate-800 flex items-center justify-center text-xs text-slate-400">Loading 3D Core...</div>}>
          <HolographicHeart3DCanvas compact />
        </Suspense>

        <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between pt-4 border-t border-slate-800">
          <span>Firebase Auth + Cloud Firestore</span>
          <span className="text-[#00D084]">RBAC Protected</span>
        </div>
      </div>

      {/* Right Side: Clean White Login Form */}
      <div className="lg:col-span-7 flex flex-col justify-center py-10 px-4 sm:px-8 lg:px-12">
        <div className="sm:mx-auto sm:w-full sm:max-w-xl space-y-6">
          <div className="lg:hidden text-center">
            <div className="inline-flex w-12 h-12 rounded-2xl bg-[#00D084] items-center justify-center text-[#03090C] shadow-md mb-2">
              <Heart className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-[#080F20] tracking-tight">
              Bharat <span className="text-[#0D9488]">HealthConnect</span>
            </h2>
          </div>

          <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl border border-slate-200 shadow-xl space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-lg font-bold text-slate-900">{t('loginHeading', language)}</h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Enter your verified credentials to access your clinical dashboard
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className={`p-3.5 border rounded-xl flex items-start justify-between gap-2.5 text-xs ${
                retryableError
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
              {retryableError && identifier.trim() && password && (
                <button
                  type="button"
                  onClick={attemptPasswordLogin}
                  disabled={loading}
                  className="shrink-0 px-2.5 py-1 rounded-lg bg-amber-700 text-white font-bold hover:bg-amber-800 disabled:opacity-50"
                >
                  Retry
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t('emailOrPhone', language)}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  required
                  placeholder="name@bharathealth.in or +91 98765 00000"
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  {t('passwordLabel', language)}
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800 py-1 inline-block"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1.5 p-2 text-slate-600 hover:text-slate-900 rounded-lg"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={e => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 w-4 h-4"
                />
                <span className="text-xs text-slate-600">Remember this device</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm rounded-xl shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Bharat HealthConnect</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <span className="w-4 h-4 rounded-full bg-[#2563EB] text-white text-[10px] font-black flex items-center justify-center">G</span>
              <span>Continue with Google (Firebase Auth)</span>
            </button>
          </form>

          {/* Quick Demo Logins Section */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                One-Click Sandbox Roles (15 Synthetic Accounts)
              </span>
              <span className="text-[11px] font-mono bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full">
                Password: Demo@1234 • Synthetic Data Only
              </span>
            </div>
            <p className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 mb-3 leading-relaxed">
              Sandbox isolation verified: Demo admin and clinical accounts operate exclusively on seeded fictional records inside the isolated hackathon Firestore database—never touching real hospitals, external PHI, live payment gateways, or raw API secrets.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {demoAccounts.map(account => (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => handleSelectDemo(account)}
                  className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between hover:border-teal-400 hover:shadow-xs ${
                    identifier === account.email ? 'bg-teal-50/70 border-teal-500 ring-1 ring-teal-500' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    {account.icon}
                    <span className="text-xs font-bold text-slate-800 truncate">{account.label}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 truncate">{account.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-100">
            <span>
              Don't have an account?{' '}
              <Link to="/register" className="font-bold text-teal-600 hover:text-teal-700">
                Register as Patient or Provider
              </Link>
            </span>
            <Link to="/emergency" className="text-rose-600 font-semibold hover:underline">
              24x7 Emergency Desk
            </Link>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};
