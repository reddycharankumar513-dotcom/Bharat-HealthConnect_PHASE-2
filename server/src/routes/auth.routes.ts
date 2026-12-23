import { Router, Response } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db, sendRouteError } from '../db.js';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth.js';
import { getFirebaseAuth, isFirebaseAdminConfigured } from '../services/firebaseAdmin.js';
import { generateUniqueId } from '../services/uniqueIdService.js';
import {
  getPermissionsForRole,
  getRedirectUrlForRole,
  REGISTERABLE_PROVIDER_MAP,
  ROLE_MATRIX
} from '../config/rbac.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'bharat_healthconnect_secure_jwt_token_secret_2026_innovation';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

async function loadRoleOrgContext(user: Record<string, any>) {
  let extraRoles: string[] = [];
  try {
    extraRoles = user.additionalRoles ? JSON.parse(user.additionalRoles) : [];
  } catch {
    extraRoles = [];
  }
  const roleSet = new Set([user.role, ...extraRoles].filter(Boolean));
  const [organization, doctorProfile, hospitalStaff, pharmacistProfile, labStaff, supplier] = await Promise.all([
    user.organizationId
      ? db.organization.findUnique({ where: { id: user.organizationId } })
      : Promise.resolve(null),
    roleSet.has('DOCTOR') ? db.doctorProfile.findUnique({ where: { userId: user.id } }) : Promise.resolve(null),
    ['HOSPITAL_ADMIN', 'RECEPTIONIST', 'NURSE', 'HOSPITAL_STAFF'].some((r) => roleSet.has(r))
      ? db.hospitalStaff.findUnique({ where: { userId: user.id } })
      : Promise.resolve(null),
    ['PHARMACIST', 'PHARMACY_ADMIN'].some((r) => roleSet.has(r))
      ? db.pharmacistProfile.findUnique({ where: { userId: user.id } })
      : Promise.resolve(null),
    ['LAB_ADMIN', 'LAB_TECH'].some((r) => roleSet.has(r))
      ? db.laboratoryStaff.findUnique({ where: { userId: user.id } })
      : Promise.resolve(null),
    roleSet.has('SUPPLIER') ? db.supplier.findUnique({ where: { userId: user.id } }) : Promise.resolve(null)
  ]);

  return {
    hospitalId: hospitalStaff?.hospitalId || doctorProfile?.hospitalId || organization?.hospitalId || null,
    pharmacyId: pharmacistProfile?.pharmacyId || organization?.pharmacyId || null,
    laboratoryId: labStaff?.laboratoryId || organization?.laboratoryId || null,
    supplierId: supplier?.id || organization?.supplierId || null
  };
}

// POST /api/auth/login
router.post('/login', async (req, res): Promise<void> => {
  const { identifier, password, rememberMe } = req.body;

  if (!identifier || !password) {
    res.status(400).json({ success: false, message: 'Email or phone and password are required.' });
    return;
  }

  try {
    const cleanIdentifier = identifier.trim();
    const user = cleanIdentifier.includes('@')
      ? await db.user.findUnique({ where: { email: cleanIdentifier.toLowerCase() } })
      : await db.user.findFirst({ where: { phone: cleanIdentifier } });

    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid credentials. User not found.' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      await db.auditLog.create({
        data: {
          userId: user.id,
          userRole: user.role,
          action: 'LOGIN_FAILED',
          resource: 'User',
          resourceId: user.id,
          ipAddress: req.ip,
          details: JSON.stringify({ email: user.email, reason: 'Incorrect password' })
        }
      });
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    if (user.status === 'PENDING_VERIFICATION') {
      res.status(403).json({
        success: false,
        message: 'Your healthcare provider registration is pending verification by the Central Administrator. You will receive an SMS and email upon review.'
      });
      return;
    }

    if (user.status === 'SUSPENDED' || user.status === 'DEACTIVATED') {
      res.status(403).json({ success: false, message: 'This account has been suspended or deactivated by administration.' });
      return;
    }

    // Create revocable session
    const tokenId = crypto.randomUUID();
    const ttlDays = rememberMe ? 30 : 7;
    const expiresAt = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000);

    await db.userSession.create({
      data: {
        userId: user.id,
        tokenId,
        ipAddress: req.ip || null,
        userAgent: req.headers['user-agent']?.slice(0, 250) || null,
        expiresAt
      }
    });

    await db.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    // Generate JWT with session id
    const token = jwt.sign(
      { id: user.id, sid: tokenId, email: user.email, role: user.role, fullName: user.fullName },
      JWT_SECRET,
      { expiresIn: (rememberMe ? '30d' : JWT_EXPIRES_IN) as any }
    );

    // Audit Log
    await db.auditLog.create({
      data: {
        userId: user.id,
        userRole: user.role,
        action: 'LOGIN',
        resource: 'User',
        resourceId: user.id,
        ipAddress: req.ip,
        details: JSON.stringify({ email: user.email, role: user.role, sessionId: tokenId, timestamp: new Date() })
      }
    });

    const redirectUrl = getRedirectUrlForRole(user.role);
    const permissions = getPermissionsForRole(user.role);
    const { hospitalId, pharmacyId, laboratoryId, supplierId } = await loadRoleOrgContext(user);

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      redirectUrl,
      permissions,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        city: user.city,
        state: user.state,
        abhaId: user.abhaId,
        avatarUrl: user.avatarUrl,
        organizationId: user.organizationId,
        hospitalId,
        pharmacyId,
        laboratoryId,
        supplierId,
        scopeState: user.scopeState || user.state || null,
        scopeDistrict: user.scopeDistrict || user.city || null,
        scopeMandal: user.scopeMandal || null,
        scopeVillage: user.scopeVillage || null,
        scopeFacilityId: user.scopeFacilityId || null,
        jurisdictionLevel: user.jurisdictionLevel || null
      }
    });
  } catch (error: any) {
    console.error('Login error:', error?.message || error);
    sendRouteError(res, error, 'Internal server error during login.');
  }
});

