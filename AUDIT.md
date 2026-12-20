# VIDYUT "One School Day" — Phase 0 Audit

**Git Branch:** `redesign-one-day` (branched from `main`)
**Scope:** Replace marketing page `/` (`SaasLandingPage.tsx`) completely with the "One School Day" architectural 3D narrative experience. Backend, routes, auth, and portal functionality remain completely untouched.

---

## 1. Routes (`client/src/App.tsx`)
- **Public & Marketing**
  - `/` → `SaasLandingPage` *(target of redesign)*
  - `/portal`, `/find-school` → `SchoolCodeEntryPage`
  - `/school`, `/school/:schoolCode` → `LandingPage`
  - `/register-school` → `<Navigate to="/" replace />`
- **Authentication**
  - `/admin/login`, `/staff/login`, `/login` → `LoginPage`
  - `/forgot-password` → `ForgotPasswordPage`
  - `/reset-password` → `ResetPasswordPage`
- **Agent Portal**
  - `/agent` → `<Navigate to="/agent/dashboard" replace />`
  - `/agent/login` → `AgentLoginPage`
  - `/agent/dashboard` → `AgentDashboardPage`
- **Admin Portal** (`/admin/*`, `ProtectedRoute allowedRoles={['admin']}` inside `AppShell`)
  - `dashboard`, `analytics`, `fee-dashboard`, `students`, `students/new`, `students/:studentId`, `students/:studentId/edit`, `attendance`, `fees`, `fees/structure`, `payments`, `sms`, `staff`, `staff/new`, `settings`
- **Staff Portal** (`/staff/*`, `ProtectedRoute allowedRoles={['staff', 'teacher']}` with `requiredPermission` inside `AppShell`)
  - `dashboard`, `fee-dashboard`, `students`, `students/new`, `students/:studentId`, `students/:studentId/edit`, `attendance`, `fees`, `fees/structure`, `payments`, `sms`, `profile`

---

## 2. Components (`client/src/components/`)
- **Core Portal & Shared UI (PRESERVE UNTOUCHED):**
  `AppShell.tsx`, `AdminSidebar.tsx`, `StaffSidebar.tsx`, `TopNavbar.tsx`, `ProtectedRoute.tsx`, `Modal.tsx`, `PasswordInput.tsx`, `PrintableReceipt.tsx`, `StatCard.tsx`, `PageHeader.tsx`, `ThemeToggle.tsx`, `MobileNavCards.tsx`, `AiInsightsWidget.tsx`, `AnimatedNumber.tsx`, `VidyutWordmark.tsx`, `CinematicCursorGlow.tsx`, `ScrollProgressBar.tsx`, `SpotlightCard.tsx`.
- **Landing Modules (`client/src/components/landing/` — SAFE TO DISCARD/REBUILD):**
  `HeroCanvas3D.tsx`, `BrandStorySection.tsx`, `CapabilityVisual.tsx`, `DemoMultiStepForm.tsx`, `MagneticButton.tsx`.

---

## 3. API Calls, Auth & Mounted Server Routes
- **Frontend API Client (`client/src/services/api.ts`):**
  - Axios instance with `baseURL: '/api'` and `timeout: 10000`.
  - Vite dev proxy (`client/vite.config.ts`) forwards `/api` → `http://localhost:5000`.
  - Request interceptor attaches Bearer token from `localStorage` (`school_os_staff_token`, `school_os_admin_token`, `agent_token`, `school_os_token`) based on `window.location.pathname`.
- **Auth Context (`client/src/context/AuthContext.tsx`):**
  - Verifies session on mount via `GET /api/auth/me`.
  - Exposes `user`, `school`, `isLoading`, `login`, `logout`, `hasPermission`, `refreshSession`, `updateSchoolData`, `enterSchoolAsAgent`.
- **Server API Mounts (`server/src/server.ts`):**
  - `/api/auth`, `/api/schools`, `/api/agent`, `/api/dashboard`, `/api/students`, `/api/classes`, `/api/attendance`, `/api/fees`, `/api/student-fees`, `/api/payments`, `/api/sms`, `/api/staff`, `/api/ai`, `/api/enquiries`, `/health`.
- **Public Landing API Calls:**
  - `GET /api/schools/public-list`
  - `POST /api/enquiries`

---

## 4. Environment Variables
- **Client (`client/`):** No `.env*` files present; relies on Vite `/api` proxy in development and same-origin `/api` in production.
- **Server (`server/src/config/env.ts`):** `NODE_ENV`, `PORT`, `CLIENT_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `AGENT_PASSWORD`, `LOG_LEVEL`.

---

## 5. Existing Demo / Enquiry Endpoint
- **Route:** `POST /api/enquiries` (`server/src/routes/enquiry.routes.ts`)
- **Validator (`createEnquirySchema` in `server/src/validators/enquiry.validator.ts`):**
  - `fullName`: string (`2..120` chars)
  - `email`: valid email (`<=160` chars)
  - `phone`: string (`7..25` chars, `/^[0-9+\-\s()]+$/`)
  - `organization`: optional string (`<=160` chars, School Name)
  - `enquiryType`: `'School OS' | 'Custom Software' | 'Web Development' | 'Automation' | 'Other'`
  - `description`: string (`10..2000` chars)
  - `website`: optional honeypot field (must be empty)
- **Responses:** `201 Created` (`{ success: true, message, data: { enquiryId, ... } }`), `400` validation error, `409` duplicate within 2 minutes, `429` rate limit (20 requests / 15 min).

---

## 6. Dependencies Installed for Redesign (`client/package.json`)
- `three` (`^0.187.0`) + `@types/three` (`^0.187.0`)
- `@react-three/fiber` (`^8.17.10`, React 18 compatible)
- `@react-three/drei` (`^9.114.3`, React 18 compatible)
- `gsap` (`^3.15.1`, includes ScrollTrigger)
- `framer-motion` (`^15.0.1`)
- Verified: **no** `lenis` or smooth-scroll hijacking package is installed.

---

## 7. What Must Be Preserved
1. All portal routes (`/portal`, `/login`, `/admin/*`, `/staff/*`, `/agent/*`, `/school/:schoolCode`) and permission guards (`ProtectedRoute`).
2. `AuthContext` JWT storage keys (`school_os_admin_token`, `school_os_staff_token`, `agent_token`, `school_os_token`) and `api.ts` interceptors.
3. All existing backend services, validators, and `POST /api/enquiries` contract.
4. `MotionConfig reducedMotion="user"` and `ThemeProvider` wrappers in `client/src/App.tsx`.
