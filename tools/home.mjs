import { page, icon, indexLabel, primary, photo, workTile, project, filmButton, filmDialog, serviceRows, plus } from './layout.mjs';
import {paperEdge} from './stories.mjs';
import {services} from './content.mjs';
const feature = id => workTile(project(id));
const hero = `<section class="cover dark" aria-labelledby="cover-title">
  <div class="shell cover-grid">
    <div class="cover-copy">
      ${indexLabel('Phaltan, India &nbsp; / &nbsp; Since 1998')}
      <h1 id="cover-title" aria-label="Colour in every form."><span class="line"><span>Colour in</span></span> <span class="line"><span>eve<span class="pair-r">r</span>y <em>form<span class="pink">.</span></em></span></span></h1>
      <p>Photographic prints, custom signage and 3D fabrication from our studio in Phaltan.</p>
      <div class="cover-links">${primary('work.html','Explore our work','light')}${filmButton()}</div>
    </div>
    <div class="kinetic" data-mode="print" role="group" aria-label="Interactive colour studies">
      <div class="art-halo"></div>
      <button class="print-proof" type="button" aria-label="Separate inks" aria-pressed="false" aria-describedby="proof-description">
        <span class="proof-sheets" aria-hidden="true">
          ${['cyan','magenta','yellow','black'].map((ink,i)=>`<span class="proof-paper"><img src="art/${ink}.webp" width="832" height="592" alt="">${i===3?'<img src="art/kingfisher.webp" fetchpriority="high" width="1560" height="1110" alt="">':''}</span>`).join('')}
        </span>
        <canvas width="960" height="800" aria-hidden="true"></canvas>
        <span class="proof-caption" aria-hidden="true">${icon('Layers')}<span>Separate inks</span></span>
      </button>
      <span id="proof-description" class="sr-only">A kingfisher illustration printed in cyan, magenta, yellow and black. Press or drag across the print to separate the four ink layers and bring them back together.</span>
      <div class="art-view" inert>
        <img src="art/spectrum.webp" class="art-poster" alt="A twisting fan of paper sheets in a full spectrum of colours" fetchpriority="low" width="1200" height="1200">
        <canvas width="900" height="900" class="paper-art" tabindex="0" aria-label="Spectrum, a moving paper sculpture. Drag or use the left and right arrow keys to rotate. Press Space to pause."></canvas>
        <span class="drag-hint" aria-hidden="true">${icon('Rotate3D')} Drag to rotate</span>
      </div>
    </div>
    <div class="cover-bar">
      <a class="scroll-guide" href="#selected"><span class="scroll-track"></span>Scroll to explore</a>
      <div class="study-controls">
        <div class="study-info" aria-live="off" aria-atomic="true"><span class="study-index">01</span><span class="study-track"><i></i></span><span class="study-total">04</span><span class="study-name">Kingfisher</span></div>
        <div class="study-switch">
          <button type="button" class="circle play-motion" aria-label="Pause animation">${icon('Pause')}${icon('Play')}</button>
          <button type="button" class="circle" aria-label="Previous artwork" data-turn="-1">${icon('ChevronLeft')}</button>
          <button type="button" class="circle" aria-label="Next artwork" data-turn="1">${icon('ChevronRight')}</button>
        </div>
      </div>
    </div>
  </div>
  ${paperEdge}
</section>`;

const selected=`<section id="selected" class="shell section home-work">
  <div class="split-title" data-reveal>
    <h2>Selected <em>work.</em></h2>
    <a class="line-link" href="work.html">View all 19 projects ${plus}</a>
  </div>
  <div class="editorial-grid">
    ${feature('warkari-miniatures')}
    ${feature('butterfly-artwork')}
    ${workTile({...project('industrial-sign'),cover:'industry-ti-pylon.webp',alt:'The full-size entrance pylon for Tube Investments of India.'})}
    ${feature('empire-towers-lettering')}
  </div>
</section>`;

