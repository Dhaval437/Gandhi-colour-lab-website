import {studio, services, workflows} from './content.mjs';
import {processFeature,industryIndex,timeline,formStamp} from './stories.mjs';
import {page, icon, photoViewer, esc, photo, projects, project, workTile, workUrl, primary, enquiry, indexLabel, serviceRows, brochure, location, emailLink, phoneLink, directions, filmButton, filmDialog, mark, plus} from './layout.mjs';

const illustrations=services.map((s,index)=>`<div class="service-visual${index===0?' current':''}" aria-hidden="${index!==0}" data-visual="${s.id}">${s.image?photo(s.image,s.alt,index===0?'fetchpriority="high"':''):`<img src="art/helix.webp" alt="A helix of coloured paper sheets">`}</div>`).join('');
const workflow=`<section class="workflows dark section" id="workflow">
  <div class="shell two-col">
    <div data-reveal><p class="eyebrow">AI & workflow automation</p><h2>From a note<br>to a <em>task.</em></h2>
      <p class="lead">Choose an example to see where automation could help. Your team decides what to approve before a message goes out or a record changes.</p>
      ${enquiry('contact.html?service=ai','Discuss a workflow','light')}
    </div>
    <div data-reveal class="example-card">
      <div class="example-tabs" role="group" aria-label="Workflow examples">
        ${workflows.map((item,i)=>`<button type="button" data-example="${i}" aria-pressed="${i===0}">${esc(item.name)}</button>`).join('')}
      </div>
      <div aria-live="polite">
        ${workflows.map((item,i)=>`<article class="example" ${i?'hidden':''}>
          <p class="eyebrow">Sample input</p>
          <blockquote>${esc(item.source)}</blockquote>
          <div class="task"><span class="eyebrow">Draft for review</span><h3>${esc(item.task)}</h3><p>${esc(item.review)}</p></div>
          <p>${esc(item.action)}</p>
        </article>`).join('')}
      </div>
    </div>
  </div>
</section>`;
const servicesPage = `<div class="shell catalogue">
  <div class="intro-row">
    <h1>Our <em>services.</em></h1>
    <div><p class="lead">What would you like to make? Search by product or material, or browse the studio’s eight services.</p>${brochure}</div>
  </div>
  <section class="service-index" aria-label="Service directory">
    <div class="catalogue-visuals">${illustrations}</div>
    <div class="service-directory">
      <div class="service-search">
        <label class="search-field">${icon('Search')}<input type="search" id="service-find" aria-label="Search services" placeholder="Try framing, acrylic or AI" maxlength="90" autocomplete="off"></label>
        <button class="line-link" id="reset-service" type="button" hidden>Clear</button>
      </div>
      <p class="sr-only" id="service-found" role="status"></p>
      ${serviceRows()}
      <p id="service-empty" hidden>We couldn’t find that term. Try another material or <a class="line-link" href="contact.html">ask the studio</a>.</p>
    </div>
  </section>
</div>
${processFeature}
${workflow}
<section class="shell guide section">
  <h2 data-reveal>Before you <em>order.</em></h2>
  <div class="three-notes">
    <article data-reveal><h3>Artwork</h3><p>For a photograph, start with the original file or print. For a sign, bring the approved logo and the wording in each language.</p></article>
    <article data-reveal><h3>Size & material</h3><p>Measure the available space and include the units. Tell us whether the piece will sit indoors, face the sun or need to travel.</p></article>
    <article data-reveal><h3>Quantity & timing</h3><p>Tell us how many pieces you need, what varies between them and the date of your event or installation.</p></article>
  </div>
</section>`;
page('services','Our services','Explore photography, print, laser work, signage, 3D printing and AI workflow automation for organisations.',servicesPage);

