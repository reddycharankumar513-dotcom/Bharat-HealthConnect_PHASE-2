export const ALL_ROLES = [
  'CENTRAL_ADMIN',
  'HOSPITAL_ADMIN',
  'HOSPITAL_RECEPTIONIST',
  'DOCTOR',
  'NURSE',
  'HOSPITAL_STAFF',
  'PATIENT',
  'PHARMACIST',
  'PHARMACY_ADMIN',
  'LAB_ADMIN',
  'LAB_STAFF',
  'SUPPLIER',
  'AMBULANCE_OPERATOR',
  'BLOOD_BANK_ADMIN',
  'INSURANCE_ADMIN',
  // Phase 2+ Government & Community Healthcare Hierarchy Roles
  'NATIONAL_HEALTH_ADMIN',
  'STATE_HEALTH_ADMIN',
  'DISTRICT_MHO',
  'DISTRICT_HEALTH_ADMIN',
  'MANDAL_HEALTH_OFFICER',
  'PHC_MEDICAL_OFFICER',
  'CHC_MEDICAL_OFFICER',
  'PUBLIC_HEALTH_OFFICER',
  'ASHA_WORKER',
  'ANM_WORKER',
  'GOVT_PHARMACY_ADMIN',
  'GOVT_GRIEVANCE_OFFICER',
  'GOVT_HEALTHCARE_AUDITOR',
  'EMERGENCY_COORDINATION_OFFICER'
] as const;

export const GOVERNMENT_ADMIN_ROLES = [
  'NATIONAL_HEALTH_ADMIN',
  'STATE_HEALTH_ADMIN',
  'DISTRICT_MHO',
  'DISTRICT_HEALTH_ADMIN',
  'MANDAL_HEALTH_OFFICER',
  'PUBLIC_HEALTH_OFFICER',
  'GOVT_PHARMACY_ADMIN',
  'GOVT_GRIEVANCE_OFFICER',
  'GOVT_HEALTHCARE_AUDITOR',
  'EMERGENCY_COORDINATION_OFFICER'
] as const;

export const COMMUNITY_CLINICAL_ROLES = [
  'PHC_MEDICAL_OFFICER',
  'CHC_MEDICAL_OFFICER',
  'ASHA_WORKER',
  'ANM_WORKER'
] as const;

export type SystemRole = (typeof ALL_ROLES)[number];

// Roles allowed when registering as a provider organization/clinician (always PENDING_VERIFICATION)
export const REGISTERABLE_PROVIDER_MAP: Record<string, SystemRole> = {
  Doctor: 'DOCTOR',
  Hospital: 'HOSPITAL_ADMIN',
  Pharmacy: 'PHARMACY_ADMIN',
  Pharmacist: 'PHARMACIST',
  'Diagnostic Lab': 'LAB_ADMIN',
  Supplier: 'SUPPLIER',
  'Ambulance Service': 'AMBULANCE_OPERATOR',
  'Blood Bank': 'BLOOD_BANK_ADMIN',
  'Insurance Provider': 'INSURANCE_ADMIN'
};

export interface RoleMetadata {
  code: SystemRole;
  name: string;
  description: string;
  isPrivileged: boolean;
  redirectUrl: string;
  frontendRole: string;
  permissions: string[];
}

