-- ========================================================
-- SCHOOL OS - PRODUCTION MULTI-TENANT DATABASE SCHEMA
-- ========================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. SCHOOLS TABLE
CREATE TABLE IF NOT EXISTS public.schools (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    school_code VARCHAR(50) UNIQUE NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL,
    website VARCHAR(255),
    logo_url TEXT,
    default_currency VARCHAR(10) DEFAULT 'INR',
    attendance_cutoff_time TIME DEFAULT '10:30:00',
    attendance_sms_enabled BOOLEAN DEFAULT true,
    registration_prefix VARCHAR(10) DEFAULT 'REG',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PROFILES TABLE (Associated with Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    auth_user_id UUID UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. SCHOOL MEMBERS TABLE (Multi-tenant linkage)
CREATE TABLE IF NOT EXISTS public.school_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'teacher', 'staff')),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(school_id, user_id)
);

-- 4. STAFF PROFILES
CREATE TABLE IF NOT EXISTS public.staff_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    employee_id VARCHAR(50) NOT NULL,
    designation VARCHAR(100) NOT NULL,
    joining_date DATE NOT NULL,
    qualification VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(school_id, employee_id),
    CONSTRAINT fk_staff_profiles_member_same_school FOREIGN KEY (school_id, user_id) REFERENCES public.school_members(school_id, user_id) ON DELETE CASCADE
);

-- 5. STAFF PERMISSIONS
CREATE TABLE IF NOT EXISTS public.staff_permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    permission_key VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(school_id, user_id, permission_key),
    CONSTRAINT fk_staff_permissions_member_same_school FOREIGN KEY (school_id, user_id) REFERENCES public.school_members(school_id, user_id) ON DELETE CASCADE
);

-- 6. ACADEMIC YEARS
CREATE TABLE IF NOT EXISTS public.academic_years (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL, -- e.g. "2026-2027"
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_current BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(school_id, name),
    CONSTRAINT uq_academic_years_school_id UNIQUE(school_id, id)
);

-- 7. CLASSES
CREATE TABLE IF NOT EXISTS public.classes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL, -- LKG, UKG, Class 1...
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(school_id, name),
    CONSTRAINT uq_classes_school_id UNIQUE(school_id, id)
);

-- 8. SECTIONS
CREATE TABLE IF NOT EXISTS public.sections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    name VARCHAR(20) NOT NULL, -- A, B, C...
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(school_id, class_id, name),
    CONSTRAINT uq_sections_school_id UNIQUE(school_id, id),
    CONSTRAINT uq_sections_school_class_id UNIQUE(school_id, class_id, id),
    CONSTRAINT fk_sections_class_same_school FOREIGN KEY (school_id, class_id) REFERENCES public.classes(school_id, id) ON DELETE CASCADE
);

-- 9. STUDENTS
CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE RESTRICT,
    registration_number VARCHAR(50) NOT NULL,
    student_code VARCHAR(50),
    full_name VARCHAR(255) NOT NULL,
    date_of_birth DATE,
    gender VARCHAR(20) CHECK (gender IN ('male', 'female', 'other')),
    admission_date DATE NOT NULL DEFAULT CURRENT_DATE,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE RESTRICT,
    section_id UUID REFERENCES public.sections(id) ON DELETE SET NULL,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
    student_aadhaar VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    district VARCHAR(100),
    state VARCHAR(100),
    postal_code VARCHAR(20),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(school_id, registration_number),
    CONSTRAINT uq_students_school_id UNIQUE(school_id, id),
    CONSTRAINT fk_students_ay_same_school FOREIGN KEY (school_id, academic_year_id) REFERENCES public.academic_years(school_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_students_class_same_school FOREIGN KEY (school_id, class_id) REFERENCES public.classes(school_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_students_section_same_school_class FOREIGN KEY (school_id, class_id, section_id) REFERENCES public.sections(school_id, class_id, id) ON DELETE RESTRICT
);

-- 10. STUDENT PARENTS
CREATE TABLE IF NOT EXISTS public.student_parents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE UNIQUE,
    father_name VARCHAR(255),
    mother_name VARCHAR(255),
    guardian_name VARCHAR(255),
    father_phone VARCHAR(20),
    mother_phone VARCHAR(20),
    guardian_phone VARCHAR(20),
    parent_email VARCHAR(255),
    emergency_contact_name VARCHAR(255),
    emergency_contact_phone VARCHAR(20),
    relationship VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT fk_student_parents_student_same_school FOREIGN KEY (school_id, student_id) REFERENCES public.students(school_id, id) ON DELETE CASCADE
);

