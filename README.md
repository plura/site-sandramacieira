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

cPanel Git™ Version Control, triggered from GitHub Actions — the starter's
`.cpanel.yml.example` pair, filled in. How the pattern works and where it bites
is [documented in the starter](https://github.com/plura/site-placeholder-starter/blob/main/docs/deploying.md);
what's specific to this project:

- **Auto-deploys on merge to `main`.** Merging is the decision to ship. There is
  also a manual "Run workflow" button on the Actions tab.
- [`.cpanel.yml`](.cpanel.yml) copies `placeholder/`'s deployable contents into
  `/home/sandram2/public_html/`. It is an include-list, **never a mirror** — so
  `placeholder/starter/app/config.php` survives every deploy, and equally,
  **removing a file from the repo never removes it from the webroot.**
- SFTP is still configured, for exactly one job: uploading that `config.php`,
  which is gitignored and so can never ride along on a deploy.

### Setup — not done yet

The two files are committed but the server side isn't wired up. Until it is,
**a push to `main` will start a workflow run that fails.** Nothing deploys and
nothing breaks; it's just a red X.

1. Confirm cPanel offers **Git™ Version Control** under Files. If it doesn't,
   delete both files and stay on SFTP.
2. Clone `https://github.com/plura/site-sandramacieira.git` to
   `~/repositories/site-sandramacieira` — **outside `public_html`**, over
   HTTPS, never SSH.
3. cPanel → Security → Manage API Tokens; store it as the repo secret
   `CPANEL_TOKEN`.
4. Upload `placeholder/starter/app/config.php` over SFTP if it isn't on the
   server already.
