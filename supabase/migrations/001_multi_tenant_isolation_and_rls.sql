-- =============================================================================
-- VIDYUT (School OS) — Multi-Tenant Isolation, Composite FKs & RLS Migration
-- =============================================================================
-- Safe, non-destructive, idempotent PostgreSQL migration for Supabase.
-- Does NOT drop tables, drop columns, or delete production rows.
--
-- Execution steps:
--   1. Pre-flight data integrity checks (aborts cleanly if orphaned or
--      cross-school records are detected).
--   2. Non-destructive schema alignment (missing payment SMS / idempotency
--      columns + enquiries table).
--   3. Composite unique anchors UNIQUE (school_id, id) on parent tables.
--   4. Composite foreign keys enforcing same-school relationships at DB level.
--   5. Staff actor FK safety (ON DELETE SET NULL instead of NO ACTION).
--   6. Performance & tenant-isolation indexes.
--   7. SECURITY DEFINER RLS helpers + granular tenant & role-based RLS policies
--      across all 20 tenant tables + enquiries.
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. PRE-FLIGHT DATA INTEGRITY CHECKS (Zero auto-deletion)
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  v_count BIGINT;
BEGIN
  -- 1a. Sections whose class_id belongs to another school
  SELECT COUNT(*) INTO v_count
  FROM public.sections sec
  JOIN public.classes cls ON cls.id = sec.class_id
  WHERE sec.school_id <> cls.school_id;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'Pre-flight aborted: % section rows reference a class in a different school.', v_count;
  END IF;

  -- 1b. Students referencing cross-school academic_year, class, or section
  SELECT COUNT(*) INTO v_count
  FROM public.students st
  JOIN public.academic_years ay ON ay.id = st.academic_year_id
  JOIN public.classes cls ON cls.id = st.class_id
  LEFT JOIN public.sections sec ON sec.id = st.section_id
  WHERE st.school_id <> ay.school_id
     OR st.school_id <> cls.school_id
     OR (st.section_id IS NOT NULL AND (sec.id IS NULL OR sec.school_id <> st.school_id OR sec.class_id <> st.class_id));
  IF v_count > 0 THEN
    RAISE EXCEPTION 'Pre-flight aborted: % student rows have cross-school or mismatched class/section/year references.', v_count;
  END IF;

  -- 1c. Student parents cross-school check
  SELECT COUNT(*) INTO v_count
  FROM public.student_parents sp
  JOIN public.students st ON st.id = sp.student_id
  WHERE sp.school_id <> st.school_id;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'Pre-flight aborted: % student_parents rows belong to a different school than their student.', v_count;
  END IF;

  -- 1d. Fee structures cross-school check
  SELECT COUNT(*) INTO v_count
  FROM public.fee_structures fs
  JOIN public.academic_years ay ON ay.id = fs.academic_year_id
  JOIN public.classes cls ON cls.id = fs.class_id
  WHERE fs.school_id <> ay.school_id OR fs.school_id <> cls.school_id;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'Pre-flight aborted: % fee_structures rows reference another school.', v_count;
  END IF;

  -- 1e. Student fees & fee concessions cross-school check
  SELECT COUNT(*) INTO v_count
  FROM public.student_fees sf
  JOIN public.students st ON st.id = sf.student_id
  JOIN public.academic_years ay ON ay.id = sf.academic_year_id
  WHERE sf.school_id <> st.school_id OR sf.school_id <> ay.school_id;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'Pre-flight aborted: % student_fees rows reference another school.', v_count;
  END IF;

  SELECT COUNT(*) INTO v_count
  FROM public.fee_concessions fc
  JOIN public.students st ON st.id = fc.student_id
  JOIN public.academic_years ay ON ay.id = fc.academic_year_id
  WHERE fc.school_id <> st.school_id OR fc.school_id <> ay.school_id;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'Pre-flight aborted: % fee_concessions rows reference another school.', v_count;
  END IF;

  -- 1f. Payments & attendance cross-school check
  SELECT COUNT(*) INTO v_count
  FROM public.payments p
  JOIN public.students st ON st.id = p.student_id
  JOIN public.academic_years ay ON ay.id = p.academic_year_id
  WHERE p.school_id <> st.school_id OR p.school_id <> ay.school_id;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'Pre-flight aborted: % payment rows reference another school.', v_count;
  END IF;

  SELECT COUNT(*) INTO v_count
  FROM public.attendance a
  JOIN public.students st ON st.id = a.student_id
  JOIN public.academic_years ay ON ay.id = a.academic_year_id
  WHERE a.school_id <> st.school_id OR a.school_id <> ay.school_id;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'Pre-flight aborted: % attendance rows reference another school.', v_count;
  END IF;

  -- 1g. Staff profiles & permissions must correspond to a school_members row
  SELECT COUNT(*) INTO v_count
  FROM public.staff_profiles sp
  LEFT JOIN public.school_members sm ON sm.school_id = sp.school_id AND sm.user_id = sp.user_id
  WHERE sm.id IS NULL;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'Pre-flight aborted: % staff_profiles rows have no matching school_members row.', v_count;
  END IF;

  SELECT COUNT(*) INTO v_count
  FROM public.staff_permissions sp
  LEFT JOIN public.school_members sm ON sm.school_id = sp.school_id AND sm.user_id = sp.user_id
  WHERE sm.id IS NULL;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'Pre-flight aborted: % staff_permissions rows have no matching school_members row.', v_count;
  END IF;

  -- 1h. Case-insensitive duplicate school_code check
  SELECT COUNT(*) INTO v_count
  FROM (
    SELECT UPPER(school_code)
    FROM public.schools
    GROUP BY UPPER(school_code)
    HAVING COUNT(*) > 1
  ) dup;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'Pre-flight aborted: duplicate case-insensitive school_code values exist in public.schools.';
  END IF;

  -- 1i. Multiple active academic years per school check
  SELECT COUNT(*) INTO v_count
  FROM (
    SELECT school_id
    FROM public.academic_years
    WHERE is_current = true
    GROUP BY school_id
    HAVING COUNT(*) > 1
  ) dup_ay;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'Pre-flight aborted: a school has multiple academic_years with is_current = true.';
  END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 2. NON-DESTRUCTIVE SCHEMA ALIGNMENT
