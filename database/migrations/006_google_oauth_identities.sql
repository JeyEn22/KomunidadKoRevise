CREATE TABLE IF NOT EXISTS user_google_identities (
    user_id BIGINT NOT NULL,
    google_subject VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT user_google_identities_pkey PRIMARY KEY (user_id),
    CONSTRAINT user_google_identities_subject_key UNIQUE (google_subject),
    CONSTRAINT user_google_identities_subject_check
        CHECK (BTRIM(google_subject) <> ''),
    CONSTRAINT user_google_identities_user_fk
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);
