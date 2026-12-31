// In-memory school, database and storage. No environment files, SMS or cloud access.
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const express = require('express');
const jwt = require('jsonwebtoken');
const id = crypto.randomUUID;
const school = { id: id(), name: 'Example & Co School', address: 'Test Campus', phone: '' };
const year = { id: id(), schoolId: school.id, isCurrent: true };
const student = { id: id(), schoolId: school.id, fullName: 'Sample Student', registrationNumber: 'TEST-1', classId: id(), sectionId: id() };
const parent = { school_id: school.id, student_id: student.id, father_name: 'Sample Parent', father_phone: '09876543210' };
const fees = { id: id(), schoolId: school.id, studentId: student.id, academicYearId: year.id,
  baseFee: 24000, finalFee: 24000, amountPaid: 0, balance: 24000 };
const dbStore = {
  schools: [school], academicYears: [year], students: [student], studentParents: [parent],
  classes: [{ id: student.classId, schoolId: school.id, name: 'VII' }],
  sections: [{ id: student.sectionId, schoolId: school.id, name: 'B' }],
  payments: [], studentFees: [fees], feeStructures: [], profiles: [], schoolMembers: [], staffPermissions: [],
  saveToDisk() {}
};
const tables = {
  students: [{ id: student.id, school_id: school.id, full_name: student.fullName,
    registration_number: student.registrationNumber, class_id: student.classId, section_id: student.sectionId }],
  student_parents: [parent], student_fees: [], payments: []
};
const objects = new Map();
const storage = {
  public: false,
  async getBucket() { return { data: { public: this.public } }; },
  from(bucket) {
    assert.equal(bucket, 'vidyut-fee-receipts');
    return {
      async upload(path, bytes, options) {
        assert.equal(options.upsert, false);
        assert.equal(options.contentType, 'application/pdf');
        if (objects.has(path)) return { error: { message: 'Resource already exists' } };
        objects.set(path, bytes);
        return {};
      },
      async download(path) {
        const bytes = objects.get(path);
        return bytes ? { data: new Blob([bytes], {type:'application/pdf'}) } : {error:{message:'Not found'}};
      }
    };
  }
};
const supabaseAdmin = {
  storage,
  from(name) {
    let rows = tables[name];
    assert.ok(rows, 'Unexpected table ' + name);
    return {
      select() { return this; },
      eq(field, value) { rows = rows.filter(r => r[field] === value); return this; },
      async maybeSingle() { return { data: rows[0] }; },
      async insert(batch) { rows.push(...batch); return {}; },
      async upsert(batch) { rows.splice(0, rows.length, ...batch); return {}; }
    };
  }
};
const env = { JWT_SECRET: id(), JWT_EXPIRES_IN: '5m' };
for (const [key, exports] of Object.entries({ supabase: { dbStore, supabaseAdmin }, env: { localOnly: false, env, publicSite:'https://vidyut.invalid' } })) {
  const filename = require.resolve('../dist/config/' + key);
  require.cache[filename] = { id: filename, filename, loaded: true, exports };
}
const { SmsService } = require('../dist/services/sms.service');
let smsCount = 0;
SmsService.sendSms = async () => { smsCount++; return { status: 'sent' }; };
function session(schoolId, role = 'admin', permissions = []) {
  const userId = id();
  dbStore.profiles.push({ id: userId, full_name: 'Test Cashier' });
  dbStore.schoolMembers.push({ user_id: userId, school_id: schoolId, status: 'active', role });
  permissions.forEach(permission_key => dbStore.staffPermissions.push({ school_id: schoolId, user_id: userId, permission_key }));
  return jwt.sign({ userId, role, schoolId }, env.JWT_SECRET, { expiresIn: '5m' });
}
const token = session(school.id);
const app = express();
// Local equivalent of the public Vercel receipt rewrite.
app.use((req, res, next) => {
  req.url = req.url.replace(/^\/r\//, '/api/payments/shared/');
  next();
});
require('../dist/middleware/asyncErrors');
app.use(express.json());
app.get('/api/auth/ready', (_req, res) => res.sendStatus(204));
app.use('/api/auth', require('../dist/routes/auth.routes').default);
app.use('/api/payments', require('../dist/routes/payment.routes').default);
app.get('/api/students', (_, res) => res.json({success:true,data:[{...student,feeSummary:fees}]}));
app.get('/api/classes', (_, res) => res.json({success:true,data:dbStore.classes}));
app.get('/api/fees/student-fees/:id/summary', (_, res) => res.json({success:true,feeSummary:fees}));
app.use((err, req, res, next) => res.status(err.statusCode || 500).json({ success:false, message:err.message }));
module.exports = { app, dbStore, school, student, fees, parent, token, session, tables, storage, objects, env, smsCount: () => smsCount };
