-- Add category and slug fields to news_items table for blog functionality
ALTER TABLE news_items 
ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'General',
ADD COLUMN IF NOT EXISTS slug TEXT;

-- Create index on slug for faster lookups
CREATE INDEX IF NOT EXISTS idx_news_items_slug ON news_items(slug);

-- Create index on category for filtering
CREATE INDEX IF NOT EXISTS idx_news_items_category ON news_items(category);

-- Add unique constraint on slug to prevent duplicates
ALTER TABLE news_items 
ADD CONSTRAINT unique_news_slug UNIQUE (slug);

-- Update existing records to generate slugs from titles
UPDATE news_items 
SET slug = lower(replace(replace(replace(title, ' ', '-'), '/', '-'), '--', '-'))
WHERE slug IS NULL OR slug = '';

-- Update existing records with default categories
UPDATE news_items 
SET category = 'Company News' 
WHERE category IS NULL OR category = 'General';
