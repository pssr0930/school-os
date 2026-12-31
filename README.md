# School OS — Multi-Tenant K-12 School ERP Platform

A modern, cloud-native, multi-tenant School Operating System for K-12 institutions.

## Tech Stack
- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **Database**: Supabase Cloud PostgreSQL + In-Memory Hybrid Store
- **AI**: Google Gemini 2.5 Flash
- **SMS**: Twilio Gateway
- **Auth**: JWT + bcryptjs + RBAC

## Features
- 🏫 Multi-tenant school isolation (zero cross-school data leakage)
- 🎓 Student Information System (SIS) with full profile management
- 💰 Fee collection, receipts, and ledger management
- 📊 Real-time attendance tracking with SVG analytics
- 🤖 AI-powered administrative insights (Google Gemini)
- 📱 SMS broadcast engine for parent notifications
- 🔐 Role-based access control (Admin / Staff / Teacher / Agent)
- 🖨️ Dual-copy A4 printable fee receipts

## Quick Start

### Backend
```bash
cd server
npm install
# Copy .env.example to .env and fill in your values
npm run dev
```

### Frontend
```bash
cd client
npm install
npm run dev
```

## Environment Variables (server/.env)
```
PORT=5000
JWT_SECRET=your_jwt_secret
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_supabase_service_key
GEMINI_API_KEY=your_gemini_api_key
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=your_twilio_number
```

## Fee receipt sharing

Cashiers can share from the payment confirmation, payment history or receipt preview. VIDYUT opens a WhatsApp draft for review. The cashier presses Send. No delivery status is inferred. Payment SMS is manual and requires the server's Twilio settings.

The existing A4 PDF is stored in the private Supabase bucket `vidyut-fee-receipts` using the server's service role. The WhatsApp message includes a signed VIDYUT link without a Supabase query token. Anyone holding the link can download that PDF for 24 hours. Sharing again creates a link without posting another payment. The files remain private after links expire. Set `publicSite` in the server configuration to the production site that proxies `/api` when changing domains.

An online gateway is not bundled. A trusted server integration must verify settlement with its provider before writing the payment and updating the fee ledger. On the current schema it sets `payments.idempotency_key` to `verified-online:<provider>:<transaction-id>` once per transaction. The cashier API rejects this reserved prefix. Return the cashier to `/admin/payments?verifiedPaymentId=<payment UUID>`. VIDYUT checks the school's persisted payment before opening the confirmation. A return URL or UPI reference alone cannot verify a payment.

## License
Proprietary — All rights reserved.
