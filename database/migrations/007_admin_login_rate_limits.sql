CREATE TABLE IF NOT EXISTS admin_login_rate_limits (
    identifier_type VARCHAR(8) NOT NULL,
    identifier_hash CHAR(64) NOT NULL,
    attempts INTEGER NOT NULL,
    window_started_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT admin_login_rate_limits_pkey
        PRIMARY KEY (identifier_type, identifier_hash),
    CONSTRAINT admin_login_rate_limits_type_check
        CHECK (identifier_type IN ('ip', 'email')),
    CONSTRAINT admin_login_rate_limits_hash_check
        CHECK (identifier_hash ~ '^[0-9a-f]{64}$'),
    CONSTRAINT admin_login_rate_limits_attempts_check
        CHECK (attempts > 0)
);

CREATE INDEX IF NOT EXISTS admin_login_rate_limits_updated_index
    ON admin_login_rate_limits (updated_at);
