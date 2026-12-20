import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import crypto from 'crypto';
import { dbStore } from '../config/supabase';
import { createEnquirySchema } from '../validators/enquiry.validator';

const router = Router();

// Dedicated rate limiter for public enquiry submissions
const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many enquiries submitted from this connection. Please wait 15 minutes before trying again.'
  }
});

// POST /api/enquiries — Public enquiry submission endpoint
router.post('/', enquiryLimiter, (req, res) => {
  const parsed = createEnquirySchema.safeParse(req.body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return res.status(400).json({
      success: false,
      message: firstIssue?.message || 'Please check the enquiry form fields.',
      errors: parsed.error.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message
      }))
    });
  }

  const { fullName, email, phone, organization, enquiryType, description, website } = parsed.data;

  // Honeypot spam check
  if (website && website.trim().length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Submission rejected by spam protection.'
    });
  }

  // Prevent accidental duplicate submissions within 2 minutes
  const twoMinutesAgo = Date.now() - 2 * 60 * 1000;
  const duplicate = dbStore.enquiries.find(
    (enq) =>
      enq.email.toLowerCase() === email.toLowerCase() &&
      enq.enquiryType === enquiryType &&
      enq.description.trim().toLowerCase() === description.trim().toLowerCase() &&
      new Date(enq.createdAt).getTime() >= twoMinutesAgo
  );

  if (duplicate) {
    return res.status(409).json({
      success: false,
      message: `This enquiry (${duplicate.enquiryId}) was already submitted. Our team has received it.`
    });
  }

  const nextSeq = dbStore.enquiries.length + 1;
  const enquiryId = `ENQ-${String(nextSeq).padStart(4, '0')}`;
  const nowIso = new Date().toISOString();

  const newEnquiry = {
    id: crypto.randomUUID(),
    enquiryId,
    fullName,
    email,
    phone,
    organization: organization || '',
    enquiryType,
    description,
    status: 'New',
    assignedAgent: 'agent@pssr.com',
    assignedAgentName: 'PSSR Authorized Agent',
    followUpNotes: '',
    internalNotes: '',
    followUpHistory: [
      {
        id: crypto.randomUUID(),
        action: 'Enquiry Received',
        note: `Submitted via public website (${enquiryType})`,
        by: 'System',
        createdAt: nowIso
      }
    ],
    createdAt: nowIso,
    updatedAt: nowIso
  };

  dbStore.enquiries.unshift(newEnquiry);
  if (!dbStore.saveToDisk()) {
    // Keep an unsaved request out of the duplicate check so the visitor can retry.
    dbStore.enquiries.shift();
    return res.status(503).json({
      success: false,
      message: 'We couldn’t save your request. Please try again in a moment.'
    });
  }

  return res.status(201).json({
    success: true,
    message: 'Thank you for reaching out! Your enquiry has been received. Our team will get in touch with you.',
    data: {
      id: newEnquiry.id,
      enquiryId: newEnquiry.enquiryId,
      status: newEnquiry.status,
      createdAt: newEnquiry.createdAt
    }
  });
});

export default router;
