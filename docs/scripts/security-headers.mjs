#!/usr/bin/env node
// Writes the docs container's security headers for nginx (DOCS_GOALS.md H2)
// after `vitepress build`. VitePress puts two small inline scripts in every
// page (the dark mode before the first paint, the Mac check); the CSP allows
// exactly those by their SHA-256 hashes and no other inline script.
//
//   node scripts/security-headers.mjs [dist] [out]

import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const dist = process.argv[2] ?? '.vitepress/dist';
const out = process.argv[3] ?? '.vitepress/nginx/security-headers.conf';

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  }));
  return nested.flat();
}

const hashes = new Set();
for (const file of await htmlFiles(dist)) {
  const html = await readFile(file, 'utf8');
  for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=/.test(attributes) || !body.trim()) continue;
    hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
}
if (hashes.size === 0) throw new Error(`no inline scripts found in ${dist}: is the site built?`);
if (hashes.size > 4) throw new Error(`${hashes.size} different inline scripts: check what VitePress puts in the pages`);

const csp = [
  "default-src 'self'",
  `script-src 'self' ${[...hashes].sort().join(' ')}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

await mkdir(dirname(out), { recursive: true });
await writeFile(out, `# written by scripts/security-headers.mjs at build time
add_header Content-Security-Policy "${csp}" always;
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
`);
console.log(`${out}: ${hashes.size} inline script hashes`);
