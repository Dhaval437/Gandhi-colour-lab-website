import {icon, photo, workUrl, project, projects, esc, filmButton, mark, irises} from './layout.mjs';
import {applications} from './content.mjs';

// Use a different view of the object on the desk wherever an original detail exists.
const sequence=['warkari-miniatures','industrial-sign','sanjeevani-medico','peacock-stationery','destination-zero','ganesh-procession','floral-nameplate','workplace-values','heritage-figures','rkc-bridge-sign','devotional-panel','illustrated-keepsake','cummins-history-wall','industrial-panel-labels','wari-placards','salon-fascia','empire-towers-lettering','butterfly-artwork','butterfly-wall'];
const prints=sequence.map(project);
if(prints.length!==projects.length || new Set(prints).size!==projects.length)throw Error('Project order is incomplete');
const onDesk={
  'warkari-miniatures':['craft-fugdi.webp','A close-up of the pink and yellow fugdi dancers.'],
  'industrial-sign':['industry-detail-ti-pylon.webp','The illuminated emblem on the Phaltan entrance sign.'],
  'sanjeevani-medico':['archive-sanjeevani-layout.webp','The components arranged before installation.'],
  'destination-zero':['industry-detail-cummins-environment.webp','The photographic wall panels in place.'],
  'rkc-bridge-sign':['rkc-roadside-flags-panel.webp','Flags above the RKC roadside panel.'],
  'empire-towers-lettering':['industry-detail-empire-towers.webp','The full-size letters in the workshop.'],
  'butterfly-artwork':['work-framed-art.webp','The completed piece in its dark frame.'],
  'butterfly-wall':['butterfly-wall-detail.webp','Raised wings on a wall of illustrated branches.']
};
export const archiveIntro=`<section class="print-intro" data-deck aria-label="Browse projects" aria-roledescription="carousel">
    <div class="archive-caption"><h1>Our <em>work.</em></h1>
      <p class="lead">Explore 19 projects made in Phaltan, from hand‑painted miniatures to illuminated factory entrances.</p>
    </div>
    <div class="deck-controls">
      <button class="circle" type="button" data-deck-step="-1" aria-label="Previous project">${icon('ChevronLeft')}</button>
      <div class="deck-readout" aria-hidden="true"><span>01</span><div class="deck-line"><i></i></div><span>19</span></div>
      <span class="sr-only" data-deck-live aria-live="polite" aria-atomic="true"></span>
      <button class="circle" type="button" data-deck-step="1" aria-label="Next project">${icon('ChevronRight')}</button>
    </div>
    <div class="print-stack">
      <span class="deck-empty" hidden>No matching prints</span>
      ${prints.map((p,i)=>{
        const [file,alt]=onDesk[p.id]||[p.cover,p.alt];
        return `<a class="paper-print" data-desk-id="${p.id}" data-desk-title="${esc(p.name)}" href="${workUrl(p)}" aria-label="Open ${esc(p.name)}" draggable="false" ${i?'hidden tabindex="-1" aria-hidden="true"':''}>
          <span class="desk-face">${photo(file,alt,i===0?'draggable="false" fetchpriority="high"':'draggable="false"')}</span>
          <span class="desk-title"><span>${esc(p.name)}</span> ${icon('ArrowUpRight')}</span>
        </a>`
      }).join('')}
    </div>
  </section>`;
