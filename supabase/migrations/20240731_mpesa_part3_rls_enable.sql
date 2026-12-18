-- ========================================
-- PART 3: Enable Row Level Security
-- ========================================

ALTER TABLE public.mpesa_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.open_class_subscriptions ENABLE ROW LEVEL SECURITY;
