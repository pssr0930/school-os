import { z } from 'zod';

export const ENQUIRY_TYPES = [
  'School OS',
  'Custom Software',
  'Web Development',
  'Automation',
  'Other'
] as const;

export const ENQUIRY_STATUSES = [
  'New',
  'In Progress',
  'Completed'
] as const;

export const createEnquirySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(120, 'Full name is too long.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email address is too long.'),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone number.')
    .max(25, 'Phone number is too long.')
    .regex(/^[0-9+\-\s()]+$/, 'Phone number contains invalid characters.'),
  organization: z
    .string()
    .trim()
    .max(160, 'Organization name is too long.')
    .optional()
    .default(''),
  enquiryType: z.enum(ENQUIRY_TYPES, {
    errorMap: () => ({ message: 'Please select a valid enquiry type.' })
  }),
  description: z
    .string()
    .trim()
    .min(10, 'Please describe your project or requirement (at least 10 characters).')
    .max(2000, 'Description cannot exceed 2,000 characters.'),
  // Honeypot anti-spam field — must remain empty
  website: z.string().max(200).optional().default('')
});

export const updateEnquirySchema = z.object({
  status: z.enum(ENQUIRY_STATUSES).optional(),
  followUpNotes: z.string().trim().max(2000).optional(),
  internalNotes: z.string().trim().max(2000).optional(),
  followUpEntry: z.string().trim().min(2).max(1000).optional(),
  assignedAgent: z.string().trim().max(120).optional()
});
