-- 1. Enable PostGIS Extension (requires superuser privileges in PostgreSQL)
CREATE EXTENSION IF NOT EXISTS postgis;

-- 2. Define Enum for Address Type
-- Alternatively, use a VARCHAR check constraint if PostgreSQL enums are not pre-configured
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'address_type') THEN
        CREATE TYPE address_type AS ENUM ('Home', 'Work', 'Other');
    END IF;
END$$;

-- 3. User Addresses Table with Geospatial Geography Types
CREATE TABLE IF NOT EXISTS user_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(50) NOT NULL,
    address_type address_type NOT NULL DEFAULT 'Home',
    
    -- PostGIS geospatial column storing WGS84 coordinates (longitude, latitude)
    -- Geography type uses meters as units and supports accurate distance searches
    coordinates GEOGRAPHY(Point, 4326) NOT NULL,
    
    -- Backup numeric columns for standard coordinate rendering
    latitude NUMERIC(10, 8) NOT NULL,
    longitude NUMERIC(11, 8) NOT NULL,
    
    -- Structured Address Fields
    raw_address_text TEXT NOT NULL,
    landmark VARCHAR(150),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Geospatial Spatial Indexing
-- GIST index speeds up coordinate-first radial proximity lookups and bounding box calculations
CREATE INDEX IF NOT EXISTS idx_user_addresses_coords ON user_addresses USING GIST(coordinates);

-- 5. Standard Indexing on User Foreign Keys
CREATE INDEX IF NOT EXISTS idx_user_addresses_user ON user_addresses(user_id);
