#!/usr/bin/env node
// Publish design previews to https://<slug>.preview.palacefacet.com. See README.md here.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.dirname(here);
const BUCKET = 'palacefacet-branded-previews-316805060762-us-east-2';
const PROFILE = process.env.AWS_PROFILE || 'site-builds';
const DOMAIN = 'preview.palacefacet.com';
const OLD_BASE = 'https://twistedtolerancelabs.github.io/Site-Builds/';
const TEXT = /\.(html|css|js|mjs|json|svg|txt|xml|webmanifest)$/i;

const address = slug => `https://${slug}.${DOMAIN}/`;
const aws = args => run('aws', [...args, '--profile', PROFILE, '--region', 'us-east-2'], { maxBuffer: 1 << 26 });

function files(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(item => {
    if (item.isSymbolicLink()) throw Error(`${path.join(dir, item.name)}: remove symbolic links`);
    if (item.name.startsWith('.')) return [];
    const full = path.join(dir, item.name);
    return item.isDirectory() ? files(full, base) : [path.relative(base, full)];
  });
}

// Copy one preview to a staging folder, check it, and point its share tags at the new address.
function stage(slug, source, root) {
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(slug)) throw Error(`${slug}: use lowercase letters, digits and hyphens`);
  if (!fs.existsSync(path.join(source, 'index.html'))) throw Error(`${slug}: no index.html in ${source}`);
  const out = path.join(root, slug);
  const list = files(source);
  for (const rel of list) {
    const to = path.join(out, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    if (!TEXT.test(rel)) { fs.copyFileSync(path.join(source, rel), to); continue; }
    const body = fs.readFileSync(path.join(source, rel), 'utf8').replaceAll(`${OLD_BASE}${slug}/`, address(slug));
    if (/\.html$/i.test(rel)) {
      if (!/<meta\b[^>]*\bnoindex\b/i.test(body)) throw Error(`${slug}/${rel}: missing the noindex tag`);
      const dir = path.posix.dirname(rel.split(path.sep).join('/'));
      for (const [, link] of body.matchAll(/\s(?:src|href)=["']([^"'#?]+)/g)) {
        if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(link) || /[${}<>+]/.test(link)) continue;
        let target = path.join(source, link.startsWith('/') ? '.' : dir, decodeURIComponent(link));
        if (link.endsWith('/')) target = path.join(target, 'index.html');
        if (!fs.existsSync(target)) throw Error(`${slug}/${rel}: missing file ${link}`);
      }
    }
    fs.writeFileSync(to, body);
  }
  return out;
}

async function upload(slug, dir) {
  const to = `s3://${BUCKET}/${slug}/`;
  const text = ['*.html', '*.css', '*.js', '*.mjs', '*.json', '*.svg', '*.txt', '*.xml', '*.webmanifest'];
  // Assets first, pages second, stale files last, so a visitor never gets a half-published page.
  await aws(['s3', 'cp', dir, to, '--recursive', '--only-show-errors', '--cache-control', 'public,max-age=3600',
    ...text.flatMap(t => ['--exclude', t])]);
  await aws(['s3', 'cp', dir, to, '--recursive', '--only-show-errors', '--cache-control', 'public,max-age=60',
    '--exclude', '*', ...text.flatMap(t => ['--include', t])]);
  await aws(['s3', 'sync', dir, to, '--delete', '--size-only', '--only-show-errors']);
}

async function check(slug) {
  const res = await fetch(address(slug), { redirect: 'manual' });
  const body = await res.text();
  if (res.status !== 200) throw Error(`${address(slug)} answered ${res.status}`);
  if (!/noindex/i.test(res.headers.get('x-robots-tag') || '')) throw Error(`${address(slug)} is missing the noindex header`);
  if (!body.includes('</html>')) throw Error(`${address(slug)} returned an incomplete page`);
}

async function each(items, limit, work) {
  const failed = [], queue = [...items];
  await Promise.all(Array.from({ length: limit }, async () => {
    for (let item; (item = queue.shift());) {
      try { await work(item); } catch (error) { failed.push(`${item}: ${(error.stderr || error.message).trim()}`); }
    }
  }));
  return failed;
}

const [command, ...args] = process.argv.slice(2);
const option = name => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const flag = name => { const i = args.indexOf(name); if (i >= 0) args.splice(i, 1); return i >= 0; };
const from = option('--from'), skipCheck = flag('--no-check'), prospects = flag('--prospects');
const slugs = prospects ? fs.readFileSync(path.join(here, 'prospects.txt'), 'utf8').split(/\s+/).filter(Boolean) : args;
if (!['deploy', 'check'].includes(command) || !slugs.length || (from && slugs.length !== 1)) {
  console.error('Usage:\n  node preview-links/preview.mjs deploy <slug> [--from <folder>] [--no-check]\n' +
    '  node preview-links/preview.mjs deploy --prospects\n  node preview-links/preview.mjs check <slug>|--prospects');
  process.exit(2);
}

let failed = [];
if (command === 'deploy') {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pf-preview-'));
  try {
    // Every site is checked before anything is uploaded.
    const staged = new Map(slugs.map(s => [s, stage(s, from ? path.resolve(from) : path.join(repo, 'design-previews', s), root)]));
    failed = await each(slugs, 6, s => upload(s, staged.get(s)));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
}
if (!failed.length && !skipCheck) failed = await each(slugs, 8, check);
if (failed.length) { console.error(failed.join('\n')); process.exit(1); }
for (const slug of slugs) console.log(address(slug));
