import {writeFileSync, readFileSync} from 'node:fs';
import './tools/home.mjs';
import './tools/portfolio.mjs';
import './tools/pages.mjs';
import {projects} from './tools/layout.mjs';
import {origin,urlFor,documentHead,headers,resources} from './tools/public.mjs';

const out = new URL('dist/',import.meta.url);
const write = (file, text) => writeFileSync(new URL(file, out), text.trim()+'\n');
const ids = ['index','work','services','industry','studio','contact',...projects.map(p=>'work-'+p.id)];
if (new Set(ids).size !== ids.length || ids.some(id=>!/^[a-z0-9-]+$/.test(id))) {
  throw new Error('Duplicate or invalid page ID');
}
const brochure = 'gandhi-colour-lab-brochure.pdf';
const urls = [...ids.map(urlFor), origin+'/'+brochure];
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => '  <url><loc>'+url+'</loc></url>').join('\n')}
</urlset>`);
write('_headers',headers);
write('404.html', `<!doctype html>
<html lang="en-IN">
<head>
  ${documentHead('404','Page not found — Gandhi Colour Lab','Browse the portfolio or return to the studio homepage.',false)}
</head>
<body>
  <main class="shell missing-page">
    <div>
      <a class="brand" href="/"><img class="mark" alt="" src="/media/emblem.webp" width="42" height="43">Gandhi Colour Lab</a>
      <div class="eyebrow">Error 404</div>
      <h1>Page <em>not found.</em></h1>
      <p>We couldn’t find this page. Try the project gallery or return to the homepage.</p>
      <div class="action-row"><a class="button ink" href="/work"><span>Explore our work</span></a><a class="line-link" href="/">Back home</a></div>
    </div>
  </main>
</body>
</html>`);
export const releaseFiles = [
  ...ids.map(id=>id+'.html'), '404.html', '_headers', 'robots.txt', 'sitemap.xml',
  ...resources, 'favicon.ico', 'favicon-48.png', 'favicon-96.png', 'apple-touch-icon.png', brochure,
  ...JSON.parse(readFileSync(new URL('tools/assets.json',import.meta.url),'utf8'))
];
console.log(`Built ${ids.length} pages including ${projects.length} projects, plus the 404 page.`);
