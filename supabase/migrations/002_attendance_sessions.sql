-- Existing marks represent a single roll call. Keep their IDs, dates and statuses.
BEGIN;
ALTER TABLE public.attendance ADD COLUMN IF NOT EXISTS session text
  NOT NULL DEFAULT 'morning' CHECK (session IN ('morning', 'afternoon'));
DO $$
DECLARE
  day_column text;
  old_key record;
BEGIN
  SELECT column_name INTO day_column FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'attendance'
      AND column_name IN ('attendance_date', 'date')
    ORDER BY column_name LIMIT 1;
  IF day_column IS NULL THEN RAISE EXCEPTION 'Missing attendance date column'; END IF;
  FOR old_key IN
    SELECT c.conname FROM pg_constraint c
    WHERE c.conrelid = 'public.attendance'::regclass AND c.contype = 'u'
      AND (SELECT array_agg(a.attname::text ORDER BY a.attname)
           FROM pg_attribute a WHERE a.attrelid = c.conrelid AND a.attnum = ANY(c.conkey))
        IN (ARRAY[day_column, 'student_id'], ARRAY[day_column, 'school_id', 'student_id'])
  LOOP
    EXECUTE format('ALTER TABLE public.attendance DROP CONSTRAINT %I', old_key.conname);
  END LOOP;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.attendance'::regclass
                   AND conname = 'attendance_session_key') THEN
    EXECUTE format('ALTER TABLE public.attendance ADD CONSTRAINT attendance_session_key UNIQUE (school_id, student_id, %I, session)', day_column);
  END IF;
END $$;
COMMIT;