const industryPage=`<section class="industry-hero dark">
  <div class="plant-photo">${photo('craft-sign-installation.webp','The TI India sign illuminated above the Phaltan factory entrance during installation.','fetchpriority="high"')}</div>
  <div class="shell">
    <div class="intro-copy">
      ${indexLabel('For industry')}
      <h1>Industrial<br><em>signage.</em></h1>
      <p class="lead">We make entrance signs, wall graphics and engraved identification plates for factories and workplaces.</p>
      ${primary('contact.html?service=industry','Discuss an industrial project','light')}
    </div>
    <div class="hero-caption">TI India · Phaltan plant</div>
  </div>
</section>
<section class="shell section two-col relationships">
  <h2 data-reveal>Who we<br>work <em>with.</em></h2>
  <dl class="ruled">
    <div data-reveal><dt>Jakson & Tube Investments of India</dt><dd>Gandhi Colour Lab is a direct vendor to Jakson and Tube Investments of India Limited.</dd></div>
    <div data-reveal><dt>Cummins projects</dt><dd>About 25 Cummins vendors commission us to produce graphics, signage and other materials for Cummins sites.</dd></div>
    <div data-reveal><dt>RK Chauhan & KB Exports</dt><dd>We supply products to RK Chauhan and work with KB Exports.</dd></div>
    <div data-reveal><dt>Gram panchayats</dt><dd>The lab also supplies products to local village councils.</dd></div>
  </dl>
</section>
<section class="applications">
  <div class="shell section">
    <div class="split-title"><h2>Across a <em>workplace.</em></h2><a class="line-link" href="work.html">All projects ${plus}</a></div>
    ${industryIndex}
  </div>
</section>
<section class="shell section feature-case">
  <div class="feature-case-image" data-reveal>${photo('industry-detail-cummins-timeline.webp',project('cummins-history-wall').alt)}</div>
  <div class="feature-case-caption" data-reveal><h2>A history<br>on the <em>wall.</em></h2><div><p class="lead">A single red line runs beneath decades of photographs and milestones at the Cummins facility in Phaltan. The taller panels at one end introduce the site.</p><a class="line-link" href="work-cummins-history-wall.html">Explore the timeline</a></div></div>
</section>
<section class="site-brief">
  <div class="shell split-photo">
    <div class="text-side" data-reveal><span class="eyebrow">Site enquiries</span><h2>What to <em>send.</em></h2>
      <p class="lead">Start with a wide view of the location and a close-up of the surface. Mark the dimensions and any openings, then add the approved artwork and your target date.</p>
      ${enquiry('contact.html?service=industry','Prepare a site brief','ink')}</div>
    <div class="studio-snapshot" data-reveal>${photo('workshop-roller-finish.webp','A close view of the finish being rolled onto a sign component.')}</div>
  </div>
</section>`;
page('industry','For industry','Factory entrances, wall graphics, engraved plates and large-format displays for businesses and institutions.',industryPage,{dark:true});

const bios=[
  ['swidin-ramanlal-gandhi','Swidin Ramanlal Gandhi','Founder & CEO','Swidin founded Gandhi Colour Lab with Ramanlal in 1998. He leads the team across photography, industrial signage, fabrication and the studio’s newer work in 3D printing and business automation.'],
  ['ramanlal-jivraj-gandhi','Ramanlal Jivraj Gandhi','Co-founder & CFO','Ramanlal helped open the original photographic lab in Phaltan. He oversees finances and budgeting across individual print orders and larger industrial commissions.']
];
const history=[
  ['1998','The first prints','Swidin and Ramanlal open the colour lab in Phaltan, making photographic prints for local families.'],
  ['2002','Digital printing','A digital photo printer joins the lab, bringing files from digital cameras to the print counter.'],
  ['2004','Signs & graphics','Work expands beyond photographs to include signs for shops, workplaces and public spaces.'],
  ['Today','The workshop grows','The team cuts and engraves materials, prints three-dimensional objects and offers AI workflow automation to organisations.']
];
page('studio','The Phaltan studio','Meet the founders, the team and the workshop behind Gandhi Colour Lab in Phaltan, Maharashtra.',`
<div class="shell">
  <div class="intro-row">
    <h1>Inside the<br><em>studio.</em></h1>
    <div><p class="lead">We opened as a photographic lab in 1998. The people behind the counter now work across print, signs, framing and fabrication.</p><a class="line-link" href="#visit">Plan a visit</a></div>
  </div>
  <figure class="team-photo"><div><button type="button" class="case-image" data-photo="0" aria-label="Enlarge the team photograph">${photo('official-team.webp','The entire Phaltan studio team with Ramanlal Jivraj Gandhi at far left and Swidin Ramanlal Gandhi at far right.','fetchpriority="high"')}<span class="magnify">${icon('Expand')}</span></button></div><figcaption>The Gandhi Colour Lab team in Phaltan, Maharashtra</figcaption></figure>
  ${photoViewer('The Phaltan team')}
  <section class="section leaders">
    <h2 data-reveal>Leading <em>the lab.</em></h2>
    <div class="leader-row">${bios.map(([file,name,role,copy])=>`<article class="bio" data-reveal>
      ${photo(file+'-studio.webp',name)}<div><span class="eyebrow">${esc(role)}</span><h3>${name}</h3><p>${copy}</p></div>
    </article>`).join('')}</div>
  </section>
</div>
<section class="history dark">
  <div class="shell section two-col">
    ${timeline(history)}
  </div>
</section>
<section class="shell section visit" id="visit">
  <div data-reveal class="visit-picture">${photo('official-studio.webp','The front counter in Shree Complex with workstations, photo samples and framed artwork.')}</div>
  <div class="visit-caption" data-reveal>
    <h2>Come <em>by.</em></h2>
    <div>${location}${directions}</div>
    <div>${phoneLink}${emailLink}${brochure}</div>
  </div>
</section>${filmDialog}`);