export const ROLE_MATRIX: Record<SystemRole, RoleMetadata> = {
  CENTRAL_ADMIN: {
    code: 'CENTRAL_ADMIN',
    name: 'Central Platform Administrator',
    description: 'Platform governance, provider approvals, audit logs, disputes, and system configuration.',
    isPrivileged: true,
    redirectUrl: '/admin',
    frontendRole: 'admin',
    permissions: [
      'platform.admin',
      'providers.verify',
      'users.manage',
      'audit.read',
      'disputes.manage',
      'finance.read',
      'analytics.platform',
      'system.config'
    ]
  },
  HOSPITAL_ADMIN: {
    code: 'HOSPITAL_ADMIN',
    name: 'Hospital Administrator',
    description: 'Manages own hospital branches, departments, staff, wards, beds, OT, and billing.',
    isPrivileged: true,
    redirectUrl: '/hospital',
    frontendRole: 'hospital',
    permissions: [
      'hospital.manage',
      'hospital.branches',
      'hospital.staff',
      'beds.manage',
      'admissions.manage',
      'ot.manage',
      'queues.manage',
      'billing.manage',
      'finance.read',
      'complaints.manage',
      'analytics.hospital'
    ]
  },
  HOSPITAL_RECEPTIONIST: {
    code: 'HOSPITAL_RECEPTIONIST',
    name: 'Hospital Receptionist',
    description: 'OPD check-in, walk-in registration, token calling, visitor logs, and cashier billing.',
    isPrivileged: true,
    redirectUrl: '/receptionist',
    frontendRole: 'receptionist',
    permissions: [
      'opd.checkin',
      'appointments.manage',
      'queues.manage',
      'visitors.manage',
      'billing.collect',
      'admissions.request'
    ]
  },
  DOCTOR: {
    code: 'DOCTOR',
    name: 'Doctor',
    description: 'Consultations, digital prescriptions, lab referrals, ward rounds, OT surgeries, and consented record access.',
    isPrivileged: true,
    redirectUrl: '/doctor',
    frontendRole: 'doctor',
    permissions: [
      'doctor.consult',
      'prescriptions.write',
      'lab.refer',
      'inpatients.round',
      'ot.operate',
      'records.read_consented',
      'telemedicine.conduct',
      'vision.review'
    ]
  },
  NURSE: {
    code: 'NURSE',
    name: 'Nurse',
    description: 'Ward nursing notes, vitals tracking, medication administration, bed readiness, and triage.',
    isPrivileged: true,
    redirectUrl: '/nurse',
    frontendRole: 'nurse',
    permissions: [
      'nursing.notes',
      'vitals.record',
      'beds.view',
      'admissions.view',
      'triage.emergency',
      'tasks.manage'
    ]
  },
  HOSPITAL_STAFF: {
    code: 'HOSPITAL_STAFF',
    name: 'Hospital Staff',
    description: 'Admissions desk, housekeeping, bed cleaning verification, maintenance, and billing support.',
    isPrivileged: true,
    redirectUrl: '/staff/dashboard',
    frontendRole: 'staff',
    permissions: [
      'beds.manage',
      'cleaning.manage',
      'maintenance.manage',
      'queues.manage',
      'billing.collect',
      'admissions.manage'
    ]
  },
  PATIENT: {
    code: 'PATIENT',
    name: 'Patient',
    description: 'Appointments, personal health records, dependents, AI assistant, pharmacy orders, and payments.',
    isPrivileged: false,
    redirectUrl: '/patient',
    frontendRole: 'patient',
    permissions: [
      'patient.self',
      'appointments.book',
      'records.self',
      'consent.manage',
      'orders.place',
      'payments.pay',
      'ai.use',
      'emergency.sos',
      'family.manage'
    ]
  },
  PHARMACIST: {
    code: 'PHARMACIST',
    name: 'Pharmacist',
    description: 'QR/barcode dispensing, prescription verification, inventory transactions, and order fulfillment.',
    isPrivileged: true,
    redirectUrl: '/pharmacy',
    frontendRole: 'pharmacy',
    permissions: [
      'pharmacy.dispense',
      'pharmacy.inventory',
      'pharmacy.qr_sale',
      'pharmacy.orders',
      'pharmacy.prescriptions_verify'
    ]
  },
  PHARMACY_ADMIN: {
    code: 'PHARMACY_ADMIN',
    name: 'Pharmacy Administrator',
    description: 'Pharmacy catalog pricing, staff oversight, supplier purchase orders, and branch inventory.',
    isPrivileged: true,
    redirectUrl: '/pharmacy/admin',
    frontendRole: 'pharmacy_admin',
    permissions: [
      'pharmacy.manage',
      'pharmacy.dispense',
      'pharmacy.inventory',
      'pharmacy.qr_sale',
      'pharmacy.orders',
      'pharmacy.purchase_orders',
      'pharmacy.prescriptions_verify'
    ]
  },
  LAB_ADMIN: {
    code: 'LAB_ADMIN',
    name: 'Diagnostic Laboratory Administrator',
    description: 'Test catalog pricing, lab technician oversight, report approval, and corrections.',
    isPrivileged: true,
    redirectUrl: '/laboratory',
    frontendRole: 'laboratory',
    permissions: [
      'lab.manage',
      'lab.catalog',
      'lab.samples',
      'lab.reports_upload',
      'lab.reports_correct',
      'queues.manage'
    ]
  },
  LAB_STAFF: {
    code: 'LAB_STAFF',
    name: 'Laboratory Technician',
    description: 'Home/lab sample collection, barcode tracking, analyte result entry, and report upload.',
    isPrivileged: true,
    redirectUrl: '/laboratory/samples',
    frontendRole: 'lab_staff',
    permissions: [
      'lab.samples',
      'lab.results_enter',
      'lab.reports_upload'
    ]
  },
  SUPPLIER: {
    code: 'SUPPLIER',
    name: 'Medical Supplier',
    description: 'Wholesale medicine dispatch, purchase orders, and medical equipment rental listings.',
    isPrivileged: true,
    redirectUrl: '/supplier',
    frontendRole: 'supplier',
    permissions: [
      'supplier.orders',
      'supplier.catalog',
      'equipment.rental_manage'
    ]
  },
  AMBULANCE_OPERATOR: {
    code: 'AMBULANCE_OPERATOR',
    name: 'Ambulance Operator',
    description: 'Emergency SOS dispatch queue, ambulance fleet status, GPS tracking updates, and hospital handoff.',
    isPrivileged: true,
    redirectUrl: '/ambulance',
    frontendRole: 'ambulance',
    permissions: [
      'ambulance.fleet',
      'emergency.dispatch',
      'emergency.gps_update'
    ]
  },
  BLOOD_BANK_ADMIN: {
    code: 'BLOOD_BANK_ADMIN',
    name: 'Blood Bank Administrator',
    description: 'Blood group & component inventory, donor eligibility, expiry alerts, and emergency blood requests.',
    isPrivileged: true,
    redirectUrl: '/blood-bank',
    frontendRole: 'blood_bank',
    permissions: [
      'bloodbank.manage',
      'bloodbank.inventory',
      'bloodbank.donors',
      'bloodbank.requests'
    ]
  },
  INSURANCE_ADMIN: {
    code: 'INSURANCE_ADMIN',
    name: 'Insurance Administrator',
    description: 'Policy verification workflows, hospital eligibility checks, and cashless/reimbursement claim adjudication.',
    isPrivileged: true,
    redirectUrl: '/insurance',
    frontendRole: 'insurance',
    permissions: [
      'insurance.manage',
      'insurance.policies_verify',
      'insurance.claims_adjudicate'
    ]
  },
  NATIONAL_HEALTH_ADMIN: {
    code: 'NATIONAL_HEALTH_ADMIN',
    name: 'National Healthcare Administrator',
    description: 'National aggregated command monitoring across states, PHCs/CHCs, grievances, and public health signals (no bulk PHI access).',
    isPrivileged: true,
    redirectUrl: '/gov/national',
    frontendRole: 'gov_national',
    permissions: [
      'gov.national.read',
      'gov.state.read',
      'gov.district.read',
      'gov.mandal.read',
      'gov.facility.read',
      'gov.alerts.manage',
      'gov.grievances.manage',
      'gov.reports.export',
      'gov.monitoring.read'
    ]
  },
  STATE_HEALTH_ADMIN: {
    code: 'STATE_HEALTH_ADMIN',
    name: 'State Healthcare Administrator',
    description: 'State-level command monitoring across districts, mandals, government hospitals, PHCs, and emergency logistics.',
    isPrivileged: true,
    redirectUrl: '/gov/state',
    frontendRole: 'gov_state',
    permissions: [
      'gov.state.read',
      'gov.district.read',
      'gov.mandal.read',
      'gov.facility.read',
      'gov.alerts.manage',
      'gov.grievances.manage',
      'gov.reports.export',
      'gov.monitoring.read'
    ]
  },
  DISTRICT_MHO: {
    code: 'DISTRICT_MHO',
    name: 'District Medical and Health Officer',
    description: 'District clinical supervision, PHC/CHC alert escalation, maternal/immunization monitoring, and outbreak signal review.',
    isPrivileged: true,
    redirectUrl: '/gov/district',
    frontendRole: 'gov_district',
    permissions: [
      'gov.district.read',
      'gov.mandal.read',
      'gov.facility.read',
      'gov.rural.acknowledge',
      'gov.rural.assign',
      'gov.alerts.manage',
      'gov.grievances.manage',
      'gov.reports.export',
      'gov.monitoring.read'
    ]
  },
  DISTRICT_HEALTH_ADMIN: {
    code: 'DISTRICT_HEALTH_ADMIN',
    name: 'District Healthcare Administrator',
    description: 'District hospital capacity, pharmacy stockouts, grievance assignment, and facility verification.',
    isPrivileged: true,
    redirectUrl: '/gov/district',
    frontendRole: 'gov_district',
    permissions: [
      'gov.district.read',
      'gov.mandal.read',
      'gov.facility.read',
      'gov.rural.assign',
      'gov.alerts.manage',
      'gov.grievances.manage',
      'gov.reports.export',
      'gov.monitoring.read'
    ]
  },
  MANDAL_HEALTH_OFFICER: {
    code: 'MANDAL_HEALTH_OFFICER',
    name: 'Mandal Healthcare Officer',
    description: 'Block/Mandal PHC and Ayushman Arogya Mandir supervision, rural request escalation, and grievance resolution.',
    isPrivileged: true,
    redirectUrl: '/gov/district',
    frontendRole: 'gov_mandal',
    permissions: [
      'gov.mandal.read',
      'gov.facility.read',
      'gov.rural.acknowledge',
      'gov.rural.assign',
      'gov.alerts.manage',
      'gov.grievances.manage',
      'gov.reports.export'
    ]
  },
  PHC_MEDICAL_OFFICER: {
    code: 'PHC_MEDICAL_OFFICER',
    name: 'PHC Medical Officer',
    description: 'Primary Health Centre intake, rural patient alert acknowledgement, ASHA task assignment, and CHC referrals.',
    isPrivileged: true,
    redirectUrl: '/gov/phc',
    frontendRole: 'phc_officer',
    permissions: [
      'gov.facility.read',
      'gov.rural.acknowledge',
      'gov.rural.assign',
      'gov.rural.refer',
      'gov.rural.complete',
      'gov.alerts.manage',
      'doctor.consult'
    ]
  },
  CHC_MEDICAL_OFFICER: {
    code: 'CHC_MEDICAL_OFFICER',
    name: 'CHC Medical Officer',
    description: 'Community Health Centre referral intake, maternal/emergency stabilization, and district escalation.',
    isPrivileged: true,
    redirectUrl: '/gov/phc',
    frontendRole: 'chc_officer',
    permissions: [
      'gov.facility.read',
      'gov.rural.acknowledge',
      'gov.rural.assign',
      'gov.rural.refer',
      'gov.rural.complete',
      'gov.alerts.manage',
      'doctor.consult'
    ]
  },
  PUBLIC_HEALTH_OFFICER: {
    code: 'PUBLIC_HEALTH_OFFICER',
    name: 'Public Health Officer',
    description: 'De-identified epidemiological trend surveillance, vaccination coverage, and syndromic signal evaluation.',
    isPrivileged: true,
    redirectUrl: '/gov/state',
    frontendRole: 'public_health',
    permissions: [
      'gov.state.read',
      'gov.district.read',
      'gov.mandal.read',
      'gov.signals.review',
      'gov.reports.export',
      'gov.monitoring.read'
    ]
  },
  ASHA_WORKER: {
    code: 'ASHA_WORKER',
    name: 'ASHA Community Health Worker',
    description: 'Village household visits, assisted registration, rural assistance requests, maternal/child follow-ups, and offline sync.',
    isPrivileged: true,
    redirectUrl: '/asha',
    frontendRole: 'asha',
    permissions: [
      'rural.visit.manage',
      'rural.request.create',
      'rural.referral.create',
      'rural.offline.sync',
      'emergency.sos'
    ]
  },
  ANM_WORKER: {
    code: 'ANM_WORKER',
    name: 'ANM (Auxiliary Nurse Midwife)',
    description: 'Sub-centre immunization tracking, maternal antenatal follow-ups, PHC escalation, and offline synchronization.',
    isPrivileged: true,
    redirectUrl: '/asha',
    frontendRole: 'anm',
    permissions: [
      'rural.visit.manage',
      'rural.request.create',
      'rural.referral.create',
      'rural.offline.sync',
      'vitals.record',
      'emergency.sos'
    ]
  },
  GOVT_PHARMACY_ADMIN: {
    code: 'GOVT_PHARMACY_ADMIN',
    name: 'Government Pharmacy Administrator',
    description: 'Essential drug list monitoring across PHCs/CHCs, state store stockouts, and expiry governance.',
    isPrivileged: true,
    redirectUrl: '/pharmacy/admin',
    frontendRole: 'gov_pharmacy',
    permissions: [
      'gov.state.read',
      'gov.district.read',
      'pharmacy.manage',
      'pharmacy.inventory',
      'gov.alerts.manage',
      'gov.reports.export'
    ]
  },
  GOVT_GRIEVANCE_OFFICER: {
    code: 'GOVT_GRIEVANCE_OFFICER',
    name: 'Government Grievance Officer',
    description: 'Multi-tier grievance intake, department routing, SLA tracking, corrective action verification, and citizen resolution.',
    isPrivileged: true,
    redirectUrl: '/gov/grievances',
    frontendRole: 'gov_grievance',
    permissions: [
      'gov.grievances.manage',
      'gov.feedback.read',
      'gov.reports.export',
      'disputes.manage'
    ]
  },
  GOVT_HEALTHCARE_AUDITOR: {
    code: 'GOVT_HEALTHCARE_AUDITOR',
    name: 'Government Healthcare Auditor',
    description: 'Read-only access to redacted audit trails, facility verification logs, quota telemetry, and privacy governance compliance.',
    isPrivileged: true,
    redirectUrl: '/admin/audit',
    frontendRole: 'gov_auditor',
    permissions: [
      'audit.read',
      'gov.monitoring.read',
      'gov.reports.export'
    ]
  },
  EMERGENCY_COORDINATION_OFFICER: {
    code: 'EMERGENCY_COORDINATION_OFFICER',
    name: 'Emergency Coordination Officer',
    description: '108/112 emergency oversight, inter-district ambulance reallocation, and hospital ED readiness monitoring.',
    isPrivileged: true,
    redirectUrl: '/emergency/control-room',
    frontendRole: 'gov_emergency',
    permissions: [
      'emergency.dispatch',
      'gov.alerts.manage',
      'gov.state.read',
      'gov.district.read'
    ]
  }
};

export function getPermissionsForRole(role: string): string[] {
  const meta = ROLE_MATRIX[role as SystemRole];
  return meta ? meta.permissions : [];
}

export function getRedirectUrlForRole(role: string): string {
  const meta = ROLE_MATRIX[role as SystemRole];
  return meta ? meta.redirectUrl : '/patient';
}

export function hasPermission(role: string, permission: string): boolean {
  return getPermissionsForRole(role).includes(permission);
}
