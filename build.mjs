import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { projects as studioProjects } from './projects.mjs';
import { archiveProjects } from './archive-projects.mjs';
import { journalItems, homeDisplay, serviceExamples, homePreviews, archiveLead, archiveJournal } from './work-journal.mjs';
import { fieldProjects, fieldStory } from './field-projects.mjs';
import { projectStory } from './project-stories.mjs';
import { homeOpening, cardEnquiry, fieldChapter, materialsChapter, letteringChapter, digitalChapter, clientBand, archiveIntro, enquiryGuide, visitChapter } from './exhibition.mjs';

import { industryPage, studioPage } from './editorial-pages.mjs';
import { servicesPage } from './services-page.mjs';
import { injectResponsiveImages } from './responsive-images.mjs';
import { buildSiteWorker, primaryOrigin, publicPagePath } from './build-site-worker.mjs';

const media = 'media/';
export const shareImage = new URL('/media/gandhi-colour-lab-share.png', 'https://gandhi-colour-lab.swidin-raman-8728.chatgpt.site');
const projects = [...fieldProjects, ...studioProjects, ...archiveProjects];
const directory = [...journalItems.map(p => ({...p, url: 'work.html#' + p.id})), homeDisplay, ...serviceExamples, ...projects];
const briefPresets = [...directory.map(({name, service}) => ({name, service})), cardEnquiry];
const byId = Object.fromEntries(directory.map(p => [p.id, p]));
const map = 'https://www.google.com/maps/search/?api=1&query=Gandhi+Colour+Lab+Shree+Complex+Narali+Baug+Phaltan+415523';
const esc = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const serviceRows = readFileSync(new URL('services.html', import.meta.url), 'utf8');
const serviceOptions = [...serviceRows.matchAll(/data-service="([^"]+)"/g)].map(match => match[1]);
const detailUrl = p => p.url || 'work-' + p.id + '.html';
const scripts = ['site.js', 'services.js'];
const styles = ['style.css', 'exhibition.css', 'editions.css', 'archive-directory.css', 'motion.css',
  'services-page.css', 'editorial-pages.css', 'project-stories.css', 'ribbon-press.css'];
const integrity = Object.fromEntries([...scripts, ...styles].map(name => {
  const bytes = readFileSync(new URL('dist/' + name, import.meta.url));
  return [name, 'sha384-' + createHash('sha384').update(bytes).digest('base64')];
}));
function pagePolicy(page) {
  const pageScripts = page === 'services.html' ? scripts : ['site.js'];
  return [
    "default-src 'none'",
    'script-src ' + pageScripts.map(name => "'" + integrity[name] + "'").join(' '),
    "script-src-attr 'none'", "style-src 'self'", "style-src-attr 'none'", "img-src 'self'",
    "font-src 'self'", "media-src 'self'", "connect-src 'none'", "object-src 'none'", "base-uri 'none'",
    page === 'contact.html'
      ? "form-action https://wa.me/918686467575 https://api.whatsapp.com https://web.whatsapp.com https://www.whatsapp.com"
      : "form-action 'none'",
    "require-trusted-types-for 'script'", "trusted-types 'none'"
  ].join('; ');
}

