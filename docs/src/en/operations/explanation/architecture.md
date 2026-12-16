---
description: How an EffSync installation is put together, and why it is built that way.
---

# Architecture

## What runs where

```text
browser ──HTTPS──▶ your reverse proxy ──HTTP──▶ frontend (nginx, :8080)
                    (TLS, certificate)            ├─ /           the app (static files)
                                                  ├─ /api/       ──▶ backend (:3000) ──▶ db (:5432)
                                                  ├─ /socket.io/ ──▶ backend (live chat, notifications)
                                                  └─ /help/      ──▶ docs (:8080, the manuals)
```

The browser talks to one address only. The frontend's nginx serves the app and forwards the rest, so the API, the live connection and the manuals share the app's origin: no CORS between them, one cookie, one certificate. [Services](../reference/services) lists the containers in detail.

## Why one port, and why on 127.0.0.1

Only the frontend has a port, and by default only on the server's loopback address. TLS belongs to the reverse proxy you already run, or set up with a certificate, and the database and the backend are reachable only on the stack's own network. A port that is left open can't be forgotten in a firewall, and a forged `X-Forwarded-For` can't reach the backend from outside ([Security model](./security-model#network)).

## Why the images are built on the server

There is no registry: `up --build` builds the images from the repository you checked out. An update is `git pull` and a build, and what runs is exactly the code in that folder. The price is a few minutes of build on every update.

## The backend

A NestJS application in seven bounded contexts, each with its own domain, application, infrastructure and presentation layers:

| Context | Takes care of |
|---|---|
| `identity-access` | sign-in, users, roles, permissions |
| `task-management` | tasks, members, templates, grades, comments, the activity log |
| `communication` | chat rooms and messages |
| `documents-notes` | documents (with grading) and notes |
| `school-organization` | classes, departments, subjects, rooms, timetables |
| `notifications` | notifications, mails, preferences, the scheduled jobs |
| `reporting` | the dashboard's figures |

CI checks the dependency rules between them. The code reference documents each context.

On every start the backend migrates the database and writes the base data, so an update needs no separate migration step. It also runs the [scheduled jobs](../reference/scheduled-jobs) itself: there is no cron to set up, and no second process that could run them twice.

## Where the data lives

Everything in PostgreSQL: the users, tasks, grades, chats, notifications, **and the uploaded files**. A single database dump is therefore a complete backup, apart from `.env.prod` with its secrets ([Backups](./backups)). The volume `effsync_uploads` only holds files of installations from before the files moved into the database.

## The manuals

The `docs` container serves the manuals as static pages, built with the image. It is optional: without it the app runs, and only `/help/` answers 502. This operations manual is in it only with `DOCS_OPERATIONS=true` ([Help API](../reference/help-api)).
