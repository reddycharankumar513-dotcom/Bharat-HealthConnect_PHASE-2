import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { db, isFirestoreQuotaError, sendRouteError } from '../db.js';
import { getPermissionsForRole, hasPermission } from '../config/rbac.js';
import { getFirebaseAuth } from '../services/firebaseAdmin.js';

const SENSITIVE_AUDIT_KEYS = new Set(['password', 'passwordHash', 'token', 'accessToken', 'idToken', 'secret', 'clinicalNotes', 'details']);

export function sanitizeAuditDetails(details: unknown): string {
  if (!details) return '{}';
  if (typeof details === 'string') {
    return details.slice(0, 500);
  }
  if (typeof details === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(details as Record<string, unknown>)) {
      if (!SENSITIVE_AUDIT_KEYS.has(k)) clean[k] = v;
    }
    return JSON.stringify(clean).slice(0, 500);
  }
  return String(details).slice(0, 500);
}

export async function recordAuditEvent(params: {
  userId?: string | null;
  userRole?: string | null;
  action: string;
  resource: string;
  resourceId?: string | null;
  outcome?: 'SUCCESS' | 'DENIED' | 'FAILED';
  correlationId?: string | null;
  ipAddress?: string | null;
  details?: unknown;
}): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        userId: params.userId || null,
        userRole: params.userRole || 'ANONYMOUS',
        action: params.action,
        resource: params.resource,
        resourceId: params.resourceId || 'none',
        outcome: params.outcome || 'SUCCESS',
        correlationId: params.correlationId || crypto.randomUUID(),
        ipAddress: params.ipAddress || null,
        details: sanitizeAuditDetails(params.details),
      },
    });
  } catch {
    // Non-fatal if quota-limited or audit store temporarily unreachable
  }
}

export async function findActiveConsentBetween(patientUserId: string, doctorUserId: string) {
  const consents = await db.consentRecord.findMany({
    where: {
      patientId: patientUserId,
      doctorId: doctorUserId,
    },
    orderBy: { grantedAt: 'desc' },
    take: 10,
  });

  const now = new Date();
  for (const c of consents) {
    const st = String(c.status || '').toUpperCase();
    if (st === 'ACTIVE' || st === 'APPROVED') {
      if (c.expiresAt && new Date(c.expiresAt) <= now) {
        await db.consentRecord.update({
          where: { id: c.id },
          data: { status: 'EXPIRED' },
        }).catch(() => {});
        continue;
      }
      return c;
    }
  }
  return null;
}

const JWT_SECRET = process.env.JWT_SECRET || 'bharat_healthconnect_secure_jwt_token_secret_2026_innovation';

