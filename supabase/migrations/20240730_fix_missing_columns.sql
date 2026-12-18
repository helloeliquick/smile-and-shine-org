-- Fix missing columns and RLS issues

-- Add price column to open_classes
ALTER TABLE public.open_classes 
ADD COLUMN IF NOT EXISTS price DECIMAL(10,2);

-- Add metadata column to platform_activities
ALTER TABLE public.platform_activities 
ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

-- Fix RLS policy infinite recursion in profiles
-- Drop existing policies that cause recursion
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Service role can manage all profiles" ON public.profiles;

-- Create new simplified RLS policies for profiles
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (id = auth.uid());

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (id = auth.uid());

CREATE POLICY "Service role can manage all profiles" ON public.profiles
    FOR ALL USING (auth.role() = 'service_role');

-- Fix RLS policies for open_classes to avoid recursion
DROP POLICY IF EXISTS "Examiners can view own classes" ON public.open_classes;
DROP POLICY IF EXISTS "Super admins can view all classes" ON public.open_classes;
DROP POLICY IF EXISTS "Public can view published classes" ON public.open_classes;
DROP POLICY IF EXISTS "Examiners can create classes" ON public.open_classes;
DROP POLICY IF EXISTS "Examiners can update own classes" ON public.open_classes;
DROP POLICY IF EXISTS "Super admins can update all classes" ON public.open_classes;

-- Create new simplified RLS policies for open_classes
CREATE POLICY "Examiners can view own classes" ON public.open_classes
    FOR SELECT USING (examiner_id = auth.uid());

CREATE POLICY "Super admins can view all classes" ON public.open_classes
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'superadmin'
        )
    );

CREATE POLICY "Public can view published classes" ON public.open_classes
    FOR SELECT USING (status = 'published');

CREATE POLICY "Examiners can create classes" ON public.open_classes
    FOR INSERT WITH CHECK (examiner_id = auth.uid());

CREATE POLICY "Examiners can update own classes" ON public.open_classes
    FOR UPDATE USING (
        examiner_id = auth.uid() 
        AND status IN ('draft', 'changes_requested')
    );

CREATE POLICY "Super admins can update all classes" ON public.open_classes
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'superadmin'
        )
    );

SELECT 'Fixed missing columns and RLS policies' as status;
