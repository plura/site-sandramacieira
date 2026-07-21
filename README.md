# Sandra Macieira — Site

Personal site for **Sandra Macieira**, an illustrator. Phase 1 (this repo's
current state) is a static "coming soon" placeholder with a modal contact
form, backed by a PHP handler that sends a notification email and an
auto-reply, using MJML-authored HTML email templates. Phase 2 will be her
full portfolio site (image galleries, work showcase), expected to live under
a future `src/` folder alongside `placeholder/`.

> Structural parity with [site-placeholder-starter](https://github.com/plura/site-placeholder-starter)
> as of commit `f7876cd` (2026-07-21) — see that commit's message for exactly what was ported
> (structural/quality fixes only; the starter's newer mailing-list and dark/light mode features
> were deliberately not brought in here).

## Structure

```
/
├── mail-templates/                     # MJML source for transactional emails (shared across phases)
│   ├── _partials/
│   │   ├── _head.mjml                  # Shared mj-attributes, mj-style, mj-class definitions
│   │   ├── _header.mjml                # Logo + accent divider
│   │   ├── _fields.mjml                # Form-data table (shared by contact + contact-reply)
│   │   ├── _footer.mjml                # Contact info + social links
│   │   └── _credit.mjml                # Copyright / Plura credit line
│   └── contact/
│       ├── contact.mjml                # Notification email (to Sandra)
│       └── contact-reply.mjml          # Auto-reply email (to the submitter)
├── placeholder/                        # Phase 1 — coming-soon landing page
│   ├── index.html
│   ├── app/                            # Server-side form processing (not public)
│   │   ├── submit.php                  # Form handler — agnostic to fields, sends email + auto-reply
│   │   ├── config.example.php          # SMTP config template — copy to config.php and fill in
│   │   ├── config.php                  # SMTP credentials (gitignored, create on server)
│   │   ├── lib/phpmailer/              # PHPMailer core files
│   │   └── templates/
│   │       ├── contact.html            # Compiled from mail-templates/contact/contact.mjml
│   │       ├── contact-reply.html      # Compiled from mail-templates/contact/contact-reply.mjml
│   │       └── .htaccess               # Deny direct access to templates/
│   ├── assets/
│   │   ├── css/                        # base.css (brand tokens), layout.css, components.css
│   │   ├── icons/                      # SVG social icons (Instagram)
│   │   ├── images/                     # og.png, favicons (not yet added)
│   │   └── js/                         # main.js, modal.js
│   ├── robots.txt
│   ├── sitemap.xml
│   └── site.webmanifest
└── .vscode/
    ├── sftp.json                       # SFTP credentials (gitignored)
    ├── sftp.json.example               # Template — copy and fill in credentials
    └── settings.json                   # mjml.allowIncludes / mjml.includePath for live preview
```

## SFTP Setup

Copy `.vscode/sftp.json.example` to `.vscode/sftp.json` and fill in the real
host credentials for the `placeholder` context (`context: "placeholder"`
maps that folder to the remote path). `sftp.json` is gitignored.

## Form Setup

Copy `placeholder/app/config.example.php` to `placeholder/app/config.php` on
the server and fill in SMTP credentials. `config.php` is gitignored and must
be created manually on the server.

## Email Templates

Source lives in `mail-templates/` (MJML), compiled to
`placeholder/app/templates/*.html` for `submit.php` to load. Rebuild after
editing:

```
npx mjml mail-templates/contact/contact.mjml -o placeholder/app/templates/contact.html --config.allowIncludes true --config.includePath . --config.minify true
npx mjml mail-templates/contact/contact-reply.mjml -o placeholder/app/templates/contact-reply.html --config.allowIncludes true --config.includePath . --config.minify true
```

## Contact

- **Phone:** +351 919 412 022
- **Email:** smmacieira@gmail.com (temporary, until a `@sandramacieira.com` inbox exists)
- **Instagram:** [sandra.macieira](https://www.instagram.com/sandra.macieira/)
- **Website:** [sandramacieira.com](https://sandramacieira.com)
