BEGIN;

-- =============================================
-- Table: users
-- =============================================

CREATE TABLE users (
    id SERIAL,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(254) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_users
        PRIMARY KEY (id),

    CONSTRAINT uq_users_email
        UNIQUE (email),

    CONSTRAINT chk_users_name
        CHECK (BTRIM(name) <> ''),

    CONSTRAINT chk_users_email_normalized
        CHECK (
            email = LOWER(BTRIM(email))
            AND email <> ''
        ),

    CONSTRAINT chk_users_password_hash
        CHECK (BTRIM(password_hash) <> '')
);

-- =============================================
-- Table: requests
-- =============================================

CREATE TABLE requests (
    id SERIAL,
    user_id INTEGER NOT NULL,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(254) NOT NULL,
    subject VARCHAR(200) NOT NULL,
    message VARCHAR(5000) NOT NULL,
    email_status VARCHAR(10) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_requests
        PRIMARY KEY (id),

    CONSTRAINT fk_requests_users
        FOREIGN KEY (user_id)
        REFERENCES users (id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_requests_name
        CHECK (BTRIM(name) <> ''),

    CONSTRAINT chk_requests_email_normalized
        CHECK (
            email = LOWER(BTRIM(email))
            AND email <> ''
        ),

    CONSTRAINT chk_requests_subject
        CHECK (BTRIM(subject) <> ''),

    CONSTRAINT chk_requests_message
        CHECK (BTRIM(message) <> ''),

    CONSTRAINT chk_requests_email_status
        CHECK (
            email_status IN (
                'PENDING',
                'SENT',
                'ERROR'
            )
        )
);

-- =============================================
-- Table: email_logs
-- =============================================

CREATE TABLE email_logs (
    id SERIAL,
    request_id INTEGER NOT NULL,
    api_response JSONB NOT NULL,
    http_status_code INTEGER,
    sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_email_logs
        PRIMARY KEY (id),

    CONSTRAINT fk_email_logs_requests
        FOREIGN KEY (request_id)
        REFERENCES requests (id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_email_logs_http_status_code
        CHECK (
            http_status_code IS NULL
            OR http_status_code BETWEEN 100 AND 599
        )
);

-- =============================================
-- Indexes
-- =============================================

-- Optimizes paginated request queries by user.
CREATE INDEX idx_requests_user_created_at
    ON requests (
        user_id,
        created_at DESC,
        id DESC
    );

-- Optimizes email history and retry count queries.
CREATE INDEX idx_email_logs_request_sent_at
    ON email_logs (
        request_id,
        sent_at DESC,
        id DESC
    );

COMMIT;