-- Migration: Add Google OAuth support to users table
-- Run this against your PostgreSQL database, or delete the SQLite db to recreate.

-- SQLite-compatible migration (run in Python or sqlite3 CLI):
--   ALTER TABLE users ADD COLUMN google_id VARCHAR(255) UNIQUE;

-- PostgreSQL migration:
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS google_id VARCHAR(255) UNIQUE;

ALTER TABLE users
  ALTER COLUMN phone DROP NOT NULL;

ALTER TABLE users
  ALTER COLUMN password_hash DROP NOT NULL;
