const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#mobile-menu');
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  menu.hidden = !open;
}
menuButton.hidden = false;
menuButton.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('click', event => {
  if (!menu.hidden && !event.target.closest('.site-header')) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!menu.hidden && !event.target.closest('.site-header')) setMenu(false);
});
matchMedia('(min-width: 901px)').addEventListener('change', event => {
  if (event.matches) setMenu(false);
});

const materialControls = document.querySelector('.material-tabs');
if (materialControls) {
  const choices = [...materialControls.querySelectorAll('[data-material]')];
  function chooseMaterial(active) {
    choices.forEach(choice => {
      const selected = choice === active;
      choice.setAttribute('aria-pressed', String(selected));
      document.getElementById(choice.getAttribute('aria-controls')).hidden = !selected;
    });
  }
  choices.forEach(choice => choice.addEventListener('click', () => chooseMaterial(choice)));
  chooseMaterial(choices[0]);
  materialControls.hidden = false;
}

const archiveTools = document.querySelector('#archive-tools');
if (archiveTools) {
  const search = document.querySelector('#project-search');
  const category = document.querySelector('#project-category');
  const filters = Array.from(archiveTools.querySelectorAll('[data-filter]'));
  const cards = Array.from(document.querySelectorAll('#project-results [data-project]'), element => ({
    element,
    text: [element.querySelector('h3').textContent, element.querySelector('.card-type').textContent, element.dataset.category].join(' ').toLowerCase(),
  }));
  const status = document.querySelector('#filter-status');
  const empty = document.querySelector('#project-empty');
  const all = category.options[0].value;
  const requested = new URLSearchParams(location.search).get('category');
  if (filters.some(button => button.dataset.filter === requested)) category.value = requested;

  function showMatches() {
    const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const {element, text} of cards) {
      element.hidden = (category.value !== all && element.dataset.category !== category.value) || !words.every(word => text.includes(word));
      if (!element.hidden) visible++;
    }
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category.value)));
    status.textContent = visible === cards.length ? cards.length + ' projects' : visible + ' of ' + cards.length + ' projects';
    empty.hidden = visible > 0;
  }
  function chooseCategory(value) {
    category.value = value;
    const url = new URL(location.href);
    if (value === all) url.searchParams.delete('category');
    else url.searchParams.set('category', value);
    history.replaceState(history.state, '', url);
    showMatches();
  }
  filters.forEach(button => button.addEventListener('click', () => chooseCategory(button.dataset.filter)));
  category.addEventListener('change', () => chooseCategory(category.value));
  search.addEventListener('input', showMatches);
  document.querySelector('#project-reset').addEventListener('click', () => {
    search.value = '';
    chooseCategory(all);
    search.focus();
  });
  archiveTools.hidden = false;
  showMatches();
}

