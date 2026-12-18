-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.websites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_navigation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- Profiles RLS
-- Users can read their own profile
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Organization types RLS
-- Public read for active organization types
CREATE POLICY "Public can view active organization types"
  ON public.organization_types FOR SELECT
  USING (is_active = true);

-- Organizations RLS
-- Organization members can read their organization
CREATE POLICY "Organization members can view organization"
  ON public.organizations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = organizations.id
      AND organization_members.user_id = auth.uid()
    )
  );

-- Public can read directory-opted-in organizations
CREATE POLICY "Public can view directory organizations"
  ON public.organizations FOR SELECT
  USING (is_directory_opted_in = true);

-- Organization owners can update organization
CREATE POLICY "Organization owners can update organization"
  ON public.organizations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = organizations.id
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'administrator')
    )
  );

-- Organization members RLS
-- Organization members can view their membership
CREATE POLICY "Users can view own organization memberships"
  ON public.organization_members FOR SELECT
  USING (user_id = auth.uid());

-- Organization members can view all members of their organizations
CREATE POLICY "Organization members can view all members"
  ON public.organization_members FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members om
      WHERE om.organization_id = organization_members.organization_id
      AND om.user_id = auth.uid()
    )
  );

-- Organization owners/admins can manage memberships
CREATE POLICY "Organization admins can manage memberships"
  ON public.organization_members FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = organization_members.organization_id
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'administrator')
    )
  );

-- Websites RLS
-- Organization members can view their websites
CREATE POLICY "Organization members can view websites"
  ON public.websites FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = websites.organization_id
      AND organization_members.user_id = auth.uid()
    )
  );

-- Public can view published websites
CREATE POLICY "Public can view published websites"
  ON public.websites FOR SELECT
  USING (is_published = true);

-- Organization owners/admins can manage websites
CREATE POLICY "Organization admins can manage websites"
  ON public.websites FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = websites.organization_id
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'administrator')
    )
  );

-- Website pages RLS
-- Organization members can view their pages
CREATE POLICY "Organization members can view pages"
  ON public.website_pages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = (
        SELECT organization_id FROM public.websites WHERE id = website_pages.website_id
      )
      AND organization_members.user_id = auth.uid()
    )
  );

-- Public can view published pages
CREATE POLICY "Public can view published pages"
  ON public.website_pages FOR SELECT
  USING (
    is_published = true
    AND EXISTS (
      SELECT 1 FROM public.websites WHERE websites.id = website_pages.website_id AND websites.is_published = true
    )
  );

-- Organization members can manage pages
CREATE POLICY "Organization members can manage pages"
  ON public.website_pages FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = (
        SELECT organization_id FROM public.websites WHERE id = website_pages.website_id
      )
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'administrator', 'editor')
    )
  );

-- Website sections RLS
-- Organization members can view their sections
CREATE POLICY "Organization members can view sections"
  ON public.website_sections FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = (
        SELECT organization_id FROM public.websites 
        WHERE id = (SELECT website_id FROM public.website_pages WHERE id = website_sections.page_id)
      )
      AND organization_members.user_id = auth.uid()
    )
  );

-- Public can view sections of published pages
CREATE POLICY "Public can view published sections"
  ON public.website_sections FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.website_pages
      WHERE website_pages.id = website_sections.page_id
      AND website_pages.is_published = true
    )
  );

-- Organization members can manage sections
CREATE POLICY "Organization members can manage sections"
  ON public.website_sections FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = (
        SELECT organization_id FROM public.websites 
        WHERE id = (SELECT website_id FROM public.website_pages WHERE id = website_sections.page_id)
      )
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'administrator', 'editor')
    )
  );

-- Website navigation items RLS
-- Organization members can view their navigation
CREATE POLICY "Organization members can view navigation"
  ON public.website_navigation_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = website_navigation_items.website_id
      AND organization_members.user_id = auth.uid()
    )
  );

-- Public can view navigation of published websites
CREATE POLICY "Public can view published navigation"
  ON public.website_navigation_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.websites
      WHERE websites.id = website_navigation_items.website_id
      AND websites.is_published = true
    )
  );