// POST /api/auth/firebase-session - Exchange Firebase ID Token (Email/Password or Google Sign-In) for verified session
router.post('/firebase-session', async (req, res): Promise<void> => {
  const { idToken } = req.body || {};
  if (!idToken || typeof idToken !== 'string') {
    res.status(400).json({ success: false, message: 'Firebase idToken is required.' });
    return;
  }

  const fbAuth = getFirebaseAuth();
  if (!fbAuth) {
    res.status(503).json({
      success: false,
      message: 'Firebase Authentication Admin SDK is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY.',
    });
    return;
  }

  let decoded: any;
  try {
    decoded = await fbAuth.verifyIdToken(idToken, true);
  } catch (tokenErr) {
    console.error('Firebase ID token verification failed:', tokenErr);
    res.status(401).json({ success: false, message: 'Invalid or expired Firebase ID token.' });
    return;
  }

  try {
    const emailClean = (decoded.email || '').trim().toLowerCase();

    let user = await db.user.findUnique({ where: { id: decoded.uid } });
    if (!user && emailClean) {
      user = await db.user.findUnique({ where: { email: emailClean } });
    }

    // Auto-provision Google / Email-verified Firebase user strictly as PATIENT (prevent self-elevation)
    if (!user) {
      if (!emailClean) {
        res.status(400).json({ success: false, message: 'Verified email is required to provision user profile.' });
        return;
      }
      const patientCode = await generateUniqueId('PATIENT');
      user = await db.user.create({
        data: {
          id: decoded.uid,
          email: emailClean,
          fullName: decoded.name || emailClean.split('@')[0],
          passwordHash: 'FIREBASE_AUTH_MANAGED',
          role: 'PATIENT',
          status: 'ACTIVE',
          avatarUrl: decoded.picture || null,
          abhaId: `ABHA-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
          patientProfile: {
            create: {
              patientCode,
              preferredLanguage: 'en',
            },
          },
        },
      });
    }

    if (user.status === 'PENDING_VERIFICATION') {
      res.status(403).json({
        success: false,
        message: 'Provider account is pending verification by the Central Administrator.',
      });
      return;
    }
    if (user.status === 'SUSPENDED' || user.status === 'DEACTIVATED') {
      res.status(403).json({ success: false, message: 'Account suspended or deactivated.' });
      return;
    }

    await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    await db.auditLog.create({
      data: {
        userId: user.id,
        userRole: user.role,
        action: 'FIREBASE_LOGIN',
        resource: 'User',
        resourceId: user.id,
        ipAddress: req.ip,
        details: JSON.stringify({ provider: decoded.firebase?.sign_in_provider || 'firebase', uid: decoded.uid }),
      },
    });

    const { hospitalId, pharmacyId, laboratoryId, supplierId } = await loadRoleOrgContext(user);

    res.json({
      success: true,
      token: idToken,
      redirectUrl: getRedirectUrlForRole(user.role),
      permissions: getPermissionsForRole(user.role),
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        city: user.city,
        state: user.state,
        abhaId: user.abhaId,
        avatarUrl: user.avatarUrl,
        organizationId: user.organizationId,
        hospitalId,
        pharmacyId,
        laboratoryId,
        supplierId,
      },
    });
  } catch (error: any) {
    console.error('Firebase session error:', error?.message || error);
    sendRouteError(res, error, 'Failed to establish user session.');
  }
});

// POST /api/auth/register
router.post('/register', async (req, res): Promise<void> => {
  const {
    accountType, // 'patient' | 'provider'
    fullName,
    email,
    phone,
    password,
    city,
    state,
    requestedRole, // Explicitly rejected if user attempts privileged escalation on patient signup
    providerType,
    organizationName,
    licenseNumber,
    address
  } = req.body;

  if (!fullName || !email || !password) {
    res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    return;
  }

  if (password.length < 8) {
    res.status(400).json({ success: false, message: 'Password must be at least 8 characters long.' });
    return;
  }

  // Prevent privilege escalation during ordinary registration
  if (requestedRole && requestedRole !== 'PATIENT') {
    res.status(403).json({
      success: false,
      message: 'Privileged roles cannot be selected during registration. Provider onboarding requires administrative verification.'
    });
    return;
  }

  try {
    const existing = await db.user.findFirst({
      where: {
        OR: [
          { email: email.trim().toLowerCase() },
          ...(phone ? [{ phone: phone.trim() }] : [])
        ]
      }
    });

    if (existing) {
      res.status(409).json({ success: false, message: 'An account with this email or phone number already exists.' });
      return;
    }

    const fbAuth = getFirebaseAuth();
    let firebaseUid: string | undefined;
    if (fbAuth) {
      try {
        const fbRecord = await fbAuth.createUser({
          email: email.trim().toLowerCase(),
          password,
          displayName: fullName,
        });
        firebaseUid = fbRecord.uid;
      } catch {
        // Fallback if Firebase Auth already has email or emulator unavailable
      }
    }

    const passwordHash = firebaseUid ? 'FIREBASE_AUTH_MANAGED' : await bcrypt.hash(password, 10);

    if (accountType === 'provider') {
      const mappedRole = REGISTERABLE_PROVIDER_MAP[providerType];
      if (!mappedRole) {
        res.status(400).json({
          success: false,
          message: 'Invalid provider type selected. Allowed: Doctor, Hospital, Pharmacy, Diagnostic Lab, Supplier, Ambulance Service, Blood Bank, Insurance Provider.'
        });
        return;
      }

      if (!licenseNumber || !organizationName) {
        res.status(400).json({
          success: false,
          message: 'Organization name and government registration/license number are required for provider verification.'
        });
        return;
      }

      const orgTypeMap: Record<string, string> = {
        DOCTOR: 'HOSPITAL',
        HOSPITAL_ADMIN: 'HOSPITAL',
        PHARMACY_ADMIN: 'PHARMACY',
        PHARMACIST: 'PHARMACY',
        LAB_ADMIN: 'LABORATORY',
        SUPPLIER: 'SUPPLIER',
        AMBULANCE_OPERATOR: 'AMBULANCE_ORG',
        BLOOD_BANK_ADMIN: 'BLOOD_BANK',
        INSURANCE_ADMIN: 'INSURANCE_PROVIDER'
      };

      const org = await db.organization.create({
        data: {
          name: organizationName,
          type: orgTypeMap[mappedRole] || 'HOSPITAL',
          registrationCode: `ORG-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`,
          licenseNumber,
          verificationStatus: 'PENDING',
          city: city || 'Hyderabad',
          state: state || 'Telangana',
          address: address || '',
          phone: phone?.trim(),
          email: email.trim().toLowerCase(),
          isActive: false
        }
      });

      const newUser = await db.user.create({
        data: {
          ...(firebaseUid ? { id: firebaseUid } : {}),
          fullName,
          email: email.trim().toLowerCase(),
          phone: phone?.trim(),
          passwordHash,
          role: mappedRole,
          status: 'PENDING_VERIFICATION', // Providers always require Central Admin approval
          organizationId: org.id,
          city: city || 'Hyderabad',
          state: state || 'Telangana'
        }
      });

      await db.auditLog.create({
        data: {
          userId: newUser.id,
          userRole: newUser.role,
          action: 'PROVIDER_REGISTER',
          resource: 'User',
          resourceId: newUser.id,
          details: JSON.stringify({ providerType, organizationId: org.id, organizationName, licenseNumber, status: 'PENDING_VERIFICATION' })
        }
      });

      res.status(201).json({
        success: true,
        isPending: true,
        message: 'Healthcare provider application registered successfully. It is currently under review by the Central Administrator.'
      });
      return;
    }

    // Patient Registration (Always forced to role PATIENT, immediately active)
    const patientCode = await generateUniqueId('PATIENT');
    const newUser = await db.user.create({
      data: {
        ...(firebaseUid ? { id: firebaseUid } : {}),
        fullName,
        email: email.trim().toLowerCase(),
        phone: phone?.trim(),
        passwordHash,
        role: 'PATIENT',
        status: 'ACTIVE',
        city: city || 'Hyderabad',
        state: state || 'Telangana',
        abhaId: `ABHA-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
        patientProfile: {
          create: {
            patientCode,
            address: address || '',
            preferredLanguage: 'en'
          }
        }
      }
    });

    const tokenId = crypto.randomUUID();
    await db.userSession.create({
      data: {
        userId: newUser.id,
        tokenId,
        ipAddress: req.ip || null,
        userAgent: req.headers['user-agent']?.slice(0, 250) || null,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });

    const token = jwt.sign(
      { id: newUser.id, sid: tokenId, email: newUser.email, role: newUser.role, fullName: newUser.fullName },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN as any }
    );

    res.status(201).json({
      success: true,
      isPending: false,
      message: 'Patient account created successfully.',
      token,
      redirectUrl: '/patient',
      permissions: getPermissionsForRole(newUser.role),
      user: {
        id: newUser.id,
        fullName: newUser.fullName,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        abhaId: newUser.abhaId
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Internal server error during registration.' });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const user = await db.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        phone: true,
        fullName: true,
        role: true,
        status: true,
        avatarUrl: true,
        city: true,
        state: true,
        abhaId: true,
        organizationId: true,
        branchId: true,
        scopeState: true,
        scopeDistrict: true,
        scopeMandal: true,
        scopeVillage: true,
        scopeFacilityId: true,
        jurisdictionLevel: true
      }
    });

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    const [organization, patientProfile] = await Promise.all([
      user.organizationId
        ? db.organization.findUnique({ where: { id: user.organizationId } })
        : Promise.resolve(null),
      user.role === 'PATIENT'
        ? db.patientProfile.findUnique({ where: { userId: user.id } })
        : Promise.resolve(null)
    ]);

    res.json({
      success: true,
      user: {
        ...user,
        organization,
        patientProfile,
        hospitalId: req.user!.hospitalId,
        pharmacyId: req.user!.pharmacyId,
        laboratoryId: req.user!.laboratoryId,
        supplierId: req.user!.supplierId,
        scopeState: user.scopeState || req.user!.scopeState || user.state || null,
        scopeDistrict: user.scopeDistrict || req.user!.scopeDistrict || user.city || null,
        scopeMandal: user.scopeMandal || req.user!.scopeMandal || null,
        scopeVillage: user.scopeVillage || req.user!.scopeVillage || null,
        scopeFacilityId: user.scopeFacilityId || req.user!.scopeFacilityId || null,
        jurisdictionLevel: user.jurisdictionLevel || req.user!.jurisdictionLevel || null
      },
      permissions: req.user!.permissions,
      redirectUrl: getRedirectUrlForRole(user.role)
    });
  } catch (error) {
    sendRouteError(res, error, 'Failed to retrieve user profile.');
  }
});

// GET /api/auth/roles - Public role metadata catalog (non-sensitive)
router.get('/roles', (_req, res: Response) => {
  res.json({
    success: true,
    roles: Object.values(ROLE_MATRIX).map(r => ({
      code: r.code,
      name: r.name,
      description: r.description,
      frontendRole: r.frontendRole,
      redirectUrl: r.redirectUrl
    }))
  });
});

// POST /api/auth/logout - Revoke current session
router.post('/logout', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (req.user?.sessionId) {
      await db.userSession.updateMany({
        where: { tokenId: req.user.sessionId, userId: req.user.id },
        data: { isRevoked: true }
      });
    }
    const fbAuth = getFirebaseAuth();
    if (fbAuth && req.user?.id) {
      try {
        await fbAuth.revokeRefreshTokens(req.user.id);
      } catch {
        // Ignore if session wasn't a Firebase UID user
      }
    }
    await db.auditLog.create({
      data: {
        userId: req.user!.id,
        userRole: req.user!.role,
        action: 'LOGOUT',
        resource: 'UserSession',
        resourceId: req.user!.sessionId || req.user!.id
      }
    });
    res.json({ success: true, message: 'Signed out and session revoked.' });
  } catch (error: any) {
    sendRouteError(res, error, 'Failed to sign out.');
  }
});

