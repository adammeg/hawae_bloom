-- Newsletter in the language of the app: optional translations of each issue,
-- and the language of a subscriber (set when she subscribes or changes it).
ALTER TABLE newsletters ADD COLUMN translations jsonb NOT NULL DEFAULT '{}';
ALTER TABLE users ADD COLUMN newsletter_language text NOT NULL DEFAULT 'fr'
  CHECK (newsletter_language IN ('fr', 'ar', 'en', 'aeb'));
