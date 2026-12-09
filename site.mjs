import { formatLead, whatsappUrl } from './lead.mjs';
import './experience.mjs';

if (document.querySelector('[data-builder]')) import('./builder.mjs');

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');
if (menu && nav) {
  const setMenu = expanded => {
    menu.setAttribute('aria-expanded', String(expanded));
    nav.classList.toggle('is-open', expanded);
  };
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
  matchMedia('(min-width: 1201px)').addEventListener('change', () => setMenu(false));
}

const dialog = document.querySelector('#whatsapp-dialog');
if (typeof dialog?.showModal === 'function') {
  const options = [...dialog.querySelectorAll('[data-whatsapp]')];
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-talk]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    options.forEach(option => { option.href = whatsappUrl(option.dataset.whatsapp, link.dataset.talk); });
    dialog.showModal();
  });
}

const form = document.querySelector('#quote-form');
if (form) {
  const select = form.elements.service;
  const preset = new URLSearchParams(location.search).get('servico');
  if ([...select.options].some(option => option.value === preset)) select.value = preset;
  const textFields = [form.elements.namedItem('name'), form.elements.namedItem('company')];
  textFields.forEach(field => field.addEventListener('input', () => field.setCustomValidity('')));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const empty = textFields.find(field => !field.value.trim());
    if (empty) {
      empty.setCustomValidity('Preencha este campo para continuar.');
      empty.reportValidity();
      return;
    }
    const option = select.selectedOptions[0];
    const phone = new FormData(form).get('contact');
    const message = formatLead({
      opening: option.dataset.message,
      name: textFields[0].value,
      company: textFields[1].value,
      service: option.text,
      description: form.elements.description.value
    });
    const url = whatsappUrl(phone, message);
    if (url) location.assign(url);
  });
  form.inert = false;
}
