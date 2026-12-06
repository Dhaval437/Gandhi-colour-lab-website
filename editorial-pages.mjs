const industrialEnquiry = 'contact.html?service=Corporate%20or%20industrial%20project';
const studioMap = 'https://www.google.com/maps/search/?api=1&query=Gandhi+Colour+Lab+Shree+Complex+Narali+Baug+Phaltan+415523';
const industrialCases = [
  ['destination-zero', 'Workplace graphics', 'Destination Zero', 'A landscape graphic wraps around the doors and corners of a workplace corridor.'],
  ['industrial-sign', 'Industrial signage', 'TI India signage', 'An illuminated entrance sign and bilingual pylon identify the Phaltan plant.'],
  ['industrial-panel-labels', 'Equipment identification', 'Industrial panel labels', 'A coordinated set of compact black plates carries white equipment lettering.'],
  ['cummins-history-wall', 'Corporate displays', 'The Cummins history wall', 'Archival photographs and dates trace the company’s history across an interior wall.'],
  ['rkc-bridge-sign', 'Roadside signage', 'RKC bridge panels', 'Two outdoor panels combine the RKC mark with bridge imagery and large-format text.'],
];

export function industryPage() {
  return `<main id="main" class="editorial-page ind-page">
    <section class="ind-intro" aria-labelledby="ind-title">
      <div class="shell ind-intro-grid">
        <div class="ind-intro-copy">
          <p class="eyebrow"><span class="rule"></span>For industry</p>
          <h1 id="ind-title">Print for<br><em>industry.</em></h1>
          <p>From the sign at a factory gate to the graphics along an office corridor, we make print and signage for the places people work.</p>
          <a class="button" href="${industrialEnquiry}">Discuss an industrial project</a>
        </div>
        <figure class="ind-pylon">
          <img src="media/industry-ti-pylon.webp" width="1050" height="1293" fetchpriority="high" alt="The illuminated TI India and Murugappa marks on the bilingual entrance pylon at the Phaltan plant.">
          <figcaption>Tube Investments of India Limited <span>Phaltan, Maharashtra</span></figcaption>
        </figure>
      </div>
    </section>
    <nav class="shell ed-jumps" aria-label="On the industry page">
      <a href="#relationships">Organisations</a><a href="#applications">Applications</a><a href="#industrial-work">Selected work</a><a href="#site-brief">Preparing a brief</a>
    </nav>
    <section id="relationships" class="shell ed-block ind-clients" aria-labelledby="ind-clients-title">
      <div class="ed-section-copy">
        <p class="eyebrow"><span class="rule"></span>Client relationships</p>
        <h2 id="ind-clients-title">Who we<br><em>work with.</em></h2>
      </div>
      <dl class="ind-client-list">
        <div><dt>Direct vendor relationships</dt><dd><strong>Jakson</strong><strong>Tube Investments of India Limited</strong><p>Both companies commission work directly from Gandhi Colour Lab.</p></dd></div>
        <div><dt>Vendor-commissioned work</dt><dd><strong>Cummins projects</strong><p>Around 25 Cummins vendors commission our lab to deliver work for Cummins.</p><a class="text-link" href="work-cummins-history-wall.html">View the Phaltan history wall</a></dd></div>
        <div><dt>Products supplied to</dt><dd><strong>RK Chauhan</strong><strong>Gram panchayats</strong></dd></div>
        <div><dt>Also working with</dt><dd><strong>KB Exports</strong></dd></div>
      </dl>
    </section>
    <section id="applications" class="ind-apps ed-block"><div class="shell">
      <div class="ed-chapter-head"><div><p class="eyebrow"><span class="rule"></span>Applications</p><h2>Across a <br><em>working site.</em></h2></div>
        <p>A gate sign is read from a distance. A panel label is read at arm’s length. The starting point for both is where the information belongs and who needs to read it.</p></div>
      <dl class="ed-facts">
        <div><dt>Entrances &amp; identity</dt><dd>For a gate, pylon or reception sign, share the approach from the road or entrance. Include the approved logo, the scripts required and whether people will need to read the sign after dark.</dd></div>
        <div><dt>Walls &amp; wayfinding</dt><dd>For corridor graphics, display panels and directional signs, show the complete wall. Mark doorways, corners and fixtures so the artwork can be laid out around them.</dd></div>
        <div><dt>Plates &amp; identification</dt><dd>For metal plates or equipment labels, supply the wording in a table with one row per label. Add the finished size and quantity, and flag any serial numbers or barcodes that change.</dd></div>
        <div><dt>Drawings &amp; site records</dt><dd>Send the drawing file or bring the original plan for large-format scanning. Mark the required sheet size, scale, colour and number of sets so everyone works from the same revision.</dd></div>
      </dl>
    </div></section>
    <section id="industrial-work" class="ind-work ed-block" aria-labelledby="ind-work-title">
      <div class="shell">
        <div class="ed-work-heading"><p class="eyebrow"><span class="rule"></span>Selected projects</p><h2 id="ind-work-title">From the lab<br><em>to the site.</em></h2></div>
        <article id="workplace-values" class="ind-values" aria-labelledby="ind-values-title">
          <img src="media/workplace-values-lobby.webp" width="1248" height="1450" loading="lazy" alt="Red mission and values lettering on staggered pale stone panels above a lobby seating area.">
          <div><h3 id="ind-values-title">Workplace values lettering</h3><p>In this lobby, each value occupies a separate stone panel. Slim red strips follow the panel edges and carry the colour of the lettering across the wall.</p><a class="text-link" href="contact.html?project=Workplace%20values%20lettering">Discuss workplace graphics</a></div>
        </article>
        <div class="ind-case-index">
          ${industrialCases.map(([id, type, name, note]) => `<article><p>${type}</p><h3><a href="work-${id}.html">${name}</a></h3><p>${note}</p></article>`).join('')}
        </div>
      </div>
    </section>
    <section id="site-brief" class="ind-brief"><div class="shell ed-block ed-brief-photo">
      <figure class="ind-measure"><div class="ind-elevation" role="img" aria-label="Illustrative wall elevation showing the wall width, height, print area and a doorway to measure.">
        <span class="ind-width" aria-hidden="true">Wall width</span>
        <div class="ind-wall" aria-hidden="true"><span class="ind-height">Height</span><span class="ind-print-area">Print area</span><span class="ind-door">Doorway</span></div>
      </div><figcaption>A wall measurement sketch. Mark the overall size and any openings.</figcaption></figure>
      <div class="ed-section-copy"><p class="eyebrow"><span class="rule"></span>Project enquiries</p><h2 id="ind-enquiry-title">Prepare a <br><em>site brief.</em></h2>
        <p>A few site details help us discuss material, size and placement with your team.</p>
        <ul class="ed-brief-list">
          <li><strong>Show the location</strong><span>One wide photograph to show the approach, and a closer view of the surface or equipment.</span></li>
          <li><strong>Mark the dimensions</strong><span>Usable width and height, the unit of measurement and the approximate distance from the reader.</span></li>
          <li><strong>Gather the artwork</strong><span>Current logos, approved wording in each language, brand colours and any revision references.</span></li>
          <li><strong>Describe the order</strong><span>Quantity for each version, intended indoor or outdoor use, delivery location and target date.</span></li>
        </ul>
        <a class="button" href="${industrialEnquiry}">Share your project brief</a>
      </div>
    </div></section>
  </main>`;
}

