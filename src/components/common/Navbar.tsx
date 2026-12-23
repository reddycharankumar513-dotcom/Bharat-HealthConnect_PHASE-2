import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ROLE_LABELS, UserRole } from '../../types';
import {
  Heart,
  Bell,
  Bot,
  PhoneCall,
  Menu,
  X,
  ChevronDown,
  CheckCheck,
  Building2,
  Stethoscope,
  Pill,
  FlaskConical,
  ShieldCheck,
  Users,
  ClipboardList,
  HeartPulse,
  Siren,
  Droplets,
  Sparkles,
  ChevronRight,
  Search,
  Sun,
  Moon,
  Accessibility,
} from 'lucide-react';
import { LanguageSelector } from './LanguageSelector';
import { triggerOpenSosModal } from '../emergency/GlobalSosWidget';
import { triggerOnboardingTour } from './OnboardingWizard';
import { t } from '../../utils/i18n';

const PORTAL_META: Record<UserRole, { label: string; icon: React.ReactNode; path: string; badge: string }> = {
  patient: { label: 'Patient', icon: <Users className="w-3.5 h-3.5" />, path: '/patient', badge: 'bg-teal-600 text-white' },
  doctor: { label: 'Doctor', icon: <Stethoscope className="w-3.5 h-3.5" />, path: '/doctor', badge: 'bg-sky-600 text-white' },
  hospital: { label: 'Hospital Admin', icon: <Building2 className="w-3.5 h-3.5" />, path: '/hospital', badge: 'bg-indigo-600 text-white' },
  receptionist: { label: 'Receptionist', icon: <ClipboardList className="w-3.5 h-3.5" />, path: '/receptionist', badge: 'bg-sky-700 text-white' },
  nurse: { label: 'Nurse', icon: <HeartPulse className="w-3.5 h-3.5" />, path: '/nurse', badge: 'bg-pink-600 text-white' },
  staff: { label: 'Staff Desk', icon: <Users className="w-3.5 h-3.5" />, path: '/staff/dashboard', badge: 'bg-indigo-700 text-white' },
  pharmacy: { label: 'Pharmacist', icon: <Pill className="w-3.5 h-3.5" />, path: '/pharmacy', badge: 'bg-emerald-600 text-white' },
  pharmacy_admin: { label: 'Pharmacy Admin', icon: <Pill className="w-3.5 h-3.5" />, path: '/pharmacy/admin', badge: 'bg-emerald-700 text-white' },
  laboratory: { label: 'Diagnostic Lab', icon: <FlaskConical className="w-3.5 h-3.5" />, path: '/laboratory', badge: 'bg-amber-600 text-white' },
  lab_staff: { label: 'Lab Tech', icon: <FlaskConical className="w-3.5 h-3.5" />, path: '/laboratory/samples', badge: 'bg-cyan-600 text-white' },
  supplier: { label: 'Supplier Hub', icon: <Pill className="w-3.5 h-3.5" />, path: '/supplier', badge: 'bg-blue-600 text-white' },
  ambulance: { label: 'Ambulance', icon: <Siren className="w-3.5 h-3.5" />, path: '/ambulance', badge: 'bg-rose-600 text-white' },
  blood_bank: { label: 'Blood Bank', icon: <Droplets className="w-3.5 h-3.5" />, path: '/blood-bank', badge: 'bg-red-600 text-white' },
  insurance: { label: 'Insurance', icon: <ShieldCheck className="w-3.5 h-3.5" />, path: '/insurance', badge: 'bg-emerald-700 text-white' },
  admin: { label: 'Central Admin', icon: <ShieldCheck className="w-3.5 h-3.5" />, path: '/admin', badge: 'bg-purple-600 text-white' },
  gov_national: { label: 'National Gov', icon: <ShieldCheck className="w-3.5 h-3.5" />, path: '/gov/national', badge: 'bg-blue-700 text-white' },
  gov_state: { label: 'AP State Gov', icon: <Building2 className="w-3.5 h-3.5" />, path: '/gov/state', badge: 'bg-teal-700 text-white' },
  gov_district: { label: 'District MHO', icon: <Stethoscope className="w-3.5 h-3.5" />, path: '/gov/district', badge: 'bg-cyan-700 text-white' },
  gov_mandal: { label: 'Mandal Officer', icon: <Building2 className="w-3.5 h-3.5" />, path: '/gov/district', badge: 'bg-teal-600 text-white' },
  phc_officer: { label: 'PHC Officer', icon: <Stethoscope className="w-3.5 h-3.5" />, path: '/gov/phc', badge: 'bg-emerald-700 text-white' },
  chc_officer: { label: 'CHC Officer', icon: <Stethoscope className="w-3.5 h-3.5" />, path: '/gov/phc', badge: 'bg-sky-700 text-white' },
  public_health: { label: 'Public Health', icon: <HeartPulse className="w-3.5 h-3.5" />, path: '/gov/state', badge: 'bg-indigo-700 text-white' },
  asha: { label: 'ASHA Worker', icon: <HeartPulse className="w-3.5 h-3.5" />, path: '/asha', badge: 'bg-rose-600 text-white' },
  anm: { label: 'ANM Worker', icon: <HeartPulse className="w-3.5 h-3.5" />, path: '/asha', badge: 'bg-pink-600 text-white' },
  gov_pharmacy: { label: 'Govt Pharmacy', icon: <Pill className="w-3.5 h-3.5" />, path: '/pharmacy/admin', badge: 'bg-emerald-700 text-white' },
  gov_grievance: { label: 'Grievances', icon: <ClipboardList className="w-3.5 h-3.5" />, path: '/gov/grievances', badge: 'bg-amber-700 text-white' },
  gov_auditor: { label: 'Govt Auditor', icon: <ShieldCheck className="w-3.5 h-3.5" />, path: '/admin/audit', badge: 'bg-slate-700 text-white' },
  gov_emergency: { label: 'EMS Officer', icon: <Siren className="w-3.5 h-3.5" />, path: '/emergency/control-room', badge: 'bg-red-700 text-white' },
};

