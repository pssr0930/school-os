import { dbStore, supabaseAdmin } from '../config/supabase';
import { localOnly } from '../config/env';
import crypto from 'crypto';
import { signSession } from './portalSession';

import { hashPassword, verifyPassword } from './password.util';
import { accountCredential, savePortalHash } from './portalCredentials';

export { hashPassword, verifyPassword };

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

    const passwordHash = hashPassword(data.adminPassword);
    if (!localOnly) {
      await supabaseAdmin.from('schools').insert(newSchool).throwOnError();
      await supabaseAdmin.from('profiles').insert(adminProfile).throwOnError();
      await savePortalHash(adminUserId, passwordHash, 'create');
      await supabaseAdmin.from('school_members').insert(schoolMember).throwOnError();
    }

    dbStore.schools.push(newSchool);
    dbStore.profiles.push(localOnly ? { ...adminProfile, password: passwordHash } : adminProfile);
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

  static async authenticateUser(identifier: string, password?: string, role?: string, remember = false) {
    const rawTarget = (identifier || '').trim();
    const target = rawTarget.toLowerCase();

    if (!rawTarget) return null;

    // Reject Agent credentials on Admin/Staff login with generic invalid credentials
    if (target === 'agent@pssr.com' || target === 'agent@schoolos.com' || target === 'agent') {
      return null;
    }

    if (!password) return null;
    const matches = (value?: string) => value?.trim().toLowerCase() === target;
    const profiles = dbStore.profiles;
    // An assigned ID takes priority over another user's name or phone.
    let candidates = profiles.filter(p => matches(p.email) || matches(p.id));
    if (!candidates.length) {
      const staffIds = new Set(dbStore.staffProfiles
        .filter(sp => matches(sp.employeeId) || matches(sp.employee_id) || matches(sp.id))
        .map(sp => sp.user_id || sp.userId));
      candidates = profiles.filter(p => staffIds.has(p.id));
    }
    if (!candidates.length) {
      const phones = new Set(dbStore.staffProfiles.filter(sp => matches(sp.phone))
        .map(sp => sp.user_id || sp.userId));
      candidates = profiles.filter(p => matches(p.phone) || phones.has(p.id));
    }
    if (!candidates.length) candidates = profiles.filter(p => matches(p.full_name));
    // Shared contact numbers must never select a school based on database order.
    // Bound the work for common names and require an unambiguous match.
    if (!candidates.length || candidates.length > 4) return null;
    const verified = await Promise.all(candidates.map(async profile => {
      const member = dbStore.schoolMembers.find(sm =>
        (sm.user_id || sm.userId) === profile.id && (!sm.status || sm.status === 'active'));
      if (!member) return null;
      const credential = await accountCredential(profile, member.role);
      if (!credential || !verifyPassword(password, credential)) return null;
      return { profile, member, credential };
    }));
    const valid = verified.filter(entry => entry !== null);
    if (valid.length !== 1) return null;
    const { profile, member, credential } = valid[0];
    const staffDetail = dbStore.staffProfiles.find(sp => (sp.user_id || sp.userId) === profile.id);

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

    const token = signSession(userPayload, credential, remember);

    return {
      user: userPayload,
      school,
      token
    };
  }
}
