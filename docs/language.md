# Language

The full mechanism (the two independent axes, where each piece of copy lives, and the
generic how-to for activating/removing/changing the default language) is generic to the
starter, not project-specific — see it there rather than duplicated here:

- [docs/language.md](https://github.com/plura/site-placeholder-starter/blob/cb8b5dc1a816f1f6c41d6f88cf81fb1cf854493d/docs/language.md)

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
- **Everything on the owner axis is Portuguese**: `$OWNER['subject_notify']` in `strings.php`,
  `contact.mjml`'s `<mj-title>`/`<mj-preview>`/heading, and the `form_type` hidden field's value
  in both pages.
