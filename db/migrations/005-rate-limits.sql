-- Run once on the existing database (Cloudflare D1 Console), one statement at a time.
-- Until this is run the site still rate-limits, using a weaker per-instance counter.
CREATE TABLE IF NOT EXISTS rate_limits (
  key      TEXT PRIMARY KEY,
  count    INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_rate_limits_reset ON rate_limits (reset_at);
-- Optional housekeeping, run now and then: DELETE FROM rate_limits WHERE reset_at < (strftime('%s','now') * 1000);
