import { copyFileSync, cpSync, existsSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { framePolicy } from './site-response.mjs';
import { shareImage } from './build.mjs';

const root = realpathSync(fileURLToPath(new URL('./', import.meta.url)));
const dist = join(root, 'dist');
const output = join(root, 'pages-dist');
const origin = 'https://gandhicolourlab.com';
const customShareImage = new URL(shareImage.pathname, origin);

// This directory is generated afresh so retired assets never reach the next deployment.
if (existsSync(output)) {
  if (realpathSync(output) !== output) throw new Error('Unexpected Pages output path: ' + output);
  rmSync(output, { recursive: true, force: true, maxRetries: 3 });
}
// The main build keeps only its approved public images, fonts, icons and brochure here.
cpSync(join(dist, 'client', '_files'), output, { recursive: true });
const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
const stylesAndScripts = new Set();
const customSitemap = sitemap.replace(/<loc>([^<]+)<\/loc>/g, (_, address) => {
  const path = new URL(address).pathname;
  const canonical = origin + path;
  if (path.endsWith('.pdf')) return `<loc>${canonical}</loc>`;

  const file = path === '/' ? 'index.html' : path.slice(1) + '.html';
  const html = readFileSync(join(dist, file), 'utf8');
  for (const [, name] of html.matchAll(/<(?:link rel="stylesheet" href|script src)="([a-z0-9-]+\.(?:css|js))"/g)) {
    stylesAndScripts.add(name);
  }
  const pageInfo = `<link rel="canonical" href="${canonical}"><meta property="og:url" content="${canonical}">`;
  writeFileSync(join(output, file), html.replaceAll(shareImage.href, customShareImage.href).replace('</head>', pageInfo + '</head>'));
  return `<loc>${canonical}</loc>`;
});
for (const name of stylesAndScripts) copyFileSync(join(dist, name), join(output, name));
writeFileSync(join(output, 'sitemap.xml'), customSitemap);
writeFileSync(join(output, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
const headers = readFileSync(join(dist, '_headers'), 'utf8').replaceAll(framePolicy, "frame-ancestors 'self'");
writeFileSync(join(output, '_headers'), headers);
writeFileSync(join(output, '404.html'), `<!doctype html><html lang="en-IN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'">
<title>Page not found | Gandhi Colour Lab</title><link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/style.css">
</head><body><main class="shell"><h1>Page not found</h1><p>You can browse the studio’s projects or return to the homepage.</p>
<p><a class="text-link" href="/work">Explore our work</a></p><p><a class="text-link" href="/">Gandhi Colour Lab home</a></p></main></body></html>\n`);
console.log(`Cloudflare Pages export ready in ${output}`);
