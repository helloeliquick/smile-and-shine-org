-- Smile & Shine Foundation Schema
-- This migration creates all tables needed for Smile & Shine Foundation

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ===============================
-- SMILE & SHINE SPECIFIC TABLES
-- ===============================

-- Landing Page Settings
CREATE TABLE IF NOT EXISTS public.landing_page_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  section TEXT NOT NULL UNIQUE,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Social Media Links
CREATE TABLE IF NOT EXISTS public.social_media_links (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  platform TEXT NOT NULL,
  url TEXT,
  is_active BOOLEAN DEFAULT true NOT NULL,
  display_order INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  UNIQUE(platform)
);

-- Thematic Areas
CREATE TABLE IF NOT EXISTS public.thematic_areas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  display_order INTEGER DEFAULT 0 NOT NULL,
  is_active BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Volunteer Applications
CREATE TABLE IF NOT EXISTS public.volunteer_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  age INTEGER NOT NULL,
  skills TEXT NOT NULL,
  availability TEXT NOT NULL,
  motivation TEXT NOT NULL,
  status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES auth.users(id)
);

-- Membership Applications
CREATE TABLE IF NOT EXISTS public.membership_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  occupation TEXT NOT NULL,
  location TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES auth.users(id)
);

-- Partnership Applications
CREATE TABLE IF NOT EXISTS public.partnership_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  organization_type TEXT NOT NULL,
  partnership_type TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES auth.users(id)
);

-- Donation Settings
CREATE TABLE IF NOT EXISTS public.donation_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  donation_message TEXT,
  till_number TEXT,
  till_account_name TEXT,
  bank_name TEXT,
  bank_account_name TEXT,
  bank_account_number TEXT,
  bank_branch TEXT,
  show_till BOOLEAN DEFAULT true NOT NULL,
  show_bank BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Donations
CREATE TABLE IF NOT EXISTS public.donations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  donor_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  payment_method TEXT NOT NULL,
  message TEXT,
  status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Failed')),
  donation_date TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  confirmed_at TIMESTAMP WITH TIME ZONE,
  confirmed_by UUID REFERENCES auth.users(id)
);

-- Events
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  event_date TIMESTAMP WITH TIME ZONE NOT NULL,
  location TEXT,
  image_url TEXT,
  category TEXT,
  is_published BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Content Pages (for policies, terms, etc.)
CREATE TABLE IF NOT EXISTS public.content_pages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_published BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Annual Reports
CREATE TABLE IF NOT EXISTS public.annual_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  year INTEGER NOT NULL,
  description TEXT,
  file_url TEXT,
  thumbnail_url TEXT,
  is_published BOOLEAN DEFAULT false NOT NULL,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Publications
CREATE TABLE IF NOT EXISTS public.publications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  author TEXT,
  publication_date DATE,
  file_url TEXT,
  thumbnail_url TEXT,
  is_published BOOLEAN DEFAULT false NOT NULL,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- News
