# Placeholder

A customized [site-placeholder-starter](https://github.com/plura/site-placeholder-starter),
ported at commit `d33fa29` (2026-08-07). This folder mirrors the starter's own repo structure
1:1 — everything under `starter/app/` and `starter/assets/` is upstream, see its README for what
each file does. Only what's below is genuinely this project's own.

## What diverges from the starter

- **`starter/custom/`** — the intro-logo animation. Not the starter's, ever diff against it.
- **Language: English at `/`, Portuguese at `/pt/`, Tier 2 active** (the starter ships it
  inactive). Owner (Sandra) reads Portuguese; site language is English — see
  [docs/language.md](docs/language.md).
- **`mail-templates/tokens.json`** — committed, not gitignored like the starter's own convention.
  Nothing in it is secret. See [docs/mail-templates.md](docs/mail-templates.md).
- **`tokens.json`'s `BRAND_ACCENT`/`BRAND_DARK`** — derived from the site's own oxblood accent,
  not the starter's default slate blue.

## Setup

- **SFTP**: copy `.vscode/sftp.json.example` → `.vscode/sftp.json` (repo root), fill in
  credentials. `mail-templates/`, `docs/`, `tools/`, `package.json` are in its ignore list —
  dev-only, not meant to deploy.
- **Form**: copy `starter/app/config.example.php` → `starter/app/config.php`, fill in SMTP
  (and Mailchimp, if kept). Gitignored.
- **Mail templates**: `npm run build:mail` after any `mail-templates/` edit.
- **Language pages**: `npm run check:pages` after editing `index.html` or `pt/index.html` —
  they're full copies of each other, nothing enforces they stay in step otherwise.

## Contact

+351 919 412 022 · smmacieira@gmail.com · [sandra.macieira](https://www.instagram.com/sandra.macieira/)
