# Sandra Macieira — Site

Personal site for **Sandra Macieira**, an illustrator. Phase 1 (this repo's
current state) is a static "coming soon" placeholder with a modal contact
form, backed by a PHP handler that sends a notification email and an
auto-reply, using MJML-authored HTML email templates. Phase 2 will be her
full portfolio site (image galleries, work showcase), expected to live under
a future `src/` folder alongside `placeholder/`.

> Ported from [site-placeholder-starter](https://github.com/plura/site-placeholder-starter)
> at commit `f2a14e9` (2026-08-04) — restructured to match the starter's own
> `starter/`/`starter/custom/` split, picked up its shared endpoint-copy
> dictionary and fetch transport, and activated the second language
> (Portuguese) it ships built but inactive by default. See that commit's
> history for exactly what's upstream.

## Language

Site serves **English at `/`, Portuguese at `/pt/`** — the reverse of the
starter's own default, since English is the site's language but Sandra
(the owner) reads Portuguese. That means the contact-form notification
email is always Portuguese regardless of which page an enquiry came from,
while the auto-reply matches the visitor's page. See
[docs/language.md](docs/language.md) for the full mechanism — worth reading
before touching any copy, since the site's language and the owner's
language are genuinely separate axes.

## Structure

```
/
├── docs/
│   └── language.md                     # How copy/language resolution works — read before editing any copy
├── mail-templates/                     # MJML source for transactional emails (shared across phases)
│   ├── _partials/
│   │   ├── _head.mjml                  # Shared mj-attributes, mj-style, mj-class definitions
│   │   ├── _header.mjml                # Logo + accent divider
│   │   ├── _fields.mjml                # Form-data table (shared by contact + contact-reply)
│   │   ├── _footer.mjml                # Contact info + social links
│   │   └── _credit.mjml                # Copyright / Plura credit line
│   └── contact/
│       ├── contact.mjml                # Notification email (to Sandra) — always Portuguese
│       ├── contact-reply.mjml          # Auto-reply email (English, the site's default language)
│       └── contact-reply.pt.mjml       # Auto-reply email (Portuguese, selected when lang=pt)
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
└── .vscode/
    ├── sftp.json                       # SFTP credentials (gitignored)
    ├── sftp.json.example               # Template — copy and fill in credentials
    └── settings.json                   # mjml.allowIncludes / mjml.includePath for live preview
```

## SFTP Setup

Copy `.vscode/sftp.json.example` to `.vscode/sftp.json` and fill in the real
host credentials for the `placeholder` context (`context: "placeholder"`
maps that folder to the remote path). `sftp.json` is gitignored. Note that
`placeholder/tools/` sits inside that context but isn't meant to deploy —
it's in the ignore list already.

## Form Setup

Copy `placeholder/starter/app/config.example.php` to
`placeholder/starter/app/config.php` on the server and fill in SMTP
credentials (and Mailchimp keys, if the mailing-list features are kept).
`config.php` is gitignored and must be created manually on the server.

## Email Templates

Source lives in `mail-templates/` (MJML), compiled to
`placeholder/starter/app/templates/*.html` for `submit.php` to load.
Rebuild after editing:

```
npx mjml mail-templates/contact/contact.mjml -o placeholder/starter/app/templates/contact.html --config.allowIncludes true --config.includePath . --config.minify true
npx mjml mail-templates/contact/contact-reply.mjml -o placeholder/starter/app/templates/contact-reply.html --config.allowIncludes true --config.includePath . --config.minify true
npx mjml mail-templates/contact/contact-reply.pt.mjml -o placeholder/starter/app/templates/contact-reply.pt.html --config.allowIncludes true --config.includePath . --config.minify true
```

## Keeping the two pages in step

`index.html` and `pt/index.html` are full copies of each other, not a
template — any structural change (a favicon link, a form field) has to be
made in both, or they drift. Run after editing either:

```
node placeholder/tools/check-pages.mjs
```

## Contact

- **Phone:** +351 919 412 022
- **Email:** smmacieira@gmail.com (temporary, until a `@sandramacieira.com` inbox exists)
- **Instagram:** [sandra.macieira](https://www.instagram.com/sandra.macieira/)
- **Website:** [sandramacieira.com](https://sandramacieira.com)
