const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

export const money = amount => reais.format(amount).replace(/\s/g, ' ');
export const billing = cadence => ({ once: 'Pagamento único', monthly: 'Mensalidade', quote: 'Conforme proposta' })[cadence];
export function offerPrice(pricing) {
  if (pricing.status === 'approved' && Number.isFinite(pricing.amount)) {
    return 'A partir de ' + money(pricing.amount) + (pricing.cadence === 'monthly' ? '/mês' : '');
  }
  return pricing.status === 'consultation' ? 'Sob consulta' : 'Solicitar orçamento';
}

export function conflicts(a, b) {
  return Boolean((a.group && a.group === b.group) ||
    (a.coveredBy && a.coveredBy === b.coverage) ||
    (b.coveredBy && b.coveredBy === a.coverage));
}

export function summarize(items) {
  return items.reduce((summary, item) => {
    const { status, amount, cadence } = item.pricing;
    if (status === 'approved' && Number.isFinite(amount) && ['once', 'monthly'].includes(cadence)) {
      summary[cadence] += amount;
    } else summary.consultation.push(item);
    return summary;
  }, { once: 0, monthly: 0, consultation: [] });
}
