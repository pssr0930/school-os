import { createHash, createHmac, timingSafeEqual } from 'crypto';
import { supabaseAdmin } from '../config/supabase';
import { env, localOnly, publicSite } from '../config/env';
import { validatePhoneNumber } from './sms.service';

const bucketName = 'vidyut-fee-receipts';
const lifetime = 24 * 60 * 60;
export const maxPdfBytes = 3 * 1024 * 1024;

export function parentMobile(parent: any): string {
  // Emergency contacts have not necessarily consented to receive financial information.
  for (const key of ['father', 'mother', 'guardian']) {
    const raw = String(parent?.[key + 'Phone'] || parent?.[key + '_phone'] || '').trim();
    const value = raw.replace(/[\s().-]/g, '').replace(/^00/, '+');
    if (!/^(?:\+\d{10,15}|(?:0|91)?[6-9]\d{9})$/.test(value)) continue;
    const { valid, formatted } = validatePhoneNumber(value);
    if (valid && (!formatted.startsWith('+91') || /^\+91[6-9]\d{9}$/.test(formatted))) return formatted;
  }
  return '';
}

// Only trust settlement information from the school's ledger, never the browser
// return URL, a UPI reference or a client's claim that a payment was verified.
export function settlement(row: any): 'verified' | 'manual' | 'unconfirmed' {
  const status = String(row.payment_status || row.status || '').toLowerCase();
  // The existing ledger has no status column. A trusted gateway callback can
  // reserve its provider/transaction key after verification. Cashiers can't set it.
  const gatewayKey = String(row.idempotency_key || '');
  const online = /^(online|gateway|card_online|online_payment)$/i.test(row.payment_method || row.paymentMethod)
    || row.source === 'online' || !!row.gateway_payment_id || gatewayKey.startsWith('verified-online:');
  if (row.verified === false || row.is_verified === false ||
      (status && !['success','successful','verified','paid','settled','captured','completed'].includes(status))) {
    return 'unconfirmed';
  }
  if (/^verified-online:[\w-]+:[\w.-]+$/.test(gatewayKey) ||
      row.verified === true || row.is_verified === true || row.verified_at || status === 'verified' ||
      (online && status)) return 'verified';
  return online ? 'unconfirmed' : 'manual';
}

export function receiptVersion(receipt: any) {
  const { school, student, payment, feeSummary, feeStructure, recordedByName } = receipt;
  return createHash('sha256').update(JSON.stringify([
    school.id, school.name, school.logoUrl || school.logo_url, school.schoolCode || school.school_code,
    school.address, school.city, school.state, school.postalCode, school.phone, school.email,
    student, payment.id, payment.receiptNumber, payment.paymentDate, payment.paymentMethod,
    payment.amount, payment.transactionReference, payment.notes, feeSummary, feeStructure, recordedByName
  ])).digest('hex');
}

function problem(statusCode: number, message: string) {
  return Object.assign(new Error(message), { statusCode });
}

async function privateStorage(createIfMissing = false) {
  const storage = supabaseAdmin.storage;
  let { data: bucket, error } = await storage.getBucket(bucketName);
  if (createIfMissing && error && /not found|does not exist/i.test(error.message)) {
    // A concurrent first share may have created the bucket. Recheck its privacy.
    await storage.createBucket(bucketName, {
      public: false, fileSizeLimit: maxPdfBytes, allowedMimeTypes: ['application/pdf']
    });
    bucket = (await storage.getBucket(bucketName)).data;
  }
  if (!bucket || bucket.public !== false) throw problem(503, 'Private receipt storage is unavailable.');
  return storage.from(bucketName);
}

const objectPath = (id: string) => 'shared/' + id + '.pdf';

// 16-byte opaque storage ID, 4-byte expiry and a 128-bit HMAC tag fit in
// 48 URL-safe characters without a public link shortener or lookup table.
function tag(payload: Buffer) {
  return createHmac('sha256', env.JWT_SECRET).update('vidyut-receipt-v2:').update(payload).digest().subarray(0, 16);
}