-- Organization members can manage navigation
CREATE POLICY "Organization members can manage navigation"
  ON public.website_navigation_items FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = website_navigation_items.website_id
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'administrator', 'editor')
    )
  );

-- Subscription plans RLS
-- Public can view active plans
CREATE POLICY "Public can view active plans"
  ON public.subscription_plans FOR SELECT
  USING (is_active = true);

-- Organization subscriptions RLS
-- Organization members can view their subscription
CREATE POLICY "Organization members can view subscription"
  ON public.organization_subscriptions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = organization_subscriptions.organization_id
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'administrator')
    )
  );

-- Projects RLS
-- Organization members can view their projects
CREATE POLICY "Organization members can view projects"
  ON public.projects FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = projects.organization_id
      AND organization_members.user_id = auth.uid()
    )
  );

-- Public can view published projects
CREATE POLICY "Public can view published projects"
  ON public.projects FOR SELECT
  USING (status = 'published');

-- Organization members can manage projects
CREATE POLICY "Organization members can manage projects"
  ON public.projects FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = projects.organization_id
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'administrator', 'editor', 'contributor')
    )
  );

-- Events RLS
-- Organization members can view their events
CREATE POLICY "Organization members can view events"
  ON public.events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = events.organization_id
      AND organization_members.user_id = auth.uid()
    )
  );

-- Public can view published events
CREATE POLICY "Public can view published events"
  ON public.events FOR SELECT
  USING (status = 'published');

-- Organization members can manage events
CREATE POLICY "Organization members can manage events"
  ON public.events FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = events.organization_id
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'administrator', 'editor', 'contributor')
    )
  );

-- Articles RLS
-- Organization members can view their articles
CREATE POLICY "Organization members can view articles"
  ON public.articles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = articles.organization_id
      AND organization_members.user_id = auth.uid()
    )
  );

-- Public can view published articles
CREATE POLICY "Public can view published articles"
  ON public.articles FOR SELECT
  USING (status = 'published');

-- Organization members can manage articles
CREATE POLICY "Organization members can manage articles"
  ON public.articles FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = articles.organization_id
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'administrator', 'editor', 'contributor')
    )
  );

-- Media assets RLS
-- Organization members can view their media
CREATE POLICY "Organization members can view media"
  ON public.media_assets FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = media_assets.organization_id
      AND organization_members.user_id = auth.uid()
    )
  );

-- Organization members can manage media
CREATE POLICY "Organization members can manage media"
  ON public.media_assets FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = media_assets.organization_id
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'administrator', 'editor', 'contributor')
    )
  );

-- Team members RLS
-- Organization members can view their team
CREATE POLICY "Organization members can view team"
  ON public.team_members FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = team_members.organization_id
      AND organization_members.user_id = auth.uid()
    )
  );

-- Public can view public team members
CREATE POLICY "Public can view public team members"
  ON public.team_members FOR SELECT
  USING (is_public = true);

-- Organization members can manage team
CREATE POLICY "Organization members can manage team"
  ON public.team_members FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = team_members.organization_id
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'administrator')
    )
  );

-- Contact submissions RLS
-- Organization members can view their contact submissions
CREATE POLICY "Organization members can view contact submissions"
  ON public.contact_submissions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = contact_submissions.organization_id
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'administrator')
    )
  );

-- Public can create contact submissions
CREATE POLICY "Public can create contact submissions"
  ON public.contact_submissions FOR INSERT
  WITH CHECK (true);

-- Organization members can manage contact submissions
CREATE POLICY "Organization members can manage contact submissions"
  ON public.contact_submissions FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_members.organization_id = contact_submissions.organization_id
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'administrator')
    )
  );

-- Platform settings RLS
-- Platform settings are managed via service role only
-- No RLS policies needed - access via service role key only

-- Create a function to check if user is super admin
CREATE OR REPLACE FUNCTION public.is_super_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  -- For now, check if user email matches configured super admin email
  -- This should be replaced with a proper role-based system
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = user_id
    AND email IN (
      SELECT value->>'email' 
      FROM public.platform_settings 
      WHERE key = 'super_admin_emails'
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
