# Sandra Macieira — Site

Personal site for Sandra Macieira, an illustrator. Two phases:

- **Phase 1 — Placeholder** (current): a static "coming soon" page with a
  modal contact form, in `placeholder/` — see below.
- **Phase 2 — Main site**: Sandra's full portfolio. Not started. Expected
  under a future `src/` at the repo root.

## Placeholder

`placeholder/` is a customized [site-placeholder-starter](https://github.com/plura/site-placeholder-starter),
ported at commit [`ba6d506`](https://github.com/plura/site-placeholder-starter/tree/ba6d506)
(2026-08-09). It mirrors the starter's structure 1:1 — the starter's repo root
is our `placeholder/`.

**How any of it works — setup, the language mechanism, the mail-template build,
MJML gotchas — is [documented in the starter](https://github.com/plura/site-placeholder-starter/tree/ba6d506#readme),
not repeated here.** Links are pinned to the ported commit, since branch names
move once merged upstream. Only what this project does *differently* is below.

### Divergences

- **`starter/custom/`** — the intro-logo animation, wired up from `main.js`.
  This project's own code; never diff it against the starter.
- **`.js` on `<html>`** — a pre-paint flag set by its own inline script in the
  document head, gating CSS that hides something JS will reveal (here, the
  intro's starting state, and the divider/newsletter/footer reveal). Added to
  the starter at the same time and in identical wording, so this stops being a
  divergence at the next port rather than needing a hand-merge.
- **Language** — site is English at `/`, Portuguese at `/pt/`, with the
  starter's Tier 2 *active* (it ships inactive). Owner language is Portuguese,
  since Sandra reads it whichever page an enquiry came from — the reverse of
  the starter's shipped default, so check which axis its examples mean before
  following them. The Portuguese pieces: `$OWNER['subject_notify']` in
  `strings.php`, `contact.mjml`'s chrome, and the `form_type` value in both pages.
- **`mail-templates/tokens.json` is committed**, not gitignored as the starter
  does it. The starter gitignores it because it's a reusable template that
  shouldn't carry client data — moot inside the actual project repo, where
  nothing in the file is secret.
- **`BRAND_ACCENT`/`BRAND_DARK`** are derived from the site's own oxblood
  accent (`--site-color-accent` in `base.css`), not the starter's slate blue.
- **`_footer.mjml` has no Facebook/LinkedIn/address block** — deleted rather
  than left as empty tokens, which would render dead links. Sandra has none
  of the three.
- **`_header.mjml` renders the logo image**, not the starter's text wordmark —
  the swap its own comment describes. This is an edit to a starter-owned
  partial, so it needs merging by hand on the next port.

### Day-to-day

All run from `placeholder/`:

- `npm run build:mail` — after any `mail-templates/` edit.
- `npm run check:pages` — after editing `index.html` or `pt/index.html`;
  they're copies of each other and nothing else keeps them in step.
- `npm run check:config` — after adding or removing a feature in the markup.

Uncommitted local files, both gitignored: `.vscode/sftp.json` (from
`.vscode/sftp.json.example`) and `placeholder/starter/app/config.php` (from
`config.example.php` — SMTP and the newsletter provider).

## Deployment

The starter's standard — [see it there](https://github.com/plura/site-placeholder-starter/blob/main/docs/deploying.md).
A push to `main` deploys; values are in [`.cpanel.yml`](.cpanel.yml) and
[the workflow](.github/workflows/deploy.yml). What to know here:

- **Use SFTP only for `starter/app/config.php`.** Uploading anything else
  overwrites what the deploy put there, with your working copy.
- **A green run is not proof.** Check `Last-Modified` on a live file, e.g.
  `curl -I https://sandramacieira.com/robots.txt`; it should match the deploy
  time. The VS Code SFTP extension keeps local file dates, so an older date
  means an upload has replaced the deployed file. The server's own log is in
  `~/.cpanel/logs/`.
- **`intro-logo/` at the repo root is deliberately not deployed** — it's a
  gitignored standalone prototype. The animation the site loads is tracked at
  `placeholder/starter/custom/components/intro-logo/` and ships inside
  `starter/`.
