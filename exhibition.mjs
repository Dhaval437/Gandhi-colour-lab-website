const photo = (file, alt, attributes = '') => `<img src="media/${file}.webp" alt="${alt}" loading="lazy" decoding="async" ${attributes}>`;
const link = (id, label) => `<a class="text-link" href="work-${id}.html">${label}</a>`;
const label = text => `<p class="eyebrow"><span class="rule"></span>${text}</p>`;
export const cardEnquiry = { name: 'Printed card samples', service: 'Commercial printing' };

export function homeOpening() {
  const chapters = [['selected', 'Selected work'], ['services', 'Services'], ['people', 'Our studio'], ['enquire', 'Enquire']];
  const chapterLinks = chapters.map(([id, name]) => `<a href="#${id}">${name}</a>`).join('');
  // The two arc centres are 1320 units apart. Complementary radii give each stripe
  // a common upright tangent in the middle and horizontal tangents at each end.
  const bands = [
    [365, 90, '#167563'], [448, 50, '#5bb6ac'], [507, 42, '#529c93'],
    [590.5, 99, '#f2b836'], [675.5, 45, '#e87535'], [769.5, 117, '#d54c74'],
    [860.5, 39, '#ae3a69'], [924, 62, '#193f36'], [984, 32, '#193f36']
  ];
  const stripes = bands.map(([radius, width, colour]) => {
    const next = 1320 - radius;
    const curve = `M-32768 ${radius} H0 A${radius} ${radius} 0 0 0 ${radius} 0 A${next} ${next} 0 0 1 1320 -${next} H34088`;
    return `<path d="${curve}" stroke="${colour}" stroke-width="${width}"/>`;
  }).join('\n      ');
  return `<section class="gcl-ribbon-cover" aria-labelledby="home-title">
  <div class="gcl-ribbon-title">
    <p class="gcl-ribbon-origin">Phaltan, Maharashtra <span aria-hidden="true">·</span> Since 1998</p>
    <h1 id="home-title">Gandhi <em>Colour Lab</em></h1>
  </div>
  <div class="gcl-ribbon-art" aria-hidden="true">
    <svg class="gcl-ribbon-vector" viewBox="0 -1000 1320 2000" fill="none" focusable="false">
      ${stripes}
    </svg>
  </div>
  <div class="gcl-ribbon-copy">
    <p>From a paper invitation to a shopfront sign, we design and make work for people and businesses in Phaltan.</p>
    <div class="gcl-ribbon-actions">
      <a class="gcl-ribbon-work" href="work.html#all-projects">Explore our work <span aria-hidden="true">↗</span></a>
      <a class="gcl-ribbon-enquire" href="contact.html">Start an enquiry</a>
    </div>
  </div>
</section>
  <nav class="chapter-rail" aria-label="On this page"><div class="shell">
    <div class="cover-chapters"><span>On this page</span>${chapterLinks}</div>
    <details class="cover-jump"><summary>Jump to a section</summary><div>${chapterLinks}</div></details>
  </div></nav>`;
}

export function letteringChapter() {
  return `<section id="ganesh-procession" class="procession-edition x-section" aria-labelledby="procession-title"><div class="shell procession-layout">
    <div class="procession-copy">${label('Tabletop displays')}<h2 id="procession-title">Ganesh in <em>procession.</em></h2>
      <p>Mouse musicians carry drums and horns. Flags and a parasol rise behind Ganesh. Each illustrated figure stands on its own base, so the procession can stretch along a shelf or gather around a centrepiece.</p>
      <a class="text-link" href="contact.html?service=Personalised%20merchandise&amp;project=Ganesh%20procession%20standees">Enquire about a tabletop display</a>
    </div>
    <figure class="procession-plate">${photo('ganesh-procession-standees','Ganesh surrounded by freestanding mouse musicians with drums, a horn, flags and a parasol on a white tabletop.', 'width="1799" height="1012"')}
      <figcaption><strong>Ganesh procession standees</strong><span>Studio video still</span></figcaption>
    </figure>
  </div></section>`;
}