-- 11. FEE STRUCTURES
CREATE TABLE IF NOT EXISTS public.fee_structures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    tuition_fee DECIMAL(12, 2) DEFAULT 0.00,
    admission_fee DECIMAL(12, 2) DEFAULT 0.00,
    examination_fee DECIMAL(12, 2) DEFAULT 0.00,
    transport_fee DECIMAL(12, 2) DEFAULT 0.00,
    books_fee DECIMAL(12, 2) DEFAULT 0.00,
    uniform_fee DECIMAL(12, 2) DEFAULT 0.00,
    other_fee DECIMAL(12, 2) DEFAULT 0.00,
    total_fee DECIMAL(12, 2) GENERATED ALWAYS AS (
        tuition_fee + admission_fee + examination_fee + transport_fee + books_fee + uniform_fee + other_fee
    ) STORED,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(school_id, academic_year_id, class_id),
    CONSTRAINT fk_fee_structures_ay_same_school FOREIGN KEY (school_id, academic_year_id) REFERENCES public.academic_years(school_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_fee_structures_class_same_school FOREIGN KEY (school_id, class_id) REFERENCES public.classes(school_id, id) ON DELETE CASCADE
);

-- 12. STUDENT FEES
CREATE TABLE IF NOT EXISTS public.student_fees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    previous_year_due DECIMAL(12, 2) DEFAULT 0.00,
    base_fee DECIMAL(12, 2) DEFAULT 0.00,
    concession_amount DECIMAL(12, 2) DEFAULT 0.00,
    final_fee DECIMAL(12, 2) DEFAULT 0.00,
    amount_paid DECIMAL(12, 2) DEFAULT 0.00,
    balance DECIMAL(12, 2) DEFAULT 0.00,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(school_id, student_id, academic_year_id),
    CONSTRAINT fk_student_fees_student_same_school FOREIGN KEY (school_id, student_id) REFERENCES public.students(school_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_student_fees_ay_same_school FOREIGN KEY (school_id, academic_year_id) REFERENCES public.academic_years(school_id, id) ON DELETE CASCADE
);

-- 13. FEE CONCESSIONS
CREATE TABLE IF NOT EXISTS public.fee_concessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    amount DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
    reason TEXT NOT NULL,
    approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT fk_fee_concessions_student_same_school FOREIGN KEY (school_id, student_id) REFERENCES public.students(school_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_fee_concessions_ay_same_school FOREIGN KEY (school_id, academic_year_id) REFERENCES public.academic_years(school_id, id) ON DELETE CASCADE
);

-- 14. PAYMENTS
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE RESTRICT,
    receipt_number VARCHAR(50) NOT NULL,
    idempotency_key VARCHAR(128),
    amount DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
    payment_method VARCHAR(30) NOT NULL CHECK (payment_method IN ('cash', 'UPI', 'bank_transfer', 'cheque', 'other')),
    transaction_reference VARCHAR(100),
    payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    notes TEXT,
    sms_status VARCHAR(20) DEFAULT 'pending' CHECK (sms_status IN ('pending', 'sent', 'failed')),
    sms_error TEXT,
    sms_sent_at TIMESTAMPTZ,
    sms_recipient_phone VARCHAR(20),
    twilio_message_id VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(school_id, receipt_number),
    CONSTRAINT fk_payments_student_same_school FOREIGN KEY (school_id, student_id) REFERENCES public.students(school_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_payments_ay_same_school FOREIGN KEY (school_id, academic_year_id) REFERENCES public.academic_years(school_id, id) ON DELETE RESTRICT
);

