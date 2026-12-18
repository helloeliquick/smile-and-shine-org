-- ========================================
-- Add Recording URL Columns
-- ========================================

-- Add drive_recording_url column
ALTER TABLE public.open_classes 
ADD COLUMN IF NOT EXISTS drive_recording_url TEXT;

-- Add recording_type column
ALTER TABLE public.open_classes 
ADD COLUMN IF NOT EXISTS recording_type TEXT 
CHECK (recording_type IN ('none', 'youtube', 'drive', 'both'));

-- Set default value for existing records
UPDATE public.open_classes 
SET recording_type = CASE 
  WHEN recording_url IS NOT NULL THEN 'youtube'
  ELSE 'none'
END
WHERE recording_type IS NULL;

-- Add index for recording_type
CREATE INDEX IF NOT EXISTS idx_open_classes_recording_type ON public.open_classes(recording_type);
