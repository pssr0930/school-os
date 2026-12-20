import type { SchoolData } from '../context/AuthContext';
import { sampleSchool, students as featured } from '../pages/vidyut/preview';
import { previewSchoolName } from './session';

export const school: SchoolData = {
  id: 'preview-school', schoolCode: 'DEMO', name: previewSchoolName() || sampleSchool,
  address: '24 Garden Road', city: 'Hyderabad', state: 'Telangana', postalCode: '500001',
  phone: '9000000000', email: 'office@example.org', defaultCurrency: 'INR',
  attendanceCutoffTime: '10:30', attendanceSmsEnabled: true,
};

export const classes = ['VII', 'VIII', 'IX', 'X', 'XI', 'XII'].map((grade, i) => ({
  id: 'grade-' + (i + 7), name: 'Class ' + grade,
}));
export const sections = classes.flatMap(grade =>
  ['A', 'B'].map(name => ({ id: grade.id + '-' + name, classId: grade.id, name })));

export function dateKey(daysAgo = 0) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

export type Student = {
  id: string; registrationNumber: string; fullName: string; status: string;
  classId: string; sectionId: string; fatherName: string; fatherPhone: string;
  motherName: string; motherPhone: string; previousYearDue: number; concessionAmount: number;
  dateOfBirth: string; gender: string; admissionDate: string; address: string; city: string;
  state: string; district: string; postalCode: string; parentEmail: string;
};
export const students: Student[] = [];
export const registerKey = (date: string, session?: string) => session === 'afternoon' ? date + ':afternoon' : date;
export const attendance = new Map<string, Map<string, string>>();
export const staff = ['Anjali Rao', 'Nikhil Shah', 'Meena Das', 'Dev Menon', 'Riya Kumar', 'Amit Singh', 'Pooja Patel', 'Ajay Nair'].map((fullName, i) => ({
  userId: 'employee-' + i, fullName, employeeId: 'DEMO-' + (100 + i), role: i < 6 ? 'teacher' : 'staff',
  designation: i < 6 ? 'Class Teacher' : i === 6 ? 'Accountant' : 'Office Assistant',
  email: 'staff' + i + '@example.org', phone: '900000000' + i, password: 'sample-only',
  permissions: i < 6 ? ['students.view', 'attendance.view','attendance.mark'] : ['fees.view','fees.manage'],
  status: 'active',
}));

const feeKeys = ['tuitionFee', 'admissionFee', 'examinationFee', 'transportFee', 'booksFee', 'uniformFee', 'otherFee'] as const;
export function structure(classId: string, input: Partial<Record<typeof feeKeys[number], number>>) {
  const amounts = Object.fromEntries(feeKeys.map(key => [key, Math.max(0, Number(input[key]) || 0)]));
  return {
    ...amounts, classId, id: 'fees-' + classId, className: classes.find(c => c.id === classId)?.name,
    totalFee: Object.values(amounts).reduce((sum, value) => sum + value, 0),
  };
}
export const structures = classes.map(({ id }, i) => structure(id, {
  tuitionFee: 9000 + 1500 * i, admissionFee: 1000, examinationFee: 800, booksFee: 1200,
}));

export type Payment = {
  id: string; studentId: string; studentName: string; registrationNumber: string; classId: string;
  className: string; sectionName: string; receiptNumber: string; paymentMethod: string;
  paymentDate: string; amount: number; transactionReference?: string; notes?: string;
  idempotencyKey?: string; smsStatus: string; smsRecipientPhone: string;
};
export const payments: Payment[] = [];
let paymentSequence = 0;
export function classDetails(student: Student) {
  return {
    className: classes.find(c => c.id === student.classId)?.name || '',
    sectionName: sections.find(s => s.id === student.sectionId)?.name || '',
  };
}
export function recordPayment(student: Student, amount: number, paymentMethod: string, daysAgo = 0) {
  const n = ++paymentSequence;
  const payment: Payment = {
    id: 'payment-' + n, receiptNumber: 'DEMO-' + String(n).padStart(4, '0'),
    studentId: student.id, studentName: student.fullName, classId: student.classId,
    registrationNumber: student.registrationNumber, ...classDetails(student),
    amount, paymentMethod, paymentDate: dateKey(daysAgo), smsStatus: 'mock_sent',
    smsRecipientPhone: student.fatherPhone || student.motherPhone,
  };
  payments.push(payment);
  return payment;
}

const firstNames = ['Isha','Arjun','Nitya','Vihaan','Rhea','Ishaan','Avni','Aditya','Aditi','Siddharth','Pranavi','Tejas','Diya','Neel','Saanvi','Kiran'];
const surnames = ['Rao','Shah','Reddy','Kumar','Menon','Nair','Roy','Patel','Sen','Gupta','Iyer','Das'];
const methods = ['UPI', 'cash', 'bank_transfer', 'UPI', 'cheque'];
for (let day = 0; day < 12; day++) attendance.set(dateKey(day), new Map());

