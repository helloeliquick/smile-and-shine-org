-- ========================================
-- FIX PROFILES RLS POLICIES - INFINITE RECURSION
-- ========================================

-- Drop existing RLS policies on profiles table to fix infinite recursion
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Service role can manage profiles" ON public.profiles;
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

-- Create new RLS policies that avoid infinite recursion
-- Allow users to view their own profile
CREATE POLICY "Users can view own profile" 
ON public.profiles FOR SELECT 
USING (auth.uid() = id);

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id);

-- Allow service role to manage all profiles
CREATE POLICY "Service role can manage profiles" 
ON public.profiles FOR ALL 
USING (auth.role() = 'service_role');

-- Allow service role to insert profiles
CREATE POLICY "Service role can insert profiles" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.role() = 'service_role');

-- Allow authenticated users to view basic profile information
DROP POLICY IF EXISTS "Authenticated users can view profiles" ON public.profiles;
CREATE POLICY "Authenticated users can view profiles" 
ON public.profiles FOR SELECT 
USING (auth.role() = 'authenticated');

SELECT 'Profiles RLS policies fixed to prevent infinite recursion' as status;
