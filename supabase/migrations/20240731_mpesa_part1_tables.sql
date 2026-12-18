-- ========================================
-- PART 1: Create M-Pesa Tables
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