const briefForm = document.querySelector('#brief-form');
if (briefForm) {
  const choice = document.querySelector('#service-choice');
  const brief = document.querySelector('#brief');
  const query = new URLSearchParams(location.search);
  const requested = query.get('service');
  if (Array.from(choice.options).some(option => option.value === requested)) choice.value = requested;
  const presets = JSON.parse(briefForm.dataset.projectPresets);
  const project = presets.find(item => item.name === query.get('project'));
  if (project) {
    choice.value = project.service;
    brief.value = 'I’m interested in a project like “' + project.name + '”. ';
  }
  const briefLabel = document.querySelector('#brief-label');
  const defaultLabel = briefLabel.textContent;
  const briefHint = document.querySelector('#brief-hint');
  const defaultHint = briefHint.textContent;
  const briefError = document.querySelector('#brief-error');
  const serviceHints = {
    'Photography & fine art': 'Tell us what you would like printed, restored or framed, and the finished size.',
    'Commercial printing': 'Include the item, finished size, number of copies and any deadline.',
    'Signage & graphics': 'Describe the location, surface and approximate sign size. Mention whether it will be indoors or outside.',
    'Technical printing & scanning': 'Tell us the sheet size, drawing scale and whether you need a colour copy.',
    'CNC & laser work': 'Describe the material, dimensions and the detail to cut, carve or engrave.',
    'Personalised merchandise': 'Tell us the item, quantity and what should appear on it.',
    '3D printing': 'Describe the object, its approximate size and finish. Mention any model file or reference you have.',
    'AI for organisations': 'Describe how the task starts, which tools your team uses and who checks the result.',
    'Corporate or industrial project': 'Include the site, application, quantities and target date if known.'
  };
  function updateBriefPrompt() {
    briefLabel.textContent = choice.value === 'AI for organisations' ? 'Which workflow would you like to automate?' : defaultLabel;
    briefHint.textContent = serviceHints[choice.value] || defaultHint;
  }
  updateBriefPrompt();
  choice.addEventListener('change', updateBriefPrompt);
  const message = document.createElement('input');
  message.type = 'hidden';
  message.name = 'text';
  brief.removeAttribute('name');
  briefForm.append(message);
  brief.addEventListener('invalid', () => {
    brief.setAttribute('aria-invalid', 'true');
    brief.setAttribute('aria-describedby', 'brief-hint brief-error');
    briefError.hidden = false;
  });
  brief.addEventListener('input', () => {
    brief.setCustomValidity('');
    if (brief.value.trim()) {
      brief.removeAttribute('aria-invalid');
      brief.setAttribute('aria-describedby', 'brief-hint');
      briefError.hidden = true;
    }
  });
  briefForm.addEventListener('submit', event => {
    const content = brief.value.trim();
    if (!content) {
      event.preventDefault();
      brief.setCustomValidity(briefError.textContent);
      brief.reportValidity();
      return;
    }
    const serviceName = choice.selectedOptions[0].textContent;
    message.value = 'Hello Gandhi Colour Lab,' + (choice.value ? '\nI’m interested in ' + serviceName + '.' : '') + '\n\n' + content;
  });
}
const displaySwitch = document.querySelector('[data-display-switch]');
if (displaySwitch) {
  displaySwitch.hidden = false;
  const displayed = document.querySelector('#project-feature');
  const description = document.querySelector('#project-feature-caption');
  const modes = Array.from(displaySwitch.querySelectorAll('button'));
  modes.forEach(button => button.addEventListener('click', () => {
    displayed.src = 'media/' + button.dataset.image;
    displayed.alt = button.dataset.alt;
    description.textContent = button.dataset.caption;
    modes.forEach(mode => mode.setAttribute('aria-pressed', String(mode === button)));
  }));
}

// Editorial photographs are fully visible before registration and if observation fails.
function observeEditorialPhotographs() {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const home = document.querySelector('.home-page');
  const selection = home ? [
    '.catalogue-piece', '.field-panorama', '.material-deck', '.procession-plate',
    '.digital-pair', '#services h2', '#people h2'
  ].join(', ') : [
    '.letter-wide > img',
    '.home-studio .studio-photo',
    '.portfolio-page .work-card:nth-child(3n + 1) .work-img',
    '.sv-print-still > img',
    '.sv-models figure > img',
    '.ind-project:first-child .ind-project-image',
    '.ed-detail-still > img',
    '.lab-room > img',
    '.lab-process-shot:first-child > img',
    '.project-story-crop',
    '.detail-photo:nth-child(2) > img'
  ].join(', ');
  const viewportHeight = document.documentElement.clientHeight;
  const candidates = Array.from((home || document).querySelectorAll(selection)).filter(element =>
    element.getBoundingClientRect().top >= viewportHeight
  );
  const photographs = home ? candidates : candidates.slice(0, 3);
  if (!photographs.length) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      entry.target.classList.add(home ? 'home-entry' : 'editorial-photo-entered');
    }
  });
  photographs.forEach(photograph => observer.observe(photograph));
}

observeEditorialPhotographs();