// GET /api/auth/sessions - List active sessions for authenticated user
router.get('/sessions', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const sessions = await db.userSession.findMany({
      where: { userId: req.user!.id, isRevoked: false, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
      select: { id: true, tokenId: true, ipAddress: true, userAgent: true, expiresAt: true, createdAt: true }
    });
    res.json({ success: true, sessions, currentSessionId: req.user!.sessionId });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve sessions.' });
  }
});

// POST /api/auth/sessions/revoke-all - Revoke all active sessions for user
router.post('/sessions/revoke-all', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    await db.userSession.updateMany({
      where: { userId: req.user!.id },
      data: { isRevoked: true }
    });
    res.json({ success: true, message: 'All active sessions have been revoked.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to revoke sessions.' });
  }
});

// POST /api/auth/forgot-password - Create cryptographic PasswordResetToken
router.post('/forgot-password', async (req, res): Promise<void> => {
  const { email } = req.body;
  const genericMsg = 'If an account exists with this email address, a secure password reset token has been generated.';

  if (!email || typeof email !== 'string') {
    res.status(400).json({ success: false, message: 'Valid email address is required.' });
    return;
  }

  try {
    const user = await db.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    let demoResetToken: string | undefined;

    if (user) {
      const rawToken = crypto.randomBytes(24).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

      await db.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt: new Date(Date.now() + 30 * 60 * 1000)
        }
      });

      await db.auditLog.create({
        data: {
          userId: user.id,
          userRole: user.role,
          action: 'PASSWORD_RESET_REQUEST',
          resource: 'User',
          resourceId: user.id
        }
      });

      // Only expose demo reset token preview when SMTP email delivery is not configured and not in strict production
      if (!process.env.SMTP_HOST && process.env.NODE_ENV !== 'production') {
        demoResetToken = rawToken;
      }
    }

    res.json({
      success: true,
      message: genericMsg,
      deliveryMode: process.env.SMTP_HOST ? 'EMAIL_DISPATCHED' : 'DEMO_SIMULATION_AWAITING_SMTP',
      ...(demoResetToken ? { demoResetToken } : {})
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to initiate password reset.' });
  }
});

