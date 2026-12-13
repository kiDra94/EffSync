-- #174 SR10 (L3, decision S8): registration confirms the e-mail address.
-- Every account so far counts as confirmed (the default fills them in), and
-- so does every account made another way (admins, bootstrap, Google, seed);
-- only POST /auth/register stores NULL until the link in the mail is used.
ALTER TABLE "users" ADD COLUMN "email_verified_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP;
