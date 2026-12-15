---
description: The manuals' container, what it serves, the help API and how to build the manuals with or without this operations manual.
---

# Manuals and help API

The `docs` service serves the manuals as static pages under `/help/`, through the frontend's nginx. It has no database and keeps no data: it is rebuilt with the rest on every update.

| Address | What |
|---|---|
| `/help/` | the user manual in German |
| `/help/en/` | the user manual in English |
| `/help/en/operations/` | this manual, only in an image built with `DOCS_OPERATIONS=true` |
| `/help/api/v1/pages.json` | the help API |

The app links to it: "Hilfe" in the account menu and on the sign-in pages opens the page for the screen the user is on.

## With or without this manual

By default the image holds the user manual only: the operations manual names ports, paths and the backup routine, which users don't need. It is in the repository (`docs/src/en/operations/`) and readable there. For an instance that only staff can reach, build it in:

```bash
DOCS_OPERATIONS=true   # in .env.prod
$COMPOSE up -d --build docs
```

## The help API

```http
GET /help/api/v1/pages.json
```

Public and read-only, like the pages; answered with `Access-Control-Allow-Origin: *` so other tools of the school may read it too. It lists every page of the manuals:

```json
{
  "version": 1,
  "pages": [
    {
      "id": "manual/tasks",
      "lang": "de",
      "section": "manual",
      "title": "Aufgaben",
      "description": "Aufgaben anlegen, bearbeiten, teilen und erledigen.",
      "url": "/help/manual/tasks",
      "appRoutes": ["TaskList", "TaskDetail"],
      "headings": [
        { "text": "Eine Aufgabe anlegen", "url": "/help/manual/tasks#eine-aufgabe-anlegen" }
      ]
    }
  ]
}
```

| Field | Meaning |
|---|---|
| `id` | the page's path without the language's prefix and `.md` |
| `lang` | `de` or `en` |
| `section` | `start`, `manual` or `operations` |
| `title`, `description` | as on the page |
| `url` | the page's address on this server |
| `appRoutes` | the screens of the app the page explains, by the app's route names |
| `headings` | the page's sections, with their addresses |

The file is written when the image is built, so it always matches the pages. A change to its format that breaks readers gets a new address (`/api/v2/`), and `v1` stays as long as the app reads it.

## Security

The container runs nginx without root and has no port of its own. It sends its own Content Security Policy: scripts only from the site itself and the two small inline scripts VitePress needs, by their hashes; no frames, no forms, nothing from other servers. The search runs in the browser over an index that comes with the pages.