export const stages=[
  ['On the printer','figurines-on-printer-bed.webp','Pale 3D-printed figures on the printer bed.','Before the first coat of paint, the shapes have to tell the story. Look for the drum, the folds of a sari and the tulsi planter.'],
  ['Painted by hand','craft-fugdi.webp','The hand-painted fugdi dancers with garments in pink and yellow.','Slide across the photo to reveal the sari borders and the fine green folds. We paint each one by hand with a small brush.'],
  ['The Warkari set','craft-warkari.webp','Warkari figures with a drummer, planters and cymbals.','Placed together, the drummer, dancers and pilgrims form a miniature procession. The spaces between figures leave room for each gesture.']
];
export const processFeature=`<section class="print-story" id="models" aria-labelledby="process-name">
  <div class="print-sticky">
    <div class="shell process-layout">
      <div class="process-heading">
        <span class="eyebrow">${irises} 3D printing</span><h2 id="process-name">From print <br>to <em>paint.</em></h2>
      </div>
      <div class="process-deck" aria-label="Warkari print stages">
        ${stages.map(([label,file,alt],i)=>`<figure class="process-print" data-step="${i}" aria-hidden="${i!==0}">
          ${i===1?`<div class="paint-window">
            ${photo(file,'','aria-hidden="true" class="tonal" draggable="false"')}
            ${photo(file,alt,'draggable="false"')}
            <span class="paint-handle" aria-hidden="true">${icon('MoveHorizontal')}</span>
            <input type="range" value="71" min="0" max="100" aria-label="Reveal the painted colours" aria-valuetext="71% in colour" disabled>
          </div>`:photo(file,alt)}<figcaption><span>${label}</span><span>0${i+1} / 03</span></figcaption>
        </figure>`).join('')}
      </div>
      <div class="process-text">
        <div class="process-rail" role="group" aria-label="Choose a stage">
          ${stages.map(([label],i)=>`<button type="button" data-step-btn="${i}" aria-label="${['Print','Paint','Display'][i]} · ${label}" aria-pressed="${i===0}"><i></i><span>${['Print','Paint','Display'][i]}</span></button>`).join('')}
        </div>
        <div class="process-explain">
         ${stages.map(([label,file,alt,description],i)=>`<div data-step-caption="${i}" aria-hidden="${i!==0}">
          <h3>${label}</h3><p class="lead">${description}</p>
        </div>`).join('')}
        </div>
        <a class="line-link" href="work-warkari-miniatures.html">Explore the collection ${icon('Plus')}</a>
      </div>
    </div>
  </div>
</section>`;

const refs=[
  ['industry-ti-pylon.webp','The TI India pylon at Phaltan.'],
  ['craft-wall-graphics.webp','An industrial corridor with landscape graphics.'],
  ['industry-panel-labels.webp','A set of engraved identification labels.'],
  ['rkc-roadside-flags-panel.webp','An RKC display beside the approach road.']
];
export const industryIndex=`<div class="two-col application-body">
    <div class="application-photo">
      <div class="application-views">
      ${refs.map(([img,description],i)=>`<div data-application-photo="${i}" aria-hidden="${i!==0}">${photo(img,description)}</div>`).join('')}
      </div>
      <div class="application-label"><span>01 / 04</span><span>${esc(project(applications[0][2]).name)}</span></div>
    </div>
    <div class="application-links">${applications.map(([name,copy,key],i)=>`<a data-application="${i}" data-project-name="${esc(project(key).name)}" href="work-${key}.html" class="${i===0?'lit':''}"><h3>${esc(name)} ${icon('Plus')}</h3><p>${esc(copy)}</p></a>`).join('')}</div>
  </div>`;

export const timeline=history=>`<div class="pin history-heading">
    <span class="eyebrow">The studio timeline</span>
    <h2>It began with<br><em>a print.</em></h2>
    <div class="year-reel" aria-hidden="true">
      ${history.map(([year])=>`<span>${year}</span>`).join('')}
    </div>
    ${filmButton()}
  </div>
  <ol class="milestones">${history.map(([year,title,detail],i)=>`<li data-milestone="${i}" class="${i===0?'lit':''}"><span>${year}</span><div><h3>${esc(title)}</h3><p>${esc(detail)}</p></div></li>`).join('')}</ol>`;
export const formStamp=`<div class="form-stamp" aria-hidden="true">${mark}</div>`;
export const paperEdge=`<div class="edge-stack" aria-hidden="true">
  <svg viewBox="0 0 1440 120" preserveAspectRatio="none" focusable="false">
    ${['#1eb8be','#fc2c81','#ffce33','#f9f9f5'].map(fill=>`<path fill="${fill}" d="M-5 24 C 330 -44 960 124 1445 16 V 250 H -5 Z"/>`).join('')}
  </svg></div>`;
