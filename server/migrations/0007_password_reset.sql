-- "Forgot password": one code at a time per patient, sent by e-mail.
CREATE TABLE password_resets (
  user_id     uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  -- Keyed hash: the database alone is not enough to find the code.
  code_hash   text NOT NULL,
  attempts    integer NOT NULL DEFAULT 0,
  expires_at  timestamptz NOT NULL
);