-- 15. ATTENDANCE
CREATE TABLE IF NOT EXISTS public.attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    attendance_date DATE NOT NULL,
  session TEXT NOT NULL DEFAULT 'morning' CHECK (session IN ('morning', 'afternoon')),
    status VARCHAR(20) NOT NULL CHECK (status IN ('present', 'absent', 'late')),
    marked_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    marked_at TIMESTAMPTZ DEFAULT NOW(),
    sms_status VARCHAR(20) DEFAULT 'pending' CHECK (sms_status IN ('pending', 'sent', 'failed', 'not_required')),
    sms_sent_at TIMESTAMPTZ,
    twilio_message_id VARCHAR(100),
    CONSTRAINT attendance_session_key UNIQUE(school_id, student_id, attendance_date, session),
    CONSTRAINT fk_attendance_student_same_school FOREIGN KEY (school_id, student_id) REFERENCES public.students(school_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_attendance_ay_same_school FOREIGN KEY (school_id, academic_year_id) REFERENCES public.academic_years(school_id, id) ON DELETE CASCADE
);

-- 16. SMS TEMPLATES
CREATE TABLE IF NOT EXISTS public.sms_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(30) NOT NULL CHECK (category IN ('attendance', 'holiday', 'festival', 'fee', 'announcement', 'custom')),
    message_body TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 17. SMS LOGS
CREATE TABLE IF NOT EXISTS public.sms_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    recipient_phone VARCHAR(20) NOT NULL,
    recipient_name VARCHAR(255),
    student_id UUID REFERENCES public.students(id) ON DELETE SET NULL,
    message_body TEXT NOT NULL,
    category VARCHAR(30) NOT NULL,
    twilio_message_id VARCHAR(100),
    status VARCHAR(20) DEFAULT 'sent' CHECK (status IN ('sent', 'failed', 'queued')),
    error_message TEXT,
    sent_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT fk_sms_logs_student_same_school FOREIGN KEY (school_id, student_id) REFERENCES public.students(school_id, id) ON DELETE NO ACTION
);

-- 18. SMS CAMPAIGNS
CREATE TABLE IF NOT EXISTS public.sms_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    target_type VARCHAR(50) NOT NULL, -- e.g. "all", "class_wise", "section_wise"
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_sms_campaigns_school_id UNIQUE(school_id, id)
);

-- 19. SMS CAMPAIGN RECIPIENTS
CREATE TABLE IF NOT EXISTS public.sms_campaign_recipients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID NOT NULL REFERENCES public.sms_campaigns(id) ON DELETE CASCADE,
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    phone VARCHAR(20) NOT NULL,
    recipient_name VARCHAR(255),
    student_id UUID REFERENCES public.students(id) ON DELETE SET NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
    twilio_message_id VARCHAR(100),
    error_message TEXT,
    sent_at TIMESTAMPTZ,
    CONSTRAINT fk_sms_recipients_campaign_same_school FOREIGN KEY (school_id, campaign_id) REFERENCES public.sms_campaigns(school_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_sms_recipients_student_same_school FOREIGN KEY (school_id, student_id) REFERENCES public.students(school_id, id) ON DELETE NO ACTION
);

-- 20. SCHOOL SETTINGS
CREATE TABLE IF NOT EXISTS public.school_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    setting_key VARCHAR(100) NOT NULL,
    setting_value TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(school_id, setting_key)
);

-- 21. PLATFORM ENQUIRIES
CREATE TABLE IF NOT EXISTS public.enquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    enquiry_id VARCHAR(32) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    organization VARCHAR(255) DEFAULT '',
    enquiry_type VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'In Progress', 'Completed')),
    assigned_agent VARCHAR(255) DEFAULT 'agent@pssr.com',
    assigned_agent_name VARCHAR(255) DEFAULT 'PSSR Authorized Agent',
    follow_up_notes TEXT DEFAULT '',
    internal_notes TEXT DEFAULT '',
    follow_up_history JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES & UNIQUE CONSTRAINTS
