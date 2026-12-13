BEGIN;

-- ==========================================
-- 1. ACCOUNT
-- ==========================================

CREATE TABLE account (
    account_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(254),
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,

    account_status VARCHAR(20) NOT NULL DEFAULT 'pending',

    email_verified_at TIMESTAMPTZ,
    phone_verified_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_account_name
        CHECK (LENGTH(TRIM(full_name)) > 0),

    CONSTRAINT chk_account_contact
        CHECK (email IS NOT NULL OR phone IS NOT NULL),

    CONSTRAINT chk_account_status
        CHECK (
            account_status IN (
                'pending',
                'active',
                'suspended',
                'deactivated'
            )
        )
);

-- Email uniqueness is case-insensitive.
CREATE UNIQUE INDEX uq_account_email
ON account (LOWER(email))
WHERE email IS NOT NULL;

CREATE UNIQUE INDEX uq_account_phone
ON account (phone)
WHERE phone IS NOT NULL;


-- ==========================================
-- 2. DISTRICT
-- ==========================================

CREATE TABLE district (
    district_id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    district_name VARCHAR(100) NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uq_district_name UNIQUE (district_name),

    CONSTRAINT chk_district_name
        CHECK (LENGTH(TRIM(district_name)) > 0)
);

-- Seed the ten districts of Lesotho.
INSERT INTO district (district_name) VALUES
    ('Berea'),
    ('Butha-Buthe'),
    ('Leribe'),
    ('Mafeteng'),
    ('Maseru'),
    ('Mohale''s Hoek'),
    ('Mokhotlong'),
    ('Qacha''s Nek'),
    ('Quthing'),
    ('Thaba-Tseka');


-- ==========================================
-- 3. CATEGORY
-- ==========================================

CREATE TABLE category (
    category_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    parent_category_id BIGINT,

    category_name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    description TEXT,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_category_parent
        FOREIGN KEY (parent_category_id)
        REFERENCES category (category_id)
        ON DELETE RESTRICT,

    CONSTRAINT uq_category_slug UNIQUE (slug),

    CONSTRAINT chk_category_name
        CHECK (LENGTH(TRIM(category_name)) > 0),

    CONSTRAINT chk_category_slug
        CHECK (
            slug = LOWER(slug)
            AND slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
        ),

    CONSTRAINT chk_category_not_own_parent
        CHECK (parent_category_id IS DISTINCT FROM category_id)
);

CREATE INDEX idx_category_parent
ON category (parent_category_id);


-- ==========================================
-- 4. LISTING
-- ==========================================

CREATE TABLE listing (
    listing_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    account_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    district_id SMALLINT NOT NULL,

    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,

    price NUMERIC(12, 2) NOT NULL,
    currency_code CHAR(3) NOT NULL DEFAULT 'LSL',

    item_condition VARCHAR(20),

    listing_status VARCHAR(20) NOT NULL DEFAULT 'draft',

    location_description VARCHAR(255),

    published_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_listing_account
        FOREIGN KEY (account_id)
        REFERENCES account (account_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_listing_category
        FOREIGN KEY (category_id)
        REFERENCES category (category_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_listing_district
        FOREIGN KEY (district_id)
        REFERENCES district (district_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_listing_title
        CHECK (LENGTH(TRIM(title)) > 0),

    CONSTRAINT chk_listing_description
        CHECK (LENGTH(TRIM(description)) > 0),

    CONSTRAINT chk_listing_price
        CHECK (price >= 0),

    CONSTRAINT chk_listing_currency
        CHECK (currency_code ~ '^[A-Z]{3}$'),

    CONSTRAINT chk_listing_condition
        CHECK (
            item_condition IS NULL
            OR item_condition IN (
                'new',
                'like_new',
                'used',
                'refurbished'
            )
        ),

    CONSTRAINT chk_listing_status
        CHECK (
            listing_status IN (
                'draft',
                'active',
                'sold',
                'archived'
            )
        ),

    CONSTRAINT chk_listing_expiry
        CHECK (
            expires_at IS NULL
            OR published_at IS NULL
            OR expires_at > published_at
        ),

    CONSTRAINT chk_listing_published
        CHECK (
            listing_status <> 'active'
            OR published_at IS NOT NULL
        )
);

-- Index foreign keys and frequently filtered fields.
CREATE INDEX idx_listing_account
ON listing (account_id);

CREATE INDEX idx_listing_category
ON listing (category_id);

CREATE INDEX idx_listing_district
ON listing (district_id);

CREATE INDEX idx_listing_status
ON listing (listing_status);

CREATE INDEX idx_listing_created
ON listing (created_at DESC);

-- Useful for marketplace browsing.
CREATE INDEX idx_listing_browse
ON listing (district_id, category_id, created_at DESC)
WHERE listing_status = 'active';


-- ==========================================
-- 5. LISTING IMAGE
-- ==========================================

CREATE TABLE listing_image (
    image_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    listing_id BIGINT NOT NULL,

    image_url TEXT NOT NULL,
    alt_text VARCHAR(255),

    display_order SMALLINT NOT NULL DEFAULT 1,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_listing_image_listing
        FOREIGN KEY (listing_id)
        REFERENCES listing (listing_id)
        ON DELETE CASCADE,

    CONSTRAINT chk_listing_image_url
        CHECK (LENGTH(TRIM(image_url)) > 0),

    CONSTRAINT chk_listing_image_order
        CHECK (display_order > 0),

    CONSTRAINT uq_listing_image_order
        UNIQUE (listing_id, display_order)
);

-- A listing can have only one primary image.
CREATE UNIQUE INDEX uq_listing_primary_image
ON listing_image (listing_id)
WHERE is_primary = TRUE;

CREATE INDEX idx_listing_image_listing
ON listing_image (listing_id);


-- ==========================================
-- 6. LISTING FAVORITE
-- ==========================================

CREATE TABLE listing_favorite (
    account_id BIGINT NOT NULL,
    listing_id BIGINT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_listing_favorite
        PRIMARY KEY (account_id, listing_id),

    CONSTRAINT fk_listing_favorite_account
        FOREIGN KEY (account_id)
        REFERENCES account (account_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_listing_favorite_listing
        FOREIGN KEY (listing_id)
        REFERENCES listing (listing_id)
        ON DELETE CASCADE
);

CREATE INDEX idx_listing_favorite_listing
ON listing_favorite (listing_id);


-- ==========================================
-- 7. AUTOMATIC UPDATED_AT MANAGEMENT
-- ==========================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_account_updated_at
BEFORE UPDATE ON account
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_category_updated_at
BEFORE UPDATE ON category
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_listing_updated_at
BEFORE UPDATE ON listing
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

COMMIT;