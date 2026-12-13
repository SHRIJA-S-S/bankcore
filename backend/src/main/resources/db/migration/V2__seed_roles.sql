-- ============================================================================
-- BankCore Seed Data (Migration V2)
-- Inserts default authorization roles cleanly on first database setup.
-- ============================================================================

INSERT INTO roles (name) VALUES ('ROLE_CUSTOMER');
INSERT INTO roles (name) VALUES ('ROLE_ADMIN');
