-- Compatibility repair for Neon databases where migration 005 was recorded
-- after its location tables were created, but before its ALTER TABLE changes.

ALTER TABLE account_registration_requests
    ALTER COLUMN password_hash DROP NOT NULL,
    ADD COLUMN IF NOT EXISTS application_payload JSONB NULL,
    ADD COLUMN IF NOT EXISTS draft_token_hash CHAR(64) NULL,
    ADD COLUMN IF NOT EXISTS draft_expires_at TIMESTAMPTZ NULL,
    ADD COLUMN IF NOT EXISTS retention_expires_at TIMESTAMPTZ NULL,
    ADD COLUMN IF NOT EXISTS consent_accuracy_at TIMESTAMPTZ NULL,
    ADD COLUMN IF NOT EXISTS consent_terms_at TIMESTAMPTZ NULL,
    ADD COLUMN IF NOT EXISTS consent_privacy_at TIMESTAMPTZ NULL,
    ADD COLUMN IF NOT EXISTS consent_ip INET NULL;

ALTER TABLE owner_registration_batches
    ALTER COLUMN owner_user_id DROP NOT NULL,
    ADD COLUMN IF NOT EXISTS registration_request_id BIGINT NULL;

ALTER TABLE subdivision_application_details
    ADD COLUMN IF NOT EXISTS hoa_name VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS dhsud_registration_status VARCHAR(32) NULL,
    ADD COLUMN IF NOT EXISTS dhsud_registration_number VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS established_date DATE NULL,
    ADD COLUMN IF NOT EXISTS approximate_households INTEGER NULL,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE subdivision_applications
    ADD COLUMN IF NOT EXISTS duplicate_conflict BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS public_admin_message TEXT NULL,
    ADD COLUMN IF NOT EXISTS rejection_reason VARCHAR(100) NULL;

ALTER TABLE subdivision_application_events
    ALTER COLUMN actor_user_id DROP NOT NULL,
    ADD COLUMN IF NOT EXISTS actor_type VARCHAR(16) NOT NULL DEFAULT 'legacy',
    ADD COLUMN IF NOT EXISTS actor_email VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS actor_ip INET NULL,
    ADD COLUMN IF NOT EXISTS user_agent TEXT NULL,
    ADD COLUMN IF NOT EXISTS reason TEXT NULL;

ALTER TABLE audit_logs
    ALTER COLUMN tenant_id DROP NOT NULL,
    ADD COLUMN IF NOT EXISTS user_agent TEXT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'owner_registration_batches'::regclass
          AND conname = 'owner_registration_batches_registration_request_fk'
    ) THEN
        ALTER TABLE owner_registration_batches
            ADD CONSTRAINT owner_registration_batches_registration_request_fk
            FOREIGN KEY (registration_request_id)
            REFERENCES account_registration_requests (id) ON DELETE RESTRICT;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'owner_registration_batches'::regclass
          AND conname = 'owner_registration_batches_registration_request_key'
    ) THEN
        ALTER TABLE owner_registration_batches
            ADD CONSTRAINT owner_registration_batches_registration_request_key
            UNIQUE (registration_request_id);
    END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS account_registration_requests_draft_token_hash_key
    ON account_registration_requests (draft_token_hash)
    WHERE draft_token_hash IS NOT NULL;

CREATE INDEX IF NOT EXISTS account_registration_requests_draft_expiry_index
    ON account_registration_requests (draft_expires_at)
    WHERE status = 'draft';

CREATE INDEX IF NOT EXISTS account_registration_requests_retention_index
    ON account_registration_requests (retention_expires_at)
    WHERE retention_expires_at IS NOT NULL;
