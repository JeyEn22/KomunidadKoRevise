CREATE TABLE ph_regions (
    code VARCHAR(9) NOT NULL,
    psgc10_code VARCHAR(10) NOT NULL,
    name VARCHAR(120) NOT NULL,
    region_name VARCHAR(120) NOT NULL,
    island_group_code VARCHAR(16) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ph_regions_pkey PRIMARY KEY (code),
    CONSTRAINT ph_regions_code_check CHECK (code ~ '^[0-9]{9}$'),
    CONSTRAINT ph_regions_psgc10_code_key UNIQUE (psgc10_code),
    CONSTRAINT ph_regions_psgc10_code_check CHECK (psgc10_code ~ '^[0-9]{10}$'),
    CONSTRAINT ph_regions_island_group_check CHECK (island_group_code IN ('luzon', 'visayas', 'mindanao'))
);

CREATE TABLE ph_provinces (
    code VARCHAR(9) NOT NULL,
    psgc10_code VARCHAR(10) NOT NULL,
    region_code VARCHAR(9) NOT NULL,
    name VARCHAR(120) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ph_provinces_pkey PRIMARY KEY (code),
    CONSTRAINT ph_provinces_code_check CHECK (code ~ '^[0-9]{9}$'),
    CONSTRAINT ph_provinces_psgc10_code_key UNIQUE (psgc10_code),
    CONSTRAINT ph_provinces_psgc10_code_check CHECK (psgc10_code ~ '^[0-9]{10}$'),
    CONSTRAINT ph_provinces_code_region_key UNIQUE (code, region_code),
    CONSTRAINT ph_provinces_region_fk FOREIGN KEY (region_code)
        REFERENCES ph_regions (code) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE ph_cities (
    code VARCHAR(9) NOT NULL,
    psgc10_code VARCHAR(10) NOT NULL,
    region_code VARCHAR(9) NOT NULL,
    province_code VARCHAR(9) NULL,
    name VARCHAR(150) NOT NULL,
    locality_type VARCHAR(16) NOT NULL,
    is_capital BOOLEAN NOT NULL DEFAULT FALSE,
    postal_code VARCHAR(4) NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ph_cities_pkey PRIMARY KEY (code),
    CONSTRAINT ph_cities_code_check CHECK (code ~ '^[0-9]{9}$'),
    CONSTRAINT ph_cities_psgc10_code_key UNIQUE (psgc10_code),
    CONSTRAINT ph_cities_psgc10_code_check CHECK (psgc10_code ~ '^[0-9]{10}$'),
    CONSTRAINT ph_cities_code_region_key UNIQUE (code, region_code),
    CONSTRAINT ph_cities_code_province_key UNIQUE (code, province_code),
    CONSTRAINT ph_cities_locality_type_check CHECK (locality_type IN ('city', 'municipality')),
    CONSTRAINT ph_cities_postal_code_check CHECK (postal_code IS NULL OR postal_code ~ '^[0-9]{4}$'),
    CONSTRAINT ph_cities_region_fk FOREIGN KEY (region_code)
        REFERENCES ph_regions (code) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT ph_cities_province_region_fk FOREIGN KEY (province_code, region_code)
        REFERENCES ph_provinces (code, region_code) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE ph_barangays (
    code VARCHAR(9) NOT NULL,
    psgc10_code VARCHAR(10) NOT NULL,
    city_code VARCHAR(9) NOT NULL,
    name VARCHAR(150) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ph_barangays_pkey PRIMARY KEY (code),
    CONSTRAINT ph_barangays_code_check CHECK (code ~ '^[0-9]{9}$'),
    CONSTRAINT ph_barangays_psgc10_code_key UNIQUE (psgc10_code),
    CONSTRAINT ph_barangays_psgc10_code_check CHECK (psgc10_code ~ '^[0-9]{10}$'),
    CONSTRAINT ph_barangays_code_city_key UNIQUE (code, city_code),
    CONSTRAINT ph_barangays_city_fk FOREIGN KEY (city_code)
        REFERENCES ph_cities (code) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE INDEX ph_provinces_region_index ON ph_provinces (region_code, name);
CREATE INDEX ph_cities_region_index ON ph_cities (region_code, name);
CREATE INDEX ph_cities_province_index ON ph_cities (province_code, name);
CREATE INDEX ph_barangays_city_index ON ph_barangays (city_code, name);

CREATE OR REPLACE FUNCTION komunidadko_ph_location_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at := CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

CREATE TRIGGER ph_regions_set_updated_at
    BEFORE UPDATE ON ph_regions
    FOR EACH ROW EXECUTE FUNCTION komunidadko_ph_location_set_updated_at();

CREATE TRIGGER ph_provinces_set_updated_at
    BEFORE UPDATE ON ph_provinces
    FOR EACH ROW EXECUTE FUNCTION komunidadko_ph_location_set_updated_at();

CREATE TRIGGER ph_cities_set_updated_at
    BEFORE UPDATE ON ph_cities
    FOR EACH ROW EXECUTE FUNCTION komunidadko_ph_location_set_updated_at();

CREATE TRIGGER ph_barangays_set_updated_at
    BEFORE UPDATE ON ph_barangays
    FOR EACH ROW EXECUTE FUNCTION komunidadko_ph_location_set_updated_at();

ALTER TABLE account_registration_requests
    ALTER COLUMN password_hash DROP NOT NULL,
    ADD COLUMN application_payload JSONB NULL,
    ADD COLUMN draft_token_hash CHAR(64) NULL,
    ADD COLUMN draft_expires_at TIMESTAMPTZ NULL,
    ADD COLUMN retention_expires_at TIMESTAMPTZ NULL,
    ADD COLUMN consent_accuracy_at TIMESTAMPTZ NULL,
    ADD COLUMN consent_terms_at TIMESTAMPTZ NULL,
    ADD COLUMN consent_privacy_at TIMESTAMPTZ NULL,
    ADD COLUMN consent_ip INET NULL,
    DROP CONSTRAINT account_registration_requests_status_check,
    ADD CONSTRAINT account_registration_requests_status_check
        CHECK (status IN ('draft', 'email_pending', 'pending_review', 'approved', 'rejected', 'withdrawn', 'expired')),
    DROP CONSTRAINT account_registration_requests_requested_role_check,
    ADD CONSTRAINT account_registration_requests_requested_role_check
        CHECK (requested_role IS NULL OR requested_role IN ('bod', 'guard', 'homeowner', 'tenant', 'hoa_admin')),
    DROP CONSTRAINT account_registration_requests_assigned_role_check,
    ADD CONSTRAINT account_registration_requests_assigned_role_check
        CHECK (assigned_role IS NULL OR assigned_role IN ('bod', 'guard', 'homeowner', 'tenant', 'hoa_admin')),
    ADD CONSTRAINT account_registration_requests_draft_token_hash_check
        CHECK (draft_token_hash IS NULL OR draft_token_hash ~ '^[0-9a-f]{64}$');

DROP INDEX account_registration_requests_active_email_unique;
CREATE UNIQUE INDEX account_registration_requests_active_email_unique
    ON account_registration_requests (lower(email))
    WHERE status IN ('draft', 'email_pending', 'pending_review');

CREATE UNIQUE INDEX account_registration_requests_draft_token_hash_key
    ON account_registration_requests (draft_token_hash)
    WHERE draft_token_hash IS NOT NULL;

CREATE INDEX account_registration_requests_draft_expiry_index
    ON account_registration_requests (draft_expires_at)
    WHERE status = 'draft';

CREATE INDEX account_registration_requests_retention_index
    ON account_registration_requests (retention_expires_at)
    WHERE retention_expires_at IS NOT NULL;

ALTER TABLE owner_registration_batches
    ALTER COLUMN owner_user_id DROP NOT NULL,
    ADD COLUMN registration_request_id BIGINT NULL,
    DROP CONSTRAINT owner_registration_batches_status_check,
    ADD CONSTRAINT owner_registration_batches_status_check
        CHECK (status IN ('email_unverified', 'pending', 'under_review', 'needs_info', 'approved', 'partially_approved', 'invited', 'active', 'rejected', 'withdrawn', 'expired')),
    DROP CONSTRAINT owner_registration_batches_applicant_position_check,
    ADD CONSTRAINT owner_registration_batches_applicant_position_check
        CHECK (
            applicant_position IS NULL
            OR applicant_position IN (
                'owner',
                'authorized_representative',
                'president',
                'vice_president',
                'secretary',
                'treasurer',
                'board_member',
                'property_manager',
                'other_officer',
                'other'
            )
        ),
    DROP CONSTRAINT owner_registration_batches_hoa_registration_status_check,
    ADD CONSTRAINT owner_registration_batches_hoa_registration_status_check
        CHECK (
            hoa_registration_status IS NULL
            OR hoa_registration_status IN (
                'dhsud_registered',
                'registration_in_progress',
                'not_registered',
                'not_yet_registered'
            )
        ),
    ADD CONSTRAINT owner_registration_batches_registration_request_fk
        FOREIGN KEY (registration_request_id)
        REFERENCES account_registration_requests (id) ON DELETE RESTRICT,
    ADD CONSTRAINT owner_registration_batches_registration_request_key
        UNIQUE (registration_request_id);

CREATE INDEX owner_registration_batches_queue_index
    ON owner_registration_batches (status, submitted_at DESC);

ALTER TABLE subdivision_application_details
    ADD COLUMN hoa_name VARCHAR(255) NULL,
    ADD COLUMN dhsud_registration_status VARCHAR(32) NULL,
    ADD COLUMN dhsud_registration_number VARCHAR(100) NULL,
    ADD COLUMN established_date DATE NULL,
    ADD COLUMN approximate_households INTEGER NULL,
    ADD COLUMN updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ADD CONSTRAINT subdivision_application_details_dhsud_status_check
        CHECK (
            dhsud_registration_status IS NULL
            OR dhsud_registration_status IN ('dhsud_registered', 'registration_in_progress', 'not_registered')
        ),
    ADD CONSTRAINT subdivision_application_details_dhsud_number_check
        CHECK (
            dhsud_registration_status IS DISTINCT FROM 'dhsud_registered'
            OR NULLIF(BTRIM(dhsud_registration_number), '') IS NOT NULL
        ),
    ADD CONSTRAINT subdivision_application_details_households_check
        CHECK (approximate_households IS NULL OR approximate_households > 0),
    ADD CONSTRAINT subdivision_application_details_postal_code_check
        CHECK (postal_code IS NULL OR postal_code ~ '^[0-9]{4}$');

ALTER TABLE subdivision_application_details
    ADD CONSTRAINT subdivision_application_details_region_fk
        FOREIGN KEY (region_code) REFERENCES ph_regions (code) NOT VALID,
    ADD CONSTRAINT subdivision_application_details_province_region_fk
        FOREIGN KEY (province_code, region_code)
        REFERENCES ph_provinces (code, region_code) NOT VALID,
    ADD CONSTRAINT subdivision_application_details_city_region_fk
        FOREIGN KEY (city_code, region_code)
        REFERENCES ph_cities (code, region_code) NOT VALID,
    ADD CONSTRAINT subdivision_application_details_city_province_fk
        FOREIGN KEY (city_code, province_code)
        REFERENCES ph_cities (code, province_code) NOT VALID,
    ADD CONSTRAINT subdivision_application_details_barangay_city_fk
        FOREIGN KEY (barangay_code, city_code)
        REFERENCES ph_barangays (code, city_code) NOT VALID;

CREATE TRIGGER subdivision_application_details_set_updated_at
    BEFORE UPDATE ON subdivision_application_details
    FOR EACH ROW EXECUTE FUNCTION komunidadko_ph_location_set_updated_at();

CREATE INDEX subdivision_application_details_location_index
    ON subdivision_application_details (region_code, province_code, city_code, barangay_code);

ALTER TABLE subdivision_applications
    ADD COLUMN duplicate_conflict BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN public_admin_message TEXT NULL,
    ADD COLUMN rejection_reason VARCHAR(100) NULL,
    DROP CONSTRAINT subdivision_applications_status_check,
    ADD CONSTRAINT subdivision_applications_status_check
        CHECK (status IN ('pending', 'under_review', 'needs_info', 'approved', 'rejected', 'withdrawn', 'expired'));

ALTER TABLE subdivision_application_documents
    DROP CONSTRAINT subdivision_application_documents_document_type_check,
    ADD CONSTRAINT subdivision_application_documents_document_type_check
        CHECK (document_type IN ('government_id', 'ownership_proof', 'authorization', 'owner_id', 'subdivision_proof', 'dhsud_certificate', 'latest_gis', 'board_resolution', 'other')),
    DROP CONSTRAINT subdivision_application_documents_scope_check,
    ADD CONSTRAINT subdivision_application_documents_scope_check
        CHECK (
            (
                document_type IN ('government_id', 'owner_id', 'dhsud_certificate', 'latest_gis', 'board_resolution', 'other')
                AND application_id IS NULL
            )
            OR (document_type = 'subdivision_proof' AND application_id IS NOT NULL)
            OR document_type IN ('ownership_proof', 'authorization')
        );

ALTER TABLE subdivision_application_events
    ALTER COLUMN actor_user_id DROP NOT NULL,
    ADD COLUMN actor_type VARCHAR(16) NOT NULL DEFAULT 'legacy',
    ADD COLUMN actor_email VARCHAR(255) NULL,
    ADD COLUMN actor_ip INET NULL,
    ADD COLUMN user_agent TEXT NULL,
    ADD COLUMN reason TEXT NULL,
    ADD CONSTRAINT subdivision_application_events_actor_type_check
        CHECK (actor_type IN ('applicant', 'admin', 'system', 'legacy')),
    DROP CONSTRAINT subdivision_application_events_event_type_check,
    ADD CONSTRAINT subdivision_application_events_event_type_check
        CHECK (event_type IN ('created', 'email_verified', 'review_started', 'approved', 'needs_info', 'rejected', 'resubmitted', 'withdrawn', 'invited', 'activated', 'expired', 'updated'));

ALTER TABLE audit_logs
    ALTER COLUMN tenant_id DROP NOT NULL,
    ADD COLUMN user_agent TEXT NULL;
