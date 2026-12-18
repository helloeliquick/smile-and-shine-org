-- ========================================
-- OPEN CLASSES TABLES
-- ========================================

-- Open Classes table
CREATE TABLE IF NOT EXISTS public.open_classes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  examiner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  school_id UUID REFERENCES public.schools(id) ON DELETE SET NULL,
  
  -- Class Information
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  grade_id UUID REFERENCES public.grades(id) ON DELETE SET NULL,
  topic TEXT NOT NULL,
  class_title TEXT NOT NULL,
  description TEXT,
  learning_objectives TEXT,
  
  -- Presentation
  thumbnail_url TEXT,
  live_platform TEXT NOT NULL CHECK (live_platform IN ('zoom', 'google_meet', 'microsoft_teams', 'other')),
  meeting_link TEXT NOT NULL,
  
  -- Schedule
  class_date DATE NOT NULL,
  start_time TIME NOT NULL,
  duration_minutes INTEGER NOT NULL,
  
  -- Access Control
  access_type TEXT NOT NULL CHECK (access_type IN ('free', 'subscription_required', 'sponsored')),
  
  -- Status
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'changes_requested', 'approved', 'published', 'live', 'completed', 'cancelled', 'rejected')),
  
  -- Approval
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  
  -- Recording
  recording_url TEXT,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_open_classes_examiner_id ON public.open_classes(examiner_id);
CREATE INDEX idx_open_classes_school_id ON public.open_classes(school_id);
CREATE INDEX idx_open_classes_status ON public.open_classes(status);
CREATE INDEX idx_open_classes_access_type ON public.open_classes(access_type);
CREATE INDEX idx_open_classes_class_date ON public.open_classes(class_date);

-- Open Class Subscriptions table (for individual student access)
CREATE TABLE IF NOT EXISTS public.open_class_subscriptions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  open_class_id UUID NOT NULL REFERENCES public.open_classes(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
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
  
  -- Ensure one subscription per student per class
  UNIQUE(open_class_id, student_id)
);

-- Indexes for performance
CREATE INDEX idx_open_class_subscriptions_open_class_id ON public.open_class_subscriptions(open_class_id);
CREATE INDEX idx_open_class_subscriptions_student_id ON public.open_class_subscriptions(student_id);
CREATE INDEX idx_open_class_subscriptions_payment_status ON public.open_class_subscriptions(payment_status);

-- Enable RLS
ALTER TABLE public.open_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.open_class_subscriptions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for open_classes
-- Examiners can view their own classes
CREATE POLICY "Examiners can view own classes" ON public.open_classes
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'examiner' AND id = examiner_id
        )
    );

-- Super admins can view all classes
CREATE POLICY "Super admins can view all classes" ON public.open_classes
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'superadmin'
        )
    );

-- Public can view published classes only
CREATE POLICY "Public can view published classes" ON public.open_classes
    FOR SELECT USING (status = 'published');

-- Examiners can create their own classes
CREATE POLICY "Examiners can create classes" ON public.open_classes
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'examiner' AND id = examiner_id
        )
    );

-- Examiners can update their own classes (draft or changes_requested only)
CREATE POLICY "Examiners can update own classes" ON public.open_classes
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'examiner' AND id = examiner_id
        )
        AND status IN ('draft', 'changes_requested')
    );

-- Super admins can update all classes
CREATE POLICY "Super admins can update all classes" ON public.open_classes
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'superadmin'
        )
    );

-- RLS Policies for open_class_subscriptions
-- Students can view their own subscriptions
CREATE POLICY "Students can view own subscriptions" ON public.open_class_subscriptions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'student' AND id = student_id
        )
    );

-- Super admins can view all subscriptions
CREATE POLICY "Super admins can view all subscriptions" ON public.open_class_subscriptions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'superadmin'
        )
    );

-- Students can create subscriptions
CREATE POLICY "Students can create subscriptions" ON public.open_class_subscriptions
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'student' AND id = student_id
        )
    );

-- Super admins can update subscriptions
CREATE POLICY "Super admins can update subscriptions" ON public.open_class_subscriptions
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'superadmin'
        )
    );

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_open_classes_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for updated_at
DROP TRIGGER IF EXISTS update_open_classes_updated_at_trigger ON public.open_classes;
CREATE TRIGGER update_open_classes_updated_at_trigger
    BEFORE UPDATE ON public.open_classes
    FOR EACH ROW
    EXECUTE FUNCTION update_open_classes_updated_at();

SELECT 'Open classes tables created' as status;
