-- Add role column to profiles table for Smile & Shine Foundation
-- This is needed for the new RLS policies

-- Add role column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'role'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN role TEXT DEFAULT 'member';
  END IF;
END $$;

-- Add check constraint for valid roles
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check
CHECK (role IN ('super_admin', 'staff', 'member', 'volunteer'));

-- Update default role for existing users
UPDATE public.profiles SET role = 'member' WHERE role IS NULL;
