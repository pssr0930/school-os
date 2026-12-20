import { dbStore, supabaseAdmin } from '../config/supabase';
import { env } from '../config/env';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

export const verifyPassword = (inputPassword: string, storedPassword?: string): boolean => {
  if (!storedPassword) return false;
  if (storedPassword.startsWith('scrypt:')) {
    const [, salt, expectedHex] = storedPassword.split(':');
    if (!salt || !expectedHex) return false;
    const derived = crypto.scryptSync(inputPassword, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  }
  return inputPassword === storedPassword;
};

export const hashPassword = (plainPassword: string): string => {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plainPassword, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
};

export interface RegisterSchoolDTO {
  schoolName: string;
  schoolCode: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  phone: string;
  email: string;
  website?: string;
  adminFullName: string;
  adminEmail: string; // Custom Admin ID / Username
  adminPhone: string;
  adminPassword: string;
  academicYearName: string;
  startDate: string;
  attendanceCutoffTime: string;
  defaultCurrency: string;
}

export class AuthService {
  static async registerSchool(data: RegisterSchoolDTO) {
    const normalizedCode = (data.schoolCode || '').trim().toUpperCase();
    const normalizedAdminEmail = (data.adminEmail || '').trim().toLowerCase();

    if (
      normalizedCode &&
      dbStore.schools.some(
        s => ((s.schoolCode || s.school_code || '').trim().toUpperCase() === normalizedCode)
      )
    ) {
      const err: any = new Error(`School code "${normalizedCode}" is already registered.`);
      err.statusCode = 409;
      throw err;
    }

    if (
      normalizedAdminEmail &&
      dbStore.profiles.some(
        p => (p.email || '').trim().toLowerCase() === normalizedAdminEmail
      )
    ) {
      const err: any = new Error(`Administrator account "${data.adminEmail}" already exists.`);
      err.statusCode = 409;
      throw err;
    }

    const schoolId = crypto.randomUUID();
    const adminUserId = crypto.randomUUID();
    const authUserId = crypto.randomUUID();
    const academicYearId = crypto.randomUUID();

    // 1. Create School Record
    const newSchool = {
      id: schoolId,
      name: data.schoolName,
      school_code: data.schoolCode,
      address: data.address,
      city: data.city,
      state: data.state,
      postal_code: data.postalCode || '500001',
      phone: data.phone,
      email: data.email,
      website: data.website || '',
      logo_url: '',
      default_currency: data.defaultCurrency || 'INR',
      attendance_cutoff_time: data.attendanceCutoffTime || '10:30',
      attendance_sms_enabled: true,
      registration_prefix: 'REG',
      created_at: new Date().toISOString()
    };

    // 2. Create Admin User Profile
    const adminProfile = {
      id: adminUserId,
      auth_user_id: authUserId,
      full_name: data.adminFullName,
      email: data.adminEmail, // Custom ID or Email
      phone: data.adminPhone,
      password: hashPassword(data.adminPassword || 'password'),
      created_at: new Date().toISOString()
    };

    // 3. Create Admin School Membership
    const schoolMember = {
      id: crypto.randomUUID(),
      user_id: adminUserId,
      school_id: schoolId,
      role: 'admin',
      status: 'active'
    };

    // 4. Create Initial Academic Year
    const newAcademicYear = {
      id: academicYearId,
      school_id: schoolId,
      name: data.academicYearName,
      start_date: data.startDate || '2026-06-01',
      end_date: '2027-04-30',
      is_current: true
    };

    // Persist to local JSON DB store immediately
    dbStore.schools.push(newSchool);
    dbStore.profiles.push(adminProfile);
    dbStore.schoolMembers.push(schoolMember);
    dbStore.academicYears.push(newAcademicYear);

    // Create Default Standard Classes (LKG to Class 10) for new school
    const standardClasses = [
      'LKG', 'UKG', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 
      'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'
    ];

    const supabaseClasses: any[] = [];
    const supabaseSections: any[] = [];

    standardClasses.forEach((name, idx) => {
      const classId = crypto.randomUUID();
      dbStore.classes.push({
        id: classId,
        schoolId: schoolId,
        name: name,
        displayOrder: idx + 1
      });
      supabaseClasses.push({
        id: classId,
        school_id: schoolId,
        name: name,
        display_order: idx + 1
      });

      // Default Section A for each class
      const secId = crypto.randomUUID();
      dbStore.sections.push({
        id: secId,
        schoolId: schoolId,
        classId: classId,
        name: 'A'
      });
      supabaseSections.push({
        id: secId,
        school_id: schoolId,
        class_id: classId,
        name: 'A'
      });

      // Default Fee Structure per class
      const baseTuition = 12000 + idx * 2000;
      dbStore.feeStructures.push({
        id: crypto.randomUUID(),
        schoolId: schoolId,
        academicYearId: academicYearId,
        classId: classId,
        tuitionFee: baseTuition,
        admissionFee: 2500,
        examinationFee: 1500,
        transportFee: 0,
        booksFee: 1200,
        uniformFee: 0,
        otherFee: 0,
        totalFee: baseTuition + 2500 + 1500 + 1200
      });
    });

    // Save to local disk immediately
    dbStore.saveToDisk();

    // Persist to real Supabase PostgreSQL tables
    try {
      await supabaseAdmin.from('schools').insert([newSchool]);
      await supabaseAdmin.from('profiles').insert([adminProfile]);
      await supabaseAdmin.from('school_members').insert([schoolMember]);
      await supabaseAdmin.from('academic_years').insert([newAcademicYear]);
      await supabaseAdmin.from('classes').insert(supabaseClasses);
      await supabaseAdmin.from('sections').insert(supabaseSections);
      console.log(`[Supabase PostgreSQL] Persisted school "${data.schoolName}" to real database tables.`);
    } catch (err) {
      console.warn('[Supabase Persist Warning]', err);
    }

    return {
      school: newSchool,
      admin: adminProfile,
      academicYear: newAcademicYear
    };
  }

  static async authenticateUser(identifier: string, password?: string, role?: string) {
    const rawTarget = (identifier || '').trim();
    const target = rawTarget.toLowerCase();

    if (!rawTarget) return null;

    // Reject Agent credentials on Admin/Staff login with generic invalid credentials
    if (target === 'agent@pssr.com' || target === 'agent@schoolos.com' || target === 'agent') {
      return null;
    }

    // 1. Look up staff detail record by Employee ID, Phone, Email, Username, or ID
    let staffDetail = dbStore.staffProfiles.find(sp => 
      (sp.employeeId && sp.employeeId.trim().toLowerCase() === target) || 
      (sp.phone && sp.phone.trim().toLowerCase() === target) ||
      (sp.id && sp.id.trim().toLowerCase() === target) ||
      (sp.user_id && sp.user_id.trim().toLowerCase() === target)
    );

    // 2. Look up profile record by Email, Phone, Full Name, ID, or Username
    let profile = dbStore.profiles.find(p => 
      (p.email && p.email.trim().toLowerCase() === target) || 
      (p.phone && p.phone.trim().toLowerCase() === target) ||
      (p.full_name && p.full_name.trim().toLowerCase() === target) || 
      (p.id && p.id.trim().toLowerCase() === target) ||
      (staffDetail && p.id === staffDetail.user_id)
    );

    if (!profile && staffDetail) {
      profile = dbStore.profiles.find(p => p.id === staffDetail.user_id);
    }

    if (!profile) {
      return null;
    }

    const storedPassword = profile.password || staffDetail?.password;
    if (!password || !verifyPassword(password, storedPassword)) {
      return null;
    }

    const member: any = dbStore.schoolMembers.find(
      sm => (sm.user_id === profile.id || sm.userId === profile.id) && (!sm.status || sm.status === 'active')
    );
    if (!member) {
      return null;
    }

    const school = dbStore.schools.find(s => s.id === (member.school_id || member.schoolId));
    if (!school) {
      return null;
    }

    const memberSchoolId = school.id;

    // Standardize user role and enforce Admin Portal vs Staff Portal role separation
    const resolvedMemberRole = member.role || (staffDetail ? 'staff' : 'admin');
    if (role === 'admin' && resolvedMemberRole !== 'admin') {
      return null;
    }

    // Fetch permissions assigned to this staff member strictly within their school
    let staffPerms: string[] = [];
    staffPerms = dbStore.staffPermissions
      .filter(
        sp =>
          (sp.user_id === profile.id || sp.userId === profile.id) &&
          (sp.school_id === memberSchoolId || sp.schoolId === memberSchoolId)
      )
      .map(sp => sp.permission_key || sp.permissionKey);

    // Default permissions for staff if none explicitly allocated
    if (staffPerms.length === 0 && (role === 'staff' || resolvedMemberRole !== 'admin')) {
      staffPerms = ['students.view', 'attendance.view', 'attendance.mark', 'fees.view', 'fees.manage', 'payments.record'];
    }

    const userRole = (role === 'staff' || resolvedMemberRole === 'staff' || resolvedMemberRole === 'teacher')
      ? 'staff'
      : 'admin';

    const permissions = userRole === 'admin'
      ? ['students.view', 'attendance.view', 'attendance.mark', 'students.manage', 'fees.view', 'fees.manage', 'payments.record', 'sms.send']
      : staffPerms;

    const userPayload = {
      userId: profile.id,
      fullName: profile.full_name || staffDetail?.designation || (userRole === 'staff' ? 'Staff Member' : 'School Administrator'),
      email: profile.email || rawTarget,
      schoolId: school.id,
      role: userRole,
      permissions
    };

    const token = jwt.sign(
      userPayload,
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
    );

    return {
      user: userPayload,
      school,
      token
    };
  }
}
