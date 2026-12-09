const normalize = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

for (const workbench of document.querySelectorAll('[data-workbench]')) {
  const controls = workbench.querySelector('.workbench-controls');
  const buttons = [...controls.querySelectorAll('button')];
  const panels = [...workbench.querySelectorAll('.workbench-panel')];
  const activate = (index, animate = true) => {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    panels.forEach((panel, i) => {
      const entering = i === index && panel.hidden;
      panel.hidden = i !== index;
      panel.classList.toggle('is-changing', animate && entering);
    });
  };
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => activate(index));
    button.addEventListener('keydown', event => {
      const next = { ArrowRight: (index + 1) % buttons.length, ArrowLeft: (index + buttons.length - 1) % buttons.length, Home: 0, End: buttons.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      activate(next);
      buttons[next].focus();
    });
  });
  activate(0, false);
  controls.hidden = false;
}

const toolbar = document.querySelector('[data-catalog-tools]');
if (toolbar) {
  const input = toolbar.querySelector('input');
  const filters = [...toolbar.querySelectorAll('button')];
  const cards = [...document.querySelectorAll('.catalog-item')];
  const result = document.querySelector('#catalog-result');
  let active = 'all';
  function filter() {
    const search = normalize(input.value.trim());
    const words = search.split(/\s+/).filter(Boolean);
    const visible = cards.filter(card => {
      const searchable = normalize(card.textContent);
      card.hidden = (active !== 'all' && active !== card.dataset.category) || !words.every(word => searchable.includes(word));
      return !card.hidden;
    }).length;
    result.textContent = visible ? `${visible} ${visible === 1 ? 'serviço encontrado' : 'serviços encontrados'}` : 'Nenhum serviço corresponde à busca. Experimente outro termo ou categoria.';
  }
  filters.forEach(button => button.addEventListener('click', () => {
    active = button.dataset.catalogFilter;
    filters.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    filter();
  }));
  input.addEventListener('input', filter);
  toolbar.hidden = false;
  filter();
}

for (const compare of document.querySelectorAll('[data-compare]')) {
  const options = compare.querySelector('[data-compare-options]');
  const inputs = [...options.querySelectorAll('input')];
  const cards = [...compare.querySelectorAll('[data-compare-plan]')];
  function refresh() {
    const active = new Set(inputs.filter(input => input.checked).map(input => input.value));
    cards.forEach(card => { card.hidden = !active.has(card.dataset.comparePlan); });
    const status = compare.querySelector('[data-compare-status]');
    status.classList.toggle('sr-only', active.size > 0);
    status.textContent = active.size ? `${active.size} ${active.size === 1 ? 'plano' : 'planos'} na comparação` : 'Selecione um ou mais planos para comparar.';
  }
  options.addEventListener('change', refresh);
  options.hidden = false;
  refresh();
}