export function fieldChapter() {
  return `<section id="field" class="field-chapter x-section" aria-labelledby="field-title"><div class="shell">
  <div class="x-heading"><div>${label('Workplace graphics')}<h2 id="field-title">A corridor in <em>full colour.</em></h2></div><p>At Cummins in Phaltan, an illustrated corridor and a photographic timeline give visitors two ways to read the space. Our work for Cummins comes through its vendors.</p></div>
  <figure class="field-panorama">${photo('craft-wall-graphics','The Destination Zero graphic extends across a full corridor wall and around a doorway.')}<figcaption><span>Destination Zero</span><span>Installed workplace graphic · Phaltan</span></figcaption></figure>
  <div class="field-pair"><div><h3>Across the corridor</h3><p>Doors break up the surface. Landscapes, colour and oversized lettering carry the print from one wall panel to the next.</p>${link('destination-zero','Explore the corridor graphic')}</div><div><h3>Through the years</h3><p>The nearby history display takes a closer viewing distance. Dated photographs, short captions and a red baseline guide the reader through the milestones.</p>${link('cummins-history-wall','Explore the history wall')}</div></div>
  </div></section>`;
}

const materials = [
  {
    name: 'Clear sign panel', type: 'clear', view: 'Side section', parts: ['Wall surface', 'Clear panel', 'Lettering'],
    detail: 'A side view shows the clear panel standing forward of the wall, with lettering on the panel.',
    title: 'Let the wall come through.', desc: 'At Sanjeevani Medico, pale stone is visible around the black name and red accent. When choosing a clear panel, the colour and texture of the wall become part of the sign.',
    id: 'sanjeevani-medico', action: 'View Sanjeevani Medico'
  },
  {
    name: 'Raised lettering', type: 'relief', view: 'Relief section', parts: ['Plaque', 'Letter edge', 'Raised face'],
    detail: 'A profile shows a letter projecting above the face of its plaque.',
    title: 'A name in relief.', desc: 'On the floral nameplate, pale letters stand proud of a dark oval plaque. The face gives the name its colour. The edge catches side light and shows its depth.',
    id: 'floral-nameplate', action: 'View the floral nameplate'
  },
  {
    name: 'Framed artwork', type: 'frame', view: 'Frame section', parts: ['Outer frame', 'Window mount', 'Artwork'],
    detail: 'A section through the edge of a framed print shows the outer frame surrounding the mount and the artwork visible within its opening.',
    title: 'Give the image space.', desc: 'A wide white mount separates the butterfly print from its dark frame. Varying the mount width changes how much space the image has inside the finished piece.',
    id: 'butterfly-artwork', action: 'View the butterfly frame'
  },
  {
    name: 'Equipment labels', type: 'plate', view: 'Enlarged section', parts: ['Plate body', 'Dark face', 'Engraved mark'],
    detail: 'An enlarged section shows an engraved mark cut below the dark surface of a plate.',
    title: 'Make the small print count.', desc: 'The equipment labels pair light lettering with a dark face. On a panel with several controls, the letter height, line breaks and space around each name determine how easily it can be read.',
    id: 'industrial-panel-labels', action: 'View the panel labels'
  }
];

function sectionDrawing(material) {
  return `<figure class="section-study study-${material.type}">
    <div class="study-caption"><span>${material.view}</span><span>Material illustration</span></div>
    <div class="study-drawing" role="img" aria-label="${material.detail}">
      <div class="study-form" aria-hidden="true"><i></i><i></i><i></i></div>
      <b class="study-pin pin-a" aria-hidden="true">A</b><b class="study-pin pin-b" aria-hidden="true">B</b><b class="study-pin pin-c" aria-hidden="true">C</b>
    </div>
    <figcaption class="study-key">${material.parts.map((part, i) => `<span><b aria-hidden="true">${'ABC'[i]}</b>${part}</span>`).join('')}</figcaption>
  </figure>`;
}

export function materialsChapter() {
  return `<section id="materials" class="material-chapter x-section" aria-labelledby="materials-title"><div class="shell">
    <div class="x-heading"><div>${label('Materials in use')}<h2 id="materials-title">Under the <em>surface.</em></h2></div><p>Four sections show how a panel, a letter, a frame and an engraved label meet the surfaces around them. Choose a material to see it in profile.</p></div>
    <div class="material-tabs" role="group" aria-label="Choose a surface" hidden>${materials.map(({name},i)=>`<button type="button" aria-controls="material-${i}" aria-pressed="${i===0}" data-material="${i}">${name}</button>`).join('')}</div>
    <div class="material-deck">${materials.map((material,i)=>`<article id="material-${i}" class="material-panel">${sectionDrawing(material)}<div class="material-copy"><span>${material.name}</span><h3>${material.title}</h3><p>${material.desc}</p>${link(material.id,material.action)}</div></article>`).join('')}</div>
  </div></section>`;
}

