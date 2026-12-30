(() => {
  const search = document.getElementById('guide-search');
  const category = document.getElementById('guide-category');
  const count = document.getElementById('guide-count');
  const empty = document.getElementById('guide-empty');
  const sections = [...document.querySelectorAll('[data-guide-group]')];
  if (!search || !category || !count || !empty || !sections.length) return;

  function filter() {
    const terms = search.value.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
    let visibleCount = 0;
    for (const section of sections) {
      let matches = 0;
      const groupMatches = category.value === 'all' || category.value === section.dataset.guideGroup;
      for (const card of section.querySelectorAll('[data-search]')) {
        const visible = groupMatches && terms.every(term => card.dataset.search.includes(term));
        card.hidden = !visible;
        if (visible) matches++;
      }
      section.hidden = matches === 0;
      visibleCount += matches;
    }
    count.textContent = `${visibleCount} calculator guide${visibleCount === 1 ? '' : 's'}`;
    empty.hidden = visibleCount > 0;
  }

  const params = new URLSearchParams(location.search);
  search.value = (params.get('q') || '').slice(0, 120);
  const savedCategory = params.get('category');
  if ([...category.options].some(option => option.value === savedCategory)) category.value = savedCategory;
  search.addEventListener('input', filter);
  category.addEventListener('change', filter);
  filter();
})();
