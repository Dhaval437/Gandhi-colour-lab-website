import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { projects as studioProjects } from './projects.mjs';
import { archiveProjects } from './archive-projects.mjs';
import { journalItems, homeDisplay, serviceExamples, homePreviews, archiveLead, archiveJournal } from './work-journal.mjs';
import { fieldProjects, fieldStory } from './field-projects.mjs';
import { projectStory } from './project-stories.mjs';
import { homeOpening, fieldChapter, materialsChapter, letteringChapter, digitalChapter, clientBand, archiveIntro, enquiryGuide, visitChapter } from './exhibition.mjs';

import { industryPage, studioPage } from './editorial-pages.mjs';
import { servicesPage } from './services-page.mjs';
import { injectResponsiveImages } from './responsive-images.mjs';

const media = 'media/';
const projects = [...fieldProjects, ...studioProjects, ...archiveProjects];
const directory = [...journalItems.map(p => ({...p, url: 'work.html#' + p.id})), homeDisplay, ...serviceExamples, ...projects];
const byId = Object.fromEntries(directory.map(p => [p.id, p]));
const map = 'https://www.google.com/maps/search/?api=1&query=Gandhi+Colour+Lab+Shree+Complex+Narali+Baug+Phaltan+415523';
const esc = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const serviceRows = readFileSync(new URL('services.html', import.meta.url), 'utf8');
const serviceOptions = [...serviceRows.matchAll(/data-service="([^"]+)"/g)].map(match => match[1]);
const detailUrl = p => p.url || 'work-' + p.id + '.html';
const scripts = ['site.js', 'services.js'];
const integrity = Object.fromEntries(scripts.map(name => {
  const bytes = readFileSync(new URL('dist/' + name, import.meta.url));
  return [name, 'sha384-' + createHash('sha384').update(bytes).digest('base64')];
}));
const contentPolicy = [
  "default-src 'none'",
  'script-src ' + Object.values(integrity).map(hash => "'" + hash + "'").join(' '),
  "script-src-attr 'none'", "style-src 'self'", "style-src-attr 'none'", "img-src 'self'",
  "font-src 'self'", "media-src 'self'", "connect-src 'none'", "object-src 'none'", "base-uri 'none'",
  "form-action https://wa.me/918686467575 https://api.whatsapp.com https://web.whatsapp.com https://www.whatsapp.com",
  "require-trusted-types-for 'script'", "trusted-types 'none'"
].join('; ');

