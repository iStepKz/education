-- Auth additions for an existing foundation schema. Safe to apply once.
BEGIN;

ALTER TABLE users
  ADD COLUMN totp_secret text,
  ADD COLUMN totp_confirmed_at timestamptz,
  ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE sessions
  ADD COLUMN user_agent text,
  ADD COLUMN ip_hash text,
  ADD COLUMN last_seen_at timestamptz NOT NULL DEFAULT now();

CREATE TABLE auth_tokens (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id),
    purpose text NOT NULL CHECK (purpose IN ('verify_email', 'reset_password')),
    token_hash text NOT NULL UNIQUE CHECK (btrim(token_hash) <> ''),
    expires_at timestamptz NOT NULL,
    used_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (expires_at > created_at),
    CHECK (used_at IS NULL OR used_at >= created_at)
);
CREATE INDEX auth_tokens_user ON auth_tokens (user_id, purpose, created_at DESC);

CREATE TABLE login_guards (
    guard_key text PRIMARY KEY CHECK (btrim(guard_key) <> ''),
    failures integer NOT NULL DEFAULT 0 CHECK (failures >= 0),
    locked_until timestamptz,
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE recovery_codes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id),
    code_hash text NOT NULL CHECK (btrim(code_hash) <> ''),
    used_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX recovery_codes_user ON recovery_codes (user_id) WHERE used_at IS NULL;

CREATE TABLE user_avatars (
    user_id uuid PRIMARY KEY REFERENCES users(id),
    mime text NOT NULL CHECK (mime IN ('image/jpeg', 'image/png', 'image/webp')),
    bytes bytea NOT NULL CHECK (octet_length(bytes) BETWEEN 1 AND 524288),
    updated_at timestamptz NOT NULL DEFAULT now()
);

COMMIT;
