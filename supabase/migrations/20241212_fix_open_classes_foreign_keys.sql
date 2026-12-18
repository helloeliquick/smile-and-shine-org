-- Fix Open Classes foreign key constraints to use new Open Class tables

-- Step 1: Make old columns nullable and remove foreign key constraints
ALTER TABLE public.open_classes 
  ALTER COLUMN subject_id DROP NOT NULL,
  ALTER COLUMN grade_id DROP NOT NULL;

-- Drop old foreign key constraints
ALTER TABLE public.open_classes 
  DROP CONSTRAINT IF EXISTS open_classes_subject_id_fkey,
  DROP CONSTRAINT IF EXISTS open_classes_grade_id_fkey;

-- Step 2: Add new columns for Open Class grades and subjects
ALTER TABLE public.open_classes 
  ADD COLUMN IF NOT EXISTS open_class_subject_id UUID,
  ADD COLUMN IF NOT EXISTS open_class_grade_id UUID;

-- Step 3: Add foreign key constraints to new Open Class tables
ALTER TABLE public.open_classes 
  ADD CONSTRAINT open_classes_open_class_subject_id_fkey 
    FOREIGN KEY (open_class_subject_id) 
    REFERENCES public.open_class_subjects(id) 
    ON DELETE SET NULL,
  ADD CONSTRAINT open_classes_open_class_grade_id_fkey 
    FOREIGN KEY (open_class_grade_id) 
    REFERENCES public.open_class_grades(id) 
    ON DELETE SET NULL;

-- Step 4: Add indexes for new columns
CREATE INDEX IF NOT EXISTS idx_open_classes_open_class_subject_id 
  ON public.open_classes(open_class_subject_id);
CREATE INDEX IF NOT EXISTS idx_open_classes_open_class_grade_id 
  ON public.open_classes(open_class_grade_id);

-- Step 5: Add comments
COMMENT ON COLUMN public.open_classes.subject_id IS 'Legacy subject ID (deprecated - use open_class_subject_id)';
COMMENT ON COLUMN public.open_classes.grade_id IS 'Legacy grade ID (deprecated - use open_class_grade_id)';
COMMENT ON COLUMN public.open_classes.open_class_subject_id IS 'Open Class subject ID (new system)';
COMMENT ON COLUMN public.open_classes.open_class_grade_id IS 'Open Class grade ID (new system)';
