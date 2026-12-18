-- Add missing columns to gamified_quizzes table
ALTER TABLE gamified_quizzes 
ADD COLUMN IF NOT EXISTS quiz_type TEXT DEFAULT 'standard';

ALTER TABLE gamified_quizzes 
ADD COLUMN IF NOT EXISTS competition_mode TEXT DEFAULT 'individual';

ALTER TABLE gamified_quizzes 
ADD COLUMN IF NOT EXISTS series_name TEXT;

ALTER TABLE gamified_quizzes 
ADD COLUMN IF NOT EXISTS series_order INTEGER;

ALTER TABLE gamified_quizzes 
ADD COLUMN IF NOT EXISTS password TEXT;

ALTER TABLE gamified_quizzes 
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'draft';

ALTER TABLE gamified_quizzes 
ADD COLUMN IF NOT EXISTS winner_determination TEXT DEFAULT 'highest_score';

-- Add constraint for valid quiz_type values
ALTER TABLE gamified_quizzes 
DROP CONSTRAINT IF EXISTS gamified_quizzes_quiz_type_check;

ALTER TABLE gamified_quizzes 
ADD CONSTRAINT gamified_quizzes_quiz_type_check 
CHECK (quiz_type IN ('standard', 'gamified'));

-- Add constraint for valid competition_mode values
ALTER TABLE gamified_quizzes 
DROP CONSTRAINT IF EXISTS gamified_quizzes_competition_mode_check;

ALTER TABLE gamified_quizzes 
ADD CONSTRAINT gamified_quizzes_competition_mode_check 
CHECK (competition_mode IN ('individual', 'group', 'both'));

-- Add constraint for valid status values
ALTER TABLE gamified_quizzes 
DROP CONSTRAINT IF EXISTS gamified_quizzes_status_check;

ALTER TABLE gamified_quizzes 
ADD CONSTRAINT gamified_quizzes_status_check 
CHECK (status IN ('draft', 'published', 'archived'));

-- Add constraint for valid winner_determination values
ALTER TABLE gamified_quizzes 
DROP CONSTRAINT IF EXISTS gamified_quizzes_winner_determination_check;

ALTER TABLE gamified_quizzes 
ADD CONSTRAINT gamified_quizzes_winner_determination_check 
CHECK (winner_determination IN ('highest_score', 'fastest_time', 'most_correct'));

-- Drop the teacher_id foreign key constraint since it references wrong table
ALTER TABLE gamified_quizzes 
DROP CONSTRAINT IF EXISTS gamified_quizzes_teacher_id_fkey;