export function digitalChapter() {
  return `<section id="digital" class="digital-chapter x-section"><div class="shell"><div class="x-heading"><div>${label('Studio capabilities')}<h2>3D printing <em>&amp; AI.</em></h2></div><p>Two ways to bring a new idea to the lab. One starts with the form of a physical object. The other starts with how a team handles information.</p></div>
    <div class="digital-pair"><article class="digital-objects"><figure>${photo('figurines-on-printer-bed','A batch of pale figurines and their support structures taking shape beneath the 3D printer carriage.', 'width="1280" height="720"')}</figure><div><h3>Custom 3D objects</h3><p>These figurines take shape together on the printer bed. For a display piece or a small series, bring a sketch, a reference photograph or a model file and the size you have in mind.</p><a class="text-link" href="services.html#three-d">Explore 3D printing</a></div></article>
    <article class="digital-ai"><div class="ai-brief-example" aria-label="Illustrative AI workflow"><div class="ai-slip"><span>Example enquiry</span><p>“50 nameplates, in Marathi and English.”</p></div><div class="ai-slip"><span>Draft for review</span><dl><div><dt>Quantity</dt><dd>50</dd></div><div><dt>Languages</dt><dd>Marathi, English</dd></div><div><dt>Finish</dt><dd>To confirm</dd></div></dl></div></div><div><h3>AI workflow automation</h3><p>When your team copies the same details from emails into a tracker, we can design a workflow to extract those details, flag what’s missing and prepare an entry for someone to check.</p><a class="text-link" href="services.html#ai">Explore business automation services</a></div></article></div>
  </div></section>`;
}

export function clientBand(){
  return `<section class="client-band" aria-labelledby="companies-title"><div class="shell"><div>${label('Industrial relationships')}<h2 id="companies-title">Companies we <em>work with.</em></h2></div><div class="client-summary"><p>Jakson <span>·</span> Tube Investments of India <span>·</span> KB Exports <span>·</span> RK Chauhan</p><a class="text-link" href="industry.html">Our clients and vendor relationships</a></div></div></section>`;
}

export function archiveIntro() {
  return `<header class="shell archive-mast"><div>${label('Gandhi Colour Lab portfolio')}<h1>The project <em>archive.</em></h1></div><div><p>Signs on site, artwork in frames and objects on the workbench. Explore the finished piece, then see how its details come together.</p><a class="text-link" href="#all-projects">Browse all projects</a></div></header>`;
}

export function enquiryGuide(){
  return `<section class="brief-guide x-section" aria-labelledby="guide-title"><div class="shell brief-guide-grid"><div>${label('Before you enquire')}<h2 id="guide-title">What to <em>bring.</em></h2><p>A photo of the space or a rough sketch is a useful starting point. Open the guide for the kind of work you have in mind.</p></div><div class="brief-answers">
    <details open><summary>Signs, graphics and workplace displays</summary><p>Send a straight-on photograph of the site, approximate width and height, and the wording or logo. Mention where viewers will stand, the language needed and whether the site is indoors or outdoors.</p></details>
    <details><summary>Photographs, frames and printed pieces</summary><p>Bring the original photograph or your largest image file. Tell us your preferred finished size, the number of copies and where you plan to display or use them.</p></details>
    <details><summary>Custom objects and 3D prints</summary><p>A sketch, a reference photograph or an existing 3D file can start the conversation. Include the overall height or width, the quantity and any colours or details that matter to you.</p></details>
    <details><summary>AI workflow automation</summary><p>Walk us through one task your team repeats. Where does the information arrive, which tool do you update, and who checks the result? A made-up example of the input and the output you’d like is enough for a first conversation.</p></details>
    </div></div></section>`;
}

export function visitChapter(map) {
  return `<section id="visit-studio" class="visit-edition x-section" aria-labelledby="visit-title"><div class="shell visit-layout">
    <div class="visit-heading">${label('Visit in person')}<h2 id="visit-title">Meet us <em>in Phaltan.</em></h2></div>
    <div class="visit-address"><address><strong>Gandhi Colour Lab</strong><span>Shree Complex, Narali Baug</span><span>Phaltan, Dist. Satara, Maharashtra</span><span class="visit-postcode"><small>PIN code</small><span>415523</span></span></address>
    <a class="text-link" href="${map}" target="_blank" rel="noopener noreferrer">Open directions in Google Maps</a></div>
  </div></section>`;
}
