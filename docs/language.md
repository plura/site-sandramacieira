# Language

The full mechanism (the two independent axes, where each piece of copy lives, and the
generic how-to for activating/removing/changing the default language) is generic to the
starter, not project-specific — see it there rather than duplicated here:

- [docs/language.md](https://github.com/plura/site-placeholder-starter/blob/d33fa2976379b4298e3d6f402106edd5cfd196ae/docs/language.md)

(Linked to the exact commit this project last synced from — see the provenance note at the top
of the root [README](../README.md) — since branch names move once merged upstream.)

## What this project actually did

- **Site language: English at `/`.** **Owner language: Portuguese**, since Sandra reads
  Portuguese regardless of which page an enquiry came from. This is the *reverse* of the
  starter's own shipped default (English site, English owner) — don't assume the starter's
  own examples (which mostly illustrate a Portuguese-site/Portuguese-owner or an
  English-site/Portuguese-owner case) map onto this project without checking which axis they're
  actually talking about.
- **Tier 2 (the second language) is active**, not left in its shipped-but-inactive state:
  `pt/index.html` is `index, follow`, the `hreflang` blocks and `.lang-switch` are uncommented in
  both pages, and `sitemap.xml` uses the multilingual form. All pointing at the real domain,
  `sandramacieira.com`.
- **`contact.mjml`'s fixed chrome is Portuguese** (`$OWNER['subject_notify']` in `strings.php`,
  the `<mj-title>`/`<mj-preview>`/heading, and the `form_type` hidden field's value) — the
  concrete answer to "what does an owner-language change actually touch." `_fields.mjml`
  itself is *not* on that list post-redesign: it's 100% runtime `%label_*%` placeholders now,
  shared byte-for-byte by all three templates (the point of the mail-template redesign — see
  the commit that moved it into `contact/_partials/`), so a notification's field labels actually
  come out in whichever language the visitor's page used, not fixed to Portuguese. That's not a
  mismatch — the kicker's own language marker (`· EN`/`· PT`) tells Sandra which one to expect,
  so the two always agree.
