# Sandra Macieira — Site

Personal site for Sandra Macieira, an illustrator. Two phases:

- **Phase 1 — Placeholder** (current): a static "coming soon" page with a
  modal contact form, in `placeholder/` — see below.
- **Phase 2 — Main site**: Sandra's full portfolio. Not started. Expected
  under a future `src/` at the repo root.

## Placeholder

> `placeholder/` is a customized [site-placeholder-starter](https://github.com/plura/site-placeholder-starter),
> ported at commit `d33fa29` (2026-08-07) — mirrors the starter's own
> structure 1:1 (its repo root ≡ our `placeholder/`); everything under
> `placeholder/starter/app/` and `placeholder/starter/assets/` is upstream,
> see its README for what each file does.

### What diverges from the starter

- **`placeholder/starter/custom/`** — the intro-logo animation. Never the starter's.
- **Language: English at `/`, Portuguese at `/pt/`, Tier 2 active** (starter
  ships it inactive). Owner (Sandra) reads Portuguese; site language is
  English — see [docs/language.md](docs/language.md).
- **`mail-templates/tokens.json` is committed, not gitignored** like the
  starter's own convention — nothing in it is secret. See
  [docs/mail-templates.md](docs/mail-templates.md).
- **`tokens.json`'s `BRAND_ACCENT`/`BRAND_DARK`** — derived from the site's
  own oxblood accent, not the starter's default slate blue.

### Setup

- **SFTP**: copy `.vscode/sftp.json.example` → `.vscode/sftp.json`, fill in
  credentials. `placeholder/mail-templates/`, `placeholder/tools/`,
  `placeholder/package.json` are in its ignore list — dev-only.
- **Form**: copy `placeholder/starter/app/config.example.php` →
  `placeholder/starter/app/config.php`, fill in SMTP (and Mailchimp, if
  kept). Gitignored.
- **Mail templates**: `npm run build:mail` (from `placeholder/`) after any
  `mail-templates/` edit.
- **Language pages**: `npm run check:pages` (from `placeholder/`) after
  editing `index.html` or `pt/index.html` — full copies of each other,
  nothing else enforces they stay in step.