function readTicket(ticket: string) {
  if (/^[A-Za-z0-9_-]{48}$/.test(ticket)) {
    const bytes = Buffer.from(ticket, 'base64url');
    if (!timingSafeEqual(tag(bytes.subarray(0, 20)), bytes.subarray(20))) throw problem(403, 'Invalid receipt link.');
    return { id: bytes.subarray(0, 16).toString('hex'), expires: bytes.readUInt32BE(16) };
  }
  // Honor previously shared links until their original expiry.
  const parts = /^([a-f0-9]{64})-([0-9]{10})-([a-f0-9]{64})$/.exec(ticket);
  if (!parts) throw problem(403, 'Invalid receipt link.');
  const mac = createHmac('sha256', env.JWT_SECRET).update('vidyut-receipt-v1:' + parts[1] + '-' + parts[2]).digest();
  if (!timingSafeEqual(mac, Buffer.from(parts[3], 'hex'))) throw problem(403, 'Invalid receipt link.');
  return { id: parts[1], expires: Number(parts[2]) };
}

export async function downloadReceipt(ticket: string) {
  const { id, expires } = readTicket(ticket);
  if (expires <= Math.floor(Date.now() / 1000)) {
    throw problem(410, 'Receipt link expired.');
  }
  const bucket = await privateStorage();
  const { data, error } = await bucket.download(objectPath(id));
  if (error || !data || data.size > maxPdfBytes || data.type !== 'application/pdf') {
    throw problem(503, 'Receipt unavailable.');
  }
  return Buffer.from(await data.arrayBuffer());
}

export async function shareReceipt(schoolId: string, paymentId: string, receipt: any, pdf: Buffer) {
  const { payment, student, school, feeSummary } = receipt;
  if (!schoolId || school.id !== schoolId || (payment.schoolId || payment.school_id) !== schoolId ||
      payment.id !== paymentId || !student.id || student.id !== (payment.studentId || payment.student_id)) {
    throw problem(404, 'Receipt not found.');
  }
  if (!student.parentMobile || feeSummary?.balance == null || !Number.isFinite(Number(feeSummary.balance)) ||
      !(Number(payment.amount) > 0) || !payment.receiptNumber || !payment.paymentDate) {
    throw problem(422, 'Check the parent mobile number and fee balance before sharing.');
  }
  if (receipt.settlement === 'unconfirmed') throw problem(409, 'Payment has not been confirmed.');
  if (localOnly) throw problem(503, 'Private receipt storage is unavailable offline.');
  const version = receiptVersion(receipt);
  if (!Buffer.isBuffer(pdf) || pdf.length > maxPdfBytes || !pdf.subarray(0, 8).toString().startsWith('%PDF-1.') ||
      !pdf.subarray(-12).toString().trimEnd().endsWith('%%EOF') ||
      !pdf.subarray(-2048).includes('/Subject (VIDYUT-' + version + ')') ||
      !pdf.subarray(-2048).includes('/Producer (jsPDF ') || !pdf.includes('/Subtype /Image') ||
      !pdf.includes('/Count 1\n') ||
      /\/(?:JavaScript|JS|Launch|EmbeddedFile|RichMedia|AcroForm|Filespec|URI|AA|ObjStm)\b/.test(pdf.toString('latin1'))) {
    throw problem(409, 'Receipt details changed or the PDF is invalid. Reopen the receipt and try again.');
  }
  // All path segments are derived from the authorized receipt. No caller-supplied
  // storage key, public URL or overwrite access. Repeat shares reuse this version.
  const ids = [schoolId, student.id, payment.id];
  if (!ids.every(id => /^[a-zA-Z0-9_-]+$/.test(id))) throw problem(400, 'Invalid receipt identifier.');
  // Bind the object to this tenant, student, payment and exact render without
  // exposing their identifiers or a Supabase token in a parent's message.
  const id = createHash('sha256').update(JSON.stringify(ids)).update(pdf).digest().subarray(0, 16);
  const path = objectPath(id.toString('hex'));
  const bucket = await privateStorage(true);
  const { error } = await bucket.upload(path, pdf, {
    contentType: 'application/pdf', cacheControl: '0', upsert: false
  });
  if (error && !/already exists|duplicate/i.test(error.message)) {
    throw problem(503, 'Receipt upload failed. Please try again.');
  }
  const payload = Buffer.alloc(20);
  id.copy(payload);
  payload.writeUInt32BE(Math.floor(Date.now() / 1000) + lifetime, 16);
  const ticket = Buffer.concat([payload, tag(payload)]).toString('base64url');
  const url = publicSite + '/r/' + ticket + '.pdf';
  return { url, expiresIn: lifetime, phone: student.parentMobile };
}
