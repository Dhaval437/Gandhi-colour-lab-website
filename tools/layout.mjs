import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { documentHead, publicLinks, reelIntegrity } from './public.mjs';
import { studio, services } from './content.mjs';

const out = new URL('../dist/',import.meta.url);
export const projects = JSON.parse(readFileSync(new URL('work.json',import.meta.url),'utf8'));
export const project = id=>projects.find(entry=>entry.id===id);
export const esc = value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const available = name => existsSync(new URL(name,out));
export const icon = (name,cls='')=>`<i aria-hidden="true" class="icon ${cls}">${readFileSync(new URL('icons/'+name+'.svg',out),'utf8').trim()}</i>`;
export const emailLink = `<a href="mailto:${studio.email}">${studio.email}</a>`;
export const phoneLink = `<a href="tel:+918686467575">${studio.phone}</a>`;
export const directions = `<a href="${esc(studio.map)}" rel="noopener noreferrer" target="_blank" class="line-link">Get directions</a>`;
export const location = `<address>Shree Complex, Narali Baug<br>Phaltan, Satara<br>Maharashtra 415523</address>`;
export const brochure = `<a class="download" href="gandhi-colour-lab-brochure.pdf" download>${icon('Download')} Studio brochure <span>PDF</span></a>`;
export const workUrl = p => 'work-'+p.id+'.html';
export const categoryService = p => services.find(s=>s.title===p.service);
export const projectUrl = p => 'contact.html?project='+encodeURIComponent(p.id);
export const section = (name, text)=>`<div class="split-title"><h2>${name}</h2>${text}</div>`;
export const irises = '<span aria-hidden="true" class="swatches"><b></b><b></b><b></b></span>';
export const indexLabel = label=>`<span class="eyebrow">${irises}${label}</span>`;
export const plus = icon('Plus');
export const primary = (url,label,style='')=>`<a class="button ${style}" href="${esc(url)}"><span>${esc(label)}</span></a>`;
export const enquiry = (url='contact.html',label='Start a project',style='')=>`<a class="button ${style}" href="${esc(url)}"><span>${esc(label)}</span>${plus}</a>`;
const dimensions=JSON.parse(readFileSync(new URL('dimensions.json',import.meta.url),'utf8'));
export const photo = (file,alt,extra='') => {
  if (!available('media/'+file)) throw new Error('Missing photograph '+file);
  const responsive=available('media/small/'+file)?`<source media="(max-width: 560px)" srcset="media/small/${file}">`:'';
  const [width,height]=dimensions[file];
  return `<picture>${responsive}<img width="${width}" height="${height}" src="media/${file}" alt="${esc(alt)}" ${extra.includes('fetchpriority')?'':'loading="lazy"'} decoding="${extra.includes('fetchpriority')?'sync':'async'}" ${extra}></picture>`;
};
export const photoViewer = (title,count=1)=>`<dialog class="viewer" aria-label="Full photographs">
  <div class="viewer-inner">
    <div class="film-nav">
      <h2>${esc(title)}</h2>
      <div>
        ${count>1?`<span class="photo-count" aria-live="polite">01 / ${String(count).padStart(2,'0')}</span>`:''}
        <button type="button" class="circle" data-zoom aria-label="Zoom in" title="Zoom in (+)">${icon('ZoomIn')}${icon('ZoomOut')}</button>
        <button type="button" class="circle" data-dismiss aria-label="Close photograph" autofocus>${icon('X')}</button>
      </div>
    </div>
    <div class="photo-stage">
      <img class="photo-full" alt="" draggable="false">
    </div>
    <div class="film-caption">
      <span data-photo-name aria-live="polite"></span>
      ${count>1?`<div><button class="circle" type="button" data-picture="-1" aria-label="Previous photograph">${icon('ChevronLeft')}</button><button class="circle" type="button" data-picture="1" aria-label="Next photograph">${icon('ChevronRight')}</button></div>`:''}
    </div>
  </div>
</dialog>`;
export const mark = '<img class="mark" alt="" src="media/emblem.webp" width="42" height="43">';
const brandMark=`<span class="mark brand-iris" aria-hidden="true"><img class="brand-g" src="media/emblem.webp" width="376" height="384" alt=""><img class="brand-flower" src="media/emblem.webp" width="376" height="384" alt=""></span>`;
const brand = `<a class="brand" href="index.html" aria-label="Gandhi Colour Lab home">${brandMark}<span>Gandhi Colour Lab</span></a>`;
const destinations = [['work','Work'],['services','Services'],['industry','For industry'],['studio','Studio']];
function links(active) {
  return destinations.map(([id,name])=>`<a href="${id}.html"${active===id?' aria-current="page"':''}>${name}</a>`).join('');
}