-- -----------------------------------------------------------------------------
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(128);
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS sms_status VARCHAR(20) DEFAULT 'pending';
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS sms_error TEXT;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS sms_sent_at TIMESTAMPTZ;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS sms_recipient_phone VARCHAR(20);
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS twilio_message_id VARCHAR(100);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'payments_sms_status_check'
      AND conrelid = 'public.payments'::regclass
  ) THEN
    ALTER TABLE public.payments
      ADD CONSTRAINT payments_sms_status_check
      CHECK (sms_status IN ('pending', 'sent', 'failed'));
  END IF;
END $$;

-- Platform-level enquiries table (missing from earlier Supabase setup)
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

-- -----------------------------------------------------------------------------
-- 3. COMPOSITE UNIQUE ANCHORS (Required for composite tenant foreign keys)
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_academic_years_school_id') THEN
    ALTER TABLE public.academic_years ADD CONSTRAINT uq_academic_years_school_id UNIQUE (school_id, id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_classes_school_id') THEN
    ALTER TABLE public.classes ADD CONSTRAINT uq_classes_school_id UNIQUE (school_id, id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_sections_school_id') THEN
    ALTER TABLE public.sections ADD CONSTRAINT uq_sections_school_id UNIQUE (school_id, id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_sections_school_class_id') THEN
    ALTER TABLE public.sections ADD CONSTRAINT uq_sections_school_class_id UNIQUE (school_id, class_id, id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_students_school_id') THEN
    ALTER TABLE public.students ADD CONSTRAINT uq_students_school_id UNIQUE (school_id, id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_sms_campaigns_school_id') THEN
    ALTER TABLE public.sms_campaigns ADD CONSTRAINT uq_sms_campaigns_school_id UNIQUE (school_id, id);
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_schools_code_upper
  ON public.schools (UPPER(school_code));

CREATE UNIQUE INDEX IF NOT EXISTS uq_academic_years_current_per_school
  ON public.academic_years (school_id)
  WHERE is_current = true;

CREATE UNIQUE INDEX IF NOT EXISTS uq_payments_school_idempotency
  ON public.payments (school_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

-- -----------------------------------------------------------------------------
-- 4. COMPOSITE FOREIGN KEYS (Database-level cross-school relationship prevention)
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  -- staff_profiles -> school_members(school_id, user_id)
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_staff_profiles_member_same_school') THEN
    ALTER TABLE public.staff_profiles
      ADD CONSTRAINT fk_staff_profiles_member_same_school
      FOREIGN KEY (school_id, user_id)
      REFERENCES public.school_members (school_id, user_id)
      ON DELETE CASCADE;
  END IF;

  -- staff_permissions -> school_members(school_id, user_id)
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_staff_permissions_member_same_school') THEN
    ALTER TABLE public.staff_permissions
      ADD CONSTRAINT fk_staff_permissions_member_same_school
      FOREIGN KEY (school_id, user_id)
      REFERENCES public.school_members (school_id, user_id)
      ON DELETE CASCADE;
  END IF;

  -- sections -> classes(school_id, id)
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_sections_class_same_school') THEN
    ALTER TABLE public.sections
      ADD CONSTRAINT fk_sections_class_same_school
      FOREIGN KEY (school_id, class_id)
      REFERENCES public.classes (school_id, id)
      ON DELETE CASCADE;
  END IF;

  -- students -> academic_years(school_id, id)
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_students_ay_same_school') THEN
    ALTER TABLE public.students
      ADD CONSTRAINT fk_students_ay_same_school
      FOREIGN KEY (school_id, academic_year_id)
      REFERENCES public.academic_years (school_id, id)
      ON DELETE RESTRICT;
  END IF;

  -- students -> classes(school_id, id)
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_students_class_same_school') THEN
    ALTER TABLE public.students
      ADD CONSTRAINT fk_students_class_same_school
      FOREIGN KEY (school_id, class_id)
      REFERENCES public.classes (school_id, id)
      ON DELETE RESTRICT;
  END IF;

  -- students -> sections(school_id, class_id, id)
  -- MATCH SIMPLE allows section_id IS NULL while blocking cross-school or cross-class sections.
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_students_section_same_school_class') THEN
    ALTER TABLE public.students
      ADD CONSTRAINT fk_students_section_same_school_class
      FOREIGN KEY (school_id, class_id, section_id)
      REFERENCES public.sections (school_id, class_id, id)
      ON DELETE RESTRICT;
  END IF;

  -- student_parents -> students(school_id, id)
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_student_parents_student_same_school') THEN
    ALTER TABLE public.student_parents
      ADD CONSTRAINT fk_student_parents_student_same_school
      FOREIGN KEY (school_id, student_id)
      REFERENCES public.students (school_id, id)
      ON DELETE CASCADE;
  END IF;

  -- fee_structures -> academic_years & classes
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_fee_structures_ay_same_school') THEN
    ALTER TABLE public.fee_structures
      ADD CONSTRAINT fk_fee_structures_ay_same_school
      FOREIGN KEY (school_id, academic_year_id)
      REFERENCES public.academic_years (school_id, id)
      ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_fee_structures_class_same_school') THEN
    ALTER TABLE public.fee_structures
      ADD CONSTRAINT fk_fee_structures_class_same_school
      FOREIGN KEY (school_id, class_id)
      REFERENCES public.classes (school_id, id)
      ON DELETE CASCADE;
  END IF;

  -- student_fees -> students & academic_years
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_student_fees_student_same_school') THEN
    ALTER TABLE public.student_fees
      ADD CONSTRAINT fk_student_fees_student_same_school
      FOREIGN KEY (school_id, student_id)
      REFERENCES public.students (school_id, id)
      ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_student_fees_ay_same_school') THEN
    ALTER TABLE public.student_fees
      ADD CONSTRAINT fk_student_fees_ay_same_school
      FOREIGN KEY (school_id, academic_year_id)
      REFERENCES public.academic_years (school_id, id)
      ON DELETE CASCADE;
  END IF;

  -- fee_concessions -> students & academic_years
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_fee_concessions_student_same_school') THEN
    ALTER TABLE public.fee_concessions
      ADD CONSTRAINT fk_fee_concessions_student_same_school
      FOREIGN KEY (school_id, student_id)
      REFERENCES public.students (school_id, id)
      ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_fee_concessions_ay_same_school') THEN
    ALTER TABLE public.fee_concessions
      ADD CONSTRAINT fk_fee_concessions_ay_same_school
      FOREIGN KEY (school_id, academic_year_id)
      REFERENCES public.academic_years (school_id, id)
      ON DELETE CASCADE;
  END IF;

  -- payments -> students & academic_years
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_payments_student_same_school') THEN
    ALTER TABLE public.payments
      ADD CONSTRAINT fk_payments_student_same_school
      FOREIGN KEY (school_id, student_id)
      REFERENCES public.students (school_id, id)
      ON DELETE RESTRICT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_payments_ay_same_school') THEN
    ALTER TABLE public.payments
      ADD CONSTRAINT fk_payments_ay_same_school
      FOREIGN KEY (school_id, academic_year_id)
      REFERENCES public.academic_years (school_id, id)
      ON DELETE RESTRICT;
  END IF;

  -- attendance -> students & academic_years
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_attendance_student_same_school') THEN
    ALTER TABLE public.attendance
      ADD CONSTRAINT fk_attendance_student_same_school
      FOREIGN KEY (school_id, student_id)
      REFERENCES public.students (school_id, id)
      ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_attendance_ay_same_school') THEN
    ALTER TABLE public.attendance
      ADD CONSTRAINT fk_attendance_ay_same_school
      FOREIGN KEY (school_id, academic_year_id)
      REFERENCES public.academic_years (school_id, id)
      ON DELETE CASCADE;
  END IF;

  -- sms_logs -> students(school_id, id) when student_id IS NOT NULL
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_sms_logs_student_same_school') THEN
    ALTER TABLE public.sms_logs
      ADD CONSTRAINT fk_sms_logs_student_same_school
      FOREIGN KEY (school_id, student_id)
      REFERENCES public.students (school_id, id)
      ON DELETE NO ACTION;
  END IF;

  -- sms_campaign_recipients -> sms_campaigns(school_id, id) & students(school_id, id)
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_sms_recipients_campaign_same_school') THEN
    ALTER TABLE public.sms_campaign_recipients
      ADD CONSTRAINT fk_sms_recipients_campaign_same_school
      FOREIGN KEY (school_id, campaign_id)
      REFERENCES public.sms_campaigns (school_id, id)
      ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_sms_recipients_student_same_school') THEN
    ALTER TABLE public.sms_campaign_recipients
      ADD CONSTRAINT fk_sms_recipients_student_same_school
      FOREIGN KEY (school_id, student_id)
      REFERENCES public.students (school_id, id)
      ON DELETE NO ACTION;
  END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 5. SAFE STAFF PROFILE DELETE BEHAVIOR ON AUDIT FKs (ON DELETE SET NULL)
-- -----------------------------------------------------------------------------
-- Allows removing a staff member profile without breaking historical payments,
-- attendance, concessions, or SMS logs.
ALTER TABLE public.fee_concessions DROP CONSTRAINT IF EXISTS fee_concessions_approved_by_fkey;
ALTER TABLE public.fee_concessions
  ADD CONSTRAINT fee_concessions_approved_by_fkey
  FOREIGN KEY (approved_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_recorded_by_fkey;
ALTER TABLE public.payments
  ADD CONSTRAINT payments_recorded_by_fkey
  FOREIGN KEY (recorded_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.attendance DROP CONSTRAINT IF EXISTS attendance_marked_by_fkey;
ALTER TABLE public.attendance
  ADD CONSTRAINT attendance_marked_by_fkey
  FOREIGN KEY (marked_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.sms_logs DROP CONSTRAINT IF EXISTS sms_logs_sent_by_fkey;
ALTER TABLE public.sms_logs
  ADD CONSTRAINT sms_logs_sent_by_fkey
  FOREIGN KEY (sent_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.sms_campaigns DROP CONSTRAINT IF EXISTS sms_campaigns_created_by_fkey;
ALTER TABLE public.sms_campaigns
  ADD CONSTRAINT sms_campaigns_created_by_fkey
  FOREIGN KEY (created_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

-- -----------------------------------------------------------------------------
-- 6. MISSING TENANT & LOOKUP INDEXES
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_school_members_user_status ON public.school_members(user_id, status, school_id);
CREATE INDEX IF NOT EXISTS idx_school_members_school_role ON public.school_members(school_id, role, status);
CREATE INDEX IF NOT EXISTS idx_staff_profiles_school_user ON public.staff_profiles(school_id, user_id);
CREATE INDEX IF NOT EXISTS idx_staff_permissions_school_user ON public.staff_permissions(school_id, user_id);
CREATE INDEX IF NOT EXISTS idx_academic_years_school ON public.academic_years(school_id, is_current);
CREATE INDEX IF NOT EXISTS idx_classes_school_order ON public.classes(school_id, display_order);
CREATE INDEX IF NOT EXISTS idx_sections_school_class ON public.sections(school_id, class_id);
CREATE INDEX IF NOT EXISTS idx_students_school_status ON public.students(school_id, status);
CREATE INDEX IF NOT EXISTS idx_students_school_ay ON public.students(school_id, academic_year_id);
CREATE INDEX IF NOT EXISTS idx_student_parents_school_student ON public.student_parents(school_id, student_id);
CREATE INDEX IF NOT EXISTS idx_fee_structures_school_ay_cls ON public.fee_structures(school_id, academic_year_id, class_id);
CREATE INDEX IF NOT EXISTS idx_student_fees_school_student_ay ON public.student_fees(school_id, student_id, academic_year_id);
CREATE INDEX IF NOT EXISTS idx_fee_concessions_school_student ON public.fee_concessions(school_id, student_id, academic_year_id);
CREATE INDEX IF NOT EXISTS idx_payments_school_date ON public.payments(school_id, payment_date DESC);
CREATE INDEX IF NOT EXISTS idx_payments_school_ay ON public.payments(school_id, academic_year_id);
CREATE INDEX IF NOT EXISTS idx_attendance_school_ay_date ON public.attendance(school_id, academic_year_id, attendance_date);
CREATE INDEX IF NOT EXISTS idx_sms_templates_school ON public.sms_templates(school_id);
CREATE INDEX IF NOT EXISTS idx_sms_campaigns_school_created ON public.sms_campaigns(school_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sms_recipients_school_campaign ON public.sms_campaign_recipients(school_id, campaign_id);

-- -----------------------------------------------------------------------------
-- 7. SUPABASE ROW LEVEL SECURITY (RLS) HELPERS & POLICIES
-- -----------------------------------------------------------------------------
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

-- Hardened SECURITY DEFINER helper functions (prevent RLS recursion & search_path hijacking)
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

CREATE OR REPLACE FUNCTION public.current_profile_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id
  FROM public.profiles p
  WHERE p.auth_user_id = auth.uid()
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_platform_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    (auth.role() = 'service_role')
    OR COALESCE((auth.jwt() -> 'app_metadata' ->> 'is_platform_admin')::boolean, false);
$$;

CREATE OR REPLACE FUNCTION public.has_school_membership(
  p_school_id UUID,
  p_roles TEXT[] DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.school_members sm
    JOIN public.profiles p ON p.id = sm.user_id
    WHERE p.auth_user_id = auth.uid()
      AND sm.school_id = p_school_id
      AND sm.status = 'active'
      AND (p_roles IS NULL OR sm.role = ANY(p_roles))
  );
$$;

CREATE OR REPLACE FUNCTION public.has_staff_permission(
  p_school_id UUID,
  p_permission_key TEXT
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.school_members sm
    JOIN public.profiles p ON p.id = sm.user_id
    LEFT JOIN public.staff_permissions sp
      ON sp.school_id = sm.school_id
     AND sp.user_id = sm.user_id
     AND sp.permission_key = p_permission_key
    WHERE p.auth_user_id = auth.uid()
      AND sm.school_id = p_school_id
      AND sm.status = 'active'
      AND (sm.role = 'admin' OR sp.id IS NOT NULL)
  );
$$;

CREATE OR REPLACE FUNCTION public.shares_admin_school_with_profile(p_target_profile_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.school_members sm_admin
    JOIN public.profiles p_me ON p_me.id = sm_admin.user_id
    JOIN public.school_members sm_target ON sm_target.school_id = sm_admin.school_id
    WHERE p_me.auth_user_id = auth.uid()
      AND sm_admin.status = 'active'
      AND sm_admin.role = 'admin'
      AND sm_target.user_id = p_target_profile_id
  );
$$;

-- Restrict helper execution to authenticated & service_role
REVOKE ALL ON FUNCTION public.get_current_school_id() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.current_profile_id() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_platform_super_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.has_school_membership(UUID, TEXT[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.has_staff_permission(UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.shares_admin_school_with_profile(UUID) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.get_current_school_id() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.current_profile_id() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_platform_super_admin() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.has_school_membership(UUID, TEXT[]) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.has_staff_permission(UUID, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.shares_admin_school_with_profile(UUID) TO authenticated, service_role;

-- ---- SCHOOLS ----
DROP POLICY IF EXISTS schools_select_member ON public.schools;
CREATE POLICY schools_select_member ON public.schools
  FOR SELECT TO authenticated
  USING (public.has_school_membership(id) OR public.is_platform_super_admin());

DROP POLICY IF EXISTS schools_update_admin ON public.schools;
CREATE POLICY schools_update_admin ON public.schools
  FOR UPDATE TO authenticated
  USING (public.has_school_membership(id, ARRAY['admin']) OR public.is_platform_super_admin())
  WITH CHECK (public.has_school_membership(id, ARRAY['admin']) OR public.is_platform_super_admin());

DROP POLICY IF EXISTS schools_insert_platform ON public.schools;
CREATE POLICY schools_insert_platform ON public.schools
  FOR INSERT TO authenticated
  WITH CHECK (public.is_platform_super_admin());

DROP POLICY IF EXISTS schools_delete_platform ON public.schools;
CREATE POLICY schools_delete_platform ON public.schools
  FOR DELETE TO authenticated
  USING (public.is_platform_super_admin());

-- ---- PROFILES ----
DROP POLICY IF EXISTS profiles_select_self_or_school_admin ON public.profiles;
CREATE POLICY profiles_select_self_or_school_admin ON public.profiles
  FOR SELECT TO authenticated
  USING (
    auth_user_id = auth.uid()
    OR public.shares_admin_school_with_profile(id)
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS profiles_update_self ON public.profiles;
CREATE POLICY profiles_update_self ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth_user_id = auth.uid() OR public.is_platform_super_admin())
  WITH CHECK (auth_user_id = auth.uid() OR public.is_platform_super_admin());

DROP POLICY IF EXISTS profiles_insert_platform ON public.profiles;
CREATE POLICY profiles_insert_platform ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (public.is_platform_super_admin());

DROP POLICY IF EXISTS profiles_delete_platform ON public.profiles;
CREATE POLICY profiles_delete_platform ON public.profiles
  FOR DELETE TO authenticated
  USING (public.is_platform_super_admin());

-- ---- SCHOOL MEMBERS ----
DROP POLICY IF EXISTS school_members_select_self_or_admin ON public.school_members;
CREATE POLICY school_members_select_self_or_admin ON public.school_members
  FOR SELECT TO authenticated
  USING (
    user_id = public.current_profile_id()
    OR public.has_school_membership(school_id, ARRAY['admin'])
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS school_members_write_admin ON public.school_members;
CREATE POLICY school_members_write_admin ON public.school_members
  FOR ALL TO authenticated
  USING (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin())
  WITH CHECK (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin());

-- ---- STAFF PROFILES & STAFF PERMISSIONS ----
DROP POLICY IF EXISTS staff_profiles_select_member ON public.staff_profiles;
CREATE POLICY staff_profiles_select_member ON public.staff_profiles
  FOR SELECT TO authenticated
  USING (
    user_id = public.current_profile_id()
    OR public.has_staff_permission(school_id, 'staff.view')
    OR public.has_staff_permission(school_id, 'staff.manage')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS staff_profiles_write_admin ON public.staff_profiles;
CREATE POLICY staff_profiles_write_admin ON public.staff_profiles
  FOR ALL TO authenticated
  USING (public.has_staff_permission(school_id, 'staff.manage') OR public.is_platform_super_admin())
  WITH CHECK (public.has_staff_permission(school_id, 'staff.manage') OR public.is_platform_super_admin());

DROP POLICY IF EXISTS staff_permissions_select_member ON public.staff_permissions;
CREATE POLICY staff_permissions_select_member ON public.staff_permissions
  FOR SELECT TO authenticated
  USING (
    user_id = public.current_profile_id()
    OR public.has_staff_permission(school_id, 'staff.view')
    OR public.has_staff_permission(school_id, 'staff.manage')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS staff_permissions_write_admin ON public.staff_permissions;
CREATE POLICY staff_permissions_write_admin ON public.staff_permissions
  FOR ALL TO authenticated
  USING (public.has_staff_permission(school_id, 'staff.manage') OR public.is_platform_super_admin())
  WITH CHECK (public.has_staff_permission(school_id, 'staff.manage') OR public.is_platform_super_admin());

-- ---- SCHOOL SETTINGS, ACADEMIC YEARS, CLASSES, SECTIONS ----
DROP POLICY IF EXISTS school_settings_select_member ON public.school_settings;
CREATE POLICY school_settings_select_member ON public.school_settings
  FOR SELECT TO authenticated
  USING (public.has_school_membership(school_id) OR public.is_platform_super_admin());

DROP POLICY IF EXISTS school_settings_write_admin ON public.school_settings;
CREATE POLICY school_settings_write_admin ON public.school_settings
  FOR ALL TO authenticated
  USING (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin())
  WITH CHECK (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin());

DROP POLICY IF EXISTS academic_years_select_member ON public.academic_years;
CREATE POLICY academic_years_select_member ON public.academic_years
  FOR SELECT TO authenticated
  USING (public.has_school_membership(school_id) OR public.is_platform_super_admin());

DROP POLICY IF EXISTS academic_years_write_admin ON public.academic_years;
CREATE POLICY academic_years_write_admin ON public.academic_years
  FOR ALL TO authenticated
  USING (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin())
  WITH CHECK (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin());

DROP POLICY IF EXISTS classes_select_member ON public.classes;
CREATE POLICY classes_select_member ON public.classes
  FOR SELECT TO authenticated
  USING (public.has_school_membership(school_id) OR public.is_platform_super_admin());

DROP POLICY IF EXISTS classes_write_admin ON public.classes;
CREATE POLICY classes_write_admin ON public.classes
  FOR ALL TO authenticated
  USING (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin())
  WITH CHECK (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin());

DROP POLICY IF EXISTS sections_select_member ON public.sections;
CREATE POLICY sections_select_member ON public.sections
  FOR SELECT TO authenticated
  USING (public.has_school_membership(school_id) OR public.is_platform_super_admin());

DROP POLICY IF EXISTS sections_write_admin ON public.sections;
CREATE POLICY sections_write_admin ON public.sections
  FOR ALL TO authenticated
  USING (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin())
  WITH CHECK (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin());

-- ---- STUDENTS & STUDENT PARENTS ----
DROP POLICY IF EXISTS students_select_member ON public.students;
CREATE POLICY students_select_member ON public.students
  FOR SELECT TO authenticated
  USING (
    public.has_staff_permission(school_id, 'students.view')
    OR public.has_staff_permission(school_id, 'students.manage')
    OR public.has_staff_permission(school_id, 'attendance.view')
    OR public.has_staff_permission(school_id, 'attendance.mark')
    OR public.has_staff_permission(school_id, 'fees.view')
    OR public.has_staff_permission(school_id, 'fees.manage')
    OR public.has_staff_permission(school_id, 'payments.record')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS students_insert_perm ON public.students;
CREATE POLICY students_insert_perm ON public.students
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_staff_permission(school_id, 'students.manage')
    OR public.has_staff_permission(school_id, 'students.create')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS students_update_perm ON public.students;
CREATE POLICY students_update_perm ON public.students
  FOR UPDATE TO authenticated
  USING (
    public.has_staff_permission(school_id, 'students.manage')
    OR public.has_staff_permission(school_id, 'students.edit')
    OR public.is_platform_super_admin()
  )
  WITH CHECK (
    public.has_staff_permission(school_id, 'students.manage')
    OR public.has_staff_permission(school_id, 'students.edit')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS students_delete_admin ON public.students;
CREATE POLICY students_delete_admin ON public.students
  FOR DELETE TO authenticated
  USING (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin());

DROP POLICY IF EXISTS student_parents_select_perm ON public.student_parents;
CREATE POLICY student_parents_select_perm ON public.student_parents
  FOR SELECT TO authenticated
  USING (
    public.has_staff_permission(school_id, 'students.view')
    OR public.has_staff_permission(school_id, 'students.manage')
    OR public.has_staff_permission(school_id, 'fees.view')
    OR public.has_staff_permission(school_id, 'payments.record')
    OR public.has_staff_permission(school_id, 'sms.send')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS student_parents_insert_perm ON public.student_parents;
CREATE POLICY student_parents_insert_perm ON public.student_parents
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_staff_permission(school_id, 'students.manage')
    OR public.has_staff_permission(school_id, 'students.create')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS student_parents_update_perm ON public.student_parents;
CREATE POLICY student_parents_update_perm ON public.student_parents
  FOR UPDATE TO authenticated
  USING (
    public.has_staff_permission(school_id, 'students.manage')
    OR public.has_staff_permission(school_id, 'students.edit')
    OR public.is_platform_super_admin()
  )
  WITH CHECK (
    public.has_staff_permission(school_id, 'students.manage')
    OR public.has_staff_permission(school_id, 'students.edit')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS student_parents_delete_admin ON public.student_parents;
CREATE POLICY student_parents_delete_admin ON public.student_parents
  FOR DELETE TO authenticated
  USING (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin());

-- ---- FEE STRUCTURES, STUDENT FEES & FEE CONCESSIONS ----
DROP POLICY IF EXISTS fee_structures_select_perm ON public.fee_structures;
CREATE POLICY fee_structures_select_perm ON public.fee_structures
  FOR SELECT TO authenticated
  USING (
    public.has_staff_permission(school_id, 'fees.view')
    OR public.has_staff_permission(school_id, 'fees.manage')
    OR public.has_staff_permission(school_id, 'payments.record')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS fee_structures_write_admin ON public.fee_structures;
CREATE POLICY fee_structures_write_admin ON public.fee_structures
  FOR ALL TO authenticated
  USING (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin())
  WITH CHECK (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin());

DROP POLICY IF EXISTS student_fees_select_perm ON public.student_fees;
CREATE POLICY student_fees_select_perm ON public.student_fees
  FOR SELECT TO authenticated
  USING (
    public.has_staff_permission(school_id, 'fees.view')
    OR public.has_staff_permission(school_id, 'fees.manage')
    OR public.has_staff_permission(school_id, 'payments.record')
    OR public.has_staff_permission(school_id, 'students.view')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS student_fees_write_perm ON public.student_fees;
CREATE POLICY student_fees_write_perm ON public.student_fees
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_staff_permission(school_id, 'fees.manage')
    OR public.has_staff_permission(school_id, 'students.manage')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS student_fees_update_perm ON public.student_fees;
CREATE POLICY student_fees_update_perm ON public.student_fees
  FOR UPDATE TO authenticated
  USING (
    public.has_staff_permission(school_id, 'fees.manage')
    OR public.has_staff_permission(school_id, 'payments.record')
    OR public.is_platform_super_admin()
  )
  WITH CHECK (
    public.has_staff_permission(school_id, 'fees.manage')
    OR public.has_staff_permission(school_id, 'payments.record')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS student_fees_delete_admin ON public.student_fees;
CREATE POLICY student_fees_delete_admin ON public.student_fees
  FOR DELETE TO authenticated
  USING (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin());

DROP POLICY IF EXISTS fee_concessions_select_perm ON public.fee_concessions;
CREATE POLICY fee_concessions_select_perm ON public.fee_concessions
  FOR SELECT TO authenticated
  USING (
    public.has_staff_permission(school_id, 'fees.view')
    OR public.has_staff_permission(school_id, 'fees.manage')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS fee_concessions_write_perm ON public.fee_concessions;
CREATE POLICY fee_concessions_write_perm ON public.fee_concessions
  FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_permission(school_id, 'fees.manage') OR public.is_platform_super_admin());

DROP POLICY IF EXISTS fee_concessions_update_admin ON public.fee_concessions;
CREATE POLICY fee_concessions_update_admin ON public.fee_concessions
  FOR UPDATE TO authenticated
  USING (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin())
  WITH CHECK (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin());

DROP POLICY IF EXISTS fee_concessions_delete_admin ON public.fee_concessions;
CREATE POLICY fee_concessions_delete_admin ON public.fee_concessions
  FOR DELETE TO authenticated
  USING (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin());

-- ---- PAYMENTS (Immutable financial receipts) ----
DROP POLICY IF EXISTS payments_select_perm ON public.payments;
CREATE POLICY payments_select_perm ON public.payments
  FOR SELECT TO authenticated
  USING (
    public.has_staff_permission(school_id, 'payments.view')
    OR public.has_staff_permission(school_id, 'payments.record')
    OR public.has_staff_permission(school_id, 'fees.view')
    OR public.has_staff_permission(school_id, 'fees.manage')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS payments_insert_perm ON public.payments;
CREATE POLICY payments_insert_perm ON public.payments
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_staff_permission(school_id, 'payments.record')
    OR public.has_staff_permission(school_id, 'fees.manage')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS payments_update_admin ON public.payments;
CREATE POLICY payments_update_admin ON public.payments
  FOR UPDATE TO authenticated
  USING (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin())
  WITH CHECK (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin());

DROP POLICY IF EXISTS payments_delete_platform ON public.payments;
CREATE POLICY payments_delete_platform ON public.payments
  FOR DELETE TO authenticated
  USING (public.is_platform_super_admin());

-- ---- ATTENDANCE ----
DROP POLICY IF EXISTS attendance_select_perm ON public.attendance;
CREATE POLICY attendance_select_perm ON public.attendance
  FOR SELECT TO authenticated
  USING (
    public.has_staff_permission(school_id, 'attendance.view')
    OR public.has_staff_permission(school_id, 'attendance.mark')
    OR public.has_staff_permission(school_id, 'students.view')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS attendance_insert_perm ON public.attendance;
CREATE POLICY attendance_insert_perm ON public.attendance
  FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_permission(school_id, 'attendance.mark') OR public.is_platform_super_admin());

DROP POLICY IF EXISTS attendance_update_perm ON public.attendance;
CREATE POLICY attendance_update_perm ON public.attendance
  FOR UPDATE TO authenticated
  USING (public.has_staff_permission(school_id, 'attendance.mark') OR public.is_platform_super_admin())
  WITH CHECK (public.has_staff_permission(school_id, 'attendance.mark') OR public.is_platform_super_admin());

DROP POLICY IF EXISTS attendance_delete_admin ON public.attendance;
CREATE POLICY attendance_delete_admin ON public.attendance
  FOR DELETE TO authenticated
  USING (public.has_school_membership(school_id, ARRAY['admin']) OR public.is_platform_super_admin());

-- ---- SMS TEMPLATES, LOGS, CAMPAIGNS, RECIPIENTS ----
DROP POLICY IF EXISTS sms_templates_select_member ON public.sms_templates;
CREATE POLICY sms_templates_select_member ON public.sms_templates
  FOR SELECT TO authenticated
  USING (public.has_school_membership(school_id) OR public.is_platform_super_admin());

DROP POLICY IF EXISTS sms_templates_write_perm ON public.sms_templates;
CREATE POLICY sms_templates_write_perm ON public.sms_templates
  FOR ALL TO authenticated
  USING (public.has_staff_permission(school_id, 'sms.manage_templates') OR public.is_platform_super_admin())
  WITH CHECK (public.has_staff_permission(school_id, 'sms.manage_templates') OR public.is_platform_super_admin());

DROP POLICY IF EXISTS sms_logs_select_perm ON public.sms_logs;
CREATE POLICY sms_logs_select_perm ON public.sms_logs
  FOR SELECT TO authenticated
  USING (public.has_staff_permission(school_id, 'sms.send') OR public.is_platform_super_admin());

DROP POLICY IF EXISTS sms_logs_insert_perm ON public.sms_logs;
CREATE POLICY sms_logs_insert_perm ON public.sms_logs
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_staff_permission(school_id, 'sms.send')
    OR public.has_staff_permission(school_id, 'payments.record')
    OR public.is_platform_super_admin()
  );

DROP POLICY IF EXISTS sms_campaigns_select_perm ON public.sms_campaigns;
CREATE POLICY sms_campaigns_select_perm ON public.sms_campaigns
  FOR SELECT TO authenticated
  USING (public.has_staff_permission(school_id, 'sms.send') OR public.is_platform_super_admin());

DROP POLICY IF EXISTS sms_campaigns_write_perm ON public.sms_campaigns;
CREATE POLICY sms_campaigns_write_perm ON public.sms_campaigns
  FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_permission(school_id, 'sms.send') OR public.is_platform_super_admin());

DROP POLICY IF EXISTS sms_recipients_select_perm ON public.sms_campaign_recipients;
CREATE POLICY sms_recipients_select_perm ON public.sms_campaign_recipients
  FOR SELECT TO authenticated
  USING (public.has_staff_permission(school_id, 'sms.send') OR public.is_platform_super_admin());

DROP POLICY IF EXISTS sms_recipients_write_perm ON public.sms_campaign_recipients;
CREATE POLICY sms_recipients_write_perm ON public.sms_campaign_recipients
  FOR ALL TO authenticated
  USING (public.has_staff_permission(school_id, 'sms.send') OR public.is_platform_super_admin())
  WITH CHECK (public.has_staff_permission(school_id, 'sms.send') OR public.is_platform_super_admin());

-- ---- ENQUIRIES (Platform Agent Only) ----
DROP POLICY IF EXISTS enquiries_platform_only ON public.enquiries;
CREATE POLICY enquiries_platform_only ON public.enquiries
  FOR ALL TO authenticated
  USING (public.is_platform_super_admin())
  WITH CHECK (public.is_platform_super_admin());

COMMIT;
