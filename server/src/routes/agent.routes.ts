import { Router, Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import jwt from 'jsonwebtoken';
import { AuthService, hashPassword, verifyPassword } from '../services/auth.service';
import { dbStore, supabaseAdmin } from '../config/supabase';
import { env, localOnly } from '../config/env';
import { savePortalHash } from '../services/portalCredentials';
import { readSession, sendSession, sessionVersion, signSession } from '../services/portalSession';
import { updateEnquirySchema } from '../validators/enquiry.validator';

const router = Router();
const AGENT_AUTH_FILE = path.resolve(__dirname, '../../agent_auth.json');
const AGENT_SUPABASE_ID = '00000000-0000-0000-0000-0000000000a1';

const loadAgentPasswordHash = async (): Promise<string> => {
  try {
    if (fs.existsSync(AGENT_AUTH_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(AGENT_AUTH_FILE, 'utf-8'));
      if (parsed?.passwordHash) return parsed.passwordHash;
    }
  } catch {
    // Ignore file read errors
  }
  try {
    const { data } = await supabaseAdmin
      .from('profiles')
      .select('phone')
      .eq('id', AGENT_SUPABASE_ID)
      .maybeSingle();
    if (data?.phone && String(data.phone).startsWith('scrypt:')) {
      return String(data.phone);
    }
  } catch {
    // Ignore Supabase lookup errors and fall back to env
  }
  return env.AGENT_PASSWORD;
};

const saveAgentPasswordHash = async (passwordHash: string) => {
  try {
    fs.writeFileSync(AGENT_AUTH_FILE, JSON.stringify({ passwordHash, updatedAt: new Date().toISOString() }, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Failed to persist agent password hash to disk:', err);
  }
  try {
    await supabaseAdmin.from('profiles').upsert([{
      id: AGENT_SUPABASE_ID,
      auth_user_id: AGENT_SUPABASE_ID,
      full_name: 'PSSR Authorized Agent',
      email: 'agent@pssr.com',
      phone: passwordHash
    }], { onConflict: 'id' });
  } catch (err) {
    console.warn('[Supabase Agent Password Sync Warning]', err);
  }
};

const requireAgentAuth = async (req: Request, res: Response, next: NextFunction) => {
  const token = readSession(req, ['agent']);
  if (!token) {
    return res.status(401).json({ success: false, message: 'Unauthorized Agent access.' });
  }
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { isAgent?: boolean; version?: string; schoolId?: string };
    if (!decoded?.isAgent || decoded.schoolId ||
        (decoded.version && decoded.version !== sessionVersion(await loadAgentPasswordHash()))) {
      return res.status(401).json({ success: false, message: 'Unauthorized Agent access.' });
    }
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired Agent session.' });
  }
};

// POST /api/agent/login (Agent Sign In)
export const isAgentLogin = (id: string) => ['agent@pssr.com', 'agent@schoolos.com', 'agent'].includes(id.trim().toLowerCase());

export async function loginAgent(req: Request, res: Response) {
  const { email, password } = req.body;
  const target = (email || '').trim().toLowerCase();
  const storedSecret = await loadAgentPasswordHash();

  if (
    isAgentLogin(target) &&
    typeof password === 'string' &&
    verifyPassword(password, storedSecret)
  ) {
    const agentUser = {
      id: 'agent-001',
      email: 'agent@pssr.com',
      fullName: 'PSSR Authorized Agent',
      role: 'agent'
    };
    const remember = req.body.remember === true;
    const token = signSession(
      { isAgent: true, userId: agentUser.id, email: agentUser.email, fullName: agentUser.fullName, role: 'agent' },
      storedSecret, remember
    );
    return res.json({
      success: true,
      ...sendSession(res, 'agent', token, remember),
      agent: agentUser
    });
  }

  // Reject all other user credentials or outdated passwords with generic message
  res.status(401).json({ success: false, message: 'Invalid Email or Password.' });
}

router.post('/login', loginAgent);
router.get('/me', requireAgentAuth, (_req, res) => res.json({ success: true }));

// POST /api/agent/change-password (Edit Agent Password)
router.post('/change-password', requireAgentAuth, async (req, res) => {
  const { newPassword } = req.body;

  if (!newPassword || newPassword.trim().length < 6) {
    return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long.' });
  }

  const passwordHash = hashPassword(newPassword.trim());
  await saveAgentPasswordHash(passwordHash);

  return res.json({
    success: true,
    message: '🎉 Agent password updated and saved securely!'
  });
});

// GET /api/agent/schools (List all provisioned tenant schools)
router.get('/schools', requireAgentAuth, (req, res) => {
  const schools = dbStore.schools.map(s => {
    const adminMember = dbStore.schoolMembers.find(sm => sm.school_id === s.id && sm.role === 'admin');
    const adminProfile = dbStore.profiles.find(p => p.id === adminMember?.user_id);
    const studentCount = dbStore.students.filter(st => (st.schoolId === s.id || st.school_id === s.id) && !st.isArchived).length;
    const staffCount = dbStore.schoolMembers.filter(sm => (sm.school_id === s.id || sm.schoolId === s.id) && (sm.role === 'staff' || sm.role === 'teacher')).length;
    const userCount = dbStore.schoolMembers.filter(sm => sm.school_id === s.id || sm.schoolId === s.id).length;

    return {
      id: s.id,
      name: s.name,
      schoolCode: s.schoolCode || s.school_code || 'SCH',
      address: s.address,
      city: s.city || 'N/A',
      state: s.state || 'N/A',
      phone: s.phone,
      email: s.email,
      logoUrl: s.logoUrl || s.logo_url || '',
      adminName: adminProfile?.full_name || adminProfile?.fullName || 'Admin',
      adminEmail: adminProfile?.email || s.email,
      studentCount,
      staffCount,
      userCount,
      registeredAt: s.createdAt || '2026-06-01',
      status: 'Active License'
    };
  });

  res.json({ success: true, data: schools });
});

// POST /api/agent/schools/:schoolId/access (Enter any school's Admin Portal with full edit permissions)
router.post('/schools/:schoolId/access', requireAgentAuth, (req, res) => {
  const { schoolId } = req.params;
  const targetSchool = dbStore.schools.find(
    (s) =>
      s.id === schoolId ||
      (s.schoolCode || s.school_code || '').toUpperCase() === schoolId.toUpperCase()
  );

  if (!targetSchool) {
    return res.status(404).json({ success: false, message: 'School not found.' });
  }

  const normalizedSchool = {
    ...targetSchool,
    schoolCode: targetSchool.schoolCode || targetSchool.school_code || 'SCH',
    logoUrl: targetSchool.logoUrl || targetSchool.logo_url || '',
    logo_url: targetSchool.logoUrl || targetSchool.logo_url || '',
    attendanceCutoffTime: targetSchool.attendanceCutoffTime || targetSchool.attendance_cutoff_time || '10:30',
    attendanceSmsEnabled:
      targetSchool.attendanceSmsEnabled !== undefined
        ? targetSchool.attendanceSmsEnabled
        : (targetSchool.attendance_sms_enabled ?? true),
    defaultCurrency: targetSchool.defaultCurrency || targetSchool.default_currency || 'INR'
  };

  const defaultPerms = [
    'students.view',
    'attendance.view',
    'attendance.mark',
    'fees.view',
    'fees.manage',
    'payments.record',
    'sms.send'
  ];

  const token = jwt.sign(
    {
      isAgent: true,
      userId: 'agent-001',
      email: 'agent@pssr.com',
      fullName: 'PSSR Authorized Agent',
      schoolId: targetSchool.id,
      role: 'admin',
      permissions: defaultPerms
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
  );

  return res.json({
    success: true,
    token,
    user: {
      userId: 'agent-001',
      email: 'agent@pssr.com',
      fullName: 'PSSR Authorized Agent',
      schoolId: targetSchool.id,
      role: 'admin',
      permissions: defaultPerms
    },
    school: normalizedSchool
  });
});

// GET /api/agent/schools/:schoolId/users (List all Admin & Staff users for a school)
router.get('/schools/:schoolId/users', requireAgentAuth, (req, res) => {
  const { schoolId } = req.params;
  const targetSchool = dbStore.schools.find(
    (s) =>
      s.id === schoolId ||
      (s.schoolCode || s.school_code || '').toUpperCase() === schoolId.toUpperCase()
  );

  if (!targetSchool) {
    return res.status(404).json({ success: false, message: 'School not found.' });
  }

  const members = dbStore.schoolMembers.filter(
    (sm) => sm.school_id === targetSchool.id || sm.schoolId === targetSchool.id
  );

  const users = members.map((m) => {
    const uid = m.user_id || m.userId;
    const profile = dbStore.profiles.find((p) => p.id === uid);
    const staffDetail = dbStore.staffProfiles.find(
      (sp) =>
        (sp.user_id === uid || sp.userId === uid) &&
        (sp.school_id === targetSchool.id || sp.schoolId === targetSchool.id)
    );
    const perms = dbStore.staffPermissions
      .filter(
        (sp) =>
          (sp.user_id === uid || sp.userId === uid) &&
          (sp.school_id === targetSchool.id || sp.schoolId === targetSchool.id)
      )
      .map((sp) => sp.permission_key || sp.permissionKey);

    return {
      userId: uid,
      fullName: profile?.full_name || profile?.fullName || staffDetail?.fullName || 'School User',
      email: profile?.email || staffDetail?.email || '',
      phone: profile?.phone || staffDetail?.phone || '',
      role: m.role === 'admin' ? 'admin' : m.role === 'teacher' ? 'teacher' : 'staff',
      status: m.status === 'inactive' ? 'inactive' : 'active',
      designation:
        staffDetail?.designation || (m.role === 'admin' ? 'School Administrator' : 'Teacher'),
      employeeId: staffDetail?.employeeId || staffDetail?.employee_id || null,
      permissions: perms,
      createdAt: profile?.created_at || profile?.createdAt || staffDetail?.createdAt || null
    };
  });

  return res.json({
    success: true,
    school: {
      id: targetSchool.id,
      name: targetSchool.name,
      schoolCode: targetSchool.schoolCode || targetSchool.school_code || 'SCH'
    },
    data: users
  });
});

// POST /api/agent/schools/:schoolId/users (Create Admin or Staff user for any school)
router.post('/schools/:schoolId/users', requireAgentAuth, async (req, res) => {
  const { schoolId } = req.params;
  const targetSchool = dbStore.schools.find(
    (s) =>
      s.id === schoolId ||
      (s.schoolCode || s.school_code || '').toUpperCase() === schoolId.toUpperCase()
  );

  if (!targetSchool) {
    return res.status(404).json({ success: false, message: 'School not found.' });
  }

  const fullName = String(req.body.fullName || '').trim();
  const email = String(req.body.email || '').trim();
  const phone = String(req.body.phone || '').trim();
  const password = String(req.body.password || '');
  const rawRole = String(req.body.role || 'staff').trim().toLowerCase();
  const role: 'admin' | 'staff' = rawRole === 'admin' ? 'admin' : 'staff';
  const designation = String(
    req.body.designation || (role === 'admin' ? 'School Administrator' : 'Teacher')
  ).trim();

  if (fullName.length < 2) {
    return res.status(400).json({ success: false, message: 'Full name must be at least 2 characters.' });
  }
  if (email.length < 3) {
    return res.status(400).json({ success: false, message: 'Login email / ID must be at least 3 characters.' });
  }
  if (password.trim().length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
  }

  const duplicate = dbStore.profiles.find(
    (p) => p.email && p.email.trim().toLowerCase() === email.toLowerCase()
  );
  if (duplicate) {
    return res.status(409).json({
      success: false,
      message: 'A user with this email / login ID already exists.'
    });
  }

  const userId = crypto.randomUUID();
  const nowIso = new Date().toISOString();
  const hashedPassword = hashPassword(password);
  const membershipId = crypto.randomUUID();
  if (!localOnly) {
    await supabaseAdmin.from('profiles').insert({
      id: userId, auth_user_id: userId, full_name: fullName, email, phone
    }).throwOnError();
    await savePortalHash(userId, hashedPassword, 'create');
    await supabaseAdmin.from('school_members').insert({
      id: membershipId, school_id: targetSchool.id, user_id: userId, role, status: 'active'
    }).throwOnError();
  }

  dbStore.profiles.push({
    id: userId,
    auth_user_id: userId,
    authUserId: userId,
    full_name: fullName,
    fullName,
    email,
    phone,
    ...(localOnly ? { password: hashedPassword } : {}),
    role,
    created_at: nowIso,
    createdAt: nowIso
  });

  dbStore.schoolMembers.push({
    id: membershipId,
    school_id: targetSchool.id,
    schoolId: targetSchool.id,
    user_id: userId,
    userId,
    role,
    status: 'active'
  });

  if (role === 'staff') {
    const codePrefix = (targetSchool.schoolCode || targetSchool.school_code || 'SCH').toUpperCase();
    const empId = String(
      req.body.employeeId || `${codePrefix}-STF-${Math.floor(1000 + Math.random() * 9000)}`
    ).trim();

    dbStore.staffProfiles.push({
      id: crypto.randomUUID(),
      school_id: targetSchool.id,
      schoolId: targetSchool.id,
      user_id: userId,
      userId,
      employeeId: empId,
      employee_id: empId,
      fullName,
      full_name: fullName,
      email,
      phone,
      designation,
      status: 'active',
      createdAt: nowIso
    });

    const staffPerms: string[] = Array.isArray(req.body.permissions) && req.body.permissions.length > 0
      ? req.body.permissions
      : ['students.view', 'attendance.view', 'attendance.mark', 'fees.view', 'payments.record'];

    staffPerms.forEach((permKey) => {
      dbStore.staffPermissions.push({
        id: crypto.randomUUID(),
        school_id: targetSchool.id,
        schoolId: targetSchool.id,
        user_id: userId,
        userId,
        permission_key: permKey,
        permissionKey: permKey
      });
    });
  }

  dbStore.saveToDisk();

  return res.status(201).json({
    success: true,
    message: `${role === 'admin' ? 'Admin' : 'Staff'} user "${fullName}" added to ${targetSchool.name}.`,
    data: {
      userId,
      fullName,
      email,
      phone,
      role,
      designation,
      schoolId: targetSchool.id,
      schoolName: targetSchool.name
    }
  });
});

// PATCH /api/agent/schools/:schoolId/users/:userId (Update user details, role, status, or password)
router.patch('/schools/:schoolId/users/:userId', requireAgentAuth, async (req, res) => {
  const { schoolId, userId } = req.params;
  const targetSchool = dbStore.schools.find(
    (s) =>
      s.id === schoolId ||
      (s.schoolCode || s.school_code || '').toUpperCase() === schoolId.toUpperCase()
  );

  if (!targetSchool) {
    return res.status(404).json({ success: false, message: 'School not found.' });
  }

  const existingMember = dbStore.schoolMembers.find(
    (sm) =>
      (sm.school_id === targetSchool.id || sm.schoolId === targetSchool.id) &&
      (sm.user_id === userId || sm.userId === userId)
  );

  if (!existingMember) {
    return res.status(404).json({ success: false, message: 'User membership not found for this school.' });
  }

  const existingProfile = dbStore.profiles.find((p) => p.id === userId);
  const existingStaff = dbStore.staffProfiles.find(
    (sp) =>
      (sp.user_id === userId || sp.userId === userId) &&
      (sp.school_id === targetSchool.id || sp.schoolId === targetSchool.id)
  );

  if (!existingProfile) return res.status(404).json({ success: false, message: 'User profile not found.' });
  const member = { ...existingMember };
  const profile = { ...existingProfile };
  const staffDetail = existingStaff && { ...existingStaff };
  let newStaff;
  const { fullName, email, phone, role, designation, status, newPassword } = req.body || {};

  if (fullName !== undefined) {
    const trimmedName = String(fullName).trim();
    if (trimmedName.length < 2) {
      return res.status(400).json({ success: false, message: 'Full name must be at least 2 characters.' });
    }
    if (profile) {
      profile.full_name = trimmedName;
      profile.fullName = trimmedName;
    }
    if (staffDetail) {
      staffDetail.fullName = trimmedName;
      staffDetail.full_name = trimmedName;
    }
  }

  if (email !== undefined) {
    const trimmedEmail = String(email).trim();
    if (trimmedEmail.length < 3) {
      return res.status(400).json({ success: false, message: 'Login email / ID must be at least 3 characters.' });
    }
    const duplicate = dbStore.profiles.find(
      (p) => p.id !== userId && p.email && p.email.trim().toLowerCase() === trimmedEmail.toLowerCase()
    );
    if (duplicate) {
      return res.status(409).json({ success: false, message: 'Another user already uses this email / login ID.' });
    }
    if (profile) profile.email = trimmedEmail;
    if (staffDetail) staffDetail.email = trimmedEmail;
  }

  if (phone !== undefined) {
    const trimmedPhone = String(phone).trim();
    if (profile) profile.phone = trimmedPhone;
    if (staffDetail) staffDetail.phone = trimmedPhone;
  }

  if (role !== undefined) {
    const rawRole = String(role).trim().toLowerCase();
    const nextRole: 'admin' | 'staff' | 'teacher' =
      rawRole === 'admin' ? 'admin' : rawRole === 'teacher' ? 'teacher' : 'staff';
    member.role = nextRole;
    if (profile) (profile as any).role = nextRole;
    if ((nextRole === 'staff' || nextRole === 'teacher') && !staffDetail) {
      const codePrefix = (targetSchool.schoolCode || targetSchool.school_code || 'SCH').toUpperCase();
      const empId = `${codePrefix}-STF-${Math.floor(1000 + Math.random() * 9000)}`;
      newStaff = {
        id: crypto.randomUUID(),
        school_id: targetSchool.id,
        schoolId: targetSchool.id,
        user_id: userId,
        userId,
        employeeId: empId,
        employee_id: empId,
        fullName: profile?.full_name || profile?.fullName || 'Staff Member',
        full_name: profile?.full_name || profile?.fullName || 'Staff Member',
        email: profile?.email || '',
        phone: profile?.phone || '',
        designation: designation ? String(designation).trim() : 'Teacher',
        status: member.status || 'active',
        createdAt: new Date().toISOString()
      };
    }
  }

  if (designation !== undefined && staffDetail) {
    staffDetail.designation = String(designation).trim();
  }

  if (status !== undefined) {
    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be active or inactive.' });
    }
    member.status = status;
    if (staffDetail) staffDetail.status = status;
  }

  const reset = typeof newPassword === 'string' && newPassword.trim() !== '';
  if (reset && newPassword.trim().length < 6) {
    return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
  }

  // Only persist deliberate changes. A rejected edit must not change the
  // password or leave an unconfirmed login ID in the in-memory snapshot.
  if (!localOnly) {
    if (['full_name', 'email', 'phone'].some(key => profile[key] !== existingProfile[key])) {
      const { error, data } = await supabaseAdmin.from('profiles')
        .update({ full_name: profile.full_name, email: profile.email, phone: profile.phone })
        .eq('id', userId).select('id').single();
      if (error || !data) return res.status(503).json({ success: false, message: 'Could not save the login details.' });
    }
    if (member.role !== existingMember.role || member.status !== existingMember.status) {
      const { error, data } = await supabaseAdmin.from('school_members')
        .update({ role: member.role, status: member.status })
        .eq('school_id', targetSchool.id).eq('user_id', userId).select('id').single();
      if (error || !data) return res.status(503).json({ success: false, message: 'Could not save the account status.' });
    }
  }
  if (reset) {
    const hashed = hashPassword(newPassword);
    await savePortalHash(userId, hashed, 'reset');
    profile.password = localOnly ? hashed : undefined;
    if (staffDetail) staffDetail.password = localOnly ? hashed : undefined;
  }
  Object.assign(existingProfile, profile);
  Object.assign(existingMember, member);
  if (existingStaff) Object.assign(existingStaff, staffDetail);
  if (newStaff) dbStore.staffProfiles.push(newStaff);
  dbStore.saveToDisk();

  return res.json({
    success: true,
    message: `Updated user "${profile?.full_name || profile?.fullName || userId}".`
  });
});

// DELETE /api/agent/schools/:schoolId/users/:userId (Remove user from school portal)
router.delete('/schools/:schoolId/users/:userId', requireAgentAuth, async (req, res) => {
  const { schoolId, userId } = req.params;
  const targetSchool = dbStore.schools.find(
    (s) =>
      s.id === schoolId ||
      (s.schoolCode || s.school_code || '').toUpperCase() === schoolId.toUpperCase()
  );

  if (!targetSchool) {
    return res.status(404).json({ success: false, message: 'School not found.' });
  }

  const existed = dbStore.schoolMembers.some(
    (sm) =>
      (sm.school_id === targetSchool.id || sm.schoolId === targetSchool.id) &&
      (sm.user_id === userId || sm.userId === userId)
  );
  if (!existed) {
    return res.status(404).json({ success: false, message: 'User membership not found for this school.' });
  }

  const targetProfile = dbStore.profiles.find((p) => p.id === userId);

  dbStore.schoolMembers = dbStore.schoolMembers.filter(
    (sm) =>
      !(
        (sm.school_id === targetSchool.id || sm.schoolId === targetSchool.id) &&
        (sm.user_id === userId || sm.userId === userId)
      )
  );
  dbStore.staffProfiles = dbStore.staffProfiles.filter(
    (sp) =>
      !(
        (sp.school_id === targetSchool.id || sp.schoolId === targetSchool.id) &&
        (sp.user_id === userId || sp.userId === userId)
      )
  );
  dbStore.staffPermissions = dbStore.staffPermissions.filter(
    (sp) =>
      !(
        (sp.school_id === targetSchool.id || sp.schoolId === targetSchool.id) &&
        (sp.user_id === userId || sp.userId === userId)
      )
  );

  const hasOtherSchools = dbStore.schoolMembers.some(
    (sm) => sm.user_id === userId || sm.userId === userId
  );
  if (!hasOtherSchools) {
    dbStore.profiles = dbStore.profiles.filter((p) => p.id !== userId);
  }

  dbStore.saveToDisk();

  try {
    await supabaseAdmin
      .from('school_members')
      .delete()
      .eq('school_id', targetSchool.id)
      .eq('user_id', userId);
    if (!hasOtherSchools) {
      await supabaseAdmin.from('profiles').delete().eq('id', userId);
    }
  } catch (err) {
    console.warn('[Supabase Agent User Delete Warning]', err);
  }

  return res.json({
    success: true,
    message: `Removed user "${targetProfile?.full_name || targetProfile?.fullName || userId}" from ${targetSchool.name}.`
  });
});

// POST /api/agent/schools/register (Provision new buyer school)
router.post('/schools/register', requireAgentAuth, async (req, res, next) => {
  try {
    const result = await AuthService.registerSchool(req.body);
    res.status(201).json({
      success: true,
      message: `🎉 School "${req.body.schoolName}" successfully provisioned and registered by Agent!`,
      data: result
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/agent/enquiries (List all public enquiries assigned to Agent Portal)
router.get('/enquiries', requireAgentAuth, (req, res) => {
  const statusFilter = (req.query.status as string)?.trim();
  let items = [...dbStore.enquiries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (statusFilter && statusFilter !== 'All') {
    items = items.filter((e) => e.status === statusFilter);
  }

  res.json({
    success: true,
    data: items
  });
});

// PATCH /api/agent/enquiries/:id (Update enquiry status, follow-up notes, or assignment)
router.patch('/enquiries/:id', requireAgentAuth, (req, res) => {
  const { id } = req.params;
  const parsed = updateEnquirySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: parsed.error.issues[0]?.message || 'Invalid update payload.'
    });
  }

  const enquiry = dbStore.enquiries.find((e) => e.id === id || e.enquiryId === id);
  if (!enquiry) {
    return res.status(404).json({ success: false, message: 'Enquiry not found.' });
  }

  if (!Array.isArray(enquiry.followUpHistory)) {
    enquiry.followUpHistory = [];
  }

  const nowIso = new Date().toISOString();

  if (parsed.data.status !== undefined && parsed.data.status !== enquiry.status) {
    const prevStatus = enquiry.status;
    enquiry.status = parsed.data.status;
    enquiry.followUpHistory.unshift({
      id: crypto.randomUUID(),
      action: 'Status Updated',
      note: `Status changed from ${prevStatus} to ${parsed.data.status}`,
      by: enquiry.assignedAgent || 'agent@pssr.com',
      createdAt: nowIso
    });
  }
  if (parsed.data.followUpNotes !== undefined) {
    enquiry.followUpNotes = parsed.data.followUpNotes;
  }
  if (parsed.data.internalNotes !== undefined) {
    enquiry.internalNotes = parsed.data.internalNotes;
  }
  if (parsed.data.followUpEntry) {
    enquiry.followUpNotes = parsed.data.followUpEntry;
    enquiry.followUpHistory.unshift({
      id: crypto.randomUUID(),
      action: 'Follow-Up Recorded',
      note: parsed.data.followUpEntry,
      by: enquiry.assignedAgent || 'agent@pssr.com',
      createdAt: nowIso
    });
  }
  if (parsed.data.assignedAgent !== undefined && parsed.data.assignedAgent !== enquiry.assignedAgent) {
    enquiry.assignedAgent = parsed.data.assignedAgent;
    enquiry.followUpHistory.unshift({
      id: crypto.randomUUID(),
      action: 'Agent Assigned',
      note: `Assigned to ${parsed.data.assignedAgent}`,
      by: 'agent@pssr.com',
      createdAt: nowIso
    });
  }
  enquiry.updatedAt = nowIso;

  dbStore.saveToDisk();

  return res.json({
    success: true,
    message: 'Enquiry updated.',
    data: enquiry
  });
});

export default router;