export const Navbar: React.FC = () => {
  const {
    currentRole,
    setRole,
    authUser,
    isAuthenticated,
    logout,
    notifications,
    markAsRead,
    markAllAsRead,
    setIsAiModalOpen,
    darkMode,
    toggleDarkMode,
    reducedMotion,
    toggleReducedMotion,
    setIsSearchOpen,
    language,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifDropdownOpen(false);
      }
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
        setRoleDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { label: t('hospitals', language), path: '/hospitals', icon: <Building2 className="w-3.5 h-3.5" /> },
    { label: t('doctors', language), path: '/doctors', icon: <Stethoscope className="w-3.5 h-3.5" /> },
    { label: t('diagnostics', language), path: '/laboratory/catalog', icon: <FlaskConical className="w-3.5 h-3.5" /> },
    { label: t('pharmacy', language), path: '/pharmacy/inventory', icon: <Pill className="w-3.5 h-3.5" /> },
  ];

  const activeMeta = PORTAL_META[currentRole] || PORTAL_META.patient;

  const handlePortalSwitch = (role: UserRole) => {
    setRole(role);
    setRoleDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate(PORTAL_META[role].path);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#020617]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-xs">
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-1.5 sm:gap-4 h-16 min-w-0">
          {/* Left: Clean Brand Logo & Non-Overlapping Nav Links */}
          <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1 overflow-hidden">
            <Link to="/" className="flex items-center gap-2 group shrink-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-teal-600 to-sky-700 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
                <Heart className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-white/20 stroke-[2.3]" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-extrabold text-sm sm:text-lg tracking-tight text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-[#22D3EE] transition-colors whitespace-nowrap truncate">
                  Bharat <span className="text-teal-700 dark:text-[#22D3EE]">HealthConnect</span>
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium tracking-tight -mt-1 hidden 2xl:block whitespace-nowrap">
                  One Nation. One Healthcare Ecosystem.
                </span>
              </div>
            </Link>

            <nav className="hidden xl:flex items-center gap-1 min-w-0 overflow-hidden">
              {navLinks.map((link) => {
                const isActive = location.pathname.startsWith(link.path);
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-[#22D3EE]'
                        : 'text-slate-600 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {link.icon}
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Crisp Single-Line Action Controls */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Command Palette Pill (Ctrl+K / Cmd+K) */}
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Open Command Palette (Ctrl+K)"
              title="Command Palette & Dashboard Search (Ctrl+K)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-slate-600 dark:text-slate-100 hover:text-slate-900 dark:hover:text-white bg-slate-100/90 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 rounded-xl transition-colors shrink-0 text-xs font-medium"
            >
              <Search className="w-3.5 h-3.5 text-[#0D9488] dark:text-[#22D3EE]" />
              <span className="hidden 2xl:inline text-[11px]">Search...</span>
              <kbd className="hidden md:inline-block px-1.5 py-0.5 rounded bg-white dark:bg-[#020617] text-[10px] font-bold text-slate-500 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                ⌘K
              </kbd>
            </button>

            {/* Dark Mode & Reduced Motion Quick Toggles */}
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle Dark Mode"
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="hidden sm:inline-flex p-2 text-slate-600 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors shrink-0"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={toggleReducedMotion}
              aria-label="Toggle Reduced Motion"
              title={reducedMotion ? 'Reduced Motion ON (3D static fallback)' : 'Toggle Reduced Motion'}
              className={`hidden 2xl:inline-flex p-2 rounded-xl transition-colors shrink-0 ${
                reducedMotion
                  ? 'bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-[#22D3EE]'
                  : 'text-slate-600 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Accessibility className="w-4 h-4" />
            </button>

            {/* Prominent Red Emergency SOS Trigger */}
            <button
              type="button"
              onClick={triggerOpenSosModal}
              aria-label="Activate Emergency SOS Dispatch"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-black bg-rose-600 text-white border border-rose-700 hover:bg-rose-700 transition-colors shadow-xs whitespace-nowrap shrink-0"
            >
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span>SOS</span>
              <span className="hidden 2xl:inline font-bold text-rose-100">112/108</span>
            </button>

            {/* AI Assistant Button */}
            <button
              type="button"
              onClick={() => setIsAiModalOpen(true)}
              aria-label="Open AI Assistant"
              className="inline-flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-[#CCFBF1] border border-teal-200 dark:border-teal-800 hover:bg-teal-100/70 dark:hover:bg-teal-900/80 transition-colors whitespace-nowrap shrink-0"
            >
              <Bot className="w-4 h-4 text-teal-600 dark:text-[#22D3EE]" />
              <span className="hidden 2xl:inline">{t('aiAssistant', language)}</span>
              <span className="hidden sm:inline 2xl:hidden">AI</span>
            </button>

            {/* Replay Onboarding Guide */}
            <button
              type="button"
              onClick={triggerOnboardingTour}
              title={t('guideTour', language)}
              aria-label="Replay Platform Onboarding Guide"
              className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-[#22D3EE]" />
              <span className="hidden 2xl:inline">{t('guideTour', language)}</span>
            </button>

            {/* Language Selector */}
            <div className="hidden md:block shrink-0">
              <LanguageSelector />
            </div>

            {/* Notifications Dropdown */}
            <div className="relative shrink-0" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="relative p-2 text-slate-600 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-[#020617]">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#071B33] rounded-2xl shadow-elevated border border-slate-100 dark:border-slate-700 z-50 overflow-hidden text-slate-800 dark:text-slate-100">
                  <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Notifications</span>
                      {unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold bg-teal-100 text-teal-800 rounded-full">
                          {unreadCount} New
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllAsRead}
                        className="text-[11px] text-teal-600 hover:text-teal-700 font-medium flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">No notifications yet</div>
                    ) : (
                      notifications.slice(0, 5).map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => {
                            markAsRead(notif.id);
                            if (notif.actionUrl) {
                              navigate(notif.actionUrl);
                              setNotifDropdownOpen(false);
                            }
                          }}
                          className={`p-3 text-xs transition-colors cursor-pointer hover:bg-slate-50 flex items-start gap-2.5 ${
                            !notif.read ? 'bg-teal-50/40' : ''
                          }`}
                        >
                          <span
                            className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 ${
                              !notif.read ? 'bg-teal-600' : 'bg-transparent'
                            }`}
                          />
                          <div className="flex-1">
                            <p className="font-semibold text-slate-900 leading-snug">{notif.title}</p>
                            <p className="text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">{notif.message}</p>
                            <span className="text-[10px] text-slate-400 mt-1 block">{notif.timestamp}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
                    <Link
                      to="/notifications"
                      onClick={() => setNotifDropdownOpen(false)}
                      className="text-xs font-semibold text-teal-700 hover:text-teal-800"
                    >
                      View All in Notification Center →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Auth Action */}
            {isAuthenticated ? (
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/login');
                }}
                className="hidden sm:inline-flex items-center px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-300 transition-colors whitespace-nowrap shrink-0"
                title={`Signed in as ${authUser?.fullName}`}
              >
                Sign Out
              </button>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </Link>
            )}

            {/* Unified Portal & Role Switcher Dropdown (Replaces separate top bar cleanly) */}
            <div className="relative shrink-0" ref={roleRef}>
              <button
                type="button"
                onClick={() => setRoleDropdownOpen((prev) => !prev)}
                aria-expanded={roleDropdownOpen}
                aria-haspopup="true"
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold shadow-xs transition-colors whitespace-nowrap ${activeMeta.badge}`}
              >
                {activeMeta.icon}
                <span>{activeMeta.label}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-85" />
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-[430px] bg-white dark:bg-[#071B33] rounded-2xl shadow-elevated border border-slate-200 dark:border-slate-700 z-50 overflow-hidden text-slate-800 dark:text-slate-100">
                  <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-teal-300" />
                      <span className="font-bold uppercase tracking-wider text-[10px]">
                        {isAuthenticated ? 'Authenticated Portal' : 'Interactive Demo Switcher'}
                      </span>
                    </div>
                    <span className="text-slate-300 font-semibold">{ROLE_LABELS[currentRole] || currentRole}</span>
                  </div>

                  <div className="p-3 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {(Object.keys(PORTAL_META) as UserRole[]).map((role) => {
                      const isSelected = currentRole === role;
                      const meta = PORTAL_META[role];
                      return (
                        <button
                          key={role}
                          type="button"
                          onClick={() => handlePortalSwitch(role)}
                          className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[11px] font-semibold transition-all text-left ${
                            isSelected
                              ? `${meta.badge} shadow-xs`
                              : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {meta.icon}
                          <span className="truncate">{meta.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                    <Link
                      to="/roles"
                      onClick={() => setRoleDropdownOpen(false)}
                      className="font-bold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
                    >
                      <span>Open Role Hub</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                    {!isAuthenticated ? (
                      <Link
                        to="/login"
                        onClick={() => setRoleDropdownOpen(false)}
                        className="font-bold text-slate-700 hover:text-slate-900"
                      >
                        Sign In →
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          setRoleDropdownOpen(false);
                          await logout();
                          navigate('/login');
                        }}
                        className="font-bold text-rose-700 hover:underline"
                      >
                        Sign Out
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 text-slate-600 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / Compact Drawer Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white dark:bg-[#071B33] border-b border-slate-200 dark:border-slate-800 px-4 pt-2 pb-5 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/80 hover:bg-teal-50 dark:hover:bg-teal-950/60 hover:text-teal-700 dark:hover:text-[#22D3EE]"
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <LanguageSelector />
            {!isAuthenticated ? (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Sign In
              </Link>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  setMobileMenuOpen(false);
                  await logout();
                  navigate('/login');
                }}
                className="px-3.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold"
              >
                Sign Out
              </button>
            )}
          </div>

          <div className="pt-1 flex flex-col gap-2">
            <Link
              to="/emergency"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-rose-600 text-white text-xs font-bold"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Emergency Hub (112 / 108)</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
