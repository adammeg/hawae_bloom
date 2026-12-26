-- Education contents in several languages. Each language version follows its
-- own medical review (draft -> in_review -> approved -> published); patients
-- see the published version in their language, otherwise the published French one.
ALTER TABLE education_contents
  ADD COLUMN language text NOT NULL DEFAULT 'fr' CHECK (language IN ('fr', 'ar', 'en', 'aeb'));
ALTER TABLE education_contents DROP CONSTRAINT education_contents_pkey;
ALTER TABLE education_contents ADD PRIMARY KEY (slug, language, version);
