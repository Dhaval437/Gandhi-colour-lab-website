import { page, icon, photoViewer, esc, photo, projects, workTile, workUrl, categoryService, projectUrl, primary, enquiry, indexLabel } from './layout.mjs';

import { archiveIntro } from './stories.mjs';
const categories=['All', 'Signage','Print','3D printing','Displays','Framing','Fabrication'];
const first=['destination-zero','peacock-stationery','warkari-miniatures','industrial-sign','butterfly-artwork','empire-towers-lettering'];
const catalogue=[...first.map(id=>projects.find(p=>p.id===id)),...projects.filter(p=>!first.includes(p.id))];
const filters=categories.map(category=>`<button type="button" data-filter="${category}" aria-pressed="${category==='All'}">${category}</button>`).join('');
const archive=`<div class="shell work-main">
  ${archiveIntro}
  <div class="work-tools">
    <div role="group" class="filters" aria-label="Filter by category">${filters}</div>
    <div class="work-actions">
      <button type="button" id="toggle-search" class="circle" aria-label="Search projects" aria-expanded="false" aria-controls="work-search">${icon('Search')}</button>
      <div class="view-switch" role="group" aria-label="Project layout">
        <button class="circle" type="button" data-layout="grid" aria-label="Grid view" aria-pressed="true">${icon('LayoutGrid')}</button>
        <button class="circle" type="button" data-layout="list" aria-label="List view" aria-pressed="false">${icon('List')}</button>
      </div>
    </div>
  </div>
  <div id="work-search" hidden>
    <label class="search-field">${icon('Search')}<input id="work-find" type="search" aria-label="Find a project" placeholder="Search by project, material or service" maxlength="90" autocomplete="off"></label>
    <button class="line-link" type="button" id="close-search">Close</button>
  </div>
  <p id="count" class="sr-only" role="status">19 projects</p>
  <div class="all-projects" data-layout="grid">
    ${catalogue.map((p,i)=>workTile(p,{archive:true,hero:i<2})).join('')}
  </div>
  <div id="no-work" hidden><h2>No matching projects</h2><p>Try another name or explore the full collection.</p><button id="reset-work" class="button ink" type="button">Show all projects</button></div>
</div>`;
page('work','Our work','Browse print, signage, displays, frames, engraving and 3D projects from Gandhi Colour Lab.',archive);

const captions = {
  'craft-fugdi.webp':'The fugdi pair on display in the studio.',
  'craft-warkari.webp':'A tulsi planter, a mridangam and small cymbals distinguish the pilgrims.',
  'figurines-on-printer-bed.webp':'A group of figures on the 3D printer bed.',
  'industry-ti-pylon.webp':'The bilingual entrance pylon at the Phaltan plant.',
  'industry-detail-ti-pylon.webp':'The lettering and illuminated emblem at the base of the pylon.',
  'work-framed-art.webp':'The framed piece photographed against the marble wall.',
  'industry-detail-cummins-environment.webp':'Landscape panels in the installed graphic.',
  'industry-detail-empire-towers.webp':'The letters laid out at full size on the workshop floor.',
  'archive-sanjeevani-layout.webp':'The lettering on its clear backing before installation.',
  'heritage-figures-unpainted.webp':'The models arranged on the cutting mat before finishing.',
  'butterfly-wall-detail.webp':'The raised wings cast shadows on the branches beneath.',
  'rkc-roadside-flags-panel.webp':'The companion panel beside the road.',
  'rkc-large-format-printing.webp':'The artwork progressing through the wide-format printer.'
};
const specificNotes={
  'heritage-figures':'For a display like this, send us the depth of the shelf and the height of the tallest figure. A side view helps us allow room for each horse and its rider.',
  'peacock-stationery':'Bring the invitation with you so we can check how it fits inside the envelope. Include your guest count and any names you want to print individually.',
  'butterfly-wall':'A wide photograph of the corner will help us set out the branches. Tell us which parts of the wall can take raised pieces.',
  'salon-fascia':'Send the approved spelling in both scripts, with a photograph of the full frontage and the width available for lettering.',
  'devotional-panel':'Share the exact Devanagari wording and a picture of the intended position. The light in the room affects how a reflective finish reads.',
  'wari-placards':'Send the approved messages, the number of each design and a preferred board size. Tell us how the placards will be carried.'
};

function casePage(p,index) {
  const next=catalogue[(index+1)%catalogue.length];
  const service=categoryService(p);
  const label=p.cover.startsWith('feature-')?'Studio visualisation':'Project photograph';
  const vendor=['destination-zero','cummins-history-wall'].includes(p.id);
  const coverAlt=p.alt;
  const gallery= [[p.cover,coverAlt,label],...p.detail.map(name=>[name,captions[name],captions[name]])];
  const openingPhoto=`<button type="button" data-main-photo data-photo="0" class="case-image" aria-label="Enlarge ${esc(p.name)}">
      ${photo(p.cover,coverAlt,'fetchpriority="high"')}
      <span class="magnify">${icon('Expand')}</span>
    </button>`;
  const more=gallery.slice(1).map(([file,alt,caption],n)=>`
    <figure class="detail-shot" data-reveal>
      <button type="button" data-photo="${n+1}" aria-label="Enlarge photograph" class="case-image">
        ${photo(file,alt)}<span class="magnify">${icon('Expand')}</span>
      </button><figcaption>${esc(caption)}</figcaption>
    </figure>`).join('');
  const reader=photoViewer(p.name,gallery.length);
  const body=`<article>
    <div class="shell case-heading">
      <a class="back-link" href="work.html">${icon('LayoutGrid')} All projects</a>
      <h1>${esc(p.name)}</h1>
      <div class="case-meta"><span>${esc(p.type)}</span> <a class="line-link" href="services.html#service-${service.id}">${esc(service.short)}</a></div>
    </div>
    <div class="case-layout shell">
      <div class="case-photos">
        <figure class="detail-shot">${openingPhoto}<figcaption>${label}</figcaption></figure>
        ${more}
        ${p.id==='rkc-bridge-sign'?`<figure class="field-movie"><video controls muted playsinline preload="none" aria-label="Studio film of the RKC print run" poster="media/rkc-large-format-printing.webp" src="media/rkc-printing-process.mp4"></video><figcaption>RKC on the press · 7 seconds</figcaption></figure>`:''}
      </div>
      <div class="about-case">
        <p class="case-intro">${esc(p.intro)}</p>
        ${vendor?'<p class="vendor-note">Commissioned through a Cummins vendor for the Phaltan site.</p>':''}
        <div class="case-advice"><h2>For a similar project</h2><p>${esc(specificNotes[p.id]||p.note)}</p>${enquiry(projectUrl(p),'Discuss a project','ink')}</div>
      </div>
    </div>
    <div class="shell next-work" data-reveal>
      <a href="${workUrl(next)}"><div><span class="eyebrow">Next project</span><h2>${esc(next.name)}</h2></div>
        <div class="next-image">${photo(next.cover,next.alt)}</div></a>
    </div>
    ${reader}
  </article>`;
  page('work-'+p.id,p.name,p.intro,body);
}
catalogue.forEach(casePage);