function header(active) {
  return `<a href="#main" class="skip">Skip to content</a>
  <header class="site-head" id="top">
    <div class="shell nav-bar">
      ${brand}
      <nav class="main-nav" aria-label="Main">${links(active)}</nav>
      <div class="nav-end">${enquiry('contact.html','Start a project','glass')}
        <button type="button" class="menu-toggle circle" aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-menu">${icon('Menu')}${icon('X')}</button>
      </div>
    </div>
    <nav class="nav-sheet" id="mobile-menu" aria-label="Mobile" hidden>
      <div class="shell">${links(active)}<a href="contact.html">Start a project</a><div class="menu-contact">${phoneLink}${emailLink}</div></div>
    </nav>
  </header>`;
}

function footer(active) {
  return `<footer class="site-footer dark">
    <div class="shell">
      ${active==='contact'?'':`<div class="foot-pitch"><h2>Have a project <em>in mind?</em></h2>${enquiry('contact.html','Start a project','light')}</div>`}
      <div class="foot-grid">
        <div>${brand}<p>Phaltan, Maharashtra<br>Established in 1998</p></div>
        <div><h3>Visit</h3>${location}${directions}</div>
        <div><h3>Contact</h3>${phoneLink}${emailLink}<a href="https://wa.me/918686467575" target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
        <nav aria-label="Footer"><h3>Explore</h3>${links(active)}<a href="contact.html">Contact</a></nav>
      </div>
      <div class="foot-bottom"><span>© ${new Date().getFullYear()} Gandhi Colour Lab</span>${brochure}<a href="#top">Back to top</a></div>
    </div>
  </footer>`;
}

export function page(id,title,lead,body,options={}) {
  const active = id.startsWith('work-')?'work':id;
  const home = id==='index';
  const html = `<!doctype html>
<html lang="en-IN">
<head>
  ${documentHead(id, esc(title)+(home?'':' — Gandhi Colour Lab'), esc(lead), options.dark)}
</head>
<body class="${options.dark?'on-ink ':''}page-${active}${id.startsWith('work-')?' case-page':''}">
  ${header(active)}
  <main id="main">${body}</main>
  ${footer(active)}
</body>
</html>`;
  writeFileSync(new URL(id+'.html',out),publicLinks(html).replace(/[ \t]+$/gm,'')+'\n');
}

export function workTile(p,{hero=false, archive=false, image=p.cover}={}) {
  const rendered=image.startsWith('feature-');
  return `<article class="project project-${p.id}" data-reveal${archive?` data-cat="${p.category}" data-keywords="${esc([p.name,p.type,p.category,p.service,p.intro].join(' ').toLowerCase())}"`:''}>
    <a href="${workUrl(p)}">
      <div class="tile-image art-${p.id}">
        ${photo(image,p.alt+(rendered?' Studio visualisation.':''),hero?'fetchpriority="high"':'')}
        <span class="tile-plus">${plus}</span>
      </div>
      <div class="tile-caption"><h3>${esc(p.name)}</h3><span>${esc(p.type)}</span></div>
    </a>
  </article>`;
}
export const filmButton = (label='Play studio reel')=>`<button type="button" class="reel-button" data-film><span class="play">${icon('Play')}</span>${label}</button>`;
export const filmDialog = `<dialog class="film-modal" aria-labelledby="film-title">
  <div class="film-wrap">
    <div class="film-nav"><div>${mark}<h2 id="film-title">Studio reel</h2><span>00:20</span></div><button class="circle" type="button" aria-label="Close studio reel" data-dismiss>${icon('X')}</button></div>
    <video controls muted playsinline preload="none" poster="media/workshop-reflective-cutter.webp" aria-label="Silent film of printing, vinyl cutting, roadside displays and tabletop standees in Phaltan">
      <source src="media/reel.mp4" type="video/mp4" data-digest="${reelIntegrity}">
    </video>
    <div class="film-caption"><span data-clip role="status">Large-format printing</span><span>Phaltan, Maharashtra</span></div>
  </div>
</dialog>`;

export function serviceRows(home=false) {
  return services.map(({title,items,example,intro,id,tip}) => `
  <details class="service" id="service-${id}" data-service="${id}">
    <summary><span>${esc(title)}</span>${plus}</summary>
    <div class="service-inner"><p>${esc(intro)}</p>
      ${home?'':`<ul>${items.map(item=>`<li>${esc(item)}</li>`).join('')}</ul><p class="tip">${esc(tip)}</p>`}
      <div class="service-links">
        ${home?`<a href="services.html#service-${id}" class="line-link">See options</a>`:example?`<a href="work-${example}.html" class="line-link">${esc(project(example).name)}</a>`:id==='ai'?'<a class="line-link" href="#workflow">Try an example</a>':''}
        ${id==='3d'?`<a class="line-link" href="${home?'services.html':''}#models">From print to paint</a>`:home&&id==='ai'?'<a class="line-link" href="services.html#workflow">Try an example</a>':''}
        <a class="line-link" href="contact.html?service=${id}">Enquire</a>
      </div>
    </div>
  </details>`).join('');
}
