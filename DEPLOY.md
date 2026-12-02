# Deploying ChordCritic

The repo ships with a [Render Blueprint](render.yaml) that creates the
database, the API, and the static client in one click. This is the whole
runbook - no other setup is required.

## One-time setup

1. **Create the Spotify app** (if you haven't): developer.spotify.com/dashboard
   -> Create app. Any `https://` redirect URI passes the form; enable Web API
   only. Copy the Client ID and Client secret.

2. **Deploy the Blueprint**:
   - dashboard.render.com -> **New +** -> **Blueprint**
   - Pick the `deweyyyyyy/ChordCritic` repo, connect, and Render reads
     `render.yaml`
   - Fill in the three values it asks for:
     - `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET` - from step 1
     - `CORS_ORIGIN` - a placeholder for now (e.g. `https://example.com`),
       corrected in step 4
   - Apply. Render creates `chordcritic-db`, `chordcritic-api`, and
     `chordcritic-web` and prints their URLs.

3. **Create the tables** - the database starts empty. From a laptop, once:
       cd server
       DATABASE_URL="<value of DATABASE_URL from chordcritic-api's env>" npm run migrate
   The connection string is in the Render dashboard (chordcritic-api ->
   Environment). SSL is applied automatically for render.com and neon.tech
   hosts.

4. **Point the pieces at each other** (Render dashboard -> Environment):
   - `chordcritic-web`: set `VITE_API_URL` to the API's URL, including
     `https://` (e.g. `https://chordcritic-api-xxxx.onrender.com`). Editing an
     env var triggers a redeploy of the static site automatically.
   - `chordcritic-api`: set `CORS_ORIGIN` to the static site's URL. This
     triggers an API redeploy too.

## Verify it's live

- Open the API URL + `/api/health` -> `{"ok":true}`
- Open the web URL:
  - Sign up a real account, search for an album, open it, leave a review
  - Homepage feed shows the review; recommendations page shows Trending
  - Hard-refresh a page like `/recommendations` - should not 404 (that's the
    SPA rewrite)
  - Check the browser console for CORS errors (means `CORS_ORIGIN` is wrong)

## Free tier caveats

- The API sleeps after ~15 minutes idle; the **first request can take
  30-60s** to wake it. Warn people before a demo (or hit `/api/health` first).
- Render free Postgres databases **expire after 30 days**. For a database
  that outlives the demo, create one at neon.tech instead and replace the
  value of `DATABASE_URL` on chordcritic-api - everything else stays the
  same.
- Secrets live only in Render's env vars. Never in the repo, never in
  issues or PRs. If one leaks, rotate it in the dashboard.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Browser console CORS errors | `CORS_ORIGIN` doesn't exactly match the web URL |
| Search says "Could not reach Spotify" | Spotify credentials wrong or rotated - recheck env vars |
| Recommendations show Trending but empty For You | Expected on degraded Spotify tiers; the API falls back to albums from artists you review |
| 404 on refresh of a client route | The `/* -> /index.html` rewrite is missing from the static site |
| API 500s on item pages | The production database was never migrated (step 3) |
