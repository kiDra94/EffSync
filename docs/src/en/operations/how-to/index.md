---
description: The runbooks for running EffSync, each with its owner and the day it was last walked through.
---

# How-to guides

Each runbook does one task, from start to end. It names its **owner**, the role who keeps it right, and the day it was **last checked**: walked through, command by command, on a real Docker stack. A runbook marked "not walked through yet" has not been tried in its current form.

All of them run in the repository folder on the server, with

```bash
COMPOSE='docker compose -f docker-compose.prod.yml --env-file .env.prod'
```

## Everyday

| Runbook | When |
|---|---|
| [Start, stop and status](./start-stop) | start, stop, restart, logs, a database shell |
| [Update](./update) | a new version of EffSync, or the base images' security fixes |
| [Roll back an update](./rollback) | an update doesn't work |
| [Back up](./backup) | by hand, on a schedule, off the server |
| [Restore a backup](./restore) | data was lost, or to practise |

## Setting up

| Runbook | When |
|---|---|
| [Set up the reverse proxy](./reverse-proxy) | nginx or Caddy in front of EffSync |
| [Set up mail](./mail) | the SMTP account, and testing it |
| [Set up Google sign-in](./google-sign-in) | "Mit Google anmelden" |
| [Set up monitoring](./monitoring) | an uptime monitor, log limits, what to watch |
| [Adjust the rate limits](./rate-limits) | many users behind one address, or "Zu viele Versuche" |
| [Move to another server](./move-server) | new hardware or a new host |

## When something happens

| Runbook | When |
|---|---|
| [Reset two-factor sign-in](./reset-2fa) | a user lost their authenticator, or the key is lost |
| [Change a secret](./rotate-secrets) | a secret leaked, or it is time to change it; end all sessions |
| [Troubleshooting](./troubleshooting) | known problems, how to recognize them and fix them |
