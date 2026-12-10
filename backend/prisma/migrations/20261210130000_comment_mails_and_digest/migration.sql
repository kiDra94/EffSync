-- #161 P1: comment mails start off. The option was hidden since K16, so
-- nobody chose the old default (on); whoever wants them switches them on.
-- The digest was hidden just as long, so an old opt-in is switched off too
-- (review CM3); otherwise it would start mailing and hold back comment mails.
ALTER TABLE "email_preferences" ALTER COLUMN "email_on_comment" SET DEFAULT false;
UPDATE "email_preferences" SET "email_on_comment" = false, "email_digest" = false;

-- #161 P4: when the digest job last checked the user
ALTER TABLE "email_preferences" ADD COLUMN "last_digest_at" TIMESTAMP(6);

-- #161 P3: "monthly" is dropped; the column stays a string
UPDATE "email_preferences" SET "digest_frequency" = 'weekly' WHERE "digest_frequency" = 'monthly';
