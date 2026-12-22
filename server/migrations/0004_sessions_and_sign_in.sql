-- Session rotation: remember which token replaced a rotated one, so that a
-- phone that lost the server's answer can renew its session again.
ALTER TABLE refresh_tokens ADD COLUMN replaced_by uuid;
CREATE INDEX refresh_tokens_expiry ON refresh_tokens (expires_at);

-- Failed sign-ins are counted per account (salted hash of the e-mail).
CREATE INDEX audit_log_login_failed ON audit_log (target, created_at) WHERE action = 'account.login_failed';
