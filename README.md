# ClassMark

A static online quiz platform: question bank, quiz builder with settings, timed quiz-taking, role-based dashboards (admin/student), and results & analytics. No backend, no build step — plain HTML/CSS/JS with `localStorage` as the data layer.

> **Note on data persistence:** Since this is a fully static site, all data (users, questions, quizzes, attempts) lives in the browser's `localStorage`. It is per-browser/device and is **not** shared across users or synced anywhere. This is fine for demos, prototyping, or single-device use — not for real multi-student deployments without adding a real backend.

## Demo accounts

Seeded automatically on first load:

| Role    | Email             | Password    |
|---------|-------------------|-------------|
| Admin   | admin@demo.com    | admin123    |
| Student | alice@demo.com    | student123  |
| Student | bob@demo.com      | student123  |

Two quizzes are seeded for the student accounts to take right away:
- **General Knowledge Sample Quiz** — mixed question types, max 2 attempts.
- **Multiple Choice Practice Quiz** — 5 plain multiple-choice questions, unlimited attempts, no time limit. Good for quick testing since it can't run out of attempts.

## Run locally

No dependencies, no build step — just serve the folder with any static file server (opening `index.html` directly via `file://` will not work because of how relative script paths and `localStorage` origin rules behave).

**First, `cd` into this project folder** — the server must be started *inside* `class-marker`, not from its parent directory (otherwise it'll show a directory listing instead of the site, and `serve.json` below won't be picked up):

```bash
cd class-marker   # or the full path to wherever you cloned/saved this folder
```

Then pick one — **always use the same fixed port** every time you start the server (see the warning below):

```bash
# Python (built-in on most systems)
python3 -m http.server 8000

# Node (no install needed) — pin the port with -p, otherwise it auto-picks a different one
npx serve . -p 3000

# PHP
php -S localhost:8000
```

Then open `http://localhost:8000` (or `:3000` for `serve`) in your browser.

> **If you use `npx serve`:** it rewrites `.html` URLs by default ("clean URLs"), and that rewrite **drops any `?query=string`** — which breaks every page in this app that relies on a `?id=...` param (quiz editor, take-quiz, results). This repo ships a `serve.json` with `"cleanUrls": false` to disable that behavior, so just make sure you run `serve` from the project root (where `serve.json` lives) and it's handled automatically.

> **Why the port matters:** `localStorage` is scoped per *origin*, which includes the port. `npx serve .` picks a free port automatically if you don't pass `-p`, so restarting it can silently put you on `localhost:3001` instead of `:3000` — a totally empty `localStorage` with none of the quizzes/data you created before. If a quiz you just created says **"Quiz not found"**, or a quiz you expect to see isn't listed, check that the browser tab's port matches the port the server is currently running on.

## Deploy to Vercel

This is a static site, so Vercel needs no build command or framework preset.

### Option A — Vercel CLI

```bash
npm i -g vercel   # if you don't have it already
cd class-marker
vercel            # deploy a preview
vercel --prod     # deploy to production
```

When prompted:
- **Set up and deploy?** Yes
- **Link to existing project?** No (unless you already created one)
- **Framework preset:** Other / None
- **Build command:** leave empty
- **Output directory:** leave empty (project root)

### Option B — Vercel Dashboard

1. Push this folder to a GitHub/GitLab/Bitbucket repo.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Framework Preset: **Other**.
4. Build Command: leave empty.
5. Output Directory: leave empty (root).
6. Click **Deploy**.

No environment variables are required — there's no backend.

## Project structure

```
index.html              Landing page
login.html               Login
register.html             Student sign-up
css/style.css              Shared styles
js/storage.js               localStorage data layer + seed data
js/auth.js                   Session/auth helpers
js/utils.js                   Grading, CSV import/export, shuffling, formatting
admin/dashboard.html        Admin overview
admin/question-bank.html     Question bank CRUD + CSV import/export
admin/quizzes.html            Quiz list + create
admin/quiz-edit.html           Quiz builder: questions / settings / publish & assign
admin/results.html              Results, analytics, manual grading
student/dashboard.html       Student's available quizzes + past results
student/quiz.html              Quiz-taking experience (timer, nav, bookmarks)
student/result.html             Result detail + certificate
vercel.json                   Static deployment config
```

