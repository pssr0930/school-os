import { Router, raw } from 'express';
import { requireAuth } from '../middleware/auth';
import { downloadReceipt, maxPdfBytes, receiptVersion, shareReceipt } from '../services/receiptShare';
import { validateBody } from '../middleware/validate';
import { recordPaymentSchema } from '../validators/payment.validator';
import { PaymentService } from '../services/payment.service';

const router = Router();

// GET /api/payments (Accessible for Admin and Staff with payments.view, payments.record, fees.manage, or fees.view)
router.get('/', requireAuth, (req, res, next) => {
  if (req.user?.role === 'admin') return next();
  const perms = req.user?.permissions || [];
  if (
    perms.includes('payments.view') || 
    perms.includes('payments.record') || 
    perms.includes('fees.manage') || 
    perms.includes('fees.view')
  ) {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Missing required permission to view payment records.' });
}, async (req, res) => {
  const filters = {
    paymentMethod: req.query.paymentMethod as string,
    search: req.query.search as string
  };
  const list = await PaymentService.getPayments(req.schoolId!, filters);
  res.json({ success: true, count: list.length, data: list });
});

// POST /api/payments
router.post('/', requireAuth, (req, res, next) => {
  if (req.user?.role === 'admin') return next();
  const perms = req.user?.permissions || [];
  if (
    perms.includes('payments.record') || 
    perms.includes('fees.manage')
  ) {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Missing required permission to record payments.' });
}, validateBody(recordPaymentSchema), async (req, res, next) => {
  try {
    const result = await PaymentService.recordPayment(req.schoolId!, req.user!.userId, req.body);
    res.status(201).json({
      success: true,
      message: 'Payment recorded & receipt generated successfully',
      data: result
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/payments/:id/retry-sms
router.post('/:id/retry-sms', requireAuth, (req, res, next) => {
  if (req.user?.role === 'admin') return next();
  const perms = req.user?.permissions || [];
  if (
    perms.includes('payments.record') || 
    perms.includes('fees.manage') ||
    perms.includes('sms.send')
  ) {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Missing required permission to retry payment SMS.' });
}, async (req, res, next) => {
  try {
    const result = await PaymentService.retryPaymentSms(req.schoolId!, req.params.id, req.user!.userId);
    if (!result) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }
    res.json({
      success: result.smsResult.status === 'sent',
      message: result.alreadySent
        ? 'SMS confirmation was already sent for this payment.'
        : result.smsResult.status === 'sent'
          ? `Confirmation SMS sent to ${result.smsResult.recipientPhone}`
          : (result.smsResult.error || 'Failed to send confirmation SMS.'),
      data: result
    });
  } catch (err) {
    next(err);
  }
});

// Parents only need the signed link. Never redirect to a raw storage URL.
router.get('/shared/:ticket.pdf', async (req, res) => {
  res.set({
    'Cache-Control': 'private, no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex, nofollow, noarchive'
  });
  try {
    const pdf = await downloadReceipt(req.params.ticket);
    res.attachment('VIDYUT-Fee-Receipt.pdf').send(pdf);
  } catch (err: any) {
    if (err.statusCode === 403 || err.statusCode === 410) {
      return res.status(err.statusCode).type('text').send(
        'This fee receipt link is invalid or has expired. Please ask the school to share a new link.');
    }
    res.status(503).type('text').send('The fee receipt is temporarily unavailable. Please try again shortly.');
  }
});

// This operation cannot create or change a payment, or send a message.
router.post('/:id/receipt/share', requireAuth, (req, res, next) => {
  const user = req.user!;
  if (user.role === 'admin' || user.permissions.includes('payments.record') ||
      user.permissions.includes('fees.manage')) return next();
  return res.status(403).json({ success: false, message: 'Cashier access is required to share receipts.' });
}, raw({ type: 'application/pdf', limit: maxPdfBytes, inflate: false }), async (req, res) => {
  if (!req.is('application/pdf')) return res.sendStatus(415);
  const receipt = await PaymentService.getReceiptDetails(req.schoolId!, req.params.id, true);
  if (!receipt) return res.status(404).json({ success: false, message: 'Saved receipt unavailable.' });
  const data = await shareReceipt(req.schoolId!, req.params.id, receipt, req.body);
  res.set('Cache-Control', 'private, no-store').json({ success: true, data });
});

// GET /api/payments/:id/receipt
router.get('/:id/receipt', requireAuth, (req, res, next) => {
  if (req.user?.role === 'admin') return next();
  const perms = req.user?.permissions || [];
  if (
    perms.includes('payments.view') || 
    perms.includes('payments.record') || 
    perms.includes('fees.manage') || 
    perms.includes('fees.view')
  ) {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Missing required permission to view receipt.' });
}, async (req, res) => {
  const verifiedReturn = req.query.verified === '1';
  const receipt = await PaymentService.getReceiptDetails(req.schoolId!, req.params.id,
    verifiedReturn || req.query.share === '1');
  if (!receipt) {
    return res.status(404).json({ success: false, message: 'Receipt not found' });
  }
  if (receipt.settlement === 'unconfirmed' || (verifiedReturn && receipt.settlement !== 'verified')) {
    return res.status(409).json({ success: false, message: 'This payment has not been verified.' });
  }
  res.set('Cache-Control', 'private, no-store').json({
    success: true, data: { ...receipt, version: receiptVersion(receipt) }
  });
});

export default router;
