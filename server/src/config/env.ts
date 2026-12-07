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
  SUPABASE_URL: z.string().default('https://nzfasftoimnfnuvakwdc.supabase.co'),
  SUPABASE_ANON_KEY: z.string().optional().default(''),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(''),
  GEMINI_API_KEY: z.string().optional().default(''),
  TWILIO_ACCOUNT_SID: z.string().optional().default(''),
  TWILIO_AUTH_TOKEN: z.string().optional().default(''),
  TWILIO_PHONE_NUMBER: z.string().optional().default(''),
  JWT_SECRET: z.string().min(16).default('vidyut-pssr-dev-jwt-secret-change-in-prod-2026'),
  JWT_EXPIRES_IN: z.string().default('12h'),
  AGENT_PASSWORD: z.string().optional().default('agent123'),
  LOG_LEVEL: z.string().default('info')
});

export const env = envSchema.parse(process.env);