function head(title, description, priorityImage = '', extraCss = '', theme = '#f9f8f4') {
  return `<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="theme-color" content="${theme}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${shareImage.href}"><meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Gandhi Colour Lab’s magenta G and flower emblem above the studio name on white.">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${shareImage.href}"><meta name="twitter:image:alt" content="Gandhi Colour Lab logo on white">
<link rel="icon" href="favicon.ico" type="image/vnd.microsoft.icon" sizes="16x16 24x24 32x32 48x48 64x64 128x128 256x256">
<link rel="icon" href="favicon-48.png" type="image/png" sizes="48x48">
<link rel="apple-touch-icon" href="apple-touch-icon.png" sizes="180x180">
<link rel="preload" href="fonts/instrument-serif.woff2" as="font" type="font/woff2" crossorigin>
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
  return `<header class="site-header${active ? '' : ' cover-header'}"><div class="shell header-inner">${brand('index.html')}
  <nav class="desktop-nav" aria-label="Main navigation">${links}</nav>
  <a class="button header-cta" href="contact.html" ${active === 'contact' ? 'aria-current="page"' : ''}><span class="cta-wide">Start a project</span><span class="cta-small">Enquire</span></a>
  <button type="button" class="menu-toggle" hidden aria-controls="mobile-menu" aria-expanded="false" aria-label="Open navigation"><span></span><span></span></button></div>
  <nav class="mobile-menu" id="mobile-menu" aria-label="Mobile navigation" hidden>${links}<a href="contact.html"${active === 'contact' ? ' aria-current="page"' : ''}>Start a project</a></nav><noscript><nav class="noscript-menu shell" aria-label="Site navigation">${links}<a href="contact.html">Contact</a></nav></noscript></header>`;
}
const footer = `<footer class="studio-footer"><div class="shell">
  <div class="footer-layout">
    <div class="footer-address">${brand('index.html')}
      <address>Shree Complex, Narali Baug<br>Phaltan, Satara, Maharashtra 415523</address>
      <a class="footer-directions" href="${map}" target="_blank" rel="noopener noreferrer">Get directions</a>
    </div>
    <div class="footer-group"><h2>Get in touch</h2><a href="tel:+918686467575">+91 86864 67575</a><a href="mailto:gclphaltan@gmail.com">gclphaltan@gmail.com</a></div>
    <nav class="footer-group footer-navigation" aria-label="Footer navigation"><h2>Explore</h2><div>${navigation.map(([url, label]) => `<a href="${url}.html">${label}</a>`).join('')}<a href="contact.html">Contact</a></div></nav>
  </div>
  <div class="footer-rights"><small>© 2026 Gandhi Colour Lab. All rights reserved.</small><a href="#top">Back to top</a></div>
  </div></footer>`;
const groupNames = ['All work', ...new Set(directory.map(project => project.category))];
function previewCard({id, image, alt, width, height, caption}, index) {
  const p = byId[id];
  return `<article class="catalogue-piece${index === 0 ? ' catalogue-lead' : ''}">
    <a href="${detailUrl(p)}" aria-labelledby="selected-${p.id}">
      <div class="catalogue-photo"><img src="${media + image}" width="${width}" height="${height}" alt="${esc(alt)}" loading="lazy" decoding="async"></div>
      <div class="catalogue-caption"><p class="catalogue-medium">${esc(p.type)}</p><h3 id="selected-${p.id}">${esc(p.name)}</h3><p>${esc(caption)}</p></div>
    </a></article>`;
}
function projectIndex(items) {
  return items.map(p => `<article class="work-card index-entry" data-project="${p.id}" data-category="${esc(p.category)}"><a href="${detailUrl(p)}"><div><p class="card-type">${esc(p.type)}</p><h3>${esc(p.name)}</h3></div></a></article>`).join('');
}
function projectDirectoryTools() {
  const groups = groupNames.map((name, index) => ({
    name: esc(name),
    count: index === 0 ? directory.length : directory.filter(project => project.category === name).length,
  }));
  const buttons = groups.map(({name, count}, i) => `<button type="button" data-filter="${name}" aria-pressed="${i === 0}" aria-controls="project-results">${name} <span>${count}</span></button>`).join('');
  const options = groups.map(({name, count}) => `<option value="${name}">${name} (${count})</option>`).join('');
  return `<div class="archive-tools" id="archive-tools" hidden>
    <label class="archive-search" for="project-search">Search projects<input id="project-search" type="search" placeholder="e.g. signage, RKC or miniatures" autocomplete="off" aria-controls="project-results"></label>
    <label class="archive-category" for="project-category">Category<select id="project-category" aria-controls="project-results">${options}</select></label>
    <div class="filter-bar" role="group" aria-label="Filter portfolio projects">${buttons}</div>
  </div>`;
}
const renderedPages = new Map();
function write(name, html) {
  const canonical = primaryOrigin + publicPagePath(name);
  const checked = html.replace('<meta charset="utf-8">', '<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="' + pagePolicy(name) + '">')
    .replace('</head>', `<link rel="canonical" href="${canonical}"><meta property="og:url" content="${canonical}"></head>`)
    .replace(/(<script src|<link rel="stylesheet" href)="([^"]+)"/g, (_, tag, asset) => {
      if (!Object.hasOwn(integrity, asset)) throw new Error('Unknown script or stylesheet: ' + asset);
      return tag + '="' + asset + '" integrity="' + integrity[asset] + '"';
    });
  renderedPages.set(name, injectResponsiveImages(checked));
}

write('index.html', head('Gandhi Colour Lab — Custom Print, Signage & 3D Printing in Phaltan', 'Explore photographic prints, signage, fabrication and 3D printing from our Phaltan studio. Enquire about AI workflow automation for your business.', '', 'ribbon-press.css', '#103d30') + `
<div id="top"></div>${header()}
<main id="main" class="home-page">
${homeOpening()}
<section id="selected" class="home-catalogue" aria-labelledby="catalogue-title"><div class="shell">
<div class="catalogue-heading"><h2 id="catalogue-title">Selected <em>work.</em></h2><a href="work.html#all-projects">Browse all ${directory.length} projects</a></div>
<div class="catalogue-spread">${homePreviews.map(previewCard).join('')}</div>
</div></section>
${fieldChapter()}
${clientBand()}
<section id="services" class="home-service-index" aria-labelledby="home-services-title"><div class="shell">
  <div class="home-service-heading"><h2 id="home-services-title">Enquire by <em>service.</em></h2>
    <p>Choose the work you have in mind to open a project brief.</p>
    <a class="text-link" href="services.html#directory">See what each service includes</a>
  </div>
  <ul class="home-service-links">${serviceOptions.map(service => {
    const value = service.replaceAll('&amp;', '&');
    const name = value === 'AI for organisations' ? 'AI workflow automation' : value;
    return `<li><a href="contact.html?service=${encodeURIComponent(value)}">${esc(name)}</a></li>`;
  }).join('')}</ul>
</div></section>
${materialsChapter()}
${letteringChapter()}
${digitalChapter()}
<div class="home-close"><div class="shell">
  <section id="people" aria-labelledby="home-people-title">
    <h2 id="home-people-title">Our Phaltan <em>studio.</em></h2>
    <p>Gandhi Colour Lab opened in 1998. Meet CEO Swidin Ramanlal Gandhi, CFO Ramanlal Jivraj Gandhi and the team behind the work.</p>
    <div class="home-close-links"><a class="text-link" href="studio.html#leadership">Meet the leadership</a><a class="text-link" href="studio.html#visit">Visit the studio</a></div>
  </section>
  <section id="enquire" aria-labelledby="home-enquire-title">
    <h2 id="home-enquire-title">Start a <em>project.</em></h2>
    <p>Tell us what you need, where it will be used and when you need it. You can review your brief in WhatsApp before sending it to the studio.</p>
    <div class="home-close-links"><a class="button" href="contact.html">Write a project brief</a><a class="text-link" href="tel:+918686467575">Call the studio</a></div>
  </section>
</div></div></main>${footer}</body></html>`);

function renderPage(name, title, description, body, image = '', extraCss = '') {
  write(name + '.html', head(title + ' — Gandhi Colour Lab', description, image, extraCss) + '<div id="top"></div>' + header(name) + body + footer + '</body></html>');
}
renderPage('work', 'Our Work', 'Browse studio projects in signage, workplace graphics, print, framing, personalised gifts and hand-painted 3D miniatures.', `
<main id="main" class="portfolio-page archive-page">
<div class="archive-opening"><div class="shell archive-opening-grid">${archiveIntro()}${archiveLead(journalItems[0])}</div></div>
<section id="all-projects" class="shell archive-index" aria-labelledby="index-title"><div class="directory-heading"><h2 id="index-title">Project <em>index.</em></h2><a class="text-link" href="#photo-journal">View the photo journal</a></div>
${projectDirectoryTools()}<p id="filter-status" class="archive-result-count" aria-live="polite">${directory.length} projects</p>
<div id="project-results" class="project-directory">${projectIndex(directory)}</div>
<div id="project-empty" class="archive-empty" hidden><h3>No matching projects</h3><p>Try a different project name or category.</p><button class="text-link" id="project-reset" type="button">Show all projects</button></div></section>
${archiveJournal(journalItems.slice(1))}
<section class="home-brief"><div class="shell"><h2>Looking for a <em>particular finish?</em></h2><a class="button" href="services.html#directory">Browse the services</a></div></section></main>`, journalItems[0].image);

renderPage('services', 'Studio Services', 'Explore printing, signage, fabrication, 3D printing and AI workflow automation for business enquiries, documents and reporting at Gandhi Colour Lab in Phaltan.', servicesPage(serviceRows), '', 'services-page.css');
renderPage('industry', 'For Industry', 'Industrial signage, workplace graphics and custom print for Jakson and Tube Investments of India, and Cummins projects through its vendors.', industryPage(), 'industry-ti-pylon.webp', 'editorial-pages.css');
renderPage('studio', 'The Phaltan Studio', 'Meet the Gandhi Colour Lab team and visit the studio in Phaltan, Maharashtra, established in 1998.', studioPage(), 'official-team.webp', 'editorial-pages.css');

renderPage('contact', 'Start a Project', 'Contact Gandhi Colour Lab in Phaltan for a custom project. Share a brief on WhatsApp, phone the studio or send an email.', `
<main id="main" class="contact-page"><div class="shell contact-opening"><div class="enquire-grid"><div class="enquire-copy">
<p class="eyebrow"><span class="rule"></span>Gandhi Colour Lab · Phaltan</p><h1>Start a <em>project.</em></h1>
<p>Tell us what you have in mind. A few lines about the piece, the site or the workflow are enough to start a conversation with the studio.</p></div>
<form class="enquiry-form" id="brief-form" data-project-presets="${esc(JSON.stringify(briefPresets))}" action="https://wa.me/918686467575" method="get" target="_blank" rel="noopener noreferrer">
<h2>Your project brief</h2><label for="service-choice">Service <small>(optional)</small></label><select id="service-choice"><option value="">Choose a service</option>${serviceOptions.map(s => s === 'AI for organisations' ? '<option value="AI for organisations">AI workflow automation</option>' : `<option>${s}</option>`).join('')}<option>Corporate or industrial project</option><option>Something else</option></select>
<label for="brief" id="brief-label">Project details</label><p id="brief-hint">Describe what you need and include a size, quantity or date if you know it.</p><textarea id="brief" name="text" rows="4" required maxlength="2000" aria-describedby="brief-hint"></textarea>
<p id="brief-error" hidden>Add a few words about your project to continue.</p>
<button class="button" type="submit">Continue on WhatsApp</button><p class="handoff-note">Review your draft and attach any reference photos in WhatsApp before sending.</p>
</form><nav class="contact-channels" aria-label="Contact the studio directly">
<a href="tel:+918686467575"><span>Call the studio</span><strong>+91 86864 67575</strong></a>
<a href="mailto:gclphaltan@gmail.com"><span>Email</span><strong>gclphaltan@gmail.com</strong></a>
<a href="#visit-studio"><span>Visit</span><strong>Phaltan studio &amp; directions</strong></a>
</nav></div></div>${enquiryGuide()}${visitChapter(map)}</main>`);

for (const [index, p] of projects.entries()) {
  const next = projects[(index + 1) % projects.length];
  const previous = projects[(index + projects.length - 1) % projects.length];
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
  <nav class="project-trail" aria-label="Portfolio navigation"><a class="back-link" href="work.html#all-projects">All projects</a><span aria-hidden="true">/</span><a href="work.html?category=${encodeURIComponent(p.category)}#all-projects">${esc(p.category)}</a></nav>
  <div class="detail-heading"><p class="eyebrow"><span class="rule"></span>${esc(p.type)}</p><h1>${esc(p.name)}<em>.</em></h1></div>
  <div class="detail-layout"><div class="detail-gallery">${detailImages}</div><aside><h2>The project</h2><p>${esc(p.intro)}</p>
  <h2>Make it yours</h2><p>${esc(p.custom)}</p>
  <a class="button" href="contact.html?service=${encodeURIComponent(p.service)}&amp;project=${encodeURIComponent(p.name)}">Discuss a similar project</a></aside></div>
  ${projectStory(p) || fieldStory(p)}
  <section class="related-work" aria-labelledby="related-title"><div class="related-header"><h2 id="related-title">Related <em>projects.</em></h2><a class="text-link" href="work.html#all-projects">View all ${directory.length} projects</a></div><div class="project-directory related-directory">${projectIndex(related)}</div></section>
  <nav class="detail-next" aria-label="Previous and next project"><a rel="prev" href="${detailUrl(previous)}"><span>Previous project</span> ${esc(previous.name)}</a><a rel="next" href="${detailUrl(next)}"><span>Next project</span> ${esc(next.name)}</a></nav></main>${footer}</body></html>`);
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
buildSiteWorker(renderedPages, pagePolicy, [...scripts, ...styles]);
console.log(`Built ${renderedPages.size} pages with ${photoPlacements.size} distinct photographs and presentation images.`);
