-- Supabase Schema for CM Watch

-- 1. Articles (Scraped News)
CREATE TABLE public.articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    link TEXT UNIQUE NOT NULL,
    description TEXT,
    pub_date TIMESTAMPTZ,
    source TEXT,
    categories JSONB DEFAULT '[]'::jsonb,
    content TEXT,
    image TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Promises
CREATE TABLE public.promises (
    id TEXT PRIMARY KEY,
    promise TEXT NOT NULL,
    category TEXT,
    status TEXT,
    progress_pct INTEGER DEFAULT 0,
    target_date DATE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Promise Proofs (1-to-many with Promises)
CREATE TABLE public.promise_proofs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    promise_id TEXT REFERENCES public.promises(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    verified BOOLEAN DEFAULT false,
    proof_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Timeline Events
CREATE TABLE public.timeline_events (
    id TEXT PRIMARY KEY,
    event_date DATE,
    title TEXT NOT NULL,
    type TEXT,
    icon TEXT,
    category TEXT,
    description TEXT,
    significance TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Audit Votes
CREATE TABLE public.audit_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_id TEXT NOT NULL,
    vote TEXT NOT NULL CHECK (vote IN ('up', 'down')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Reports (for Safe Harbor compliance)
CREATE TABLE public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    article_id UUID REFERENCES public.articles(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    details TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_articles_pub_date ON public.articles(pub_date DESC);
CREATE INDEX idx_articles_source ON public.articles(source);
CREATE INDEX idx_audit_votes_item_id ON public.audit_votes(item_id);
