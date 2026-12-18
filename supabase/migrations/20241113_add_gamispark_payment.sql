-- Add payment fields to gamispark_participants
ALTER TABLE public.gamispark_participants ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'pending';
ALTER TABLE public.gamispark_participants ADD COLUMN IF NOT EXISTS mpesa_receipt TEXT;
ALTER TABLE public.gamispark_participants ADD COLUMN IF NOT EXISTS mpesa_transaction_id TEXT;
ALTER TABLE public.gamispark_participants ADD COLUMN IF NOT EXISTS phone_number TEXT;
ALTER TABLE public.gamispark_participants ADD COLUMN IF NOT EXISTS amount_paid DECIMAL(10,2);
