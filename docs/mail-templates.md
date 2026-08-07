# Mail templates

The color/font rationale (why the email doesn't share the website's palette or fonts) and the
full list of MJML gotchas (mj-class vs css-class, the mj-wrapper nesting limit, the
comment/token-collision trap, and the rest) are generic to the starter, not project-specific —
see them there rather than duplicated here:

- [README.md § Mail templates](https://github.com/plura/site-placeholder-starter/blob/d33fa2976379b4298e3d6f402106edd5cfd196ae/README.md#mail-templates)
- [docs/mail-templates.md](https://github.com/plura/site-placeholder-starter/blob/d33fa2976379b4298e3d6f402106edd5cfd196ae/docs/mail-templates.md)

(Linked to the exact commit this project last synced from — see the provenance note at the top
of the root [README](../README.md) — since branch names move once merged upstream.)

## What's different here

- **`tokens.json` is committed, not gitignored.** The starter's own convention treats it like
  `config.php` (secret, per-fork, gitignored) because the starter itself is a reusable template
  that shouldn't carry real client data. That reasoning doesn't hold once you're inside the
  actual project repo: nothing in Sandra's `tokens.json` is secret — her email, phone, and brand
  colors are already committed elsewhere in this repo (`index.html`, `base.css`).
- **`tools/build-mail.mjs` lives at the repo root**, not `placeholder/tools/`, and its `OUT`
  constant points at `placeholder/starter/app/templates/` instead of `starter/app/templates/`.
  This repo nests the deployable site under `placeholder/` — the starter's own repo root is the
  equivalent of our `placeholder/` — so the script needs to see both `mail-templates/` (repo
  root) and the compiled output (inside `placeholder/`), which puts it outside either boundary.
- **`BRAND_ACCENT`/`BRAND_DARK` are derived from the site's own oxblood accent**
  (`--site-color-accent` in `base.css`), not the starter's generic slate-blue default — see the
  commit message for the exact derivation and the contrast numbers checked against
  `_tokens.json`'s own floors.
- **`_footer.mjml` has no Facebook/LinkedIn/address block** — deleted outright rather than left
  as empty tokens, per that file's own comment: an empty `{{TOKEN}}` there would leave a dead
  link, not just an absent one, and Sandra has none of the three.
