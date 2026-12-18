-- Add email field to referral_codes table for public users
ALTER TABLE public.referral_codes 
ADD COLUMN IF NOT EXISTS email VARCHAR(255) UNIQUE;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_referral_codes_email ON public.referral_codes(email);

-- Add comment
COMMENT ON COLUMN public.referral_codes.email IS 'Email for public users who generate codes before signing up';