export interface AuthUser {
  id: string;
  email: string;
  role: string;
  roles?: string[]; // Supports multi-role authorized accounts
  fullName: string;
  sessionId?: string;
  organizationId?: string | null;
  branchId?: string | null;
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
  permissions: string[];
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
    return;
  }

  try {
    let resolvedUserId: string | null = null;
    let resolvedSessionId: string | undefined;

    // 1. Try Firebase ID Token Verification first when Firebase Auth Admin is active
    const fbAuth = getFirebaseAuth();
    if (fbAuth && token.split('.').length === 3) {
      try {
        const fbDecoded = await fbAuth.verifyIdToken(token, true);
        resolvedUserId = fbDecoded.uid;
        // Fallback lookup by email if Firestore doc ID wasn't migrated to UID yet
        const directUser = await db.user.findUnique({ where: { id: fbDecoded.uid } });
        if (!directUser && fbDecoded.email) {
          const byEmail = await db.user.findUnique({ where: { email: fbDecoded.email.toLowerCase() } });
          if (byEmail) resolvedUserId = byEmail.id;
        }
      } catch (err) {
        if (isFirestoreQuotaError(err)) throw err;
        // Not a Firebase ID token — try signed server session JWT below
      }
    }

    // 2. Fall back to revocable backend session JWT
    if (!resolvedUserId) {
      const decoded = jwt.verify(token, JWT_SECRET) as { id: string; sid?: string };
      resolvedUserId = decoded.id;
      resolvedSessionId = decoded.sid;
    }

    // Load scalar user record first (1 cached read instead of 7 unconditional relation queries)
    const user = await db.user.findUnique({
      where: { id: resolvedUserId },
      select: {
        id: true,
        email: true,
        role: true,
        additionalRoles: true,
        status: true,
        fullName: true,
        organizationId: true,
        branchId: true,
        state: true,
        city: true,
        scopeState: true,
        scopeDistrict: true,
        scopeMandal: true,
        scopeVillage: true,
        scopeFacilityId: true,
        jurisdictionLevel: true
      }
    });

    if (!user) {
      res.status(401).json({ success: false, message: 'User not found.' });
      return;
    }

    if (user.status === 'SUSPENDED' || user.status === 'DEACTIVATED') {
      res.status(403).json({ success: false, message: 'Account is suspended or deactivated. Contact platform support.' });
      return;
    }

    if (user.status === 'PENDING_VERIFICATION') {
      res.status(403).json({ success: false, message: 'Provider account is pending Central Administrator approval.' });
      return;
    }

    // Check session revocation if token carries a session ID
    if (resolvedSessionId) {
      const session = await db.userSession.findUnique({
        where: { tokenId: resolvedSessionId }
      });
      if (!session || session.isRevoked || new Date(session.expiresAt) < new Date()) {
        res.status(401).json({ success: false, message: 'Session has been revoked or expired. Please sign in again.' });
        return;
      }
    }

    let extraRoles: string[] = [];
    try {
      extraRoles = user.additionalRoles ? JSON.parse(user.additionalRoles) : [];
    } catch {
      extraRoles = [];
    }
    const allUserRoles = Array.from(new Set([user.role, ...extraRoles].filter(Boolean)));
    const roleSet = new Set(allUserRoles);

    // Fetch only the role/org profiles applicable to this account
    const [organization, doctorProfile, hospitalStaff, pharmacistProfile, labStaff, supplier] = await Promise.all([
      user.organizationId
        ? db.organization.findUnique({
            where: { id: user.organizationId },
            select: {
              id: true,
              hospitalId: true,
              pharmacyId: true,
              laboratoryId: true,
              supplierId: true,
              verificationStatus: true,
              isActive: true
            }
          })
        : Promise.resolve(null),
      roleSet.has('DOCTOR')
        ? db.doctorProfile.findUnique({ where: { userId: user.id }, select: { hospitalId: true } })
        : Promise.resolve(null),
      ['HOSPITAL_ADMIN', 'RECEPTIONIST', 'NURSE', 'HOSPITAL_STAFF'].some((r) => roleSet.has(r))
        ? db.hospitalStaff.findUnique({ where: { userId: user.id }, select: { hospitalId: true } })
        : Promise.resolve(null),
      ['PHARMACIST', 'PHARMACY_ADMIN'].some((r) => roleSet.has(r))
        ? db.pharmacistProfile.findUnique({ where: { userId: user.id }, select: { pharmacyId: true } })
        : Promise.resolve(null),
      ['LAB_ADMIN', 'LAB_TECH'].some((r) => roleSet.has(r))
        ? db.laboratoryStaff.findUnique({ where: { userId: user.id }, select: { laboratoryId: true } })
        : Promise.resolve(null),
      roleSet.has('SUPPLIER')
        ? db.supplier.findUnique({ where: { userId: user.id }, select: { id: true } })
        : Promise.resolve(null)
    ]);

    const hospitalId = hospitalStaff?.hospitalId || doctorProfile?.hospitalId || organization?.hospitalId || null;
    const pharmacyId = pharmacistProfile?.pharmacyId || organization?.pharmacyId || null;
    const laboratoryId = labStaff?.laboratoryId || organization?.laboratoryId || null;
    const supplierId = supplier?.id || organization?.supplierId || null;

    const mergedPerms = Array.from(new Set(allUserRoles.flatMap((r) => getPermissionsForRole(r))));

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      roles: allUserRoles,
      fullName: user.fullName,
      sessionId: resolvedSessionId,
      organizationId: user.organizationId,
      branchId: user.branchId,
      hospitalId,
      pharmacyId,
      laboratoryId,
      supplierId,
      scopeState: user.scopeState || user.state || null,
      scopeDistrict: user.scopeDistrict || user.city || null,
      scopeMandal: user.scopeMandal || null,
      scopeVillage: user.scopeVillage || null,
      scopeFacilityId: user.scopeFacilityId || null,
      jurisdictionLevel: user.jurisdictionLevel || null,
      permissions: mergedPerms
    };

    next();
  } catch (error: any) {
    sendRouteError(res, error, 'Invalid or expired authorization token.', 403);
  }
};

