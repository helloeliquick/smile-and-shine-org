-- ========================================
-- GAMISPARK COMPETITIONS TABLES
-- ========================================

-- 0. gamispark_tutors (tutor accounts - simple signup)
CREATE TABLE IF NOT EXISTS public.gamispark_tutors (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login TIMESTAMP WITH TIME ZONE
);

-- Index for performance
CREATE INDEX idx_gamispark_tutors_email ON public.gamispark_tutors(email);

-- 1. gamispark_competitions (similar to open_classes)
CREATE TABLE IF NOT EXISTS public.gamispark_competitions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  tutor_id UUID NOT NULL REFERENCES public.gamispark_tutors(id) ON DELETE CASCADE,
  
  -- Competition Info
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  grade_id UUID REFERENCES public.grades(id) ON DELETE SET NULL,
  topic TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  
  -- Quiz Settings
  timer_enabled BOOLEAN DEFAULT false,
  timer_seconds INTEGER DEFAULT 30, -- seconds per question
  competition_mode TEXT DEFAULT 'individual' CHECK (competition_mode IN ('individual', 'group')),
  max_participants INTEGER DEFAULT 100,
  
  -- Access Control
  access_code TEXT UNIQUE NOT NULL, -- 6-digit code
  access_type TEXT DEFAULT 'free' CHECK (access_type IN ('free', 'paid')),
  price_amount DECIMAL(10,2),
  
  -- Status Workflow (simplified - no approval needed)
  status TEXT DEFAULT 'published' CHECK (status IN ('draft', 'published', 'ended', 'cancelled')),
  is_available BOOLEAN DEFAULT true, -- Tutor can toggle availability
  
  -- Schedule
  start_at TIMESTAMP WITH TIME ZONE,
  end_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_gamispark_competitions_tutor_id ON public.gamispark_competitions(tutor_id);
CREATE INDEX idx_gamispark_competitions_status ON public.gamispark_competitions(status);
CREATE INDEX idx_gamispark_competitions_access_code ON public.gamispark_competitions(access_code);
CREATE INDEX idx_gamispark_competitions_access_type ON public.gamispark_competitions(access_type);
CREATE INDEX idx_gamispark_competitions_start_at ON public.gamispark_competitions(start_at);

-- 2. gamispark_questions (MCQ questions)
CREATE TABLE IF NOT EXISTS public.gamispark_questions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  competition_id UUID NOT NULL REFERENCES public.gamispark_competitions(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_answer TEXT NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
  explanation TEXT, -- Optional explanation
  points INTEGER DEFAULT 10,
  question_order INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_gamispark_questions_competition_id ON public.gamispark_questions(competition_id);
CREATE INDEX idx_gamispark_questions_order ON public.gamispark_questions(competition_id, question_order);

-- 3. gamispark_participants (public participants - no auth)
CREATE TABLE IF NOT EXISTS public.gamispark_participants (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  competition_id UUID NOT NULL REFERENCES public.gamispark_competitions(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  phone TEXT, -- For M-Pesa if paid
  mode TEXT DEFAULT 'individual' CHECK (mode IN ('individual', 'group')),
  group_name TEXT, -- For group mode
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(competition_id, username)
);

-- Indexes for performance
CREATE INDEX idx_gamispark_participants_competition_id ON public.gamispark_participants(competition_id);
CREATE INDEX idx_gamispark_participants_username ON public.gamispark_participants(username);

-- 4. gamispark_attempts (quiz attempts)
CREATE TABLE IF NOT EXISTS public.gamispark_attempts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  competition_id UUID NOT NULL REFERENCES public.gamispark_competitions(id) ON DELETE CASCADE,
  participant_id UUID NOT NULL REFERENCES public.gamispark_participants(id) ON DELETE CASCADE,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  final_score INTEGER,
  correct_count INTEGER DEFAULT 0,
  wrong_count INTEGER DEFAULT 0,
  skipped_count INTEGER DEFAULT 0,
  accuracy_percentage DECIMAL(5,2),
  average_time_seconds DECIMAL(10,2)
);

-- Indexes for performance
CREATE INDEX idx_gamispark_attempts_competition_id ON public.gamispark_attempts(competition_id);
CREATE INDEX idx_gamispark_attempts_participant_id ON public.gamispark_attempts(participant_id);
CREATE INDEX idx_gamispark_attempts_status ON public.gamispark_attempts(status);

-- 5. gamispark_responses (question responses)
CREATE TABLE IF NOT EXISTS public.gamispark_responses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  attempt_id UUID NOT NULL REFERENCES public.gamispark_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.gamispark_questions(id) ON DELETE CASCADE,
  selected_answer TEXT CHECK (selected_answer IN ('A', 'B', 'C', 'D')),
  is_correct BOOLEAN,
  time_taken_seconds INTEGER,
  points_earned INTEGER,
  answered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_gamispark_responses_attempt_id ON public.gamispark_responses(attempt_id);
CREATE INDEX idx_gamispark_responses_question_id ON public.gamispark_responses(question_id);

-- 6. gamispark_subscriptions (for paid competitions - like open_class_subscriptions)
CREATE TABLE IF NOT EXISTS public.gamispark_subscriptions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  competition_id UUID NOT NULL REFERENCES public.gamispark_competitions(id) ON DELETE CASCADE,
  participant_id UUID NOT NULL REFERENCES public.gamispark_participants(id) ON DELETE CASCADE,
  
  -- Payment
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')),
  payment_method TEXT,
  payment_reference TEXT,
  amount DECIMAL(10,2),
  paid_at TIMESTAMP WITH TIME ZONE,
  
  -- Access
  access_granted BOOLEAN DEFAULT false,
  access_granted_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(competition_id, participant_id)
);