const chapters=[
  ['0','00:00','Print','Large-format printing'],
  ['3.8','00:04','Vinyl','Reflective vinyl cutting'],
  ['10.1','00:10','Signs','RKC roadside panels'],
  ['12.6','00:13','Wari','Wari procession standees'],
  ['14.87','00:15','Ganesh','Ganesh procession standees']
];
const process=`<section class="process-film dark" id="reel" aria-labelledby="process-title">
  <div class="process-photo" data-depth>
    <video class="press-film" muted playsinline preload="none" aria-hidden="true" tabindex="-1"
      poster="media/workshop-reflective-cutter.webp" src="media/reel.mp4"></video>
  </div>
  <div class="shell process-copy" data-reveal>
    <div class="cinema-header">
      <p class="eyebrow">Studio film &nbsp; / &nbsp; Phaltan</p>
      <div class="press-transport">
        <span class="press-clock" aria-hidden="true">00:00</span>
        <button type="button" class="circle press-toggle paused" aria-label="Play workshop preview">${icon('Pause')}${icon('Play')}</button>
      </div>
    </div>
    <div class="press-heading">
      <h2 id="process-title">On the<br><em>shop floor.</em></h2>
      ${filmButton('Watch the 20-second reel')}
    </div>
    <div class="press-chapters" role="group" aria-label="Play the studio reel from a chapter">
      ${chapters.map(([from,at,title,full])=>`<button type="button" data-film data-time="${from}" aria-label="Play from ${full}, ${at}">
        <i aria-hidden="true"></i><span>${at}</span><strong>${title}</strong>
      </button>`).join('')}
    </div>
  </div>
</section>`;

const frames={
  photo:['official-studio.webp','The photo counter','A view into the photo lab from the counter in Phaltan.'],
  print:['peacock-wedding-stationery.webp','Wedding stationery','Printed wedding stationery with a peacock and a border of leaves.'],
  signage:['archive-sanjeevani.webp','Shopfront lettering','The black and red lettering installed on the Sanjeevani Medico shopfront.'],
  technical:['rkc-large-format-printing.webp','Large-format printing','A wide sheet feeding through the studio printer.'],
  laser:['craft-nameplate.webp','Custom nameplate','White floral detailing on a dark nameplate.'],
  gifts:['ganesh-procession-standees.webp','Tabletop standees','A printed Ganesh procession on individual bases.'],
  '3d':['heritage-figures-copper.webp','Copper finish','Two horse and rider miniatures with a copper finish.'],
  ai:[null,'Sample approval flow','']
};
const flow=`<div class="sample-route" aria-label="Enquiry to draft to human review">${[['Mail','Enquiry'],['List','Draft'],['Check','Review']].map(([iconName,word])=>`<span>${icon(iconName)}${word}</span>`).join('<i></i>')}</div>`;
const exposures=`<div class="contact-strip">
  <div class="strip-track">
    ${services.map(({id},i)=>{
      const [file,name,alt]=frames[id];
      return `<div data-visual="${id}" data-short="${name}" class="strip-cell${i===0?' current':''}" aria-hidden="${i!==0}">${file?photo(file,alt):flow}</div>`;
    }).join('')}
  </div>
</div>`;
const serviceIndex = `<section class="shell section home-services">
  <div class="service-title" data-reveal>
    <h2>What we <em>do.</em></h2>
    <p>Choose a service to see examples and start an enquiry.</p>
    ${primary('services.html','All services','ink')}
    <figure class="service-sampler">
      ${exposures}
      <figcaption><span>${frames.photo[1]}</span><span aria-hidden="true">01 / 08</span></figcaption>
    </figure>
  </div>
  <div class="service-directory" data-reveal>${serviceRows(true)}</div>
</section>`;

const studioChapter = `<section class="studio-chapter">
  <div class="shell split-photo">
    <div data-reveal class="studio-snapshot">${photo('print-card-samples.webp','A book of printed card samples on the green cutting mat at the studio.')}</div>
    <div data-reveal><p class="eyebrow">The studio</p><h2>Made in<br><em>Phaltan.</em></h2>
    <p>In 1998, we opened a colour lab for photographic prints. Today the same counter takes orders for family portraits, shop signs and graphics that span a factory wall.</p>
    <div class="action-row"><a class="line-link" href="studio.html">Meet the team</a><a class="line-link" href="industry.html">Work for industry</a></div></div>
  </div>
</section>`;
page('index','Gandhi Colour Lab — Print, signage and 3D fabrication in Phaltan','A family-run photo lab, print studio and fabrication workshop in Phaltan, Maharashtra, since 1998.',hero+selected+process+serviceIndex+studioChapter+filmDialog,{dark:true});
