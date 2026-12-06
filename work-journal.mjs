// Each single-image commission has a permanent section address in the portfolio.
export const journalItems = [
  {
    id: 'butterfly-wall', name: 'The butterfly wall', category: 'Graphics & signage', service: 'Signage & graphics', type: 'Workplace display',
    image: 'butterfly-wall-installation.webp', alt: 'A tree and a green strip of grass wrap around a corner beneath a group of raised coloured butterflies.',
    intro: 'A volunteer programme display turns the corner of a room. Grass runs along the foot of the wall, and colourful butterflies rise through the branches beside the programme text.',
    note: 'A close look reveals how the colour is built up. Some wings sit proud of the printed branches and cast their own shadows.',
  },
  {
    id: 'heritage-figures', name: 'Historical display figures', category: 'Display pieces', service: '3D printing', type: 'Figurines for display',
    image: 'heritage-figures-unpainted.webp', width: 1700, height: 619, alt: 'Pale standing and mounted figures arranged on individual bases across the workshop cutting mat.',
    intro: 'On the worktable, the silhouettes are easy to compare. A mounted rider reaches out across the space in front of the horse, while the standing figures keep a narrower profile.',
    note: 'For a set like this, the dimensions of the shelf matter as much as the height of each figure. A single row gives the horses and outstretched arms room to read.',
  },
  {
    id: 'salon-fascia', name: 'Manisha’s Ladies for You', category: 'Graphics & signage', service: 'Signage & graphics', type: 'Bilingual shopfront lettering',
    image: 'salon-shop-lettering.webp', width: 1700, height: 501, alt: 'The white Ladies for You shop fascia with raised red English and Marathi lettering and a black profile illustration.',
    intro: 'The salon name runs across the fascia in English and Marathi. A black profile at one end and a row of services underneath leave both versions of the name easy to pick out.',
    note: 'Seen across the frontage, the two scripts share the same red colour while keeping their own letter heights and spacing.',
  },
  {
    id: 'wari-placards', name: 'Wari procession placards', category: 'Commercial print', service: 'Signage & graphics', type: 'Marathi campaign graphics',
    image: 'marathi-procession-placards.webp', width: 1700, height: 1155, alt: 'A batch of handheld Marathi placards with white handles, printed illustrations and large lettering about equality.',
    intro: 'Short Marathi messages about equality share space with illustrations drawn from the Wari pilgrimage. Large headlines carry the message above a smaller line of supporting information.',
    note: 'The workshop photograph shows the boards stacked with their white handles in place, ready to be held above a moving crowd.',
  },
  {
    id: 'peacock-stationery', name: 'Peacock wedding stationery', category: 'Commercial print', service: 'Commercial printing', type: 'Printed wedding envelopes',
    image: 'peacock-wedding-stationery.webp', width: 1550, height: 1055, alt: 'Stacks of white wedding envelopes with a peacock and green botanical border printed along the edges.',
    intro: 'A peacock sits among leaves and flowers along the edge of each envelope. The open white centre leaves space for the recipient.',
    note: 'Seen in a stack, the border shows how the design repeats across a whole wedding order.',
  },
  {
    id: 'devotional-panel', name: 'Swami Samarth devotional panel', category: 'Display pieces', service: 'Signage & graphics', type: 'Decorative lettering',
    image: 'red-gold-devotional-panel.webp', width: 1680, height: 1040, alt: 'A red devotional panel with gold-tone Devanagari lettering, an arched inscription and fine linear borders.',
    intro: 'Gold-tone lettering stands out against the red field. A curved inscription sits above the central name, with fine lines and corner ornaments enclosing the composition.',
    note: 'The mirror-like finish catches the light differently across each stroke. Keeping the centre open makes the lettering easier to read.',
  },
];

export const homeDisplay = {
  id: 'ganesh-procession', name: 'Ganesh procession standees', category: 'Display pieces', service: 'Personalised merchandise',
  type: 'Tabletop cut-outs', url: 'index.html#ganesh-procession',
};
export const serviceExamples = [
  { id: 'workplace-values', name: 'Workplace values lettering', category: 'Graphics & signage', service: 'Signage & graphics', type: 'Lobby graphics', url: 'industry.html#workplace-values' },
  { id: 'illustrated-keepsake', name: 'An illustrated keepsake frame', category: 'Framing & gifts', service: 'Photography & fine art', type: 'Layered shadow box', url: 'services.html#illustrated-keepsake' },
];
export const homePreviews = [
  { id: 'rkc-bridge-sign', image: 'rkc-roadside-flags-panel.webp', width: 1500, height: 1074, alt: 'An olive and cream RKC roadside panel with navy lettering beside a flagpole.', caption: 'An olive field meets a cream panel at a diagonal on one of two large-format roadside displays for RKC.' },
  { id: 'heritage-figures', image: 'heritage-figures-copper.webp', width: 1600, height: 994, alt: 'Mounted and standing display figures finished in copper tones on the studio shelf.', caption: 'A copper-coloured finish brings out the folds of clothing on the standing figures and mounted riders.' },
];

const enquire = p => 'contact.html?project=' + encodeURIComponent(p.name);
export function archiveLead(p) {
  return `<article id="${p.id}" class="archive-feature" aria-labelledby="archive-feature-title">
  <figure><img src="media/${p.image}" width="1700" height="998" alt="${p.alt}" fetchpriority="high"><figcaption><span>${p.type}</span><h2 id="archive-feature-title">${p.name}</h2></figcaption></figure>
  <details class="archive-feature-notes"><summary>Project notes</summary><div><p>${p.intro}</p><p>${p.note}</p><a class="text-link" href="${enquire(p)}">Enquire about wall graphics</a></div></details>
  </article>`;
}

export function archiveJournal(items) {
  return `<section id="photo-journal" class="shell journal-section x-section" aria-labelledby="journal-heading">
  <div class="x-heading"><div><p class="eyebrow"><span class="rule"></span>Studio photographs</p><h2 id="journal-heading">From the <em>archive.</em></h2></div><p>Work as it appeared on the bench, on a shelf and out on the street.</p></div>
  <div class="journal-plates">${items.map(p=>`<article class="journal-plate" id="${p.id}"><figure><img src="media/${p.image}" width="${p.width}" height="${p.height}" alt="${p.alt}" loading="lazy" decoding="async"></figure><div class="journal-plate-copy"><p class="eyebrow">${p.type}</p><h3>${p.name}</h3><p>${p.intro}</p><p>${p.note}</p><a class="text-link" href="${enquire(p)}">Discuss a similar project</a></div></article>`).join('')}</div></section>`;
}
