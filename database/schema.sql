-- ============================================================================
-- Lenny's Product Taste Community - Database Schema
-- PostgreSQL/Supabase Production Schema
-- ============================================================================

-- Enable UUID extension (Supabase uses UUID by default)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- CORE TABLES
-- ============================================================================

-- 1. Guests Table
-- Stores information about podcast guests
CREATE TABLE guests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    bio TEXT,
    avatar_url TEXT,
    website_url TEXT,
    twitter_handle VARCHAR(100),
    linkedin_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Episodes Table
-- Stores podcast episode information
CREATE TABLE episodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    episode_number INTEGER UNIQUE,
    title VARCHAR(500) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    guest_id UUID REFERENCES guests(id) ON DELETE SET NULL,
    published_at DATE,
    description TEXT,
    audio_url TEXT,
    video_url TEXT,
    transcript_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Products Table
-- Stores product information
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    website_url TEXT NOT NULL,
    logo_url TEXT,
    category VARCHAR(100),
    tagline VARCHAR(500),
    -- Metadata
    first_mentioned_at TIMESTAMPTZ,
    total_reviews_count INTEGER DEFAULT 0,
    total_guests_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. ProductReviews Table
-- Links products to guests with review content (one product can have many reviews)
CREATE TABLE product_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    guest_id UUID NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
    episode_id UUID REFERENCES episodes(id) ON DELETE SET NULL,
    -- Review content
    review_text TEXT NOT NULL,
    why_loved_it TEXT NOT NULL,
    -- Context
    timestamp_in_episode INTEGER, -- seconds into episode
    quote_excerpt TEXT,
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    -- Ensure one guest can only review a product once per episode
    UNIQUE(product_id, guest_id, episode_id)
);

-- ============================================================================
-- TASTE SIGNALS SYSTEM
-- ============================================================================

-- 5. TasteSignals Lookup Table
-- All possible taste signals (design philosophy, values, use case, positioning)
CREATE TABLE taste_signals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'design_philosophy', 'values', 'use_case', 'positioning'
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. ProductTasteSignals Junction Table
-- Which taste signals apply to which products
CREATE TABLE product_taste_signals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    taste_signal_id UUID NOT NULL REFERENCES taste_signals(id) ON DELETE CASCADE,
    -- Confidence/strength of the signal (0.0 to 1.0)
    confidence_score DECIMAL(3,2) DEFAULT 0.5 CHECK (confidence_score >= 0 AND confidence_score <= 1),
    -- Source of the signal (which review(s) contributed)
    source_review_ids UUID[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    -- Prevent duplicate signals per product
    UNIQUE(product_id, taste_signal_id)
);

-- 7. GuestTasteProfile Table
-- Aggregated taste profile for each guest
CREATE TABLE guest_taste_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    guest_id UUID NOT NULL UNIQUE REFERENCES guests(id) ON DELETE CASCADE,
    -- Aggregated taste signals with weights
    -- Stored as JSONB for flexibility: {"signal_id": "weight", ...}
    taste_signal_weights JSONB DEFAULT '{}'::jsonb,
    -- Top categories they recommend
    top_categories VARCHAR(100)[],
    -- Total products reviewed
    total_products_reviewed INTEGER DEFAULT 0,
    -- Last updated timestamp
    last_calculated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- GIFT GUIDES SYSTEM
-- ============================================================================

