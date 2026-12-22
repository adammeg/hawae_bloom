-- Administrator dashboard: full-access role, information shown in the app,
-- newsletter (explicit opt-in) and the contact details of the practice.

ALTER TABLE users DROP CONSTRAINT users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check
  CHECK (role IN ('patient', 'game_admin', 'medical_reviewer', 'analyst', 'admin'));

ALTER TABLE consents DROP CONSTRAINT consents_kind_check;
ALTER TABLE consents ADD CONSTRAINT consents_kind_check
  CHECK (kind IN ('privacy', 'personalisation', 'newsletter'));

-- Texts per language: {"fr": {"title": "...", "body": "..."}, "ar": ...}. French is required.
CREATE TABLE announcements (
  id            uuid PRIMARY KEY,
  texts         jsonb NOT NULL,
  content_slug  text,
  starts_on     date NOT NULL,
  ends_on       date,
  status        text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_on IS NULL OR ends_on >= starts_on)
);

CREATE TABLE newsletters (
  id          uuid PRIMARY KEY,
  subject     text NOT NULL,
  body        text NOT NULL,
  -- paused: the mail server stopped answering; the remaining e-mails can be resumed.
  status      text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sending', 'paused', 'sent')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  sent_at     timestamptz
);

-- One row per recipient: an e-mail is never sent twice, even after a restart.
CREATE TABLE newsletter_deliveries (
  newsletter_id  uuid NOT NULL REFERENCES newsletters (id) ON DELETE CASCADE,
  user_id        uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  status         text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sending', 'sent', 'failed', 'skipped')),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (newsletter_id, user_id)
);
CREATE INDEX newsletter_deliveries_pending ON newsletter_deliveries (newsletter_id) WHERE status = 'pending';

CREATE TABLE app_settings (
  key         text PRIMARY KEY,
  value       text NOT NULL,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX audit_log_recent ON audit_log (id DESC);
