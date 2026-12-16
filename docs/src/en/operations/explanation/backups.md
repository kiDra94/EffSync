---
description: What an EffSync backup contains, how the scripts make it safe, and what they don't prove.
---

# Backups

## What is worth keeping

| What | Where |
|---|---|
| the database: users, tasks, grades, chats, notifications, **and the uploaded files** (submissions, documents, profile pictures) | volume `effsync_db-data` |
| the configuration with its secrets | `.env.prod` |

Since the files moved into the database, a dump of the database is the whole of the data. `.env.prod` is kept apart: it holds the secrets, and a dump that sits next to its key protects nothing.

## What a dump is

`run --rm backup` writes a full logical dump in PostgreSQL's custom format, `effsync-<UTC time>.dump`. It can be restored into an empty database of the same or a newer PostgreSQL version, on any server.

The script reads the file back completely before it gets its final name, so a broken run leaves no file that looks like a backup. The dumps belong to root and only root can read them, since they hold password hashes and personal data. Dumps older than `BACKUP_KEEP_DAYS` are deleted in the same run.

## Why a restore is all or nothing

The restore drops the schema `public` with everything in it and recreates it from the dump in one transaction. Afterwards the database is exactly the dump, or, after an error, exactly as before. There is no half-restored state to clean up.

The backend must be the dump's version or newer: on start it migrates an older dump forward, but an older backend doesn't know a newer schema. That is why [an update](../how-to/update) starts with a backup, and [a rollback](../how-to/rollback) with a restore when the update migrated.

## The key that isn't in the dump

The 2FA setups are stored encrypted with `TWO_FACTOR_ENCRYPTION_KEY`. A dump restored without that key is complete, but nobody's 2FA can be read, so everyone has to set it up again ([Reset two-factor sign-in](../how-to/reset-2fa#the-key-is-lost)). Keep the key in the school's password manager, apart from the dumps.

## What the drill proves

CI restores the seeded test database on every pull request (`backend/scripts/restore-drill.sh`) and compares schema, data and row counts. That proves the scripts work. It doesn't prove that your dumps are complete, readable and copied off the server. Only [restoring one of your own](../how-to/restore#practise-on-a-test-installation) does.
