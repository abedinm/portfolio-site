# Portfolio site

Static one-pager that lists every product, tool, and client site I've shipped. Data-driven from `projects.json` so updates don't need code changes.

## Stack
- Vanilla HTML + CSS + JS. No build step.
- JSON-driven content.
- Cloudflare Pages auto-deploy.

## Edit a project

Open `projects.json`. Add or modify entries under `projects[]`:

```json
{
  "slug": "my-new-thing",
  "name": "My New Thing",
  "category": "saas",
  "tagline": "Short pitch in one sentence.",
  "stack": ["FastAPI", "React"],
  "status": "Beta",
  "url": "https://mynewthing.app",
  "repo": "https://github.com/me/my-new-thing",
  "highlight": false
}
```

Categories: `saas`, `desktop`, `client`, `tools`. Add new categories in `categories[]`.

## Validate

```bash
node scripts/validate-projects.mjs
```

Checks `projects.json` (valid JSON, unique slugs, every category exists, https URLs). The same check runs on every push and pull request via `.github/workflows/validate.yml`.

## Deploy

Pushed to `main` → Cloudflare Pages auto-deploys via `.github/workflows/deploy.yml`.

Set GitHub Secrets:
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

## Local preview

```bash
npx serve .
# → http://localhost:3000
```
