-- Hawae Bloom backend — initial schema.
-- Health records (symptoms, measurements, mood, journals, dates) are NOT stored
-- here: they stay on the phone. This database holds accounts, consents,
-- eligibility flags, the garden, missions, rewards and education content.

CREATE TABLE users (
  id            uuid PRIMARY KEY,
  email         text NOT NULL,
  password_hash text NOT NULL,
  first_name    text NOT NULL CHECK (char_length(first_name) BETWEEN 1 AND 40),
  role          text NOT NULL DEFAULT 'patient' CHECK (role IN ('patient', 'game_admin', 'medical_reviewer', 'analyst')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  deleted_at    timestamptz
);
CREATE UNIQUE INDEX users_email_unique ON users (lower(email));

CREATE TABLE refresh_tokens (
  id          uuid PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  token_hash  text NOT NULL UNIQUE,
  expires_at  timestamptz NOT NULL,
  revoked_at  timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX refresh_tokens_user ON refresh_tokens (user_id);

-- Versioned consents (privacy policy, personalisation of missions).
CREATE TABLE consents (
  id          uuid PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  kind        text NOT NULL CHECK (kind IN ('privacy', 'personalisation')),
  version     text NOT NULL,
  granted     boolean NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX consents_user_kind ON consents (user_id, kind, created_at DESC);

-- One profile per user (never duplicated): eligibility flags only.
CREATE TABLE profiles (
  user_id               uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  age_range             text CHECK (age_range IN ('13-17', '18-24', '25-34', '35-44', '45-54', '55+')),
  life_stages           text[] NOT NULL DEFAULT '{}',
  opt_out_topics        text[] NOT NULL DEFAULT '{}',
  preferred_categories  text[] NOT NULL DEFAULT '{}',
  completed_sections    text[] NOT NULL DEFAULT '{}',
  updated_at            timestamptz NOT NULL DEFAULT now()
);

-- Medically reviewed education content, versioned.
CREATE TABLE education_contents (
  slug               text NOT NULL,
  version            integer NOT NULL CHECK (version > 0),
  title              text NOT NULL,
  category           text NOT NULL,
  target_population  text NOT NULL,
  summary            text NOT NULL,
  sections           jsonb NOT NULL,
  warning_signs      jsonb,
  references_list    jsonb NOT NULL,
  jurisdictions      text[] NOT NULL,
  author             text NOT NULL,
  reviewer           text,
  reviewer_user_id   uuid REFERENCES users (id) ON DELETE SET NULL,
  validated_at       date,
  review_due_at      date NOT NULL,
  status             text NOT NULL CHECK (status IN ('draft', 'in_review', 'approved', 'published', 'archived')),
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (slug, version),
  -- A published or approved content always names its reviewer and validation date.
  CHECK (status NOT IN ('approved', 'published') OR (reviewer IS NOT NULL AND validated_at IS NOT NULL))
);
CREATE INDEX education_contents_status ON education_contents (status);

CREATE TABLE missions (
  slug                 text PRIMARY KEY,
  category             text NOT NULL,
  title                text NOT NULL,
  objective            text NOT NULL,
  content_slug         text NOT NULL,
  eligibility          jsonb NOT NULL,
  cooldown_days        integer NOT NULL CHECK (cooldown_days >= 0),
  completion           jsonb NOT NULL,
  collection_affinity  text,
  status               text NOT NULL CHECK (status IN ('draft', 'published', 'archived')),
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX missions_status ON missions (status);

CREATE TABLE collections (
  slug         text PRIMARY KEY,
  name         text NOT NULL,
  description  text NOT NULL
);

CREATE TABLE garden_objects (
  slug           text PRIMARY KEY,
  name           text NOT NULL,
  description    text NOT NULL,
  kind           text NOT NULL,
  rarity         text NOT NULL CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
  collection     text REFERENCES collections (slug),
  zones          text[] NOT NULL,
  growth_stages  integer NOT NULL CHECK (growth_stages >= 1),
  grows_into     text,
  max_copies     integer NOT NULL CHECK (max_copies >= 0),
  shape          jsonb NOT NULL,
  active         boolean NOT NULL DEFAULT true
);
CREATE INDEX garden_objects_rarity ON garden_objects (rarity) WHERE active;

-- Single active reward configuration (probabilities configurable from the admin).
CREATE TABLE reward_config (
  id              integer PRIMARY KEY CHECK (id = 1),
  rarity_weights  jsonb NOT NULL,
  updated_at      timestamptz NOT NULL DEFAULT now(),
  updated_by      uuid REFERENCES users (id) ON DELETE SET NULL
);
INSERT INTO reward_config (id, rarity_weights) VALUES (1, '{"common":60,"rare":25,"epic":12,"legendary":3}');

-- One garden per user.
CREATE TABLE gardens (
  id              uuid PRIMARY KEY,
  user_id         uuid NOT NULL UNIQUE REFERENCES users (id) ON DELETE CASCADE,
  seed            bigint NOT NULL,
  version         integer NOT NULL DEFAULT 1,
  terrain         jsonb NOT NULL,
  unlocked_zones  text[] NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE garden_items (
  garden_id    uuid NOT NULL REFERENCES gardens (id) ON DELETE CASCADE,
  item_id      text NOT NULL CHECK (char_length(item_id) BETWEEN 1 AND 64),
  object_slug  text NOT NULL REFERENCES garden_objects (slug),
  x            smallint NOT NULL CHECK (x BETWEEN 0 AND 11),
  z            smallint NOT NULL CHECK (z BETWEEN 0 AND 11),
  rotation     smallint NOT NULL CHECK (rotation IN (0, 90, 180, 270)),
  planted_at   timestamptz NOT NULL,
  PRIMARY KEY (garden_id, item_id),
  UNIQUE (garden_id, x, z)
);

CREATE TABLE inventory (
  user_id      uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  object_slug  text NOT NULL REFERENCES garden_objects (slug),
  quantity     integer NOT NULL CHECK (quantity >= 0),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, object_slug)
);

-- Missions offered to a user, with an auditable state history.
CREATE TABLE user_missions (
  id            uuid PRIMARY KEY,
  user_id       uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  mission_slug  text NOT NULL REFERENCES missions (slug),
  kind          text NOT NULL CHECK (kind IN ('daily', 'extra')),
  state         text NOT NULL CHECK (state IN ('AVAILABLE', 'OFFERED', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'SKIPPED', 'EXPIRED')),
  offered_on    date NOT NULL,
  selection_seed bigint NOT NULL,
  history       jsonb NOT NULL DEFAULT '[]',
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX user_missions_user_state ON user_missions (user_id, state);
CREATE INDEX user_missions_user_created ON user_missions (user_id, created_at DESC);

-- Reward ledger: atomic and idempotent (one reward per key per user).
CREATE TABLE reward_transactions (
  id               uuid PRIMARY KEY,
  user_id          uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  idempotency_key  text NOT NULL,
  source           text NOT NULL CHECK (source IN ('mission', 'profile', 'welcome')),
  reward_type      text NOT NULL CHECK (reward_type IN ('object', 'educational')),
  object_slug      text REFERENCES garden_objects (slug),
  rarity           text,
  draw_seed        bigint NOT NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, idempotency_key)
);
CREATE INDEX reward_transactions_user ON reward_transactions (user_id, created_at DESC);

-- Audit log of sensitive operations (no health data in details).
CREATE TABLE audit_log (
  id          bigserial PRIMARY KEY,
  actor_id    uuid,
  action      text NOT NULL,
  target      text,
  details     jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_actor ON audit_log (actor_id, created_at DESC);

-- Anonymous daily aggregates (no user id, no health data).
CREATE TABLE analytics_daily (
  day        date NOT NULL,
  metric     text NOT NULL,
  dimension  text NOT NULL DEFAULT '',
  value      bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (day, metric, dimension)
);

-- Distinct active users per day, kept as salted hashes for retention metrics only.
CREATE TABLE activity_days (
  day        date NOT NULL,
  user_hash  text NOT NULL,
  first_day  date NOT NULL,
  PRIMARY KEY (day, user_hash)
);