-- 8. GiftGuides Table
-- Gift guides created by guests
CREATE TABLE gift_guides (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    guest_id UUID NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
    episode_id UUID REFERENCES episodes(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    occasion VARCHAR(100), -- 'holiday', 'birthday', 'anniversary', etc.
    year INTEGER,
    published_at DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. ProductGiftGuideLink Table
-- Links products to gift guides
CREATE TABLE product_gift_guide_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    gift_guide_id UUID NOT NULL REFERENCES gift_guides(id) ON DELETE CASCADE,
    -- Optional: guest's note about why this product fits the guide
    guest_note TEXT,
    -- Optional: ranking/order in the guide
    display_order INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    -- Prevent duplicate links
    UNIQUE(product_id, gift_guide_id)
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Guests indexes
CREATE INDEX idx_guests_slug ON guests(slug);
CREATE INDEX idx_guests_name ON guests(name);

-- Episodes indexes
CREATE INDEX idx_episodes_guest_id ON episodes(guest_id);
CREATE INDEX idx_episodes_slug ON episodes(slug);
CREATE INDEX idx_episodes_published_at ON episodes(published_at DESC);
CREATE INDEX idx_episodes_episode_number ON episodes(episode_number);

-- Products indexes
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_total_reviews_count ON products(total_reviews_count DESC);
CREATE INDEX idx_products_first_mentioned_at ON products(first_mentioned_at DESC);

-- ProductReviews indexes
CREATE INDEX idx_product_reviews_product_id ON product_reviews(product_id);
CREATE INDEX idx_product_reviews_guest_id ON product_reviews(guest_id);
CREATE INDEX idx_product_reviews_episode_id ON product_reviews(episode_id);
CREATE INDEX idx_product_reviews_product_guest ON product_reviews(product_id, guest_id);
-- Full-text search on review content
CREATE INDEX idx_product_reviews_review_text_gin ON product_reviews USING gin(to_tsvector('english', review_text));
CREATE INDEX idx_product_reviews_why_loved_it_gin ON product_reviews USING gin(to_tsvector('english', why_loved_it));

-- TasteSignals indexes
CREATE INDEX idx_taste_signals_category ON taste_signals(category);
CREATE INDEX idx_taste_signals_slug ON taste_signals(slug);

-- ProductTasteSignals indexes
CREATE INDEX idx_product_taste_signals_product_id ON product_taste_signals(product_id);
CREATE INDEX idx_product_taste_signals_taste_signal_id ON product_taste_signals(taste_signal_id);
CREATE INDEX idx_product_taste_signals_confidence ON product_taste_signals(confidence_score DESC);
CREATE INDEX idx_product_taste_signals_product_signal ON product_taste_signals(product_id, taste_signal_id);

-- GuestTasteProfile indexes
CREATE INDEX idx_guest_taste_profiles_guest_id ON guest_taste_profiles(guest_id);
-- GIN index for JSONB queries
CREATE INDEX idx_guest_taste_profiles_weights_gin ON guest_taste_profiles USING gin(taste_signal_weights);

-- GiftGuides indexes
CREATE INDEX idx_gift_guides_guest_id ON gift_guides(guest_id);
CREATE INDEX idx_gift_guides_episode_id ON gift_guides(episode_id);
CREATE INDEX idx_gift_guides_slug ON gift_guides(slug);
CREATE INDEX idx_gift_guides_published_at ON gift_guides(published_at DESC);
CREATE INDEX idx_gift_guides_occasion ON gift_guides(occasion);

-- ProductGiftGuideLink indexes
CREATE INDEX idx_product_gift_guide_links_product_id ON product_gift_guide_links(product_id);
CREATE INDEX idx_product_gift_guide_links_gift_guide_id ON product_gift_guide_links(gift_guide_id);
CREATE INDEX idx_product_gift_guide_links_display_order ON product_gift_guide_links(gift_guide_id, display_order);

-- ============================================================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to tables with updated_at
CREATE TRIGGER update_guests_updated_at BEFORE UPDATE ON guests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_episodes_updated_at BEFORE UPDATE ON episodes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_product_reviews_updated_at BEFORE UPDATE ON product_reviews
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_guest_taste_profiles_updated_at BEFORE UPDATE ON guest_taste_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_gift_guides_updated_at BEFORE UPDATE ON gift_guides
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- FUNCTIONS FOR AGGREGATED COUNTS
-- ============================================================================

-- Function to update product review counts
CREATE OR REPLACE FUNCTION update_product_review_counts()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE products
    SET 
        total_reviews_count = (
            SELECT COUNT(*) 
            FROM product_reviews 
            WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)
        ),
        total_guests_count = (
            SELECT COUNT(DISTINCT guest_id)
            FROM product_reviews
            WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)
        )
    WHERE id = COALESCE(NEW.product_id, OLD.product_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

-- Trigger to update counts when reviews are added/updated/deleted
CREATE TRIGGER update_product_counts_on_review
    AFTER INSERT OR UPDATE OR DELETE ON product_reviews
    FOR EACH ROW EXECUTE FUNCTION update_product_review_counts();

-- ============================================================================
-- EXAMPLE QUERIES
-- ============================================================================

-- Query 1: Get all products with taste signal X
-- Example: Get all products with "minimalist_design" taste signal
/*
SELECT 
    p.id,
    p.name,
    p.slug,
    p.description,
    p.website_url,
    pts.confidence_score,
    ts.name as taste_signal_name,
    ts.category as taste_signal_category
FROM products p
INNER JOIN product_taste_signals pts ON p.id = pts.product_id
INNER JOIN taste_signals ts ON pts.taste_signal_id = ts.id
WHERE ts.slug = 'minimalist_design'
ORDER BY pts.confidence_score DESC, p.name;
*/

-- Query 2: Get guest's complete taste profile
-- Example: Get full taste profile for a specific guest
/*
SELECT 
    g.id as guest_id,
    g.name as guest_name,
    gtp.taste_signal_weights,
    gtp.top_categories,
    gtp.total_products_reviewed,
    -- Expand taste signals with names
    jsonb_object_agg(ts.name, gtp.taste_signal_weights->>ts.id::text) as signal_weights_with_names
FROM guests g
LEFT JOIN guest_taste_profiles gtp ON g.id = gtp.guest_id
LEFT JOIN taste_signals ts ON gtp.taste_signal_weights ? ts.id::text
WHERE g.slug = 'guest-slug'
GROUP BY g.id, g.name, gtp.taste_signal_weights, gtp.top_categories, gtp.total_products_reviewed;
*/

-- Query 3: Get products similar by taste to product Y
-- Example: Find products with similar taste signals (cosine similarity approach)
/*
WITH target_product_signals AS (
    SELECT taste_signal_id, confidence_score
    FROM product_taste_signals
    WHERE product_id = 'target-product-uuid'
),
product_similarity AS (
    SELECT 
        pts.product_id,
        p.name,
        p.slug,
        -- Calculate similarity score (dot product of signal vectors)
        SUM(pts.confidence_score * tps.confidence_score) as similarity_score,
        COUNT(*) as shared_signals_count
    FROM product_taste_signals pts
    INNER JOIN target_product_signals tps ON pts.taste_signal_id = tps.taste_signal_id
    INNER JOIN products p ON pts.product_id = p.id
    WHERE pts.product_id != 'target-product-uuid'
    GROUP BY pts.product_id, p.name, p.slug
    HAVING COUNT(*) >= 2  -- At least 2 shared signals
)
SELECT 
    ps.product_id,
    ps.name,
    ps.slug,
    ps.similarity_score,
    ps.shared_signals_count,
    p.description,
    p.website_url
FROM product_similarity ps
INNER JOIN products p ON ps.product_id = p.id
ORDER BY ps.similarity_score DESC, ps.shared_signals_count DESC
LIMIT 20;
*/

-- Query 4: Get all products recommended by guest X
-- Example: Get all products with reviews from a specific guest
/*
SELECT 
    p.id,
    p.name,
    p.slug,
    p.description,
    p.website_url,
    p.logo_url,
    pr.review_text,
    pr.why_loved_it,
    pr.quote_excerpt,
    e.title as episode_title,
    e.episode_number,
    pr.created_at as reviewed_at
FROM products p
INNER JOIN product_reviews pr ON p.id = pr.product_id
INNER JOIN guests g ON pr.guest_id = g.id
LEFT JOIN episodes e ON pr.episode_id = e.id
WHERE g.slug = 'guest-slug'
ORDER BY pr.created_at DESC;
*/

-- ============================================================================
-- ADDITIONAL USEFUL QUERIES
-- ============================================================================

-- Get products with multiple taste signals (filtering)
/*
SELECT 
    p.id,
    p.name,
    p.slug,
    array_agg(ts.name ORDER BY ts.name) as taste_signals,
    COUNT(*) as signal_count
FROM products p
INNER JOIN product_taste_signals pts ON p.id = pts.product_id
INNER JOIN taste_signals ts ON pts.taste_signal_id = ts.id
WHERE ts.slug IN ('minimalist_design', 'user_centric', 'performance_focused')
GROUP BY p.id, p.name, p.slug
HAVING COUNT(*) >= 2  -- Products with at least 2 of the specified signals
ORDER BY signal_count DESC, p.name;
*/

-- Get guest's most common taste signals across their reviews
/*
SELECT 
    g.name as guest_name,
    ts.name as taste_signal,
    ts.category,
    COUNT(DISTINCT pts.product_id) as product_count,
    AVG(pts.confidence_score) as avg_confidence
FROM guests g
INNER JOIN product_reviews pr ON g.id = pr.guest_id
INNER JOIN product_taste_signals pts ON pr.product_id = pts.product_id
INNER JOIN taste_signals ts ON pts.taste_signal_id = ts.id
WHERE g.slug = 'guest-slug'
GROUP BY g.name, ts.name, ts.category
ORDER BY product_count DESC, avg_confidence DESC
LIMIT 10;
*/

-- Get products in a gift guide with guest notes
/*
SELECT 
    p.id,
    p.name,
    p.slug,
    p.description,
    p.website_url,
    pgl.guest_note,
    pgl.display_order,
    gg.title as gift_guide_title,
    g.name as guest_name
FROM products p
INNER JOIN product_gift_guide_links pgl ON p.id = pgl.product_id
INNER JOIN gift_guides gg ON pgl.gift_guide_id = gg.id
INNER JOIN guests g ON gg.guest_id = g.id
WHERE gg.slug = 'gift-guide-slug'
ORDER BY pgl.display_order NULLS LAST, p.name;
*/

-- Search products by review content (full-text search)
/*
SELECT 
    p.id,
    p.name,
    p.slug,
    pr.review_text,
    pr.why_loved_it,
    g.name as guest_name,
    ts_rank(to_tsvector('english', pr.review_text || ' ' || pr.why_loved_it), 
            plainto_tsquery('english', 'search term')) as rank
FROM products p
INNER JOIN product_reviews pr ON p.id = pr.product_id
INNER JOIN guests g ON pr.guest_id = g.id
WHERE to_tsvector('english', pr.review_text || ' ' || pr.why_loved_it) 
      @@ plainto_tsquery('english', 'search term')
ORDER BY rank DESC, pr.created_at DESC
LIMIT 20;
*/



