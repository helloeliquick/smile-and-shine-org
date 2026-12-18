-- ========================================
-- ADD PRICING TO OPEN CLASSES
-- ========================================

-- Add price field to open_classes table
ALTER TABLE public.open_classes 
ADD COLUMN IF NOT EXISTS price DECIMAL(10,2) DEFAULT 199.00;

-- Add constraint for positive prices
ALTER TABLE public.open_classes 
DROP CONSTRAINT IF EXISTS open_classes_price_check;
ALTER TABLE public.open_classes 
ADD CONSTRAINT open_classes_price_check 
CHECK (price >= 0);

-- Add index for price queries
CREATE INDEX IF NOT EXISTS idx_open_classes_price ON public.open_classes(price);

SELECT 'Pricing field added to open_classes table' as status;
