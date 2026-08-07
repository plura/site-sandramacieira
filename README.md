# Sandra Macieira — Site

Personal site for **Sandra Macieira**, an illustrator, in two phases:

- **Phase 1 — Placeholder** (this repo's current state): a static "coming
  soon" page with a modal contact form. Everything below except "Contact" at
  the bottom is phase-1-specific — it describes `placeholder/`,
  `mail-templates/`, and the two `docs/*.md` files, all of which are
  [site-placeholder-starter](https://github.com/plura/site-placeholder-starter)
  implementation detail. **None of it should be assumed to carry over to
  phase 2** — whether phase 2 reuses any of this (the starter, the mail
  templates, the language mechanism) isn't decided yet.
- **Phase 2 — Main site**: Sandra's full portfolio (image galleries, work
  showcase). Not started. Expected to live under a future `src/` at the repo
  root, alongside `placeholder/`.

## Phase 1 — Placeholder

> Ported from [site-placeholder-starter](https://github.com/plura/site-placeholder-starter)
> at commit `d33fa29` (2026-08-07) — most recently, its redesigned
> token-driven mail templates (`{{CLIENT_*}}`/`{{BRAND_*}}` in
> `mail-templates/tokens.json`, built via `npm run build:mail`) and the
> `%kicker%`/`form_type` notification line. Earlier: restructured to match
> the starter's own `starter/`/`starter/custom/` split, picked up its shared
> endpoint-copy dictionary and fetch transport, and activated the second
> language (Portuguese) it ships built but inactive by default. See that
> commit's history for exactly what's upstream.

### Language

Site serves **English at `/`, Portuguese at `/pt/`** — the reverse of the
starter's own default, since English is the site's language but Sandra
(the owner) reads Portuguese. That means the contact-form notification
email — and the `form_type` hidden field that feeds its kicker line — is
always Portuguese regardless of which page an enquiry came from, while the
auto-reply matches the visitor's page. See
[docs/language.md](docs/language.md) for the full mechanism — worth reading
before touching any copy, since the site's language and the owner's
language are genuinely separate axes.

### Structure

```
/
├── docs/
│   ├── language.md                     # How copy/language resolution works — read before editing any copy
│   └── mail-templates.md               # What's project-specific about the mail templates; links upstream for the rest
├── mail-templates/                     # MJML source for transactional emails
│   ├── _tokens.json                    # Reference: every {{CLIENT_*}}/{{BRAND_*}} token, defaults, contrast rules
│   ├── tokens.example.json             # The starter's own generic placeholder token values
│   ├── tokens.json                     # Sandra's real token values (committed — nothing here is secret)
│   ├── build-guard.js                  # Fails the build if any {{TOKEN}} survived into compiled output
│   ├── _partials/
│   │   ├── _head.mjml                  # Shared mj-attributes, mj-style, mj-class definitions (all tokenized)
│   │   ├── _header.mjml                # Text wordmark, links to the site root
│   │   ├── _footer.mjml                # Contact info + Instagram (Facebook/LinkedIn/address removed — Sandra has neither)
│   │   └── _credit.mjml                # Copyright / Plura credit line
│   └── contact/
│       ├── _partials/
│       │   ├── _fields.mjml            # Field grid (name/email/phone/message) — shared by all three templates below
│       │   └── _kicker.mjml            # Prints %kicker%, built by submit.php's build_kicker()
│       ├── contact.mjml                # Notification email (to Sandra) — always Portuguese
│       ├── contact-reply.mjml          # Auto-reply email (English, the site's default language)
│       └── contact-reply.pt.mjml       # Auto-reply email (Portuguese, selected when lang=pt)
├── tools/
│   └── build-mail.mjs                  # npm run build:mail — token replace, MJML compile, build-guard, all in one
├── placeholder/                        # Phase 1 — coming-soon landing page (the web root)
│   ├── index.html                      # English (site default)
│   ├── pt/
│   │   └── index.html                  # Portuguese — full copy of the root page, paths one level deeper
│   ├── tools/
│   │   └── check-pages.mjs             # Structural drift check between index.html and pt/index.html
│   ├── starter/                        # Everything that came from the starter (compare against it on updates)
│   │   ├── app/                        # Server-side form processing (not public)
│   │   │   ├── submit.php              # Form handler — agnostic to fields, sends email + auto-reply
│   │   │   ├── subscribe.php           # Standalone mailing-list signup handler
│   │   │   ├── strings.php             # Endpoint copy dictionary — $BASE (English)/$OVERRIDES['pt']/$OWNER
│   │   │   ├── config.example.php      # SMTP + Mailchimp config template — copy to config.php and fill in
│   │   │   ├── config.php              # Credentials (gitignored, create on server)
│   │   │   ├── lib/phpmailer/          # PHPMailer core files
│   │   │   ├── lib/mailchimp.php       # Shared Mailchimp subscribe helper
│   │   │   └── templates/
│   │   │       ├── contact.html            # Compiled from mail-templates/contact/contact.mjml
│   │   │       ├── contact-reply.html      # Compiled from contact-reply.mjml (English)
│   │   │       ├── contact-reply.pt.html   # Compiled from contact-reply.pt.mjml (Portuguese)
│   │   │       └── .htaccess               # Deny direct access to templates/
│   │   └── assets/
│   │       ├── css/                    # base.css (brand tokens), layout.css, components.css
│   │       ├── icons/                  # SVG social icons (Instagram)
│   │       ├── images/                 # og.png, favicons (not yet added)
│   │       └── js/                     # main.js, modal.js, newsletter.js, post.js, theme.js
│   └── starter/custom/                 # Bespoke code that isn't the starter's — never diff this against it
│       ├── components/intro-logo/      # Animated logo lockup (skull.png, sm-intro.{js,css}, anim.css)
│       └── js/anim.js                  # Wires the intro-logo component up, imported from starter/assets/js/main.js
├── package.json                        # npm run build:mail / check:pages
└── .vscode/
    ├── sftp.json                       # SFTP credentials (gitignored)
    ├── sftp.json.example               # Template — copy and fill in credentials
    └── settings.json                   # mjml.allowIncludes / mjml.includePath for live preview
```

`mail-templates/`, `tools/build-mail.mjs`, and both `docs/*.md` sit at the repo root rather than
inside `placeholder/` — not because they're phase-agnostic (see the top of this README, they're
not), but because it's an open question whether phase 2 reuses any of this, and pulling them
into `placeholder/` later if it doesn't is strictly cheaper than the reverse. Revisit once
phase 2's actual approach is known.

`tools/build-mail.mjs` specifically has to see both sides of the `placeholder/` boundary either
way: `mail-templates/` (repo root) as its source and `placeholder/starter/app/templates/` as its
output. `check-pages.mjs`, by contrast, is genuinely placeholder-only — it compares two pages
that both live inside `placeholder/` — hence `placeholder/tools/`, not the root `tools/`.

### SFTP Setup

Copy `.vscode/sftp.json.example` to `.vscode/sftp.json` and fill in the real
host credentials for the `placeholder` context (`context: "placeholder"`
maps that folder to the remote path). `sftp.json` is gitignored. Note that
`placeholder/tools/` sits inside that context but isn't meant to deploy —
it's in the ignore list already.

### Form Setup

Copy `placeholder/starter/app/config.example.php` to
`placeholder/starter/app/config.php` on the server and fill in SMTP
credentials (and Mailchimp keys, if the mailing-list features are kept).
`config.php` is gitignored and must be created manually on the server.

### Email Templates

Source lives in `mail-templates/` (MJML), with brand colors/fonts and client
contact details as `{{TOKEN}}` placeholders (`mail-templates/tokens.json`) —
never hardcoded into the `.mjml` files themselves. Rebuild after editing
either:

```
npm run build:mail
```

Replaces every token in a throwaway copy of `mail-templates/`, compiles the
three contact templates to `placeholder/starter/app/templates/*.html`, and
runs `build-guard.js` to fail the build if any `{{TOKEN}}` survived
unreplaced. `npm run build:mail -- --watch` rebuilds on every
`mail-templates/` change. See [docs/mail-templates.md](docs/mail-templates.md)
for what's project-specific; the generic rationale and MJML gotchas are
linked from there rather than duplicated.

### Keeping the two pages in step

`index.html` and `pt/index.html` are full copies of each other, not a
template — any structural change (a favicon link, a form field) has to be
made in both, or they drift. Run after editing either:

```
npm run check:pages
```

## Contact

- **Phone:** +351 919 412 022
- **Email:** smmacieira@gmail.com (temporary, until a `@sandramacieira.com` inbox exists)
- **Instagram:** [sandra.macieira](https://www.instagram.com/sandra.macieira/)
- **Website:** [sandramacieira.com](https://sandramacieira.com)
