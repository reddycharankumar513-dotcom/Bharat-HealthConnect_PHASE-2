export type UserRole =
  | 'patient'
  | 'doctor'
  | 'hospital'
  | 'receptionist'
  | 'nurse'
  | 'staff'
  | 'pharmacy'
  | 'pharmacy_admin'
  | 'laboratory'
  | 'lab_staff'
  | 'supplier'
  | 'ambulance'
  | 'blood_bank'
  | 'insurance'
  | 'admin'
  | 'gov_national'
  | 'gov_state'
  | 'gov_district'
  | 'gov_mandal'
  | 'phc_officer'
  | 'chc_officer'
  | 'public_health'
  | 'asha'
  | 'anm'
  | 'gov_pharmacy'
  | 'gov_grievance'
  | 'gov_auditor'
  | 'gov_emergency';

export interface AuthSessionUser {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  city?: string;
  state?: string;
  abhaId?: string;
  avatarUrl?: string;
  organizationId?: string | null;
  hospitalId?: string | null;
  pharmacyId?: string | null;
  laboratoryId?: string | null;
  supplierId?: string | null;
  scopeState?: string | null;
  scopeDistrict?: string | null;
  scopeMandal?: string | null;
  scopeVillage?: string | null;
  scopeFacilityId?: string | null;
  jurisdictionLevel?: string | null;
}

export const BACKEND_TO_FRONTEND_ROLE: Record<string, UserRole> = {
  CENTRAL_ADMIN: 'admin',
  HOSPITAL_ADMIN: 'hospital',
  HOSPITAL_RECEPTIONIST: 'receptionist',
  DOCTOR: 'doctor',
  NURSE: 'nurse',
  HOSPITAL_STAFF: 'staff',
  PATIENT: 'patient',
  PHARMACIST: 'pharmacy',
  PHARMACY_ADMIN: 'pharmacy_admin',
  LAB_ADMIN: 'laboratory',
  LAB_STAFF: 'lab_staff',
  SUPPLIER: 'supplier',
  AMBULANCE_OPERATOR: 'ambulance',
  BLOOD_BANK_ADMIN: 'blood_bank',
  INSURANCE_ADMIN: 'insurance',
  NATIONAL_HEALTH_ADMIN: 'gov_national',
  STATE_HEALTH_ADMIN: 'gov_state',
  DISTRICT_MHO: 'gov_district',
  DISTRICT_HEALTH_ADMIN: 'gov_district',
  MANDAL_HEALTH_OFFICER: 'gov_mandal',
  PHC_MEDICAL_OFFICER: 'phc_officer',
  CHC_MEDICAL_OFFICER: 'chc_officer',
  PUBLIC_HEALTH_OFFICER: 'public_health',
  ASHA_WORKER: 'asha',
  ANM_WORKER: 'anm',
  GOVT_PHARMACY_ADMIN: 'gov_pharmacy',
  GOVT_GRIEVANCE_OFFICER: 'gov_grievance',
  GOVT_HEALTHCARE_AUDITOR: 'gov_auditor',
  EMERGENCY_COORDINATION_OFFICER: 'gov_emergency',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  patient: 'Patient',
  doctor: 'Doctor',
  hospital: 'Hospital Admin',
  receptionist: 'Receptionist',
  nurse: 'Nurse',
  staff: 'Hospital Staff',
  pharmacy: 'Pharmacist',
  pharmacy_admin: 'Pharmacy Admin',
  laboratory: 'Lab Admin',
  lab_staff: 'Lab Technician',
  supplier: 'Medical Supplier',
  ambulance: 'Ambulance Operator',
  blood_bank: 'Blood Bank Admin',
  insurance: 'Insurance Admin',
  admin: 'Central Admin',
  gov_national: 'National Health Admin',
  gov_state: 'State Health Admin',
  gov_district: 'District MHO / Admin',
  gov_mandal: 'Mandal Health Officer',
  phc_officer: 'PHC Medical Officer',
  chc_officer: 'CHC Medical Officer',
  public_health: 'Public Health Officer',
  asha: 'ASHA Worker',
  anm: 'ANM Worker',
  gov_pharmacy: 'Govt Pharmacy Admin',
  gov_grievance: 'Govt Grievance Officer',
  gov_auditor: 'Govt Healthcare Auditor',
  gov_emergency: 'Emergency Coordination Officer',
};

export type Language = 'en' | 'hi' | 'te' | 'ta' | 'kn';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  city: string;
  state: string;
  abhaId?: string; // Ayushman Bharat Health Account ID
}

export interface PatientProfile extends UserProfile {
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: string;
  address: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  preferredLanguage: Language;
  dependents: Array<{
    id: string;
    name: string;
    relation: string;
    age: number;
    gender: string;
  }>;
  allergies: string[];
  chronicConditions: string[];
  accessibility: {
    highContrast: boolean;
    largeFont: boolean;
    screenReaderReady: boolean;
  };
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  subSpecialty?: string;
  qualification: string;
  experienceYears: number;
  languages: string[];
  consultationFee: number;
  rating: number;
  reviewCount: number;
  hospitalId: string;
  hospitalName: string;
  city: string;
  verified: boolean;
  avatar: string;
  about: string;
  availableDays: string[];
  availableSlots: string[];
  treatedSymptoms: string[];
  conditions: string[];
}

