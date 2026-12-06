import { copyFileSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { framePolicy, responseHeaders } from './site-response.mjs';

const output = fileURLToPath(new URL('./dist/', import.meta.url));
export const primaryOrigin = 'https://gandhicolourlab.com';
const brochureName = 'gandhi-colour-lab-brochure.pdf';
const types = {
  '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp', '.png': 'image/png', '.ico': 'image/vnd.microsoft.icon', '.mp4': 'video/mp4', '.woff2': 'font/woff2',
  '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
};

function listFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return listFiles(path);
    if (!entry.isFile()) throw new Error('Unexpected non-file in asset directory: ' + path);
    return [path];
  });
}

export function publicPagePath(name) {
  return name === 'index.html' ? '/' : '/' + name.slice(0, -5);
}

export function buildSiteWorker(renderedPages, pagePolicy, textNames) {
  const client = join(output, 'client');
  const server = join(output, 'server');
  mkdirSync(client, { recursive: true });
  mkdirSync(server, { recursive: true });
  const common = Object.entries(responseHeaders).map(([name, value]) => '  ' + name + ': ' + value);
  const headerRules = ['/*', ...common];

  const pages = {};
  for (const [name, html] of renderedPages) {
    const path = publicPagePath(name);
    const policy = pagePolicy(name);
    pages[path] = { html, policy };
    for (const route of [path, '/' + name]) {
      headerRules.push(route, '  Content-Security-Policy: ' + policy + '; ' + framePolicy);
    }
  }
  // Use the same canonical routes the Worker serves, including the downloadable brochure.
  const sitemapPaths = [...Object.keys(pages), '/' + brochureName];
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapPaths.map(path => '  <url><loc>' + primaryOrigin + path + '</loc></url>'),
    '</urlset>',
    '',
  ].join('\n');
  writeFileSync(join(output, 'sitemap.xml'), sitemap);
  writeFileSync(join(output, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + primaryOrigin + '/sitemap.xml\n');
  const textAssets = Object.fromEntries([...textNames, 'robots.txt', 'sitemap.xml'].map(name => ['/' + name, {
    type: types[extname(name)], body: readFileSync(join(output, name), 'utf8'),
  }]));
  const files = {};
  const rootAssets = [brochureName, 'favicon.ico', 'favicon-48.png', 'apple-touch-icon.png'];
  const sources = [...listFiles(join(output, 'media')), ...listFiles(join(output, 'fonts')), ...rootAssets.map(name => join(output, name))];
  for (const source of sources) {
    const name = relative(output, source).split(sep).join('/');
    const type = types[extname(name)];
    if (!type) throw new Error('Unexpected website asset: ' + name);
    // Keep visitor-facing paths on the Worker so asset-first hosting cannot skip its headers.
    const storageName = '_files/' + name;
    files['/' + name] = { type, storagePath: '/' + storageName };
    const target = join(client, storageName);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(source, target);
  }
  const storagePaths = new Set(Object.values(files).map(file => file.storagePath));
  for (const generated of listFiles(client)) {
    const key = '/' + relative(client, generated).split(sep).join('/');
    if (key !== '/_headers' && !storagePaths.has(key)) unlinkSync(generated);
  }
  writeFileSync(join(client, '_headers'), ['/*', ...common, '  Cross-Origin-Resource-Policy: same-origin', ''].join('\n'));
  writeFileSync(join(output, '_headers'), headerRules.join('\n') + '\n');
  const handler = readFileSync(new URL('./site-response.mjs', import.meta.url), 'utf8');
  const tables = [pages, textAssets, files].map(table => JSON.stringify(table)).join(',\n');
  writeFileSync(join(server, 'index.js'), handler + '\nexport default siteHandler(\n' + tables + '\n);\n');
}
