-- Leadership Profiles Table for Smile & Shine Foundation
-- This table stores all leadership and team member profiles with hierarchical categories

CREATE TABLE IF NOT EXISTS public.leadership_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  profile_photo_url TEXT,
  category TEXT NOT NULL CHECK (category IN ('patron', 'board_of_directors', 'executive_leadership', 'staff_management', 'foundation_members', 'volunteers')),
  position_title TEXT NOT NULL,
  department TEXT,
  short_biography TEXT,
  display_order INTEGER DEFAULT 0,
  linkedin_url TEXT,
  email TEXT,
  is_published BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for category and display order sorting
CREATE INDEX IF NOT EXISTS idx_leadership_profiles_category_order ON public.leadership_profiles(category, display_order, created_at);

-- Create index for publication status
CREATE INDEX IF NOT EXISTS idx_leadership_profiles_published ON public.leadership_profiles(is_published, is_active);

-- Create index for active status
CREATE INDEX IF NOT EXISTS idx_leadership_profiles_active ON public.leadership_profiles(is_active);

-- Enable RLS
ALTER TABLE public.leadership_profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Public can only read active and published profiles
CREATE POLICY "Public can read published active leadership profiles"
  ON public.leadership_profiles
  FOR SELECT
  TO public
  USING (is_published = true AND is_active = true);

-- Super Admins can do everything
CREATE POLICY "Super Admins can manage leadership profiles"
  ON public.leadership_profiles
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'super_admin'
    )
  );

-- Staff can read all profiles (for internal reference)
CREATE POLICY "Staff can read all leadership profiles"
  ON public.leadership_profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('staff', 'super_admin')
    )
  );

-- Updated at trigger function
CREATE OR REPLACE FUNCTION update_leadership_profiles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER set_leadership_profiles_updated_at
  BEFORE UPDATE ON public.leadership_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_leadership_profiles_updated_at();
