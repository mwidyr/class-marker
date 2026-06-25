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

## Run locally

No dependencies, no build step — just serve the folder with any static file server (opening `index.html` directly via `file://` will not work because of how relative script paths and `localStorage` origin rules behave).

Pick one:

```bash
# Python (built-in on most systems)
python3 -m http.server 8000

# Node (no install needed)
npx serve .

# PHP
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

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