export function studioPage() {
  return `<main id="main" class="editorial-page lab-page">
    <section class="lab-intro" aria-labelledby="lab-title">
      <div class="shell lab-intro-grid">
        <div class="lab-intro-copy">
          <p class="eyebrow"><span class="rule"></span>The studio</p>
          <h1 id="lab-title">Our people,<br><em>our place.</em></h1>
          <p>Gandhi Colour Lab first opened in Phaltan in 1998. A family photograph, a factory sign and a hand-painted miniature can all begin with a conversation at this counter.</p>
          <a class="text-link" href="#visit">Visit the studio</a>
        </div>
        <figure class="lab-team"><img src="media/official-team.webp" width="1728" height="1152" alt="The full Gandhi Colour Lab team outside the Phaltan studio, with Ramanlal Jivraj Gandhi at far left and Swidin Ramanlal Gandhi at far right." fetchpriority="high"><figcaption>The Phaltan team, with Ramanlal Jivraj Gandhi at the far left and Swidin Ramanlal Gandhi at the far right.</figcaption></figure>
      </div>
    </section>
    <nav class="shell ed-jumps" aria-label="On the studio page">
      <a href="#leadership">Leadership</a><a href="#history">Our history</a><a href="#counter">At the counter</a><a href="#studio-work">In the workshop</a><a href="#visit">Plan a visit</a>
    </nav>
    <section id="leadership" class="shell ed-block lab-leadership" aria-labelledby="leadership-title">
      <div class="ed-section-copy"><p class="eyebrow"><span class="rule"></span>Leadership</p><h2 id="leadership-title">Leading <em>the lab.</em></h2></div>
      <div class="lab-leaders">
        <article><img class="leader-portrait" src="media/swidin-ramanlal-gandhi-studio.webp" width="600" height="750" loading="lazy" decoding="async" alt="Swidin Ramanlal Gandhi"><p class="leader-role">Founder &amp; Chief Executive Officer</p><h3>Swidin Ramanlal Gandhi</h3><p class="leader-bio">Swidin founded Gandhi Colour Lab with Ramanlal in Phaltan in 1998. Today he leads a studio that has grown from photographic printing into industrial signage, custom fabrication, 3D printing and AI solutions for organisations.</p></article>
        <article><img class="leader-portrait" src="media/ramanlal-jivraj-gandhi-studio.webp" width="600" height="750" loading="lazy" decoding="async" alt="Ramanlal Jivraj Gandhi"><p class="leader-role">Co-founder &amp; Chief Financial Officer</p><h3>Ramanlal Jivraj Gandhi</h3><p class="leader-bio">Ramanlal helped establish the original colour lab in Phaltan. As CFO, he oversees the studio’s finances and budgeting across its photographic work, personalised orders and industrial commissions.</p></article>
      </div>
    </section>
    <section id="history" class="shell ed-block lab-history" aria-labelledby="history-title">
      <div class="ed-section-copy"><p class="eyebrow"><span class="rule"></span>Our history</p><h2 id="history-title">It began<br><em>with a print.</em></h2></div>
      <ol class="lab-timeline">
        <li><span>1998</span><div><h3>The lab opens</h3><p>Gandhi Colour Lab begins photographic printing in Phaltan.</p></div></li>
        <li><span>2002</span><div><h3>Digital photo printing</h3><p>A digital photo printing machine joins the lab.</p></div></li>
        <li><span>2004</span><div><h3>Graphics and signage</h3><p>The studio expands into signs and graphics for shops, workplaces and public spaces.</p></div></li>
        <li><span>Today</span><div><h3>3D printing and business automation</h3><p>Alongside print and fabrication, we make custom 3D pieces. Businesses can also commission AI workflows for tasks such as organising enquiries and preparing reports for review.</p></div></li>
      </ol>
    </section>
    <section id="counter" class="lab-counter">
      <figure class="lab-room"><img src="media/official-studio.webp" width="2000" height="903" alt="Inside the Phaltan lab, with the front counter, workstations and framed prints on display." loading="lazy"><figcaption class="shell">The front counter and print display, Gandhi Colour Lab</figcaption></figure>
      <div class="shell ed-block lab-counter-grid"><div class="ed-section-copy"><p class="eyebrow"><span class="rule"></span>At the counter</p><h2>Bring what <br>you <em>have.</em></h2></div>
        <div class="lab-counter-notes">
          <div><h3>An old photograph</h3><p>Bring the original if you can. Show us the people or details you want to keep, any areas you want retouched and the size of the print or frame you have in mind.</p></div>
          <div><h3>A drawing or a logo</h3><p>A digital file gives us a starting point for a brochure, a sign or a cut panel. A photograph of the wall or object helps us understand how the artwork will be seen.</p></div>
          <div><h3>An object or a reference</h3><p>For a personalised gift or miniature, bring a reference image and approximate dimensions. We can discuss the shape, colours and finish while looking at the details together.</p></div>
        </div>
      </div>
    </section>
    <section id="studio-work" class="shell ed-block lab-craft">
      <div class="ed-chapter-head"><div><p class="eyebrow"><span class="rule"></span>In the workshop</p><h2>Before it <br><em>leaves the lab.</em></h2></div>
        <p>A photograph, a carved plaque and a mounted print can all start as artwork on a screen. Their paths through the workshop depend on what the finished piece needs to do.</p></div>
      <div class="lab-production">
        <article><h3>Print</h3><p>Noritsu photographic processing, digital production printing and large-format printing give the lab different ways to work with photographs, paper and roll media.</p></article>
        <article><h3>Shape</h3><p>A CNC router can follow a pattern in wood. A laser can cut or engrave a design, while metal marking gives equipment plates their lettering.</p></article>
        <article><h3>Finish</h3><p>A mount holds a print away from its frame. A laminate protects a surface. On a miniature, hand painting brings out the folds, colours and details of the figure.</p></article>
      </div>
      <a class="text-link" href="work.html">Explore the finished work</a>
    </section>
    <section id="visit" class="shell ed-block lab-visit" aria-labelledby="visit-title">
      <div class="ed-section-copy"><p class="eyebrow"><span class="rule"></span>Visit us</p><h2 id="visit-title">Come by<br><em>the studio.</em></h2><p>Bring your photograph, artwork or reference with you. We can look at the size, material and finish together.</p></div>
      <div class="lab-visit-details"><address><strong>Gandhi Colour Lab</strong><br>Shree Complex, Narali Baug<br>Phaltan, Dist. Satara<br>Maharashtra 415523</address><a class="text-link" href="${studioMap}" target="_blank" rel="noopener">Get directions on Google Maps</a>
        <div class="lab-visit-contact"><a href="tel:+918686467575">+91 86864 67575</a><a href="mailto:gclphaltan@gmail.com">gclphaltan@gmail.com</a></div>
        <a class="button" href="contact.html">Start a project</a>
      </div>
    </section>
  </main>`;
}