function head(title, description, priorityImage = '', extraCss = '') {
  return `<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${contentPolicy}"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="theme-color" content="#f9f8f4">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<link rel="icon" href="media/emblem.webp"><link rel="preload" href="fonts/instrument-serif.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/dm-sans.woff2" as="font" type="font/woff2" crossorigin>
${priorityImage ? '<link rel="preload" as="image" href="media/' + priorityImage + '">' : ''}
<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="exhibition.css">${extraCss ? '<link rel="stylesheet" href="' + extraCss + '">' : ''}<link rel="stylesheet" href="editions.css"><link rel="stylesheet" href="archive-directory.css"><link rel="stylesheet" href="motion.css"><script src="site.js" defer></script></head><body>
<a class="skip" href="#main">Skip to content</a>`;
}
function brand(home) {
  return `<a class="brand" href="${home}" aria-label="Gandhi Colour Lab home"><span class="brand-mark"><img src="media/emblem.webp" width="39" height="40" alt=""></span><span>Gandhi <strong>Colour Lab</strong></span></a>`;
}
const navigation = [['work','Our work'],['services','Services'],['industry','For industry'],['studio','The studio']];
function header(active = '') {
  const links = navigation.map(([url, label]) => `<a href="${url}.html" ${active === url ? 'aria-current="page"' : ''}>${label}</a>`).join('');
  return `<header class="site-header"><div class="shell header-inner">${brand('index.html')}
  <nav class="desktop-nav" aria-label="Main navigation">${links}</nav>
  <a class="button header-cta" href="contact.html" ${active === 'contact' ? 'aria-current="page"' : ''}><span class="cta-wide">Start a project</span><span class="cta-small">Enquire</span></a>
  <button type="button" class="menu-toggle" hidden aria-controls="mobile-menu" aria-expanded="false" aria-label="Open navigation"><span></span><span></span></button></div>
  <nav class="mobile-menu" id="mobile-menu" aria-label="Mobile navigation" hidden>${links}<a href="contact.html">Start a project</a></nav><noscript><nav class="noscript-menu shell" aria-label="Site navigation">${links}<a href="contact.html">Contact</a></nav></noscript></header>`;
}
const footer = `<footer class="site-footer"><div class="shell footer-wrap"><a href="index.html" aria-label="Gandhi Colour Lab home"><img class="footer-logo" src="media/logo.webp" width="76" height="68" alt="Gandhi Colour Lab"></a><div class="footer-contact"><a href="tel:+918686467575">+91 86864 67575</a><a href="mailto:gclphaltan@gmail.com">gclphaltan@gmail.com</a><span>Phaltan, Maharashtra</span></div><nav aria-label="Footer navigation"><a href="work.html">Our work</a><a href="services.html">Services</a><a href="industry.html">For industry</a><a href="studio.html">The studio</a><a href="contact.html">Contact</a></nav></div><div class="shell rights-line"><p>© 2026 Gandhi Colour Lab. All rights reserved.</p><a href="#top">Back to top</a></div></footer>`;
const groupNames = ['All work', ...new Set(directory.map(project => project.category))];
function previewCard({id, image, alt}) {
  const p = byId[id];
  return `<article class="work-card"><a href="${detailUrl(p)}" aria-label="View ${esc(p.name)}"><div class="work-img"><img src="${media + image}" alt="${esc(alt)}" loading="lazy" decoding="async"><span class="view-project">View project</span></div><div class="card-line"><div><p class="card-type">${esc(p.type)}</p><h3>${esc(p.name)}</h3></div><span class="project-plus" aria-hidden="true">+</span></div></a></article>`;
}
function projectIndex(items) {
  return items.map(p => `<article class="work-card index-entry" data-project="${p.id}" data-category="${esc(p.category)}"><a href="${detailUrl(p)}"><div><p class="card-type">${esc(p.type)}</p><h3>${esc(p.name)}</h3></div><span aria-hidden="true" class="index-action">View work</span></a></article>`).join('');
}
const projectFilters = groupNames.map((group, i) => `<button type="button" data-filter="${esc(group)}" aria-pressed="${i === 0}">${esc(group)}</button>`).join('');
const renderedPages = new Map();
function write(name, html) {
  const checked = html.replace(/<script src="([^"]+)"/g, (_, src) => {
    if (!integrity[src]) throw new Error('Unexpected executable asset: ' + src);
    return '<script integrity="' + integrity[src] + '" src="' + src + '"';
  });
  renderedPages.set(name, injectResponsiveImages(checked));
}
writeFileSync(new URL('dist/_headers', import.meta.url), [
  '/*',
  '  Content-Security-Policy: ' + contentPolicy + "; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com",
  '  X-Content-Type-Options: nosniff',
  '  Referrer-Policy: no-referrer',
  '  Strict-Transport-Security: max-age=31536000',
  '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()'
].join('\n') + '\n');

write('index.html', head('Gandhi Colour Lab — Custom Print, Signage & 3D Printing in Phaltan', 'Explore photographic prints, signage, fabrication and 3D printing from our Phaltan studio. Enquire about AI workflow automation for your business.', 'workshop-reflective-cutter.webp') + `
<div id="top"></div>${header()}
<main id="main">
${homeOpening()}
<section id="selected" class="portfolio x-section"><div class="shell">
<div class="section-heading"><div><p class="eyebrow"><span class="rule"></span>The portfolio</p><h2>Selected <em>work.</em></h2></div>
<p>Raised butterfly wings on a wall, copper-coloured figures on the workbench and RKC signage at the roadside.</p></div>
<div class="work-grid home-work">${homePreviews.map(previewCard).join('')}</div><a class="text-link all-projects" href="work.html#all-projects">Browse all ${directory.length} projects</a>
</div></section>
${fieldChapter()}
${materialsChapter()}
${letteringChapter()}
${digitalChapter()}
${clientBand()}
<section id="people" class="home-people x-section"><div class="shell people-split"><div><p class="eyebrow"><span class="rule"></span>Our people</p><h2>A colour lab<br><em>in Phaltan.</em></h2></div><div class="people-intro"><p>Gandhi Colour Lab opened in 1998. Meet the people behind the photographic prints, shop signs and custom pieces that leave our studio today.</p><a class="text-link" href="studio.html#leadership">Meet the studio leadership</a><a class="text-link" href="studio.html">Step inside the lab</a></div></div></section>
<section class="home-brief"><div class="shell"><h2>Have a project in <em>mind?</em></h2><a class="button" href="contact.html">Start a project</a></div></section></main>${footer}</body></html>`);

