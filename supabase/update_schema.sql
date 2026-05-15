-- Update Articles table with more metadata
ALTER TABLE public.articles 
ADD COLUMN IF NOT EXISTS source_tag TEXT,
ADD COLUMN IF NOT EXISTS source_type TEXT,
ADD COLUMN IF NOT EXISTS is_breaking BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS rumor_flag TEXT,
ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS fact_check_flag BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS ai_summary TEXT,
ADD COLUMN IF NOT EXISTS source_tier INTEGER,
ADD COLUMN IF NOT EXISTS author TEXT,
ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Create an index for category searching if not exists
-- (Supabase might need a different syntax for GIN indexes if using jsonb)
CREATE INDEX IF NOT EXISTS idx_articles_categories ON public.articles USING GIN (categories);
