-- Complete the owner-registration batch columns for older Neon schemas.
ALTER TABLE owner_registration_batches
    ADD COLUMN IF NOT EXISTS applicant_position VARCHAR(64) NULL,
    ADD COLUMN IF NOT EXISTS hoa_name VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS hoa_registration_status VARCHAR(32) NULL,
    ADD COLUMN IF NOT EXISTS hoa_established_date DATE NULL;