function renderPage(name, title, description, body, image = '', extraCss = '') {
  write(name + '.html', head(title + ' — Gandhi Colour Lab', description, image, extraCss) + '<div id="top"></div>' + header(name) + body + footer + '</body></html>');
}
renderPage('work', 'Our Work', 'Browse studio projects in signage, workplace graphics, print, framing, personalised gifts and hand-painted 3D miniatures.', `
<main id="main" class="portfolio-page archive-page">
${archiveIntro()}
${archiveLead(journalItems[0])}
${archiveJournal(journalItems.slice(1))}
<section id="all-projects" class="shell archive-index"><div class="directory-heading"><div><p class="eyebrow"><span class="rule"></span>Project index</p><h2>All <em>projects.</em></h2></div><p>Browse by kind of work. Each title opens its photographs and project notes.</p></div><div class="filter-bar" hidden role="group" aria-label="Filter portfolio projects">${projectFilters}</div><p id="filter-status" class="sr-only" aria-live="polite"></p>
<div class="project-directory">${projectIndex(directory)}</div></section>
<section class="home-brief"><div class="shell"><h2>Looking for a <em>particular finish?</em></h2><a class="button" href="services.html#directory">Browse the services</a></div></section></main>`, journalItems[0].image);

renderPage('services', 'Studio Services', 'Explore printing, signage, fabrication, 3D printing and AI workflow automation for business enquiries, documents and reporting at Gandhi Colour Lab in Phaltan.', servicesPage(serviceRows), '', 'services-page.css');
renderPage('industry', 'For Industry', 'Industrial signage, workplace graphics and custom print for Jakson and Tube Investments of India, and Cummins projects through its vendors.', industryPage(), 'industry-ti-pylon.webp', 'editorial-pages.css');
renderPage('studio', 'The Phaltan Studio', 'Meet the Gandhi Colour Lab team and visit the studio in Phaltan, Maharashtra, established in 1998.', studioPage(), 'official-team.webp', 'editorial-pages.css');

renderPage('contact', 'Start a Project', 'Contact Gandhi Colour Lab in Phaltan for a custom project. Share a brief on WhatsApp, phone the studio or send an email.', `
<main id="main" class="contact-page"><div class="shell contact-opening"><div class="enquire-grid"><div class="enquire-copy">
<p class="eyebrow"><span class="rule"></span>Project enquiries</p><h1>What do you<br>have in <em>mind?</em></h1>
<p>For print and fabrication, tell us what you’re making. For business automation, describe a task your team repeats and what you’d like to happen next.</p>
<div class="contact-lines"><a href="tel:+918686467575">+91 86864 67575</a><a href="mailto:gclphaltan@gmail.com">gclphaltan@gmail.com</a>
<address>Shree Complex, Narali Baug<br>Phaltan, Dist. Satara, Maharashtra 415523</address><a class="text-link" href="${map}" target="_blank" rel="noopener">Get directions</a></div></div>
<form class="enquiry-form" id="brief-form" data-project-presets="${esc(JSON.stringify(directory.map(({name, service}) => ({name, service}))))}" action="https://wa.me/918686467575" method="get" target="_blank" rel="noopener noreferrer">
<h2>Your project brief</h2><label for="service-choice">I’m interested in</label><select id="service-choice"><option value="">Choose a service</option>${serviceOptions.map(s => s === 'AI for organisations' ? '<option value="AI for organisations">AI workflow automation for businesses</option>' : `<option>${s}</option>`).join('')}<option>Corporate or industrial project</option><option>Something else</option></select>
<label for="brief" id="brief-label">A little about your project</label><textarea id="brief" name="text" rows="4" required maxlength="2000" placeholder="What would you like us to make or help you with?"></textarea>
<button class="button" type="submit">Continue on WhatsApp</button><p>WhatsApp opens with your brief. You can review it and attach photos before sending.</p>
</form></div></div>${enquiryGuide()}${visitChapter(map)}</main>`);

