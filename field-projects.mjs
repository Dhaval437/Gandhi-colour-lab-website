export const fieldProjects = [
  {
    id: 'rkc-bridge-sign',
    name: 'RKC bridge panels',
    category: 'Graphics & signage',
    service: 'Signage & graphics',
    type: 'Large-format roadside signage',
    cover: 'rkc-bridge-panel.webp',
    alt: 'A large roadside panel with a bridge illustration on the left and the white RKC mark on navy on the right.',
    intro: 'Two roadside panels carry the RKC mark. The first pairs a bridge illustration with white lettering on navy. The second uses an olive panel and a large blue number to draw attention to its environmental message.',
    custom: 'For a roadside display, share the panel dimensions, a photograph of the approach and the message readers need to take in at a glance. Include the approved logo and any illustrations you want to use.',
    galleryCredit: 'Project film still',
    gallery: [
      ['rkc-bridge-panel.webp', 'The bridge display', 'A wide navy-and-white RKC panel shows an illustrated bridge above the roadside barrier.'],
    ],
  },
];

export function fieldStory(project) {
  if (project.id === 'rkc-bridge-sign') {
    return `<section class="field-story field-film" aria-labelledby="field-story-heading">
      <div class="field-story-copy"><p class="eyebrow"><span class="rule"></span>Process film</p>
        <h2 id="field-story-heading">On the <em>printer.</em></h2>
        <p>Follow the printhead as it travels across the roll. Below it, the blue RKC letters and red accent are already visible on the white sheet.</p>
        <a class="text-link" href="media/rkc-roadside-flags-panel.webp">View the companion roadside panel</a>
      </div>
      <figure class="field-video"><video controls muted playsinline preload="none" poster="media/rkc-large-format-printing.webp" width="288" height="384" aria-label="Wide-format printing of RKC graphics" aria-describedby="field-film-caption">
        <source src="media/rkc-printing-process.mp4" type="video/mp4">
        <a href="media/rkc-printing-process.mp4">Open the printing film</a>
      </video><figcaption id="field-film-caption">Wide-format printing of the RKC artwork · 7 seconds · Silent film</figcaption></figure>
    </section>`;
  }
  return '';
}
