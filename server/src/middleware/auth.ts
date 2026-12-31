import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest, PermissionKey, UserRole } from '../types';
import { dbStore } from '../config/supabase';
import { accountCredential } from '../services/portalCredentials';
import { readSession, sessionVersion } from '../services/portalSession';
import { env } from '../config/env';

const DEFAULT_ADMIN_PERMS: PermissionKey[] = [
  'students.view',
  'attendance.view',
  'attendance.mark',
  'fees.view',
  'fees.manage',
  'payments.record',
  'sms.send'
];

export const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const token = readSession(req, ['admin', 'staff']);

    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as {
      userId?: string;
      email?: string;
      fullName?: string;
      schoolId?: string;
      role?: UserRole;
      permissions?: PermissionKey[];
      isAgent?: boolean;
      version?: string;
    };

    // Authorized PSSR Agent scoped to a specific school portal
    if (decoded.isAgent) {
      const headerSchoolId = req.headers['x-school-id'] as string | undefined;
      const requestedSchoolId = decoded.schoolId || headerSchoolId || '';
      const targetSchool = requestedSchoolId
        ? dbStore.schools.find(
            s => s.id === requestedSchoolId || (s.schoolCode || s.school_code || '').toUpperCase() === requestedSchoolId.toUpperCase()
          )
        : null;

      if (!targetSchool) {
        return res.status(403).json({ success: false, message: 'No target school selected for agent session' });
      }

      req.user = {
        userId: decoded.userId || 'agent-001',
        email: decoded.email || 'agent@pssr.com',
        fullName: decoded.fullName || 'PSSR Authorized Agent',
        schoolId: targetSchool.id,
        role: 'admin',
        permissions: DEFAULT_ADMIN_PERMS
      };
      req.schoolId = targetSchool.id;
      return next();
    }

    if (!decoded.userId || !decoded.schoolId) {
      return res.status(401).json({ success: false, message: 'Invalid session token' });
    }

    const profile = dbStore.profiles.find(p => p.id === decoded.userId);
    const member = dbStore.schoolMembers.find(
      sm =>
        (sm.user_id === decoded.userId || sm.userId === decoded.userId) &&
        (sm.school_id === decoded.schoolId || sm.schoolId === decoded.schoolId)
    );

    if (!profile || !member || (member.status && member.status !== 'active')) {
      return res.status(401).json({ success: false, message: 'User session is no longer active' });
    }

    const schoolId = member.school_id || member.schoolId || decoded.schoolId;
    const role: UserRole = (member.role as UserRole) || decoded.role || 'staff';
    if (decoded.version) {
      const credential = await accountCredential(profile, role);
      if (!credential || sessionVersion(credential) !== decoded.version ||
          (role === 'admin') !== (decoded.role === 'admin')) {
        return res.status(401).json({ success: false, message: 'Please sign in again.' });
      }
    }

    const staffPerms = dbStore.staffPermissions
      .filter(sp => (sp.user_id === profile.id || sp.userId === profile.id) && (sp.school_id === schoolId || sp.schoolId === schoolId))
      .map(sp => (sp.permission_key || sp.permissionKey) as PermissionKey);

    req.user = {
      userId: profile.id,
      email: profile.email || decoded.email || '',
      fullName: profile.full_name || decoded.fullName || 'School User',
      schoolId,
      role,
      permissions: role === 'admin' ? DEFAULT_ADMIN_PERMS : staffPerms
    };
    req.schoolId = schoolId;

    return next();
  } catch (error) {
    if (!(error instanceof jwt.JsonWebTokenError)) return next(error);
    return res.status(401).json({ success: false, message: 'Invalid or expired authentication token' });
  }
};
