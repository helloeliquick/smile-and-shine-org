-- Add subject and grade text columns to open_classes table
-- These allow examiners to manually enter subject/grade instead of selecting from dropdowns

ALTER TABLE public.open_classes 
ADD COLUMN IF NOT EXISTS subject TEXT,
ADD COLUMN IF NOT EXISTS grade TEXT;

-- Update existing records to copy from subject_id/grade_id if needed
UPDATE public.open_classes 
SET subject = (SELECT name FROM public.subjects WHERE id = open_classes.subject_id)
WHERE subject IS NULL AND subject_id IS NOT NULL;

UPDATE public.open_classes 
SET grade = (SELECT name FROM public.grades WHERE id = open_classes.grade_id)
WHERE grade IS NULL AND grade_id IS NOT NULL;

SELECT 'Added subject and grade text columns to open_classes' as status;
