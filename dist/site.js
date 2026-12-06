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

const filters = Array.from(document.querySelectorAll('[data-filter]'));
const cards = Array.from(document.querySelectorAll('.work-card'));
if (filters.length) filters[0].closest('.filter-bar').hidden = false;
filters.forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.filter;
  filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  let visible = 0;
  cards.forEach(card => {
    card.hidden = category !== 'All work' && card.dataset.category !== category;
    if (!card.hidden) visible++;
  });
  document.querySelector('#filter-status').textContent = visible + (visible === 1 ? ' project shown' : ' projects shown');
}));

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
  const defaultPrompt = brief.placeholder;
  function updateBriefPrompt() {
    const isAutomation = choice.value === 'AI for organisations';
    briefLabel.textContent = isAutomation ? 'Which workflow would you like to automate?' : defaultLabel;
    brief.placeholder = isAutomation
      ? 'How does the task start, which tools does your team use, and what should someone review?'
      : defaultPrompt;
  }
  updateBriefPrompt();
  choice.addEventListener('change', updateBriefPrompt);
  const message = document.createElement('input');
  message.type = 'hidden';
  message.name = 'text';
  brief.removeAttribute('name');
  briefForm.append(message);
  brief.addEventListener('input', () => brief.setCustomValidity(''));
  briefForm.addEventListener('submit', event => {
    const content = brief.value.trim();
    if (!content) {
      event.preventDefault();
      brief.setCustomValidity('Please add a few words about your project.');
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
  const selection = [
    '.home-work .work-card:first-child .work-img',
    '.field-panorama > img',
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
  const photographs = Array.from(document.querySelectorAll(selection)).filter(element =>
    element.getBoundingClientRect().top >= viewportHeight
  ).slice(0, 3);
  if (!photographs.length) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      entry.target.classList.add('editorial-photo-entered');
    }
  });
  photographs.forEach(photograph => observer.observe(photograph));
}

observeEditorialPhotographs();