export interface Hospital {
  id: string;
  name: string;
  type: 'Government' | 'Private' | 'Autonomous';
  city: string;
  state: string;
  address: string;
  pincode: string;
  phone: string;
  emergencyPhone: string;
  rating: number;
  reviewCount: number;
  specialties: string[];
  departments: string[];
  bedCapacity: number;
  availableBedsDemo: number;
  icuBedsDemo: number;
  emergencyAvailable: boolean;
  ayushmanEmpanelled: boolean;
  image: string;
  operatingHours: string;
  lat: number;
  lng: number;
  distanceKm?: number;
}

export type AppointmentStatus =
  | 'Scheduled'
  | 'Confirmed'
  | 'Checked In'
  | 'In Queue'
  | 'In Consultation'
  | 'Completed'
  | 'Rescheduled'
  | 'Cancelled'
  | 'No Show';

export interface MedicalCategory {
  id: string;
  slug: string;
  name: string;
  nameEn: string;
  nameHi: string;
  nameTe: string;
  description: string;
  descriptionHi?: string;
  descriptionTe?: string;
  icon: string;
  specialties: string[];
  departments: string[];
  isActive: boolean;
  displayOrder?: number;
  doctorCount: number;
  hospitalCount: number;
}

export interface Appointment {
  id: string;
  appointmentNumber?: string;
  queueTokenNumber?: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  patientAge?: number;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  categoryId?: string;
  categoryName?: string;
  departmentId?: string;
  departmentName?: string;
  hospitalId: string;
  hospitalName: string;
  date: string;
  timeSlot: string;
  status: AppointmentStatus;
  type: 'In-Person' | 'Tele-Consultation' | 'Video Consultation' | 'Follow-up';
  fee: number;
  paymentStatus: 'Paid' | 'Pending' | 'Refunded';
  symptoms?: string;
  consultationNotes?: string;
  prescriptions?: PrescriptionItem[];
  labReferrals?: string[];
  bookedAt: string;
}

export interface PrescriptionItem {
  id: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  route?: string;
  quantityPrescribed?: number;
  duration: string;
  instructions: string;
}

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  sku: string;
  category: string;
  batchNumber: string;
  quantity: number;
  minThreshold: number;
  suggestedReorderQty: number;
  unitPrice: number;
  expiryDate: string;
  supplierId: string;
  supplierName: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Expiring Soon';
  dosageForm: 'Tablet' | 'Capsule' | 'Syrup' | 'Injection' | 'Ointment';
  storageCondition: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
  rating: number;
  gstNumber: string;
  leadTimeDays: number;
}

export type PurchaseOrderStatus = 
  | 'Pending Approval' 
  | 'Approved' 
  | 'Ordered' 
  | 'Dispatched' 
  | 'Delivered' 
  | 'Cancelled';

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  medicineId: string;
  medicineName: string;
  supplierId: string;
  supplierName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  status: PurchaseOrderStatus;
  createdAt: string;
  estimatedDelivery: string;
  approvedBy?: string;
  receivedAt?: string;
  notes?: string;
}

export interface DiagnosticTest {
  id: string;
  name: string;
  code: string;
  category: 'Biochemistry' | 'Hematology' | 'Microbiology' | 'Pathology' | 'Radiology' | 'Cardiology';
  priceINR: number;
  tatHours: number;
  sampleType: string;
  fastingRequired: boolean;
  description: string;
}

export type SampleStatus = 
  | 'Order Placed' 
  | 'Sample Collected' 
  | 'In Transit' 
  | 'Processing' 
  | 'Verified & Approved' 
  | 'Delivered to Patient';

export interface DiagnosticBooking {
  id: string;
  bookingRef: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  testId: string;
  testName: string;
  priceINR: number;
  collectionType: 'Home Collection' | 'Lab Visit';
  scheduledDate: string;
  scheduledTime: string;
  status: SampleStatus;
  sampleBarcode?: string;
  technicianName?: string;
  reportUrl?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  isDemo: boolean;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  date: string;
  title: string;
  type: 'Prescription' | 'Diagnostic Report' | 'Consultation Summary' | 'Discharge Summary';
  doctorName: string;
  hospitalName: string;
  summary: string;
  details: string;
  fileSize?: string;
  sharedWith: string[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  category: 'appointment' | 'diagnostic' | 'pharmacy' | 'hospital' | 'emergency' | 'system';
  targetRole?: UserRole | 'all';
  actionUrl?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  description: string;
  category: 'Consultation' | 'Diagnostic Test' | 'Pharmacy' | 'Hospitalization';
  amount: number;
  status: 'Paid' | 'Pending' | 'Refunded';
  paymentMethod: 'UPI' | 'Card' | 'Ayushman Bharat PMJAY' | 'NetBanking';
  insuranceClaimStatus?: 'Approved' | 'Processing' | 'Not Applicable';
  schemeName?: string;
}

export interface VerificationRequest {
  id: string;
  providerType: 'Doctor' | 'Hospital' | 'Diagnostic Lab' | 'Pharmacy';
  providerName: string;
  regNumber: string;
  licenseNumber: string;
  city: string;
  state: string;
  submittedAt: string;
  status: 'Pending' | 'Verified' | 'Rejected';
  documents: string[];
}