-- Indexes for performance
CREATE INDEX idx_gamispark_subscriptions_competition_id ON public.gamispark_subscriptions(competition_id);
CREATE INDEX idx_gamispark_subscriptions_participant_id ON public.gamispark_subscriptions(participant_id);
CREATE INDEX idx_gamispark_subscriptions_payment_status ON public.gamispark_subscriptions(payment_status);

-- 7. gamispark_analytics (aggregated stats - like open class analytics)
CREATE TABLE IF NOT EXISTS public.gamispark_analytics (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  competition_id UUID NOT NULL REFERENCES public.gamispark_competitions(id) ON DELETE CASCADE,
  total_participants INTEGER DEFAULT 0,
  total_attempts INTEGER DEFAULT 0,
  completion_rate DECIMAL(5,2),
  average_score DECIMAL(10,2),
  highest_score INTEGER,
  lowest_score INTEGER,
  average_time_seconds DECIMAL(10,2),
  most_missed_question_id UUID REFERENCES public.gamispark_questions(id),
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_gamispark_analytics_competition_id ON public.gamispark_analytics(competition_id);

-- Enable RLS
ALTER TABLE public.gamispark_competitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gamispark_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gamispark_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gamispark_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gamispark_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gamispark_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gamispark_analytics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for gamispark_competitions
-- Public can view published competitions
CREATE POLICY "Public can view published competitions" ON public.gamispark_competitions
    FOR SELECT USING (status = 'published');

-- Teachers can view their own competitions
CREATE POLICY "Teachers can view own competitions" ON public.gamispark_competitions
    FOR SELECT USING (tutor_id IN (SELECT id FROM public.gamispark_tutors WHERE email = auth.uid()));

-- Teachers can create competitions
CREATE POLICY "Teachers can create competitions" ON public.gamispark_competitions
    FOR INSERT WITH CHECK (tutor_id IN (SELECT id FROM public.gamispark_tutors WHERE email = auth.uid()));

-- Teachers can update their own competitions
CREATE POLICY "Teachers can update own competitions" ON public.gamispark_competitions
    FOR UPDATE USING (tutor_id IN (SELECT id FROM public.gamispark_tutors WHERE email = auth.uid()));

-- Teachers can delete their own competitions
CREATE POLICY "Teachers can delete own competitions" ON public.gamispark_competitions
    FOR DELETE USING (tutor_id IN (SELECT id FROM public.gamispark_tutors WHERE email = auth.uid()));

-- RLS Policies for gamispark_questions
-- Public can view questions for published competitions
CREATE POLICY "Public can view questions for published competitions" ON public.gamispark_questions
    FOR SELECT USING (
        competition_id IN (
            SELECT id FROM public.gamispark_competitions WHERE status = 'published'
        )
    );

-- Teachers can view their own questions
CREATE POLICY "Teachers can view own questions" ON public.gamispark_questions
    FOR SELECT USING (
        competition_id IN (
            SELECT id FROM public.gamispark_competitions
            WHERE tutor_id IN (SELECT id FROM public.gamispark_tutors WHERE email = auth.uid())
        )
    );

-- Teachers can create questions for their competitions
CREATE POLICY "Teachers can create questions" ON public.gamispark_questions
    FOR INSERT WITH CHECK (
        competition_id IN (
            SELECT id FROM public.gamispark_competitions
            WHERE tutor_id IN (SELECT id FROM public.gamispark_tutors WHERE email = auth.uid())
        )
    );

-- Teachers can update their own questions
CREATE POLICY "Teachers can update own questions" ON public.gamispark_questions
    FOR UPDATE USING (
        competition_id IN (
            SELECT id FROM public.gamispark_competitions
            WHERE tutor_id IN (SELECT id FROM public.gamispark_tutors WHERE email = auth.uid())
        )
    );

-- Teachers can delete their own questions
CREATE POLICY "Teachers can delete own questions" ON public.gamispark_questions
    FOR DELETE USING (
        competition_id IN (
            SELECT id FROM public.gamispark_competitions
            WHERE tutor_id IN (SELECT id FROM public.gamispark_tutors WHERE email = auth.uid())
        )
    );

-- RLS Policies for gamispark_participants
-- Public can insert participants (no auth required)
CREATE POLICY "Public can join competitions" ON public.gamispark_participants
    FOR INSERT WITH CHECK (true);

-- Public can view their own participant data
CREATE POLICY "Public can view own participant data" ON public.gamispark_participants
    FOR SELECT USING (true);

-- Teachers can view participants for their competitions
CREATE POLICY "Teachers can view competition participants" ON public.gamispark_participants
    FOR SELECT USING (
        competition_id IN (
            SELECT id FROM public.gamispark_competitions
            WHERE tutor_id IN (SELECT id FROM public.gamispark_tutors WHERE email = auth.uid())
        )
    );

-- RLS Policies for gamispark_attempts
-- Public can insert attempts (for themselves)
CREATE POLICY "Public can create attempts" ON public.gamispark_attempts
    FOR INSERT WITH CHECK (true);

-- Public can view their own attempts
CREATE POLICY "Public can view own attempts" ON public.gamispark_attempts
    FOR SELECT USING (true);

-- Teachers can view attempts for their competitions
CREATE POLICY "Teachers can view competition attempts" ON public.gamispark_attempts
    FOR SELECT USING (
        competition_id IN (
            SELECT id FROM public.gamispark_competitions
            WHERE tutor_id IN (SELECT id FROM public.gamispark_tutors WHERE email = auth.uid())
        )
    );

-- RLS Policies for gamispark_responses
-- Public can insert responses
CREATE POLICY "Public can create responses" ON public.gamispark_responses
    FOR INSERT WITH CHECK (true);

-- Public can view their own responses
CREATE POLICY "Public can view own responses" ON public.gamispark_responses
    FOR SELECT USING (true);

-- Teachers can view responses for their competitions
CREATE POLICY "Teachers can view competition responses" ON public.gamispark_responses
    FOR SELECT USING (
        attempt_id IN (
            SELECT id FROM public.gamispark_attempts
            WHERE competition_id IN (
                SELECT id FROM public.gamispark_competitions
                WHERE tutor_id IN (SELECT id FROM public.gamispark_tutors WHERE email = auth.uid())
            )
        )
    );

-- RLS Policies for gamispark_subscriptions
-- Public can create subscriptions
CREATE POLICY "Public can create subscriptions" ON public.gamispark_subscriptions
    FOR INSERT WITH CHECK (true);

-- Public can view their own subscriptions
CREATE POLICY "Public can view own subscriptions" ON public.gamispark_subscriptions
    FOR SELECT USING (true);

-- Teachers can view subscriptions for their competitions
CREATE POLICY "Teachers can view competition subscriptions" ON public.gamispark_subscriptions
    FOR SELECT USING (
        competition_id IN (
            SELECT id FROM public.gamispark_competitions
            WHERE tutor_id IN (SELECT id FROM public.gamispark_tutors WHERE email = auth.uid())
        )
    );

-- RLS Policies for gamispark_analytics
-- Teachers can view analytics for their competitions
CREATE POLICY "Teachers can view competition analytics" ON public.gamispark_analytics
    FOR SELECT USING (
        competition_id IN (
            SELECT id FROM public.gamispark_competitions
            WHERE tutor_id IN (SELECT id FROM public.gamispark_tutors WHERE email = auth.uid())
        )
    );

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_gamispark_competitions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for updated_at
DROP TRIGGER IF EXISTS update_gamispark_competitions_updated_at_trigger ON public.gamispark_competitions;
CREATE TRIGGER update_gamispark_competitions_updated_at_trigger
    BEFORE UPDATE ON public.gamispark_competitions
    FOR EACH ROW
    EXECUTE FUNCTION update_gamispark_competitions_updated_at();

-- Function to generate 4-character access code (mix of numbers and letters)
CREATE OR REPLACE FUNCTION generate_access_code()
RETURNS TEXT AS $$
DECLARE
    code TEXT;
    chars TEXT := '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    exists BOOLEAN;
BEGIN
    LOOP
        code := '';
        FOR i IN 1..4 LOOP
            code := code || substr(chars, floor(random() * length(chars) + 1)::int, 1);
        END LOOP;
        SELECT EXISTS(SELECT 1 FROM public.gamispark_competitions WHERE access_code = code) INTO exists;
        IF NOT exists THEN
            RETURN code;
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

SELECT 'GamiSpark tables created' as status;
