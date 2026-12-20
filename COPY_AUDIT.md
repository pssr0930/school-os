# VIDYUT — Copy Audit (BEFORE -> WITH VIDYUT Role Story)

This document verifies every product claim used in `client/src/scene/chapters.ts` and the Stage `BEFORE -> WITH VIDYUT` UI directly against the source code in `server/src/` and `client/src/`.

---

## 1. Module Verification Summary

| Module | Source Files Read | Verified Behaviour in Code |
| :--- | :--- | :--- |
| **Attendance & Absentee SMS** | `server/src/routes/attendance.routes.ts`, `server/src/services/attendance.service.ts`, `server/src/services/sms.service.ts`, `client/src/pages/admin/AttendancePage.tsx`, `client/src/pages/staff/StaffAttendancePage.tsx` | Teachers/staff with `attendance.mark` / `attendance.view` select class, section, and date to fetch active students (`GET /api/attendance/class`), toggle `present` / `absent` / `late`, and save records once (`POST /api/attendance`). Users with `sms.send` can trigger `POST /api/attendance/send-absence-notifications` to dispatch Twilio SMS alerts (`SmsService.sendSms`, with dev mock mode if Twilio env is omitted) when `school.attendanceSmsEnabled` is enabled. No WhatsApp sending exists. |
| **Admissions, Directory & Concessions** | `server/src/services/student.service.ts`, `server/src/services/fee.service.ts`, `server/src/services/staff.service.ts` | `StudentService.createStudent` creates the student record (`students`), parent/guardian contacts (`studentParents`), and initial class fee summary (`studentFees`) together in one admission flow. `FeeService.applyConcession` logs concessions in `feeConcessions` and recalculates `concessionAmount`, `finalFee`, and `balance` on the student fee record. `StaffService` stores teacher/staff profiles and permission keys in one directory. |
| **Fees, Payments & Receipts** | `server/src/services/payment.service.ts`, `server/src/services/fee.service.ts`, `client/src/components/PrintableReceipt.tsx` | `PaymentService.recordPayment` records each payment (`cash`, `UPI`, `bank_transfer`, `cheque`, `other`) with `recordedBy`, idempotency guard (`idempotencyKey`), and sequential receipt number (`REC-00001`), updates `studentFees` (`amountPaid`, `balance`, `status`), and renders a printable/PDF `PARENT COPY` / `SCHOOL COPY` receipt (`PrintableReceipt`). |
| **Principal / Analytics & Fee Overview** | `server/src/routes/dashboard.routes.ts`, `client/src/pages/admin/AdminAnalyticsPage.tsx`, `client/src/pages/admin/FeeDashboardPage.tsx` | `GET /api/dashboard/summary` returns active student/staff counts and today's fee collection (`total`, `cash`, `upi`, `other`). `GET /api/dashboard/attendance` returns class-by-class `present`, `absent`, and `unmarked` counts by date and section. `GET /api/fees/dashboard` returns class-wise fee breakdown and pending balance lists. |

---

## 2. Prompt Claim Verification Matrix

| Claim Checked | Status | Evidence & Copy Decision |
| :--- | :--- | :--- |
| **Parent messaging (`WhatsApp / SMS / notification`):** Does VIDYUT send messages itself? | **PARTIAL / SMS VERIFIED, WHATSAPP UNVERIFIED** | `SmsService.sendSms` dispatches **SMS** via Twilio (with `mock_sent` dev fallback) for absentee alerts (`AttendanceService.sendAbsenceNotifications`), payment confirmations (`PaymentService.dispatchPaymentConfirmationSms`), and fee/holiday campaigns (`SmsCampaignPage`). Zero WhatsApp API integration exists. **Decision:** Kept `"Type the update into WhatsApp groups"` only under `BEFORE`, excluded WhatsApp from `WITH VIDYUT`, and added `"Send absentee SMS alerts from the same screen"` alongside `"Mark attendance in one place"`. |
| **Teacher:** `"Mark attendance in one place"` | **VERIFIED** | `AttendancePage` / `StaffAttendancePage` + `POST /api/attendance` record class/section attendance once per student and sync to `dbStore` + Supabase. |
| **Office Admin:** `"Admission, fee and concession in one student record"` | **VERIFIED** | `StudentService.createStudent` initializes `students`, `studentParents`, and `studentFees`; `FeeService.applyConcession` updates `finalFee` and `balance` on the same student's fee record. |
| **Accountant:** Fraud prevention / `"trust"` vs logging payment & receipts | **UNVERIFIED FOR FRAUD/TRUST; PAYMENT LOG & RECEIPTS VERIFIED** | Code does not claim or implement anti-fraud guarantees or cryptographic tampering detection. It does log each payment with `recordedBy`, `idempotencyKey`, sequential `receiptNumber`, updated fee balance (`studentFees`), and printable receipt (`PrintableReceipt`). **Decision:** Omitted fraud/"trust" claims; kept copy strictly to `"Log the payment once"` and `"Fee record updates from it"`. |
| **Principal:** `"Open attendance and fee details yourself"` | **VERIFIED** | `AdminAnalyticsPage` (`/api/dashboard/summary`, `/api/dashboard/attendance`) and `FeeDashboardPage` (`/api/fees/dashboard`) expose class attendance and collection/defaulter tables directly to admin/principal roles. |
| **Metrics, customers, testimonials:** Numbers, percentages, school names, timings | **UNVERIFIED / OMITTED** | Zero fabricated numbers, timing claims (`"in seconds"`), customer logos, or testimonials appear in any chapter. |
