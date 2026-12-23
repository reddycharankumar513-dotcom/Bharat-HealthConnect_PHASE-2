import React from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ROLE_LABELS } from '../../types';
import { t } from '../../utils/i18n';
import { 
  LayoutDashboard, 
  Calendar, 
  FileText, 
  CreditCard, 
  User, 
  Building2, 
  Stethoscope, 
  Clock, 
  Pill, 
  ShoppingCart, 
  FlaskConical, 
  ClipboardCheck, 
  ShieldCheck, 
  FileCheck2, 
  AlertCircle, 
  Bell,
  HeartPulse,
  Truck,
  Users,
  History,
  Package,
  BedDouble,
  Sparkles,
  Siren,
  Droplets,
  ClipboardList,
  KeyRound,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  Sparkles as EvaluatorIcon
} from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  count?: number;
}

interface SidebarProps {
  className?: string;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ className = '', collapsed = false, onToggleCollapse }) => {
  const { currentRole, notifications, appointments, purchaseOrders, diagnosticBookings, verificationRequests, darkMode, toggleDarkMode, language } = useApp();

  const unreadNotifs = notifications.filter(n => !n.read).length;
  const scheduledApts = appointments.filter(a => a.status === 'Scheduled').length;
  const pendingPOs = purchaseOrders.filter(p => p.status === 'Pending Approval').length;
  const activeSamples = diagnosticBookings.filter(b => ['Sample Collected', 'In Transit', 'Processing'].includes(b.status)).length;
  const pendingVerifs = verificationRequests.filter(v => v.status === 'Pending').length;

  const roleNavItems: Record<string, NavItem[]> = {
    patient: [
      { label: t('patientDashboard', language), path: '/patient', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: t('aiCopilot', language), path: '/assistant', icon: <Sparkles className="w-4 h-4" /> },
      { label: t('myAppointments', language), path: '/patient/appointments', icon: <Calendar className="w-4 h-4" />, count: scheduledApts },
      { label: t('liveQueueTokens', language), path: '/patient/queues', icon: <Clock className="w-4 h-4" /> },
      { label: 'Inpatient Stay & Beds', path: '/patient/admissions', icon: <BedDouble className="w-4 h-4" /> },
      { label: t('diagnostics', language), path: '/patient/reports', icon: <FlaskConical className="w-4 h-4" /> },
      { label: 'Medicine Marketplace', path: '/patient/marketplace', icon: <Pill className="w-4 h-4" /> },
      { label: 'My Medicine Orders', path: '/patient/orders', icon: <Package className="w-4 h-4" /> },
      { label: t('hospitals', language), path: '/hospitals', icon: <Building2 className="w-4 h-4" /> },
      { label: t('findDoctors', language), path: '/doctors', icon: <Stethoscope className="w-4 h-4" /> },
      { label: t('medicalRecords', language), path: '/patient/records', icon: <FileText className="w-4 h-4" /> },
      { label: t('aiReportAnalyzer', language), path: '/patient/report-analyzer', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'Medical Imaging Queue', path: '/patient/imaging', icon: <ClipboardCheck className="w-4 h-4" /> },
      { label: 'Telemedicine Consults', path: '/patient/telemedicine', icon: <Stethoscope className="w-4 h-4" /> },
      { label: 'Home Healthcare', path: '/patient/home-care', icon: <HeartPulse className="w-4 h-4" /> },
      { label: 'Equipment Rentals', path: '/patient/rentals', icon: <Package className="w-4 h-4" /> },
      { label: 'Vaccination Centers', path: '/patient/vaccinations', icon: <ShieldCheck className="w-4 h-4" /> },
      { label: 'Family Health & Care', path: '/patient/family', icon: <Users className="w-4 h-4" /> },
      { label: 'Rural PHC Request', path: '/gov/rural', icon: <Siren className="w-4 h-4" /> },
      { label: 'Grievances & Feedback', path: '/gov/grievances', icon: <AlertCircle className="w-4 h-4" /> },
      { label: 'Payments & PM-JAY', path: '/patient/payments', icon: <CreditCard className="w-4 h-4" /> },
      { label: 'Patient Profile & ABHA', path: '/patient/profile', icon: <User className="w-4 h-4" /> },
    ],
    doctor: [
      { label: t('doctorDashboard', language), path: '/doctor', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: t('aiCopilot', language), path: '/assistant', icon: <Sparkles className="w-4 h-4" /> },
      { label: t('myAppointments', language), path: '/doctor/appointments', icon: <Calendar className="w-4 h-4" />, count: scheduledApts },
      { label: 'Inpatients & Ward Rounds', path: '/doctor/inpatients', icon: <BedDouble className="w-4 h-4" /> },
      { label: t('telemedicine', language), path: '/doctor/telemedicine', icon: <Stethoscope className="w-4 h-4" /> },
      { label: 'Slot Availability', path: '/doctor/availability', icon: <Clock className="w-4 h-4" /> },
    ],
    hospital: [
      { label: t('hospitalDashboard', language), path: '/hospital', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Emergency Control Room', path: '/emergency/control-room', icon: <Siren className="w-4 h-4" /> },
      { label: t('aiCopilot', language), path: '/assistant', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'AI Operations Insights', path: '/hospital/ai-insights', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'Smart Queues & Display', path: '/hospital/queues', icon: <Clock className="w-4 h-4" /> },
      { label: 'Operation Theatres (OT)', path: '/hospital/ot', icon: <HeartPulse className="w-4 h-4" /> },
      { label: 'Bed Command Center', path: '/hospital/beds', icon: <BedDouble className="w-4 h-4" /> },
      { label: 'Financial Management', path: '/hospital/finance', icon: <CreditCard className="w-4 h-4" /> },
      { label: 'Wards & Rooms Layout', path: '/hospital/wards', icon: <Building2 className="w-4 h-4" /> },
      { label: 'Inpatient Desk & Triage', path: '/hospital/admissions', icon: <Users className="w-4 h-4" /> },
      { label: 'Housekeeping Desk', path: '/hospital/cleaning', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'ICU Telemetry Hub', path: '/hospital/icu', icon: <HeartPulse className="w-4 h-4" /> },
      { label: 'Doctors & Staff Roster', path: '/hospital/staff', icon: <Stethoscope className="w-4 h-4" /> },
      { label: 'HR, Shifts & Payroll Prep', path: '/hr', icon: <Users className="w-4 h-4" /> },
      { label: 'Maintenance & Bio-Waste', path: '/maintenance', icon: <ClipboardCheck className="w-4 h-4" /> },
      { label: 'Predictive Analytics', path: '/analytics', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'Medical Computer Vision', path: '/vision', icon: <FlaskConical className="w-4 h-4" /> },
      { label: 'Patient Complaints', path: '/hospital/complaints', icon: <AlertCircle className="w-4 h-4" /> },
      { label: 'Support & SLA Desk', path: '/support', icon: <ShieldCheck className="w-4 h-4" /> },
    ],
    staff: [
      { label: t('staffDashboard', language), path: '/staff/dashboard', icon: <Users className="w-4 h-4" /> },
      { label: 'Smart Queue Counter', path: '/staff/queues', icon: <Clock className="w-4 h-4" /> },
      { label: 'Bed Grid & Availability', path: '/staff/beds', icon: <BedDouble className="w-4 h-4" /> },
      { label: 'Billing & Cashier Desk', path: '/staff/finance', icon: <CreditCard className="w-4 h-4" /> },
      { label: 'Inpatient Admissions', path: '/staff/admissions', icon: <Users className="w-4 h-4" /> },
      { label: 'Housekeeping Desk', path: '/staff/cleaning', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'Hospital Departments', path: '/hospital/departments', icon: <Building2 className="w-4 h-4" /> },
      { label: 'Patient Complaints', path: '/hospital/complaints', icon: <AlertCircle className="w-4 h-4" /> },
    ],
    pharmacy: [
      { label: t('pharmacyDashboard', language), path: '/pharmacy', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: t('aiCopilot', language), path: '/assistant', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'Inventory & QR Sales', path: '/pharmacy/inventory', icon: <Pill className="w-4 h-4" /> },
      { label: 'Stock Movement Ledger', path: '/pharmacy/transactions', icon: <History className="w-4 h-4" /> },
      { label: 'Purchase Orders', path: '/pharmacy/orders', icon: <ShoppingCart className="w-4 h-4" />, count: pendingPOs },
    ],
    laboratory: [
      { label: t('labDashboard', language), path: '/laboratory', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Lab Technician Bench', path: '/laboratory/technician', icon: <ClipboardCheck className="w-4 h-4" /> },
      { label: t('aiCopilot', language), path: '/assistant', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'Diagnostic Test Catalog', path: '/laboratory/catalog', icon: <FlaskConical className="w-4 h-4" /> },
      { label: 'Sample Tracking & Upload', path: '/laboratory/samples', icon: <ClipboardCheck className="w-4 h-4" />, count: activeSamples },
    ],
    lab_staff: [
      { label: 'Lab Technician Bench', path: '/laboratory/technician', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Sample Tracking & Upload', path: '/laboratory/samples', icon: <ClipboardCheck className="w-4 h-4" />, count: activeSamples },
      { label: 'Diagnostic Test Catalog', path: '/laboratory/catalog', icon: <FlaskConical className="w-4 h-4" /> },
    ],
    supplier: [
      { label: t('supplierDashboard', language), path: '/supplier', icon: <Truck className="w-4 h-4" /> },
      { label: 'Wholesale Orders', path: '/supplier', icon: <Package className="w-4 h-4" /> },
    ],
    receptionist: [
      { label: t('receptionistDashboard', language), path: '/receptionist', icon: <ClipboardList className="w-4 h-4" /> },
      { label: 'Emergency Control Room', path: '/emergency/control-room', icon: <Siren className="w-4 h-4" /> },
      { label: 'Smart Queue Board', path: '/hospital/queues', icon: <Clock className="w-4 h-4" /> },
      { label: 'Admissions & Intake', path: '/staff/admissions', icon: <Users className="w-4 h-4" /> },
      { label: 'Live Bed Grid', path: '/staff/beds', icon: <BedDouble className="w-4 h-4" /> },
      { label: 'Counter Cashier Desk', path: '/staff/finance', icon: <CreditCard className="w-4 h-4" /> },
    ],
    nurse: [
      { label: t('nurseDashboard', language), path: '/nurse', icon: <HeartPulse className="w-4 h-4" /> },
      { label: 'Operation Theatres', path: '/hospital/ot', icon: <Stethoscope className="w-4 h-4" /> },
      { label: 'ICU Telemetry Hub', path: '/hospital/icu', icon: <HeartPulse className="w-4 h-4" /> },
      { label: 'Inpatient Admissions', path: '/hospital/admissions', icon: <Users className="w-4 h-4" /> },
      { label: 'Bed Readiness Grid', path: '/hospital/beds', icon: <BedDouble className="w-4 h-4" /> },
    ],
    pharmacy_admin: [
      { label: 'Pharmacy Admin Console', path: '/pharmacy/admin', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Inventory & QR Sales', path: '/pharmacy/inventory', icon: <Pill className="w-4 h-4" /> },
      { label: 'Stock Movement Ledger', path: '/pharmacy/transactions', icon: <History className="w-4 h-4" /> },
      { label: 'Purchase Orders', path: '/pharmacy/orders', icon: <ShoppingCart className="w-4 h-4" />, count: pendingPOs },
    ],
    ambulance: [
      { label: t('ambulanceDashboard', language), path: '/ambulance', icon: <Siren className="w-4 h-4" /> },
      { label: 'Emergency Control Room', path: '/emergency/control-room', icon: <AlertCircle className="w-4 h-4" /> },
      { label: 'Emergency Network', path: '/emergency', icon: <HeartPulse className="w-4 h-4" /> },
    ],
    blood_bank: [
      { label: t('bloodBankDashboard', language), path: '/blood-bank', icon: <Droplets className="w-4 h-4" /> },
    ],
    insurance: [
      { label: t('insuranceDashboard', language), path: '/insurance', icon: <ShieldCheck className="w-4 h-4" /> },
    ],
    admin: [
      { label: t('adminDashboard', language), path: '/admin', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Emergency Control Room', path: '/emergency/control-room', icon: <Siren className="w-4 h-4" /> },
      { label: 'AI Governance & Eval', path: '/assistant', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'Financial Management', path: '/admin/finance', icon: <CreditCard className="w-4 h-4" /> },
      { label: 'Hospital Beds Network', path: '/hospital/beds', icon: <BedDouble className="w-4 h-4" /> },
      { label: 'Provider Verifications', path: '/admin/verifications', icon: <FileCheck2 className="w-4 h-4" />, count: pendingVerifs },
      { label: 'Audit & Security Logs', path: '/admin/audit', icon: <ShieldCheck className="w-4 h-4" /> },
      { label: 'API & Integrations', path: '/admin/integrations', icon: <KeyRound className="w-4 h-4" /> },
      { label: 'AI Intelligence (9 Modules)', path: '/admin/ai-insights', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'Predictive Analytics', path: '/analytics', icon: <HeartPulse className="w-4 h-4" /> },
      { label: 'Medical Computer Vision', path: '/vision', icon: <FlaskConical className="w-4 h-4" /> },
      { label: 'HR & Staff Operations', path: '/hr', icon: <Users className="w-4 h-4" /> },
      { label: 'Maintenance & Bio-Waste', path: '/maintenance', icon: <ClipboardCheck className="w-4 h-4" /> },
      { label: 'Support & Grievances', path: '/support', icon: <AlertCircle className="w-4 h-4" /> },
      { label: 'All 28 Dashboards Matrix', path: '/roles', icon: <Building2 className="w-4 h-4" /> },
      { label: 'National Gov Command', path: '/gov/national', icon: <ShieldCheck className="w-4 h-4" /> },
      { label: 'State (AP) Command', path: '/gov/state', icon: <Building2 className="w-4 h-4" /> },
      { label: 'District & PHC Desk', path: '/gov/district', icon: <Siren className="w-4 h-4" /> },
      { label: 'Gov Grievances & NLP', path: '/gov/grievances', icon: <AlertCircle className="w-4 h-4" /> },
      { label: 'Ecosystem Monitoring', path: '/gov/monitoring', icon: <HeartPulse className="w-4 h-4" /> },
      { label: 'Dispute Redressal', path: '/admin/disputes', icon: <AlertCircle className="w-4 h-4" /> },
    ],
    gov_national: [
      { label: 'National Command (India)', path: '/gov/national', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'State Command (AP Pilot)', path: '/gov/state', icon: <Building2 className="w-4 h-4" /> },
      { label: 'District & PHC Queue', path: '/gov/district', icon: <Siren className="w-4 h-4" /> },
      { label: 'Grievances & Feedback NLP', path: '/gov/grievances', icon: <AlertCircle className="w-4 h-4" /> },
      { label: '28-Module Observability', path: '/gov/monitoring', icon: <HeartPulse className="w-4 h-4" /> },
      { label: 'Government AI Copilot', path: '/assistant', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'Audit & Privacy Trails', path: '/admin/audit', icon: <ShieldCheck className="w-4 h-4" /> },
    ],
    gov_state: [
      { label: 'State Command (AP Pilot)', path: '/gov/state', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'National Health Radar', path: '/gov/national', icon: <Building2 className="w-4 h-4" /> },
      { label: 'District & PHC Queue', path: '/gov/district', icon: <Siren className="w-4 h-4" /> },
      { label: 'Rural PHC Intake', path: '/gov/rural', icon: <HeartPulse className="w-4 h-4" /> },
      { label: 'Grievances & Feedback NLP', path: '/gov/grievances', icon: <AlertCircle className="w-4 h-4" /> },
      { label: '28-Module Observability', path: '/gov/monitoring', icon: <Sparkles className="w-4 h-4" /> },
    ],
    gov_district: [
      { label: 'District / Mandal Command', path: '/gov/district', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'AP State Command', path: '/gov/state', icon: <Building2 className="w-4 h-4" /> },
      { label: 'Rural PHC Requests', path: '/gov/rural', icon: <Siren className="w-4 h-4" /> },
      { label: 'ASHA & ANM Roster', path: '/asha', icon: <Users className="w-4 h-4" /> },
      { label: 'Grievances & Feedback', path: '/gov/grievances', icon: <AlertCircle className="w-4 h-4" /> },
      { label: 'Module Health Status', path: '/gov/monitoring', icon: <HeartPulse className="w-4 h-4" /> },
    ],
    gov_mandal: [
      { label: 'Mandal & PHC Queue', path: '/gov/district', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Rural PHC Requests', path: '/gov/rural', icon: <Siren className="w-4 h-4" /> },
      { label: 'ASHA Field Operations', path: '/asha', icon: <Users className="w-4 h-4" /> },
      { label: 'Grievances & Feedback', path: '/gov/grievances', icon: <AlertCircle className="w-4 h-4" /> },
    ],
    phc_officer: [
      { label: 'PHC Alert & Referral Desk', path: '/gov/phc', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Rural Assistance Form', path: '/gov/rural', icon: <Siren className="w-4 h-4" /> },
      { label: 'ASHA / ANM Field Logs', path: '/asha', icon: <Users className="w-4 h-4" /> },
      { label: 'Emergency Control', path: '/emergency/control-room', icon: <AlertCircle className="w-4 h-4" /> },
    ],
    chc_officer: [
      { label: 'CHC Referral & Escalation', path: '/gov/phc', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Emergency Control', path: '/emergency/control-room', icon: <Siren className="w-4 h-4" /> },
      { label: 'Grievances & Feedback', path: '/gov/grievances', icon: <AlertCircle className="w-4 h-4" /> },
    ],
    public_health: [
      { label: 'Epidemiology & AP State', path: '/gov/state', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'National Signal Radar', path: '/gov/national', icon: <Building2 className="w-4 h-4" /> },
      { label: '28-Module Observability', path: '/gov/monitoring', icon: <HeartPulse className="w-4 h-4" /> },
    ],
    asha: [
      { label: 'ASHA Mobile Field Console', path: '/asha', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Submit Rural Request', path: '/gov/rural', icon: <Siren className="w-4 h-4" /> },
      { label: 'Multilingual AI Helper', path: '/assistant', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'Feedback & Helpline', path: '/gov/grievances', icon: <AlertCircle className="w-4 h-4" /> },
    ],
    anm: [
      { label: 'ANM Sub-Centre Console', path: '/asha', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Submit Rural Request', path: '/gov/rural', icon: <Siren className="w-4 h-4" /> },
      { label: 'Multilingual AI Helper', path: '/assistant', icon: <Sparkles className="w-4 h-4" /> },
    ],
    gov_pharmacy: [
      { label: 'Govt Essential Drug Ops', path: '/pharmacy/admin', icon: <Pill className="w-4 h-4" /> },
      { label: 'AP State Stock Overview', path: '/gov/state', icon: <Building2 className="w-4 h-4" /> },
      { label: 'Module Health Monitor', path: '/gov/monitoring', icon: <HeartPulse className="w-4 h-4" /> },
    ],
    gov_grievance: [
      { label: 'Grievance & NLP Desk', path: '/gov/grievances', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'AP State Redressal', path: '/gov/state', icon: <Building2 className="w-4 h-4" /> },
      { label: 'National Summary', path: '/gov/national', icon: <ShieldCheck className="w-4 h-4" /> },
    ],
    gov_auditor: [
      { label: 'Security & Audit Logs', path: '/admin/audit', icon: <ShieldCheck className="w-4 h-4" /> },
      { label: 'National Aggregate Radar', path: '/gov/national', icon: <Building2 className="w-4 h-4" /> },
      { label: '28-Module & Quota Monitor', path: '/gov/monitoring', icon: <HeartPulse className="w-4 h-4" /> },
    ],
    gov_emergency: [
      { label: 'Emergency Control Room', path: '/emergency/control-room', icon: <Siren className="w-4 h-4" /> },
      { label: 'District PHC Escalations', path: '/gov/district', icon: <AlertCircle className="w-4 h-4" /> },
      { label: '28-Module Health', path: '/gov/monitoring', icon: <HeartPulse className="w-4 h-4" /> },
    ]
  };

  const currentNav = roleNavItems[currentRole] || roleNavItems.patient;

  return (
    <aside
      className={`${
        collapsed ? 'w-[72px] px-2.5' : 'w-[248px] px-3.5'
      } py-4 bg-white dark:bg-[#071B33] border-r border-slate-200/90 dark:border-slate-800 flex flex-col justify-between flex-shrink-0 transition-[width] duration-200 ${className}`}
    >
      <div className="space-y-4 min-w-0">
        {/* Clinical Wing Role Card & Collapse Toggle */}
        <div className="p-2.5 bg-gradient-to-br from-[#F8FAFC] to-[#CCFBF1]/45 dark:from-[#020617] dark:to-[#0E2942] rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between gap-2'} min-w-0`}>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0D9488] to-[#2563EB] text-white flex items-center justify-center font-extrabold text-xs shadow-xs shrink-0">
                {currentRole[0].toUpperCase()}
              </div>
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] uppercase font-bold text-[#0D9488] dark:text-[#22D3EE] tracking-wider block">
                    Clinical Wing
                  </span>
                  <p className="text-xs font-bold text-[#071B33] dark:text-white truncate">
                    {ROLE_LABELS[currentRole] || currentRole}
                  </p>
                </div>
              )}
            </div>
            {onToggleCollapse && !collapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse Sidebar"
                title="Collapse sidebar"
                className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/80 dark:hover:bg-slate-800 transition-colors shrink-0"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )}
          </div>
          {onToggleCollapse && collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand Sidebar"
              title="Expand sidebar"
              className="mt-2 w-full flex justify-center p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/70 dark:hover:bg-slate-800"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1 min-w-0" aria-label="Department Navigation">
          {!collapsed && (
            <div className="px-2.5 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Workspace Modules
            </div>
          )}
          {currentNav.map((item) => (
            <NavLink
              key={`${item.path}-${item.label}`}
              to={item.path}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center ${collapsed ? 'justify-center px-2' : 'justify-between px-3'} gap-2 py-2 rounded-xl text-xs font-semibold transition-all min-w-0 ${
                  isActive
                    ? 'bg-[#CCFBF1]/70 dark:bg-teal-900/45 text-[#0D9488] dark:text-[#22D3EE] font-bold border border-[#0D9488]/30 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 hover:text-[#071B33] dark:hover:text-white'
                }`
              }
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="shrink-0 opacity-85">{item.icon}</span>
                {!collapsed && <span className="truncate">{item.label}</span>}
              </div>
              {!collapsed && item.count !== undefined && item.count > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0D9488] text-white shrink-0">
                  {item.count}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Footer Support Info & Theme Controls */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
        <NavLink
          to="/experience"
          title={collapsed ? 'Evaluator Demo' : undefined}
          className={({ isActive }) =>
            `flex items-center ${collapsed ? 'justify-center px-2' : 'justify-between px-3'} py-2 rounded-xl text-xs font-semibold transition-colors ${
              isActive
                ? 'bg-cyan-50 dark:bg-cyan-950/40 text-[#0D9488] dark:text-[#22D3EE] font-bold'
                : 'text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`
          }
        >
          <div className="flex items-center gap-2">
            <EvaluatorIcon className="w-4 h-4 text-[#0D9488] dark:text-[#22D3EE]" />
            {!collapsed && <span>Evaluator Demo</span>}
          </div>
        </NavLink>

        <NavLink
          to="/notifications"
          title={collapsed ? 'Alerts & Notices' : undefined}
          className={({ isActive }) =>
            `flex items-center ${collapsed ? 'justify-center px-2' : 'justify-between px-3'} py-2 rounded-xl text-xs font-semibold transition-colors ${
              isActive ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold' : 'text-slate-500 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`
          }
        >
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4" />
            {!collapsed && <span>Alerts &amp; Notices</span>}
          </div>
          {!collapsed && unreadNotifs > 0 && (
            <span className="w-5 h-5 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center">
              {unreadNotifs}
            </span>
          )}
        </NavLink>

        <button
          type="button"
          onClick={toggleDarkMode}
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className={`w-full flex items-center ${collapsed ? 'justify-center px-2' : 'justify-between px-3'} py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors`}
        >
          <div className="flex items-center gap-2">
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            {!collapsed && <span>{darkMode ? 'Light Clinical Theme' : 'Dark Clinical Theme'}</span>}
          </div>
        </button>

        {!collapsed && (
          <div className="p-3 bg-slate-50 dark:bg-[#020617] rounded-2xl border border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-500 space-y-1">
            <div className="flex items-center gap-1 font-bold text-[#071B33] dark:text-white">
              <HeartPulse className="w-3.5 h-3.5 text-[#0D9488]" />
              <span>Team HEALTH SYNC</span>
            </div>
            <p className="text-[10px] text-slate-400">
              One Nation. One Connected Healthcare Ecosystem.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
};
