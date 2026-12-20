import { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import {
  school, classes, sections, students, staff, structures, payments, attendance, dateKey, registerKey,
  studentView, feeSummary, structure, recordPayment, paymentList, classAttendance, todayCollection, feeDashboard,
  type Student,
} from './data';

const messages: { id: string; status: string; recipientName: string; recipientPhone: string;
  category: string; messageBody: string; createdAt: string }[] = [];
let sequence = 200;

function simulateMessage(recipientPhone: string, messageBody: string, category: string, recipientName = 'Sample parent') {
  const log = { id: 'sms-' + ++sequence, status: 'mock_sent', createdAt: new Date().toISOString(),
    recipientPhone, recipientName, messageBody, category };
  messages.unshift(log);
  return log;
}

simulateMessage(students[0].fatherPhone, 'Your fee receipt is ready.', 'payment', students[0].fatherName);
simulateMessage(students[2].fatherPhone, 'Please confirm today’s absence.', 'attendance', students[2].fatherName);

function requireStudent(id: string) {
  const student = students.find(s => s.id === id);
  if (!student) throw new Error('This student is not in the sample register.');
  return student;
}

function promote(s: Student, target?: string) {
  const grade = target ? classes.find(c => c.id === target) : classes[classes.findIndex(c => c.id === s.classId) + 1];
  if (!grade || grade.id === s.classId) throw new Error('Choose another class in this preview.');
  const previousSection = sections.find(section => section.id === s.sectionId)?.name;
  s.classId = grade.id;
  s.sectionId = sections.find(section => section.classId === grade.id && section.name === previousSection)?.id || grade.id + '-A';
}

function insights() {
  const { metrics } = feeDashboard();
  const missing = students.filter(s => (attendance.get(registerKey(dateKey(), 'afternoon'))?.get(s.id) ?? attendance.get(dateKey())?.get(s.id)) === 'absent').length;
  return {
    summary: `Sample analysis for ${school.name} · ${students.length} students enrolled and ${metrics.overallCollectionPercentage}% of fees collected.`,
    attendanceInsights: [{ severity: missing ? 'medium' : 'low',
      observation: `${missing} students marked absent today.`, recommendation: 'Review the class registers before sending reminders.' }],
    feeInsights: [{ observation: `${metrics.defaultersCount} students have outstanding fees.`,
      recommendation: 'Review the pending balances on the fee dashboard.' }],
    actions: ['Check attendance', 'Review fee balances', 'Preview a parent update'],
  };
}

// Only explicitly supported operations exist here. No HTTP fallback or credentials.
function dispatch(config: InternalAxiosRequestConfig) {
  const { pathname, searchParams } = new URL(config.url || '/', 'https://preview.invalid');
  const [, resource, id, action, subAction] = pathname.split('/');
  const method = config.method?.toUpperCase();
  const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data ?? {};
  const grade = searchParams.get('classId');
  const section = searchParams.get('sectionId');
  const date = searchParams.get('date') || dateKey();
  const session = searchParams.get('session') || body.session || 'morning';
  const register = registerKey(body.attendanceDate || date, session);
  const query = searchParams.get('search')?.trim().toLowerCase();
  const matches = (s: Student) => (!grade || s.classId === grade) && (!section || s.sectionId === section);
  const data = (value: unknown) => ({ data: value });
  const route = method + ' ' + pathname;

  switch (route) {
    case 'GET /schools/current': return { school };
    case 'PATCH /schools/current':
      Object.assign(school, body, { id: school.id });
      return { school };
    case 'GET /dashboard/summary':
      return data({ totalStudents: students.length, totalTeachers: staff.filter(s => s.status === 'active').length,
        todayCollection: todayCollection() });
    case 'GET /dashboard/attendance': return data(classAttendance(register, section));
    case 'GET /ai/insights': return data(insights());
    case 'POST /ai/generate-sms':
      return data({ body: `Dear Parent, ${String(body.prompt).trim()} — {school_name}` });
    case 'GET /classes': return data(classes);
    case 'GET /students':
      return data(students.filter(s => matches(s) && (!query || [s.fullName, s.registrationNumber, s.fatherName,
        s.fatherPhone, s.motherName, s.motherPhone].some(value => value?.toLowerCase().includes(query))))
        .map(s => studentView(s)));
    case 'POST /students': {
      const n = ++sequence;
      const student = { ...body, id: 'sample-' + n, status: 'active', registrationNumber: 'DEMO-' + n,
        previousYearDue: 0, concessionAmount: 0 };
      students.unshift(student);
      return data(studentView(student));
    }
    case 'POST /students/promote-cohort': {
      const group = students.filter(s => s.classId === body.fromClassId);
      group.forEach(s => promote(s, body.toClassId));
      return { count: group.length };
    }
    case 'GET /attendance/class':
      return data(students.filter(matches).map(s => ({
        studentId: s.id, fullName: s.fullName, registrationNumber: s.registrationNumber,
        sectionName: sections.find(sec => sec.id === s.sectionId)?.name, status: attendance.get(register)?.get(s.id) || 'present',
        recordId: attendance.get(register)?.has(s.id) ? register + s.id : null, session,
      })));
    case 'POST /attendance': {
      const marks = attendance.get(register) ?? new Map<string, string>();
      for (const row of body.records) marks.set(row.studentId, row.status);
      attendance.set(register, marks);
      return {};
    }
    case 'POST /attendance/send-absence-notifications': {
      const absent = students.filter(s => attendance.get(register)?.get(s.id) === 'absent');
      for (const s of absent) simulateMessage(s.fatherPhone, `${s.fullName} was absent for the ${session} session on ${body.attendanceDate}.`, 'attendance', s.fatherName);
      return data({ count: absent.length });
    }
    case 'GET /fees/structures': return data(structures);
    case 'POST /fees/structures': {
      const index = structures.findIndex(f => f.classId === body.classId);
      if (index < 0) throw new Error('Select a class to update.');
      structures[index] = structure(body.classId, body);
      return data(structures[index]);
    }
    case 'GET /fees/dashboard': return feeDashboard();
    case 'GET /payments': return data(paymentList());
    case 'POST /payments': {
      const student = requireStudent(body.studentId);
      const duplicate = body.idempotencyKey && payments.find(p => p.idempotencyKey === body.idempotencyKey);
      const smsResult = { status: 'mock_sent', error: 'Demo payment saved. No message was sent.' };
      if (duplicate) return data({ payment: duplicate, smsResult });
      const amount = Number(body.amount);
      if (!(amount > 0) || amount > feeSummary(student).balance) throw new Error('Enter an amount within the outstanding balance.');
      const payment = recordPayment(student, amount, body.paymentMethod);
      payment.notes = body.notes;
      payment.transactionReference = body.transactionReference;
      payment.idempotencyKey = body.idempotencyKey;
      simulateMessage(payment.smsRecipientPhone, `Payment of ₹${amount} recorded for ${student.fullName}.`, 'payment', student.fatherName);
      return data({ payment, smsResult });
    }
    case 'GET /staff': return data(staff);
    case 'POST /staff': {
      if (staff.some(person => person.email === body.email || (body.employeeId && person.employeeId === body.employeeId))) {
        throw new Error('Use a different staff login and employee ID.');
      }
      staff.unshift({ ...body, userId: 'demo-staff-' + ++sequence, status: 'active', permissions: body.permissions || [] });
      return data(staff[0]);
    }
    case 'GET /sms/logs': return data(messages);
    case 'POST /sms/send':
      return data(simulateMessage(body.recipient, body.message, body.category || 'reminder', body.studentName));
    case 'POST /sms/campaign': {
      const group = body.targetType === 'custom_phones' ? body.customPhones.map((phone: string) => ({ phone }))
        : students.filter(s => body.targetType === 'all' || (s.classId === body.classId && (!body.sectionId || s.sectionId === body.sectionId)))
          .map(s => ({ phone: s.fatherPhone || s.motherPhone, name: s.fullName, parent: s.fatherName || s.motherName,
            grade: classes.find(c => c.id === s.classId)?.name.replace(/^Class /, '') + ' ' + sections.find(sec => sec.id === s.sectionId)?.name,
            balance: feeSummary(s).balance, payment: payments.filter(p => p.studentId === s.id).slice(-1)[0] }));
      for (const entry of group) {
        const values: Record<string, string> = { school_name: school.name, student_name: entry.name || 'Student',
          parent_name: entry.parent || 'Parent', date: dateKey(), class_name: entry.grade || '',
          due_amount: String(entry.balance ?? 0), due_date: dateKey(-7), amount: String(entry.payment?.amount ?? 0),
          receipt_no: entry.payment?.receiptNumber ?? 'N/A', time: '9:15 AM', holiday_reason: 'a school holiday',
          resume_date: dateKey(-1), ptm_date: dateKey(-4), ptm_time: '10 AM', event_date: dateKey(-7) };
        const message = String(body.message).replace(/\{(\w+)\}/g, (original, key) => values[key] ?? original);
        simulateMessage(entry.phone, message, 'campaign', entry.parent);
      }
      return { total: group.length, successCount: group.length, failedCount: 0 };
    }
  }

  if (resource === 'classes' && method === 'GET' && action === 'sections') {
    return data(sections.filter(s => s.classId === id));
  }
  if (resource === 'students' && id) {
    const student = requireStudent(id);
    if (method === 'GET' && !action) return data(studentView(student, true));
    if (method === 'PUT' && !action) {
      Object.assign(student, body, { id });
      return data(studentView(student, true));
    }
    if (method === 'DELETE' && !action) {
      students.splice(students.indexOf(student), 1);
      for (const marks of attendance.values()) marks.delete(id);
      for (let i = payments.length - 1; i >= 0; i--) {
        if (payments[i].studentId === id) payments.splice(i, 1);
      }
      return {};
    }
    if (method === 'POST' && action === 'promote') {
      promote(student);
      return data(studentView(student));
    }
  }
  if (resource === 'fees' && id === 'student-fees') {
    const student = requireStudent(action);
    if (method === 'POST' && subAction === 'concession') student.concessionAmount = Math.max(0, Number(body.amount));
    else if (method === 'PATCH' && subAction === 'previous-due') student.previousYearDue = Math.max(0, Number(body.previousYearDue));
    else if (!(method === 'GET' && subAction === 'summary')) throw new Error('Unknown fee operation.');
    return { feeSummary: feeSummary(student) };
  }
  if (resource === 'payments' && id) {
    const payment = payments.find(p => p.id === id);
    if (!payment) throw new Error('Sample payment unavailable.');
    const student = requireStudent(payment.studentId);
    if (method === 'GET' && action === 'receipt') {
      return data({ payment, school: { ...school, name: school.name + ' · DEMO',
        logoUrl: school.logoUrl || school.logo_url },
        student: studentView(student), feeSummary: feeSummary(student),
        feeStructure: structures.find(f => f.classId === student.classId), recordedByName: 'Preview only' });
    }
    if (method === 'POST' && action === 'retry-sms') {
      simulateMessage(payment.smsRecipientPhone, `Receipt ${payment.receiptNumber} for ₹${payment.amount}.`, 'payment', student.fatherName);
      return { message: 'Simulated a payment reminder. No text was sent.' };
    }
  }
  if (resource === 'staff' && id) {
    const member = staff.find(s => s.userId === id);
    if (!member) throw new Error('No such sample staff member.');
    if (method === 'DELETE') staff.splice(staff.indexOf(member), 1);
    else if (method === 'PATCH' && action === 'status') member.status = body.status;
    else if (method === 'PATCH' && action === 'permissions') member.permissions = body.permissions;
    else if (method === 'PATCH' && action === 'password') member.password = body.newPassword;
    else throw new Error('Unknown staff operation.');
    return data(member);
  }
  throw new Error('This action is unavailable in the sample workspace.');
}

export function respond(config: InternalAxiosRequestConfig) {
  const response = { config, headers: {}, status: 200, statusText: 'OK' };
  try {
    return { ...response, data: structuredClone({ success: true, ...dispatch(config) }) };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Preview action failed.';
    throw new AxiosError(message, 'ERR_BAD_REQUEST', config, undefined, {
      ...response, status: 400, statusText: 'Preview', data: { success: false, message },
    });
  }
}
