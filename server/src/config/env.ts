import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

// Load .env file from root or server dir
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform((val) => parseInt(val, 10)).default('5000'),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  SUPABASE_URL: z.string().optional().default(''),
  SUPABASE_ANON_KEY: z.string().optional().default(''),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(''),
  GEMINI_API_KEY: z.string().optional().default(''),
  TWILIO_ACCOUNT_SID: z.string().optional().default(''),
  TWILIO_AUTH_TOKEN: z.string().optional().default(''),
  TWILIO_PHONE_NUMBER: z.string().optional().default(''),
  JWT_SECRET: process.env.NODE_ENV === 'production'
    ? z.string().min(32)
    : z.string().min(16).default('vidyut-local-development-only'),
  JWT_EXPIRES_IN: z.string().default('12h'),
  AGENT_PASSWORD: z.string().optional().default(''),
  LOG_LEVEL: z.string().default('info')
});

export const env = envSchema.parse(process.env);

// Canonical public site for links sent outside the signed-in portal.
export const publicSite = 'https://school-os-gray-nine.vercel.app';

export const localOnly = env.NODE_ENV === 'development' && process.env.VIDYUT_LOCAL_ONLY === '1';
