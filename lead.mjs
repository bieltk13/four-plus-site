export function whatsappUrl(phone, message) {
  if (!/^55\d{11}$/.test(phone ?? '')) return null;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function formatLead({ opening, name, company, service, description }) {
  const fields = [
    ['Nome', name], ['Empresa', company], ['Serviço', service], ['Detalhes', description]
  ];
  return [opening, '', ...fields
    .filter(([, value]) => value?.trim())
    .map(([label, value]) => `${label}: ${value.trim()}`)].join('\n');
}