for (const [index, p] of projects.entries()) {
  const next = projects[(index + 1) % projects.length];
  const rotated = [...directory.slice(index + 1), ...directory.slice(0, index + 1)];
  const peers = rotated.filter(candidate => candidate.id !== p.id && candidate.id !== next.id);
  const related = [...peers.filter(candidate => candidate.category === p.category), ...peers.filter(candidate => candidate.category !== p.category)].slice(0, 2);
  const detailImages = p.gallery.map(([src, title, alt], i) => {
    if (i === 0 && p.cover.startsWith('feature-')) {
      const caption = title + ' · Original studio photograph';
      return `<figure class="detail-photo comparison">
      <div class="display-switch" data-display-switch role="group" aria-label="Choose project photograph" hidden>
      <button type="button" aria-pressed="true" data-image="${src}" data-alt="${esc(alt)}" data-caption="${esc(caption)}">Original photograph</button>
      <button type="button" aria-pressed="false" data-image="${p.cover}" data-alt="${esc(p.alt)}" data-caption="Digitally restaged from the studio photograph">Studio presentation</button></div>
      <div class="comparison-image"><img id="project-feature" src="media/${src}" alt="${esc(alt)}" fetchpriority="high"></div><figcaption id="project-feature-caption" aria-live="polite">${esc(caption)}</figcaption></figure>`;
    }
    return `<figure class="detail-photo"><img src="media/${src}" alt="${esc(alt)}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}><figcaption>${esc(title)} <span>· ${esc(p.galleryCredit || 'Studio photograph')}</span></figcaption></figure>`;
  }).join('');
  write(detailUrl(p), head(p.name + ' — Gandhi Colour Lab', p.intro, p.gallery[0][0], 'project-stories.css') + `
  <div id="top"></div>${header("work")}<main id="main" class="detail-main shell">
  <a class="back-link" href="work.html">All projects</a>
  <div class="detail-heading"><p class="eyebrow"><span class="rule"></span>${esc(p.type)}</p><h1>${esc(p.name)}<em>.</em></h1></div>
  <div class="detail-layout"><div class="detail-gallery">${detailImages}</div><aside><h2>The project</h2><p>${esc(p.intro)}</p>
  <h2>Make it yours</h2><p>${esc(p.custom)}</p>
  <a class="button" href="contact.html?service=${encodeURIComponent(p.service)}&amp;project=${encodeURIComponent(p.name)}">Discuss a similar project</a></aside></div>
  ${projectStory(p) || fieldStory(p)}
  <section class="related-work" aria-labelledby="related-title"><div class="related-header"><h2 id="related-title">More from <em>the studio.</em></h2><a class="text-link" href="work.html#all-projects">Visit the archive</a></div><div class="project-directory related-directory">${projectIndex(related)}</div></section>
  <div class="detail-next"><a class="text-link" href="work.html">Back to our work</a><a href="${detailUrl(next)}"><span>Next project</span> ${esc(next.name)}</a></div></main>${footer}</body></html>`);
}

// A responsive rendition or a visitor-selected comparison is one viewing position.
// Keep actual photographs exclusive to one position throughout the public-facing build.
const photoPlacements = new Map();
for (const [page, html] of renderedPages) {
  const main = html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] || '';
  const photos = Array.from(main.matchAll(/<(?:img|video)\b[^>]*>/gi), ([tag]) =>
    tag.match(/\s(?:src|poster)="media\/([^"]+\.(?:webp|png|jpe?g))"/i)?.[1]).filter(Boolean);
  for (const [, alternate] of main.matchAll(/aria-pressed="false" data-image="([^"]+\.(?:webp|png|jpe?g))"/g)) photos.push(alternate);
  for (const file of photos) {
    if (photoPlacements.has(file)) throw new Error(file + ' repeats in ' + photoPlacements.get(file) + ' and ' + page);
    photoPlacements.set(file, page);
  }
}
for (const [page, html] of renderedPages) writeFileSync(new URL('dist/' + page, import.meta.url), html);
console.log(`Built ${renderedPages.size} pages with ${photoPlacements.size} distinct photographs and presentation images.`);
