---
description: Configure the SMTP account EffSync sends its mails with, and test it.
owner: Operator (school IT)
lastChecked: 2026-12-15
---

# Set up mail

EffSync sends the sign-up confirmation, password resets, reminders and digests. Without working mail, new accounts can't confirm their address and nobody can reset a password.

1. Set the SMTP account in `.env.prod`:

   | Port | `SMTP_PORT` | `SMTP_SECURE` |
   |---|---|---|
   | STARTTLS (most servers) | `587` | `false` |
   | TLS from the start | `465` | `true` |

   Also `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD`, and `EMAIL_FROM`, e.g. `"EffSync <noreply@schule.at>"`. Many mail servers send only from their own domain.
2. Apply it:
   ```bash
   $COMPOSE up -d backend
   ```
3. Test it: on the sign-in page, "Passwort vergessen?" with your own address.
4. Check the log:
   ```bash
   $COMPOSE logs --since 5m backend | grep -i mail
   ```
   `Email sent successfully: <id> to <address>` means the SMTP server took it. An `ERROR` names the server's answer.

If the log says sent but nothing arrives, look in the spam folder, then ask the mail provider. [Troubleshooting](./troubleshooting#mails-don-t-arrive) has more.

Reminders and digests go only to users who allowed them in their profile (tab "E-Mail").
