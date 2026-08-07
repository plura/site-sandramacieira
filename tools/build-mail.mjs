#!/usr/bin/env node
/**
 * Replaces every {{TOKEN}} in mail-templates/, compiles the three contact templates with MJML,
 * and runs build-guard.js against the result.
 *
 *     npm run build:mail
 *     npm run build:mail -- --watch
 *
 * Adapted from the starter's own tools/build-mail.mjs for one structural difference: this repo
 * nests the deployable site under placeholder/ (the starter's own repo root is the equivalent of
 * our placeholder/), so this script lives at the repo root — where it can see both mail-templates/
 * (also repo root) and placeholder/starter/app/templates/ (the compile output) — rather than
 * inside placeholder/tools/ alongside check-pages.mjs, which is scoped entirely to placeholder/'s
 * own two pages and has no reason to reach outside it. Only OUT below reflects that; everything
 * else is unchanged from the starter.
 *
 * Token values come from mail-templates/tokens.json if present, otherwise from
 * mail-templates/tokens.example.json (the starter's own generic placeholder values). Unlike
 * config.php, tokens.json is committed here rather than gitignored — it holds Sandra's public
 * contact info and brand colors, already committed elsewhere in this repo (index.html, base.css),
 * not a secret the way SMTP credentials are.
 *
 * mail-templates/ itself is never written to — tokens are replaced in a throwaway temp copy, so
 * the sources stay pristine and a future starter update (copying mail-templates/ wholesale) stays
 * a clean diff rather than a diff-and-merge exercise against hand-edited values.
 *
 * There is no way to preview mail-templates/*.mjml directly, in a browser or in the VS Code MJML
 * extension — the source deliberately has no color/font values, only tokens, so it has nothing
 * to render correctly. The compiled placeholder/starter/app/templates/*.html this script produces
 * is the real test point; open one of those files directly in a browser. --watch rebuilds on every
 * mail-templates/ change so that file can just be left open with a browser auto-refresh
 * extension (e.g. VS Code's Live Preview) pointed at it.
 */
import { readFile, writeFile, readdir, mkdtemp, rm, cp, access } from 'node:fs/promises';
import { watch } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(ROOT, 'mail-templates');
const OUT = resolve(ROOT, 'placeholder/starter/app/templates');

const TEMPLATES = [
	{ src: 'contact/contact.mjml', out: 'contact.html' },
	{ src: 'contact/contact-reply.mjml', out: 'contact-reply.html' },
	{ src: 'contact/contact-reply.pt.mjml', out: 'contact-reply.pt.html' }, // Tier 2 only
];

/**
 * @param {string} path
 * @returns {Promise<boolean>}
 */
async function exists(path) {
	try { await access(path); return true; } catch { return false; }
}

/**
 * Derives CLIENT_PHONE_RAW from CLIENT_PHONE — strips everything but digits and a leading + —
 * rather than reading it from tokens.json, so there's one source of truth for the phone number.
 *
 * @param {Record<string, string>} values
 * @returns {Record<string, string>}
 */
function withDerivedTokens(values) {
	if (!values.CLIENT_PHONE) return values;
	return { ...values, CLIENT_PHONE_RAW: values.CLIENT_PHONE.replace(/[^\d+]/g, '') };
}

/**
 * Replaces every {{TOKEN}} occurrence across all .mjml files under a directory, in place.
 *
 * @param {string} dir
 * @param {Record<string, string>} values
 */
async function replaceTokens(dir, values) {
	const entries = await readdir(dir, { withFileTypes: true });
	for (const entry of entries) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) { await replaceTokens(path, values); continue; }
		if (!entry.name.endsWith('.mjml')) continue;
		let content = await readFile(path, 'utf8');
		for (const [key, value] of Object.entries(values)) {
			content = content.split(`{{${key}}}`).join(value);
		}
		await writeFile(path, content, 'utf8');
	}
}

/**
 * Runs the full replace-compile-guard pipeline once.
 *
 * @returns {Promise<boolean>} Whether every template compiled and build-guard passed.
 */
async function build() {
	const tokensPath = (await exists(join(SRC, 'tokens.json')))
		? join(SRC, 'tokens.json')
		: join(SRC, 'tokens.example.json');

	console.log(`Using tokens from ${tokensPath.endsWith('tokens.json') ? 'tokens.json' : 'tokens.example.json (no tokens.json yet)'}`);

	const values = withDerivedTokens(JSON.parse(await readFile(tokensPath, 'utf8')));

	const tmp = await mkdtemp(join(tmpdir(), 'mail-templates-'));
	let ok = true;
	try {
		await cp(SRC, tmp, { recursive: true });
		await replaceTokens(tmp, values);

		for (const { src, out } of TEMPLATES) {
			const srcPath = join(tmp, src);
			if (!(await exists(srcPath))) continue; // Tier 2 removed — skip, don't fail.

			// Shells out to the mjml CLI via npx rather than importing the mjml package as a
			// library, so there's nothing to `npm install`: npx resolves/caches mjml on demand.
			//
			// shell:true is required on Windows: npx resolves to npx.cmd, a batch launcher that
			// Node can only invoke through a shell. Every argument below is either a fixed literal
			// or a path this script generated itself (mkdtemp/path.join) — never user input.
			const result = spawnSync('npx', [
				'--yes', 'mjml', srcPath,
				'-o', join(OUT, out),
				'--config.allowIncludes', 'true',
				'--config.includePath', tmp,
				'--config.minify', 'true',
			], { stdio: 'inherit', shell: true });

			if (result.status !== 0) {
				ok = false;
				continue;
			}

			console.log(`Compiled ${out}`);
		}
	} finally {
		await rm(tmp, { recursive: true, force: true });
	}

	if (!ok) {
		console.error('\nCompile errors above — build-guard skipped.');
		return false;
	}

	const guard = spawnSync(process.execPath, [join(ROOT, 'mail-templates/build-guard.js'), OUT], { stdio: 'inherit' });
	return guard.status === 0;
}

const watchMode = process.argv.includes('--watch');

if (!watchMode) {
	process.exit((await build()) ? 0 : 1);
}

await build();
console.log(`\nWatching ${SRC} for changes — open placeholder/starter/app/templates/contact.html (or contact-reply.html) in a browser to preview. Ctrl+C to stop.`);

let pending = null;
watch(SRC, { recursive: true }, () => {
	clearTimeout(pending);
	pending = setTimeout(async () => {
		console.log('\nRebuilding...');
		await build();
	}, 150);
});
