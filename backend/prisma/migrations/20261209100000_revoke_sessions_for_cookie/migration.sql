-- #149 (decision P4): the refresh token moves from localStorage into an
-- httpOnly cookie. Browsers that used the app before still hold a copy in
-- localStorage; revoking every active session makes those copies useless.
-- Everyone signs in once more (decision P2). Data only, no schema change.
UPDATE "refresh_tokens"
SET "revoked_at" = (NOW() AT TIME ZONE 'UTC')
WHERE "revoked_at" IS NULL;