for (let i = 0; i < 96; i++) {
  const grade = Math.floor(i / 16);
  const example = featured[i];
  const last = surnames[(i + grade) % surnames.length];
  const student: Student = {
    id: 'student-' + i, registrationNumber: 'VY-' + (1042 + i), status: 'active',
    fullName: example?.name ?? firstNames[i % 16] + ' ' + last,
    classId: classes[grade].id, sectionId: sections[grade * 2 + (i % 16 < 8 ? 1 : 0)].id,
    gender: i % 2 ? 'male' : 'female', dateOfBirth: (new Date().getFullYear() - 12 - grade) + '-06-15',
    admissionDate: dateKey(120), fatherName: ['Ravi','Arun','Vijay','Suresh'][i % 4] + ' ' + last,
    motherName: ['Sudha','Priya','Divya','Anita'][i % 4] + ' ' + last,
    fatherPhone: String(9000000100 + i), motherPhone: String(9000000200 + i),
    parentEmail: 'parent' + i + '@example.org', address: (12 + i) + ' School Lane',
    city: school.city, district: school.city, state: school.state, postalCode: school.postalCode,
    previousYearDue: i % 9 === 7 ? 500 : 0, concessionAmount: i % 11 === 8 ? 750 : 0,
  };
  students.push(student);
  const fee = structures[grade].totalFee + student.previousYearDue - student.concessionAmount;
  const paid = example?.paid ?? (i % 5 === 4 ? 0 : i % 3 === 1 ? fee : fee - 2500);
  if (paid) recordPayment(student, paid, methods[i % methods.length], i % 17);
  let day = 0;
  for (const marks of attendance.values()) {
    marks.set(student.id, day === 0 && example ? (example.attendance.toLowerCase() === 'absent' ? 'absent' : 'present')
      : (i + day) % 17 === 6 ? 'absent' : 'present');
    day++;
  }
}

export function feeSummary(s: Student) {
  const baseFee = structures.find(f => f.classId === s.classId)?.totalFee ?? 0;
  const finalFee = Math.max(0, baseFee + s.previousYearDue - s.concessionAmount);
  const amountPaid = payments.filter(p => p.studentId === s.id).reduce((v, p) => v + p.amount, 0);
  return { baseFee, finalFee, amountPaid, balance: Math.max(0, finalFee - amountPaid),
    concessionAmount: s.concessionAmount, previousYearDue: s.previousYearDue };
}

export function studentView(s: Student, detailed = false) {
  const marks = Array.from(attendance, ([attendanceDate, day]) => ({
    id: attendanceDate, attendanceDate: attendanceDate.slice(0, 10),
    session: attendanceDate.endsWith(':afternoon') ? 'afternoon' : 'morning', status: day.get(s.id),
  })).filter(a => a.status).sort((a, b) => b.attendanceDate.localeCompare(a.attendanceDate));
  const present = marks.filter(a => a.status !== 'absent').length;
  return {
    ...s, ...classDetails(s), parentDetails: { ...s }, feeSummary: feeSummary(s),
    attendancePercentage: marks.length ? Math.round(100 * present / marks.length) : 0,
    ...(detailed && { attendance: marks, feeStructure: structures.find(f => f.classId === s.classId),
      payments: payments.filter(p => p.studentId === s.id) }),
  };
}

export function paymentList() {
  return [...payments].reverse().sort((a, b) => b.paymentDate.localeCompare(a.paymentDate));
}

export function classAttendance(date: string, section: string | null) {
  const marks = attendance.get(date);
  return classes.map(grade => {
    const enrolled = students.filter(s => s.classId === grade.id && (!section || s.sectionId === section));
    const marked = enrolled.map(s => marks?.get(s.id)).filter(Boolean);
    const absent = marked.filter(status => status === 'absent').length;
    return { classId: grade.id, className: grade.name, totalStudents: enrolled.length,
      present: marked.length - absent, absent };
  });
}

export function todayCollection() {
  const rows = payments.filter(p => p.paymentDate === dateKey());
  const sum = (method?: string) => rows.reduce((n, p) => n + (!method || p.paymentMethod === method ? p.amount : 0), 0);
  const total = sum(), cash = sum('cash'), upi = sum('UPI');
  return { total, cash, upi, other: total - cash - upi };
}

export function feeDashboard() {
  const ledger = students.map(s => ({ ...s, ...classDetails(s), ...feeSummary(s) }));
  const defaulters = ledger.filter(s => s.balance > 0).map(s => ({ ...s, totalDue: s.finalFee }));
  const sum = (key: keyof ReturnType<typeof feeSummary>, rows = ledger) => rows.reduce((n, item) => n + item[key], 0);
  const percent = (rows = ledger) => Math.round(100 * sum('amountPaid', rows) / (sum('finalFee', rows) || 1));
  const transactions = paymentList().filter(p => p.paymentDate === dateKey());
  const { total } = todayCollection();
  const paymentMethodBreakdown: Record<string, { amount: number; count: number }> = Object.create(null);
  for (const p of payments) {
    const entry = paymentMethodBreakdown[p.paymentMethod] ??= { amount: 0, count: 0 };
    entry.amount += p.amount;
    entry.count++;
  }
  return {
    metrics: {
      totalCollected: sum('amountPaid'), totalOutstanding: sum('balance'),
      totalPackageDue: sum('finalFee'), totalBaseFee: sum('baseFee'), totalPreviousYearDue: sum('previousYearDue'),
      totalConcessions: sum('concessionAmount'), totalPaymentsCount: payments.length,
      overallCollectionPercentage: percent(), defaultersCount: defaulters.length,
    },
    classBreakdown: classes.map(grade => {
      const rows = ledger.filter(s => s.classId === grade.id);
      return { classId: grade.id, className: grade.name, studentCount: rows.length,
        collectionPercentage: percent(rows), totalPaid: sum('amountPaid', rows), totalOutstanding: sum('balance', rows),
        defaultersCount: rows.filter(s => s.balance > 0).length };
    }),
    todaysAnalysis: { todaysTotal: total, todaysCount: transactions.length,
      todaysAvg: Math.round(total / (transactions.length || 1)), todaysTransactionsList: transactions },
    defaulters, paymentMethodBreakdown,
  };
}
