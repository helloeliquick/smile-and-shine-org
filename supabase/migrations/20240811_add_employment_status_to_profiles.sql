-- Add employment_status column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS employment_status text;
