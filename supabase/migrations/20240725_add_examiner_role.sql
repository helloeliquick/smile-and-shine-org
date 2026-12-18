-- ========================================
-- ADD EXAMINER ROLE TO PROFILES
-- ========================================

-- Update role check constraint to include examiner
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check 
CHECK (role IN ('superadmin', 'branch_admin', 'teacher', 'student', 'parent', 'examiner'));

SELECT 'Examiner role added to profiles table' as status;
