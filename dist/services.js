(() => {
  const search = document.querySelector('#service-search');
  const rows = [...document.querySelectorAll('.sv-directory details')];
  const count = document.querySelector('#service-count');
  const clear = document.querySelector('#clear-service-search');
  const empty = document.querySelector('#service-empty');
  if (!search || !rows.length) return;

  const descriptions = rows.map(row => row.textContent.toLocaleLowerCase('en-IN'));
  let previouslyOpen = null;

  function filterRows() {
    const words = search.value.trim().toLocaleLowerCase('en-IN').split(/\s+/).filter(Boolean);
    if (words.length && !previouslyOpen) previouslyOpen = rows.map(row => row.open);
    let matches = 0;
    rows.forEach((row, index) => {
      const match = words.every(word => descriptions[index].includes(word));
      row.hidden = !match;
      if (words.length) row.open = match;
      else if (previouslyOpen) row.open = previouslyOpen[index];
      if (match) matches += 1;
    });
    if (!words.length) previouslyOpen = null;
    clear.hidden = !search.value;
    empty.hidden = matches !== 0;
    count.textContent = words.length ? matches + (matches === 1 ? ' matching service.' : ' matching services.') : '';
  }

  search.addEventListener('input', filterRows);
  clear.addEventListener('click', () => {
    search.value = '';
    filterRows();
    search.focus();
  });
  document.querySelector('#service-search-field').hidden = false;
  filterRows();
})();
