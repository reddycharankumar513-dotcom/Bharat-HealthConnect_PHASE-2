import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';

// Shell Layouts
import { PublicShell } from './layouts/PublicShell';
import { AppShell } from './layouts/AppShell';

// Public & Auth Pages (ExperienceDemoPage lazy-loaded for optimal initial bundle size)
import { LandingPage } from './pages/public/LandingPage';
import { RoleSelectorPage } from './pages/public/RoleSelectorPage';
import { EmergencyPage } from './pages/public/EmergencyPage';
import { VerifyRecordPage } from './pages/public/VerifyRecordPage';
const ExperienceDemoPage = lazy(() =>
  import('./pages/public/ExperienceDemoPage').then((m) => ({ default: m.ExperienceDemoPage }))
);
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';

// Shared Discovery Pages (wrapped in PublicShell so patients/public can search)
import { HospitalDiscoveryPage } from './pages/patient/HospitalDiscoveryPage';
import { HospitalDetailPage } from './pages/patient/HospitalDetailPage';
import { DoctorSearchPage } from './pages/patient/DoctorSearchPage';

// Patient Portal Pages
import { PatientDashboard } from './pages/patient/PatientDashboard';
import { PatientAppointmentsPage } from './pages/patient/PatientAppointmentsPage';
import { PatientProfilePage } from './pages/patient/PatientProfilePage';
import { PatientMedicalRecordsPage } from './pages/patient/PatientMedicalRecordsPage';
import { PatientPaymentsPage } from './pages/patient/PatientPaymentsPage';
import { PatientReportsPage } from './pages/patient/PatientReportsPage';
import { MedicineMarketplacePage } from './pages/patient/MedicineMarketplacePage';
import { MedicineOrdersPage } from './pages/patient/MedicineOrdersPage';
import { PatientAdmissionsPage } from './pages/patient/PatientAdmissionsPage';
import { MedicalImagingPage } from './pages/patient/MedicalImagingPage';
import { AIReportAnalyzerPage } from './pages/patient/AIReportAnalyzerPage';
import { TelemedicinePage } from './pages/patient/TelemedicinePage';
import { HomeHealthcarePage } from './pages/patient/HomeHealthcarePage';
import { EquipmentRentalPage } from './pages/patient/EquipmentRentalPage';
import { VaccinationPage } from './pages/patient/VaccinationPage';
import { FamilyHealthPage } from './pages/patient/FamilyHealthPage';
import { AIInsightsHubPage } from './pages/admin/AIInsightsHubPage';

// Doctor Portal Pages
import { DoctorDashboard } from './pages/doctor/DoctorDashboard';
import { DoctorAppointmentsPage } from './pages/doctor/DoctorAppointmentsPage';
import { DoctorAvailabilityPage } from './pages/doctor/DoctorAvailabilityPage';
import { DoctorInpatientsPage } from './pages/doctor/DoctorInpatientsPage';

// Hospital Admin & Staff Pages
import { HospitalAdminDashboard } from './pages/hospital/HospitalAdminDashboard';
import { HospitalDepartmentPage } from './pages/hospital/HospitalDepartmentPage';
import { HospitalStaffPage } from './pages/hospital/HospitalStaffPage';
import { HospitalComplaintsPage } from './pages/hospital/HospitalComplaintsPage';
import { HospitalStaffDashboard } from './pages/staff/HospitalStaffDashboard';
const HospitalBedDashboard = lazy(() =>
  import('./pages/hospital/HospitalBedDashboard').then((m) => ({ default: m.HospitalBedDashboard }))
);
import { HospitalWardsPage } from './pages/hospital/HospitalWardsPage';
import { HospitalAdmissionsPage } from './pages/hospital/HospitalAdmissionsPage';
import { HospitalCleaningPage } from './pages/hospital/HospitalCleaningPage';
import { HospitalICUPage } from './pages/hospital/HospitalICUPage';

