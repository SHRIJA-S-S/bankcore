-- ============================================================================
-- BankCore Security Migration (V3)
-- Adds a per-user token version so issued JWTs can be revoked server-side.
--
-- Why: stateless JWTs remain valid until they expire. Bumping token_version
-- invalidates every token previously issued for that user. BankCore uses this
-- when a customer logs out of all devices or changes their password.
-- ============================================================================

ALTER TABLE users
    ADD COLUMN token_version BIGINT NOT NULL DEFAULT 0;
