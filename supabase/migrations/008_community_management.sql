-- Community Management Tables for Smile & Shine Foundation

-- School Records
CREATE TABLE IF NOT EXISTS public.school_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_name TEXT NOT NULL,
  location TEXT NOT NULL,
  county TEXT,
  contact_person TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  total_students INTEGER,
  partnership_status TEXT DEFAULT 'none' CHECK (partnership_status IN ('none', 'active', 'inactive')),
  partnership_start_date DATE,
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Community Records
CREATE TABLE IF NOT EXISTS public.community_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  community_name TEXT NOT NULL,
  location TEXT NOT NULL,
  county TEXT,
  population INTEGER,
  main_challenges TEXT[],
  ongoing_projects TEXT[],
  contact_person TEXT,
  contact_phone TEXT,
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Field Visits
CREATE TABLE IF NOT EXISTS public.field_visits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  visit_date DATE NOT NULL,
  location TEXT NOT NULL,
  visit_type TEXT NOT NULL, -- monitoring, assessment, outreach, meeting
  participants TEXT[],
  objectives TEXT,
  findings TEXT,
  recommendations TEXT,
  report_url TEXT,
  conducted_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Volunteer Assignments
CREATE TABLE IF NOT EXISTS public.volunteer_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  volunteer_id UUID NOT NULL,
  project_id UUID,
  task_title TEXT NOT NULL,
  description TEXT,
  start_date DATE NOT NULL,
  end_date DATE,
  status TEXT DEFAULT 'assigned' CHECK (status IN ('assigned', 'in_progress', 'completed', 'cancelled')),
  hours_worked DECIMAL(5, 2) DEFAULT 0,
  supervisor_id UUID REFERENCES auth.users(id),
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.school_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.field_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_assignments ENABLE ROW LEVEL SECURITY;

-- RLS Policies (Super Admin only)
CREATE POLICY "Super Admin full access for school_records" ON public.school_records FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin')
);
CREATE POLICY "Super Admin full access for community_records" ON public.community_records FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin')
);
CREATE POLICY "Super Admin full access for field_visits" ON public.field_visits FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin')
);
CREATE POLICY "Super Admin full access for volunteer_assignments" ON public.volunteer_assignments FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin')
);
