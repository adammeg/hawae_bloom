-- Two-factor sign-in for the team (time-based codes, RFC 6238).
CREATE TABLE two_factor (
  user_id          uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  -- Encrypted (AES-256-GCM): the database alone is not enough to produce codes.
  secret           text NOT NULL,
  -- NULL until a first code proves that the phone is set up.
  enabled_at       timestamptz,
  -- A code is accepted once: later codes only.
  last_step        bigint NOT NULL DEFAULT 0,
  recovery_hashes  text[] NOT NULL DEFAULT '{}'
);

-- Sessions opened with the second factor; the dashboard accepts no other.
ALTER TABLE refresh_tokens ADD COLUMN two_factor boolean NOT NULL DEFAULT false;
