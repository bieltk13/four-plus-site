import { billing, conflicts, money, offerPrice, summarize } from './commerce.mjs';
import { whatsappUrl } from './lead.mjs';

const builder = document.querySelector('[data-builder]');
const data = JSON.parse(document.querySelector('#builder-data').textContent);
const stages = [...builder.querySelectorAll('[data-stage]')];
const progress = [...builder.querySelectorAll('.builder-progress li')];
const back = builder.querySelector('[data-back]');
const next = builder.querySelector('[data-next]');
const feedback = builder.querySelector('[data-builder-feedback]');
const showAll = builder.querySelector('[data-show-all]');
const servicesList = builder.querySelector('[data-services]');
const extrasList = builder.querySelector('[data-extras]');
const notes = builder.querySelector('[data-project-notes]');
const chosen = new Set();
const params = new URLSearchParams(location.search);
const initial = params.get('item');
const id = Object.hasOwn(data.aliases, initial) ? data.aliases[initial] : initial;
const preset = data.items.find(item => item.id === id);
const needControls = [...builder.querySelectorAll('[name=need]')];
let need = data.needs.find(([id]) => id === params.get('necessidade')) ||
  (preset && data.needs.find(([, , categories, included]) => categories.includes(preset.category) && (!included || included.includes(preset.id))));
let stage = preset ? 1 : 0;
if (need) needControls.find(input => input.value === need[0]).checked = true;
if (preset) chosen.add(preset.id);

function text(tag, content, className) {
  const element = document.createElement(tag);
  element.textContent = content;
  if (className) element.className = className;
  return element;
}

const selection = () => data.items.filter(item => chosen.has(item.id));

function options(container, items) {
  const current = selection();
  container.replaceChildren(...items.map(item => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    const copy = document.createElement('div');
    const blocking = current.find(selected => item.id !== selected.id && conflicts(item, selected));
    label.className = 'builder-option';
    input.type = 'checkbox';
    input.value = item.id;
    input.checked = chosen.has(item.id);
    input.disabled = Boolean(blocking);
    copy.append(text('strong', item.name), text('span', item.description), text('small', `${offerPrice(item.pricing)} · ${billing(item.pricing.cadence)}`));
    if (blocking) copy.append(text('small', `Indisponível com ${blocking.name}. Remova o item para trocar.`, 'choice-limit'));
    label.append(input, copy);
    return label;
  }));
}

function selectedPrice(value) {
  return value ? 'A partir de ' + money(value) : 'Nenhum valor aprovado na seleção';
}

function refreshSummary() {
  const items = selection();
  const summary = summarize(items);
  const block = builder.querySelector('[data-summary]');
  const totals = document.createElement('div');
  totals.className = 'estimate-totals';
  for (const [label, value, monthly] of [['Investimento inicial', summary.once, false], ['Mensalidade', summary.monthly, true]]) {
    const wrap = document.createElement('div');
    wrap.append(text('h3', label), text('p', selectedPrice(value) + (monthly && value ? '/mês' : '')));
    totals.append(wrap);
  }
  const list = document.createElement('ul');
  for (const item of items) list.append(text('li', item.name + ' · ' + offerPrice(item.pricing)));
  block.replaceChildren(totals, text('h3', 'Serviços escolhidos'), list);
  if (summary.consultation.length) {
    block.append(text('p', 'A confirmar em proposta: ' + summary.consultation.map(item => item.name).join(', ') + '.'));
  }
  block.append(text('p', data.externalCosts), text('p', 'Estimativa inicial. O orçamento definitivo depende da complexidade, dos materiais e do escopo aprovado.', 'estimate-note'));

  const opening = 'Olá, vim pelo site da Four Plus Marketing e gostaria de solicitar uma proposta.';
  const message = [opening, '', 'Necessidade: ' + need[1], 'Serviços selecionados:', ...items.map(i => '• ' + i.name + ' — ' + offerPrice(i.pricing)),
    '', 'Investimento inicial: ' + selectedPrice(summary.once), 'Mensalidade: ' + selectedPrice(summary.monthly),
    ...(summary.consultation.length ? ['A confirmar em proposta: ' + summary.consultation.map(i => i.name).join(', ')] : []),
    ...(notes.value.trim() ? ['Detalhes: ' + notes.value.trim()] : [])].join('\n');
  builder.querySelector('[data-builder-contacts]').replaceChildren(...data.contacts.map(person => {
    const anchor = text('a', 'Falar com ' + person.name, 'button primary');
    anchor.href = whatsappUrl(person.phone, message);
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    return anchor;
  }));
}

function updateOptions() {
  const [, , categories, included] = need;
  options(servicesList, data.items.filter(item => showAll.checked || chosen.has(item.id) ||
    (categories.includes(item.category) && (!included || included.includes(item.id)))));
  options(extrasList, data.items.filter(item => item.extra));
}

function render(focus = true) {
  feedback.textContent = '';
  stages.forEach((section, index) => { section.hidden = index !== stage; });
  progress.forEach((item, index) => {
    if (index === stage) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  if (stage === 1 || stage === 2) updateOptions();
  if (stage >= 3) refreshSummary();
  back.hidden = stage === 0;
  next.hidden = stage === 4;
  next.textContent = stage === 3 ? 'Escolher atendimento' : 'Continuar';
  if (focus) stages[stage].querySelector('h2').focus();
}

next.addEventListener('click', () => {
  if (stage === 0 && !need) {
    feedback.textContent = 'Escolha uma necessidade para continuar.';
    needControls[0].focus();
    return;
  }
  if (stage === 1 && !chosen.size) {
    feedback.textContent = 'Selecione pelo menos um serviço.';
    servicesList.querySelector('input')?.focus();
    return;
  }
  stage += 1;
  render();
});
back.addEventListener('click', () => { stage -= 1; render(); });
showAll.addEventListener('change', updateOptions);
needControls.forEach(input => input.addEventListener('change', () => {
  need = data.needs.find(([id]) => id === input.value);
  feedback.textContent = '';
}));
for (const container of [servicesList, extrasList]) {
  container.addEventListener('change', event => {
    const input = event.target;
    if (input.type !== 'checkbox') return;
    const item = data.items.find(candidate => candidate.id === input.value);
    if (input.checked && selection().some(current => item.id !== current.id && conflicts(item, current))) {
      input.checked = false;
      feedback.textContent = 'Esse item já está coberto ou é incompatível com sua seleção.';
      return;
    }
    if (input.checked) chosen.add(item.id);
    else chosen.delete(item.id);
    updateOptions();
    container.querySelector(`input[value="${item.id}"]`)?.focus();
    feedback.textContent = `${item.name} ${input.checked ? 'adicionado' : 'removido'}.`;
  });
}
render(false);
builder.dataset.ready = '';
