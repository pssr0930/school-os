import { Router, Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import jwt from 'jsonwebtoken';
import { AuthService, hashPassword, verifyPassword } from '../services/auth.service';
import { dbStore, supabaseAdmin } from '../config/supabase';
import { env } from '../config/env';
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

const requireAgentAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return res.status(401).json({ success: false, message: 'Unauthorized Agent access.' });
  }
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { isAgent?: boolean };
    if (!decoded?.isAgent) {
      return res.status(401).json({ success: false, message: 'Unauthorized Agent access.' });
    }
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired Agent session.' });
  }
};

// POST /api/agent/login (Agent Sign In)
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const target = (email || '').trim().toLowerCase();
  const storedSecret = await loadAgentPasswordHash();

  if (
    (target === 'agent@pssr.com' || target === 'agent@schoolos.com' || target === 'agent') && 
    typeof password === 'string' &&
    verifyPassword(password, storedSecret)
  ) {
    const agentUser = {
      id: 'agent-001',
      email: 'agent@pssr.com',
      fullName: 'PSSR Authorized Agent',
      role: 'agent'
    };
    const token = jwt.sign(
      { isAgent: true, userId: agentUser.id, email: agentUser.email, fullName: agentUser.fullName, role: 'agent' },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
    );
    return res.json({
      success: true,
      token,
      agent: agentUser
    });
  }

  // Reject all other user credentials or outdated passwords with generic message
  res.status(401).json({ success: false, message: 'Invalid Email or Password.' });
});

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
router.get('/schools', (req, res) => {
  const schools = dbStore.schools.map(s => {
    const adminMember = dbStore.schoolMembers.find(sm => sm.school_id === s.id && sm.role === 'admin');
    const adminProfile = dbStore.profiles.find(p => p.id === adminMember?.user_id);
    const studentCount = dbStore.students.filter(st => (st.schoolId === s.id || st.school_id === s.id) && !st.isArchived).length;
    const staffCount = dbStore.schoolMembers.filter(sm => sm.school_id === s.id && sm.role === 'staff').length;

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
      adminName: adminProfile?.full_name || 'Admin',
      adminEmail: adminProfile?.email || s.email,
      studentCount,
      staffCount,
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
  const phone = String(req.body.phone || '9121454554').trim();
  const password = String(req.body.password || '').trim();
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
  if (password.length < 6) {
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

  dbStore.profiles.push({
    id: userId,
    auth_user_id: userId,
    authUserId: userId,
    full_name: fullName,
    fullName,
    email,
    phone,
    password: hashedPassword,
    role,
    created_at: nowIso,
    createdAt: nowIso
  });

  dbStore.schoolMembers.push({
    id: crypto.randomUUID(),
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

  // Persist user & school membership to Supabase PostgreSQL so it survives container restarts
  try {
    await supabaseAdmin.from('profiles').insert([{
      id: userId,
      auth_user_id: userId,
      full_name: fullName,
      email,
      phone
    }]);
    await supabaseAdmin.from('school_members').insert([{
      id: crypto.randomUUID(),
      school_id: targetSchool.id,
      user_id: userId,
      role,
      status: 'active'
    }]);
  } catch (err) {
    console.warn('[Supabase Agent User Sync Warning]', err);
  }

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

// POST /api/agent/schools/register (Provision new buyer school)
router.post('/schools/register', async (req, res, next) => {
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