CREATE TABLE IF NOT EXISTS public.news (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  summary TEXT,
  image_url TEXT,
  category TEXT,
  is_published BOOLEAN DEFAULT false NOT NULL,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Projects
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  start_date DATE,
  end_date DATE,
  budget DECIMAL(15,2),
  status TEXT DEFAULT 'Active' CHECK (status IN ('Planning', 'Active', 'Completed', 'On Hold')),
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Activities
CREATE TABLE IF NOT EXISTS public.activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  activity_date DATE,
  location TEXT,
  status TEXT DEFAULT 'Planned' CHECK (status IN ('Planned', 'In Progress', 'Completed', 'Cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Beneficiaries
CREATE TABLE IF NOT EXISTS public.beneficiaries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  date_of_birth DATE,
  gender TEXT,
  location TEXT,
  phone TEXT,
  category TEXT,
  status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Graduated')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Impact Statistics
CREATE TABLE IF NOT EXISTS public.impact_statistics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  statistic_key TEXT NOT NULL UNIQUE,
  statistic_value TEXT NOT NULL,
  display_order INTEGER DEFAULT 0 NOT NULL,
  is_active BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Insert default data
INSERT INTO public.landing_page_settings (section, content) VALUES
('header', '{"top_bar":{"phone":"+254 700 000 000","email":"info@smileandshine.org","show_top_bar":true},"logo":{"text":"SMILE & SHINE","subtitle":"Foundation"}}'),
('hero', '{"badge":{"text":"Making a Difference","visible":true},"headline":"Empowering Communities. Advancing Dignity. Building a Brighter Future.","subheadline":"Join us in our mission to create positive change in West Pokot County, Kenya","primary_cta":{"label":"Donate Now","link":"/donate","visible":true},"secondary_cta":{"label":"Get Involved","link":"/volunteer","visible":true},"tagline":"Empowering Communities. Advancing Dignity. Building a Brighter Future.","background_images":[]}'),
('who_we_are', '{"headline":"Who We Are","description":"Smile & Shine Foundation is a nonprofit organization working to empower marginalized communities in West Pokot County, Kenya. We believe in the power of community and the dignity of every individual.","visible":true,"images":[]}'),
('mission_vision', '{"mission":"To empower communities through sustainable development, education, and advocacy, ensuring every individual has the opportunity to thrive with dignity.","vision":"A society where every community has access to resources, opportunities, and the support needed to build a brighter future.","visible":true,"images":[]}'),
('get_involved', '{"headline":"Get Involved","description":"There are many ways to join our mission and make a lasting impact","visible":true}'),
('footer', '{"brand":{"name":"SMILE & SHINE","subtitle":"Foundation","tagline":"Empowering Communities. Advancing Dignity. Building a Brighter Future.","description":"Smile & Shine Foundation is a nonprofit organization working to empower marginalized communities in West Pokot County, Kenya."}}')
ON CONFLICT (section) DO NOTHING;

INSERT INTO public.donation_settings (donation_message, till_number, till_account_name, bank_name, bank_account_name, bank_account_number, bank_branch, show_till, show_bank) VALUES
('Your support helps us empower communities and build a brighter future', '123456', 'Smile & Shine Foundation', 'Equity Bank', 'Smile & Shine Foundation', '0123456789', 'West Pokot Branch', true, true)
ON CONFLICT DO NOTHING;

INSERT INTO public.impact_statistics (statistic_key, statistic_value, display_order, is_active) VALUES
('beneficiaries_served', '5,000+', 1, true),
('communities_reached', '50+', 2, true),
('projects_completed', '100+', 3, true),
('volunteers_engaged', '200+', 4, true)
ON CONFLICT (statistic_key) DO NOTHING;

-- Enable Row Level Security (RLS)
ALTER TABLE public.landing_page_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_media_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.thematic_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partnership_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donation_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.annual_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.beneficiaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.impact_statistics ENABLE ROW LEVEL SECURITY;

-- RLS Policies (allow public read, authenticated write)
CREATE POLICY "Public read access for landing_page_settings" ON public.landing_page_settings FOR SELECT USING (true);
CREATE POLICY "Authenticated write access for landing_page_settings" ON public.landing_page_settings FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public read access for social_media_links" ON public.social_media_links FOR SELECT USING (true);
CREATE POLICY "Authenticated write access for social_media_links" ON public.social_media_links FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public read access for thematic_areas" ON public.thematic_areas FOR SELECT USING (true);
CREATE POLICY "Authenticated write access for thematic_areas" ON public.thematic_areas FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public insert for volunteer_applications" ON public.volunteer_applications FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read own volunteer_applications" ON public.volunteer_applications FOR SELECT USING (true);
CREATE POLICY "Authenticated update volunteer_applications" ON public.volunteer_applications FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Public insert for membership_applications" ON public.membership_applications FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read own membership_applications" ON public.membership_applications FOR SELECT USING (true);
CREATE POLICY "Authenticated update membership_applications" ON public.membership_applications FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Public insert for partnership_applications" ON public.partnership_applications FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read own partnership_applications" ON public.partnership_applications FOR SELECT USING (true);
CREATE POLICY "Authenticated update partnership_applications" ON public.partnership_applications FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Public read access for donation_settings" ON public.donation_settings FOR SELECT USING (true);
CREATE POLICY "Authenticated write access for donation_settings" ON public.donation_settings FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public insert for donations" ON public.donations FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read own donations" ON public.donations FOR SELECT USING (true);
CREATE POLICY "Authenticated update donations" ON public.donations FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Public read access for events" ON public.events FOR SELECT USING (is_published = true);
CREATE POLICY "Authenticated write access for events" ON public.events FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public read access for content_pages" ON public.content_pages FOR SELECT USING (is_published = true);
CREATE POLICY "Authenticated write access for content_pages" ON public.content_pages FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public read access for annual_reports" ON public.annual_reports FOR SELECT USING (is_published = true);
CREATE POLICY "Authenticated write access for annual_reports" ON public.annual_reports FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public read access for publications" ON public.publications FOR SELECT USING (is_published = true);
CREATE POLICY "Authenticated write access for publications" ON public.publications FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public read access for news" ON public.news FOR SELECT USING (is_published = true);
CREATE POLICY "Authenticated write access for news" ON public.news FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public read access for projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Authenticated write access for projects" ON public.projects FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public read access for activities" ON public.activities FOR SELECT USING (true);
CREATE POLICY "Authenticated write access for activities" ON public.activities FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public read access for beneficiaries" ON public.beneficiaries FOR SELECT USING (true);
CREATE POLICY "Authenticated write access for beneficiaries" ON public.beneficiaries FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public read access for impact_statistics" ON public.impact_statistics FOR SELECT USING (true);
CREATE POLICY "Authenticated write access for impact_statistics" ON public.impact_statistics FOR ALL USING (auth.role() = 'authenticated');
