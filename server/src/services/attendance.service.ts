import { dbStore, syncAttendance } from '../config/supabase';
import { SmsService } from './sms.service';
import crypto from 'crypto';

type Session = 'morning' | 'afternoon';
function matches(a: any, schoolId: string, date: string, session: Session) {
  return (a.schoolId || a.school_id) === schoolId &&
    (a.attendanceDate || a.attendance_date || a.date) === date &&
    (a.session || 'morning') === session;
}

export class AttendanceService {
  static getAttendanceByClass(schoolId: string, classId: string, sectionId?: string, date?: string, session: Session = 'morning') {
    const targetDate = date || new Date().toISOString().split('T')[0];
    
    let students = dbStore.students.filter(s => (s.schoolId === schoolId || s.school_id === schoolId) && (s.classId === classId || s.class_id === classId) && s.status === 'active');
    if (sectionId) {
      students = students.filter(s => s.sectionId === sectionId || s.section_id === sectionId);
    }

    const attendanceRecords = dbStore.attendance.filter(a => matches(a, schoolId, targetDate, session));

    return students.map(st => {
      const record = attendanceRecords.find(a => a.studentId === st.id || a.student_id === st.id);
      const sec = dbStore.sections.find(s => s.id === (st.sectionId || st.section_id) && (s.schoolId === schoolId || s.school_id === schoolId));
      return {
        studentId: st.id,
        registrationNumber: st.registrationNumber || st.registration_number,
        fullName: st.fullName || st.full_name,
        sectionName: sec ? sec.name : 'A',
        session,
        status: record?.status === 'absent' ? 'absent' : 'present',
        recordId: record ? record.id : null,
        smsStatus: record ? record.smsStatus : 'pending'
      };
    });
  }

  static async markAttendance(schoolId: string, userId: string, classId: string, sectionId: string | undefined, date: string, records: { studentId: string; status: 'present' | 'absent' }[], session: Session = 'morning') {
    const activeAcademicYear =
      dbStore.academicYears.find(ay => (ay.schoolId === schoolId || ay.school_id === schoolId) && (ay.isCurrent || ay.is_current)) ||
      dbStore.academicYears.find(ay => ay.schoolId === schoolId || ay.school_id === schoolId);
    if (!activeAcademicYear) {
      const err: any = new Error('No active academic year found for this school.');
      err.statusCode = 400;
      throw err;
    }
    const academicYearId = activeAcademicYear.id;

    const classValid = dbStore.classes.some(c => c.id === classId && (c.schoolId === schoolId || c.school_id === schoolId));
    if (!classValid) {
      const err: any = new Error('Invalid class for this school.');
      err.statusCode = 400;
      throw err;
    }

    if (sectionId && sectionId.trim() !== '') {
      const sectionValid = dbStore.sections.some(
        sec => sec.id === sectionId && (sec.schoolId === schoolId || sec.school_id === schoolId) && (sec.classId === classId || sec.class_id === classId)
      );
      if (!sectionValid) {
        const err: any = new Error('Invalid section for this class and school.');
        err.statusCode = 400;
        throw err;
      }
    }

    const schoolStudentIds = new Set(
      dbStore.students
        .filter(s => s.schoolId === schoolId || s.school_id === schoolId)
        .map(s => s.id)
    );
    const foreignRecord = records.find(rec => !schoolStudentIds.has(rec.studentId));
    if (foreignRecord) {
      const err: any = new Error('One or more students do not belong to this school.');
      err.statusCode = 403;
      throw err;
    }

    const changed = records.map(rec => {
      const existing = dbStore.attendance.find(a =>
        matches(a, schoolId, date, session) && (a.studentId || a.student_id) === rec.studentId);
      const mark = {
        id: existing?.id || crypto.randomUUID(), schoolId, academicYearId, classId, sectionId,
        studentId: rec.studentId, attendanceDate: date, session, status: rec.status,
        markedBy: userId, markedAt: new Date().toISOString(),
        smsStatus: rec.status === 'absent'
          ? (existing?.status === 'absent' && existing?.smsStatus === 'sent' ? 'sent' : 'pending')
          : 'not_required'
      };
      if (existing) return Object.assign(existing, mark);
      dbStore.attendance.push(mark);
      return mark;
    });
    const localSaved = dbStore.saveToDisk();
    try {
      const cloudSaved = await syncAttendance(changed);
      if (!localSaved && !cloudSaved) throw new Error('Failed to store attendance');
    } catch (err) {
      console.warn('[Attendance sync]', err);
      if (!localSaved) throw err;
      return { success: true, session, count: records.length, syncPending: true };
    }
    return { success: true, session, count: records.length };
  }

  static async sendAbsenceNotifications(schoolId: string, date?: string, session: Session = 'morning') {
    const targetDate = date || new Date().toISOString().split('T')[0];
    const school = dbStore.schools.find(s => s.id === schoolId);
    
    if (!school || !school.attendanceSmsEnabled) {
      return { success: false, message: 'SMS notifications disabled for this school' };
    }

    const absentRecords = dbStore.attendance.filter(a =>
      matches(a, schoolId, targetDate, session) && a.status === 'absent' && a.smsStatus === 'pending'
    );

    let sentCount = 0;
    for (const record of absentRecords) {
      const student = dbStore.students.find(s => s.id === (record.studentId || record.student_id) && (s.schoolId === schoolId || s.school_id === schoolId));
      const parent = dbStore.studentParents.find(p => (p.studentId === (record.studentId || record.student_id) || p.student_id === (record.studentId || record.student_id)) && (p.schoolId === schoolId || p.school_id === schoolId));
      const cls = dbStore.classes.find(c => c.id === (student?.classId || student?.class_id) && (c.schoolId === schoolId || c.school_id === schoolId));
      const phone = parent?.fatherPhone || parent?.motherPhone || parent?.guardianPhone || parent?.father_phone || parent?.mother_phone;

      if (student && phone) {
        const messageBody = `Dear Parent, ${student.fullName || student.full_name} of ${cls?.name || 'class'} was marked absent for the ${session} session on ${targetDate}. Please contact ${school.name} if required.`;
        
        await SmsService.sendSms(schoolId, phone, student.fullName || student.full_name, student.id, messageBody, 'attendance');
        record.smsStatus = 'sent';
        record.smsSentAt = new Date().toISOString();
        sentCount++;
      }
    }

    dbStore.saveToDisk();

    return { success: true, count: sentCount };
  }
}
