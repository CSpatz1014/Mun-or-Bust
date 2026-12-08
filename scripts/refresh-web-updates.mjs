import {createHash} from 'node:crypto';
import {readFile, writeFile} from 'node:fs/promises';
import {REFERENCES} from '../references.js';

const organizer = 'https://moonbasechallenge.org/';
const sources = [
  ...REFERENCES.map(([, title, url]) => ({title, url})),
  {title: 'Official challenge rules', url: organizer + 'rules/'},
  {title: 'Research for Design', url: organizer + 'how-to-conduct-scholarly-research/', resources: true},
  {title: 'Communication Networks resources', url: organizer + 'communication-networks/', resources: true}
];

const entities = {amp: '&', quot: '"', apos: "'", nbsp: ' ', lt: '<', gt: '>'};
const decode = text => text.replace(/&(?:amp|quot|apos|nbsp|lt|gt|#39);/g,
  entity => entity === '&#39;' ? "'" : entities[entity.slice(1, -1)]);
const plainText = html => decode(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

function extractResources(html, base) {
  const links = new Map();
  for (const [, href, body] of html.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a\s*>/gi)) {
    let url;
    try { url = new URL(decode(href), base); } catch { continue; }
    if (url.protocol !== 'https:' || url.pathname === '/' ||
        !(url.hostname === 'nasa.gov' || url.hostname.endsWith('.nasa.gov'))) continue;
    url.hash = '';
    const title = plainText(body);
    if (title.length >= 4 && title.length <= 200 && !links.has(url.href)) links.set(url.href, {title, url: url.href});
  }
  return [...links.values()].slice(0, 20);
}

async function checkSource({title, url, resources}, previous, checkedAt) {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(18000),
      headers: {'User-Agent': 'Mun-or-Bust weekly reference checker', Accept: 'text/html'}
    });
    if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) {
      throw Error('Source returned HTTP ' + response.status + ' or a non-HTML document');
    }
    const clean = (await response.text())
      .replace(/<!--[\s\S]*?-->|<(script|style|noscript|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
    const content = clean.match(/<main\b[^>]*>([\s\S]*?)<\/main\s*>/i)?.[1]
      ?? clean.match(/<body\b[^>]*>([\s\S]*?)<\/body\s*>/i)?.[1] ?? '';
    const text = plainText(content);
    if (text.length < 100) throw Error('Source body was unexpectedly short');
    const digest = createHash('sha256').update(text).digest('hex');
    return {
      title, url, digest, lastSuccess: checkedAt,
      changedAt: previous?.digest && previous.digest !== digest ? checkedAt : previous?.changedAt ?? null,
      resources: resources ? extractResources(content, url) : []
    };
  } catch (error) {
    console.warn('Could not check %s (%s)', title, error.message);
    return {...previous, title, url, unavailable: true};
  }
}

const [previousPath, outputPath] = process.argv.slice(2);
if (!previousPath || !outputPath) throw Error('Usage: node scripts/refresh-web-updates.mjs PREVIOUS_JSON OUTPUT_JSON');
const previous = JSON.parse(await readFile(previousPath, 'utf8'));
const previousByUrl = new Map((previous.sources ?? []).map(source => [source.url, source]));
const checkedAt = new Date().toISOString();
const checked = await Promise.all(sources.map(source => checkSource(source, previousByUrl.get(source.url), checkedAt)));
const known = new Set(sources.map(source => source.url));
const resources = [];
for (const source of checked) {
  for (const resource of source.resources ?? []) {
    if (known.has(resource.url)) continue;
    known.add(resource.url);
    resources.push(resource);
  }
}
await writeFile(outputPath, JSON.stringify({checkedAt, sources: checked, resources}, null, 2) + '\n');