// Pharmacy Portal Pages
import { PharmacyDashboard } from './pages/pharmacy/PharmacyDashboard';
import { PharmacyInventoryPage } from './pages/pharmacy/PharmacyInventoryPage';
import { PharmacyOrdersPage } from './pages/pharmacy/PharmacyOrdersPage';
import { TransactionLedgerPage } from './pages/pharmacy/TransactionLedgerPage';

// Diagnostic Lab Portal Pages
import { LabDashboard } from './pages/laboratory/LabDashboard';
import { LabCatalogPage } from './pages/laboratory/LabCatalogPage';
import { LabSampleTrackingPage } from './pages/laboratory/LabSampleTrackingPage';

// Supplier Portal Pages
import { SupplierDashboard } from './pages/supplier/SupplierDashboard';

// Central Admin Portal Pages
import { CentralAdminDashboard } from './pages/admin/CentralAdminDashboard';
import { AdminProviderVerificationPage } from './pages/admin/AdminProviderVerificationPage';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';
import { AdminDisputesPage } from './pages/admin/AdminDisputesPage';
const FinancialManagementDashboard = lazy(() =>
  import('./pages/admin/FinancialManagementDashboard').then((m) => ({
    default: m.FinancialManagementDashboard,
  }))
);
import { ApiIntegrationsPage } from './pages/admin/ApiIntegrationsPage';

