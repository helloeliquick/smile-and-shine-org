-- ========================================
-- M-PESA PAYMENT TABLES
-- ========================================

-- ========================================
-- PART 1: Create Tables
-- ========================================

-- M-Pesa Transactions table
CREATE TABLE IF NOT EXISTS public.mpesa_transactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  phone_number TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  transaction_id TEXT UNIQUE, -- M-Pesa transaction ID (M-Pesa receipt number)
  checkout_request_id TEXT UNIQUE, -- M-Pesa checkout request ID
  result_code INTEGER,
  result_description TEXT,
  merchant_request_id TEXT,
  callback_received BOOLEAN DEFAULT FALSE,
  callback_received_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Open Class Subscriptions table
CREATE TABLE IF NOT EXISTS public.open_class_subscriptions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  open_class_id UUID REFERENCES public.open_classes(id) ON DELETE CASCADE,
  phone_number TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')),
  payment_reference TEXT UNIQUE, -- M-Pesa checkout request ID
  access_granted BOOLEAN DEFAULT FALSE,
  access_granted_at TIMESTAMP WITH TIME ZONE,
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- PART 2: Create Indexes
-- ========================================

-- Indexes for mpesa_transactions
CREATE INDEX IF NOT EXISTS idx_mpesa_transactions_checkout_request_id ON public.mpesa_transactions(checkout_request_id);
CREATE INDEX IF NOT EXISTS idx_mpesa_transactions_transaction_id ON public.mpesa_transactions(transaction_id);
CREATE INDEX IF NOT EXISTS idx_mpesa_transactions_phone ON public.mpesa_transactions(phone_number);
CREATE INDEX IF NOT EXISTS idx_mpesa_transactions_created_at ON public.mpesa_transactions(created_at);

-- Indexes for open_class_subscriptions
CREATE INDEX IF NOT EXISTS idx_open_class_subscriptions_user_id ON public.open_class_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_open_class_subscriptions_open_class_id ON public.open_class_subscriptions(open_class_id);
CREATE INDEX IF NOT EXISTS idx_open_class_subscriptions_payment_reference ON public.open_class_subscriptions(payment_reference);
CREATE INDEX IF NOT EXISTS idx_open_class_subscriptions_payment_status ON public.open_class_subscriptions(payment_status);

-- ========================================
-- PART 3: Enable Row Level Security
-- ========================================

ALTER TABLE public.mpesa_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.open_class_subscriptions ENABLE ROW LEVEL SECURITY;

-- ========================================
-- PART 4: Create RLS Policies
-- ========================================

-- Drop policies if they exist
DROP POLICY IF EXISTS "Service role full access mpesa_transactions" ON public.mpesa_transactions;
DROP POLICY IF EXISTS "Users can view own subscriptions" ON public.open_class_subscriptions;
DROP POLICY IF EXISTS "Service role full access open_class_subscriptions" ON public.open_class_subscriptions;

-- RLS Policies for mpesa_transactions
-- Service role (backend) can do everything
CREATE POLICY "Service role full access mpesa_transactions"
  ON public.mpesa_transactions
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- RLS Policies for open_class_subscriptions
-- Users can see their own subscriptions
CREATE POLICY "Users can view own subscriptions"
  ON public.open_class_subscriptions
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Service role (backend) can do everything
CREATE POLICY "Service role full access open_class_subscriptions"
  ON public.open_class_subscriptions
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ========================================
-- PART 5: Create Trigger Function
-- ========================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- PART 6: Create Triggers
-- ========================================

-- Drop triggers if they exist
DROP TRIGGER IF EXISTS update_mpesa_transactions_updated_at ON public.mpesa_transactions;
DROP TRIGGER IF EXISTS update_open_class_subscriptions_updated_at ON public.open_class_subscriptions;

-- Create triggers for updated_at
CREATE TRIGGER update_mpesa_transactions_updated_at
  BEFORE UPDATE ON public.mpesa_transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_open_class_subscriptions_updated_at
  BEFORE UPDATE ON public.open_class_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
