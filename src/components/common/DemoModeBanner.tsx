import React from 'react';
import { useApp } from '../../context/AppContext';
import { ROLE_LABELS, UserRole } from '../../types';
import {
  Sparkles,
  Users,
  Stethoscope,
  Building2,
  Pill,
  FlaskConical,
  ShieldCheck,
  ClipboardList,
  HeartPulse,
  Siren,
  Droplets,
  ChevronRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const DemoModeBanner: React.FC = () => {
  const { currentRole, setRole, isAuthenticated } = useApp();
  const navigate = useNavigate();

  const roleMeta: Record<UserRole, { label: string; icon: React.ReactNode; path: string; color: string }> = {
    patient: { label: 'Patient', icon: <Users className="w-3.5 h-3.5" />, path: '/patient', color: 'bg-teal-500 text-white' },
    doctor: { label: 'Doctor', icon: <Stethoscope className="w-3.5 h-3.5" />, path: '/doctor', color: 'bg-sky-500 text-white' },
    hospital: { label: 'Hospital Admin', icon: <Building2 className="w-3.5 h-3.5" />, path: '/hospital', color: 'bg-indigo-500 text-white' },
    receptionist: { label: 'Receptionist', icon: <ClipboardList className="w-3.5 h-3.5" />, path: '/receptionist', color: 'bg-sky-600 text-white' },
    nurse: { label: 'Nurse', icon: <HeartPulse className="w-3.5 h-3.5" />, path: '/nurse', color: 'bg-pink-500 text-white' },
    staff: { label: 'Staff Desk', icon: <Users className="w-3.5 h-3.5" />, path: '/staff/dashboard', color: 'bg-indigo-500 text-white' },
    pharmacy: { label: 'Pharmacist', icon: <Pill className="w-3.5 h-3.5" />, path: '/pharmacy', color: 'bg-emerald-500 text-white' },
    pharmacy_admin: { label: 'Pharmacy Admin', icon: <Pill className="w-3.5 h-3.5" />, path: '/pharmacy/admin', color: 'bg-emerald-700 text-white' },
    laboratory: { label: 'Diagnostic Lab', icon: <FlaskConical className="w-3.5 h-3.5" />, path: '/laboratory', color: 'bg-amber-500 text-white' },
    lab_staff: { label: 'Lab Tech', icon: <FlaskConical className="w-3.5 h-3.5" />, path: '/laboratory/samples', color: 'bg-cyan-500 text-white' },
    supplier: { label: 'Supplier Hub', icon: <Pill className="w-3.5 h-3.5" />, path: '/supplier', color: 'bg-blue-500 text-white' },
    ambulance: { label: 'Ambulance', icon: <Siren className="w-3.5 h-3.5" />, path: '/ambulance', color: 'bg-rose-600 text-white' },
    blood_bank: { label: 'Blood Bank', icon: <Droplets className="w-3.5 h-3.5" />, path: '/blood-bank', color: 'bg-red-600 text-white' },
    insurance: { label: 'Insurance', icon: <ShieldCheck className="w-3.5 h-3.5" />, path: '/insurance', color: 'bg-emerald-600 text-white' },
    admin: { label: 'Central Admin', icon: <ShieldCheck className="w-3.5 h-3.5" />, path: '/admin', color: 'bg-purple-500 text-white' },
    gov_national: { label: 'National Gov', icon: <ShieldCheck className="w-3.5 h-3.5" />, path: '/gov/national', color: 'bg-blue-700 text-white' },
    gov_state: { label: 'AP State Gov', icon: <Building2 className="w-3.5 h-3.5" />, path: '/gov/state', color: 'bg-teal-700 text-white' },
    gov_district: { label: 'District MHO', icon: <Stethoscope className="w-3.5 h-3.5" />, path: '/gov/district', color: 'bg-cyan-700 text-white' },
    gov_mandal: { label: 'Mandal Officer', icon: <Building2 className="w-3.5 h-3.5" />, path: '/gov/district', color: 'bg-teal-600 text-white' },
    phc_officer: { label: 'PHC Officer', icon: <Stethoscope className="w-3.5 h-3.5" />, path: '/gov/phc', color: 'bg-emerald-700 text-white' },
    chc_officer: { label: 'CHC Officer', icon: <Stethoscope className="w-3.5 h-3.5" />, path: '/gov/phc', color: 'bg-sky-700 text-white' },
    public_health: { label: 'Public Health', icon: <HeartPulse className="w-3.5 h-3.5" />, path: '/gov/state', color: 'bg-indigo-700 text-white' },
    asha: { label: 'ASHA Worker', icon: <HeartPulse className="w-3.5 h-3.5" />, path: '/asha', color: 'bg-rose-600 text-white' },
    anm: { label: 'ANM Worker', icon: <HeartPulse className="w-3.5 h-3.5" />, path: '/asha', color: 'bg-pink-600 text-white' },
    gov_pharmacy: { label: 'Govt Pharmacy', icon: <Pill className="w-3.5 h-3.5" />, path: '/pharmacy/admin', color: 'bg-emerald-700 text-white' },
    gov_grievance: { label: 'Grievances', icon: <ClipboardList className="w-3.5 h-3.5" />, path: '/gov/grievances', color: 'bg-amber-700 text-white' },
    gov_auditor: { label: 'Govt Auditor', icon: <ShieldCheck className="w-3.5 h-3.5" />, path: '/admin/audit', color: 'bg-slate-700 text-white' },
    gov_emergency: { label: 'EMS Officer', icon: <Siren className="w-3.5 h-3.5" />, path: '/emergency/control-room', color: 'bg-red-700 text-white' },
  };

  const handleRoleSwitch = (role: UserRole) => {
    setRole(role);
    navigate(roleMeta[role].path);
  };

  return (
    <div className="bg-slate-900 text-white text-xs px-4 py-2 border-b border-slate-800">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 font-bold text-[10px] tracking-wide uppercase border border-teal-500/30">
            <Sparkles className="w-3 h-3 text-teal-300" />
            {isAuthenticated ? 'Authenticated Portal' : 'Interactive Demo Mode'}
          </span>
          <span className="text-slate-400 hidden sm:inline">
            Role: <strong className="text-white">{ROLE_LABELS[currentRole] || currentRole}</strong>
          </span>
        </div>

        {/* Role Quick Switcher Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 md:pb-0">
          <span className="text-slate-400 text-[11px] font-medium mr-1 hidden lg:inline shrink-0">Switch Portal:</span>
          {(Object.keys(roleMeta) as UserRole[]).map(r => {
            const isSelected = currentRole === r;
            return (
              <button
                key={r}
                onClick={() => handleRoleSwitch(r)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all shrink-0 ${
                  isSelected
                    ? `${roleMeta[r].color} shadow-sm font-semibold ring-1 ring-white/30`
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {roleMeta[r].icon}
                <span>{roleMeta[r].label}</span>
              </button>
            );
          })}
          <button
            onClick={() => navigate('/roles')}
            className="text-[11px] text-teal-400 hover:text-teal-300 font-semibold px-1.5 py-1 flex items-center ml-1"
            title="Open Role Hub"
          >
            All Roles <ChevronRight className="w-3 h-3 ml-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
