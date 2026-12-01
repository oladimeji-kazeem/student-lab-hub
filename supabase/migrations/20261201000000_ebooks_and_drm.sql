-- ==============================================================================
-- Migration: Ebooks, Ebook Chapters, Purchases, 2-Device DRM & User/Payment Columns
-- ==============================================================================

-- 1. Safe column migrations on existing tables
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS matric_number VARCHAR(100);
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS approved_courses TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS approved_manuals TEXT[] NOT NULL DEFAULT '{}';

ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS course_code VARCHAR(255);
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS manual_id VARCHAR(100);
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS manual_title VARCHAR(255);
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS requested_tools TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS matric_number VARCHAR(100);
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS approval_scopes TEXT[] NOT NULL DEFAULT '{}';

ALTER TABLE public.plans ADD COLUMN IF NOT EXISTS target_audience VARCHAR(50) DEFAULT 'all';

-- 2. Ebooks catalog table
CREATE TABLE IF NOT EXISTS public.ebooks (
    id VARCHAR(100) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    author_title VARCHAR(255) DEFAULT '',
    course_code VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL DEFAULT 'Textbooks',
    description TEXT NOT NULL DEFAULT '',
    cover_gradient VARCHAR(100) NOT NULL DEFAULT 'from-emerald-700 to-teal-900',
    cover_icon VARCHAR(20) NOT NULL DEFAULT '📖',
    price NUMERIC(10, 2) NOT NULL DEFAULT 5000 CHECK (price >= 0),
    published_date VARCHAR(30) NOT NULL DEFAULT CURRENT_DATE::text,
    total_pages INTEGER NOT NULL DEFAULT 100,
    preview_chapter_id VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Ebook HTML chapters table
CREATE TABLE IF NOT EXISTS public.ebook_chapters (
    id VARCHAR(100) PRIMARY KEY,
    ebook_id VARCHAR(100) NOT NULL REFERENCES public.ebooks(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    chapter_order INTEGER NOT NULL DEFAULT 1,
    read_time_minutes INTEGER NOT NULL DEFAULT 15,
    is_free_preview BOOLEAN NOT NULL DEFAULT FALSE,
    html_content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ebook_chapters_ebook_order
    ON public.ebook_chapters (ebook_id, chapter_order);

-- 4. Ebook purchases & admin license grants
CREATE TABLE IF NOT EXISTS public.ebook_purchases (
    id VARCHAR(100) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    user_id VARCHAR(100) NOT NULL,
    ebook_id VARCHAR(100) NOT NULL REFERENCES public.ebooks(id) ON DELETE CASCADE,
    amount NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (amount >= 0),
    reference VARCHAR(120) NOT NULL,
    purchased_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, ebook_id)
);

CREATE INDEX IF NOT EXISTS idx_ebook_purchases_user
    ON public.ebook_purchases (user_id);

-- 5. Registered hardware devices (enforces 2-device DRM limit across devices)
CREATE TABLE IF NOT EXISTS public.user_devices (
    id VARCHAR(180) PRIMARY KEY,
    device_id VARCHAR(120) NOT NULL,
    user_id VARCHAR(100) NOT NULL,
    device_name VARCHAR(255) NOT NULL,
    device_type VARCHAR(30) NOT NULL DEFAULT 'desktop',
    ip_address VARCHAR(100),
    registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, device_id)
);

CREATE INDEX IF NOT EXISTS idx_user_devices_user
    ON public.user_devices (user_id);

-- 6. Row Level Security & Policies
ALTER TABLE public.ebooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ebook_chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ebook_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_devices ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read ebooks" ON public.ebooks;
CREATE POLICY "Public read ebooks" ON public.ebooks FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow write ebooks" ON public.ebooks;
CREATE POLICY "Allow write ebooks" ON public.ebooks FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public read ebook_chapters" ON public.ebook_chapters;
CREATE POLICY "Public read ebook_chapters" ON public.ebook_chapters FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow write ebook_chapters" ON public.ebook_chapters;
CREATE POLICY "Allow write ebook_chapters" ON public.ebook_chapters FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public read ebook_purchases" ON public.ebook_purchases;
CREATE POLICY "Public read ebook_purchases" ON public.ebook_purchases FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow write ebook_purchases" ON public.ebook_purchases;
CREATE POLICY "Allow write ebook_purchases" ON public.ebook_purchases FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public read user_devices" ON public.user_devices;
CREATE POLICY "Public read user_devices" ON public.user_devices FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow write user_devices" ON public.user_devices;
CREATE POLICY "Allow write user_devices" ON public.user_devices FOR ALL USING (true) WITH CHECK (true);
