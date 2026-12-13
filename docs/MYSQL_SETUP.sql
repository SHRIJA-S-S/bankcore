-- ============================================================================
-- BankCore Local MySQL Bootstrap Script (Run once as MySQL root/admin)
-- Replace 'your_strong_local_password' before executing, and match it in .env
-- ============================================================================

CREATE DATABASE IF NOT EXISTS bankcore_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'bankcore_user'@'localhost'
  IDENTIFIED BY 'your_strong_local_password';

GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES
  ON bankcore_db.* TO 'bankcore_user'@'localhost';

FLUSH PRIVILEGES;
