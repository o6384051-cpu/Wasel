-- WASL initial directory schema. Apply once to the dedicated WASL database.
CREATE TABLE IF NOT EXISTS groups (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  description VARCHAR(300) NOT NULL,
  category VARCHAR(32) NOT NULL,
  country VARCHAR(80) NOT NULL,
  city VARCHAR(80),
  language VARCHAR(60) NOT NULL,
  rules VARCHAR(1200) NOT NULL DEFAULT '',
  invite_url TEXT NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','disabled')),
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS groups_public_listing_idx ON groups (status, featured DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS groups_geo_category_idx ON groups (country, city, category);
CREATE TABLE IF NOT EXISTS group_reports (
  id BIGSERIAL PRIMARY KEY,
  group_id BIGINT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  reason VARCHAR(40) NOT NULL,
  details VARCHAR(1000) NOT NULL DEFAULT '',
  status VARCHAR(16) NOT NULL DEFAULT 'open' CHECK (status IN ('open','reviewing','resolved','dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS group_reports_queue_idx ON group_reports (status, created_at DESC);