const options=services.map(s=>`<option value="${s.id}">${esc(s.title)}</option>`).join('');
const references=projects.map(p=>`<option value="${p.id}" data-category="${services.find(s=>s.title===p.service).id}">${esc(p.name)}</option>`).join('');
page('contact','Start a project','Prepare a project brief, contact Gandhi Colour Lab on WhatsApp or visit the Phaltan studio.',`
  <section class="shell contact">
    <div class="contact-column">
      ${indexLabel('Contact the lab')}
      <h1>Start a<br><em>project.</em></h1>
      <p class="lead">Bring a sketch, a photo or an idea. We’ll help you choose the size, material and finish.</p>
      <div class="contact-ways">
        <a href="tel:+918686467575">${icon('Phone')}${studio.phone}</a>
        <a href="mailto:${studio.email}">${icon('Mail')}${studio.email}</a>
        <a href="${esc(studio.map)}" target="_blank" rel="noopener noreferrer">${icon('MapPin')}Visit the Phaltan studio</a>
      </div>
    </div>
    <div class="brief-area">
      <form class="brief" id="brief">
        <h2>What would you like to make?</h2>
        <div class="form-pair">
          <label>Your name<input name="customer" placeholder="Full name" autocomplete="name" maxlength="80" required></label>
          <label>Organisation <small>Optional</small><input name="company" placeholder="Company or group" autocomplete="organization" maxlength="90"></label>
        </div>
        <label>Service<div class="picker"><select name="service" required>
          <option value="">Choose a service</option>${options}
          <option value="industry">Corporate or industrial project</option>
          <option value="other">Help me choose</option>
        </select>${icon('ChevronDown')}</div></label>
        <button type="button" id="include-reference" aria-controls="reference-field">${plus} Add a project reference</button>
        <label id="reference-field" hidden>Project reference<div class="picker"><select name="project"><option value="">No reference</option>${references}</select>${icon('ChevronDown')}</div></label>
        <label>Project details<textarea name="details" rows="4" maxlength="1200" required placeholder="What would you like to make? Include the size, quantity and date if you know them."></textarea></label>
        <button class="button ink" type="submit">Review your enquiry</button>
        <p class="privacy-note">Review the message here, then choose WhatsApp or email to send it.</p>
      </form>
      <div class="draft" id="draft" hidden>
        ${formStamp}
        <h2 tabindex="-1">Your enquiry</h2>
        <p data-message></p>
        <div class="action-row">
          <a class="button ink" id="whatsapp" target="_blank" rel="noopener noreferrer">${icon('MessageCircle')} Open WhatsApp</a>
          <a id="compose" class="line-link">Email instead</a>
        </div>
        <div class="draft-bottom"><button type="button" class="line-link" id="edit-brief">Edit details</button>
          <button type="button" id="copy-brief">${icon('Copy')}<span>Copy text</span></button></div>
        <p class="privacy-note" role="status">You can attach photographs in WhatsApp or your email app before sending.</p>
      </div>
    </div>
  </section>
  <section class="brief-guide"><div class="shell">
    <h2 data-reveal>What to <em>include.</em></h2>
    <div class="three-notes">
      <article data-reveal><h3>Photographs & prints</h3><p>Share the original image, the number of copies and your preferred size. Tell us if you’d like any restoration or framing.</p></article>
      <article data-reveal><h3>Signs & objects</h3><p>Show the location or object from more than one angle. Include dimensions, wording and any colours that need to match.</p></article>
      <article data-reveal><h3>Business workflows</h3><p>Describe a repeated task, who checks it and where the result needs to go. Use a sample without sensitive details.</p></article>
    </div>
  </div></section>`);
