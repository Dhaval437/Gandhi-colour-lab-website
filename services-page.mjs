const enquiry = service => 'contact.html?service=' + encodeURIComponent(service);

function directoryLinks(rows) {
  return rows.replace(/href="#enquire" data-service="([^"]+)"/g, (_, service) => {
    const label = service.replaceAll('&amp;', '&');
    return `href="${enquiry(label)}"`;
  });
}

export function servicesPage(serviceRows) {
  return `<main id="main" class="sv-page">
    <section class="shell sv-mast" aria-labelledby="services-title">
      <div><p class="eyebrow"><span class="rule"></span>Gandhi Colour Lab</p>
        <h1 id="services-title">Studio <em>services.</em></h1></div>
      <div class="sv-intro"><p>Print a photograph, shape a material or rethink a task at work. Our Phaltan studio takes on custom projects for individuals, businesses and institutions.</p>
        <a class="text-link" href="#directory">Explore the service directory</a></div>
    </section>
    <nav class="shell sv-jumps" aria-label="On this services page">
      <a href="#photo-print">Photographs &amp; prints</a><a href="#materials">Materials &amp; finishes</a><a href="#three-d">3D printing</a><a href="#ai">AI workflow automation</a><a href="#directory">Service directory</a>
    </nav>
    <section id="photo-print" class="sv-print-chapter"><div class="shell sv-print-grid">
      <div class="sv-print-text"><p class="eyebrow"><span class="rule"></span>Photography &amp; fine art</p>
        <h2>From print <br>to <em>frame.</em></h2>
        <p>A portrait for an album and a piece for a living-room wall call for different choices. Bring the original photograph or the largest digital file you have, along with the size you want to see in print.</p>
        <dl class="sv-print-options">
          <div><dt>Photographic prints</dt><dd>We make Noritsu silver-halide prints and passport photographs. For an older picture, tell us which marks or areas you’d like restored.</dd></div>
          <div><dt>Fine art and framing</dt><dd>Choose a canvas print, a mount or a frame to suit the work. For a piece with raised details, tell us its depth as well as its width and height.</dd></div>
        </dl>
        <a class="text-link" href="${enquiry('Photography & fine art')}">Discuss a print or frame</a>
      </div>
      <figure class="sv-print-still sv-proof-sample">
        <div class="sv-sample-mat"><img src="media/service-paper-prints.webp" width="352" height="233" alt="Loose colour prints of trees, flowers and landscapes from the Gandhi Colour Lab service brochure."></div>
        <figcaption><span>Photographic prints</span><small>Brochure illustration</small></figcaption>
      </figure>
    </div></section>
    <article id="illustrated-keepsake" class="shell sv-keepsake" aria-labelledby="sv-keepsake-title">
      <img src="media/layered-illustrated-couple-frame.webp" width="1210" height="1410" loading="lazy" alt="A white shadow box holds an illustrated couple beneath layered blue arches dotted with flowers.">
      <div><h2 id="sv-keepsake-title">An illustrated keepsake frame</h2><p>Inside the white shadow box, overlapping floral arches give the scene depth. A tiny cake, wrapped gifts and a calendar mark the couple’s occasion.</p><a class="text-link" href="contact.html?project=An%20illustrated%20keepsake%20frame">Enquire about a custom frame</a></div>
    </article>
    <section id="materials" class="shell sv-materials">
      <div class="sv-material-head"><div><p class="eyebrow"><span class="rule"></span>Materials &amp; finishes</p><h2>What will it <br><em>be made of?</em></h2></div>
        <p>Start with the surface, the place it will be used and how often it will be handled. Those details help narrow down the printing and finishing options.</p></div>
      <dl class="sv-material-list">
        <div><dt>Paper &amp; card</dt><dd>For brochures, visiting cards and invitations, share the finished size, number of copies and whether you need printing on both sides. Ask to compare a matt or gloss finish for pieces that will be handled often.</dd></div>
        <div><dt>Vinyl, flex &amp; film</dt><dd>For a banner, wall graphic, window or vehicle, send the usable dimensions and a photograph of the surface. We can discuss flex, printed vinyl, reflective vinyl or one-way vision film for the setting.</dd></div>
        <div><dt>Wood, acrylic &amp; metal</dt><dd>Bring the shape, wording and mounting position for a nameplate or panel. The lab offers CNC routing, wooden door carving, acrylic cutting and bending, and fibre laser marking on metal.</dd></div>
        <div><dt>Drawings &amp; maps</dt><dd>Give us the required sheet size and drawing scale, and say whether the copy needs colour. We print engineering plans and AutoCAD drawings and scan large paper originals.</dd></div>
        <div><dt>Fabric &amp; giftware</dt><dd>Share the artwork, quantity and intended print area for a personalised T-shirt, mug or promotional gift. Tell us when a name or image needs to change from one piece to the next.</dd></div>
      </dl>
      <div class="sv-material-example">
        <figure class="sv-example-photo"><img src="media/workshop-roller-finish.webp" width="1440" height="1080" loading="lazy" alt="A small roller applying a white finish to a round pole in the workshop."></figure>
        <div><h3>A finish applied by hand.</h3><p>A small roller follows the curve of a pole as the white coating goes on. For a sign or freestanding display, the finish of its supports is part of the brief, alongside the face and lettering.</p><a class="text-link" href="${enquiry('Signage & graphics')}">Discuss a finish for your sign</a></div>
      </div>
    </section>
    <div class="shell sv-custom-heading"><p class="eyebrow"><span class="rule"></span>Custom projects</p></div>
    <div class="shell sv-features">
      <article id="three-d" class="sv-models">
        <div class="sv-layer-example" role="img" aria-label="A process illustration showing thin horizontal layers stacking to form a rounded object."><div aria-hidden="true">${'<i></i>'.repeat(15)}</div></div>
        <div class="sv-model-copy"><h2>Custom <em>3D printing.</em></h2>
          <p>From a reference or a digital model, we can make a miniature, a display piece or a custom object. Tell us the size and finish you have in mind.</p>
          <p class="sv-brief-note"><strong>For a miniature</strong> A front and side reference, a target height and any colours that matter to the finished piece are a good starting point.</p>
          <a class="text-link" href="${enquiry('3D printing')}">Discuss a 3D project</a></div>
      </article>
    </div>
    <section id="ai" class="sv-ai" aria-labelledby="sv-ai-title"><div class="shell">
      <div class="sv-ai-lead">
        <div class="sv-ai-intro">
          <p class="eyebrow"><span class="rule"></span>For businesses &amp; organisations</p>
          <h2 id="sv-ai-title">AI workflow <em>automation.</em></h2>
          <p>When a team copies details from messages into a spreadsheet every day, that’s a good place to start. We can build a workflow that reads the message, prepares the entry and sends it to the right person for review.</p>
          <a class="text-link" href="${enquiry('AI for organisations')}">Discuss your workflow</a>
        </div>
        <figure class="sv-ai-example">
          <figcaption><span>Illustrative workflow</span><strong>From meeting note to task</strong></figcaption>
          <div class="sv-ai-note"><h3>Meeting note</h3><blockquote>“Meera will order two new trays for the packing bench by Friday.”</blockquote></div>
          <div class="sv-ai-task"><h3>Draft tracker entry</h3><dl><div><dt>Action</dt><dd>Order two packing trays</dd></div><div><dt>Owner</dt><dd>Meera</dd></div><div><dt>Due</dt><dd>Friday</dd></div></dl></div>
          <p class="sv-ai-review">Meera checks the entry before it goes on the team’s task list.</p>
        </figure>
      </div>
      <div class="sv-ai-services">
        <h3>What we can automate</h3>
        <dl>
          <div><dt>Customer enquiries</dt><dd>Turn an incoming request into a draft brief, flag missing details and prepare a follow-up for your sales team to review.</dd></div>
          <div><dt>Document and form entry</dt><dd>Extract quantities, dates and reference numbers from forms or order sheets, then prepare a spreadsheet row for checking.</dd></div>
          <div><dt>Reporting and handovers</dt><dd>Bring together updates from the week, summarise open tasks and highlight items that need a decision at the next handover.</dd></div>
        </dl>
      </div>
      <div class="sv-ai-scope"><h3>Plan a first workflow</h3><div><p>Pick one task and bring a sample with fictional details. Together we’ll map the tools you use, agree what the output should look like and decide who signs it off. That gives us a scope for a small pilot your team can test.</p><a class="text-link" href="${enquiry('AI for organisations')}">Enquire about automation</a></div></div>
    </div></section>
    <section id="directory" class="sv-directory" aria-labelledby="directory-title"><div class="shell sv-dir-layout">
      <div class="sv-dir-intro">
        <h2 id="directory-title">Service <em>directory.</em></h2>
        <p>Find a print process, a finishing option or a digital service for your project.</p>
        <a class="text-link" href="gandhi-colour-lab-brochure.pdf" download>Download the brochure <small>PDF · 6.5 MB</small></a>
      </div>
      <div class="sv-dir-list">
        <div id="service-search-field" class="sv-search" hidden>
          <label for="service-search">Search services</label>
          <div class="sv-input-wrap"><span aria-hidden="true"></span><input id="service-search" type="search" placeholder="Try framing, vinyl or automation" autocomplete="off"></div>
          <p id="service-count" class="sr-only" aria-live="polite"></p>
        </div>
        ${directoryLinks(serviceRows)}
        <p id="service-empty" hidden>No services match that search. Try a material or a shorter term.</p>
      </div>
    </div></section>
    <script src="services.js" defer></script>
  </main>`;
}
