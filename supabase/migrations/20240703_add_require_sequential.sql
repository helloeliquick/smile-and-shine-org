-- Add require_sequential column to gamified_quizzes table
-- This allows teachers to optionally enforce sequential series completion

ALTER TABLE gamified_quizzes ADD COLUMN IF NOT EXISTS require_sequential BOOLEAN DEFAULT true;

-- Add max_attempts column if it doesn't exist
ALTER TABLE gamified_quizzes ADD COLUMN IF NOT EXISTS max_attempts INTEGER DEFAULT 1;
