---
description: The manuals' container, its addresses, the help API's format, and the operations manual's build switch.
---

# Help API and manuals

The `docs` service serves the manuals as static pages under `/help/`, through the frontend's nginx. It has no database and keeps no data: it is rebuilt with the rest on every update.

| Address | What |
|---|---|
| `/help/` | the user manual in German |
| `/help/en/` | the user manual in English |
| `/help/en/operations/` | this manual, only in an image built with `DOCS_OPERATIONS=true` |
| `/help/api/v1/pages.json` | the help API |

The app links to it: the question mark in the top bar and "Hilfe" on the sign-in pages open the page for the screen the user is on.

## With or without the operations manual

| `DOCS_OPERATIONS` in `.env.prod` | The `docs` image holds |
|---|---|
| `false` (default) | the user manual; `/help/en/operations/` answers 404 |
| `true` | also this operations manual, for an instance that only staff can reach |

It takes effect with `$COMPOSE up -d --build docs`. The operations manual names ports, paths and the backup routine, which users don't need. It is readable in the repository either way (`docs/src/en/operations/`).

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