## Resetting demo data

Data is seeded once and persisted in `localStorage`. To reset everything back to the seeded demo state, open the browser console on the site and run:

```js
localStorage.clear();
location.reload();
```

## Troubleshooting

**Opening `localhost` shows a page titled "Files within class-marker" (a directory listing) instead of the site — even when `serve` is started from inside the `class-marker` folder.**
This is a quirk of the `serve` CLI: as soon as a `serve.json` exists, it stops auto-resolving `/` to `index.html` and falls back to listing the directory instead. The fix is an explicit rewrite rule. This repo's `serve.json` already includes it:
```json
{
  "cleanUrls": false,
  "trailingSlash": false,
  "rewrites": [
    { "source": "/", "destination": "/index.html" }
  ]
}
```
If you still see the listing, you likely have an older copy of `serve.json` without the `rewrites` block — replace it with the one above (or re-pull this repo) and restart `serve`.

**Opening `localhost` shows a directory listing of unrelated files (photos, other projects, etc.), not `class-marker` at all.**
The server was started from the *parent* folder instead of from inside `class-marker` — e.g. running `npx serve .` from `~/Documents` instead of `~/Documents/class-marker`. `cd` into the `class-marker` folder first, then run `npx serve . -p 3000` from there, and browse to `http://localhost:3000/` directly — not `http://localhost:3000/class-marker`.

**"Quiz not found" every single time at `/admin/quiz-edit` (no `.html`, no `?id=...` in the URL).**
This is caused by `npx serve`'s default "clean URLs" rewriting. When the app navigates to `quiz-edit.html?id=quiz_abc123`, `serve` 301-redirects it to `/admin/quiz-edit` — and **drops the `?id=...` query string in that redirect**. The page loads with no id, so it can never find the quiz. Confirmed with `curl -I`: the `Location` header on the redirect strips the query entirely.

Fix: this repo includes a `serve.json` with `"cleanUrls": false` that disables the rewrite — make sure you're serving from the project root (so `serve.json` is picked up) and restart `serve`. If you previously started `serve` from a different folder or before pulling this file, stop it and run `npx serve . -p 3000` again from the project root.

**404 on `/login`, `/admin/dashboard`, or any other extensionless URL.**
That's expected as a side effect of the fix above: with `cleanUrls: false`, `serve` no longer maps `/login` → `login.html` automatically — you must use the real filename, e.g. `http://localhost:3000/login.html`. This usually comes up because a browser tab/bookmark/autocomplete still points at an old clean URL from before the fix. Every link and redirect inside the app already uses the full `.html` filename, so this only affects URLs you type or bookmark yourself.

**"Quiz not found" right after creating a quiz, or a quiz you made earlier has disappeared (on a server other than `serve`).**
This means the page is being loaded from a different origin (host **and port**) than when the quiz was created — `localStorage` does not carry over between them. Common causes:
- Restarting `npx serve .` without `-p <port>` — it picks a new random port each time.
- Mixing `file://index.html` (double-clicked file) with `http://localhost:...` — these are different origins, and some browsers disable `localStorage` entirely for `file://`.
- Having two browser tabs open against two different server instances/ports at once.

Fix: stop any other running static server, start one with a fixed port (`python3 -m http.server 8000` or `npx serve . -p 3000`), and always browse to that same `http://localhost:<port>`.

**A quiz on the student dashboard shows "No attempts remaining" instead of a Start button.**
That's expected, not a bug — the quiz has a max-attempts limit (the seeded "General Knowledge Sample Quiz" allows 2). Use the **Multiple Choice Practice Quiz** (unlimited attempts) for repeated testing, or as an admin raise/clear "Max Attempts" in that quiz's Settings tab.
