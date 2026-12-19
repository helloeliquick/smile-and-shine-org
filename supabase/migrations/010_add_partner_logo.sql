-- Add logo field to partnership_applications table
ALTER TABLE public.partnership_applications ADD COLUMN IF NOT EXISTS logo_url TEXT;