/**
 * Role guard.
 * Supports multi-role users cleanly.
 * Note: Central Admin is allowed only if allowCentralAdmin !== false; clinical privacy routes can set it false.
 */
export const requireRole = (allowedRoles: string[], options: { allowCentralAdmin?: boolean } = {}) => {
  const { allowCentralAdmin = true } = options;
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized. Please sign in.' });
      return;
    }

    const userRoles = req.user.roles?.length ? req.user.roles : [req.user.role];
    const isAllowed =
      userRoles.some((r) => allowedRoles.includes(r)) ||
      (allowCentralAdmin && userRoles.includes('CENTRAL_ADMIN'));

    if (!isAllowed) {
      void recordAuditEvent({
        userId: req.user.id,
        userRole: req.user.role,
        action: 'UNAUTHORIZED_ACCESS_ATTEMPT',
        resource: req.baseUrl || req.path,
        resourceId: req.params?.id || 'route',
        outcome: 'DENIED',
        correlationId: String(req.headers['x-request-id'] || ''),
        ipAddress: req.ip || null,
        details: { requiredRoles: allowedRoles, path: req.originalUrl },
      });
      res.status(403).json({
        success: false,
        message: `Forbidden. Role '${req.user.role}' is not authorized to access this resource.`
      });
      return;
    }

    next();
  };
};

/**
 * Granular permission guard backed by the multi-role RBAC matrix.
 */
export const requirePermission = (permission: string) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized. Please sign in.' });
      return;
    }

    const userRoles = req.user.roles?.length ? req.user.roles : [req.user.role];
    if (!req.user.permissions.includes(permission) && !userRoles.some((r) => hasPermission(r, permission))) {
      res.status(403).json({
        success: false,
        message: `Forbidden. Missing required permission '${permission}'.`
      });
      return;
    }

    next();
  };
};

/**
 * Organization / Tenant data isolation guard.
 * Ensures Hospital Admins, Pharmacy Staff, Lab Staff, Suppliers, etc. only access records belonging to their own organization.
 */
export const requireOrgAccess = (
  orgType: 'hospital' | 'pharmacy' | 'laboratory' | 'supplier' | 'organization',
  getTargetOrgId: (req: AuthenticatedRequest) => string | undefined | null
) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized.' });
      return;
    }

    if (req.user.role === 'CENTRAL_ADMIN') {
      next();
      return;
    }

    const targetOrgId = getTargetOrgId(req);
    if (!targetOrgId) {
      next();
      return;
    }

    const userOrgMap: Record<string, string | null | undefined> = {
      hospital: req.user.hospitalId,
      pharmacy: req.user.pharmacyId,
      laboratory: req.user.laboratoryId,
      supplier: req.user.supplierId,
      organization: req.user.organizationId
    };

    const userOrgId = userOrgMap[orgType];
    if (!userOrgId || userOrgId !== targetOrgId) {
      res.status(403).json({
        success: false,
        message: 'Organization isolation violation: you can only access your authorized organization records.'
      });
      return;
    }

    next();
  };
};

/**
 * Alias matching Phase-2 R4 standardized export naming.
 */
export const requireOrganizationAccess = requireOrgAccess;

/**
 * Patient ownership guard: Ensures PATIENT users may only read or mutate their own profile/records.
 */
export const requirePatientOwnership = (
  getTargetPatientId: (req: AuthenticatedRequest) => string | undefined | null
) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized. Please sign in.' });
      return;
    }

    if (req.user.role === 'CENTRAL_ADMIN') {
      next();
      return;
    }

    if (req.user.role === 'PATIENT') {
      const targetId = getTargetPatientId(req);
      if (!targetId) {
        next();
        return;
      }
      if (targetId === req.user.id) {
        next();
        return;
      }
      const profile = await db.patientProfile.findUnique({ where: { userId: req.user.id } });
      if (profile && profile.id === targetId) {
        next();
        return;
      }
      res.status(403).json({
        success: false,
        message: 'Patient isolation violation: you can only access your own health records.'
      });
      return;
    }

    next();
  };
};