// Notifications
import { NotificationCenterPage } from './pages/notifications/NotificationCenterPage';
const MultiAgentAssistantPage = lazy(() =>
  import('./pages/ai/MultiAgentAssistantPage').then((m) => ({
    default: m.MultiAgentAssistantPage,
  }))
);
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Phase 1 Extended Role Portals
import { ReceptionistDashboard } from './pages/hospital/ReceptionistDashboard';
import { NurseDashboard } from './pages/hospital/NurseDashboard';
import { SmartQueuePage } from './pages/hospital/SmartQueuePage';
import { OperationTheatrePage } from './pages/hospital/OperationTheatrePage';
import { PharmacyAdminDashboard } from './pages/pharmacy/PharmacyAdminDashboard';
import { AmbulanceOperatorDashboard } from './pages/emergency/AmbulanceOperatorDashboard';
import { LiveEmergencyTrackerPage } from './pages/emergency/LiveEmergencyTrackerPage';
import { EmergencyControlRoomPage } from './pages/emergency/EmergencyControlRoomPage';
import { GlobalSosWidget } from './components/emergency/GlobalSosWidget';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { OnboardingWizard } from './components/common/OnboardingWizard';
import { BloodBankDashboard } from './pages/bloodbank/BloodBankDashboard';
import { InsuranceAdminDashboard } from './pages/insurance/InsuranceAdminDashboard';
import { HRStaffDashboard } from './pages/hospital/HRStaffDashboard';
import { LabTechnicianDashboard } from './pages/laboratory/LabTechnicianDashboard';
import { MedicalVisionDashboard } from './pages/ai/MedicalVisionDashboard';
import { PredictiveAnalyticsDashboard } from './pages/admin/PredictiveAnalyticsDashboard';
import { MaintenanceHousekeepingDashboard } from './pages/hospital/MaintenanceHousekeepingDashboard';
import { SupportGrievanceDashboard } from './pages/public/SupportGrievanceDashboard';
import { NationalCommandPage } from './pages/government/NationalCommandPage';
import { StateCommandPage } from './pages/government/StateCommandPage';
import { DistrictMandalCommandPage } from './pages/government/DistrictMandalCommandPage';
import { RuralPhcPortalPage } from './pages/government/RuralPhcPortalPage';
import { AshaWorkerWorkspace } from './pages/government/AshaWorkerWorkspace';
import { GovGrievancesAndFeedbackPage } from './pages/government/GovGrievancesAndFeedbackPage';
import { GovMonitoringAndIntegrationsPage } from './pages/government/GovMonitoringAndIntegrationsPage';

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <GlobalSosWidget />
        <GlobalSearchModal />
        <OnboardingWizard />
        <Suspense
          fallback={
            <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#020617] text-xs font-semibold text-[#0D9488]">
              Loading Bharat HealthConnect Workspace...
            </div>
          }
        >
        <Routes>
          {/* Public Views */}
          <Route element={<PublicShell />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/experience" element={<ExperienceDemoPage />} />
            <Route path="/roles" element={<RoleSelectorPage />} />
            <Route path="/emergency" element={<EmergencyPage />} />
            <Route path="/verify" element={<VerifyRecordPage />} />
            <Route path="/verify/:token" element={<VerifyRecordPage />} />
            <Route path="/emergency/track/:sosRef" element={<LiveEmergencyTrackerPage />} />
            <Route path="/emergency/share/:token" element={<LiveEmergencyTrackerPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/hospitals" element={<HospitalDiscoveryPage />} />
            <Route path="/hospitals/:id" element={<HospitalDetailPage />} />
            <Route path="/doctors" element={<DoctorSearchPage />} />
          </Route>

          {/* Portal Workspaces with Role-Based Sidebars */}
          <Route element={<AppShell />}>
            {/* Patient Portal */}
            <Route path="/patient" element={<PatientDashboard />} />
            <Route path="/patient/dashboard" element={<PatientDashboard />} />
            <Route path="/patient/appointments" element={<PatientAppointmentsPage />} />
            <Route path="/patient/reports" element={<PatientReportsPage />} />
            <Route path="/patient/admissions" element={<PatientAdmissionsPage />} />
            <Route path="/patient/marketplace" element={<MedicineMarketplacePage />} />
            <Route path="/patient/orders" element={<MedicineOrdersPage />} />
            <Route path="/patient/profile" element={<PatientProfilePage />} />
            <Route path="/patient/records" element={<PatientMedicalRecordsPage />} />
            <Route path="/patient/payments" element={<PatientPaymentsPage />} />
            <Route path="/patient/queues" element={<SmartQueuePage />} />
            <Route path="/patient/imaging" element={<MedicalImagingPage />} />
            <Route path="/patient/report-analyzer" element={<AIReportAnalyzerPage />} />
            <Route path="/patient/telemedicine" element={<TelemedicinePage />} />
            <Route path="/patient/home-care" element={<HomeHealthcarePage />} />
            <Route path="/patient/rentals" element={<EquipmentRentalPage />} />
            <Route path="/patient/vaccinations" element={<VaccinationPage />} />
            <Route path="/patient/family" element={<FamilyHealthPage />} />

            {/* Doctor Portal */}
            <Route path="/doctor" element={<DoctorDashboard />} />
            <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
            <Route path="/doctor/appointments" element={<DoctorAppointmentsPage />} />
            <Route path="/doctor/availability" element={<DoctorAvailabilityPage />} />
            <Route path="/doctor/inpatients" element={<DoctorInpatientsPage />} />
            <Route path="/doctor/telemedicine" element={<TelemedicinePage />} />

            {/* Hospital Admin Portal */}
            <Route path="/hospital" element={<HospitalAdminDashboard />} />
            <Route path="/hospital/dashboard" element={<HospitalAdminDashboard />} />
            <Route path="/hospital/finance" element={<FinancialManagementDashboard />} />
            <Route path="/hospital/queues" element={<SmartQueuePage />} />
            <Route path="/hospital/ot" element={<OperationTheatrePage />} />
            <Route path="/hospital/beds" element={<HospitalBedDashboard />} />
            <Route path="/hospital/wards" element={<HospitalWardsPage />} />
            <Route path="/hospital/admissions" element={<HospitalAdmissionsPage />} />
            <Route path="/hospital/cleaning" element={<HospitalCleaningPage />} />
            <Route path="/hospital/icu" element={<HospitalICUPage />} />
            <Route path="/hospital/departments" element={<HospitalDepartmentPage />} />
            <Route path="/hospital/staff" element={<HospitalStaffPage />} />
            <Route path="/hospital/complaints" element={<HospitalComplaintsPage />} />

            {/* Hospital Staff Portal */}
            <Route path="/staff" element={<HospitalStaffDashboard />} />
            <Route path="/staff/dashboard" element={<HospitalStaffDashboard />} />
            <Route path="/staff/finance" element={<FinancialManagementDashboard />} />
            <Route path="/staff/queues" element={<SmartQueuePage />} />
            <Route path="/staff/beds" element={<HospitalBedDashboard />} />
            <Route path="/staff/admissions" element={<HospitalAdmissionsPage />} />
            <Route path="/staff/cleaning" element={<HospitalCleaningPage />} />

            {/* Pharmacy Portal */}
            <Route path="/pharmacy" element={<PharmacyDashboard />} />
            <Route path="/pharmacy/dashboard" element={<PharmacyDashboard />} />
            <Route path="/pharmacy/scanner" element={<PharmacyDashboard />} />
            <Route path="/pharmacy/admin" element={<ProtectedRoute allowedRoles={['pharmacy_admin', 'pharmacy']}><PharmacyAdminDashboard /></ProtectedRoute>} />
            <Route path="/pharmacy/inventory" element={<PharmacyInventoryPage />} />
            <Route path="/pharmacy/transactions" element={<TransactionLedgerPage />} />
            <Route path="/pharmacy/ledger" element={<TransactionLedgerPage />} />
            <Route path="/pharmacy/orders" element={<PharmacyOrdersPage />} />

            {/* Extended Hospital & Ecosystem Role Portals */}
            <Route path="/receptionist" element={<ProtectedRoute allowedRoles={['receptionist', 'hospital', 'staff']}><ReceptionistDashboard /></ProtectedRoute>} />
            <Route path="/nurse" element={<ProtectedRoute allowedRoles={['nurse', 'hospital', 'doctor']}><NurseDashboard /></ProtectedRoute>} />
            <Route path="/ambulance" element={<ProtectedRoute allowedRoles={['ambulance']}><AmbulanceOperatorDashboard /></ProtectedRoute>} />
            <Route path="/emergency/control-room" element={<ProtectedRoute allowedRoles={['admin', 'hospital', 'ambulance', 'receptionist', 'staff']}><EmergencyControlRoomPage /></ProtectedRoute>} />
            <Route path="/blood-bank" element={<ProtectedRoute allowedRoles={['blood_bank']}><BloodBankDashboard /></ProtectedRoute>} />
            <Route path="/insurance" element={<ProtectedRoute allowedRoles={['insurance']}><InsuranceAdminDashboard /></ProtectedRoute>} />

            {/* Diagnostic Laboratory Portal */}
            <Route path="/laboratory" element={<LabDashboard />} />
            <Route path="/laboratory/dashboard" element={<LabDashboard />} />
            <Route path="/laboratory/catalog" element={<LabCatalogPage />} />
            <Route path="/laboratory/samples" element={<LabSampleTrackingPage />} />
            <Route path="/laboratory/technician" element={<ProtectedRoute allowedRoles={['lab_staff', 'laboratory', 'admin']}><LabTechnicianDashboard /></ProtectedRoute>} />

            {/* Dedicated Hospital Ops, AI Vision, Predictive Analytics, Ecosystem & Support Dashboards */}
            <Route path="/hr" element={<ProtectedRoute allowedRoles={['hospital', 'admin', 'staff']}><HRStaffDashboard /></ProtectedRoute>} />
            <Route path="/maintenance" element={<ProtectedRoute allowedRoles={['hospital', 'staff', 'nurse', 'admin']}><MaintenanceHousekeepingDashboard /></ProtectedRoute>} />
            <Route path="/vision" element={<MedicalVisionDashboard />} />
            <Route path="/analytics" element={<ProtectedRoute allowedRoles={['hospital', 'admin', 'pharmacy_admin', 'laboratory', 'doctor']}><PredictiveAnalyticsDashboard /></ProtectedRoute>} />
            <Route path="/support" element={<SupportGrievanceDashboard />} />
            <Route path="/telemedicine" element={<TelemedicinePage />} />
            <Route path="/home-care" element={<HomeHealthcarePage />} />
            <Route path="/rentals" element={<EquipmentRentalPage />} />
            <Route path="/vaccinations" element={<VaccinationPage />} />
            <Route path="/finance" element={<ProtectedRoute allowedRoles={['admin', 'hospital', 'staff', 'receptionist']}><FinancialManagementDashboard /></ProtectedRoute>} />

            {/* Medical Supplier Portal */}
            <Route path="/supplier" element={<SupplierDashboard />} />
            <Route path="/supplier/dashboard" element={<SupplierDashboard />} />

            {/* Central Platform Admin Portal */}
            <Route path="/admin" element={<CentralAdminDashboard />} />
            <Route path="/admin/dashboard" element={<CentralAdminDashboard />} />
            <Route path="/admin/finance" element={<FinancialManagementDashboard />} />
            <Route path="/admin/verifications" element={<AdminProviderVerificationPage />} />
            <Route path="/admin/audit" element={<AdminAuditLogsPage />} />
            <Route path="/admin/disputes" element={<AdminDisputesPage />} />
            <Route path="/admin/integrations" element={<ApiIntegrationsPage />} />
            <Route path="/admin/ai-insights" element={<AIInsightsHubPage />} />
            <Route path="/hospital/ai-insights" element={<AIInsightsHubPage />} />

            {/* Government Healthcare Governance, Rural PHC & ASHA Hierarchy */}
            <Route
              path="/gov/national"
              element={
                <ProtectedRoute allowedRoles={['admin', 'gov_national', 'gov_state', 'public_health', 'gov_grievance', 'gov_auditor', 'gov_pharmacy', 'gov_emergency']}>
                  <NationalCommandPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/gov/state"
              element={
                <ProtectedRoute allowedRoles={['admin', 'gov_national', 'gov_state', 'gov_district', 'gov_mandal', 'public_health', 'gov_grievance', 'gov_auditor', 'gov_pharmacy', 'gov_emergency']}>
                  <StateCommandPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/gov/district"
              element={
                <ProtectedRoute allowedRoles={['admin', 'gov_national', 'gov_state', 'gov_district', 'gov_mandal', 'phc_officer', 'chc_officer', 'public_health', 'hospital']}>
                  <DistrictMandalCommandPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/gov/phc"
              element={
                <ProtectedRoute allowedRoles={['admin', 'gov_national', 'gov_state', 'gov_district', 'gov_mandal', 'phc_officer', 'chc_officer', 'hospital']}>
                  <DistrictMandalCommandPage />
                </ProtectedRoute>
              }
            />
            <Route path="/gov/rural" element={<RuralPhcPortalPage />} />
            <Route
              path="/asha"
              element={
                <ProtectedRoute allowedRoles={['asha', 'anm', 'phc_officer', 'chc_officer', 'gov_district', 'gov_mandal', 'admin']}>
                  <AshaWorkerWorkspace />
                </ProtectedRoute>
              }
            />
            <Route path="/gov/grievances" element={<GovGrievancesAndFeedbackPage />} />
            <Route path="/gov/monitoring" element={<GovMonitoringAndIntegrationsPage />} />

            {/* Shared Utility */}
            <Route path="/assistant" element={<MultiAgentAssistantPage />} />
            <Route path="/notifications" element={<NotificationCenterPage />} />
          </Route>

          {/* Catch-all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
