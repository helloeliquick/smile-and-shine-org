-- Add shuffle_questions field to gamispark_competitions
ALTER TABLE public.gamispark_competitions ADD COLUMN IF NOT EXISTS shuffle_questions BOOLEAN DEFAULT FALSE;

-- Add shuffle_seed to gamispark_participants
ALTER TABLE public.gamispark_participants ADD COLUMN IF NOT EXISTS shuffle_seed INTEGER;