CREATE UNIQUE INDEX IF NOT EXISTS uq_schools_code_upper ON public.schools (UPPER(school_code));
CREATE UNIQUE INDEX IF NOT EXISTS uq_academic_years_current_per_school ON public.academic_years (school_id) WHERE is_current = true;
CREATE UNIQUE INDEX IF NOT EXISTS uq_payments_school_idempotency ON public.payments (school_id, idempotency_key) WHERE idempotency_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_school_members_user_status ON public.school_members(user_id, status, school_id);
CREATE INDEX IF NOT EXISTS idx_school_members_school_role ON public.school_members(school_id, role, status);
CREATE INDEX IF NOT EXISTS idx_staff_profiles_school_user ON public.staff_profiles(school_id, user_id);
CREATE INDEX IF NOT EXISTS idx_staff_permissions_school_user ON public.staff_permissions(school_id, user_id);
CREATE INDEX IF NOT EXISTS idx_academic_years_school ON public.academic_years(school_id, is_current);
CREATE INDEX IF NOT EXISTS idx_classes_school_order ON public.classes(school_id, display_order);
CREATE INDEX IF NOT EXISTS idx_sections_school_class ON public.sections(school_id, class_id);
CREATE INDEX IF NOT EXISTS idx_students_school_class ON public.students(school_id, class_id, section_id);
CREATE INDEX IF NOT EXISTS idx_students_school_status ON public.students(school_id, status);
CREATE INDEX IF NOT EXISTS idx_students_school_ay ON public.students(school_id, academic_year_id);
CREATE INDEX IF NOT EXISTS idx_student_parents_school_student ON public.student_parents(school_id, student_id);
CREATE INDEX IF NOT EXISTS idx_fee_structures_school_ay_cls ON public.fee_structures(school_id, academic_year_id, class_id);
CREATE INDEX IF NOT EXISTS idx_student_fees_school_student_ay ON public.student_fees(school_id, student_id, academic_year_id);
CREATE INDEX IF NOT EXISTS idx_fee_concessions_school_student ON public.fee_concessions(school_id, student_id, academic_year_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON public.attendance(school_id, attendance_date);
CREATE INDEX IF NOT EXISTS idx_attendance_school_ay_date ON public.attendance(school_id, academic_year_id, attendance_date);
CREATE INDEX IF NOT EXISTS idx_payments_student ON public.payments(school_id, student_id);
CREATE INDEX IF NOT EXISTS idx_payments_school_date ON public.payments(school_id, payment_date DESC);
CREATE INDEX IF NOT EXISTS idx_payments_school_ay ON public.payments(school_id, academic_year_id);
CREATE INDEX IF NOT EXISTS idx_sms_templates_school ON public.sms_templates(school_id);
CREATE INDEX IF NOT EXISTS idx_sms_logs_school ON public.sms_logs(school_id, created_at);
CREATE INDEX IF NOT EXISTS idx_sms_campaigns_school_created ON public.sms_campaigns(school_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sms_recipients_school_campaign ON public.sms_campaign_recipients(school_id, campaign_id);

-- SEQUENTIAL GENERATORS
CREATE OR REPLACE FUNCTION generate_registration_number(p_school_id UUID)
RETURNS VARCHAR AS $$
DECLARE
    v_prefix VARCHAR(10);
    v_count INT;
    v_result VARCHAR(50);
BEGIN
    SELECT COALESCE(registration_prefix, 'REG') INTO v_prefix FROM public.schools WHERE id = p_school_id;
    SELECT COUNT(*) + 1 INTO v_count FROM public.students WHERE school_id = p_school_id;
    v_result := v_prefix || '-' || LPAD(v_count::text, 4, '0');
    RETURN v_result;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION generate_receipt_number(p_school_id UUID)
RETURNS VARCHAR AS $$
DECLARE
    v_count INT;
    v_result VARCHAR(50);
BEGIN
    SELECT COUNT(*) + 1 INTO v_count FROM public.payments WHERE school_id = p_school_id;
    v_result := 'REC-' || LPAD(v_count::text, 5, '0');
    RETURN v_result;
END;
$$ LANGUAGE plpgsql;

-- ROW LEVEL SECURITY
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_parents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_concessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sms_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sms_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sms_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sms_campaign_recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

-- See supabase/migrations/001_multi_tenant_isolation_and_rls.sql for complete
-- SECURITY DEFINER RLS helpers and tenant/role-based policies.
CREATE OR REPLACE FUNCTION public.get_current_school_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT sm.school_id
  FROM public.school_members sm
  JOIN public.profiles p ON p.id = sm.user_id
  WHERE p.auth_user_id = auth.uid()
    AND sm.status = 'active'
  ORDER BY sm.created_at ASC
  LIMIT 1;
$$;