// POST /api/auth/reset-password - Verify cryptographic token, update password, revoke sessions
router.post('/reset-password', async (req, res): Promise<void> => {
  const { token, newPassword } = req.body;

  if (!token || typeof token !== 'string') {
    res.status(400).json({ success: false, message: 'Reset token is required.' });
    return;
  }

  if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 8) {
    res.status(400).json({ success: false, message: 'New password must be at least 8 characters long.' });
    return;
  }

  try {
    const tokenHash = crypto.createHash('sha256').update(token.trim()).digest('hex');
    const resetRecord = await db.passwordResetToken.findUnique({
      where: { tokenHash }
    });

    if (!resetRecord || resetRecord.usedAt || resetRecord.expiresAt < new Date()) {
      res.status(400).json({ success: false, message: 'Invalid or expired password reset token.' });
      return;
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await db.$transaction([
      db.user.update({
        where: { id: resetRecord.userId },
        data: { passwordHash }
      }),
      db.passwordResetToken.update({
        where: { id: resetRecord.id },
        data: { usedAt: new Date() }
      }),
      db.userSession.updateMany({
        where: { userId: resetRecord.userId },
        data: { isRevoked: true }
      }),
      db.auditLog.create({
        data: {
          userId: resetRecord.userId,
          action: 'PASSWORD_RESET_COMPLETED',
          resource: 'User',
          resourceId: resetRecord.userId
        }
      })
    ]);

    res.json({
      success: true,
      message: 'Password has been reset successfully and existing sessions were signed out. Please sign in with your new credentials.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to reset password.' });
  }
});

export default router;