/**
 * Active ABHA Consent guard for external clinicians (Doctors / Nurses) reading patient data.
 */
export const requirePatientConsent = (
  getTargetPatientUserId: (req: AuthenticatedRequest) => Promise<string | null> | string | null | undefined
) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized. Please sign in.' });
      return;
    }

    if (req.user.role === 'CENTRAL_ADMIN') {
      next();
      return;
    }

    const targetUserId = await getTargetPatientUserId(req);
    if (!targetUserId) {
      res.status(404).json({ success: false, message: 'Target patient record not found.' });
      return;
    }

    if (req.user.role === 'PATIENT') {
      if (targetUserId === req.user.id) {
        next();
        return;
      }
      res.status(403).json({ success: false, message: 'Forbidden: Patient ownership mismatch.' });
      return;
    }

    const consent = await findActiveConsentBetween(targetUserId, req.user.id);

    if (!consent) {
      void recordAuditEvent({
        userId: req.user.id,
        userRole: req.user.role,
        action: 'UNAUTHORIZED_ACCESS_ATTEMPT',
        resource: 'ConsentRecord',
        resourceId: targetUserId,
        outcome: 'DENIED',
        correlationId: String(req.headers['x-request-id'] || ''),
        ipAddress: req.ip || null,
        details: { reason: 'Missing or expired patient consent', path: req.originalUrl },
      });
      res.status(403).json({
        success: false,
        message: 'Active patient ABHA consent is required before accessing these medical records.'
      });
      return;
    }

    next();
  };
};

export interface JurisdictionTarget {
  state?: string | null;
  district?: string | null;
  mandal?: string | null;
  facilityId?: string | null;
}

/**
 * Attribute-based geographical jurisdiction check for Government & Rural Healthcare roles.
 * Ensures State, District, Mandal, and Facility officers cannot access out-of-jurisdiction data.
 */
export function hasJurisdictionAccess(user: AuthUser, target: JurisdictionTarget): boolean {
  const roles = user.roles?.length ? user.roles : [user.role];
  const fullNationalAccess = ['CENTRAL_ADMIN', 'NATIONAL_HEALTH_ADMIN', 'GOVT_HEALTHCARE_AUDITOR'].some((r) => roles.includes(r));
  if (fullNationalAccess) return true;

  const norm = (s?: string | null) => String(s || '').trim().toLowerCase();

  if (['STATE_HEALTH_ADMIN', 'PUBLIC_HEALTH_OFFICER', 'GOVT_PHARMACY_ADMIN', 'GOVT_GRIEVANCE_OFFICER', 'EMERGENCY_COORDINATION_OFFICER'].some((r) => roles.includes(r))) {
    if (!user.scopeState || !target.state) return true;
    return norm(user.scopeState) === norm(target.state);
  }

  if (['DISTRICT_MHO', 'DISTRICT_HEALTH_ADMIN'].some((r) => roles.includes(r))) {
    if (user.scopeState && target.state && norm(user.scopeState) !== norm(target.state)) return false;
    if (user.scopeDistrict && target.district && norm(user.scopeDistrict) !== norm(target.district)) return false;
    return true;
  }

  if (roles.includes('MANDAL_HEALTH_OFFICER')) {
    if (user.scopeState && target.state && norm(user.scopeState) !== norm(target.state)) return false;
    if (user.scopeDistrict && target.district && norm(user.scopeDistrict) !== norm(target.district)) return false;
    if (user.scopeMandal && target.mandal && norm(user.scopeMandal) !== norm(target.mandal)) return false;
    return true;
  }

  if (['PHC_MEDICAL_OFFICER', 'CHC_MEDICAL_OFFICER', 'ASHA_WORKER', 'ANM_WORKER'].some((r) => roles.includes(r))) {
    if (user.scopeState && target.state && norm(user.scopeState) !== norm(target.state)) return false;
    if (user.scopeDistrict && target.district && norm(user.scopeDistrict) !== norm(target.district)) return false;
    if (user.scopeMandal && target.mandal && norm(user.scopeMandal) !== norm(target.mandal)) return false;
    if (user.scopeFacilityId && target.facilityId && user.scopeFacilityId !== target.facilityId) return false;
    return true;
  }

  return false;
}
